import { db, auth } from './firebase';
import { 
  collection, 
  collectionGroup,
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where,
  onSnapshot,
  getDocFromServer
} from 'firebase/firestore';
import { compressObjectImages } from './imageCompressor';
import { deduplicateContacts } from '../utils/tenantHelpers';
import { saveFileToStorage, getFileDataUrl, formatByteSize } from './fileStorage';
import { safeLocalStorageSetItem, safeLocalStorageGetItem } from './storage';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}


export function safeJsonClone<T>(obj: T): T {
  try {
    return JSON.parse(JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (value instanceof HTMLElement || value.nodeType || value.nativeEvent) {
          return undefined;
        }
      }
      return value;
    }));
  } catch (e) {
    console.warn("[FirestoreService] safeJsonClone fallback triggered:", e);
    return obj;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : typeof error === 'string' ? error : String(error || 'Unknown error');
  const isOffline = 
    errMessage.includes('offline') || 
    errMessage.includes('unavailable') || 
    errMessage.includes('PERMISSION_DENIED') || 
    errMessage.includes('permission-denied') || 
    errMessage.includes('Failed to get document because the client is offline');

  if (isOffline) {
    console.warn(`[Firestore Offline Mode] (${operationType} at ${path}): Operating with local data.`);
    return;
  }
  console.warn(`Firestore Notice (${operationType} at ${path}):`, errMessage);
}

// Check database connection as required by validation guidelines
export async function testConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && (error.message.includes('the client is offline') || error.message.includes('offline'))) {
      console.warn("[Firestore] Operating in offline mode. Please check Firebase configuration.");
    }
    return false;
  }
}

// User Profile Service
export async function saveUserProfile(userId: string, profile: any): Promise<void> {
  if (!db) return;
  const path = `users/${userId}`;
  try {
    const compressedProfile = await compressObjectImages(profile);
    const updatedData: any = {
      updatedAt: new Date().toISOString()
    };
    if (compressedProfile.name !== undefined) {
      updatedData.name = compressedProfile.name || '';
    }
    if (compressedProfile.email !== undefined) {
      updatedData.email = compressedProfile.email || '';
    }
    if (compressedProfile.phone !== undefined) {
      updatedData.phone = compressedProfile.phone || '';
    }
    if (compressedProfile.company !== undefined) {
      updatedData.company = compressedProfile.company || '';
    }
    if (compressedProfile.image !== undefined) {
      updatedData.image = compressedProfile.image || '';
    }
    if (compressedProfile.subscriptionTier !== undefined) {
      updatedData.subscriptionTier = compressedProfile.subscriptionTier;
    }
    if (compressedProfile.subscriptionRenewalDate !== undefined) {
      updatedData.subscriptionRenewalDate = compressedProfile.subscriptionRenewalDate;
    }
    if (compressedProfile.subscriptionCancelled !== undefined) {
      updatedData.subscriptionCancelled = compressedProfile.subscriptionCancelled;
    }
    if (compressedProfile.subscriptionStartDate !== undefined) {
      updatedData.subscriptionStartDate = compressedProfile.subscriptionStartDate;
    }
    if (compressedProfile.subscriptionIsSandbox !== undefined) {
      updatedData.subscriptionIsSandbox = compressedProfile.subscriptionIsSandbox;
    }
    if (compressedProfile.hasEverBeenPro !== undefined) {
      updatedData.hasEverBeenPro = compressedProfile.hasEverBeenPro;
    }
    if (compressedProfile.trialStartDate !== undefined) {
      updatedData.trialStartDate = compressedProfile.trialStartDate;
    }
    if (compressedProfile.welcomeEmailSent !== undefined) {
      updatedData.welcomeEmailSent = compressedProfile.welcomeEmailSent;
    }
    if (compressedProfile.hubspotSynced !== undefined) {
      updatedData.hubspotSynced = compressedProfile.hubspotSynced;
    }
    if (compressedProfile.hubspotCustomerId !== undefined) {
      updatedData.hubspotCustomerId = compressedProfile.hubspotCustomerId;
    }  
    if (compressedProfile.toolUsage !== undefined) {
      updatedData.toolUsage = compressedProfile.toolUsage;
    }
    if (compressedProfile.referralSource !== undefined) {
      updatedData.referralSource = compressedProfile.referralSource;
    }
    if (compressedProfile.referralSourceOther !== undefined) {
      updatedData.referralSourceOther = compressedProfile.referralSourceOther;
    }
    if (compressedProfile.onboardingCompleted !== undefined) {
      updatedData.onboardingCompleted = compressedProfile.onboardingCompleted;
    }
    if (compressedProfile.hidePropertyCurrencyChangeAlert !== undefined) {
      updatedData.hidePropertyCurrencyChangeAlert = Boolean(compressedProfile.hidePropertyCurrencyChangeAlert);
    }
    await setDoc(doc(db, 'users', userId), updatedData, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface HubSpotCustomerPayload {
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  mobilePhone?: string;
  company?: string;
  jobTitle?: string;
  website?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
  address?: string;
  userId?: string;
  subscriptionTier?: string;
  source?: string;
  authProvider?: string;
  photoUrl?: string;
  language?: string;
  timezone?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export async function createHubspotCustomer(payload: HubSpotCustomerPayload): Promise<{ success: boolean; contactId?: string; hubspotSynced?: boolean }> {
  if (!payload.email || !payload.email.includes('@')) {
    return { success: false };
  }
  try {
    const res = await fetch('/api/hubspot/customer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      console.log(`[HubSpot Customer Service] Customer synced to HubSpot for ${payload.email}:`, data);
      return { success: true, contactId: data.contactId, hubspotSynced: data.hubspotSynced };
    } else {
      console.warn(`[HubSpot Customer Service] API response error (${res.status}) for ${payload.email}`);
      return { success: false };
    }
  } catch (err) {
    console.warn(`[HubSpot Customer Service] Exception creating HubSpot customer for ${payload.email}:`, err);
    return { success: false };
  }
}

export async function sendWelcomeEmail(email: string, userId?: string): Promise<boolean> {
  if (!email || !email.includes('@')) return false;
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await fetch('/api/send-welcome-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, userId }),
    });
    if (res.ok) {
      console.log(`[Welcome Email Service] Sent welcome email to ${cleanEmail}`);
      return true;
    } else {
      console.error(`[Welcome Email Service] API error sending welcome email to ${cleanEmail}:`, await res.text());
      return false;
    }
  } catch (err) {
    console.error(`[Welcome Email Service] Exception sending welcome email to ${cleanEmail}:`, err);
    return false;
  }
}

/**
 * Safely sends a welcome email ONLY ONE TIME to the email address of a brand new user who has
 * signed up (not signed in), provided the database did not have their email stored up to that moment.
 * Enforces strict per-user targeting (each user receives email ONLY to their own address; never cross-sent).
 */
export async function checkAndSendNewUserWelcomeEmail(userId: string, email: string): Promise<boolean> {
  if (!email || !email.includes('@')) return false;
  const cleanEmail = email.trim().toLowerCase();

  // Strict recipient targeting: Ensure email matches currently authenticated user (no cross-user email sending)
  const currentAuthEmail = auth?.currentUser?.email?.trim().toLowerCase();
  if (currentAuthEmail && currentAuthEmail !== cleanEmail) {
    console.warn(`[Welcome Email Service] Safety block: target email ${cleanEmail} does not match auth user ${currentAuthEmail}`);
    return false;
  }

  // 1. Fast local cache check
  const alreadySentLocally = 
    safeLocalStorageGetItem(`pg_welcome_sent_${cleanEmail}`) === 'true' ||
    safeLocalStorageGetItem(`property_genius_welcome_sent_${userId}`) === 'true';

  if (alreadySentLocally) {
    console.log(`[Welcome Email Service] Welcome email already marked as sent locally for ${cleanEmail}. Skipping.`);
    return false;
  }

  // 2. Database verification: check if Firestore database ALREADY had their email stored up to that moment
  if (db) {
    try {
      // Check 2a: Check dedicated sent_welcome_emails collection
      const sentDocSnap = await getDoc(doc(db, 'sent_welcome_emails', cleanEmail));
      if (sentDocSnap.exists()) {
        console.log(`[Welcome Email Service] Email ${cleanEmail} already has a record in sent_welcome_emails. Skipping.`);
        safeLocalStorageSetItem(`pg_welcome_sent_${cleanEmail}`, 'true');
        safeLocalStorageSetItem(`property_genius_welcome_sent_${userId}`, 'true');
        return false;
      }

      // Check 2b: Check registered_emails collection
      const regDocSnap = await getDoc(doc(db, 'registered_emails', cleanEmail));
      if (regDocSnap.exists()) {
        console.log(`[Welcome Email Service] Email ${cleanEmail} already has a record in registered_emails. Skipping.`);
        safeLocalStorageSetItem(`pg_welcome_sent_${cleanEmail}`, 'true');
        safeLocalStorageSetItem(`property_genius_welcome_sent_${userId}`, 'true');
        return false;
      }

      // Check 2c: Check if the user document already exists with welcomeEmailSent or pre-existing email
      const userDocSnap = await getDoc(doc(db, 'users', userId));
      if (userDocSnap.exists()) {
        const udata = userDocSnap.data();
        if (udata?.welcomeEmailSent) {
          console.log(`[Welcome Email Service] User ${userId} already has welcomeEmailSent=true in Firestore. Skipping.`);
          safeLocalStorageSetItem(`pg_welcome_sent_${cleanEmail}`, 'true');
          safeLocalStorageSetItem(`property_genius_welcome_sent_${userId}`, 'true');
          return false;
        }
      }

      // Check 2d: Query users collection to verify no other existing user profile had this email stored
      const q = query(collection(db, 'users'), where('email', '==', cleanEmail));
      const qSnap = await getDocs(q);
      let existingProfileFound = false;
      qSnap.forEach((d) => {
        if (d.id !== userId) {
          existingProfileFound = true;
        }
      });
      if (existingProfileFound) {
        console.log(`[Welcome Email Service] Database already had email ${cleanEmail} stored under another account. Skipping.`);
        safeLocalStorageSetItem(`pg_welcome_sent_${cleanEmail}`, 'true');
        safeLocalStorageSetItem(`property_genius_welcome_sent_${userId}`, 'true');
        return false;
      }
    } catch (checkErr) {
      console.warn("[Welcome Email Service] Notice while checking database records:", checkErr);
    }
  }

  // 3. Mark sent in localStorage immediately to prevent race conditions
  safeLocalStorageSetItem(`pg_welcome_sent_${cleanEmail}`, 'true');
  safeLocalStorageSetItem(`property_genius_welcome_sent_${userId}`, 'true');

  // 4. Record in database
  if (db) {
    try {
      await Promise.allSettled([
        setDoc(doc(db, 'sent_welcome_emails', cleanEmail), {
          email: cleanEmail,
          userId,
          sentAt: new Date().toISOString()
        }),
        setDoc(doc(db, 'registered_emails', cleanEmail), {
          email: cleanEmail,
          userId,
          registeredAt: new Date().toISOString()
        }),
        setDoc(doc(db, 'users', userId), {
          welcomeEmailSent: true,
          email: cleanEmail,
          updatedAt: new Date().toISOString()
        }, { merge: true })
      ]);
    } catch (saveErr) {
      console.warn("[Welcome Email Service] Notice persisting sent email flag in Firestore:", saveErr);
    }
  }

  // 5. Send welcome email strictly to this user's email address
  return sendWelcomeEmail(cleanEmail, userId);
}

export async function getUserProfile(userId: string): Promise<any | null> {
  if (!db) return null;
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Record a tool / search credit usage directly to Firestore user document
export async function recordPersistentToolUsage(storageKey: string, newUsageCount: number, customUserId?: string): Promise<void> {
  const currentUid = customUserId || auth.currentUser?.uid;
  if (!currentUid || !db) return;
  const path = `users/${currentUid}`;
  try {
    const sanitizedKey = storageKey.replace(/\./g, '_');
    await setDoc(doc(db, 'users', currentUid), {
      toolUsage: {
        [sanitizedKey]: newUsageCount
      },
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log(`[FirestoreService] Successfully persisted credit usage for ${sanitizedKey}: ${newUsageCount}`);
  } catch (error) {
    console.warn(`[FirestoreService] Could not persist credit usage for ${storageKey}:`, error);
  }
}

// Fetch a specific tool / search credit usage directly from Firestore
export async function fetchPersistentToolUsage(storageKey: string, customUserId?: string): Promise<number | null> {
  const currentUid = customUserId || auth.currentUser?.uid;
  if (!currentUid || !db) return null;
  const path = `users/${currentUid}`;
  try {
    const snap = await getDoc(doc(db, 'users', currentUid));
    if (snap.exists()) {
      const data = snap.data();
      const sanitizedKey = storageKey.replace(/\./g, '_');
      const val = data?.toolUsage?.[sanitizedKey] ?? data?.toolUsage?.[storageKey];
      if (typeof val === 'number') {
        return val;
      } else if (val !== undefined && val !== null) {
        return parseInt(String(val), 10) || 0;
      }
    }
    return null;
  } catch (error) {
    console.warn(`[FirestoreService] Could not fetch credit usage for ${storageKey}:`, error);
    return null;
  }
}

// Synchronize all cloud toolUsage entries into localStorage to prevent reset on sign in
export function syncToolUsagesToLocal(toolUsageMap: Record<string, any> | undefined): void {
  if (!toolUsageMap || typeof toolUsageMap !== 'object') return;
  try {
    Object.entries(toolUsageMap).forEach(([key, val]) => {
      const cloudNum = typeof val === 'number' ? val : parseInt(String(val), 10) || 0;
      const localVal = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
      const localNum = localVal ? parseInt(localVal, 10) : 0;
      // Take the highest count so credits deducted in previous sessions are preserved across devices
      const targetNum = Math.max(cloudNum, localNum);
      if (typeof window !== 'undefined') {
        try {
          safeLocalStorageSetItem(key, String(targetNum));
        } catch {}
      }
    });
  } catch (e) {
    console.warn("[FirestoreService] Error syncing tool usages to localStorage:", e);
  }
}

// Properties Service
export async function saveProperty(
  userId: string,
  property: any,
  options?: { rethrowOnError?: boolean }
): Promise<void> {
  if (!db) return;
  const targetDocId = String(property?.firestoreDocId || property?.id || '').trim();
  if (!targetDocId) return;
  const path = `properties/${targetDocId}`;
  try {
    // 1. Ensure all documents/attachments are preserved across storage tiers & cloud subcollections
    if (property.bills && Array.isArray(property.bills)) {
      for (const bill of property.bills) {
        if (bill.attachments && Array.isArray(bill.attachments)) {
          for (const att of bill.attachments) {
            if (att.id && att.url && (att.url.startsWith('data:') || att.url.startsWith('blob:'))) {
              try {
                await saveFileToStorage(att.id, att.name, att.type, att.url, att.size);
                // Also persist to cloud subcollection for remote access
                if (db && property.id) {
                  await setDoc(doc(db, 'properties', property.id, 'attachments', att.id), {
                    id: att.id,
                    name: att.name,
                    type: att.type,
                    size: att.size || '',
                    dataUrl: att.url,
                    updatedAt: new Date().toISOString()
                  }, { merge: true }).catch(() => {});
                }
              } catch {}
            }
          }
        }
      }
    }

    if (property.milestones && Array.isArray(property.milestones)) {
      for (const m of property.milestones) {
        if (m.documents && Array.isArray(m.documents)) {
          for (const docItem of m.documents) {
            if (docItem.id && docItem.url && (docItem.url.startsWith('data:') || docItem.url.startsWith('blob:'))) {
              try {
                await saveFileToStorage(docItem.id, docItem.name, docItem.type, docItem.url, docItem.size);
                // Also persist to cloud subcollection for remote access
                if (db && property.id) {
                  await setDoc(doc(db, 'properties', property.id, 'attachments', docItem.id), {
                    id: docItem.id,
                    name: docItem.name,
                    type: docItem.type,
                    size: docItem.size || '',
                    dataUrl: docItem.url,
                    updatedAt: new Date().toISOString()
                  }, { merge: true }).catch(() => {});
                }
              } catch {}
            }
          }
        }
      }
    }

    if (property.files && Array.isArray(property.files)) {
      for (const fileItem of property.files) {
        const fileData = fileItem.dataUrl || fileItem.url;
        if (fileItem.id && fileData && (fileData.startsWith('data:') || fileData.startsWith('blob:'))) {
          try {
            await saveFileToStorage(fileItem.id, fileItem.name, fileItem.type, fileData, String(fileItem.size));
            if (db && property.id) {
              await setDoc(doc(db, 'properties', property.id, 'attachments', fileItem.id), {
                id: fileItem.id,
                name: fileItem.name,
                type: fileItem.type,
                size: fileItem.size || 0,
                dataUrl: fileData,
                updatedAt: new Date().toISOString()
              }, { merge: true }).catch(() => {});
            }
          } catch {}
        }
      }
    }

    // 2. Compress images in the document structure
    const compressedProperty = await compressObjectImages(property);
    const cleanProp = safeJsonClone(compressedProperty);

    // 3. Only trim URLs from parent document if total JSON size approaches Firestore's 1MB limit
    const estimatedSize = JSON.stringify(cleanProp).length;
    if (estimatedSize > 700000) {
      if (cleanProp.bills && Array.isArray(cleanProp.bills)) {
        cleanProp.bills = cleanProp.bills.map((b: any) => ({
          ...b,
          attachments: (b.attachments || []).map((att: any) => ({
            ...att,
            url: ''
          }))
        }));
      }

      if (cleanProp.milestones && Array.isArray(cleanProp.milestones)) {
        cleanProp.milestones = cleanProp.milestones.map((m: any) => ({
          ...m,
          documents: (m.documents || []).map((docItem: any) => ({
            ...docItem,
            url: ''
          }))
        }));
      }

      if (cleanProp.files && Array.isArray(cleanProp.files)) {
        cleanProp.files = cleanProp.files.map((f: any) => ({
          ...f,
          dataUrl: '',
          url: ''
        }));
      }
    }

    const finalPropToSave: any = {
      ...cleanProp,
      id: cleanProp.id || targetDocId,
      ownerId: userId,
      updatedAt: new Date().toISOString()
    };
    delete finalPropToSave.firestoreDocId;

    if (property.floorPlan === null) {
      finalPropToSave.floorPlan = null;
    }

    await setDoc(doc(db, 'properties', targetDocId), finalPropToSave, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    if (options?.rethrowOnError) {
      throw error;
    }
  }
}

/**
 * Hydrates missing attachment URLs in property objects using local storage or cloud subcollections
 */
export async function hydratePropertyAttachments(property: any): Promise<any> {
  if (!property) return property;
  const hydrated = { ...property };

  if (hydrated.bills && Array.isArray(hydrated.bills)) {
    for (const bill of hydrated.bills) {
      if (bill.attachments && Array.isArray(bill.attachments)) {
        for (const att of bill.attachments) {
          if (!att.url || att.url.trim() === '') {
            const dataUrl = await getFileDataUrl(att.id || att.name);
            if (dataUrl) {
              att.url = dataUrl;
            } else if (db && property.id && att.id) {
              try {
                const snap = await getDoc(doc(db, 'properties', property.id, 'attachments', att.id));
                if (snap.exists() && snap.data()?.dataUrl) {
                  att.url = snap.data()!.dataUrl;
                  await saveFileToStorage(att.id, att.name, att.type, att.url, att.size);
                }
              } catch {}
            }
          }
        }
      }
    }
  }

  if (hydrated.milestones && Array.isArray(hydrated.milestones)) {
    for (const m of hydrated.milestones) {
      if (m.documents && Array.isArray(m.documents)) {
        for (const docItem of m.documents) {
          if (!docItem.url || docItem.url.trim() === '') {
            const dataUrl = await getFileDataUrl(docItem.id || docItem.name);
            if (dataUrl) {
              docItem.url = dataUrl;
            } else if (db && property.id && docItem.id) {
              try {
                const snap = await getDoc(doc(db, 'properties', property.id, 'attachments', docItem.id));
                if (snap.exists() && snap.data()?.dataUrl) {
                  docItem.url = snap.data()!.dataUrl;
                  await saveFileToStorage(docItem.id, docItem.name, docItem.type, docItem.url, docItem.size);
                }
              } catch {}
            }
          }
        }
      }
    }
  }

  if (hydrated.files && Array.isArray(hydrated.files)) {
    for (const f of hydrated.files) {
      if (!f.dataUrl && !f.url) {
        const dataUrl = await getFileDataUrl(f.id || f.name);
        if (dataUrl) {
          f.dataUrl = dataUrl;
          f.url = dataUrl;
        } else if (db && property.id && f.id) {
          try {
            const snap = await getDoc(doc(db, 'properties', property.id, 'attachments', f.id));
            if (snap.exists() && snap.data()?.dataUrl) {
              f.dataUrl = snap.data()!.dataUrl;
              f.url = snap.data()!.dataUrl;
              await saveFileToStorage(f.id, f.name, f.type, f.dataUrl, typeof f.size === 'number' ? formatByteSize(f.size) : f.size);
            }
          } catch {}
        }
      }
    }
  }

  return hydrated;
}

export async function deleteProperty(propertyId: string): Promise<void> {
  if (!db) return;
  const path = `properties/${propertyId}`;
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function resolveTargetOwners(userId: string, _userEmail?: string): string[] {
  // Strict per-user data isolation: every authenticated user only accesses records owned by their exact UID.
  const trimmed = (userId || '').trim();
  return trimmed ? [trimmed] : [];
}

export async function getProperties(userId: string, _userEmail?: string): Promise<any[]> {
  if (!db || !userId) return [];
  const path = 'properties';
  try {
    const list: any[] = [];
    const seenIds = new Set<string>();
    const cleanUid = userId.trim();

    if (cleanUid) {
      try {
        const q = query(collection(db, 'properties'), where('ownerId', '==', cleanUid));
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId, firestoreDocId: docSnap.id });
          }
        });
      } catch (err) {
        console.warn(`[getProperties] query ownerId '==' notice:`, err);
      }

      // Also check for legacy 'userId' field strictly matching this exact userId
      try {
        const qLegacy = query(collection(db, 'properties'), where('userId', '==', cleanUid));
        const snap = await getDocs(qLegacy);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId && data.ownerId !== cleanUid) return;
          if (data.userId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId, firestoreDocId: docSnap.id });
          }
        });
      } catch {}
    }

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Contacts Service
export async function saveContact(userId: string, contact: any): Promise<void> {
  if (!db) return;
  try {
    const compressedContact = await compressObjectImages(contact);
    const cleanContact = safeJsonClone(compressedContact);
    const normEmail = (cleanContact.email || '').trim().toLowerCase();

    // Unique Email Constraint: A logged user cannot have 2 contacts with the same email in Firestore!
    let targetDocId = cleanContact.firestoreDocId || cleanContact.id;

    if (normEmail && userId) {
      try {
        const qOwner = query(collection(db, 'contacts'), where('ownerId', '==', userId));
        const snap = await getDocs(qOwner);
        const matchingDocIds: string[] = [];

        snap.forEach(d => {
          const data = d.data();
          const docEmail = (data.email || '').trim().toLowerCase();
          if (data.ownerId === userId && docEmail === normEmail) {
            matchingDocIds.push(d.id);
          }
        });

        if (matchingDocIds.length > 0) {
          // Reuse existing document ID to update rather than duplicate
          targetDocId = matchingDocIds[0];
          // Delete any extra duplicate documents for this email owned by this user
          for (let i = 1; i < matchingDocIds.length; i++) {
            console.log(`[saveContact] Cleaning up duplicate contact doc ${matchingDocIds[i]} for email ${normEmail}`);
            await deleteDoc(doc(db, 'contacts', matchingDocIds[i]));
          }
        }
      } catch (err) {
        console.warn("[saveContact] Duplicate email check notice:", err);
      }
    }

    if (!targetDocId) {
      targetDocId = doc(collection(db, 'contacts')).id;
    }

    const path = `contacts/${targetDocId}`;
    await setDoc(doc(db, 'contacts', targetDocId), {
      ...cleanContact,
      id: targetDocId,
      email: cleanContact.email ? cleanContact.email.trim() : '',
      ownerId: userId,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `contacts/${contact.id || 'unknown'}`);
  }
}

export async function deleteContact(contactId: string, contactEmail?: string, userId?: string): Promise<void> {
  if (!db) return;
  const path = `contacts/${contactId}`;
  try {
    const normEmail = (contactEmail || '').trim().toLowerCase();

    // 1. Direct delete of the specified document ID
    try {
      if (contactId) {
        await deleteDoc(doc(db, 'contacts', contactId));
      }
    } catch (e) {
      console.warn(`[deleteContact] Direct deleteDoc warning for ${contactId}:`, e);
    }

    // 2. Query contacts collection to find and delete ANY document matching internal id for this user
    if (contactId && userId) {
      try {
        const qId = query(collection(db, 'contacts'), where('ownerId', '==', userId), where('id', '==', contactId));
        const snapId = await getDocs(qId);
        for (const d of snapId.docs) {
          if (d.data().ownerId === userId) {
            await deleteDoc(doc(db, 'contacts', d.id));
          }
        }
      } catch (e) {
        console.warn(`[deleteContact] Delete by internal id query warning:`, e);
      }
    }

    // 3. Strict Unique Email Deletion: Delete ONLY this user's contact documents matching this email
    if (normEmail && userId) {
      try {
        const qOwner = query(collection(db, 'contacts'), where('ownerId', '==', userId));
        const snap = await getDocs(qOwner);
        for (const d of snap.docs) {
          const data = d.data();
          const docEmail = (data.email || '').trim().toLowerCase();
          if (data.ownerId === userId && docEmail === normEmail) {
            console.log(`[deleteContact] Deleting contact document ${d.id} matching email ${normEmail}`);
            await deleteDoc(doc(db, 'contacts', d.id));
          }
        }
      } catch (e) {
        console.warn(`[deleteContact] Delete by email query warning:`, e);
      }
    }

    // 4. Remove contact from any properties in Firestore belonging to this user
    if (userId) {
      try {
        const props = await getProperties(userId);
        for (const p of props) {
          if (p.contacts && p.contacts.length > 0) {
            const remaining = p.contacts.filter((pc: any) => {
              if (contactId && pc.id === contactId) return false;
              if (normEmail && (pc.email || '').trim().toLowerCase() === normEmail) return false;
              return true;
            });
            if (remaining.length !== p.contacts.length) {
              console.log(`[deleteContact] Removing contact from property ${p.id} contacts array`);
              await saveProperty(userId, { ...p, contacts: remaining });
            }
          }
        }
      } catch (e) {
        console.warn(`[deleteContact] Clean property contacts warning:`, e);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getContacts(userId: string, _userEmail?: string): Promise<any[]> {
  if (!db || !userId) return [];
  const path = 'contacts';
  try {
    const list: any[] = [];
    const seenIds = new Set<string>();
    const cleanUid = userId.trim();

    if (cleanUid) {
      try {
        const q = query(collection(db, 'contacts'), where('ownerId', '==', cleanUid));
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId !== cleanUid) return;
          const docId = docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId, firestoreDocId: docId });
          }
        });
      } catch (err) {
        console.warn(`[getContacts] query ownerId '==' notice:`, err);
      }
    }

    return deduplicateContacts(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Tenants Service
export async function saveTenant(
  userId: string,
  tenant: any,
  options?: { rethrowOnError?: boolean }
): Promise<void> {
  if (!db) return;
  const targetDocId = String(tenant?.firestoreDocId || tenant?.id || '').trim();
  if (!targetDocId) return;
  const path = `tenants/${targetDocId}`;
  try {
    const compressedTenant = await compressObjectImages(tenant);
    const cleanTenant = safeJsonClone(compressedTenant);
    delete cleanTenant.firestoreDocId;
    await setDoc(doc(db, 'tenants', targetDocId), {
      ...cleanTenant,
      id: cleanTenant.id || targetDocId,
      ownerId: userId,
      createdAt: cleanTenant.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    if (options?.rethrowOnError) {
      throw error;
    }
  }
}

export async function deleteTenant(tenantId: string): Promise<void> {
  if (!db) return;
  const path = `tenants/${tenantId}`;
  try {
    await deleteDoc(doc(db, 'tenants', tenantId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getTenants(userId: string, _userEmail?: string): Promise<any[]> {
  if (!db || !userId) return [];
  const path = 'tenants';
  try {
    const list: any[] = [];
    const seenIds = new Set<string>();
    const cleanUid = userId.trim();

    if (cleanUid) {
      try {
        const q = query(collection(db, 'tenants'), where('ownerId', '==', cleanUid));
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId, firestoreDocId: docSnap.id });
          }
        });
      } catch (err) {
        console.warn(`[getTenants] query ownerId '==' notice:`, err);
      }
    }

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// Suppliers Service
export async function saveSupplier(userId: string, supplier: any): Promise<void> {
  if (!db) return;
  const path = `services/${supplier.id}`;
  try {
    const cleanSupplier = safeJsonClone(supplier);
    await setDoc(doc(db, 'services', supplier.id), {
      ...cleanSupplier,
      ownerId: userId,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSupplier(supplierId: string): Promise<void> {
  if (!db) return;
  const path = `services/${supplierId}`;
  try {
    await deleteDoc(doc(db, 'services', supplierId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getSuppliers(userId: string, _userEmail?: string): Promise<any[]> {
  if (!db || !userId) return [];
  const path = 'services';
  try {
    const list: any[] = [];
    const seenIds = new Set<string>();
    const cleanUid = userId.trim();

    if (cleanUid) {
      try {
        const qOwner = query(collection(db, 'services'), where('ownerId', '==', cleanUid));
        const snapOwner = await getDocs(qOwner);
        snapOwner.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId });
          }
        });
      } catch (err) {
        console.warn(`[getSuppliers] query ownerId '==' notice:`, err);
      }

      try {
        const qUser = query(collection(db, 'services'), where('userId', '==', cleanUid));
        const snapUser = await getDocs(qUser);
        snapUser.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId && data.ownerId !== cleanUid) return;
          if (data.userId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId });
          }
        });
      } catch {
        // Non-fatal
      }
    }

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function runFirestoreDiagnostics(userId: string): Promise<{ success: boolean; error?: string }> {
  if (!db) return { success: false, error: "Database instance is not initialized (db = null)" };
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      connectionTestPing: new Date().toISOString()
    }, { merge: true });
    return { success: true };
  } catch (error: any) {
    console.error("Connection diagnostics failed:", error);
    return { success: false, error: error?.message || String(error) };
  }
}

// Document Scans Service
export async function saveDocumentScan(userId: string, scan: any): Promise<void> {
  if (!db) return;
  const path = `document_scans/${scan.id}`;
  try {
    const cleanScan = safeJsonClone(scan);
    await setDoc(doc(db, 'document_scans', scan.id), {
      ...cleanScan,
      ownerId: userId,
      createdAt: scan.createdAt || new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDocumentScan(scanId: string): Promise<void> {
  if (!db) return;
  const path = `document_scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'document_scans', scanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getDocumentScans(userId: string): Promise<any[]> {
  if (!db) return [];
  const path = 'document_scans';
  try {
    const q = query(collection(db, 'document_scans'), where('ownerId', '==', userId));
    const snap = await getDocs(q);
    const list: any[] = [];
    snap.forEach(docSnap => {
      list.push(docSnap.data());
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// User Sandboxed Gmail MCP Integration Service
export async function saveUserGmailIntegration(userId: string, userEmail: string, config: any): Promise<void> {
  if (!db || !userId) return;
  const path = `gmail_integrations/${userId}`;
  try {
    const cleanData = safeJsonClone({
      userId,
      userEmail: userEmail || '',
      connected: Boolean(config.connected),
      accountEmail: config.accountEmail || '',
      serverUrl: config.serverUrl || 'https://gmail.googleapis.com/gmail/v1',
      serverPort: config.serverPort || '443',
      protocol: config.protocol || 'http',
      authStatus: config.authStatus || (config.connected ? 'authenticated' : 'disconnected'),
      aiAgentActive: Boolean(config.aiAgentActive),
      scanIntervalSec: config.scanIntervalSec || 60,
      lastScanTimestamp: config.lastScanTimestamp || null,
      mcpAuthToken: config.mcpAuthToken || '',
      detectedEmails: Array.isArray(config.detectedEmails) ? config.detectedEmails : [],
      updatedAt: new Date().toISOString()
    });
    await setDoc(doc(db, 'gmail_integrations', userId), cleanData, { merge: true });
    if (userEmail && userEmail.includes('@')) {
      const emailDocId = encodeURIComponent(userEmail.toLowerCase());
      await setDoc(doc(db, 'gmail_integrations', emailDocId), cleanData, { merge: true }).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserGmailIntegration(userId: string, userEmail?: string): Promise<any | null> {
  if (!db || !userId) return null;
  const path = `gmail_integrations/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'gmail_integrations', userId));
    if (snap.exists()) {
      return snap.data();
    }
    if (userEmail && userEmail.includes('@')) {
      const emailDocId = encodeURIComponent(userEmail.toLowerCase());
      const emailSnap = await getDoc(doc(db, 'gmail_integrations', emailDocId));
      if (emailSnap.exists()) {
        return emailSnap.data();
      }
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function deleteUserGmailIntegration(userId: string, userEmail?: string): Promise<void> {
  if (!db || !userId) return;
  const path = `gmail_integrations/${userId}`;
  try {
    await deleteDoc(doc(db, 'gmail_integrations', userId));
    if (userEmail && userEmail.includes('@')) {
      const emailDocId = encodeURIComponent(userEmail.toLowerCase());
      await deleteDoc(doc(db, 'gmail_integrations', emailDocId)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Standalone Files Cross-Environment SaaS Service
export async function saveStandaloneFile(userId: string, userEmail: string, file: any): Promise<void> {
  if (!db || !userId) return;
  const fileId = file.id || `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const path = `standalone_files/${fileId}`;
  try {
    const rawDataUrl = file.url || file.dataUrl || '';
    const cleanFile: any = safeJsonClone({
      id: fileId,
      name: file.name || 'document',
      type: (file.type || 'file').toLowerCase(),
      rawType: file.rawType || file.type || 'application/octet-stream',
      size: file.size || '',
      byteSize: file.byteSize || (rawDataUrl ? Math.round((rawDataUrl.length * 3) / 4) : 0),
      dateAdded: file.dateAdded || new Date().toISOString().split('T')[0],
      propertyId: file.propertyId || null,
      propertyName: file.propertyName || null,
      notes: file.notes || null,
      ownerId: userId,
      ownerEmail: (userEmail || '').toLowerCase(),
      updatedAt: new Date().toISOString()
    });

    // Chunking support: If data URL exceeds 700KB, store in subcollection chunks to respect Firestore 1MB doc limits
    if (rawDataUrl && rawDataUrl.length > 700000) {
      const CHUNK_SIZE = 500000;
      const totalChunks = Math.ceil(rawDataUrl.length / CHUNK_SIZE);
      cleanFile.hasChunks = true;
      cleanFile.totalChunks = totalChunks;
      cleanFile.dataUrl = ''; // Leave parent document lightweight

      // 1. Save parent document
      await setDoc(doc(db, 'standalone_files', fileId), cleanFile, { merge: true });

      // 2. Save chunks in subcollection
      for (let i = 0; i < totalChunks; i++) {
        const chunkData = rawDataUrl.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await setDoc(doc(db, 'standalone_files', fileId, 'chunks', `chunk_${i}`), {
          chunkIdx: i,
          totalChunks,
          data: chunkData,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
    } else {
      cleanFile.hasChunks = false;
      cleanFile.totalChunks = 1;
      cleanFile.dataUrl = rawDataUrl;
      await setDoc(doc(db, 'standalone_files', fileId), cleanFile, { merge: true });
    }

    // Also mirror to legacy user path for backwards compatibility
    await setDoc(doc(db, 'users', userId, 'standalone_files', fileId), {
      ...cleanFile,
      dataUrl: cleanFile.hasChunks ? '' : cleanFile.dataUrl
    }, { merge: true }).catch(() => {});

    // Cache locally in IndexedDB & memory
    if (rawDataUrl) {
      await saveFileToStorage(fileId, cleanFile.name, cleanFile.rawType, rawDataUrl, cleanFile.size);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getStandaloneFiles(userId: string, userEmail?: string): Promise<any[]> {
  if (!db || !userId) return [];
  const path = 'standalone_files';
  try {
    const list: any[] = [];
    const seenIds = new Set<string>();
    const cleanUid = userId.trim();

    if (cleanUid) {
      try {
        const q = query(collection(db, 'standalone_files'), where('ownerId', '==', cleanUid));
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.ownerId !== cleanUid) return;
          const docId = data.id || docSnap.id;
          if (docId && !seenIds.has(docId)) {
            seenIds.add(docId);
            list.push({ ...data, id: docId });
          }
        });
      } catch (err) {
        console.warn(`[getStandaloneFiles] query ownerId '==' notice:`, err);
      }
    }

    // Also check legacy subcollection 'users/{userId}/standalone_files' and migrate
    try {
      const legacySnap = await getDocs(collection(db, 'users', userId, 'standalone_files'));
      for (const docSnap of legacySnap.docs) {
        const legacyData = docSnap.data();
        const docId = legacyData.id || docSnap.id;
        if (docId && !seenIds.has(docId)) {
          seenIds.add(docId);
          list.push({ ...legacyData, id: docId });
          // Migrate to top-level collection for cross-environment sync
          saveStandaloneFile(userId, userEmail || '', { ...legacyData, id: docId }).catch(() => {});
        }
      }
    } catch {}

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function deleteStandaloneFile(fileId: string, userId?: string): Promise<void> {
  if (!db || !fileId) return;
  const path = `standalone_files/${fileId}`;
  try {
    // 1. Delete chunks subcollection if any
    try {
      const chunksSnap = await getDocs(collection(db, 'standalone_files', fileId, 'chunks'));
      for (const c of chunksSnap.docs) {
        await deleteDoc(c.ref).catch(() => {});
      }
    } catch {}

    // 2. Delete parent standalone_files document
    await deleteDoc(doc(db, 'standalone_files', fileId));

    // 3. Delete from legacy user subcollection if exists
    if (userId) {
      await deleteDoc(doc(db, 'users', userId, 'standalone_files', fileId)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStandaloneFileContent(fileId: string): Promise<string | null> {
  if (!fileId) return null;

  // 1. Check local cache (RAM, LocalStorage, IndexedDB)
  const localUrl = await getFileDataUrl(fileId);
  if (localUrl) return localUrl;

  if (!db) return null;

  try {
    // 2. Check standalone_files doc in Firestore
    const fileSnap = await getDoc(doc(db, 'standalone_files', fileId));
    if (fileSnap.exists()) {
      const data = fileSnap.data();
      if (data.dataUrl && data.dataUrl.trim() !== '') {
        await saveFileToStorage(fileId, data.name || fileId, data.rawType || data.type || 'application/octet-stream', data.dataUrl, data.size);
        return data.dataUrl;
      }

      // If chunked, assemble from chunks subcollection
      if (data.hasChunks && data.totalChunks > 0) {
        const chunksSnap = await getDocs(collection(db, 'standalone_files', fileId, 'chunks'));
        const chunkList: { chunkIdx: number; data: string }[] = [];
        chunksSnap.forEach(cs => {
          const cData = cs.data();
          chunkList.push({ chunkIdx: cData.chunkIdx ?? 0, data: cData.data || '' });
        });
        chunkList.sort((a, b) => a.chunkIdx - b.chunkIdx);
        const fullDataUrl = chunkList.map(c => c.data).join('');
        if (fullDataUrl) {
          await saveFileToStorage(fileId, data.name || fileId, data.rawType || data.type || 'application/octet-stream', fullDataUrl, data.size);
          return fullDataUrl;
        }
      }
    }

    // 3. Fallback: Check attachments subcollection
    const attSnap = await getDocs(collectionGroup(db, 'attachments'));
    for (const d of attSnap.docs) {
      if (d.id === fileId || d.data().id === fileId) {
        const aData = d.data();
        if (aData.dataUrl) {
          await saveFileToStorage(fileId, aData.name || fileId, aData.type || 'application/octet-stream', aData.dataUrl, aData.size);
          return aData.dataUrl;
        }
      }
    }
  } catch (err) {
    console.warn('[fetchStandaloneFileContent] notice:', err);
  }

  return null;
}

// User-scoped Custom Service Categories Persistence
export async function saveUserCustomCategories(userId: string, categories: string[]): Promise<void> {
  if (!db || !userId) return;
  try {
    await setDoc(doc(db, 'users', userId), {
      customServiceCategories: categories,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    console.warn("[Firestore] Failed to save custom service categories:", err);
  }
}

export async function fetchUserCustomCategories(userId: string): Promise<string[]> {
  if (!db || !userId) return [];
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data?.customServiceCategories)) {
        return data.customServiceCategories;
      }
    }
  } catch (err) {
    console.warn("[Firestore] Failed to fetch custom service categories:", err);
  }
  return [];
}

export interface ReferralSourceRecord {
  userId: string;
  userEmail?: string;
  source: string;
  otherDetails?: string;
  language?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function saveReferralSource(
  userId: string,
  payload: Omit<ReferralSourceRecord, 'userId' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  if (!db || !userId) return;
  const now = new Date().toISOString();
  const path = `referral_sources/${userId}`;
  try {
    const cleanSource = String(payload.source || '').trim();
    const cleanOther = payload.otherDetails ? String(payload.otherDetails).trim() : '';
    const record: ReferralSourceRecord = {
      userId,
      userEmail: (payload.userEmail || '').trim().toLowerCase(),
      source: cleanSource,
      otherDetails: cleanOther,
      language: payload.language || 'en',
      createdAt: now,
      updatedAt: now,
    };
    await Promise.allSettled([
      setDoc(doc(db, 'referral_sources', userId), record, { merge: true }),
      setDoc(
        doc(db, 'users', userId),
        {
          referralSource: cleanSource,
          referralSourceOther: cleanOther,
          onboardingCompleted: true,
          updatedAt: now,
        },
        { merge: true }
      ),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const legacyMigrationInFlight = new Map<string, Promise<boolean>>();
const legacyMigrationCompletedCache = new Set<string>();

/**
 * Automatically re-links cloned PropertyGenius Firestore records (which were keyed
 * by the user's previous PropertyGenius Auth UID) to their new KeyCollect Auth UID
 * using their verified email address. Concurrent callers share the same in-flight
 * promise so initial hydration and onSnapshot seeding always wait for completion.
 */
export async function migrateLegacyUserDataByEmail(
  newUserId: string,
  userEmail?: string
): Promise<boolean> {
  if (!db || !newUserId || !userEmail) return false;
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) return false;

  const cacheKey = `${newUserId}:${cleanEmail}`;
  if (legacyMigrationCompletedCache.has(cacheKey)) return false;

  const existingPromise = legacyMigrationInFlight.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const runPromise = (async (): Promise<boolean> => {
    const LEGACY_MIGRATION_VERSION = 3;

    try {
      // 1. Check if this new KeyCollect UID already completed v3 migration cleanly
      const newUserRef = doc(db, 'users', newUserId);
      const newUserSnap = await getDoc(newUserRef);
      const existingNewData = newUserSnap.exists() ? newUserSnap.data() : null;
      if (
        existingNewData?.legacyMigrationCompletedAt &&
        (existingNewData?.legacyMigrationVersion ?? 1) >= LEGACY_MIGRATION_VERSION
      ) {
        legacyMigrationCompletedCache.add(cacheKey);
        return false;
      }

      // 2. Discover any legacy UID(s) matching this verified email across all identity collections
      const legacyUids = new Set<string>();
      let legacyProfileData: Record<string, any> | null = null;

      if (typeof existingNewData?.legacyOwnerUid === 'string' && existingNewData.legacyOwnerUid && existingNewData.legacyOwnerUid !== newUserId) {
        legacyUids.add(existingNewData.legacyOwnerUid);
      }
      if (Array.isArray(existingNewData?.legacyOwnerUids)) {
        for (const uidItem of existingNewData.legacyOwnerUids) {
          if (typeof uidItem === 'string' && uidItem && uidItem !== newUserId) {
            legacyUids.add(uidItem);
          }
        }
      }

      try {
        const regSnap = await getDoc(doc(db, 'registered_emails', cleanEmail));
        if (regSnap.exists()) {
          const regData = regSnap.data();
          if (typeof regData?.userId === 'string' && regData.userId && regData.userId !== newUserId) {
            legacyUids.add(regData.userId);
          }
          if (typeof regData?.legacyUserId === 'string' && regData.legacyUserId && regData.legacyUserId !== newUserId) {
            legacyUids.add(regData.legacyUserId);
          }
        }
      } catch (err) {
        console.warn('[Firestore Migration] registered_emails lookup notice:', err);
      }

      try {
        const sentSnap = await getDoc(doc(db, 'sent_welcome_emails', cleanEmail));
        if (sentSnap.exists()) {
          const sentUid = sentSnap.data()?.userId;
          if (typeof sentUid === 'string' && sentUid && sentUid !== newUserId) {
            legacyUids.add(sentUid);
          }
        }
      } catch (err) {
        console.warn('[Firestore Migration] sent_welcome_emails lookup notice:', err);
      }

      try {
        const qUsers = query(collection(db, 'users'), where('email', '==', cleanEmail));
        const usersSnap = await getDocs(qUsers);
        usersSnap.forEach((d) => {
          if (d.id !== newUserId) {
            legacyUids.add(d.id);
            if (!legacyProfileData) {
              legacyProfileData = d.data();
            }
          }
        });
      } catch (err) {
        console.warn('[Firestore Migration] users email query notice:', err);
      }

      // Also try exact original casing in case legacy profile stored mixed-case email
      const rawEmail = userEmail.trim();
      if (rawEmail !== cleanEmail) {
        try {
          const qUsersRaw = query(collection(db, 'users'), where('email', '==', rawEmail));
          const usersSnapRaw = await getDocs(qUsersRaw);
          usersSnapRaw.forEach((d) => {
            if (d.id !== newUserId) {
              legacyUids.add(d.id);
              if (!legacyProfileData) {
                legacyProfileData = d.data();
              }
            }
          });
        } catch (err) {
          console.warn('[Firestore Migration] users raw-email query notice:', err);
        }
      }

      if (legacyUids.size === 0) {
        legacyMigrationCompletedCache.add(cacheKey);
        return false;
      }

      const legacyUidList = Array.from(legacyUids);
      const primaryLegacyUid = legacyUidList[0];

      // If we found legacy UID via registered_emails / sent_welcome_emails, try reading its profile doc
      if (!legacyProfileData) {
        for (const oldUid of legacyUidList) {
          try {
            const legacyProfileSnap = await getDoc(doc(db, 'users', oldUid));
            if (legacyProfileSnap.exists()) {
              legacyProfileData = legacyProfileSnap.data();
              break;
            }
          } catch {}
        }
      }

      const now = new Date().toISOString();
      const ownerCollections = [
        'properties',
        'contacts',
        'tenants',
        'services',
        'document_scans',
        'standalone_files',
      ];

      let migratedPropertiesCount = 0;
      let migratedTotalCount = 0;
      let failedOperationsCount = 0;

      // 3. Re-link ownerId across all user-owned collections for each verified legacy UID
      for (const oldUid of legacyUidList) {
        // Record current legacyOwnerUid on the new user doc first so Firestore rules authorize reclaiming
        try {
          await setDoc(
            newUserRef,
            {
              ...(legacyProfileData || {}),
              ...(existingNewData || {}),
              email: cleanEmail,
              legacyOwnerUid: oldUid,
              legacyOwnerUids: legacyUidList,
              migratedFromLegacyUid: primaryLegacyUid,
              updatedAt: now,
            },
            { merge: true }
          );
        } catch (claimErr) {
          failedOperationsCount++;
          console.warn(`[Firestore Migration] Failed setting legacyOwnerUid=${oldUid} on users/${newUserId}:`, claimErr);
          continue;
        }

        for (const colName of ownerCollections) {
          try {
            const qOwner = query(collection(db, colName), where('ownerId', '==', oldUid));
            const snap = await getDocs(qOwner);
            const writes: Promise<void>[] = [];
            snap.forEach((d) => {
              const pData = d.data();
              const isDemoProp =
                colName === 'properties' &&
                (pData?.isDemo === true ||
                  pData?.isDemoProperty === true ||
                  String(d.id || '').startsWith('demo-property-') ||
                  String(d.id || '').startsWith('prop-demo-') ||
                  (pData?.name === 'Demo Property' && pData?.address === '12 Park Lane NYC'));
              if (isDemoProp) {
                return;
              }
              const isRealProperty = colName === 'properties';
              writes.push(
                setDoc(
                  doc(db, colName, d.id),
                  {
                    ownerId: newUserId,
                    legacyOwnerId: oldUid,
                    updatedAt: now,
                  },
                  { merge: true }
                )
                  .then(() => {
                    migratedTotalCount++;
                    if (isRealProperty) {
                      migratedPropertiesCount++;
                    }
                  })
                  .catch((wErr) => {
                    failedOperationsCount++;
                    console.warn(`[Firestore Migration] Failed re-linking ${colName}/${d.id}:`, wErr);
                  })
              );
            });
            if (writes.length > 0) {
              await Promise.allSettled(writes);
            }
          } catch (qErr) {
            failedOperationsCount++;
            console.warn(`[Firestore Migration] Query ${colName} (ownerId=${oldUid}) notice:`, qErr);
          }

          if (colName === 'properties' || colName === 'services') {
            try {
              const qLegacyUser = query(collection(db, colName), where('userId', '==', oldUid));
              const snapLegacy = await getDocs(qLegacyUser);
              const writes: Promise<void>[] = [];
              snapLegacy.forEach((d) => {
                const pData = d.data();
                const isRealProperty =
                  colName === 'properties' &&
                  !pData?.isDemo &&
                  !pData?.isDemoProperty &&
                  !String(d.id || '').startsWith('demo-property-') &&
                  !String(d.id || '').startsWith('prop-demo-');
                writes.push(
                  setDoc(
                    doc(db, colName, d.id),
                    {
                      ownerId: newUserId,
                      userId: newUserId,
                      legacyOwnerId: oldUid,
                      updatedAt: now,
                    },
                    { merge: true }
                  )
                    .then(() => {
                      migratedTotalCount++;
                      if (isRealProperty) {
                        migratedPropertiesCount++;
                      }
                    })
                    .catch((wErr) => {
                      failedOperationsCount++;
                      console.warn(`[Firestore Migration] Failed re-linking legacy userId ${colName}/${d.id}:`, wErr);
                    })
                );
              });
              if (writes.length > 0) {
                await Promise.allSettled(writes);
              }
            } catch (qErr) {
              console.warn(`[Firestore Migration] Query ${colName} (userId=${oldUid}) notice:`, qErr);
            }
          }
        }

        // Copy legacy users/{oldUid}/standalone_files subcollection docs if any
        try {
          const legacyFilesSnap = await getDocs(collection(db, 'users', oldUid, 'standalone_files'));
          for (const d of legacyFilesSnap.docs) {
            const fData = d.data();
            const docId = fData.id || d.id;
            try {
              await setDoc(
                doc(db, 'standalone_files', docId),
                { ...fData, id: docId, ownerId: newUserId, legacyOwnerId: oldUid, updatedAt: now },
                { merge: true }
              );
              migratedTotalCount++;
            } catch {}
          }
        } catch {}

        // Copy per-UID singleton docs (gmail_integrations, referral_sources)
        try {
          const gmailSnap = await getDoc(doc(db, 'gmail_integrations', oldUid));
          if (gmailSnap.exists()) {
            await setDoc(
              doc(db, 'gmail_integrations', newUserId),
              { ...gmailSnap.data(), userId: newUserId, updatedAt: now },
              { merge: true }
            );
            migratedTotalCount++;
          }
        } catch {}

        try {
          const refSnap = await getDoc(doc(db, 'referral_sources', oldUid));
          if (refSnap.exists()) {
            await setDoc(
              doc(db, 'referral_sources', newUserId),
              { ...refSnap.data(), userId: newUserId, updatedAt: now },
              { merge: true }
            );
            migratedTotalCount++;
          }
        } catch {}
      }

      // 4. If real properties exist under newUserId (newly migrated or pre-existing), remove any auto-seeded demo property
      try {
        const qNewProps = query(collection(db, 'properties'), where('ownerId', '==', newUserId));
        const newPropsSnap = await getDocs(qNewProps);
        let hasRealProps = migratedPropertiesCount > 0;
        const demoDocIds: string[] = [];
        newPropsSnap.forEach((d) => {
          const data = d.data();
          const isDemo =
            data?.isDemo === true ||
            data?.isDemoProperty === true ||
            String(d.id).startsWith('demo-property-') ||
            String(d.id).startsWith('prop-demo-') ||
            (data?.name === 'Demo Property' && data?.address === '12 Park Lane NYC');
          if (isDemo) {
            demoDocIds.push(d.id);
          } else {
            hasRealProps = true;
          }
        });
        if (hasRealProps && demoDocIds.length > 0) {
          await Promise.allSettled(
            demoDocIds.map((id) => deleteDoc(doc(db, 'properties', id)).catch(() => {}))
          );
        }
      } catch {}

      // 5. Only mark v3 migration complete if all operations succeeded cleanly (otherwise allow retry)
      if (failedOperationsCount === 0) {
        await Promise.allSettled([
          setDoc(
            newUserRef,
            {
              legacyOwnerUid: primaryLegacyUid,
              legacyMigrationCompletedAt: now,
              legacyMigrationVersion: LEGACY_MIGRATION_VERSION,
              legacyMigratedCount: migratedTotalCount,
              updatedAt: now,
            },
            { merge: true }
          ),
          setDoc(
            doc(db, 'registered_emails', cleanEmail),
            {
              email: cleanEmail,
              userId: newUserId,
              legacyUserId: primaryLegacyUid,
              migratedAt: now,
            },
            { merge: true }
          ),
        ]);
        legacyMigrationCompletedCache.add(cacheKey);
      } else {
        console.warn(
          `[Firestore Migration] Completed with ${failedOperationsCount} failed operation(s) for ${cleanEmail}; will retry on next session.`
        );
      }

      console.log(
        `[Firestore Migration] Completed v${LEGACY_MIGRATION_VERSION} migration for ${cleanEmail} (${legacyUidList.join(', ')} -> ${newUserId}): ${migratedTotalCount} record(s), ${migratedPropertiesCount} real property(ies), ${failedOperationsCount} failure(s)`
      );
      return migratedTotalCount > 0;
    } catch (err) {
      console.warn('[Firestore Migration] Legacy data migration notice:', err);
      return false;
    } finally {
      legacyMigrationInFlight.delete(cacheKey);
    }
  })();

  legacyMigrationInFlight.set(cacheKey, runPromise);
  return runPromise;
}



