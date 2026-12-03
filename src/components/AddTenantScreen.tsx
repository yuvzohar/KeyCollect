import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Camera, Pencil, Calendar, ChevronDown, Check, Building2, DollarSign, 
  AlertCircle, Trash2, Image as ImageIcon, File, X, User, Home as HomeIcon, Globe, Info, 
  CircleDollarSign, Coins, Bell, CheckCircle2, CreditCard, Banknote, Upload, 
  FileText, FileText as FileIcon, Eye, Download, Share2, Save, Plus, HelpCircle, FileSpreadsheet,
  Edit3, Clock, Archive, FileCode
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { compressImage } from '../lib/imageCompressor';
import { safeLocalStorageGetItem } from '../lib/storage';
import { Screen, TransitionDirection, Tenant, TenantFile, MilestoneContact, Property } from '../types';
import { getPropertyCurrency } from '../utils/propertyHelpers';
import { WEEKDAYS_EN, WEEKDAYS_HE, getDayBefore, getOrdinal } from '../utils/tenantHelpers';
import { formatToDDMMYYYY } from '../utils/csvHelpers';
import { UnifiedDatePickerModal } from './UnifiedDatePickerModal';
import { 
  downloadFile, 
  shareFile, 
  saveFileToStorage, 
  deleteFileFromStorage, 
  formatByteSize, 
  getFileDataUrl 
} from '../lib/fileStorage';
import { DocumentPreviewModal, PreviewableDocument } from './DocumentPreviewModal';

export function AddTenantScreen({ propertyId, onNavigate, onSave, onSilentUpdate, tenantToEdit, setContacts, globalContacts, globalTenants = [], property, onOpenCurrencyConverter }: { 
  propertyId: string, 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onSave: (t: Tenant) => void,
  onSilentUpdate?: (t: Tenant) => void,
  tenantToEdit: Tenant | null,
  setContacts?: React.Dispatch<React.SetStateAction<MilestoneContact[]>>,
  globalContacts?: MilestoneContact[],
  globalTenants?: Tenant[],
  property?: Property | null,
  onOpenCurrencyConverter?: () => void
}) {
  const { currencySymbol: globalCurrencySymbol, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const currencySymbol = property ? getPropertyCurrency(property, globalCurrencySymbol) : globalCurrencySymbol;
  const isRTL = language === 'he';
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [title, setTitle] = useState('Mr.');
  const [isTitleDropdownOpen, setIsTitleDropdownOpen] = useState(false);
  const titleDropdownRef = useRef<HTMLDivElement>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isStartDatePickerOpen, setIsStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setIsEndDatePickerOpen] = useState(false);
  const [bookingSource, setBookingSource] = useState('');
  const [paymentFrequency, setPaymentFrequency] = useState<'Once' | 'Monthly' | 'Weekly' | 'Annual'>('Once');
  const [recurringDate, setRecurringDate] = useState('');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderWeekday, setReminderWeekday] = useState('Sunday');

  const handleWeeklyRecurringDateChange = (day: string) => {
    setRecurringDate(day);
    setReminderWeekday(getDayBefore(day));
  };

  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Debit Card' | 'Bank' | 'Cash' | null>(null);
  const [addToContacts, setAddToContacts] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showErrorDialog, setShowErrorDialog] = useState(false);

  // Custom states for Tenant File Uploads, Previews & Management 
  const [tenantFiles, setTenantFiles] = useState<TenantFile[]>(() => tenantToEdit?.files || []);
  const [isDragging, setIsDragging] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<PreviewableDocument | null>(null);
  const [fileToDelete, setFileToDelete] = useState<TenantFile | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2600);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Load active integrations state of platforms from local storage
  const [integrations] = useState<any>(() => {
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      return saved ? JSON.parse(saved) : {
        airbnb: { enabled: false, token: '', listings: {} },
        booking: { enabled: false, token: '', listings: {} },
        agoda: { enabled: false, token: '', listings: {} }
      };
    } catch (e) {
      return {
        airbnb: { enabled: false, token: '', listings: {} },
        booking: { enabled: false, token: '', listings: {} },
        agoda: { enabled: false, token: '', listings: {} }
      };
    }
  });

  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState<string | null>(null);
  const [showAvailabilityDialog, setShowAvailabilityDialog] = useState(false);
  const [isAvailabilitySuccess, setIsAvailabilitySuccess] = useState(false);

  const [isCustomSource, setIsCustomSource] = useState(false);
  const [customSourceText, setCustomSourceText] = useState('');

  const handleFrequencyChange = (freq: 'Once' | 'Monthly' | 'Weekly' | 'Annual') => {
    setPaymentFrequency(freq);
    if (freq === 'Weekly') {
      setRecurringDate('Monday');
      setReminderWeekday('Sunday');
    } else if (freq === 'Monthly') {
      setRecurringDate('1');
    } else if (freq === 'Annual') {
      setRecurringDate('January 1');
    } else {
      setRecurringDate('');
    }
  };

  useEffect(() => {
    if (tenantToEdit) {
      setFirstName(tenantToEdit.firstName || '');
      setLastName(tenantToEdit.lastName || '');
      setEmail(tenantToEdit.email || '');
      setPhone(tenantToEdit.phone || '');
      setAddress(tenantToEdit.address || '');
      setNotes(tenantToEdit.notes || '');
      setTitle(tenantToEdit.title || 'Mr.');
      setStartDate(tenantToEdit.startDate || '');
      setEndDate(tenantToEdit.endDate || '');
      setBookingSource(tenantToEdit.bookingSource || '');
      setPaymentFrequency(tenantToEdit.paymentFrequency as any || 'Once');
      setRecurringDate(tenantToEdit.recurringDate || '');
      setAmount(tenantToEdit.amount || '');
      setPaymentMethod(tenantToEdit.paymentMethod as any || null);
      setAddToContacts(tenantToEdit.addToContacts || false);
      setImage(tenantToEdit.image || null);
      setReminderTime((tenantToEdit as any).reminderTime || '09:00');
      setReminderWeekday((tenantToEdit as any).reminderWeekday || 'Sunday');
      setTenantFiles(tenantToEdit.files || []);
      if (tenantToEdit.files && tenantToEdit.files.length > 0) {
        tenantToEdit.files.forEach(async (f) => {
          if (!f.dataUrl && !(f as any).url) {
            try {
              const dataUrl = await getFileDataUrl(f.id || f.name);
              if (dataUrl) {
                setTenantFiles(prev => prev.map(item => (item.id === f.id || item.name === f.name) ? { ...item, dataUrl, url: dataUrl } : item));
              }
            } catch {}
          }
        });
      }

      const src = tenantToEdit.bookingSource || '';
      if (src && !['Airbnb', 'Booking.com', 'Facebook', 'Agoda'].includes(src)) {
        setIsCustomSource(true);
        setCustomSourceText(src);
      } else {
        setIsCustomSource(false);
        setCustomSourceText('');
      }
    } else {
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setNotes('');
      setTitle('Mr.');
      setStartDate('');
      setEndDate('');
      setBookingSource('');
      setPaymentFrequency('Once');
      setRecurringDate('');
      setAmount('');
      setPaymentMethod(null);
      setAddToContacts(false);
      setImage(null);
      setIsCustomSource(false);
      setCustomSourceText('');
      setReminderTime('09:00');
      setReminderWeekday('Sunday');
      setTenantFiles([]);
    }
  }, [tenantToEdit]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (titleDropdownRef.current && !titleDropdownRef.current.contains(event.target as Node)) {
        setIsTitleDropdownOpen(false);
      }
    }
    if (isTitleDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isTitleDropdownOpen]);

  const clearError = () => {
    if (error) {
      setError(null);
    }
  };

  const isCheckAvailableEnabled = !!(startDate && endDate && new Date(endDate) > new Date(startDate));

  const handleCheckAvailability = () => {
    if (!isCheckAvailableEnabled) return;
    setIsCheckingAvailability(true);
    setAvailabilityMessage(null);

    setTimeout(() => {
      setIsCheckingAvailability(false);
      const startObj = new Date(startDate);
      const endObj = new Date(endDate);

      // Check current calendar of the app
      const otherTenants = (globalTenants || []).filter(t => 
        t.propertyId === propertyId && 
        (!tenantToEdit || t.id !== tenantToEdit.id)
      );

      let localConflict = false;
      for (const t of otherTenants) {
        if (!t.startDate || !t.endDate) continue;
        const tStart = new Date(t.startDate);
        const tEnd = new Date(t.endDate);

        // Overlapping date ranges check
        if (startObj <= tEnd && endObj >= tStart) {
          localConflict = true;
          break;
        }
      }

      if (localConflict) {
        setIsAvailabilitySuccess(false);
        const errMsg = language === 'he'
          ? "התאריכים אינם זמינים עקב התנגשות עם הזמנה קיימת בנכס ביומן KeyCollect."
          : "Unavailable due to conflict reservation of another guest detected by KeyCollect Calendar.";
        setAvailabilityMessage(errMsg);
        setShowAvailabilityDialog(true);
        return;
      }

      // Check connected platforms
      const activePlatformKeys = Object.keys(integrations || {}).filter(k => integrations[k]?.properties?.[propertyId]?.connected === true);
      if (activePlatformKeys.length > 0) {
        // If start date's day number is odd, simulate conflict on the first active platform
        const startDay = startObj.getDate();
        if (startDay % 2 !== 0) {
          const firstPlatform = activePlatformKeys[0];
          const platformName = firstPlatform === 'airbnb' ? 'Airbnb' : firstPlatform === 'booking' ? 'Booking.com' : 'Agoda';
          setIsAvailabilitySuccess(false);
          const errMsg = language === 'he'
            ? `התאריכים אינם זמינים עקב התנגשות עם הזמנה קיימת שזוהתה ב-${platformName}.`
            : `Unavailable due to conflict reservation of another guest detected by ${platformName}.`;
          setAvailabilityMessage(errMsg);
          setShowAvailabilityDialog(true);
          return;
        }
      }

      // If no conflicts detected
      setIsAvailabilitySuccess(true);
      const successMsg = language === 'he'
        ? "התאריכים שנבחרו פנויים וזמינים להזמנה!"
        : "The selected dates are available.";
      setAvailabilityMessage(successMsg);
      setShowAvailabilityDialog(true);
    }, 1200);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawUrl = reader.result as string;
        const compressedUrl = await compressImage(rawUrl);
        setImage(compressedUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatFileSize = (bytes: number | string) => {
    if (typeof bytes === 'string') return bytes;
    if (bytes === 0) return '0 Bytes';
    return formatByteSize(bytes);
  };

  const getFileIcon = (type: string, isImage = false) => {
    const ext = (type || '').toLowerCase();
    if (isImage || ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext)) {
      return <ImageIcon size={20} className="text-emerald-400" />;
    }
    if (ext.includes('pdf')) {
      return <FileIcon size={20} className="text-rose-400" />;
    }
    if (['doc', 'docx'].includes(ext)) {
      return <FileIcon size={20} className="text-blue-400" />;
    }
    if (['xls', 'xlsx', 'csv'].includes(ext)) {
      return <FileSpreadsheet size={20} className="text-teal-400" />;
    }
    if (['zip', 'rar', '7z', 'tar'].includes(ext)) {
      return <Archive size={20} className="text-purple-400" />;
    }
    if (['txt', 'md', 'json'].includes(ext)) {
      return <FileCode size={20} className="text-gray-400" />;
    }
    return <FileIcon size={20} className="text-amber-400" />;
  };

  const handlePreviewFile = (file: TenantFile) => {
    setPreviewDocument({
      id: file.id,
      name: file.name,
      type: file.type,
      url: file.dataUrl || (file as any).url,
      size: typeof file.size === 'number' ? formatByteSize(file.size) : file.size,
      date: file.uploadedAt
    });
  };

  const handleSaveFile = async (f: TenantFile) => {
    try {
      const ok = await downloadFile({
        id: f.id,
        name: f.name,
        type: f.type,
        url: f.dataUrl || (f as any).url
      });
      if (ok) {
        showToast(language === 'he' ? 'הקובץ הורד בהצלחה!' : 'File downloaded successfully!');
      } else {
        showToast(language === 'he' ? 'תוכן הקובץ אינו זמין כעת להורדה בדפדפן' : 'File payload is currently unavailable for local download');
      }
    } catch (e) {
      console.warn('Download notice:', e);
      showToast(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
    }
  };

  const handleShareFile = async (f: TenantFile) => {
    try {
      const ok = await shareFile({
        id: f.id,
        name: f.name,
        type: f.type,
        url: f.dataUrl || (f as any).url
      });
      if (ok) {
        showToast(language === 'he' ? 'שותף בהצלחה!' : 'Shared successfully!');
      } else {
        showToast(language === 'he' ? 'שיתוף אינו נתמך במכשיר זה' : 'Sharing not supported on this device');
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Share failed:', err);
      }
    }
  };

  const handleConfirmDeleteFile = async () => {
    if (!fileToDelete) return;
    try {
      await deleteFileFromStorage(fileToDelete.id);
      await deleteFileFromStorage(fileToDelete.name);
      const remaining = tenantFiles.filter(f => f.id !== fileToDelete.id);
      setTenantFiles(remaining);
      if (tenantToEdit && onSilentUpdate) {
        onSilentUpdate({
          ...tenantToEdit,
          files: remaining
        });
      }
      setFileToDelete(null);
    } catch (e) {
      console.error('Delete error:', e);
      const remaining = tenantFiles.filter(f => f.id !== fileToDelete.id);
      setTenantFiles(remaining);
      if (tenantToEdit && onSilentUpdate) {
        onSilentUpdate({
          ...tenantToEdit,
          files: remaining
        });
      }
      setFileToDelete(null);
    }
  };

  const handleFilesChosen = async (filesList: FileList | null) => {
    if (!filesList) return;
    const incomingFiles = Array.from(filesList);
    
    if (tenantFiles.length + incomingFiles.length > 10) {
      setError(language === 'he' ? 'לא ניתן להעלות יותר מ-10 קבצים בסך הכל.' : 'Cannot upload more than 10 files in total.');
      setShowErrorDialog(true);
      return;
    }

    const sizeTooBig = incomingFiles.find(file => file.size > 15 * 1024 * 1024);
    if (sizeTooBig) {
      setError(language === 'he'
        ? `הקובץ "${sizeTooBig.name}" גדול מדי. הגודל המרבי המותר הוא 15MB.`
        : `File "${sizeTooBig.name}" is too large. Maximum allowed size is 15MB.`);
      setShowErrorDialog(true);
      return;
    }

    const newFilesToAdd: TenantFile[] = [];
    for (const file of incomingFiles) {
      try {
        const rawUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const isImg = file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);
        const fileUrl = isImg ? await compressImage(rawUrl) : rawUrl;
        const sizeStr = formatByteSize(file.size);
        const fileId = Math.random().toString(36).substr(2, 9);
        const d = new Date();
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
        const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const nowFormatted = `${dateStr}, ${timeStr}`.toUpperCase();

        // Persist in unified storage
        await saveFileToStorage(fileId, file.name, file.type || 'application/octet-stream', fileUrl, sizeStr);

        const newFile: TenantFile = {
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          dataUrl: fileUrl,
          url: fileUrl,
          uploadedAt: nowFormatted
        };

        newFilesToAdd.push(newFile);
      } catch (err) {
        console.error('File process error:', err);
      }
    }

    if (newFilesToAdd.length > 0) {
      const updatedList = [...tenantFiles, ...newFilesToAdd];
      setTenantFiles(updatedList);
      if (tenantToEdit && onSilentUpdate) {
        onSilentUpdate({
          ...tenantToEdit,
          files: updatedList
        });
      }
    }
  };

  const handleSave = () => {
    if (!firstName || !lastName || !email || !phone) {
      const msg = 'Please fill in all mandatory fields (First name, Last name, Email, and Phone).';
      setError(msg);
      setShowErrorDialog(true);
      return;
    }
    setError(null);
    const tenant: Tenant = {
      ...tenantToEdit,
      id: tenantToEdit?.id || Math.random().toString(36).substr(2, 9),
      propertyId,
      firstName,
      lastName,
      email,
      phone,
      address,
      notes,
      title,
      startDate,
      endDate,
      bookingSource,
      paymentFrequency: paymentFrequency || 'Monthly',
      recurringDate,
      amount,
      paymentMethod: paymentMethod || 'Debit Card',
      image,
      addToContacts,
      files: tenantFiles,
      createdAt: tenantToEdit?.createdAt || new Date().toISOString(),
      ...({
        reminderTime: paymentFrequency === 'Once' ? undefined : reminderTime,
        reminderWeekday: paymentFrequency === 'Weekly' ? reminderWeekday : undefined
      } as any)
    };

    onSave(tenant);
  };

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar flex flex-col items-center`}>
      <div className="w-full max-w-2xl lg:max-w-6xl flex-1 bg-[#0e150f] lg:bg-transparent flex flex-col relative text-left">
        {/* Header */}
        <header className="bg-[#121a14] h-20 px-6 flex items-center justify-between border-b border-[#1a211b] sticky top-0 z-50">
          <button 
            type="button"
            onClick={() => onNavigate('detail', 'push_back')}
            className="p-2 text-[#2ecc71] hover:bg-[#1a211b] rounded-full transition-colors cursor-pointer flex items-center justify-center"
          >
            <ArrowLeft size={24} className={isRTL ? 'rotate-180' : ''} />
          </button>
          <div className="flex flex-col items-center flex-1 text-center font-sans">
            <div className="flex items-center gap-2 justify-center">
              <User size={18} className="text-[#2ecc71]" />
              <h1 className="text-xl font-bold text-white leading-tight">
                {tenantToEdit 
                  ? (language === 'he' ? 'עריכת דייר' : 'Edit Tenant') 
                  : (language === 'he' ? 'הוספת דייר' : 'Add Tenant')}
              </h1>
            </div>
            <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest mt-1">
              {language === 'he' ? 'הזן את פרטי הדייר' : 'PROVIDE DETAILS OF YOUR TENANT'}
            </p>
          </div>
          <div className="w-10 h-10" />
        </header>

        <main className="px-6 py-8 space-y-8 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-8 flex-1 max-w-6xl w-full mx-auto md:p-10" dir={isRTL ? 'rtl' : 'ltr'}>
          {/* Desktop header metadata block */}
          {property && (
            <div className="col-span-12 hidden lg:flex justify-between items-center mb-6">
              <div className="flex items-center gap-4 text-start">
                {property.image ? (
                  <img 
                    src={property.image} 
                    alt={property.name} 
                    className="w-14 h-14 rounded-2xl object-cover border border-[#2ecc71]/20 shadow-lg"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-14 h-14 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-2xl flex items-center justify-center text-[#2ecc71]">
                    {property.type === 'apartment' ? <Building2 size={28} /> : <HomeIcon size={28} />}
                  </div>
                )}
                <div className="text-start font-sans">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-2xl font-black text-white tracking-tight">
                      {tenantToEdit 
                        ? (language === 'he' ? 'עריכת דייר' : 'Edit Tenant') 
                        : (language === 'he' ? 'הוספת דייר' : 'Add Tenant')}
                    </h2>
                    <span className="px-2.5 py-1 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-full text-[10px] font-black tracking-wider text-[#2ecc71] uppercase">
                      {property.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#869486] font-semibold mt-1.5 leading-normal">
                    {language === 'he' 
                      ? 'הגדר פרטי דייר, תנאי חוזה, תשלומים ויכולות סנכרון לוחות שנה עבור נכס זה.' 
                      : 'Define stay periods, financial records, platform calendars and personal credentials.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* LEFT COLUMN: Personal details & Booking source */}
          <div className="col-span-12 lg:col-span-7 space-y-8 flex flex-col justify-start">
            {error && (
              <div className="w-full bg-[#ff4757]/10 border border-[#ff4757]/20 p-4 rounded-xl flex items-center gap-3 text-[#ff4757]">
                <AlertCircle size={20} />
                <p className="text-xs font-bold text-start">{error}</p>
              </div>
            )}

            {/* Profile Image Upload Card */}
            <div className="bg-[#121a14]/60 border border-[#2ece72]/30 rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xl">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 sm:w-28 sm:h-28 bg-[#121a14] border-4 border-[#1a211b] rounded-full flex flex-col items-center justify-center text-[#2ecc71] relative cursor-pointer group hover:border-[#2ecc71]/40 transition-all shadow-2xl shrink-0"
              >
                {image ? (
                  <img src={image} alt="Profile" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <>
                    <Camera size={24} />
                    <span className="text-[7px] font-black uppercase tracking-tighter mt-1">{language === 'he' ? 'העלאה' : 'Tap/Click'}</span>
                  </>
                )}
                <div className={`absolute bottom-0 ${isRTL ? 'left-0' : 'right-0'} w-8 h-8 bg-[#2ecc71] rounded-full flex items-center justify-center text-[#005027] border-4 border-[#0a110b] group-hover:scale-110 transition-transform`}>
                  <Pencil size={14} />
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleImageChange} 
                  accept="image/*" 
                />
              </div>
              <div className="text-start space-y-1">
                <h4 className="text-[#dce5da] font-extrabold text-sm">{language === 'he' ? 'תמונת פרופיל של הדייר' : 'Tenant Profile Photo'}</h4>
                <p className="text-xs text-[#869486]">{language === 'he' ? 'לחץ על העיגול כדי להעלות תמונה לפרופיל' : 'Upload an avatar to recognize this client easily on the dashboard.'}</p>
              </div>
            </div>

        {/* Section: Personal Details */}
        <div className="bg-[#121a14]/60 border border-[#2ece72]/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-[#2ecc71] mb-2">
            <User size={20} />
            <h3 className="text-sm font-black uppercase tracking-widest">{language === 'he' ? 'פרטים אישיים' : 'Personal Details'}</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 relative" ref={titleDropdownRef}>
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
                {language === 'he' ? 'תואר' : 'Title'}
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsTitleDropdownOpen(prev => !prev)}
                  className={`w-full bg-[#1a211b] border ${isTitleDropdownOpen ? 'border-[#2ecc71] ring-1 ring-[#2ecc71]' : 'border-[#3d4a3e]/30 hover:border-[#3d4a3e]/60'} p-4 rounded-xl text-[#dce5da] text-sm outline-none transition-all font-semibold flex items-center justify-between cursor-pointer`}
                >
                  <span className="truncate">
                    {(() => {
                      const opts = [
                        { value: 'Mr.', labelEn: 'Mr.', labelHe: 'מר' },
                        { value: 'Ms.', labelEn: 'Ms.', labelHe: 'גב׳' },
                        { value: 'Mrs.', labelEn: 'Mrs.', labelHe: 'גב׳ (נשואה)' },
                        { value: 'Dr.', labelEn: 'Dr.', labelHe: 'ד״ר' },
                        { value: 'Prof.', labelEn: 'Prof.', labelHe: 'פרופ׳' },
                      ];
                      const matched = opts.find(o => o.value === title);
                      return matched ? (language === 'he' ? matched.labelHe : matched.labelEn) : title;
                    })()}
                  </span>
                  <ChevronDown 
                    size={16} 
                    className={`text-[#2ecc71] transition-transform duration-200 ${isTitleDropdownOpen ? 'rotate-180' : ''}`} 
                  />
                </button>

                <AnimatePresence>
                  {isTitleDropdownOpen && (
                    <motion.div key="addtenantscreen-motion-div-l537"
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute z-50 top-full mt-1.5 inset-x-0 bg-[#121c14] border border-[#2ecc71]/30 rounded-xl shadow-2xl overflow-hidden py-1 backdrop-blur-lg"
                    >
                      {[
                        { value: 'Mr.', labelEn: 'Mr.', labelHe: 'מר' },
                        { value: 'Ms.', labelEn: 'Ms.', labelHe: 'גב׳' },
                        { value: 'Mrs.', labelEn: 'Mrs.', labelHe: 'גב׳ (נשואה)' },
                        { value: 'Dr.', labelEn: 'Dr.', labelHe: 'ד״ר' },
                        { value: 'Prof.', labelEn: 'Prof.', labelHe: 'פרופ׳' },
                      ].map((opt, optIdx) => {
                        const isSelected = title === opt.value;
                        return (
                          <button
                            key={`title-opt-${opt.value}-${optIdx}`}
                            type="button"
                            onClick={() => {
                              setTitle(opt.value);
                              setIsTitleDropdownOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 text-xs font-bold flex items-center justify-between transition-colors text-start cursor-pointer ${
                              isSelected 
                                ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                : 'text-[#dce5da] hover:bg-[#1a231b] hover:text-white'
                            }`}
                          >
                            <span>{language === 'he' ? opt.labelHe : opt.labelEn}</span>
                            {isSelected && <Check size={14} className="text-[#2ecc71] shrink-0" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
                {language === 'he' ? 'שם פרטי *' : 'First Name *'}
              </label>
              <input 
                type="text" 
                placeholder={language === 'he' ? 'יוחנן' : 'John'} 
                value={firstName}
                onChange={(e) => { setFirstName(e.target.value); clearError(); }}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
              {language === 'he' ? 'שם משפחה *' : 'Last Name *'}
            </label>
            <input 
              type="text" 
              placeholder={language === 'he' ? 'כהן' : 'Doe'} 
              value={lastName}
              onChange={(e) => { setLastName(e.target.value); clearError(); }}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
              {language === 'he' ? 'אימייל *' : 'Email *'}
            </label>
            <input 
              type="email" 
              placeholder="john.doe@example.com" 
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearError(); }}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
              {language === 'he' ? 'טלפון *' : 'Phone *'}
            </label>
            <input 
              type="tel" 
              placeholder={language === 'he' ? '050-1234567' : '+1 (555) 000-0000'} 
              value={phone}
              onChange={(e) => { setPhone(e.target.value); clearError(); }}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
              {language === 'he' ? 'כתובת' : 'Address'}
            </label>
            <input 
              type="text" 
              placeholder={language === 'he' ? 'רחוב הרצל 12, תל אביב' : '123 Property Lane'} 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
              {language === 'he' ? 'הערות' : 'Notes'}
            </label>
            <textarea 
              rows={4}
              placeholder={language === 'he' ? 'פרטים נוספים אודות הדייר...' : 'Additional details...'} 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold resize-none text-start"
            />
          </div>

          <div 
            onClick={() => setAddToContacts(!addToContacts)}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${addToContacts ? 'bg-[#2ecc71]/20 border-[#2ecc71] text-[#2ecc71]' : 'border-[#3d4a3e]/30 text-[#869486] group-hover:border-[#2ecc71]/40'}`}>
              <Check className={addToContacts ? 'opacity-100' : 'opacity-0'} />
            </div>
            <span className="text-sm font-bold text-[#dce5da]">{language === 'he' ? 'הוסף לאנשי קשר' : 'Add to Contacts'}</span>
          </div>
        </div>

        {/* Section: Booking Source */}
        <div className="bg-[#121a14]/60 border border-[#2ece72]/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-1.5 text-[#2ecc71] mb-2 select-none font-sans">
            <Globe size={20} />
            <h3 className="text-sm font-black uppercase tracking-widest">{language === 'he' ? 'מקור הזמנה' : 'Booking Source'}</h3>
            <div className="group relative inline-block">
              <span className="text-[#869486] hover:text-[#2ecc71] transition-colors cursor-help bg-[#1a211b]/80 p-0.5 rounded-full inline-flex">
                <Info size={11} strokeWidth={2.5} />
              </span>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#111812] border border-[#232e25] text-[10px] text-[#2ece72] font-semibold p-2.5 rounded-xl shadow-2xl z-50 w-52 leading-relaxed text-center normal-case tracking-normal">
                {language === 'he' 
                  ? 'הערוץ או הפלטפורמה שדרכם הדייר ביצע את הזמנתו' 
                  : 'The channel or listing platform through which this tenant secured their booking'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Airbnb', 'Booking.com', 'Facebook', 'Agoda'].map((source, sIdx) => (
              <button 
                type="button"
                key={`source-${source}-${sIdx}`}
                onClick={() => {
                  setBookingSource(bookingSource === source ? '' : source);
                  setIsCustomSource(false);
                }}
                className={`px-5 py-3 rounded-full text-xs font-bold transition-all border cursor-pointer ${(!isCustomSource && bookingSource === source) ? 'bg-[#2ecc71] text-[#005027] border-[#2ecc71]' : 'bg-[#1a211b] text-[#869486] border-[#3d4a3e]/30 hover:border-[#2ecc71]/30'}`}
              >
                {source}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (isCustomSource) {
                  setIsCustomSource(false);
                  setBookingSource('');
                } else {
                  setIsCustomSource(true);
                  setBookingSource(customSourceText || 'Other');
                }
              }}
              className={`px-5 py-3 rounded-full text-xs font-bold transition-all border cursor-pointer ${isCustomSource ? 'bg-[#2ecc71] text-[#005027] border-[#2ecc71]' : 'bg-[#1a211b] text-[#869486] border-[#3d4a3e]/30 hover:border-[#2ecc71]/30'}`}
            >
              {language === 'he' ? 'אחר' : 'Other'}
            </button>
          </div>

          {isCustomSource && (
            <div className="space-y-2 animate-fadeIn pt-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block">
                {language === 'he' ? 'פרטי מקור הזמנה מותאם אישית' : 'Customized Booking Source Name'}
              </label>
              <input
                type="text"
                placeholder={language === 'he' ? 'לדוגמה: אינסטגרם, פה לאוזן...' : 'e.g., Instagram, Word of mouth...'}
                value={customSourceText}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomSourceText(val);
                  setBookingSource(val || 'Other');
                }}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold"
              />
            </div>
          )}
        </div>
      </div> {/* Close LEFT COLUMN */}

      {/* RIGHT COLUMN: Staying Information, Payments, Files */}
      <div className="col-span-12 lg:col-span-5 space-y-8 flex flex-col justify-start">
        {/* Section: Staying Information */}
        <div className="bg-[#121a14]/60 border border-[#2ece72]/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-[#2ecc71] mb-2 font-sans">
            <Calendar size={20} />
            <h3 className="text-sm font-black uppercase tracking-widest">{language === 'he' ? 'פרטי שהות' : 'Staying Information'}</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
                {language === 'he' ? 'תאריך התחלה' : 'Start Date'}
              </label>
              <button 
                type="button"
                onClick={() => setIsStartDatePickerOpen(true)}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start flex items-center justify-between cursor-pointer"
              >
                <span>{startDate ? formatToDDMMYYYY(new Date(startDate)) : 'dd/mm/yyyy'}</span>
                <Calendar size={16} className="text-[#2ecc71] shrink-0" />
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">
                {language === 'he' ? 'תאריך סיום' : 'End Date'}
              </label>
              <button 
                type="button"
                onClick={() => setIsEndDatePickerOpen(true)}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start flex items-center justify-between cursor-pointer"
              >
                <span>{endDate ? formatToDDMMYYYY(new Date(endDate)) : 'dd/mm/yyyy'}</span>
                <Calendar size={16} className="text-[#2ecc71] shrink-0" />
              </button>
            </div>
          </div>

          <UnifiedDatePickerModal
            isOpen={isStartDatePickerOpen}
            onClose={() => setIsStartDatePickerOpen(false)}
            selectedDate={startDate ? new Date(startDate) : null}
            onChange={(newDate) => setStartDate(newDate.toISOString().split('T')[0])}
            language={language}
            title={language === 'he' ? 'תאריך התחלה' : 'Start Date'}
          />

          <UnifiedDatePickerModal
            isOpen={isEndDatePickerOpen}
            onClose={() => setIsEndDatePickerOpen(false)}
            selectedDate={endDate ? new Date(endDate) : null}
            onChange={(newDate) => setEndDate(newDate.toISOString().split('T')[0])}
            language={language}
            title={language === 'he' ? 'תאריך סיום' : 'End Date'}
          />

          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center justify-between text-[#869486]">
              <button
                type="button"
                onClick={() => onNavigate('integrations', 'push')}
                className="text-[#2ecc71] hover:text-[#2ece72]/80 transition-colors text-xs font-bold underline flex items-center gap-1.5 focus:outline-none cursor-pointer"
              >
                <Globe size={13} />
                {language === 'he' ? 'סנכרון לוחות שנה עם פלטפורמות אחרות...' : 'Sync calendars with other platforms...'}
              </button>
            </div>

            {Object.entries(integrations || {})
              .filter(([_, conf]: any) => conf?.properties?.[propertyId]?.connected === true)
              .length > 0 && (
                <div className="grid grid-cols-1 gap-2.5">
                  {Object.entries(integrations)
                    .filter(([_, conf]: any) => conf?.properties?.[propertyId]?.connected === true)
                    .map(([platformKey, conf]: any, pIdx: number) => {
                      const name = platformKey === 'airbnb' ? 'Airbnb' : platformKey === 'booking' ? 'Booking.com' : 'Agoda';
                      const colorClass = platformKey === 'airbnb' ? 'bg-[#ff4757]' : platformKey === 'booking' ? 'bg-[#3498db]' : 'bg-[#9b59b6]';
                      return (
                        <div key={`platform-${platformKey}-${pIdx}`} className="p-3 bg-[#131914] rounded-xl border border-[#1a211b] flex items-center justify-between animate-fadeIn">
                          <div className="flex items-center gap-2">
                            <div className={`w-2.5 h-2.5 rounded-full ${colorClass}`}></div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#dce5da]">{name}</span>
                          </div>
                          <span className="text-[9px] font-black tracking-wider px-2 py-0.5 rounded-md bg-[#2ece72]/10 border border-[#2ece72]/20 text-[#2ece72]">CONNECTED</span>
                        </div>
                      );
                    })
                  }
                </div>
            )}
          </div>

          <button 
            type="button"
            onClick={handleCheckAvailability}
            disabled={!isCheckAvailableEnabled || isCheckingAvailability}
            className={`w-full font-bold py-5 rounded-xl flex items-center justify-center gap-2 transition-all ${
              isCheckAvailableEnabled && !isCheckingAvailability
                ? 'bg-[#2ecc71] text-[#005027] hover:brightness-105 active:scale-[0.98] cursor-pointer shadow-lg shadow-[#2ecc71]/10'
                : 'bg-[#1a211b] text-[#869486] cursor-not-allowed border border-[#dce5da]/15 opacity-40'
            }`}
          >
            {isCheckingAvailability ? (
              <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <Calendar size={20} strokeWidth={3} />
            )}
            <span className="text-sm uppercase tracking-widest">
              {isCheckingAvailability ? (language === 'he' ? 'בודק זמינות...' : 'Checking...') : (language === 'he' ? 'בדוק זמינות' : 'Check Availability')}
            </span>
          </button>
        </div>

        {/* Section: Payment Details */}
        <div className="bg-[#121a14]/60 border border-[#2ece72]/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-[#2ecc71] mb-2">
            <CircleDollarSign size={20} />
            <h3 className="text-sm font-black uppercase tracking-widest">{language === 'he' ? 'פרטי תשלום' : 'Payment Details'}</h3>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? 'תדירות תשלום' : 'Frequency'}</label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'Once', en: 'Once', he: 'חד פעמי' },
                { id: 'Monthly', en: 'Monthly', he: 'חודשי' },
                { id: 'Weekly', en: 'Weekly', he: 'שבועי' },
                { id: 'Annual', en: 'Annual', he: 'שנתי' }
              ].map((freq, fIdx) => (
                <button 
                  type="button"
                  key={`freq-${freq.id}-${fIdx}`}
                  onClick={() => handleFrequencyChange(freq.id as any)}
                  className={`px-5 py-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${paymentFrequency === freq.id ? 'bg-[#2ecc71] text-[#005027] border-[#2ecc71]' : 'bg-[#1a211b] text-[#869486] border-[#3d4a3e]/30 hover:border-[#2ecc71]/30'}`}
                >
                  {language === 'he' ? freq.he : freq.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 select-none">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? 'מועד תשלום חוזר' : 'Recurring Date'}</label>
                  <div className="group relative inline-block">
                    <span className="text-[#869486] hover:text-[#2ecc71] transition-colors cursor-help bg-[#1a211b]/80 p-0.5 rounded-full inline-flex">
                      <Info size={11} strokeWidth={2.5} />
                    </span>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#111812] border border-[#232e25] text-[10px] text-[#dce5da] font-semibold p-2.5 rounded-xl shadow-2xl z-50 w-52 leading-relaxed text-center normal-case tracking-normal">
                      {language === 'he' ? 'בחר את יום השנה לעיבוד התשלום המחזורי' : 'Choose the calendar day for automatic payment processing'}
                    </div>
                  </div>
                </div>

                {paymentFrequency === 'Once' && (
                  <input 
                    type="date" 
                    value=""
                    disabled={true}
                    className="w-full bg-[#1a211b] border border-dashed border-[#3d4a3e]/20 p-4 rounded-xl text-[#dce5da] text-sm outline-none transition-all font-semibold custom-date-input opacity-25 cursor-not-allowed text-start"
                  />
                )}

                {paymentFrequency === 'Weekly' && (
                  <div className="relative">
                    <select
                      value={recurringDate}
                      onChange={(e) => handleWeeklyRecurringDateChange(e.target.value)}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 pr-10 rounded-xl text-[#dce5da] text-sm appearance-none outline-none focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71] transition-all font-semibold cursor-pointer text-start"
                      style={{
                        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%232ecc71' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: isRTL ? 'left 16px center' : 'right 16px center',
                        backgroundSize: '16px'
                      }}
                    >
                      {WEEKDAYS_EN.map((day, idx) => (
                        <option key={`rec-wday-${day}-${idx}`} value={day} className="bg-[#121a14] text-[#dce5da] font-bold">
                          {language === 'he' ? WEEKDAYS_HE[idx] : day}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {paymentFrequency === 'Monthly' && (
                  <div className="relative">
                    <select
                      value={recurringDate}
                      onChange={(e) => setRecurringDate(e.target.value)}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 pr-10 rounded-xl text-[#dce5da] text-sm appearance-none outline-none focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71] transition-all font-semibold cursor-pointer text-start"
                      style={{
                        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%232ecc71' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: isRTL ? 'left 16px center' : 'right 16px center',
                        backgroundSize: '16px'
                      }}
                    >
                      {Array.from({ length: 31 }, (_, i) => String(i + 1)).map((num, nIdx) => (
                        <option key={`rec-mday-${num}-${nIdx}`} value={num} className="bg-[#121a14] text-[#dce5da] font-bold">
                          {language === 'he' ? `${num}` : getOrdinal(Number(num))}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {paymentFrequency === 'Annual' && (
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <select
                        value={recurringDate.split(' ')[0] || 'January'}
                        onChange={(e) => {
                          const dayPart = recurringDate.split(' ')[1] || '1';
                          setRecurringDate(`${e.target.value} ${dayPart}`);
                        }}
                        className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 pr-10 rounded-xl text-[#dce5da] text-sm appearance-none outline-none focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71] transition-all font-semibold cursor-pointer text-start"
                        style={{
                          backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%232ecc71' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: isRTL ? 'left 16px center' : 'right 16px center',
                          backgroundSize: '16px'
                        }}
                      >
                        {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((mInput, idx) => (
                          <option key={`rec-yr-month-${mInput}-${idx}`} value={mInput} className="bg-[#121a14] text-[#dce5da] font-bold">
                            {language === 'he' ? ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'][idx] : mInput}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative w-28">
                      <select
                        value={recurringDate.split(' ')[1] || '1'}
                        onChange={(e) => {
                          const monthPart = recurringDate.split(' ')[0] || 'January';
                          setRecurringDate(`${monthPart} ${e.target.value}`);
                        }}
                        className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 pr-10 rounded-xl text-[#dce5da] text-sm appearance-none outline-none focus:border-[#2ecc71] focus:ring-1 focus:ring-[#2ecc71] transition-all font-semibold cursor-pointer text-start"
                        style={{
                          backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%232ecc71' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\")",
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: isRTL ? 'left 12px center' : 'right 12px center',
                          backgroundSize: '16px'
                        }}
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1)).map((num, nIdx) => (
                          <option key={`rec-yr-day-${num}-${nIdx}`} value={num} className="bg-[#121a14] text-[#dce5da] font-bold">
                            {num}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? `סכום (${currencySymbol})` : `Amount (${currencySymbol})`}</label>
                  {onOpenCurrencyConverter && (
                    <button
                      type="button"
                      onClick={onOpenCurrencyConverter}
                      className="text-[10px] font-bold text-[#2ecc71] hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 outline-none p-0"
                    >
                      <Coins size={11} />
                      <span>{language === 'he' ? 'מחשבון המרת מטבע' : 'Currency Converter'}</span>
                    </button>
                  )}
                </div>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Reminder Alert Widget for options except Once frequency */}
            {paymentFrequency !== 'Once' && (
              <div className="space-y-4 bg-[#121c14] border border-[#2ecc71]/20 p-5 rounded-2xl mt-2">
                <div className="flex items-center gap-2">
                   <Bell size={16} className="text-[#2ecc71]" />
                   <span className="text-xs font-black text-white uppercase tracking-widest">{language === 'he' ? 'הגדרת תזכורת תשלום' : 'Payment Reminder Alert'}</span>
                </div>
                
                {paymentFrequency === 'Weekly' && (
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? 'יום התזכורת בשבוע' : 'Reminder Weekday'}</label>
                      <div className="grid grid-cols-4 gap-1.5">
                         {WEEKDAYS_EN.map((day, idx) => {
                            const label = language === 'he' ? WEEKDAYS_HE[idx] : day.slice(0, 3);
                            const isPaymentDay = day === recurringDate;
                            const isSelected = reminderWeekday === day;
                            return (
                               <button
                                  type="button"
                                  key={`weekday-${day}-${idx}`}
                                  disabled={isPaymentDay}
                                  onClick={() => setReminderWeekday(day)}
                                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                                     isPaymentDay ? 'opacity-20 cursor-not-allowed border-dashed border-[#ea5455]/20' :
                                     isSelected ? 'bg-[#2ecc71] text-[#005027] border-[#2ecc71]' : 'bg-[#1a211b] text-[#869486] border-[#3d4a3e]/30 hover:border-[#2ecc71]/30'
                                  }`}
                               >
                                  {label}
                               </button>
                            );
                         })}
                      </div>
                      <p className="text-[10px] text-[#869486] leading-snug font-medium text-start">
                         {language === 'he' 
                            ? `כברירת מחדל, תזכורות נשלחות יום לפני מועד התשלום (${WEEKDAYS_HE[WEEKDAYS_EN.indexOf(getDayBefore(recurringDate))] || 'ראשון'}).`
                            : `By default, reminders trigger the day before the weekly rent payment day (${getDayBefore(recurringDate || 'Monday')}).`}
                      </p>
                   </div>
                )}

                {paymentFrequency === 'Monthly' && (
                   <div className="text-xs text-[#869486] leading-relaxed bg-[#1a211b]/50 p-3 rounded-xl border border-[#3d4a3e]/10 font-medium text-start">
                      {language === 'he'
                         ? `התראה זו תישלח ב-${recurringDate || '1'} לכל חודש בשעה שנבחרה למטה.`
                         : `This alert will trigger automatically on the ${getOrdinal(parseInt(recurringDate || '1', 10))} of every month at the specified time below.`}
                   </div>
                )}

                {paymentFrequency === 'Annual' && (
                   <div className="text-xs text-[#869486] leading-relaxed bg-[#1a211b]/50 p-3 rounded-xl border border-[#3d4a3e]/10 font-medium text-start">
                      {language === 'he'
                         ? `התראה זו תישלח ב-${recurringDate || 'ינואר 1'} של כל שנה הבאה בשעה שנבחרה למטה.`
                         : `This alert will trigger automatically on ${recurringDate || 'January 1'} every year at the specified time below.`}
                   </div>
                )}

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? 'שעת התזכורת' : 'Trigger Time'}</label>
                   <input 
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl text-[#dce5da] text-sm outline-none focus:border-[#2ecc71]/40 transition-all font-semibold text-start"
                      dir="ltr"
                   />
                </div>
                
                <div className="flex items-center gap-2 text-[10px] font-bold text-[#2ece72]">
                   <CheckCircle2 size={12} className="shrink-0" />
                   <span>{language === 'he' ? 'הדייר יקבל התראה במייל ובהודעה בתוך האפליקציה' : 'Direct email & in-app alerts configured'}</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
             <label className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] block text-start">{language === 'he' ? 'אמצעי תשלום' : 'Payment Method'}</label>
             <div className="grid grid-cols-2 gap-4">
               {[
                 { id: 'Debit Card', icon: <CreditCard size={24} />, labelEn: 'Debit Card', labelHe: 'כרטיס חיוב / אשראי' },
                 { id: 'Bank', icon: <Building2 size={24} />, labelEn: 'Bank', labelHe: 'העברה בנקאית' }
               ].map((method, mIdx) => (
                 <button 
                   type="button"
                   key={`paymethod-${method.id}-${mIdx}`}
                   onClick={() => setPaymentMethod(paymentMethod === method.id ? null : method.id as any)}
                   className={`h-24 rounded-xl border flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${paymentMethod === method.id ? 'bg-[#2ecc71]/5 border-[#2ecc71] text-[#2ecc71]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486] hover:border-[#2ecc71]/20'}`}
                 >
                   {method.icon}
                   <span className="text-[10px] font-black uppercase tracking-widest">{language === 'he' ? method.labelHe : method.labelEn}</span>
                 </button>
               ))}
             </div>
             <button 
               type="button"
               onClick={() => setPaymentMethod(paymentMethod === 'Cash' ? null : 'Cash')}
               className={`w-full h-20 rounded-xl border flex items-center justify-center gap-4 transition-all cursor-pointer ${paymentMethod === 'Cash' ? 'bg-[#2ecc71]/5 border-[#2ecc71] text-[#2ecc71]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486] hover:border-[#2ecc71]/20'}`}
             >
               <Banknote size={24} />
               <span className="text-sm font-black uppercase tracking-widest">{language === 'he' ? 'מזומן' : 'Cash'}</span>
             </button>
          </div>
        </div>

        {/* Section: Uploaded Files & Documents */}
        <div className={`rounded-2xl p-5 sm:p-6 border transition-all ${
          isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14]/70 border-[#2ece72]/30'
        }`}>
          <div className="flex items-center justify-between text-[#2ecc71] mb-2 select-none">
            <div className="flex items-center gap-2">
              <Upload size={20} className="text-[#2ecc71]" />
              <h3 className={`text-sm font-black uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {language === 'he' ? 'קבצים ומסמכים נלווים' : 'Files & Documents'}
              </h3>
            </div>
            <span className="text-[10px] font-black bg-[#2ecc71]/15 text-[#2ecc71] px-2 py-0.5 rounded-full">
              {tenantFiles.length}/10
            </span>
          </div>

          {/* Drag & Drop Zone */}
          <div 
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => {
              setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) {
                handleFilesChosen(e.dataTransfer.files);
              }
            }}
            onClick={() => {
              const picker = document.getElementById('tenant-file-picker');
              if (picker) {
                picker.click();
              }
            }}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
              isDragging 
                ? 'border-[#2ecc71] bg-[#2ecc71]/10 text-[#2ecc71]' 
                : (isLight 
                    ? 'border-[#d1dbd2] bg-[#f8faf8] hover:border-[#2ecc71]/60 text-[#4a5a4c]' 
                    : 'border-[#3d4a3e]/40 bg-[#152018]/50 hover:border-[#2ecc71]/40 text-[#869486]')
            }`}
          >
            <input 
              id="tenant-file-picker"
              type="file" 
              multiple 
              className="hidden" 
              accept=".zip,.rar,.7z,.pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.md,.png,.jpg,.jpeg,.webp"
              onChange={(e) => handleFilesChosen(e.target.files)}
            />
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isDragging 
                ? 'scale-110 bg-[#2ecc71]/20 text-[#2ecc71]' 
                : (isLight ? 'bg-gray-100 text-[#2ecc71]' : 'bg-[#1a211b] text-[#2ecc71]')
            }`}>
              <Upload size={20} />
            </div>
            <div className="text-center space-y-1">
              <p className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                {language === 'he' ? 'גרור ושחרר קבצים כאן או לחץ לבחירה' : 'Drag & drop files here or click to browse'}
              </p>
              <p className="text-[10px] uppercase font-black text-[#869486] tracking-wider">
                ZIP, PDF, DOCX, TXT, PNG, JPG, JPEG • MAX 3MB
              </p>
            </div>
          </div>

          {/* Dedicated Files List */}
          {tenantFiles.length > 0 && (
            <div className="space-y-3 pt-2">
              <span className={`text-[10px] font-black uppercase tracking-[0.2em] block pl-1 ${
                isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
              }`}>
                {language === 'he' ? 'מסמכים שהועלו' : 'UPLOADED DOCUMENTS'}
              </span>
              <div className="space-y-3">
                {tenantFiles.map((file, fIdx) => {
                  const ext = (file.name.split('.').pop() || file.type || '').toLowerCase();
                  const isImage = file.type?.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext);
                  const isPdf = file.type === 'application/pdf' || ext === 'pdf';
                  const isZip = file.type?.includes('zip') || ['zip', 'rar', '7z'].includes(ext);
                  const isDoc = ['doc', 'docx'].includes(ext);
                  const isSheet = ['xls', 'xlsx', 'csv'].includes(ext);

                  return (
                    <div 
                      key={`tfile-${file.id || fIdx}-${fIdx}`} 
                      className={`${
                        isLight 
                          ? 'bg-white border-[#d1dbd2] hover:border-[#2ecc71]/40' 
                          : 'bg-[#0a110b] border-[#1a211b] hover:border-[#2ecc71]/20'
                      } border rounded-xl p-3.5 flex items-center justify-between shadow-xl transition-all group/item-row`}
                    >
                      <div 
                        onClick={() => handlePreviewFile(file)}
                        className="flex items-center gap-3 text-left min-w-0 cursor-pointer group/item select-none flex-1"
                      >
                        {isImage && (file.dataUrl || (file as any).url) ? (
                          <div className="w-10 h-10 border border-[#1a211b] rounded-lg overflow-hidden flex-shrink-0">
                            <img 
                              src={file.dataUrl || (file as any).url} 
                              alt={file.name} 
                              className="w-full h-full object-cover" 
                            />
                          </div>
                        ) : (
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isPdf 
                              ? 'bg-rose-500/10 text-rose-500' 
                              : isImage 
                                ? 'bg-blue-500/10 text-blue-500' 
                                : isSheet
                                  ? 'bg-emerald-500/10 text-emerald-500'
                                  : isZip
                                    ? 'bg-amber-500/10 text-amber-500'
                                    : isDoc
                                      ? 'bg-blue-500/10 text-blue-500'
                                      : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {isPdf ? (
                              <FileText size={18} className="stroke-[2.5]" />
                            ) : isImage ? (
                              <ImageIcon size={18} />
                            ) : isSheet ? (
                              <FileSpreadsheet size={18} />
                            ) : isZip ? (
                              <Archive size={18} />
                            ) : (
                              <FileText size={18} />
                            )}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h5 className={`text-xs font-bold transition-colors truncate max-w-[150px] sm:max-w-xs ${
                            isLight ? 'text-[#0f1811] group-hover/item:text-[#2ecc71]' : 'text-white group-hover/item:text-[#2ecc71]'
                          }`} title={file.name}>
                            {file.name}
                          </h5>
                          <p className="text-[9px] text-[#869486] font-semibold mt-0.5">
                            {formatFileSize(file.size)} • {file.uploadedAt || (language === 'he' ? 'הועלה' : 'Uploaded')}
                          </p>
                        </div>
                      </div>

                      {/* Action buttons list */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {/* Preview */}
                        <button 
                          type="button"
                          onClick={() => handlePreviewFile(file)}
                          title={language === 'he' ? 'תצוגה מקדימה' : 'Preview'}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isLight 
                              ? 'hover:bg-gray-100 text-[#4a5a4c] hover:text-[#2ecc71]' 
                              : 'hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71]'
                          }`}
                        >
                          <Eye size={16} />
                        </button>

                        {/* Share */}
                        <button 
                          type="button"
                          onClick={() => handleShareFile(file)}
                          title={language === 'he' ? 'שתף' : 'Share'}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isLight 
                              ? 'hover:bg-gray-100 text-[#4a5a4c] hover:text-[#2ecc71]' 
                              : 'hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71]'
                          }`}
                        >
                          <Share2 size={16} />
                        </button>

                        {/* Save / Download */}
                        <button 
                          type="button"
                          onClick={() => handleSaveFile(file)}
                          title={language === 'he' ? 'שמור' : 'Save'}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isLight 
                              ? 'hover:bg-gray-100 text-[#4a5a4c] hover:text-[#2ecc71]' 
                              : 'hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71]'
                          }`}
                        >
                          <Download size={16} />
                        </button>

                        {/* Delete */}
                        <button 
                          type="button"
                          onClick={() => setFileToDelete(file)}
                          title={language === 'he' ? 'מחק' : 'Delete'}
                          className={`p-2 rounded-lg transition-colors cursor-pointer ${
                            isLight 
                              ? 'hover:bg-rose-50 text-[#869486] hover:text-[#ff4757]' 
                              : 'hover:bg-rose-500/10 text-[#869486] hover:text-[#ff4757]'
                          }`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div> {/* Close RIGHT COLUMN */}

      {/* Footer: Save Button */}
      <div className="col-span-12 pt-4 pb-12">
         <button 
           type="button"
           onClick={handleSave}
           className="w-full bg-[#2ecc71] text-[#005027] font-extrabold py-6 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 relative overflow-hidden group cursor-pointer"
         >
           <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
           <Save size={24} strokeWidth={2.5} />
           <span className="text-xl uppercase tracking-widest">
             {tenantToEdit 
               ? (language === 'he' ? 'שמור שינויים' : 'Save Changes') 
               : (language === 'he' ? 'שמור דייר' : 'Save Tenant')}
           </span>
         </button>
      </div>
    </main>

      {/* Error Dialog */}
      <AnimatePresence>
        {showErrorDialog && (
          <motion.div key="addtenantscreen-motion-div-l1333" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#121a14] border border-[#ff4757]/30 rounded-xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl"
            >
              <div className="w-16 h-16 bg-[#ff4757]/20 rounded-full flex items-center justify-center text-[#ff4757] mx-auto">
                <AlertCircle size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">
                  {language === 'he' ? 'שגיאת אימות' : 'Validation Error'}
                </h3>
                <p className="text-[#869486] text-sm leading-relaxed">
                  {error}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setShowErrorDialog(false)}
                className="w-full bg-[#ff4757] text-white font-bold py-4 rounded-2xl active:scale-[0.98] transition-all cursor-pointer"
              >
                {language === 'he' ? 'הבנתי' : 'Got it'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Availability Dialog */}
      <AnimatePresence>
        {showAvailabilityDialog && (
          <motion.div 
            key="tenant-avail-dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`bg-[#121a14] border ${isAvailabilitySuccess ? 'border-[#2ecc71]/30' : 'border-[#ff4757]/30'} rounded-xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl`}
            >
              <div className={`w-16 h-16 ${isAvailabilitySuccess ? 'bg-[#2ecc71]/20 text-[#2ecc71]' : 'bg-[#ff4757]/20 text-[#ff4757]'} rounded-full flex items-center justify-center mx-auto`}>
                {isAvailabilitySuccess ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">
                  {isAvailabilitySuccess 
                    ? (language === 'he' ? 'התנאים פנויים' : 'Dates Available')
                    : (language === 'he' ? 'הזמנה חסומה' : 'Dates Blocked')}
                </h3>
                <p className="text-[#869486] text-sm leading-relaxed">
                  {availabilityMessage}
                </p>
              </div>
              <button 
                onClick={() => setShowAvailabilityDialog(false)}
                className={`w-full ${isAvailabilitySuccess ? 'bg-[#2ecc71] text-[#005027]' : 'bg-[#ff4757] text-white'} font-bold py-4 rounded-2xl active:scale-[0.98] transition-all`}
              >
                {language === 'he' ? 'הבנתי' : 'Got it'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Document Preview Modal */}
      <DocumentPreviewModal 
        isOpen={!!previewDocument}
        file={previewDocument}
        onClose={() => setPreviewDocument(null)}
        language={language}
      />

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {fileToDelete && (
          <motion.div 
            key="tenant-file-delete-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`border border-[#ff4757]/30 rounded-2xl p-6 max-w-sm w-full text-center space-y-5 shadow-2xl ${
                isLight ? 'bg-white text-[#0f1811]' : 'bg-[#121a14] text-white'
              }`}
            >
              <div className="w-14 h-14 bg-[#ff4757]/15 rounded-full flex items-center justify-center text-[#ff4757] mx-auto border border-[#ff4757]/20">
                <Trash2 size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-extrabold">
                  {language === 'he' ? 'מחיקת קובץ?' : 'Delete File?'}
                </h3>
                <p className="text-xs text-[#869486] leading-relaxed">
                  {language === 'he' 
                    ? `האם אתה בטוח שברצונך למחוק לצמיתות את ${fileToDelete.name}?`
                    : `Are you sure you want to permanently delete "${fileToDelete.name}"?`}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setFileToDelete(null)}
                  className="py-3 bg-[#1a211b] hover:bg-[#232a24] text-[#869486] hover:text-[#dce5da] rounded-xl font-bold text-xs uppercase tracking-wider transition-colors outline-none cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
                <button 
                  type="button"
                  onClick={handleConfirmDeleteFile}
                  className="py-3 bg-[#ff4757] text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#ff4757]/90 transition-colors outline-none cursor-pointer"
                >
                  {language === 'he' ? 'מחק' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Feedback Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[10000] px-5 py-3 rounded-xl bg-[#121c15]/95 border border-[#2ecc71]/40 text-[#2ecc71] text-xs font-bold shadow-2xl flex items-center gap-2 backdrop-blur-md"
          >
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </div>
  );
}


