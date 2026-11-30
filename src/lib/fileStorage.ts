/**
 * KeyCollect File Storage & Download Manager
 * Preserves original file byte size, name, encoding, and MIME types.
 * Multi-Tier storage: Memory Cache + LocalStorage + Browser IndexedDB.
 */

const DB_NAME = 'PropertyGenius_FileStorage_v4';
const DB_VERSION = 1;
const STORE_NAME = 'documents';

export interface StoredDocument {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  size: string;
  byteSize: number;
  date: string;
  updatedAt: number;
}

// Tier 1: In-Memory RAM Cache (Instant, synchronous access)
const memoryStorage = new Map<string, StoredDocument>();

// Tier 2: IndexedDB Instance & Connection helper
let dbInstance: IDBDatabase | null = null;
let dbOpenPromise: Promise<IDBDatabase> | null = null;

function isFileStorageIdbAllowed(): boolean {
  if (typeof window === 'undefined' || !window.indexedDB) return false;
  if ((window as any).__pg_idb_unhealthy) return false;
  try {
    if (window.sessionStorage?.getItem('__pg_idb_unhealthy') === '1') {
      (window as any).__pg_idb_unhealthy = true;
      return false;
    }
    if (window.self !== window.top) return false;
  } catch {
    return false;
  }
  return true;
}

function markFileStorageIdbUnhealthy() {
  if (typeof window === 'undefined') return;
  (window as any).__pg_idb_unhealthy = true;
  try {
    window.sessionStorage?.setItem('__pg_idb_unhealthy', '1');
  } catch {}
}

function getIndexedDB(): Promise<IDBDatabase> {
  if (!isFileStorageIdbAllowed()) {
    return Promise.reject(new Error('IndexedDB bypassed due to storage constraints'));
  }
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }
  if (dbOpenPromise) {
    return dbOpenPromise;
  }

  dbOpenPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      dbOpenPromise = null;
      reject(new Error('IndexedDB is not supported'));
      return;
    }

    const openDb = () => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('name', 'name', { unique: false });
          }
        };

        request.onsuccess = (event) => {
          dbInstance = (event.target as IDBOpenDBRequest).result;
          dbInstance.onclose = () => {
            dbInstance = null;
            dbOpenPromise = null;
          };
          dbInstance.onversionchange = () => {
            dbInstance?.close();
            dbInstance = null;
            dbOpenPromise = null;
          };
          dbOpenPromise = null;
          resolve(dbInstance);
        };

        request.onerror = (event) => {
          markFileStorageIdbUnhealthy();
          dbOpenPromise = null;
          reject((event.target as IDBOpenDBRequest).error);
        };
      } catch (e) {
        markFileStorageIdbUnhealthy();
        dbOpenPromise = null;
        reject(e);
      }
    };

    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      navigator.storage
        .estimate()
        .then((estimate) => {
          if (
            estimate.quota !== undefined &&
            estimate.usage !== undefined &&
            (estimate.quota === 0 || estimate.quota - estimate.usage < 25 * 1024 * 1024)
          ) {
            markFileStorageIdbUnhealthy();
            dbOpenPromise = null;
            reject(new Error('Insufficient IndexedDB quota'));
            return;
          }
          openDb();
        })
        .catch(() => {
          markFileStorageIdbUnhealthy();
          dbOpenPromise = null;
          reject(new Error('Storage estimate unavailable'));
        });
    } else {
      openDb();
    }
  });

  return dbOpenPromise;
}

/**
 * Format raw byte size into human readable string
 */
export function formatByteSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Resolves standard MIME type based on file extension and declared type
 */
export function getMimeType(type?: string, name?: string): string {
  const lowerName = (name || '').toLowerCase();
  const lowerType = (type || '').toLowerCase();

  if (lowerType.includes('pdf') || lowerName.endsWith('.pdf')) {
    return 'application/pdf';
  }
  if (lowerType.includes('image/png') || lowerName.endsWith('.png')) {
    return 'image/png';
  }
  if (lowerType.includes('image/jpeg') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (lowerType.includes('image/webp') || lowerName.endsWith('.webp')) {
    return 'image/webp';
  }
  if (lowerType.includes('image/gif') || lowerName.endsWith('.gif')) {
    return 'image/gif';
  }
  if (lowerType.includes('image/svg') || lowerName.endsWith('.svg')) {
    return 'image/svg+xml';
  }
  if (lowerName.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lowerName.endsWith('.doc')) {
    return 'application/msword';
  }
  if (lowerName.endsWith('.xlsx')) {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }
  if (lowerName.endsWith('.xls')) {
    return 'application/vnd.ms-excel';
  }
  if (lowerName.endsWith('.csv') || lowerType.includes('csv')) {
    return 'text/csv';
  }
  if (lowerName.endsWith('.txt') || lowerType.includes('text')) {
    return 'text/plain';
  }
  return type || 'application/octet-stream';
}

/**
 * Saves a document or attachment across RAM, LocalStorage, and IndexedDB
 */
export async function saveFileToStorage(
  id: string,
  name: string,
  type: string,
  dataUrl: string,
  size?: string
): Promise<void> {
  if (!dataUrl) return;

  const mime = getMimeType(type, name);
  let byteSize = 0;
  if (dataUrl.startsWith('data:')) {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx !== -1) {
      const rawB64 = dataUrl.substring(commaIdx + 1);
      byteSize = Math.round((rawB64.length * 3) / 4);
    }
  } else if (dataUrl.length > 0) {
    byteSize = dataUrl.length;
  }
  const sizeStr = size || formatByteSize(byteSize);

  const docRecord: StoredDocument = {
    id,
    name,
    type: mime,
    dataUrl,
    size: sizeStr,
    byteSize,
    date: new Date().toISOString(),
    updatedAt: Date.now()
  };

  // 1. Store in RAM Cache
  memoryStorage.set(id, docRecord);
  if (name) {
    memoryStorage.set(name, docRecord);
    memoryStorage.set(name.toLowerCase(), docRecord);
  }

  // 2. Store in LocalStorage if size permits (< 3MB)
  if (typeof window !== 'undefined' && dataUrl.length < 3500000) {
    try {
      localStorage.setItem(`pg_doc_data_${id}`, dataUrl);
      if (name) {
        localStorage.setItem(`pg_doc_name_${encodeURIComponent(name.toLowerCase())}`, dataUrl);
      }
    } catch {}
  }

  // 3. Persist in IndexedDB
  try {
    const db = await getIndexedDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction([STORE_NAME], 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(docRecord);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (err) {
    // RAM and LocalStorage tiers remain available
  }
}

/**
 * Retrieves full Data URL by ID or filename across all storage tiers
 */
export async function getFileDataUrl(idOrName: string): Promise<string | null> {
  if (!idOrName) return null;

  // 1. Check RAM Cache
  if (memoryStorage.has(idOrName)) {
    return memoryStorage.get(idOrName)!.dataUrl;
  }
  const lower = idOrName.toLowerCase();
  if (memoryStorage.has(lower)) {
    return memoryStorage.get(lower)!.dataUrl;
  }

  // 2. Check LocalStorage direct keys
  if (typeof window !== 'undefined') {
    try {
      const byId = localStorage.getItem(`pg_doc_data_${idOrName}`);
      if (byId) return byId;

      const byName = localStorage.getItem(`pg_doc_name_${encodeURIComponent(lower)}`);
      if (byName) return byName;

      // Scan all localStorage keys for matching identifier
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.includes(idOrName) || k.toLowerCase().includes(lower))) {
          const val = localStorage.getItem(k);
          if (val && (val.startsWith('data:') || val.startsWith('blob:'))) {
            return val;
          }
        }
      }

      // Scan saved properties in localStorage
      const dataKeys = ['property_genius_data', 'property_genius_properties'];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('property_genius_data_')) {
          dataKeys.push(k);
        }
      }

      for (const dk of dataKeys) {
        const raw = localStorage.getItem(dk);
        if (!raw || !raw.includes(idOrName)) continue;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            for (const p of parsed) {
              for (const b of (p.bills || [])) {
                for (const a of (b.attachments || [])) {
                  if ((a.id === idOrName || a.name === idOrName || a.name?.toLowerCase() === lower) && a.url) {
                    return a.url;
                  }
                }
              }
              for (const m of (p.milestones || [])) {
                for (const d of (m.documents || [])) {
                  if ((d.id === idOrName || d.name === idOrName || d.name?.toLowerCase() === lower) && d.url) {
                    return d.url;
                  }
                }
              }
            }
          }
        } catch {}
      }
    } catch {}
  }

  // 3. Check IndexedDB v4
  try {
    const db = await getIndexedDB();
    const idbResult = await new Promise<string | null>((resolve) => {
      try {
        const tx = db.transaction([STORE_NAME], 'readonly');
        const store = tx.objectStore(STORE_NAME);

        const req = store.get(idOrName);
        req.onsuccess = () => {
          if (req.result && req.result.dataUrl) {
            memoryStorage.set(idOrName, req.result);
            resolve(req.result.dataUrl);
            return;
          }

          // Search by name index
          if (store.indexNames && store.indexNames.contains('name')) {
            const nameIdx = store.index('name');
            const nameReq = nameIdx.get(idOrName);
            nameReq.onsuccess = () => {
              if (nameReq.result && nameReq.result.dataUrl) {
                memoryStorage.set(idOrName, nameReq.result);
                resolve(nameReq.result.dataUrl);
              } else {
                searchCursor(store, idOrName, resolve);
              }
            };
            nameReq.onerror = () => searchCursor(store, idOrName, resolve);
          } else {
            searchCursor(store, idOrName, resolve);
          }
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    if (idbResult) return idbResult;
  } catch {}

  // 4. Check older IndexedDB databases ONLY if IndexedDB is healthy AND indexedDB.databases() confirms they already exist
  if (isFileStorageIdbAllowed() && typeof (window.indexedDB as any).databases === 'function') {
    const legacyDbNames = new Set([
      'PropertyGenius_FileStorage_v3',
      'PropertyGenius_FileStorage_v2',
      'PropertyGenius_FileStorage_v1',
      'PropertyGenius_FileStorage',
      'PropertyGenius_Files'
    ]);

    try {
      const existingDbs: Array<{ name?: string }> = await (window.indexedDB as any).databases();
      const matchingLegacyNames = existingDbs
        .map((d) => d?.name || '')
        .filter((name) => legacyDbNames.has(name));

      for (const oldName of matchingLegacyNames) {
        try {
          const oldResult = await new Promise<string | null>((resolve) => {
            const req = window.indexedDB.open(oldName);
            req.onerror = () => resolve(null);
            req.onsuccess = () => {
              const oldDb = req.result;
              const storeName = oldDb.objectStoreNames.contains('documents') ? 'documents' : oldDb.objectStoreNames[0];
              if (!storeName) {
                oldDb.close();
                return resolve(null);
              }
              try {
                const tx = oldDb.transaction([storeName], 'readonly');
                const store = tx.objectStore(storeName);
                const getReq = store.get(idOrName);
                getReq.onsuccess = () => {
                  oldDb.close();
                  if (getReq.result?.dataUrl) {
                    resolve(getReq.result.dataUrl);
                  } else {
                    resolve(null);
                  }
                };
                getReq.onerror = () => {
                  oldDb.close();
                  resolve(null);
                };
              } catch {
                oldDb.close();
                resolve(null);
              }
            };
          });

          if (oldResult) {
            saveFileToStorage(idOrName, idOrName, 'application/pdf', oldResult).catch(() => {});
            return oldResult;
          }
        } catch {}
      }
    } catch {}
  }

  // 5. Check Firestore subcollections or properties
  try {
    const { db } = await import('./firebase');
    if (db) {
      const { collectionGroup, getDocs, query, collection } = await import('firebase/firestore');
      try {
        const q = query(collectionGroup(db, 'attachments'));
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          const data = d.data();
          if ((d.id === idOrName || data.id === idOrName || data.name === idOrName || data.name?.toLowerCase() === lower) && data.dataUrl) {
            saveFileToStorage(idOrName, data.name || idOrName, data.type || 'application/pdf', data.dataUrl).catch(() => {});
            return data.dataUrl;
          }
        }
      } catch {}

      try {
        const propsSnap = await getDocs(collection(db, 'properties'));
        for (const d of propsSnap.docs) {
          const p = d.data();
          for (const b of (p.bills || [])) {
            for (const a of (b.attachments || [])) {
              if ((a.id === idOrName || a.name === idOrName || a.name?.toLowerCase() === lower) && a.url) {
                saveFileToStorage(idOrName, a.name || idOrName, a.type || 'application/pdf', a.url).catch(() => {});
                return a.url;
              }
            }
          }
          for (const m of (p.milestones || [])) {
            for (const docItem of (m.documents || [])) {
              if ((docItem.id === idOrName || docItem.name === idOrName || docItem.name?.toLowerCase() === lower) && docItem.url) {
                saveFileToStorage(idOrName, docItem.name || idOrName, docItem.type || 'application/pdf', docItem.url).catch(() => {});
                return docItem.url;
              }
            }
          }
        }
      } catch {}

      // Check standalone_files in Firestore across environments
      try {
        const { doc, getDoc } = await import('firebase/firestore');
        const fileDoc = await getDoc(doc(db, 'standalone_files', idOrName));
        if (fileDoc.exists()) {
          const fData = fileDoc.data();
          if (fData.dataUrl && fData.dataUrl.trim() !== '') {
            saveFileToStorage(idOrName, fData.name || idOrName, fData.rawType || fData.type || 'application/octet-stream', fData.dataUrl).catch(() => {});
            return fData.dataUrl;
          }
          if (fData.hasChunks) {
            const { fetchStandaloneFileContent } = await import('./firestoreService');
            const fullUrl = await fetchStandaloneFileContent(idOrName);
            if (fullUrl) return fullUrl;
          }
        }
      } catch {}
    }
  } catch {}

  // 6. Check Gmail via Google Mail MCP Service
  try {
    const { googleMailMcpService } = await import('../services/googleMailMcpService');
    if (googleMailMcpService && typeof googleMailMcpService.findAndFetchAttachmentByName === 'function') {
      const gmailDataUrl = await googleMailMcpService.findAndFetchAttachmentByName(idOrName);
      if (gmailDataUrl) {
        saveFileToStorage(idOrName, idOrName, 'application/pdf', gmailDataUrl).catch(() => {});
        return gmailDataUrl;
      }
    }
  } catch {}

  return null;
}

function searchCursor(store: IDBObjectStore, target: string, resolve: (val: string | null) => void) {
  try {
    const cursorReq = store.openCursor();
    const targetLower = target.toLowerCase();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        const doc = cursor.value as StoredDocument;
        if (doc.id === target || doc.name === target || doc.name?.toLowerCase() === targetLower) {
          if (doc.dataUrl) {
            memoryStorage.set(target, doc);
            resolve(doc.dataUrl);
            return;
          }
        }
        cursor.continue();
      } else {
        resolve(null);
      }
    };
    cursorReq.onerror = () => resolve(null);
  } catch {
    resolve(null);
  }
}

/**
 * Legacy compatibility resolver
 */
export async function resolveFileBlobUrl(file: {
  id?: string;
  name: string;
  type?: string;
  url?: string;
}): Promise<{ blobUrl: string; mimeType: string }> {
  const mimeType = getMimeType(file.type, file.name);

  if (file.url && file.url.trim().length > 0) {
    return { blobUrl: file.url, mimeType };
  }

  let dataUrl: string | null = null;
  if (file.id) {
    dataUrl = await getFileDataUrl(file.id);
  }
  if (!dataUrl && file.name) {
    dataUrl = await getFileDataUrl(file.name);
  }

  if (dataUrl) {
    return { blobUrl: dataUrl, mimeType };
  }

  return { blobUrl: '', mimeType };
}

/**
 * Downloads a file ensuring original byte size, filename, and format
 */
export async function downloadFile(file: {
  id?: string;
  name: string;
  type?: string;
  url?: string;
}): Promise<boolean> {
  try {
    let targetUrl = file.url;

    // If URL is missing, look up from storage tiers by ID and name
    if (!targetUrl || targetUrl.trim() === '') {
      if (file.id) {
        targetUrl = (await getFileDataUrl(file.id)) || undefined;
      }
      if (!targetUrl && file.name) {
        targetUrl = (await getFileDataUrl(file.name)) || undefined;
      }
    }

    if (!targetUrl || targetUrl.trim() === '') {
      console.warn('[FileStorage] File payload currently unavailable for download:', file.name);
      return false;
    }

    let objectUrl: string | null = null;

    if (targetUrl.startsWith('data:')) {
      try {
        const commaIdx = targetUrl.indexOf(',');
        const b64 = targetUrl.substring(commaIdx + 1).replace(/\s/g, '');
        const binary = atob(b64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const mime = getMimeType(file.type, file.name);
        const blob = new Blob([bytes], { type: mime });
        objectUrl = URL.createObjectURL(blob);
      } catch (err) {
        console.warn('[FileStorage] Data URL to blob conversion notice:', err);
      }
    }

    // Use Blob Object URL or target URL
    const downloadHref = objectUrl || targetUrl;
    const link = document.createElement('a');
    link.href = downloadHref;
    link.download = file.name || 'document';
    link.style.position = 'fixed';
    link.style.top = '-9999px';
    link.style.left = '-9999px';
    link.style.opacity = '0';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      try {
        document.body.removeChild(link);
      } catch {}
    }, 2000);

    return true;
  } catch (error) {
    console.error('[FileStorage] Error during file download:', error);
    return false;
  }
}

/**
 * Native file sharing with fallback
 */
export async function shareFile(file: {
  id?: string;
  name: string;
  type?: string;
  url?: string;
}): Promise<boolean> {
  try {
    let targetUrl = file.url;
    if (!targetUrl || targetUrl.trim() === '') {
      targetUrl = (await getFileDataUrl(file.id || file.name)) || undefined;
    }

    if (!targetUrl) {
      return false;
    }

    const mime = getMimeType(file.type, file.name);

    if (navigator.canShare && targetUrl.startsWith('data:')) {
      try {
        const commaIdx = targetUrl.indexOf(',');
        const b64 = targetUrl.substring(commaIdx + 1).replace(/\s/g, '');
        const binary = atob(b64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mime });
        const fileObj = new File([blob], file.name, { type: mime });

        if (navigator.canShare({ files: [fileObj] })) {
          await navigator.share({
            title: file.name,
            files: [fileObj]
          });
          return true;
        }
      } catch (e) {
        console.warn('[FileStorage] Native share failed, falling back:', e);
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: file.name,
          text: `Document: ${file.name}`,
          url: window.location.href
        });
        return true;
      } catch {}
    }

    return await downloadFile(file);
  } catch (err: any) {
    if (err?.name === 'AbortError' || err?.name === 'NotAllowedError') {
      return false;
    }
    return await downloadFile(file);
  }
}

/**
 * Removes a file entry from RAM cache, localStorage, and IndexedDB
 */
export async function deleteFileFromStorage(idOrName: string): Promise<boolean> {
  if (!idOrName) return false;
  const key = idOrName.trim();
  const lower = key.toLowerCase();

  // 1. Delete from RAM
  memoryStorage.delete(key);
  memoryStorage.delete(lower);

  // 2. Delete from LocalStorage
  try {
    localStorage.removeItem(`pg_file_${key}`);
    localStorage.removeItem(`pg_file_${lower}`);
  } catch {}

  // 3. Delete from IndexedDB v4
  try {
    const db = await getIndexedDB();
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(key);
        store.delete(lower);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}

  return true;
}

