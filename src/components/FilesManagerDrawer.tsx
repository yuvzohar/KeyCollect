import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Search, 
  FolderOpen, 
  Upload, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Download, 
  Share2, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  FileSpreadsheet, 
  Archive, 
  Building2, 
  Receipt, 
  Milestone as MilestoneIcon, 
  UserCheck, 
  Calendar, 
  ChevronDown, 
  ArrowUpDown, 
  Check, 
  AlertTriangle, 
  Loader2, 
  Eye, 
  FileUp, 
  Sparkles,
  Info,
  Clock
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { Property, Bill, Milestone, AppDocument, AppImage, Tenant } from '../types';
import { saveFileToStorage, deleteFileFromStorage, downloadFile, shareFile, formatByteSize } from '../lib/fileStorage';
import DocumentPreviewModal, { PreviewableDocument } from './DocumentPreviewModal';
import { auth, db, logAnalyticsEvent } from '../lib/firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, query, where, onSnapshot } from 'firebase/firestore';
import { 
  saveStandaloneFile, 
  getStandaloneFiles, 
  deleteStandaloneFile, 
  resolveTargetOwners 
} from '../lib/firestoreService';
import { safeLocalStorageSetItem } from '../lib/storage';

export interface ManagedFileItem {
  id: string;
  name: string;
  type: string; // extension or mime category
  rawType?: string;
  url?: string;
  dataUrl?: string;
  size?: string;
  dateAdded: string;
  propertyId?: string;
  propertyName?: string;
  itemType: 'expense' | 'milestone_doc' | 'milestone_image' | 'tenant_file' | 'standalone';
  itemLabel: string;
  notes?: string;
  reference?: {
    propertyId: string;
    propertyName: string;
    phase: 'planning' | 'work' | 'ready';
    type: 'bill' | 'milestone' | 'tenant';
    itemId: string;
    billId?: string;
    milestoneId?: string;
    tenantId?: string;
    subId?: string;
  };
}

export interface StandaloneFileRecord {
  id: string;
  name: string;
  type: string;
  rawType?: string;
  url?: string;
  dataUrl?: string;
  size?: string;
  dateAdded: string;
  propertyId?: string;
  propertyName?: string;
  notes?: string;
}

interface FilesManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  tenants?: Tenant[];
  onUpdateProperty: (updatedProperty: Property) => void;
  onSaveTenant?: (updatedTenant: Tenant) => void;
  onNavigateToFile: (item: ManagedFileItem) => void;
  onOpenCalculator?: () => void;
}

type SortOption = 'latest' | 'oldest' | 'name_asc' | 'name_desc';
type FilterTab = 'all' | 'expenses' | 'milestones' | 'direct' | 'documents' | 'images' | 'tenants';

const STANDALONE_STORAGE_KEY = 'property_genius_standalone_files';

export function FilesManagerDrawer({
  isOpen,
  onClose,
  properties = [],
  tenants: tenantsProp = [],
  onUpdateProperty,
  onSaveTenant,
  onNavigateToFile,
  onOpenCalculator
}: FilesManagerDrawerProps) {
  const { t, language, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';

  // Search & Filter & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>('all');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Standalone Files state
  const [standaloneFiles, setStandaloneFiles] = useState<StandaloneFileRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STANDALONE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<ManagedFileItem | null>(null);
  const [fileToDelete, setFileToDelete] = useState<ManagedFileItem | null>(null);
  const [previewFile, setPreviewFile] = useState<PreviewableDocument | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add File Form state
  const [newFileName, setNewFileName] = useState('');
  const [newPropertyId, setNewPropertyId] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [uploadDataUrl, setUploadDataUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setIsSortDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync standalone files with Firestore in real-time across all SaaS environments
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    const setupSync = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser || currentUser.isAnonymous || !db) return;

      const userEmail = currentUser.email || '';
      const targetOwners = resolveTargetOwners(currentUser.uid, userEmail);

      // 1. Initial fetch & cross-environment migration
      try {
        const cloudFiles = await getStandaloneFiles(currentUser.uid, userEmail);
        if (active && cloudFiles.length > 0) {
          const mapped: StandaloneFileRecord[] = cloudFiles.map(f => ({
            id: f.id,
            name: f.name,
            type: f.type,
            rawType: f.rawType,
            url: f.dataUrl || f.url || undefined,
            size: f.size,
            dateAdded: f.dateAdded || new Date().toISOString().split('T')[0],
            propertyId: f.propertyId || undefined,
            propertyName: f.propertyName || undefined,
            notes: f.notes || undefined
          }));
          setStandaloneFiles(mapped);
          try {
            safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(mapped));
          } catch {}
        }
      } catch (err) {
        console.warn('[FilesManager] Initial fetch notice:', err);
      }

      // 2. Real-time onSnapshot listener for instant cross-device and cross-environment sync
      try {
        const q = query(collection(db, 'standalone_files'), where('ownerId', 'in', targetOwners));
        unsubscribe = onSnapshot(q, (snapshot) => {
          if (!active) return;
          const syncedFiles: StandaloneFileRecord[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data();
            syncedFiles.push({
              id: data.id || docSnap.id,
              name: data.name,
              type: data.type,
              rawType: data.rawType,
              url: data.dataUrl || undefined,
              size: data.size,
              dateAdded: data.dateAdded || (data.updatedAt ? data.updatedAt.split('T')[0] : new Date().toISOString().split('T')[0]),
              propertyId: data.propertyId || undefined,
              propertyName: data.propertyName || undefined,
              notes: data.notes || undefined
            });
          });

          setStandaloneFiles(syncedFiles);
          try {
            safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(syncedFiles));
          } catch {}
        }, (err) => {
          console.warn('[FilesManager] Real-time listener notice:', err);
        });
      } catch (listenErr) {
        console.warn('[FilesManager] Snapshot setup notice:', listenErr);
      }
    };

    setupSync();

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, [auth.currentUser?.uid]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => prev === msg ? null : prev);
    }, 3200);
  };

  // Helper to persist standalone files
  const persistStandaloneFiles = async (newList: StandaloneFileRecord[]) => {
    setStandaloneFiles(newList);
    try {
      safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(newList));
    } catch {}

    const currentUser = auth.currentUser;
    if (currentUser && !currentUser.isAnonymous && db) {
      try {
        for (const item of newList) {
          await saveStandaloneFile(currentUser.uid, currentUser.email || '', item);
        }
      } catch (err) {
        console.warn('[FilesManager] Firestore save notice:', err);
      }
    }
  };

  // 1. Gather all files across properties and standalone records
  const allFiles = useMemo<ManagedFileItem[]>(() => {
    const list: ManagedFileItem[] = [];

    // A. Property Expenses / Bills
    properties.forEach(prop => {
      const bills = prop.bills || [];
      bills.forEach(bill => {
        if (bill.attachments && bill.attachments.length > 0) {
          bill.attachments.forEach((att, idx) => {
            const ext = (att.name.split('.').pop() || att.type || 'file').toLowerCase();
            list.push({
              id: att.id || `bill-att-${bill.id}-${idx}`,
              name: att.name || `Attachment ${idx + 1}`,
              type: ext,
              rawType: att.type,
              url: att.url,
              dateAdded: (att as any).date || bill.date || new Date().toISOString().split('T')[0],
              propertyId: prop.id,
              propertyName: prop.name,
              itemType: 'expense',
              itemLabel: `${bill.name || (language === 'he' ? 'הוצאה' : 'Expense')} (${bill.category || (language === 'he' ? 'חשבון' : 'Bill')})`,
              reference: {
                propertyId: prop.id,
                propertyName: prop.name,
                phase: bill.phase || 'ready',
                type: 'bill',
                itemId: bill.id,
                billId: bill.id,
                subId: att.id
              }
            });
          });
        }
      });

      // B. Milestones (Documents & Images)
      const milestones = prop.milestones || [];
      milestones.forEach(m => {
        // Milestone Documents
        if (m.documents && m.documents.length > 0) {
          m.documents.forEach((docItem, idx) => {
            const ext = (docItem.name.split('.').pop() || docItem.type || 'doc').toLowerCase();
            list.push({
              id: docItem.id || `m-doc-${m.id}-${idx}`,
              name: docItem.name || `Doc ${idx + 1}`,
              type: ext,
              rawType: docItem.type,
              url: docItem.url,
              size: docItem.size,
              dateAdded: docItem.date || (m.date ? new Date(m.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
              propertyId: prop.id,
              propertyName: prop.name,
              itemType: 'milestone_doc',
              itemLabel: `${language === 'he' ? 'אבן דרך' : 'Milestone'}: ${m.name || ''}`,
              reference: {
                propertyId: prop.id,
                propertyName: prop.name,
                phase: m.phase || 'planning',
                type: 'milestone',
                itemId: m.id,
                milestoneId: m.id,
                subId: docItem.id
              }
            });
          });
        }

        // Milestone Images
        if (m.images && m.images.length > 0) {
          m.images.forEach((img, idx) => {
            const isObj = typeof img === 'object' && img !== null;
            const imgUrl = isObj ? (img as any).url : img;
            const imgName = isObj && (img as any).name ? (img as any).name : `${m.name} Photo ${idx + 1}.jpg`;
            const ext = (imgName.split('.').pop() || 'jpg').toLowerCase();
            const dateStr = isObj && (img as any).date 
              ? (img as any).date 
              : (m.date ? new Date(m.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);

            list.push({
              id: isObj && (img as any).id ? (img as any).id : `m-img-${m.id}-${idx}`,
              name: imgName,
              type: ext,
              rawType: 'image',
              url: imgUrl,
              dateAdded: dateStr,
              propertyId: prop.id,
              propertyName: prop.name,
              itemType: 'milestone_image',
              itemLabel: `${language === 'he' ? 'תמונת אבן דרך' : 'Milestone Image'}: ${m.name || ''}`,
              reference: {
                propertyId: prop.id,
                propertyName: prop.name,
                phase: m.phase || 'planning',
                type: 'milestone',
                itemId: m.id,
                milestoneId: m.id,
                subId: isObj ? (img as any).id : `img-${idx}`
              }
            });
          });
        }
      });
    });

    // C. Tenant Leases & Agreements from all tenants
    const allTenantsMap = new Map<string, Tenant>();

    if (Array.isArray(tenantsProp)) {
      tenantsProp.forEach(t => {
        if (t && t.id) allTenantsMap.set(t.id, t);
      });
    }

    properties.forEach(prop => {
      const propTenants = (prop as any).tenants;
      if (Array.isArray(propTenants)) {
        propTenants.forEach((t: Tenant) => {
          if (t && t.id && !allTenantsMap.has(t.id)) {
            allTenantsMap.set(t.id, t);
          }
        });
      }
    });

    try {
      const stored = localStorage.getItem('property_genius_tenants');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          parsed.forEach((t: Tenant) => {
            if (t && t.id) {
              const existing = allTenantsMap.get(t.id);
              if (!existing || (t.files && (!existing.files || t.files.length >= existing.files.length))) {
                allTenantsMap.set(t.id, t);
              }
            }
          });
        }
      }
    } catch {}

    allTenantsMap.forEach(ten => {
      const linkedProp = properties.find(p => p.id === ten.propertyId);
      const propName = linkedProp ? linkedProp.name : (language === 'he' ? 'דייר' : 'Tenant');
      const tenantName = `${ten.firstName || ''} ${ten.lastName || ''}`.trim() || (language === 'he' ? 'דייר' : 'Tenant');

      if (ten.files && ten.files.length > 0) {
        ten.files.forEach((tf, idx) => {
          const ext = (tf.name.split('.').pop() || tf.type || 'file').toLowerCase();
          list.push({
            id: tf.id || `ten-file-${ten.id}-${idx}`,
            name: tf.name,
            type: ext,
            rawType: tf.type,
            url: tf.dataUrl || (tf as any).url,
            size: tf.size ? (typeof tf.size === 'number' ? formatByteSize(tf.size) : tf.size) : undefined,
            dateAdded: tf.uploadedAt ? tf.uploadedAt.split(',')[0].trim() : new Date().toISOString().split('T')[0],
            propertyId: ten.propertyId,
            propertyName: propName,
            itemType: 'tenant_file',
            itemLabel: `${language === 'he' ? 'דייר' : 'Tenant'}: ${tenantName}`,
            reference: {
              propertyId: ten.propertyId || '',
              propertyName: propName,
              phase: 'ready',
              type: 'tenant',
              itemId: ten.id,
              tenantId: ten.id,
              subId: tf.id
            }
          });
        });
      }
    });

    // D. Standalone Files (Direct Uploads - reference is undefined, so Navigation button is disabled)
    standaloneFiles.forEach(f => {
      const ext = (f.name.split('.').pop() || f.type || 'file').toLowerCase();
      const linkedProp = f.propertyId ? properties.find(p => p.id === f.propertyId) : undefined;
      list.push({
        id: f.id,
        name: f.name,
        type: ext,
        rawType: f.type,
        url: f.url,
        size: f.size,
        dateAdded: f.dateAdded,
        propertyId: f.propertyId,
        propertyName: linkedProp ? linkedProp.name : (f.propertyName || (language === 'he' ? 'כללי' : 'General')),
        itemType: 'standalone',
        itemLabel: f.propertyName || (language === 'he' ? 'קובץ ישיר' : 'Direct Upload'),
        notes: f.notes,
        reference: undefined // Standalone! Navigation is disabled
      });
    });

    return list;
  }, [properties, standaloneFiles, tenantsProp, language]);

  // 2. Filter & Search
  const filteredFiles = useMemo(() => {
    let result = [...allFiles];

    // Filter by tab
    if (selectedFilter === 'expenses') {
      result = result.filter(f => f.itemType === 'expense');
    } else if (selectedFilter === 'milestones') {
      result = result.filter(f => f.itemType === 'milestone_doc' || f.itemType === 'milestone_image');
    } else if (selectedFilter === 'direct') {
      result = result.filter(f => f.itemType === 'standalone');
    } else if (selectedFilter === 'documents') {
      result = result.filter(f => !['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(f.type.toLowerCase()));
    } else if (selectedFilter === 'images') {
      result = result.filter(f => ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(f.type.toLowerCase()) || f.itemType === 'milestone_image');
    } else if (selectedFilter === 'tenants') {
      result = result.filter(f => f.itemType === 'tenant_file');
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(f => 
        f.name.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        (f.propertyName && f.propertyName.toLowerCase().includes(q)) ||
        (f.itemLabel && f.itemLabel.toLowerCase().includes(q)) ||
        (f.notes && f.notes.toLowerCase().includes(q))
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortOption === 'name_asc') {
        return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortOption === 'name_desc') {
        return b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: 'base' });
      }
      if (sortOption === 'oldest') {
        return new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime();
      }
      // 'latest' (Default)
      return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
    });

    return result;
  }, [allFiles, selectedFilter, searchQuery, sortOption]);

  // File Icon helper
  const getFileIcon = (type: string, isImage = false) => {
    const ext = type.toLowerCase();
    if (isImage || ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext)) {
      return <ImageIcon size={20} className="text-emerald-400" />;
    }
    if (ext.includes('pdf')) {
      return <FileText size={20} className="text-rose-400" />;
    }
    if (['doc', 'docx'].includes(ext)) {
      return <FileText size={20} className="text-blue-400" />;
    }
    if (['xls', 'xlsx', 'csv'].includes(ext)) {
      return <FileSpreadsheet size={20} className="text-teal-400" />;
    }
    if (['zip', 'rar', '7z', 'tar'].includes(ext)) {
      return <Archive size={20} className="text-purple-400" />;
    }
    if (['txt', 'md'].includes(ext)) {
      return <FileCode size={20} className="text-gray-400" />;
    }
    return <FileText size={20} className="text-amber-400" />;
  };

  // Handle File Input selection in Add File modal
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedUploadFile(file);
    if (!newFileName) {
      // Auto-populate name without extension
      const lastDot = file.name.lastIndexOf('.');
      setNewFileName(lastDot > 0 ? file.name.substring(0, lastDot) : file.name);
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      setUploadDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Submit Add File
  const handleAddFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUploadFile && !uploadDataUrl) {
      showToast(language === 'he' ? 'אנא בחר קובץ להעלאה' : 'Please select a file to upload');
      return;
    }

    setIsUploading(true);
    try {
      const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const ext = selectedUploadFile?.name.split('.').pop() || 'file';
      const cleanName = newFileName.trim() 
        ? (newFileName.includes('.') ? newFileName.trim() : `${newFileName.trim()}.${ext}`)
        : (selectedUploadFile?.name || `Document.${ext}`);

      const sizeStr = selectedUploadFile ? formatByteSize(selectedUploadFile.size) : 'Unknown size';
      const linkedProperty = newPropertyId ? properties.find(p => p.id === newPropertyId) : undefined;

      // Save to IndexedDB storage
      if (uploadDataUrl) {
        await saveFileToStorage(fileId, cleanName, selectedUploadFile?.type || 'application/octet-stream', uploadDataUrl, sizeStr);
      }

      const newRecord: StandaloneFileRecord = {
        id: fileId,
        name: cleanName,
        type: ext.toLowerCase(),
        url: uploadDataUrl || undefined,
        size: sizeStr,
        dateAdded: new Date().toISOString().split('T')[0],
        propertyId: newPropertyId || undefined,
        propertyName: linkedProperty ? linkedProperty.name : undefined,
        notes: newNotes.trim() || undefined
      };

      const updated = [newRecord, ...standaloneFiles];
      const currentUser = auth.currentUser;
      if (currentUser && !currentUser.isAnonymous) {
        await saveStandaloneFile(currentUser.uid, currentUser.email || '', newRecord);
      }
      setStandaloneFiles(updated);
      try {
        safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(updated));
      } catch {}

      logAnalyticsEvent('files_manager_upload', { fileName: cleanName, ext });

      // Reset form
      setIsAddModalOpen(false);
      setNewFileName('');
      setNewPropertyId('');
      setNewNotes('');
      setSelectedUploadFile(null);
      setUploadDataUrl(null);
    } catch (err) {
      console.error('[FilesManager] Upload error:', err);
      showToast(language === 'he' ? 'שגיאה בהעלאת הקובץ' : 'Error uploading file');
    } finally {
      setIsUploading(false);
    }
  };

  // Submit Edit File
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;

    const updatedName = editingFile.name.trim();
    if (!updatedName) return;

    try {
      // 1. If it is a Standalone File
      if (editingFile.itemType === 'standalone') {
        const linkedProperty = editingFile.propertyId ? properties.find(p => p.id === editingFile.propertyId) : undefined;
        const updatedRecord: StandaloneFileRecord = {
          id: editingFile.id,
          name: updatedName,
          type: editingFile.type,
          rawType: editingFile.rawType,
          url: editingFile.url,
          size: editingFile.size,
          dateAdded: editingFile.dateAdded,
          propertyId: editingFile.propertyId,
          propertyName: linkedProperty ? linkedProperty.name : undefined,
          notes: editingFile.notes
        };

        const currentUser = auth.currentUser;
        if (currentUser && !currentUser.isAnonymous) {
          await saveStandaloneFile(currentUser.uid, currentUser.email || '', updatedRecord);
        }

        const updatedList = standaloneFiles.map(f => f.id === editingFile.id ? updatedRecord : f);
        setStandaloneFiles(updatedList);
        try {
          safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(updatedList));
        } catch {}
      } 
      // 2. If it is attached to an Expense / Bill
      else if (editingFile.reference?.type === 'bill') {
        const prop = properties.find(p => p.id === editingFile.reference?.propertyId);
        if (prop) {
          const updatedBills = (prop.bills || []).map(b => {
            if (b.id === editingFile.reference?.billId) {
              const updatedAtts = (b.attachments || []).map(a => {
                if (a.id === editingFile.id || a.id === editingFile.reference?.subId || a.name === editingFile.name) {
                  return { ...a, name: updatedName };
                }
                return a;
              });
              return { ...b, attachments: updatedAtts };
            }
            return b;
          });
          onUpdateProperty({ ...prop, bills: updatedBills });
        }
      }
      // 3. If it is attached to a Milestone Document
      else if (editingFile.reference?.type === 'milestone') {
        const prop = properties.find(p => p.id === editingFile.reference?.propertyId);
        if (prop) {
          const updatedMilestones = (prop.milestones || []).map(m => {
            if (m.id === editingFile.reference?.milestoneId) {
              if (editingFile.itemType === 'milestone_doc') {
                const updatedDocs = (m.documents || []).map(d => {
                  if (d.id === editingFile.id || d.id === editingFile.reference?.subId) {
                    return { ...d, name: updatedName };
                  }
                  return d;
                });
                return { ...m, documents: updatedDocs };
              } else if (editingFile.itemType === 'milestone_image') {
                const updatedImages = (m.images || []).map(img => {
                  if (typeof img === 'object' && ((img as any).id === editingFile.id || (img as any).id === editingFile.reference?.subId)) {
                    return { ...img, name: updatedName };
                  }
                  return img;
                });
                return { ...m, images: updatedImages };
              }
            }
            return m;
          });
          onUpdateProperty({ ...prop, milestones: updatedMilestones });
        }
      }
      // 4. If it is attached to a Tenant
      else if (editingFile.reference?.type === 'tenant') {
        const tenantId = editingFile.reference?.tenantId;
        let targetTenant: Tenant | undefined = tenantsProp.find(t => t.id === tenantId);
        if (!targetTenant) {
          try {
            const raw = localStorage.getItem('property_genius_tenants');
            if (raw) {
              const list: Tenant[] = JSON.parse(raw);
              targetTenant = list.find(t => t.id === tenantId);
            }
          } catch {}
        }
        if (targetTenant) {
          const updatedFiles = (targetTenant.files || []).map(tf => {
            if (tf.id === editingFile.id || tf.id === editingFile.reference?.subId || tf.name === editingFile.name) {
              return { ...tf, name: updatedName };
            }
            return tf;
          });
          const updatedTenant = { ...targetTenant, files: updatedFiles };
          if (onSaveTenant) {
            onSaveTenant(updatedTenant);
          }
          try {
            const raw = localStorage.getItem('property_genius_tenants');
            if (raw) {
              const list: Tenant[] = JSON.parse(raw);
              const nextList = list.map(t => t.id === targetTenant!.id ? updatedTenant : t);
              safeLocalStorageSetItem('property_genius_tenants', JSON.stringify(nextList));
            }
          } catch {}
        }

        const prop = properties.find(p => p.id === editingFile.reference?.propertyId);
        if (prop && Array.isArray((prop as any).tenants)) {
          const tenants = ((prop as any).tenants || []) as Tenant[];
          const updatedTenants = tenants.map(t => {
            if (t.id === tenantId) {
              const updatedFiles = (t.files || []).map(tf => {
                if (tf.id === editingFile.id || tf.id === editingFile.reference?.subId || tf.name === editingFile.name) {
                  return { ...tf, name: updatedName };
                }
                return tf;
              });
              return { ...t, files: updatedFiles };
            }
            return t;
          });
          onUpdateProperty({ ...prop, tenants: updatedTenants } as any);
        }
      }

      showToast(t.filesManager?.fileUpdatedSuccess || 'File updated successfully!');
      setEditingFile(null);
    } catch (err) {
      console.error('[FilesManager] Edit error:', err);
      showToast(language === 'he' ? 'שגיאה בעדכון הקובץ' : 'Error updating file');
    }
  };

  // Submit Delete File
  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;

    try {
      // 1. Delete from file storage caches
      await deleteFileFromStorage(fileToDelete.id);
      await deleteFileFromStorage(fileToDelete.name);

      // 2. If Standalone File
      if (fileToDelete.itemType === 'standalone') {
        const currentUser = auth.currentUser;
        if (currentUser && !currentUser.isAnonymous) {
          await deleteStandaloneFile(fileToDelete.id, currentUser.uid);
        }
        const updated = standaloneFiles.filter(f => f.id !== fileToDelete.id);
        setStandaloneFiles(updated);
        try {
          safeLocalStorageSetItem(STANDALONE_STORAGE_KEY, JSON.stringify(updated));
        } catch {}
      }
      // 3. If Expense attachment
      else if (fileToDelete.reference?.type === 'bill') {
        const prop = properties.find(p => p.id === fileToDelete.reference?.propertyId);
        if (prop) {
          const updatedBills = (prop.bills || []).map(b => {
            if (b.id === fileToDelete.reference?.billId) {
              const remainingAtts = (b.attachments || []).filter(
                a => a.id !== fileToDelete.id && a.id !== fileToDelete.reference?.subId && a.name !== fileToDelete.name
              );
              return { ...b, attachments: remainingAtts };
            }
            return b;
          });
          onUpdateProperty({ ...prop, bills: updatedBills });
        }
      }
      // 4. If Milestone attachment
      else if (fileToDelete.reference?.type === 'milestone') {
        const prop = properties.find(p => p.id === fileToDelete.reference?.propertyId);
        if (prop) {
          const updatedMilestones = (prop.milestones || []).map(m => {
            if (m.id === fileToDelete.reference?.milestoneId) {
              if (fileToDelete.itemType === 'milestone_doc') {
                const remainingDocs = (m.documents || []).filter(
                  d => d.id !== fileToDelete.id && d.id !== fileToDelete.reference?.subId && d.name !== fileToDelete.name
                );
                return { ...m, documents: remainingDocs };
              } else if (fileToDelete.itemType === 'milestone_image') {
                const remainingImages = (m.images || []).filter(img => {
                  if (typeof img === 'string') {
                    return img !== fileToDelete.url && img !== fileToDelete.id;
                  }
                  return (img as any).id !== fileToDelete.id && (img as any).id !== fileToDelete.reference?.subId;
                });
                return { ...m, images: remainingImages };
              }
            }
            return m;
          });
          onUpdateProperty({ ...prop, milestones: updatedMilestones });
        }
      }
      // 5. If Tenant file
      else if (fileToDelete.reference?.type === 'tenant') {
        const tenantId = fileToDelete.reference?.tenantId;
        let targetTenant: Tenant | undefined = tenantsProp.find(t => t.id === tenantId);
        if (!targetTenant) {
          try {
            const raw = localStorage.getItem('property_genius_tenants');
            if (raw) {
              const list: Tenant[] = JSON.parse(raw);
              targetTenant = list.find(t => t.id === tenantId);
            }
          } catch {}
        }
        if (targetTenant) {
          const remainingFiles = (targetTenant.files || []).filter(
            tf => tf.id !== fileToDelete.id && tf.id !== fileToDelete.reference?.subId && tf.name !== fileToDelete.name
          );
          const updatedTenant = { ...targetTenant, files: remainingFiles };
          if (onSaveTenant) {
            onSaveTenant(updatedTenant);
          }
          try {
            const raw = localStorage.getItem('property_genius_tenants');
            if (raw) {
              const list: Tenant[] = JSON.parse(raw);
              const nextList = list.map(t => t.id === targetTenant!.id ? updatedTenant : t);
              safeLocalStorageSetItem('property_genius_tenants', JSON.stringify(nextList));
            }
          } catch {}
        }

        const prop = properties.find(p => p.id === fileToDelete.reference?.propertyId);
        if (prop && Array.isArray((prop as any).tenants)) {
          const tenants = ((prop as any).tenants || []) as Tenant[];
          const updatedTenants = tenants.map(t => {
            if (t.id === tenantId) {
              const remainingFiles = (t.files || []).filter(
                tf => tf.id !== fileToDelete.id && tf.id !== fileToDelete.reference?.subId && tf.name !== fileToDelete.name
              );
              return { ...t, files: remainingFiles };
            }
            return t;
          });
          onUpdateProperty({ ...prop, tenants: updatedTenants } as any);
        }
      }

      setFileToDelete(null);
    } catch (err) {
      console.error('[FilesManager] Delete error:', err);
      showToast(language === 'he' ? 'שגיאה במחיקת הקובץ' : 'Error deleting file');
    }
  };

  // Open Preview Modal
  const handleItemClick = (file: ManagedFileItem) => {
    try {
      setPreviewFile({
        id: file.id,
        name: file.name || 'document',
        type: file.type || 'file',
        url: file.url || file.dataUrl || undefined,
        size: file.size || '',
        date: file.dateAdded
      });
    } catch (err) {
      console.warn('[FilesManager] Item preview notice:', err);
    }
  };

  // Direct download action from row button
  const handleDownload = async (e: React.MouseEvent, file: ManagedFileItem) => {
    e.stopPropagation();
    try {
      const ok = await downloadFile({
        id: file.id,
        name: file.name,
        type: file.type,
        url: file.url
      });
      if (ok) {
        showToast(language === 'he' ? 'הקובץ הורד בהצלחה' : 'File downloaded');
      } else {
        showToast(language === 'he' ? 'הקובץ אינו זמין כעת להורדה מקומית' : 'File payload is currently unavailable for local download');
      }
    } catch {
      showToast(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
    }
  };

  // Direct share action from row button
  const handleShare = async (e: React.MouseEvent, file: ManagedFileItem) => {
    e.stopPropagation();
    try {
      const ok = await shareFile({
        id: file.id,
        name: file.name,
        type: file.type,
        url: file.url
      });
      if (!ok) {
        showToast(language === 'he' ? 'שיתוף אינו נתמך במכשיר זה' : 'Sharing not supported on this device');
      }
    } catch {
      showToast(language === 'he' ? 'שגיאה בשיתוף הקובץ' : 'Share failed');
    }
  };

  // Navigate to item action
  const handleNavigateClick = (e: React.MouseEvent, file: ManagedFileItem) => {
    e.stopPropagation();
    if (!file.reference) return;
    onClose();
    onNavigateToFile(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9990] flex pointer-events-auto overflow-hidden">
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer z-0"
      />

      {/* Slide Drawer Container */}
      <motion.aside
        initial={{ x: isRTL ? '-100%' : '100%' }}
        animate={{ x: 0 }}
        exit={{ x: isRTL ? '-100%' : '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className={`relative z-10 w-full sm:w-[540px] md:w-[600px] h-full ${
          isRTL ? 'mr-auto border-l' : 'ml-auto border-r'
        } ${
          isLight 
            ? 'bg-[#f4f7f4] text-[#0f1811] border-[#d1dbd2]' 
            : 'bg-[#0a0f0b] text-white border-[#1a211b]'
        } flex flex-col shadow-2xl overflow-hidden`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* Top Header */}
        <div className={`p-5 sm:p-6 border-b ${isLight ? 'border-[#d1dbd2] bg-white/95' : 'border-[#1a211b] bg-[#0e1410]/95'} backdrop-blur-md sticky top-0 z-20`}>
          {/* Header Row: Files icon, Title, and Close Button ONLY */}
          <div className="flex items-center justify-between gap-4 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-12 h-12 rounded-2xl ${
                isLight 
                  ? 'bg-[#2ecc71]/15 text-[#16a34a] border border-[#2ecc71]/25' 
                  : 'bg-[#1a2f20] text-[#2ecc71] border border-[#2ecc71]/20'
              } flex items-center justify-center shrink-0 shadow-sm`}>
                <FolderOpen size={24} />
              </div>
              <h2 className={`text-xl sm:text-2xl font-black truncate tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t.filesManager?.title || (language === 'he' ? 'ניהול קבצים' : 'Files Manager')}
              </h2>
            </div>

            {/* Circular Close Button matching other Tools & AI drawers */}
            <button
              type="button"
              onClick={onClose}
              className={`w-10 h-10 rounded-full ${
                isLight 
                  ? 'bg-gray-200/70 hover:bg-gray-300/70 text-gray-600 hover:text-gray-900' 
                  : 'bg-[#162218] hover:bg-[#1f2f22] text-[#869486] hover:text-white'
              } flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-95`}
              title={t.filesManager?.cancel || (language === 'he' ? 'סגור' : 'Close')}
              aria-label={t.filesManager?.cancel || (language === 'he' ? 'סגור' : 'Close')}
            >
              <X size={20} />
            </button>
          </div>

          {/* Below Header Row: Add File Button and Number of Files in the List */}
          <div className="flex items-center justify-between gap-3 pb-4">
            {/* Add File Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 sm:py-2.5 bg-[#2ecc71] hover:bg-[#27ae60] active:scale-95 text-[#052b12] rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 shadow-md shadow-[#2ecc71]/20 cursor-pointer"
              title={t.filesManager?.addFile || (language === 'he' ? 'הוסף קובץ' : 'Add File')}
            >
              <Plus size={16} strokeWidth={3} />
              <span>{t.filesManager?.addFile || (language === 'he' ? 'הוסף קובץ' : 'Add File')}</span>
            </button>

            {/* Number of files in the list */}
            <div className="flex items-center gap-2">
              <span className={`text-xs sm:text-sm font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {language === 'he' ? 'קבצים ברשימה' : 'Files in list'}
              </span>
              <span className={`px-2.5 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-black border ${
                isLight 
                  ? 'bg-[#129c47]/10 text-[#129c47] border-[#129c47]/20' 
                  : 'bg-[#2ecc71]/15 text-[#2ecc71] border-[#2ecc71]/25'
              }`}>
                {filteredFiles.length !== allFiles.length 
                  ? `${filteredFiles.length} / ${allFiles.length}` 
                  : allFiles.length}
              </span>
            </div>
          </div>

          {/* Search & Sort Row */}
          <div className="flex items-center gap-3">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search 
                size={16} 
                className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3.5' : 'left-3.5'} ${isLight ? 'text-[#869486]' : 'text-[#869486]'}`} 
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.filesManager?.searchPlaceholder || (language === 'he' ? 'חיפוש קבצים, פריטים או נכסים...' : 'Search files, items, or properties...')}
                className={`w-full ${isRTL ? 'pr-10 pl-9' : 'pl-10 pr-9'} py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all outline-none border ${
                  isLight 
                    ? 'bg-white border-[#d1dbd2] text-[#0f1811] focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71]' 
                    : 'bg-[#111813] border-[#1a211b] text-white focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-3' : 'right-3'} text-[#869486] hover:text-white cursor-pointer`}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Custom Sort Dropdown */}
            <div className="relative" ref={sortDropdownRef}>
              <button
                type="button"
                onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
                  isLight 
                    ? 'bg-white border-[#d1dbd2] text-[#0f1811] hover:bg-[#eaf1eb]' 
                    : 'bg-[#111813] border-[#1a211b] text-white hover:bg-[#162019]'
                }`}
                title={t.filesManager?.sortBy || (language === 'he' ? 'מיון' : 'Sort')}
              >
                <ArrowUpDown size={14} className="text-[#2ecc71]" />
                <span className="hidden sm:inline">
                  {sortOption === 'latest' && (t.filesManager?.sortLatestFirst || (language === 'he' ? 'מהחדש לישן' : 'Latest'))}
                  {sortOption === 'oldest' && (t.filesManager?.sortOldestFirst || (language === 'he' ? 'מהישן לחדש' : 'Oldest'))}
                  {sortOption === 'name_asc' && (t.filesManager?.sortNameAZ || (language === 'he' ? 'א-ת' : 'A-Z'))}
                  {sortOption === 'name_desc' && (t.filesManager?.sortNameZA || (language === 'he' ? 'ת-א' : 'Z-A'))}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isSortDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-48 rounded-xl border shadow-xl p-1.5 z-50 ${
                      isLight 
                        ? 'bg-white border-[#d1dbd2] text-[#0f1811]' 
                        : 'bg-[#141b16] border-[#2ece72]/20 text-white'
                    }`}
                  >
                    {[
                      { id: 'latest', label: t.filesManager?.sortLatestFirst || (language === 'he' ? 'מהחדש לישן' : 'Latest → Oldest') },
                      { id: 'oldest', label: t.filesManager?.sortOldestFirst || (language === 'he' ? 'מהישן לחדש' : 'Oldest → Latest') },
                      { id: 'name_asc', label: t.filesManager?.sortNameAZ || (language === 'he' ? 'שם (א → ת)' : 'Name (A → Z)') },
                      { id: 'name_desc', label: t.filesManager?.sortNameZA || (language === 'he' ? 'שם (ת → א)' : 'Name (Z → A)') },
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSortOption(opt.id as SortOption);
                          setIsSortDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          sortOption === opt.id
                            ? 'bg-[#2ecc71] text-[#052b12] font-black'
                            : (isLight ? 'hover:bg-black/5 text-[#0f1811]' : 'hover:bg-white/5 text-[#d6e3d7]')
                        }`}
                      >
                        <span>{opt.label}</span>
                        {sortOption === opt.id && <Check size={14} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 text-[11px] font-bold">
            {[
              { id: 'all', label: t.filesManager?.allFiles || (language === 'he' ? 'הכל' : 'All'), count: allFiles.length },
              { id: 'expenses', label: t.filesManager?.expenses || (language === 'he' ? 'הוצאות' : 'Expenses'), count: allFiles.filter(f => f.itemType === 'expense').length },
              { id: 'milestones', label: t.filesManager?.milestones || (language === 'he' ? 'אבני דרך' : 'Milestones'), count: allFiles.filter(f => f.itemType === 'milestone_doc' || f.itemType === 'milestone_image').length },
              { id: 'tenants', label: (t.filesManager as any)?.tenants || (language === 'he' ? 'דיירים' : 'Tenants'), count: allFiles.filter(f => f.itemType === 'tenant_file').length },
              { id: 'direct', label: t.filesManager?.directUploads || (language === 'he' ? 'ישיר' : 'Direct'), count: allFiles.filter(f => f.itemType === 'standalone').length },
              { id: 'documents', label: t.filesManager?.documents || (language === 'he' ? 'מסמכים' : 'Docs'), count: allFiles.filter(f => !['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(f.type.toLowerCase())).length },
              { id: 'images', label: t.filesManager?.images || (language === 'he' ? 'תמונות' : 'Images'), count: allFiles.filter(f => ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(f.type.toLowerCase()) || f.itemType === 'milestone_image').length },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedFilter(tab.id as FilterTab)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedFilter === tab.id
                    ? 'bg-[#2ecc71] text-[#052b12] font-black shadow-sm shadow-[#2ecc71]/20'
                    : isLight 
                      ? 'bg-black/5 hover:bg-black/10 text-[#4a5a4c]' 
                      : 'bg-white/5 hover:bg-white/10 text-[#869486]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${selectedFilter === tab.id ? 'bg-[#052b12]/20 text-[#052b12]' : 'bg-black/20 text-[#869486]'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* File Items List Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredFiles.length === 0 ? (
            <div className={`text-center py-16 px-4 rounded-3xl border ${isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#1a211b] bg-[#0e1410]/50'} flex flex-col items-center justify-center`}>
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#869486] mb-4">
                <FolderOpen size={28} />
              </div>
              <h3 className={`text-base font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t.filesManager?.noFilesFound || (language === 'he' ? 'לא נמצאו קבצים' : 'No files found')}
              </h3>
              <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} max-w-xs mt-1 leading-relaxed`}>
                {t.filesManager?.noFilesDesc || (language === 'he' ? 'לא נמצאו מסמכים או תמונות התואמים את החיפוש.' : 'No files match your current search or filter criteria.')}
              </p>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="mt-5 px-4 py-2 bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#2ecc71]/20"
              >
                <Plus size={15} strokeWidth={3} />
                <span>{t.filesManager?.addFile || (language === 'he' ? 'העלאת קובץ חדש' : 'Upload New File')}</span>
              </button>
            </div>
          ) : (
            filteredFiles.map((file) => {
              const hasReference = Boolean(file.reference);
              const isImage = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(file.type.toLowerCase()) || file.itemType === 'milestone_image';

              return (
                <div
                  key={file.id}
                  onClick={() => handleItemClick(file)}
                  className={`group relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isLight 
                      ? 'bg-white border-[#d1dbd2] hover:border-[#2ecc71] hover:shadow-md' 
                      : 'bg-[#111813] border-[#1a211b] hover:border-[#2ecc71]/50 hover:bg-[#152018]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Left: Icon & File Meta */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                        isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#0a0f0b] border-[#1a211b]'
                      } group-hover:scale-105 transition-transform`}>
                        {getFileIcon(file.type, isImage)}
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* File Name (Cut with '...' if long) */}
                        <h4 
                          className={`text-sm font-extrabold truncate ${isLight ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white group-hover:text-[#2ecc71]'} transition-colors`}
                          title={file.name}
                        >
                          {file.name}
                        </h4>

                        {/* Badges Row: File Type, Property, Item Type */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {/* File Type Badge */}
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            isLight ? 'bg-black/5 text-[#4a5a4c]' : 'bg-white/10 text-[#d6e3d7]'
                          }`}>
                            {file.type}
                          </span>

                          {/* Property Label if relevant */}
                          {file.propertyName && (
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 max-w-[140px] truncate ${
                              isLight ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20'
                            }`} title={file.propertyName}>
                              <Building2 size={11} className="shrink-0" />
                              <span className="truncate">{file.propertyName}</span>
                            </span>
                          )}

                          {/* Item Type Badge if relevant */}
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 max-w-[160px] truncate ${
                            file.itemType === 'expense'
                              ? (isLight ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20')
                              : file.itemType.startsWith('milestone')
                              ? (isLight ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20')
                              : file.itemType === 'tenant_file'
                              ? (isLight ? 'bg-purple-50 text-purple-800 border border-purple-200' : 'bg-purple-500/10 text-purple-400 border border-purple-500/20')
                              : (isLight ? 'bg-gray-100 text-gray-700' : 'bg-white/5 text-[#869486]')
                          }`} title={file.itemLabel}>
                            {file.itemType === 'expense' && <Receipt size={10} className="shrink-0" />}
                            {file.itemType.startsWith('milestone') && <MilestoneIcon size={10} className="shrink-0" />}
                            {file.itemType === 'tenant_file' && <UserCheck size={10} className="shrink-0" />}
                            {file.itemType === 'standalone' && <FileUp size={10} className="shrink-0" />}
                            <span className="truncate">{file.itemLabel}</span>
                          </span>
                        </div>

                        {/* Date Added & Size */}
                        <div className="flex items-center gap-3 mt-2 text-[11px] text-[#869486]">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            <span>{file.dateAdded}</span>
                          </span>
                          {file.size && (
                            <>
                              <span>•</span>
                              <span>{file.size}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions Column (Edit, Navigate, Delete) */}
                    <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                      {/* 1. Edit Button */}
                      <button
                        type="button"
                        onClick={() => setEditingFile(file)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg !bg-transparent transition-all cursor-pointer ${
                          isLight 
                            ? 'text-[#334136] hover:text-[#129c47] hover:!bg-[#e8ede8]' 
                            : 'text-[#869486] hover:text-white hover:!bg-white/10'
                        }`}
                        title={t.filesManager?.editFile || (language === 'he' ? 'עריכה' : 'Edit')}
                      >
                        <Edit3 size={16} />
                      </button>

                      {/* 2. Navigate Button (enable where relevant) */}
                      <button
                        type="button"
                        disabled={!hasReference}
                        onClick={(e) => handleNavigateClick(e, file)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg !bg-transparent transition-all ${
                          hasReference 
                            ? (isLight 
                                ? 'text-[#334136] hover:text-[#129c47] hover:!bg-[#e8ede8] cursor-pointer active:scale-95' 
                                : 'text-[#869486] hover:text-[#2ecc71] hover:!bg-white/10 cursor-pointer active:scale-95')
                            : (isLight 
                                ? 'text-gray-300 cursor-not-allowed opacity-30' 
                                : 'text-[#869486]/30 cursor-not-allowed opacity-30')
                        }`}
                        title={hasReference 
                          ? (t.filesManager?.navigate || (language === 'he' ? 'נווט לפריט המקורי' : 'Go to linked item'))
                          : (t.filesManager?.standaloneFileDesc || (language === 'he' ? 'קובץ ישיר - ללא פריט מקושר' : 'Standalone file'))
                        }
                      >
                        <ExternalLink size={16} />
                      </button>

                      {/* 3. Delete Button */}
                      <button
                        type="button"
                        onClick={() => setFileToDelete(file)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg !bg-transparent transition-all cursor-pointer ${
                          isLight 
                            ? 'text-[#334136] hover:text-rose-600 hover:!bg-rose-50' 
                            : 'text-[#869486] hover:text-rose-400 hover:!bg-rose-500/15'
                        }`}
                        title={t.filesManager?.deleteFile || (language === 'he' ? 'מחיקה' : 'Delete')}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info bar */}
        <div className={`p-4 border-t ${isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#1a211b] bg-[#0e1410]'} flex items-center justify-between text-xs`}>
          <div className="flex items-center gap-2 text-[#869486]">
            <Info size={14} className="text-[#2ecc71]" />
            <span>{language === 'he' ? 'לחיצה על קובץ תפתח תצוגה מקדימה' : 'Click any file to preview, share or download'}</span>
          </div>
        </div>
      </motion.aside>

      {/* 1. Add File Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[10010] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 relative ${
                isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#111813] border-[#2ece72]/30 text-white'
              }`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="absolute top-5 right-5 text-[#869486] hover:text-white cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#2ecc71]/20 text-[#2ecc71] flex items-center justify-center">
                  <Upload size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black">{t.filesManager?.uploadFile || (language === 'he' ? 'העלאת קובץ חדש' : 'Upload File')}</h3>
                  <p className="text-xs text-[#869486]">{t.filesManager?.supportedFormats || 'PDF, DOCX, TXT, PNG, JPG, XLS'}</p>
                </div>
              </div>

              <form onSubmit={handleAddFileSubmit} className="space-y-4">
                {/* File Drop Area */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    selectedUploadFile 
                      ? 'border-[#2ecc71] bg-[#2ecc71]/5' 
                      : (isLight ? 'border-[#d1dbd2] hover:border-[#2ecc71] bg-[#f4f7f4]' : 'border-[#1a211b] hover:border-[#2ecc71]/50 bg-[#0a0f0b]')
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <div className="w-12 h-12 rounded-full bg-[#2ecc71]/10 text-[#2ecc71] flex items-center justify-center mx-auto mb-2">
                    <FileUp size={24} />
                  </div>
                  {selectedUploadFile ? (
                    <div>
                      <p className="text-sm font-bold text-[#2ecc71] truncate max-w-xs mx-auto">{selectedUploadFile.name}</p>
                      <p className="text-[11px] text-[#869486] mt-0.5">{formatByteSize(selectedUploadFile.size)}</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold">{t.filesManager?.dragOrBrowse || (language === 'he' ? 'לחץ לבחירת קובץ מהמכשיר' : 'Click to choose a file')}</p>
                      <p className="text-[11px] text-[#869486] mt-1">PDF, Office, Images, Text</p>
                    </div>
                  )}
                </div>

                {/* File Title */}
                <div>
                  <label className="block text-xs font-bold text-[#869486] mb-1.5">
                    {t.filesManager?.fileName || (language === 'he' ? 'שם הקובץ' : 'File Name')}
                  </label>
                  <input
                    type="text"
                    required
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder={t.filesManager?.enterFileName || (language === 'he' ? 'כותרת הקובץ' : 'Document title')}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border outline-none ${
                      isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                    }`}
                  />
                </div>

                {/* Optional Property Selector - Hidden for now per user request */}
                {false && (
                  <div>
                    <label className="block text-xs font-bold text-[#869486] mb-1.5">
                      {t.filesManager?.selectPropertyOptional || (language === 'he' ? 'שיוך לנכס (אופציונלי)' : 'Link to Property (Optional)')}
                    </label>
                    <select
                      value={newPropertyId}
                      onChange={(e) => setNewPropertyId(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border outline-none cursor-pointer ${
                        isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                      }`}
                    >
                      <option value="">{t.filesManager?.generalNoProperty || (language === 'he' ? 'כללי (ללא שיוך)' : 'General (No Property)')}</option>
                      {properties.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Notes / Description */}
                <div>
                  <label className="block text-xs font-bold text-[#869486] mb-1.5">
                    {t.filesManager?.notes || (language === 'he' ? 'הערות / תיאור' : 'Notes')}
                  </label>
                  <textarea
                    rows={2}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder={language === 'he' ? 'הערות על המסמך...' : 'Optional notes...'}
                    className={`w-full px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border outline-none resize-none ${
                      isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                    }`}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-white/10 text-[#869486] transition-all cursor-pointer"
                  >
                    {t.filesManager?.cancel || (language === 'he' ? 'ביטול' : 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="px-6 py-2.5 bg-[#2ecc71] hover:bg-[#27ae60] active:scale-95 text-[#052b12] rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-[#2ecc71]/20"
                  >
                    {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    <span>{t.filesManager?.addFile || (language === 'he' ? 'העלה קובץ' : 'Upload')}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Edit File Modal */}
      <AnimatePresence>
        {editingFile && (
          <div className="fixed inset-0 z-[10010] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 relative ${
                isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#111813] border-[#2ece72]/30 text-white'
              }`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <button
                type="button"
                onClick={() => setEditingFile(null)}
                className="absolute top-5 right-5 text-[#869486] hover:text-white cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#2ecc71]/20 text-[#2ecc71] flex items-center justify-center">
                  <Edit3 size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black">{t.filesManager?.editFile || (language === 'he' ? 'עריכת פרטי קובץ' : 'Edit File')}</h3>
                  <p className="text-xs text-[#869486]">{editingFile.itemLabel}</p>
                </div>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#869486] mb-1.5">
                    {t.filesManager?.fileName || (language === 'he' ? 'שם הקובץ' : 'File Name')}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingFile.name}
                    onChange={(e) => setEditingFile({ ...editingFile, name: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border outline-none ${
                      isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                    }`}
                  />
                </div>

                {/* Property Selector - Hidden for now per user request */}
                {false && editingFile.itemType === 'standalone' && (
                  <div>
                    <label className="block text-xs font-bold text-[#869486] mb-1.5">
                      {t.filesManager?.property || (language === 'he' ? 'שיוך לנכס' : 'Property')}
                    </label>
                    <select
                      value={editingFile.propertyId || ''}
                      onChange={(e) => setEditingFile({ ...editingFile, propertyId: e.target.value })}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border outline-none cursor-pointer ${
                        isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                      }`}
                    >
                      <option value="">{t.filesManager?.generalNoProperty || (language === 'he' ? 'כללי' : 'General')}</option>
                      {properties.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#869486] mb-1.5">
                    {t.filesManager?.notes || (language === 'he' ? 'הערות' : 'Notes')}
                  </label>
                  <textarea
                    rows={2}
                    value={editingFile.notes || ''}
                    onChange={(e) => setEditingFile({ ...editingFile, notes: e.target.value })}
                    className={`w-full px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border outline-none resize-none ${
                      isLight ? 'bg-white border-[#d1dbd2] text-black' : 'bg-[#0a0f0b] border-[#1a211b] text-white'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingFile(null)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-white/10 text-[#869486] transition-all cursor-pointer"
                  >
                    {t.filesManager?.cancel || (language === 'he' ? 'ביטול' : 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#2ecc71] hover:bg-[#27ae60] active:scale-95 text-[#052b12] rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg shadow-[#2ecc71]/20"
                  >
                    {t.filesManager?.saveChanges || (language === 'he' ? 'שמור שינויים' : 'Save Changes')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Delete Confirmation Dialog */}
      <AnimatePresence>
        {fileToDelete && (
          <div className="fixed inset-0 z-[10020] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-sm rounded-3xl border shadow-2xl p-6 text-center ${
                isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#121914] border-rose-500/30 text-white'
              }`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
                <AlertTriangle size={28} />
              </div>

              <h3 className="text-base font-black mb-1">
                {t.filesManager?.deleteConfirmTitle || (language === 'he' ? 'מחיקת קובץ' : 'Delete File')}
              </h3>

              <p className="text-xs text-[#869486] leading-relaxed mb-6">
                {t.filesManager?.deleteConfirmMessage || (language === 'he' ? 'האם אתה בטוח שברצונך למחוק קובץ זה? פעולה זו הינה בלתי הפיכה.' : 'Are you sure you want to delete this file? This action cannot be undone.')}
                <span className="block font-bold text-white mt-1.5 truncate">
                  "{fileToDelete.name}"
                </span>
              </p>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFileToDelete(null)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isLight ? 'bg-black/5 hover:bg-black/10 text-black' : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  {t.filesManager?.cancel || (language === 'he' ? 'ביטול' : 'Cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-rose-600/30 cursor-pointer"
                >
                  {t.filesManager?.confirmDelete || (language === 'he' ? 'מחק קובץ' : 'Delete')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Document / Image Preview Modal */}
      <DocumentPreviewModal
        isOpen={Boolean(previewFile)}
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        language={language}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-2xl bg-[#0e1711] text-white border border-[#2ecc71]/40 shadow-2xl flex items-center gap-2.5 text-xs font-bold z-[10030]"
          >
            <Check size={16} className="text-[#2ecc71]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
