
import { getPropertyCurrency } from './PropertyScreens';
import { PropertySlideshow } from './PropertySlideshow';
import { BentoTile, MaintenanceItem } from './SettingsScreen';
import { DashboardInsightsPanels } from './DashboardInsightsPanels';
import { isDemoPropertyItem } from '../utils/demoProperty';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, Wrench, FileText, CheckCircle2, ChevronRight, Plus, 
  ExternalLink, Calendar, Paperclip, Search, Sparkles, Filter, 
  Phone, Mail, MapPin, Globe, CreditCard, Clock, ShieldCheck, 
  TrendingUp, TrendingDown, Trash2, Edit3, Edit2, X, Upload, Check, AlertCircle, Info, Lock, Crown, ArrowLeft,
  Bot, LayoutDashboard, PlusCircle, ClipboardList, Users, Settings, Key, Compass,
  ChevronLeft, MoreVertical, Flag, CircleDollarSign, ReceiptText, Wallet, Palette, BrainCircuit,
  Building2, PieChart, Construction, Home as HomeIcon, UserCircle, Bell, BellOff, User, Wand2,
  HelpCircle, PencilRuler, BarChart3, Pencil, Contact, Activity, CloudLightning, Briefcase, Store,
  Archive, Map as MapIcon, Layers, MessagesSquare, MessageSquare, Copy, Zap, Droplet, Wifi, Flame,
  Tv, Video, Camera, Navigation2, Locate, Minus, LandPlot, Save, CheckSquare, Square,
  ChevronDown, ChevronUp, GripVertical, BookOpen, UserPlus, Link, Smartphone, Image as ImageIcon,
  Eye, EyeOff, Download, Share2, ThumbsUp, ThumbsDown, Heart, Tag, Loader2, RefreshCw,
  ArrowDownUp, ArrowRightLeft, ArrowLeftRight, Maximize2, UserCheck, Fingerprint, History,
  ArrowUpDown, Banknote, Receipt, ListTodo, Milestone as MilestoneIcon, Play, LogOut,
  Smartphone as PhoneIcon, Fingerprint as BioIcon, Calculator, Repeat, Scale, PenTool,
  Coins, Percent, ArrowRight, LineChart, File as FileIcon, Star, Database, Grid, List,
  ArrowUpRight, Sliders, Send, Hammer, Volume2, VolumeX, Sun, Moon, Radar, Mic, MicOff,
  Radio, Hourglass, FileSpreadsheet, FileSignature, Home, Ruler
} from 'lucide-react';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, LabelList, PieChart as RePieChart, Pie, Legend 
} from 'recharts';
import { useLanguage } from '../lib/LanguageContext';
import { getCalendarStrings } from '../lib/calendarI18n';
import { 
  Screen, TransitionDirection, Property, Bill, AppDocument, SupplierFile, SupplierService, 
  TenantFile, Tenant, AppImage, MilestoneTask, MilestoneReminder, MilestoneExpense, 
  MilestoneContact, Milestone, UserProfile, NavigationState, CSVValidationResult, DropdownOption 
} from '../types';
import { CustomDropdown } from './CustomDropdown';
import { UnifiedDatePickerModal } from './UnifiedDatePickerModal';
import { ExpenseCSVGuideTooltip } from './ExpenseCSVGuideTooltip';
import { PropertyCSVGuideTooltip } from './PropertyCSVGuideTooltip';
import { VideoTutorialModal } from './VideoTutorialModal';
import RemindersDrawer from './RemindersDrawer';
import { AdNative } from './AdNative';
import { AdInterstitial } from './AdInterstitial';
import { GuestAdCard } from './GuestAdCard';
import { BillingScreen } from './BillingScreen';
import { BlogsScreen } from './BlogsScreen';
import { BlogArticleScreen } from './BlogArticleScreen';
import { BlogArticle } from '../data/blogData';
import { formatToDDMMYYYY, getRecurringIntervalLabel, cleanAndParseAmount, parseCsvDate, parseCSVLine, getUniqueSuppliers, createNewSupplierFromCsv, validateAndParseCSV } from '../utils/csvHelpers';
import { getPredefinedCategoryLabel, PREDEFINED_PROFESSIONS_LIST, getPredefinedProfessionLabel, getProfessionIcon, getPredefinedCategories } from '../utils/categoryHelpers';
import { checkIsPremiumActive, checkIsPaidPremiumActive, getTrialStatus, getContactConnectedProperties, getTenantPayments, deduplicateTenants, getPropertyNetIncome, getBillOccurrences, getNextPaymentDate } from '../utils/tenantHelpers';
import { useSevenDaysTrial } from '../lib/remoteConfig';
import { GOOGLE_MAPS_API_KEY, hasValidMapsKey, PROPERTY_COLORS, PropertyMarkers, PropertyMap, PreviewMap, PropertyMarker, MapSetupSplash } from './PropertyMapMarkers';
import { AppLogo, AppWordmark } from './AppLogo';
import { SplashScreen } from './SplashScreen';
import { AboutScreen } from './AboutScreen';
import { LanguageSettingsScreen } from './LanguageSettingsScreen';
import { AddTenantScreen } from './AddTenantScreen';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { compressImage, compressObjectImages } from '../lib/imageCompressor';
import { downloadFile, shareFile, saveFileToStorage, formatByteSize, resolveFileBlobUrl, getFileDataUrl } from '../lib/fileStorage';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { adService } from '../services/adService';
import { ConfettiCanvas } from './ConfettiCanvas';
import { DesktopPropertiesView } from './DesktopPropertiesView';
import { NotificationPermissionModal } from './NotificationPermissionModal';
import { FCMSettingsPanel } from './FCMSettingsPanel';
import { ServicesSearchDrawer } from './ServicesSearchDrawer';
import { TenantsRadarDrawer } from './TenantsRadarDrawer';
import { SmartDocsDrawer } from './SmartDocsDrawer';
import { OfflineNotificationBanner } from './OfflineNotificationBanner';
import { PLReportDrawer } from './PLReportDrawer';
import { Navigation, AIChatWidget, PropertyListItem, CurrencyFlag, YieldDrawer, CurrencyDrawer, CalculatorDrawer, GenericDrawer, InputGroup } from "./LegacyHelpers";
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from "../lib/avatar";
import { getContractTemplate } from '../services/contractTemplates';
import { getCachedContract, setCachedContract } from '../services/contractCache';
import { generateContractPDFBlob } from '../services/pdfService';
import { ContractPdfViewer } from './ContractPdfViewer';

function AddExpenseScreen({ onNavigate, onSave, propertyId, initialBill, suppliers = [], property, setSuppliers, isDuplicating, setIsDuplicatingBill, onOpenCurrencyConverter }: { onNavigate: (s: Screen, d: TransitionDirection) => void, onSave: (bill: Bill) => void, propertyId: string, initialBill?: Bill, suppliers?: SupplierService[], property?: Property | null, setSuppliers?: React.Dispatch<React.SetStateAction<SupplierService[]>>, isDuplicating?: boolean, setIsDuplicatingBill?: (b: boolean) => void, onOpenCurrencyConverter?: () => void }) {
  const { t, language, currencySymbol: globalCurrencySymbol } = useLanguage();
  const currencySymbol = property ? getPropertyCurrency(property, globalCurrencySymbol) : globalCurrencySymbol;
  const [userSuppliers, setUserSuppliers] = useState<any[]>([]);
  const [expenseName, setExpenseName] = useState(isDuplicating && initialBill ? `${initialBill.name} - Copy` : (initialBill?.name || ''));
  const [amount, setAmount] = useState(initialBill?.amount.toString() || '');
  const [date, setDate] = useState<Date | null>(initialBill?.date ? new Date(initialBill.date) : null);
  const [note, setNote] = useState(initialBill?.notes || '');
  const [recurringInterval, setRecurringInterval] = useState<'one-time' | 'weekly' | 'monthly' | '3-months' | '6-months' | 'yearly'>(
    initialBill?.recurringInterval || 'one-time'
  );
  const [recurringAmount, setRecurringAmount] = useState<string>(
    initialBill?.recurringAmount?.toString() || ''
  );
  const [isPaid, setIsPaid] = useState(initialBill?.status === 'Paid');
  const [showConfetti, setShowConfetti] = useState(false);
  const [reminderDate, setReminderDate] = useState<Date | null>(initialBill?.reminderDate ? new Date(initialBill.reminderDate) : null);
  const [attachments, setAttachments] = useState<{ id: string, name: string, type: string, url?: string }[]>(initialBill?.attachments || []);
  const [supplierSearchQuery, setSupplierSearchQuery] = useState('');

  useEffect(() => {
    if (initialBill) {
      setExpenseName(isDuplicating ? `${initialBill.name} - Copy` : (initialBill.name || ''));
      setAmount(initialBill.amount !== undefined ? initialBill.amount.toString() : '');
      setDate(initialBill.date ? new Date(initialBill.date) : null);
      setNote(initialBill.notes || '');
      setRecurringInterval(initialBill.recurringInterval || 'one-time');
      setRecurringAmount(initialBill.recurringAmount !== undefined ? initialBill.recurringAmount.toString() : '');
      setIsPaid(initialBill.status === 'Paid');
      setReminderDate(initialBill.reminderDate ? new Date(initialBill.reminderDate) : null);
      setAttachments(initialBill.attachments || []);
    } else {
      setExpenseName('');
      setAmount('');
      setDate(null);
      setNote('');
      setRecurringInterval('one-time');
      setRecurringAmount('');
      setIsPaid(false);
      setReminderDate(null);
      setAttachments([]);
    }
  }, [initialBill, isDuplicating]);

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isReminderPickerOpen, setIsReminderPickerOpen] = useState(false);
  const [viewerFile, setViewerFile] = useState<{ name: string, type: string, url?: string } | null>(null);
  const [viewerBlobUrl, setViewerBlobUrl] = useState<string | null>(null);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (viewerFile) {
      resolveFileBlobUrl(viewerFile).then(res => {
        if (active && res.blobUrl) {
          setViewerBlobUrl(res.blobUrl);
        }
      });
    } else {
      setViewerBlobUrl(null);
    }
    return () => { active = false; };
  }, [viewerFile]);

  useEffect(() => {
    if (initialBill?.attachments && initialBill.attachments.length > 0) {
      initialBill.attachments.forEach(async (att) => {
        if (!att.url && (att.id || att.name)) {
          try {
            const dataUrl = await getFileDataUrl(att.id || att.name);
            if (dataUrl) {
              setAttachments(prev => prev.map(a => (a.id === att.id || a.name === att.name) && !a.url ? { ...a, url: dataUrl } : a));
            }
          } catch {}
        }
      });
    }
  }, [initialBill]);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const desktopDropdownRef = useRef<HTMLDivElement>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleShareFile = async (att: { name: string, type: string, url?: string, id?: string }) => {
    try {
      const ok = await shareFile(att);
      if (ok) {
        showToast(language === 'he' ? 'שותף בהצלחה!' : 'Shared successfully!');
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Share failed:', err);
      }
    }
  };

  const handleSaveFile = async (att: { name: string, type: string, url?: string, id?: string }) => {
    try {
      const ok = await downloadFile(att);
      if (ok) {
        showToast(language === 'he' ? 'הקובץ הורד בהצלחה!' : 'File downloaded successfully!');
      } else {
        showToast(language === 'he' ? 'תוכן הקובץ אינו זמין כעת להורדה בדפדפן' : 'File payload is currently unavailable for local download');
      }
    } catch (e) {
      console.warn('Download notice:', e);
      showToast(language === 'he' ? 'תוכן הקובץ אינו זמין כעת להורדה בדפדפן' : 'File payload is currently unavailable for local download');
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const clickedInsideMobile = mobileDropdownRef.current && mobileDropdownRef.current.contains(target);
      const clickedInsideDesktop = desktopDropdownRef.current && desktopDropdownRef.current.contains(target);
      if (!clickedInsideMobile && !clickedInsideDesktop) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const unique = getUniqueSuppliers(suppliers);
    setUserSuppliers(unique);
    if (!initialBill?.name) {
      setExpenseName(unique.length > 0 ? unique[0].name : '');
    } else if (isDuplicating) {
      setExpenseName(`${initialBill.name} - Copy`);
    } else {
      setExpenseName(initialBill.name);
    }
  }, [suppliers, initialBill, language, isDuplicating]);

  const getSupplierIcon = (category: string, size = 18) => {
    const categories = getPredefinedCategories(language, size);
    if (!category) return <Briefcase size={size} />;
    const matched = categories.find(c => c.code.toLowerCase() === category.toLowerCase());
    return matched ? matched.icon : <Briefcase size={size} />;
  };

  const selectedSupplier = userSuppliers.find(s => s.name.trim().toLowerCase() === expenseName.trim().toLowerCase());

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (!expenseName || !amount || !date) return;
    
    let matchedSupplier = userSuppliers.find(s => s.name.trim().toLowerCase() === expenseName.trim().toLowerCase());
    
    if (!matchedSupplier && setSuppliers) {
      const norm = expenseName.trim().toLowerCase();
      const newSupplier = createNewSupplierFromCsv(expenseName, propertyId, language);
      setSuppliers(prev => {
        if (prev.some(s => s.name.trim().toLowerCase() === norm || s.id === newSupplier.id)) {
          return prev;
        }
        return getUniqueSuppliers([...prev, newSupplier]);
      });
      matchedSupplier = newSupplier;
    }
    
    const billData: Bill = {
      id: initialBill?.id || Math.random().toString(36).substr(2, 9),
      propertyId,
      name: expenseName,
      amount: parseFloat(amount),
      date: date.toISOString(),
      status: isPaid ? 'Paid' : 'Pending',
      category: matchedSupplier ? matchedSupplier.category : undefined,
      notes: note,
      reminderDate: reminderDate?.toISOString(),
      attachments: attachments,
      recurringInterval,
      recurringAmount: recurringInterval !== 'one-time' && recurringAmount ? parseFloat(recurringAmount) : undefined,
      createdAt: initialBill?.createdAt || new Date().toISOString()
    };
    
    onSave(billData);
    onNavigate('detail', 'push_back');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawUrl = event.target?.result as string;
      const isImg = file.type.startsWith('image/');
      const fileUrl = isImg ? await compressImage(rawUrl) : rawUrl;
      const sizeStr = formatByteSize(file.size);
      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
      const fileType = isPdf ? 'pdf' : (isImg ? 'image' : 'text');
      const fileId = Math.random().toString(36).substr(2, 9);

      // Persist in IndexedDB storage
      await saveFileToStorage(fileId, file.name, fileType, fileUrl, sizeStr);

      setAttachments(prev => [
        ...prev,
        { 
          id: fileId, 
          name: file.name, 
          type: fileType,
          url: fileUrl,
          size: sizeStr
        }
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="h-full bg-[#0a110b] pb-40 no-scrollbar overflow-y-auto relative">
      <ConfettiCanvas active={showConfetti} onClose={() => setShowConfetti(false)} />
      <header className="fixed top-0 left-0 right-0 bg-[#0a110b]/80 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b border-[#1a211b]">
        <button 
          onClick={() => onNavigate('detail', 'push_back')}
          className="absolute left-6 text-[#2ecc71] hover:bg-[#1a211b] p-2 rounded-full transition-colors active:scale-95"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
            <ReceiptText size={20} />
          </div>
          <h1 className="text-xl font-bold text-[#2ecc71]">{initialBill ? t.property.editExpense : t.property.addExpense}</h1>
        </div>
      </header>

      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".txt,.pdf,.jpg,.jpeg,.png"
      />

      {/* Mobile/Tablet Layout (lg:hidden) */}
      <main className="px-6 pt-24 space-y-6 lg:hidden">
        {property && (
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-4 flex items-center gap-3 shadow-md mx-auto">
            {property.image ? (
              <img 
                src={property.image} 
                alt={property.name} 
                className="w-10 h-10 rounded-xl object-cover border border-[#2ecc71]/20 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-xl flex items-center justify-center text-[#2ecc71] shrink-0 font-bold">
                {property.type === 'apartment' ? <Building2 size={20} /> : <HomeIcon size={20} />}
              </div>
            )}
            <div className="text-left min-w-0 flex-1">
              <h4 className="text-sm font-bold text-white truncate">{property.name}</h4>
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-wider mt-0.5">
                {language === 'he' ? 'פיננסים והוצאות' : 'Financials & Expenses'}
              </p>
            </div>
          </div>
        )}
        {/* Expense Type */}
        <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{t.property.expenseType}</span>
              <button 
                type="button"
                onClick={() => setShowTooltip(!showTooltip)}
                className="text-[#869486] hover:text-[#2ecc71] transition-colors p-1"
                title={language === 'he' ? 'מידע נוסף וספקים' : 'More info & Suppliers'}
              >
                <Info size={15} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-[#869486] text-xs font-semibold leading-relaxed">
              {language === 'he' ? 'סוגי ההוצאות מסונכרנים עם רשימת ספקים ושירותים מותאמת אישית.' : 'Expense types are synchronized with your custom suppliers & services list.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('suppliers-services', 'push')}
              className="text-xs text-[#2ecc71] hover:underline font-bold text-left flex items-center gap-1 mt-1 cursor-pointer"
            >
              <span>{language === 'he' ? 'הוסף / נהל ספקים ושירותים ←' : 'Add / Manage Suppliers & Services →'}</span>
            </button>
          </div>

          {/* Interactive Tooltip as requested */}
          {showTooltip && (
            <div className="bg-[#1a211b] border border-[#3d4a3e]/30 p-4 rounded-xl space-y-2 text-xs text-[#dce5da] relative text-left">
              <button 
                type="button"
                onClick={() => setShowTooltip(false)}
                className="absolute top-2 right-2 text-[#869486] hover:text-white"
              >
                <X size={14} />
              </button>
              <p className="font-bold text-[#2ecc71]">
                {language === 'he' ? 'סנכרון ספקים ושירותים' : 'Suppliers & Services Sync'}
              </p>
              <p className="text-[#869486] leading-relaxed">
                {language === 'he' 
                  ? 'תוכל להגדיר חברות או ספקים ספציפיים כאן. הגדר אותם תחת ספקים ושירותים וכך הם יופיעו אוטומטית כסוגי הוצאות לבחירה.'
                  : 'You can define custom companies or specific suppliers. Add them under Suppliers & Services and they will automatically appear here as selectable options.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('suppliers-services', 'push')}
                className="mt-1 bg-[#2ecc71]/10 hover:bg-[#2ecc71]/20 text-[#2ecc71] px-3 py-1.5 rounded-lg font-bold transition-all text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'he' ? 'להגדרת ספקים חדשים' : 'Go to define new items'}</span>
              </button>
            </div>
          )}

          <div className="relative" ref={mobileDropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-[#121a14] border border-[#1a211b] rounded-xl p-4 text-[#dce5da] text-sm font-bold flex items-center justify-between hover:border-[#2ecc71]/40 transition-all focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {selectedSupplier ? (
                  <>
                    <span className="text-[#2ecc71] flex items-center justify-center">
                      {getSupplierIcon(selectedSupplier.category, 18)}
                    </span>
                    <span className="text-white font-bold">{selectedSupplier.name}</span>
                  </>
                ) : expenseName ? (
                  <>
                    <span className="text-amber-500 flex items-center justify-center animate-pulse">
                      <AlertCircle size={18} />
                    </span>
                    <span className="text-amber-400 font-bold">{expenseName} ({language === 'he' ? 'חדש' : 'New/Unlisted'})</span>
                  </>
                ) : (
                  <span className="text-[#869486]">
                    {language === 'he' ? 'בחר ספק / שירות' : 'Select supplier / service'}
                  </span>
                )}
              </div>
              <ChevronDown size={18} className={`text-[#869486] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-[#111812] border border-[#1e2721] rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-60 animate-in fade-in duration-100">
                <div className="p-2 border-b border-[#131d16] bg-[#0d140e]" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={supplierSearchQuery}
                    onChange={(e) => setSupplierSearchQuery(e.target.value)}
                    placeholder={language === 'he' ? 'חפש ספק או שירות...' : 'Search supplier or service...'}
                    className="w-full bg-[#1a211b] border border-[#3d4a3e]/40 rounded-lg py-1.5 px-3 text-xs text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50"
                  />
                </div>
                <div className="overflow-y-auto divide-y divide-[#1e2721]/50 flex-1">
                  {userSuppliers.filter(sup => sup.name.toLowerCase().includes(supplierSearchQuery.toLowerCase())).length === 0 ? (
                    <div className="p-4 text-xs text-[#869486] text-center">
                      {supplierSearchQuery ? (
                        <div className="flex flex-col gap-2">
                          <span>{language === 'he' ? 'לא נמצאו תוצאות' : 'No matches found'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setExpenseName(supplierSearchQuery);
                              setIsDropdownOpen(false);
                            }}
                            className="text-[#2ecc71] hover:underline font-bold text-xs"
                          >
                            {language === 'he' ? `השתמש ב-"${supplierSearchQuery}" כספק חדש` : `Use "${supplierSearchQuery}" as unlisted supplier`}
                          </button>
                        </div>
                      ) : (
                        language === 'he' ? 'אין ספקים מוגדרים. אנא הגדר תחילה ספקים.' : 'No suppliers defined. Please add suppliers first.'
                      )}
                    </div>
                  ) : (
                    userSuppliers
                      .filter(sup => sup.name.toLowerCase().includes(supplierSearchQuery.toLowerCase()))
                      .map((sup, sIdx) => {
                        const isSelected = expenseName === sup.name;
                        return (
                          <button
                            key={`mob-usrsup-${sup.id || sIdx}-${sIdx}`}
                            type="button"
                            onClick={() => {
                              setExpenseName(sup.name);
                              setIsDropdownOpen(false);
                            }}
                            className={`w-full text-left flex items-center justify-between p-4 hover:bg-[#2ecc71]/10 transition-colors text-sm font-bold ${
                              isSelected ? 'bg-[#2ecc71]/5 text-[#2ecc71]' : 'text-[#dce5da]'
                            }`}
                            style={{ direction: language === 'he' ? 'rtl' : 'ltr' }}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-[#2ecc71] flex items-center justify-center">
                                {getSupplierIcon(sup.category, 18)}
                              </span>
                              <span className="font-bold">{sup.name}</span>
                            </div>
                            {isSelected && (
                              <span className="text-[#2ecc71] font-bold">✓</span>
                            )}
                          </button>
                        );
                      })
                  )}
                </div>
              </div>
            )}
          </div>

          {expenseName && !selectedSupplier && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2 text-left animate-in fade-in duration-300">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 font-sans">
                <AlertCircle size={15} className="shrink-0" />
                {language === 'he' ? 'ספק ושירות לא רשום' : 'Unlisted Supplier Warning'}
              </span>
              <p className="text-xs text-[#869486] leading-relaxed font-semibold">
                {language === 'he' 
                  ? `הספק "${expenseName}" שנמסר אינו מוגדר ברשימת הספקים שלך. המערכת תרשום אותו אוטומטית כספק חדש בעת שמירה, או שתוכל לרשום אותו כעת.`
                  : `The supplier "${expenseName}" is not in your custom Suppliers list. It will be registered automatically upon save, or you can register it right now.`}
              </p>
              {setSuppliers && (
                <button
                  type="button"
                  onClick={() => {
                    const norm = expenseName.trim().toLowerCase();
                    setSuppliers(prev => {
                      if (prev.some(s => s.name.trim().toLowerCase() === norm)) return prev;
                      const newSupplier = createNewSupplierFromCsv(expenseName, propertyId, language);
                      return getUniqueSuppliers([...prev, newSupplier]);
                    });
                    showToast(language === 'he' ? `הספק "${expenseName}" נוצר בהצלחה!` : `Supplier "${expenseName}" successfully registered!`);
                  }}
                  className="bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-300 text-[11px] font-black tracking-wide shrink-0 px-3.5 py-2 rounded-lg cursor-pointer transition-all active:scale-95 duration-100 flex items-center gap-1.5"
                >
                  <span>{language === 'he' ? `רשום את "${expenseName}" כספק פעיל` : `Add "${expenseName}" to my Suppliers`}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Amount */}
        <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{t.property.expenseAmount}</span>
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
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#869486]">
              <span className="text-lg font-bold">{currencySymbol}</span>
            </div>
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 pl-10 text-xl font-bold text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
            />
          </div>
        </div>

        {/* Expense Date */}
        <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 space-y-4">
          <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{t.property.expenseDate}</span>
          <button 
            type="button"
            onClick={() => setIsDatePickerOpen(true)}
            className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all hover:border-[#2ecc71]/30"
          >
            <span className={`text-sm font-semibold ${date ? 'text-white' : 'text-[#3d4a3e]'}`}>
              {date ? formatToDDMMYYYY(date) : 'dd/mm/yyyy'}
            </span>
            <Calendar size={20} className="text-[#2ecc71]" />
          </button>
        </div>

        {/* Note */}
        <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 space-y-4">
          <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'הערות ותיאור' : 'Note'}</span>
          <textarea 
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={language === 'he' ? 'הוסף פרטים נוספים על ההוצאה, ספק או אחריות...' : 'Add additional details...'}
            className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 min-h-[120px] text-[#dce5da] text-sm font-semibold placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors resize-none"
          />
        </div>

        {/* File Attachment */}
        <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'קבצים מצורפים' : 'File Attachment'}</span>
            {attachments.length > 0 && <span className="text-[#869486] text-[10px] font-bold">{attachments.length} {language === 'he' ? 'קבצים' : 'Files'}</span>}
          </div>
          
          {attachments.length === 0 ? (
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-[2/1] border-2 border-dashed border-[#1a211b] rounded-xl flex flex-col items-center justify-center gap-3 bg-[#1a211b]/30 group hover:border-[#2ecc71]/30 transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] transition-colors group-hover:text-[#2ecc71]">
                <Upload size={24} />
              </div>
              <div className="text-center">
                <span className="block text-xs font-bold text-[#dce5da]">{language === 'he' ? 'לחץ להעלאה' : 'Tap to upload'}</span>
                <span className="block text-[10px] text-[#869486] mt-1 font-semibold">{language === 'he' ? 'תמיכה בקובצי PDF, תמונות וטקסט' : 'Support PDF, Images, and Text files'}</span>
              </div>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[1.2/1] border border-dashed border-[#3d4a3e]/50 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-[#1a211b] transition-all group"
              >
                <Plus size={20} className="text-[#869486] group-hover:text-[#2ecc71]" />
                <span className="text-[10px] font-bold text-[#869486]">{language === 'he' ? 'הוסף עוד' : 'Add More'}</span>
              </button>
              {attachments.map((att, attIdx) => (
                <div key={`att-sec1-${att.id || attIdx}-${attIdx}`} className="relative group">
                  <div 
                    onClick={() => setViewerFile(att)}
                    className="bg-[#1a211b] border border-[#3d4a3e]/20 rounded-xl p-3 flex flex-col items-center gap-2 aspect-[1.2/1] justify-center overflow-hidden cursor-pointer active:scale-95 transition-all"
                  >
                    {att.type === 'pdf' ? (
                      <div className="w-10 h-10 bg-[#ff4757]/10 rounded-lg flex items-center justify-center text-[#ff4757]">
                        <FileText size={20} />
                      </div>
                    ) : att.type === 'image' ? (
                      <div className="w-full h-full relative">
                        {att.url ? (
                          <img src={att.url} alt="" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <div className="w-full h-full bg-[#3498db]/10 rounded-lg flex items-center justify-center text-[#3498db]">
                            <ImageIcon size={24} />
                          </div>
                        )}
                      </div>
                    ) : (
                       <div className="w-10 h-10 bg-[#3498db]/10 rounded-lg flex items-center justify-center text-[#3498db]">
                        <FileText size={20} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-[#0e150f]/95 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center font-semibold z-10">
                      <p className="text-[10px] font-bold text-white truncate w-full mb-3">{att.name}</p>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* Preview */}
                        <button
                          type="button"
                          onClick={() => setViewerFile(att)}
                          title={language === 'he' ? 'תצוגה מקדימה' : 'Preview'}
                          className="w-8 h-8 bg-[#1a211b] rounded-lg flex items-center justify-center text-[#869486] hover:text-[#2ecc71] active:scale-90 transition-all pointer-events-auto cursor-pointer"
                        >
                          <Eye size={14} />
                        </button>
                        {/* Share */}
                        <button
                          type="button"
                          onClick={() => handleShareFile(att)}
                          title={language === 'he' ? 'שתף' : 'Share'}
                          className="w-8 h-8 bg-[#1a211b] rounded-lg flex items-center justify-center text-[#869486] hover:text-[#2ecc71] active:scale-90 transition-all pointer-events-auto cursor-pointer"
                        >
                          <Share2 size={14} />
                        </button>
                        {/* Save */}
                        <button
                          type="button"
                          onClick={() => handleSaveFile(att)}
                          title={language === 'he' ? 'שמור' : 'Save'}
                          className="w-8 h-8 bg-[#1a211b] rounded-lg flex items-center justify-center text-[#869486] hover:text-[#2ecc71] active:scale-90 transition-all pointer-events-auto cursor-pointer"
                        >
                          <Download size={14} />
                        </button>
                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => setFileToDelete(att.id)}
                          title={language === 'he' ? 'מחק' : 'Delete'}
                          className="w-8 h-8 bg-[#ff4757]/10 rounded-lg flex items-center justify-center text-[#869486] hover:text-[#ff4757] active:scale-90 transition-all pointer-events-auto cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFileToDelete(att.id);
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[#0e150f] border border-[#3d4a3e]/30 rounded-full flex items-center justify-center text-[#869486] hover:text-[#ff4757] z-10 shadow-lg"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toggles */}
        <div className="space-y-4">
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-white">
              <Banknote size={22} className="text-[#2ecc71]" />
              <span className="text-lg font-bold">{language === 'he' ? 'סמן כשולם' : 'Mark as Paid'}</span>
            </div>
            <button 
              type="button"
              onClick={() => {
                const nextPaid = !isPaid;
                setIsPaid(nextPaid);
                if (nextPaid) {
                  setShowConfetti(true);
                }
              }}
              className={`w-14 h-8 rounded-full transition-all relative ${isPaid ? 'bg-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/30'}`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all shadow-md ${isPaid ? (language === 'he' ? 'left-1' : 'right-1') : (language === 'he' ? 'right-1' : 'left-1')}`} />
            </button>
          </div>

          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-white">
              <Bell size={22} className="text-[#2ecc71]" />
              <span className="text-lg font-bold">{language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}</span>
            </div>
            <button 
              type="button"
              onClick={() => setIsReminderPickerOpen(true)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${reminderDate ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/30' : 'bg-[#1a211b] text-[#869486] border border-[#3d4a3e]/30'}`}
            >
              {reminderDate ? new Date(reminderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הגדר' : 'Set')}
            </button>
          </div>
        </div>

        {initialBill && !isDuplicating && (
          <button 
            type="button"
            onClick={() => {
              if (setIsDuplicatingBill) {
                setIsDuplicatingBill(true);
                setExpenseName(initialBill.name + " - Copy");
                showToast(language === 'he' ? 'משכפל הוצאה - השם עודכן!' : 'Duplicating expense - name updated!');
              }
            }}
            className="w-full py-4 bg-[#121a14] border border-[#2ecc71]/40 text-[#2ecc71] text-sm font-bold rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-[#2ecc71]/10 cursor-pointer"
          >
            <Copy size={16} />
            <span>{language === 'he' ? 'שכפל הוצאה זו' : 'Duplicate this expense'}</span>
          </button>
        )}

        <button 
          onClick={handleSave}
          className="w-full py-5 bg-[#2ecc71] text-[#005027] text-lg font-black rounded-2xl shadow-xl shadow-[#2ecc71]/10 active:scale-95 transition-all"
        >
          {initialBill && !isDuplicating ? t.common.save : t.property.addExpense}
        </button>
      </main>

      {/* Desktop Layout (hidden lg:grid) */}
      <main className="hidden lg:grid grid-cols-12 gap-8 px-10 py-8 pt-24 max-w-6xl mx-auto items-stretch text-left">
        {/* Header Title with Status update on the right */}
        <div className="col-span-12 flex justify-between items-center mb-4">
          <div className="flex items-center gap-4 text-left">
            {property && (
              property.image ? (
                <img 
                  src={property.image} 
                  alt={property.name} 
                  className="w-14 h-14 rounded-2xl object-cover border border-[#2ecc71]/20 shadow-lg shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-14 h-14 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-2xl flex items-center justify-center text-[#2ecc71] shrink-0">
                  {property.type === 'apartment' ? <Building2 size={28} /> : <HomeIcon size={28} />}
                </div>
              )
            )}
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white tracking-tight">
                  {initialBill ? t.property.editExpense : t.property.addExpense}
                </h2>
                {property && (
                  <span className="px-2.5 py-1 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-full text-[10px] font-black tracking-wider text-[#2ecc71] uppercase font-sans">
                    {property.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#869486] font-semibold mt-1.5 flex items-center gap-1.5">
                <span>{language === 'he' ? 'רשום עסקאות פיננסיות לפיתוח ותחזוקת הנכס.' : 'Record financial transactions for property development and maintenance.'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Set Reminder Desktop capsule */}
            <div id="desktop-reminder-toggle" className="bg-[#121a14]/90 border border-[#2ece72]/30 rounded-2xl py-2 px-5 flex items-center gap-4 shadow-xl z-20">
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-[#dce5da]">{language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}</span>
                <span className="text-[9px] font-black text-[#869486] tracking-widest uppercase mt-0.5">{language === 'he' ? 'התראות' : 'NOTIFICATIONS'}</span>
              </div>
              <button 
                type="button"
                onClick={() => setIsReminderPickerOpen(true)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${reminderDate ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/30' : 'bg-[#1a211b] text-[#869486] border border-[#3d4a3e]/30'}`}
              >
                {reminderDate ? new Date(reminderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הגדר' : 'Set')}
              </button>
            </div>

            <div id="desktop-paid-toggle" className="bg-[#121a14]/90 border border-[#2ece72]/30 rounded-2xl py-2 px-5 flex items-center gap-4 shadow-xl z-20">
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-[#dce5da]">{language === 'he' ? 'סמן כמשולם' : 'Mark as Paid'}</span>
                <span className="text-[9px] font-black text-[#869486] tracking-widest uppercase mt-0.5">{language === 'he' ? 'עדכון סטטוס' : 'STATUS UPDATE'}</span>
              </div>
              <button 
                type="button"
                onClick={() => {
                  const nextPaid = !isPaid;
                  setIsPaid(nextPaid);
                  if (nextPaid) {
                    setShowConfetti(true);
                  }
                }}
                className={`w-12 h-7 rounded-full transition-all relative flex items-center p-0.5 shadow-inner ${isPaid ? 'bg-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/30'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-all shadow-md ${isPaid ? (language === 'he' ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Left Side Content - col-span-7 */}
        <div className="col-span-7 space-y-6 flex flex-col justify-between">
          {/* Card 1: Expense Information */}
          <div id="desktop-expense-info-card" className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 space-y-6 flex-1 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <ReceiptText size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">{language === 'he' ? 'פרטי ההוצאה' : 'EXPENSE INFORMATION'}</span>
            </div>

            <div className="space-y-4 relative">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">{language === 'he' ? 'סוג ההוצאה' : 'EXPENSE TYPE'}</label>
                
                <div className="relative" ref={desktopDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl p-4 text-[#dce5da] text-sm font-bold flex items-center justify-between hover:border-[#2ecc71]/40 transition-all focus:outline-none cursor-pointer"
                  >
                    <div className="flex items-center gap-3 text-left">
                      {selectedSupplier ? (
                        <>
                          <span className="text-[#2ecc71] flex items-center justify-center flex-shrink-0">
                            {getSupplierIcon(selectedSupplier.category, 18)}
                          </span>
                          <span className="text-white font-bold truncate">{selectedSupplier.name}</span>
                        </>
                      ) : expenseName ? (
                        <>
                          <span className="text-amber-500 flex items-center justify-center flex-shrink-0 animate-pulse">
                            <AlertCircle size={18} />
                          </span>
                          <span className="text-amber-400 font-bold truncate">{expenseName} ({language === 'he' ? 'חדש' : 'New/Unlisted'})</span>
                        </>
                      ) : (
                        <span className="text-[#869486]">
                          {language === 'he' ? 'בחר ספק / שירות' : 'Select supplier / service'}
                        </span>
                      )}
                    </div>
                    <ChevronDown size={18} className={`text-[#869486] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute left-0 right-0 mt-2 bg-[#111812] border border-[#1e2721] rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-60 animate-in fade-in duration-100">
                      <div className="p-2 border-b border-[#131d16] bg-[#0d140e]" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={supplierSearchQuery}
                          onChange={(e) => setSupplierSearchQuery(e.target.value)}
                          placeholder={language === 'he' ? 'חפש ספק או שירות...' : 'Search supplier or service...'}
                          className="w-full bg-[#1a211b] border border-[#3d4a3e]/40 rounded-lg py-1.5 px-3 text-xs text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50"
                        />
                      </div>
                      <div className="overflow-y-auto divide-y divide-[#1e2721]/50 flex-1">
                        {userSuppliers.filter(sup => sup.name.toLowerCase().includes(supplierSearchQuery.toLowerCase())).length === 0 ? (
                          <div className="p-4 text-xs text-[#869486] text-center font-semibold">
                            {supplierSearchQuery ? (
                              <div className="flex flex-col gap-2">
                                <span>{language === 'he' ? 'לא נמצאו תוצאות' : 'No matches found'}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpenseName(supplierSearchQuery);
                                    setIsDropdownOpen(false);
                                  }}
                                  className="text-[#2ecc71] hover:underline font-bold text-xs"
                                >
                                  {language === 'he' ? `השתמש ב-"${supplierSearchQuery}" כספק חדש` : `Use "${supplierSearchQuery}" as unlisted supplier`}
                                </button>
                              </div>
                            ) : (
                              language === 'he' ? 'אין ספקים מוגדרים. אנא הגדר תחילה ספקים.' : 'No suppliers defined. Please add suppliers first.'
                            )}
                          </div>
                        ) : (
                          userSuppliers
                            .filter(sup => sup.name.toLowerCase().includes(supplierSearchQuery.toLowerCase()))
                            .map((sup, sIdx) => {
                              const isSelected = expenseName === sup.name;
                              return (
                                <button
                                  key={`dt-usrsup-${sup.id || sIdx}-${sIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setExpenseName(sup.name);
                                    setIsDropdownOpen(false);
                                  }}
                                  className={`w-full text-left flex items-center justify-between p-4 hover:bg-[#2ecc71]/10 transition-colors text-sm font-bold ${
                                    isSelected ? 'bg-[#2ecc71]/5 text-[#2ecc71]' : 'text-[#dce5da]'
                                  }`}
                                  style={{ direction: language === 'he' ? 'rtl' : 'ltr' }}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-[#2ecc71] flex items-center justify-center flex-shrink-0 font-sans">
                                      {getSupplierIcon(sup.category, 18)}
                                    </span>
                                    <span className="font-bold truncate">{sup.name}</span>
                                  </div>
                                  {isSelected && (
                                    <span className="text-[#2ecc71] font-bold flex-shrink-0">✓</span>
                                  )}
                                </button>
                              );
                            })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {expenseName && !selectedSupplier && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2 text-left animate-in fade-in duration-300">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 font-sans">
                      <AlertCircle size={15} className="shrink-0" />
                      {language === 'he' ? 'ספק ושירות לא רשום' : 'Unlisted Supplier Warning'}
                    </span>
                    <p className="text-xs text-[#869486] leading-relaxed font-semibold">
                      {language === 'he' 
                        ? `הספק "${expenseName}" שנמסר אינו מוגדר ברשימת הספקים שלך. המערכת תרשום אותו אוטומטית כספק חדש בעת שמירה, או שתוכל לרשום אותו כעת.`
                        : `The supplier "${expenseName}" is not in your custom Suppliers list. It will be registered automatically upon save, or you can register it right now.`}
                    </p>
                    {setSuppliers && (
                      <button
                        type="button"
                        onClick={() => {
                          const norm = expenseName.trim().toLowerCase();
                          setSuppliers(prev => {
                            if (prev.some(s => s.name.trim().toLowerCase() === norm)) return prev;
                            const newSupplier = createNewSupplierFromCsv(expenseName, propertyId, language);
                            return getUniqueSuppliers([...prev, newSupplier]);
                          });
                          showToast(language === 'he' ? `הספק "${expenseName}" נוצר בהצלחה!` : `Supplier "${expenseName}" successfully registered!`);
                        }}
                        className="bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-300 text-[11px] font-black tracking-wide shrink-0 px-3.5 py-2 rounded-lg cursor-pointer transition-all active:scale-95 duration-100 flex items-center gap-1.5"
                      >
                        <span>{language === 'he' ? `רשום את "${expenseName}" כספק פעיל` : `Add "${expenseName}" to my Suppliers`}</span>
                      </button>
                    )}
                  </div>
                )}
                <span className="text-[#869486] text-[10px] font-semibold leading-relaxed block pt-1">
                  {language === 'he' ? 'סוגי ההוצאות מסונכרנים עם רשימת ספקים ושירותים מותאמת אישית.' : 'Expense types are synchronized with your custom suppliers list.'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('suppliers-services', 'push')}
                  className="text-xs text-[#2ecc71] hover:underline font-bold text-left flex items-center gap-1 mt-1 cursor-pointer"
                >
                  <span>{language === 'he' ? 'הוסף / נהל ספקים ושירותים ←' : 'Add / Manage Suppliers & Services →'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-2">
              <div className="space-y-2 text-left">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">{language === 'he' ? 'סכום' : 'AMOUNT'}</label>
                  {onOpenCurrencyConverter && (
                    <button
                      type="button"
                      onClick={onOpenCurrencyConverter}
                      className="text-[10px] font-bold text-[#2ecc71] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Coins size={11} />
                      <span>{language === 'he' ? 'מחשבון המרת מטבע' : 'Currency Converter'}</span>
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#869486]">
                    <span className="text-sm font-bold">{currencySymbol}</span>
                  </div>
                  <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl py-3.5 pl-10 pr-4 text-sm font-bold text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">{language === 'he' ? 'תאריך' : 'DATE'}</label>
                <button 
                  type="button"
                  onClick={() => setIsDatePickerOpen(true)}
                  className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl py-3.5 px-4 flex items-center justify-between group hover:border-[#2ecc71]/30 transition-all text-sm font-semibold cursor-pointer"
                >
                  <span className={`${date ? 'text-white' : 'text-[#3d4a3e]'}`}>
                    {date ? formatToDDMMYYYY(date) : 'dd/mm/yyyy'}
                  </span>
                  <Calendar size={18} className="text-[#2ecc71]" />
                </button>
              </div>
            </div>

            {/* Recurring Options */}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#1a211b]/50">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
                  {language === 'he' ? 'מחזוריות הוצאה' : 'RECURRING INTERVAL'}
                </label>
                <CustomDropdown
                  value={recurringInterval}
                  onChange={(val) => {
                    setRecurringInterval(val as any);
                    if (val !== 'one-time' && !recurringAmount) {
                      setRecurringAmount(amount);
                    }
                  }}
                  options={[
                    { value: 'one-time', label: language === 'he' ? 'חד פעמי (ברירת מחדל)' : 'One Time (Default)' },
                    { value: 'weekly', label: language === 'he' ? 'שבועי' : 'Weekly' },
                    { value: 'monthly', label: language === 'he' ? 'חודשי' : 'Monthly' },
                    { value: '3-months', label: language === 'he' ? '3 חודשים' : '3-Months' },
                    { value: '6-months', label: language === 'he' ? '6 חודשים' : '6-Months' },
                    { value: 'yearly', label: language === 'he' ? 'שנתי' : 'Yearly' }
                  ]}
                  placeholder={language === 'he' ? 'בחר תדירות' : 'Select Frequency'}
                  inputBg="bg-[#0a110b] border-[#1a211b]"
                  buttonClass="py-3.5 px-4 text-sm font-bold text-white focus:border-[#2ecc71]/50 cursor-pointer"
                />
              </div>

              {recurringInterval !== 'one-time' && (
                <div className="space-y-2 text-left animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
                      {language === 'he' ? 'סכום הוצאה מחזורית' : 'RECURRING AMOUNT'}
                    </label>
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
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#869486]">
                      <span className="text-sm font-bold">{currencySymbol}</span>
                    </div>
                    <input 
                      type="number"
                      value={recurringAmount}
                      onChange={(e) => setRecurringAmount(e.target.value)}
                      placeholder={amount || "0.00"}
                      className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl py-3.5 pl-10 pr-4 text-sm font-bold text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
                    />
                  </div>
                </div>
              )}
            </div>

            {recurringInterval !== 'one-time' && date && (
              <div className="p-4 bg-[#2ecc71]/5 border border-[#2ecc71]/20 rounded-xl mt-2 animate-in fade-in duration-200 text-left">
                <span className="text-xs font-bold text-[#2ecc71] flex items-center gap-1.5 font-sans">
                  <Calendar size={15} />
                  {language === 'he' ? 'תאריך תשלום הבא' : 'Next Recurrence Date'}
                </span>
                <p className="text-xs text-[#869486] mt-1.5 font-semibold leading-relaxed">
                  {language === 'he' 
                    ? `התשלום הבא יחויב במועד: `
                    : `The next payment occurs on: `}
                  <span className="text-white font-black">{formatToDDMMYYYY(getNextPaymentDate(date.toISOString(), recurringInterval) || new Date())}</span>
                </p>
              </div>
            )}
          </div>

        {/* Card 2: Notes & Description */}
        <div id="desktop-notes-card" className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 space-y-4 shadow-2xl flex-1 text-left">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <FileText size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">{language === 'he' ? 'הערות ותיאור' : 'NOTES & DESCRIPTION'}</span>
            </div>

            <textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={language === 'he' ? 'הוסף פרטים נוספים על העסקה, פרטי ספק או מידע על אחריות...' : 'Add additional details about the transaction, vendor specifics, or warranty information...'}
              className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl p-4 min-h-[140px] text-[#dce5da] text-sm font-semibold placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Right Side Content - col-span-5 */}
        <div className="col-span-5 space-y-6 flex flex-col justify-between">
          {/* Card 3: File Attachment */}
          <div id="desktop-file-attachment-card" className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 shadow-2xl flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4 mb-6 text-left">
                <span className="text-[#f1c40f] flex items-center justify-center">
                  <Upload size={18} className="stroke-[2.5]" />
                </span>
                <span className="text-xs font-black text-amber-500 tracking-widest uppercase">{language === 'he' ? 'קבצים מצורפים' : 'FILE ATTACHMENT'}</span>
              </div>

              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[16/10] border-2 border-dashed border-[#1a211b] rounded-2xl flex flex-col items-center justify-center gap-3 bg-[#1a211b]/30 group hover:border-[#2ecc71]/30 transition-all cursor-pointer"
              >
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500 transition-colors">
                  <Upload size={22} className="stroke-[2.5]" />
                </div>
                <div className="text-center px-4">
                  <span className="block text-sm font-bold text-white">{language === 'he' ? 'לחץ להעלאה' : 'Tap to upload'}</span>
                  <span className="block text-[10px] text-[#869486] mt-1.5 font-semibold leading-normal">
                    {language === 'he' ? 'תומך ב-PDF, תמונות וקבצי טקסט (מקסימום 10MB)' : 'Support PDF, Images, and Text files (Max 10MB)'}
                  </span>
                </div>
              </button>
            </div>

            {/* List of attachments inside the Card */}
            {attachments.length > 0 && (
              <div className="space-y-3 mt-6">
                {attachments.map((att, attIdx) => {
                  const isImage = att.type === 'image';
                  const isPdf = att.type === 'pdf';
                  return (
                    <div key={`att-list-${att.id || attIdx}-${attIdx}`} className="bg-[#0a110b] border border-[#1a211b] rounded-xl p-3.5 flex items-center justify-between shadow-xl hover:border-[#2ecc71]/20 transition-all group/item-row">
                      <div 
                        onClick={() => setViewerFile(att)}
                        className="flex items-center gap-3 text-left min-w-0 cursor-pointer group/item select-none"
                      >
                        {isImage && att.url ? (
                          <div className="w-10 h-10 border border-[#1a211b] rounded-lg overflow-hidden flex-shrink-0">
                            <img src={att.url} alt="" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isPdf ? 'bg-rose-500/10 text-rose-500' : isImage ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {isPdf ? <FileText size={18} className="stroke-[2.5]" /> : isImage ? <ImageIcon size={18} /> : <FileIcon size={18} />}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-white group-hover/item:text-[#2ecc71] transition-colors truncate max-w-[150px]">{att.name}</h5>
                          <p className="text-[9px] text-[#869486] font-semibold mt-0.5">{att.size ? `${att.size} • ` : ''}{language === 'he' ? 'הועלה' : 'Uploaded'}</p>
                        </div>
                      </div>
                      
                      {/* Action buttons list */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {/* Preview */}
                        <button
                          type="button"
                          onClick={() => setViewerFile(att)}
                          title={language === 'he' ? 'תצוגה מקדימה' : 'Preview'}
                          className="p-2 hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye size={16} />
                        </button>
                        
                        {/* Share */}
                        <button
                          type="button"
                          onClick={() => handleShareFile(att)}
                          title={language === 'he' ? 'שתף' : 'Share'}
                          className="p-2 hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] rounded-lg transition-colors cursor-pointer"
                        >
                          <Share2 size={16} />
                        </button>
                        
                        {/* Save */}
                        <button
                          type="button"
                          onClick={() => handleSaveFile(att)}
                          title={language === 'he' ? 'שמור' : 'Save'}
                          className="p-2 hover:bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] rounded-lg transition-colors cursor-pointer"
                        >
                          <Download size={16} />
                        </button>
                        
                        {/* Delete */}
                        <button 
                          type="button"
                          onClick={() => setFileToDelete(att.id)}
                          title={language === 'he' ? 'מחק' : 'Delete'}
                          className="p-2 hover:bg-rose-500/10 text-[#869486] hover:text-[#ff4757] rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action button inside right column at the bottom */}
          <div className="pt-2 space-y-3">
            {initialBill && !isDuplicating && (
              <button 
                type="button"
                onClick={() => {
                  if (setIsDuplicatingBill) {
                    setIsDuplicatingBill(true);
                    setExpenseName(initialBill.name + " - Copy");
                    showToast(language === 'he' ? 'משכפל הוצאה - השם עודכן!' : 'Duplicating expense - name updated!');
                  }
                }}
                className="w-full bg-[#121a14] border border-[#2ecc71]/40 text-[#2ecc71] hover:bg-[#2ecc71]/10 font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all text-sm uppercase tracking-wider cursor-pointer font-bold select-none"
              >
                <Copy size={16} />
                <span>{language === 'he' ? 'שכפל הוצאה זו' : 'Duplicate this expense'}</span>
              </button>
            )}
            <button 
              type="button"
              onClick={handleSave}
              className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-black py-4.5 px-6 rounded-2xl shadow-[0_8px_30px_rgba(46,204,113,0.35)] flex items-center justify-center gap-2 active:scale-[0.98] transition-all text-sm uppercase tracking-wider cursor-pointer font-bold select-none"
            >
              <CheckCircle2 size={18} strokeWidth={2.5} />
              <span>{initialBill && !isDuplicating ? t.common.save : t.property.addExpense}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Date Picker Overlay */}
      <UnifiedDatePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        selectedDate={date}
        onChange={(newDate) => setDate(newDate)}
        language={language}
        title={language === 'he' ? 'בחר תאריך' : 'Select Date'}
      />

      {/* Reminder Picker Overlay */}
      <AnimatePresence>
        {isReminderPickerOpen && (
          <div key="expensescreens-div-l1295" className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsReminderPickerOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121a14] rounded-2xl border border-[#3d4a3e]/30 p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                    <Bell size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}</h3>
                </div>
                <button onClick={() => setIsReminderPickerOpen(false)} className="text-[#869486]"><X size={20}/></button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{language === 'he' ? 'תאריך ושעה' : 'Date & Time'}</label>
                  <input 
                    type="datetime-local"
                    value={reminderDate ? new Date(reminderDate.getTime() - reminderDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setReminderDate(e.target.value ? new Date(e.target.value) : null)}
                    className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-5 text-white font-bold focus:outline-none focus:border-[#2ecc71]/50 transition-colors [color-scheme:dark]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => { const d = new Date(); d.setHours(d.getHours()+1); setReminderDate(d); }} className="bg-[#1a211b] p-4 rounded-xl text-xs font-bold text-[#dce5da] border border-[#3d4a3e]/20">{language === 'he' ? '+שעה אחת' : '+1 Hour'}</button>
                  <button onClick={() => { const d = new Date(); d.setDate(d.getDate()+1); d.setHours(9,0,0,0); setReminderDate(d); }} className="bg-[#1a211b] p-4 rounded-xl text-xs font-bold text-[#dce5da] border border-[#3d4a3e]/20">{language === 'he' ? 'מחר ב-09:00' : 'Tomorrow 9AM'}</button>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-[#1a211b]">
                <button onClick={() => { setReminderDate(null); setIsReminderPickerOpen(false); }} className="flex-1 py-4 bg-[#1a211b] text-[#ff4757] font-bold rounded-xl">{language === 'he' ? 'נקה' : 'Clear'}</button>
                <button onClick={() => setIsReminderPickerOpen(false)} className="flex-1 py-4 bg-[#2ecc71] text-[#005027] font-bold rounded-xl">{language === 'he' ? 'הגדר' : 'Set'}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Document & File Viewer Modal with PDF Canvas */}
      <DocumentPreviewModal
        isOpen={!!viewerFile}
        file={viewerFile}
        onClose={() => setViewerFile(null)}
        language={language}
      />

      {/* Delete Confirmation (Light Mode aligned with Screenshot 5) */}
      <AnimatePresence>
        {fileToDelete && (
          <div key="expensescreens-div-l1395" className="fixed inset-0 z-[300] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFileToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white border border-gray-100 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-4 z-10"
            >
              <div className="w-20 h-20 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mx-auto mb-2">
                <AlertCircle size={40} className="stroke-[2.5]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
                  {language === 'he' ? 'למחוק קובץ?' : 'Delete File?'}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {language === 'he' 
                    ? <>האם אתה בטוח שברצונך למחוק קובץ זה? לא ניתן לבטל פעולה זו.</>
                    : <>Are you sure you want to delete this file? This action cannot be undone.</>}
                </p>
              </div>
              <div className="flex flex-col gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setAttachments(prev => prev.filter(a => a.id !== fileToDelete));
                    setFileToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 text-sm cursor-pointer"
                >
                  {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                </button>
                <button 
                  type="button"
                  onClick={() => setFileToDelete(null)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-4 rounded-2xl transition-all active:scale-95 text-sm cursor-pointer"
                >
                  {language === 'he' ? 'השאר קובץ' : 'Keep File'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <div key="expensescreens-div-l1434" className="fixed bottom-6 right-6 z-[200]">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-[#121a14] border border-[#2ecc71]/40 px-5 py-3 rounded-xl flex items-center gap-3 shadow-2xl"
            >
              <div className="w-6 h-6 bg-[#2ecc71]/10 rounded-full flex items-center justify-center text-[#2ecc71]">
                <CheckCircle2 size={14} />
              </div>
              <span className="text-xs font-bold text-white whitespace-nowrap">{toastMessage}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AddBillScreen({ onNavigate, onSave, propertyId, initialBill, property, isDuplicating, onOpenCurrencyConverter }: { onNavigate: (s: Screen, d: TransitionDirection) => void, onSave: (bill: Bill) => void, propertyId: string, initialBill?: Bill, property?: Property | null, isDuplicating?: boolean, onOpenCurrencyConverter?: () => void }) {
  const { currencySymbol: globalCurrencySymbol, language } = useLanguage();
  const currencySymbol = property ? getPropertyCurrency(property, globalCurrencySymbol) : globalCurrencySymbol;
  const isRTL = language === 'he';
  const [billType, setBillType] = useState(isDuplicating && initialBill ? `${initialBill.name} - Copy` : (initialBill?.name || ''));
  const [amount, setAmount] = useState(initialBill?.amount.toString() || '');
  const [date, setDate] = useState<Date | null>(initialBill?.date ? new Date(initialBill.date) : null);
  const [note, setNote] = useState(initialBill?.notes || '');
  const [recurringInterval, setRecurringInterval] = useState<'one-time' | 'weekly' | 'monthly' | '3-months' | '6-months' | 'yearly'>(
    initialBill?.recurringInterval || 'one-time'
  );
  const [recurringAmount, setRecurringAmount] = useState<string>(
    initialBill?.recurringAmount?.toString() || ''
  );
  const [isPaid, setIsPaid] = useState(isDuplicating ? false : (initialBill?.status === 'Paid'));
  const [showConfetti, setShowConfetti] = useState(false);
  const [reminderDate, setReminderDate] = useState<Date | null>(initialBill?.reminderDate ? new Date(initialBill.reminderDate) : null);
  const [attachments, setAttachments] = useState<{ id: string, name: string, type: string, url?: string }[]>(initialBill?.attachments || []);

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isReminderPickerOpen, setIsReminderPickerOpen] = useState(false);
  const [viewerFile, setViewerFile] = useState<{ name: string, type: string, url?: string } | null>(null);
  const [viewerBlobUrl, setViewerBlobUrl] = useState<string | null>(null);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (viewerFile) {
      resolveFileBlobUrl(viewerFile).then(res => {
        if (active && res.blobUrl) {
          setViewerBlobUrl(res.blobUrl);
        }
      });
    } else {
      setViewerBlobUrl(null);
    }
    return () => { active = false; };
  }, [viewerFile]);

  useEffect(() => {
    if (initialBill?.attachments && initialBill.attachments.length > 0) {
      initialBill.attachments.forEach(async (att) => {
        if (!att.url && att.id) {
          try {
            const { blobUrl } = await resolveFileBlobUrl(att);
            if (blobUrl) {
              setAttachments(prev => prev.map(a => a.id === att.id && !a.url ? { ...a, url: blobUrl } : a));
            }
          } catch {}
        }
      });
    }
  }, [initialBill]);

  const billOptions = [
    { value: 'utility', labelEn: 'Utilities (Electric/Water)', labelHe: 'חשמל, מים וגז', icon: <Zap size={16} /> },
    { value: 'council', labelEn: 'Council Tax', labelHe: 'ארנונה', icon: <Building size={16} /> },
    { value: 'insurance', labelEn: 'Property Insurance', labelHe: 'ביטוח נכס', icon: <ShieldCheck size={16} /> },
    { value: 'internet', labelEn: 'Internet & Broadband', labelHe: 'אינטרנט ותקשורת', icon: <Wifi size={16} /> },
    { value: 'maintenance', labelEn: 'Maintenance Service', labelHe: 'שירותי תחזוקה', icon: <Wrench size={16} /> }
  ];

  const selectedOption = billOptions.find(opt => opt.value === billType);
  const displayLabel = selectedOption 
    ? (isRTL ? selectedOption.labelHe : selectedOption.labelEn) 
    : (billType || (isRTL ? 'בחר סוג חשבון' : 'Select bill type'));
  const displayIcon = selectedOption ? selectedOption.icon : <ReceiptText size={16} />;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (!billType || !amount || !date) return;
    
    const billData: Bill = {
      id: (initialBill && !isDuplicating) ? initialBill.id : Math.random().toString(36).substr(2, 9),
      propertyId,
      name: billType,
      amount: parseFloat(amount),
      date: date.toISOString(),
      status: isPaid ? 'Paid' : 'Pending',
      notes: note,
      reminderDate: reminderDate?.toISOString(),
      attachments: attachments,
      recurringInterval,
      recurringAmount: recurringInterval !== 'one-time' && recurringAmount ? parseFloat(recurringAmount) : undefined,
      createdAt: (initialBill && !isDuplicating && initialBill.createdAt) ? initialBill.createdAt : new Date().toISOString()
    };
    
    onSave(billData);
    onNavigate('detail', 'push_back');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawUrl = event.target?.result as string;
      const isImg = file.type.startsWith('image/');
      const fileUrl = isImg ? await compressImage(rawUrl) : rawUrl;
      const sizeStr = formatByteSize(file.size);
      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
      const fileType = isPdf ? 'pdf' : (isImg ? 'image' : 'text');
      const fileId = Math.random().toString(36).substr(2, 9);

      // Persist in IndexedDB storage
      await saveFileToStorage(fileId, file.name, fileType, fileUrl, sizeStr);

      setAttachments(prev => [
        ...prev,
        { 
          id: fileId, 
          name: file.name, 
          type: fileType,
          url: fileUrl,
          size: sizeStr
        }
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="h-full bg-[#0a110b] pb-40 no-scrollbar overflow-y-auto relative">
      <ConfettiCanvas active={showConfetti} onClose={() => setShowConfetti(false)} />
      <header className="fixed top-0 left-0 right-0 bg-[#0a110b]/80 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b border-[#1a211b]">
        <button 
          onClick={() => onNavigate('detail', 'push_back')}
          className={`absolute ${isRTL ? 'right-6' : 'left-6'} text-[#2ecc71] hover:bg-[#1a211b] p-2 rounded-full transition-colors active:scale-95`}
        >
          {isRTL ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
            <ReceiptText size={20} />
          </div>
          <h1 className="text-xl font-bold text-[#2ecc71]">
            {isDuplicating 
              ? (language === 'he' ? 'שכפול חשבון' : 'Duplicate Bill') 
              : initialBill 
              ? (language === 'he' ? 'עריכת חשבון' : 'Edit Bill') 
              : (language === 'he' ? 'הוספת חשבון' : 'Add Bill')}
          </h1>
        </div>
      </header>

      <main className="px-6 pt-24 space-y-6">
        {/* Bill Type */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'סוג חשבון / שירות' : 'Bill Type'}</span>
            <Info size={14} className="text-[#869486]" />
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-[#121a14] border border-[#1a211b] rounded-xl p-4 text-[#dce5da] text-sm font-bold flex items-center justify-between hover:border-[#2ecc71]/40 transition-all focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="text-[#2ecc71] flex items-center justify-center">
                  {displayIcon}
                </span>
                <span className="text-white font-bold">{displayLabel}</span>
              </div>
              <ChevronDown size={18} className={`text-[#869486] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-[#2ecc71]' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-[#111812] border border-[#1e2721] rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto divide-y divide-[#1e2721]/50 animate-in fade-in duration-100">
                {billOptions.map((opt, optIdx) => {
                  const isSelected = billType === opt.value;
                  return (
                    <button
                      key={`billopt-${opt.value}-${optIdx}`}
                      type="button"
                      onClick={() => {
                        setBillType(opt.value);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full text-left flex items-center justify-between p-4 hover:bg-[#2ecc71]/10 transition-colors text-sm font-bold ${
                        isSelected ? 'bg-[#2ecc71]/5 text-[#2ecc71]' : 'text-[#dce5da]'
                      }`}
                      style={{ direction: isRTL ? 'rtl' : 'ltr' }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[#2ecc71] flex items-center justify-center">
                          {opt.icon}
                        </span>
                        <span className="font-bold">{isRTL ? opt.labelHe : opt.labelEn}</span>
                      </div>
                      {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Amount */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{isRTL ? 'סכום' : 'Amount'}</span>
            {onOpenCurrencyConverter && (
              <button
                type="button"
                onClick={onOpenCurrencyConverter}
                className="text-[10px] font-bold text-[#2ecc71] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Coins size={11} />
                <span>{isRTL ? 'מחשבון המרת מטבע' : 'Currency Converter'}</span>
              </button>
            )}
          </div>
          <div className="relative">
            <div className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#869486]`}>
              <span className="text-lg font-bold">{currencySymbol}</span>
            </div>
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 ${isRTL ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} text-xl font-bold text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors`}
            />
          </div>
        </div>

        {/* Payment Date */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-4">
          <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'תאריך תשלום' : 'Payment Date'}</span>
          <button 
            type="button"
            onClick={() => setIsDatePickerOpen(true)}
            className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all hover:border-[#2ecc71]/30"
          >
            <span className={`text-sm font-semibold ${date ? 'text-white' : 'text-[#3d4a3e]'}`}>
              {date ? formatToDDMMYYYY(date) : 'dd/mm/yyyy'}
            </span>
            <Calendar size={20} className="text-[#2ecc71]" />
          </button>
        </div>

        {/* Recurring Settings */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-4 text-left">
          <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest block">
            {language === 'he' ? 'הגדרות מחזוריות' : 'Recurring Settings'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-[#869486] uppercase tracking-wider block">
                {language === 'he' ? 'תדירות' : 'Frequency'}
              </label>
              <CustomDropdown
                value={recurringInterval}
                onChange={(val) => {
                  setRecurringInterval(val as any);
                  if (val !== 'one-time' && !recurringAmount) {
                    setRecurringAmount(amount);
                  }
                }}
                options={[
                  { value: 'one-time', label: language === 'he' ? 'חד פעמי (ברירת מחדל)' : 'One Time (Default)' },
                  { value: 'weekly', label: language === 'he' ? 'שבועי' : 'Weekly' },
                  { value: 'monthly', label: language === 'he' ? 'חודשי' : 'Monthly' },
                  { value: '3-months', label: language === 'he' ? '3 חודשים' : '3-Months' },
                  { value: '6-months', label: language === 'he' ? '6 חודשים' : '6-Months' },
                  { value: 'yearly', label: language === 'he' ? 'שנתי' : 'Yearly' }
                ]}
                placeholder={language === 'he' ? 'בחר תדירות' : 'Select Frequency'}
                inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
                buttonClass="py-3 px-4 text-sm font-bold text-white focus:border-[#2ecc71]/50 cursor-pointer"
              />
            </div>

            {recurringInterval !== 'one-time' && (
              <div className="space-y-1 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-medium text-[#869486] uppercase tracking-wider block">
                    {language === 'he' ? 'סכום מחזורי' : 'Recurring Amount'}
                  </label>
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
                <div className="relative">
                  <div className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-[#869486] text-xs`}>
                    <span className="font-bold">{currencySymbol}</span>
                  </div>
                  <input 
                    type="number"
                    value={recurringAmount}
                    onChange={(e) => setRecurringAmount(e.target.value)}
                    placeholder={amount || "0.00"}
                    className={`w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-3 ${isRTL ? 'pr-8 pl-3 text-right' : 'pl-8 pr-3 text-left'} text-sm font-bold text-white placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50`}
                  />
                </div>
              </div>
            )}
          </div>

          {recurringInterval !== 'one-time' && date && (
            <div className="p-3.5 bg-[#2ecc71]/5 border border-[#2ecc71]/25 rounded-xl mt-3 animate-in fade-in duration-200 text-left">
              <span className="text-xs font-bold text-[#2ecc71] flex items-center gap-1.5 font-sans">
                <Calendar size={14} />
                {language === 'he' ? 'תשלום עוקב הבא' : 'Next Recurring Payment'}
              </span>
              <p className="text-xs text-[#869486] mt-1 font-semibold leading-relaxed">
                {language === 'he' 
                  ? `התאריך של התשלום הבא במחזור: `
                  : `First recurring occurrence date: `}
                <span className="text-white font-bold">{formatToDDMMYYYY(getNextPaymentDate(date.toISOString(), recurringInterval) || new Date())}</span>
              </p>
            </div>
          )}
        </div>

        {/* Note */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-4">
          <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'הערות ותיאור' : 'Note'}</span>
          <textarea 
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={language === 'he' ? 'הוסף פרטים נוספים על החשבון...' : 'Add additional details...'}
            className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 min-h-[120px] text-[#dce5da] text-sm font-semibold placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors resize-none"
          />
        </div>

        {/* File Attachment */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'קבצים מצורפים' : 'File Attachment'}</span>
            {attachments.length > 0 && <span className="text-[#869486] text-[10px] font-bold">{attachments.length} {language === 'he' ? 'קבצים' : 'Files'}</span>}
          </div>
          
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".txt,.pdf,.jpg,.jpeg,.png"
          />
          
          {attachments.length === 0 ? (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-[2/1] border-2 border-dashed border-[#1a211b] rounded-xl flex flex-col items-center justify-center gap-3 bg-[#1a211b]/30 group hover:border-[#2ecc71]/30 transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] transition-colors group-hover:text-[#2ecc71]">
                <Upload size={24} />
              </div>
              <div className="text-center">
                <span className="block text-xs font-bold text-[#dce5da]">{language === 'he' ? 'לחץ להעלאה' : 'Tap to upload'}</span>
                <span className="block text-[10px] text-[#869486] mt-1 font-semibold">{language === 'he' ? 'תמיכה בקובצי PDF, תמונות וטקסט' : 'Support PDF, Images, and Text files'}</span>
              </div>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[1.2/1] border border-dashed border-[#3d4a3e]/50 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-[#1a211b] transition-all group"
              >
                <Plus size={20} className="text-[#869486] group-hover:text-[#2ecc71]" />
                <span className="text-[10px] font-bold text-[#869486]">{language === 'he' ? 'הוסף עוד' : 'Add More'}</span>
              </button>
              {attachments.map((att, attIdx) => (
                <div key={`att-sec2-${att.id || attIdx}-${attIdx}`} className="relative group">
                  <div 
                    onClick={() => setViewerFile(att)}
                    className="bg-[#1a211b] border border-[#3d4a3e]/20 rounded-xl p-3 flex flex-col items-center gap-2 aspect-[1.2/1] justify-center overflow-hidden cursor-pointer active:scale-95 transition-all"
                  >
                    {att.type === 'pdf' ? (
                      <div className="w-10 h-10 bg-[#ff4757]/10 rounded-lg flex items-center justify-center text-[#ff4757]">
                        <FileText size={20} />
                      </div>
                    ) : att.type === 'image' ? (
                      <div className="w-full h-full relative">
                        {att.url ? (
                          <img src={att.url} alt="" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <div className="w-full h-full bg-[#3498db]/10 rounded-lg flex items-center justify-center text-[#3498db]">
                            <ImageIcon size={24} />
                          </div>
                        )}
                      </div>
                    ) : (
                       <div className="w-10 h-10 bg-[#3498db]/10 rounded-lg flex items-center justify-center text-[#3498db]">
                        <FileText size={20} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-[#0e150f]/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                      <p className="text-[10px] font-bold text-white truncate w-full">{att.name}</p>
                      <span className="text-[8px] font-black uppercase tracking-tighter text-[#2ecc71] mt-1">{language === 'he' ? 'צפה' : 'View'}</span>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setFileToDelete(att.id);
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[#0e150f] border border-[#3d4a3e]/30 rounded-full flex items-center justify-center text-[#869486] hover:text-[#ff4757] z-10 shadow-lg"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toggles */}
        <div className="space-y-4">
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-white">
              <Banknote size={22} className="text-[#2ecc71]" />
              <span className="text-lg font-bold">{language === 'he' ? 'סמן כשולם' : 'Mark as Paid'}</span>
            </div>
            <button 
              onClick={() => {
                const nextPaid = !isPaid;
                setIsPaid(nextPaid);
                if (nextPaid) {
                  setShowConfetti(true);
                }
              }}
              className={`w-14 h-8 rounded-full relative transition-colors duration-200 focus:outline-none ${isPaid ? 'bg-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/30'}`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all duration-200 ${isPaid ? (language === 'he' ? 'right-7' : 'left-7') : (language === 'he' ? 'right-1' : 'left-1')}`} />
            </button>
          </div>

          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-white">
              <Bell size={22} className="text-[#2ecc71]" />
              <span className="text-lg font-bold">{language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}</span>
            </div>
            <button 
              onClick={() => setIsReminderPickerOpen(true)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${reminderDate ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/30' : 'bg-[#1a211b] text-[#869486] border border-[#3d4a3e]/30'}`}
            >
              {reminderDate ? reminderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הגדר' : 'Set')}
            </button>
          </div>
        </div>

        {/* Save Button */}
        <button 
          onClick={handleSave}
          disabled={!billType || !amount || !date}
          className={`w-full h-18 rounded-full flex items-center justify-center gap-3 font-black text-xl shadow-xl transition-all ${
            billType && amount && date 
              ? 'bg-[#2ecc71] text-[#005027] shadow-[#2ecc71]/20 active:scale-[0.98]' 
              : 'bg-[#1a211b] text-[#3d4a3e] border border-[#3d4a3e]/30 cursor-not-allowed'
          }`}
        >
          <ReceiptText size={20} strokeWidth={3} />
          <span>{language === 'he' ? 'שמור חשבון' : 'Save Bill'}</span>
        </button>
      </main>

      <UnifiedDatePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        selectedDate={date}
        onChange={(newDate) => setDate(newDate)}
        language={language}
        title={language === 'he' ? 'בחר תאריך' : 'Select Date'}
      />

      <AnimatePresence>
        {/* Reminder Picker Overlay */}
        {isReminderPickerOpen && (
          <div key="expensescreens-div-l1902" className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsReminderPickerOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121a14] rounded-2xl border border-[#3d4a3e]/30 p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                    <Bell size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}</h3>
                </div>
                <button onClick={() => setIsReminderPickerOpen(false)} className="text-[#869486]"><X size={20}/></button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{language === 'he' ? 'תאריך ושעה' : 'Date & Time'}</label>
                  <input 
                    type="datetime-local"
                    value={reminderDate ? new Date(reminderDate.getTime() - reminderDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setReminderDate(e.target.value ? new Date(e.target.value) : null)}
                    className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-5 text-white font-bold focus:outline-none focus:border-[#2ecc71]/50 transition-colors [color-scheme:dark]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => { const d = new Date(); d.setHours(d.getHours()+1); setReminderDate(d); }} className="bg-[#1a211b] p-4 rounded-xl text-xs font-bold text-[#dce5da] border border-[#3d4a3e]/20">{language === 'he' ? '+ שעה אחת' : '+1 Hour'}</button>
                  <button onClick={() => { const d = new Date(); d.setDate(d.getDate()+1); d.setHours(9,0,0,0); setReminderDate(d); }} className="bg-[#1a211b] p-4 rounded-xl text-xs font-bold text-[#dce5da] border border-[#3d4a3e]/20">{language === 'he' ? 'מחר ב-9:00' : 'Tomorrow 9AM'}</button>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-[#1a211b]">
                <button onClick={() => { setReminderDate(null); setIsReminderPickerOpen(false); }} className="flex-1 py-4 bg-[#1a211b] text-[#ff4757] font-bold rounded-xl">{language === 'he' ? 'נקה' : 'Clear'}</button>
                <button onClick={() => setIsReminderPickerOpen(false)} className="flex-1 py-4 bg-[#2ecc71] text-[#005027] font-bold rounded-xl">{language === 'he' ? 'הגדר' : 'Set'}</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Document & File Viewer Modal with PDF Canvas */}
        <DocumentPreviewModal
          isOpen={!!viewerFile}
          file={viewerFile}
          onClose={() => setViewerFile(null)}
          language={language}
        />

        {/* Delete Confirmation Overlay (Light Mode aligned with Screenshot 5) */}
        {fileToDelete && (
          <div key="expensescreens-div-l2018" className="fixed inset-0 z-[400] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFileToDelete(null)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white border border-gray-100 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center space-y-4 z-10"
            >
              <div className="w-20 h-20 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mx-auto mb-2">
                <AlertCircle size={40} className="stroke-[2.5]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{language === 'he' ? 'למחוק קובץ?' : 'Delete File?'}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {language === 'he' ? 'האם אתה בטוח שברצונך למחוק קובץ זה? פעולה זו אינה ניתנת לביטול.' : 'Are you sure you want to delete this file? This action cannot be undone.'}
                </p>
              </div>
              <div className="flex flex-col gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setAttachments(prev => prev.filter(a => a.id !== fileToDelete));
                    setFileToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 text-sm cursor-pointer"
                >
                  {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                </button>
                <button 
                  type="button"
                  onClick={() => setFileToDelete(null)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-4 rounded-2xl transition-all active:scale-95 text-sm cursor-pointer"
                >
                  {language === 'he' ? 'השאר קובץ' : 'Keep File'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Release date driving the dismissible "New" badge on Tools (expires 14 days after release)
const TOOLS_BADGE_RELEASE_ISO = '2026-11-18';
const TOOLS_BADGE_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
const TOOLS_BADGE_SEEN_KEY = 'pg_tools_badge_seen_2026_11';

function parseFlexibleDateMs(raw?: string | number | Date | null): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (raw instanceof Date) {
    const t = raw.getTime();
    return isNaN(t) ? null : t;
  }
  if (typeof raw === 'number' && !isNaN(raw)) return raw;
  const str = String(raw).trim();
  if (!str) return null;
  // Support DD/MM/YYYY or DD.MM.YYYY or YYYY-MM-DD
  const dmy = str.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (dmy) {
    const d = parseInt(dmy[1], 10);
    const m = parseInt(dmy[2], 10);
    const y = parseInt(dmy[3], 10);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return new Date(y, m - 1, d).getTime();
    }
  }
  const parsed = Date.parse(str);
  return isNaN(parsed) ? null : parsed;
}

function Dashboard({
  onNavigate,
  properties,
  tenants = [],
  userProfile,
  onSelectPropertyTasks,
  onSelectUpcomingItem,
  onRestoreProperties,
  onOpenQuickPick,
  userFirstName = '',
}: {
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  properties: Property[];
  tenants?: Tenant[];
  userProfile: UserProfile;
  onSelectPropertyTasks?: (property: Property) => void;
  onSelectUpcomingItem?: (item: {
    property: Property;
    targetType: 'tenant' | 'task' | 'bill';
    targetId: string;
    phase?: 'planning' | 'work' | 'ready';
  }) => void;
  onRestoreProperties?: () => void;
  onOpenQuickPick?: () => void;
  userFirstName?: string;
}) {
  const { t, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const [dashboardNow, setDashboardNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      setDashboardNow((prev) =>
        prev.getHours() === now.getHours() &&
        prev.getDate() === now.getDate() &&
        prev.getMonth() === now.getMonth() &&
        prev.getFullYear() === now.getFullYear()
          ? prev
          : now
      );
    }, 60 * 1000);
    return () => window.clearInterval(interval);
  }, []);

  const greetingBanner = useMemo(() => {
    const localeMap: Record<string, string> = {
      en: 'en-US',
      he: 'he-IL',
      ru: 'ru-RU',
      fr: 'fr-FR',
      zh: 'zh-CN',
      ar: 'ar-EG',
    };
    const locale = localeMap[language] || 'en-US';
    const rawDate = dashboardNow.toLocaleDateString(locale, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedDate = rawDate ? rawDate.charAt(0).toUpperCase() + rawDate.slice(1) : '';

    const hour = dashboardNow.getHours();
    const period: 'morning' | 'afternoon' | 'evening' | 'night' =
      hour >= 5 && hour < 12
        ? 'morning'
        : hour >= 12 && hour < 17
        ? 'afternoon'
        : hour >= 17 && hour < 21
        ? 'evening'
        : 'night';

    const greetingsByLang: Record<string, Record<typeof period, string>> = {
      en: {
        morning: 'Good morning',
        afternoon: 'Good afternoon',
        evening: 'Good evening',
        night: 'Good night',
      },
      he: {
        morning: 'בוקר טוב',
        afternoon: 'צהריים טובים',
        evening: 'ערב טוב',
        night: 'לילה טוב',
      },
      ru: {
        morning: 'Доброе утро',
        afternoon: 'Добрый день',
        evening: 'Добрый вечер',
        night: 'Доброй ночи',
      },
      fr: {
        morning: 'Bonjour',
        afternoon: 'Bon après-midi',
        evening: 'Bonsoir',
        night: 'Bonne nuit',
      },
      zh: {
        morning: '早上好',
        afternoon: '下午好',
        evening: '晚上好',
        night: '晚安',
      },
      ar: {
        morning: 'صباح الخير',
        afternoon: 'مساء الخير',
        evening: 'مساء الخير',
        night: 'ليلة سعيدة',
      },
    };

    const subtitleByLang: Record<string, string> = {
      en: 'MANAGEMENT SUITE • REAL ESTATE OVERVIEW',
      he: 'חבילת ניהול • סקירת נדל״ן',
      ru: 'ПАНЕЛЬ УПРАВЛЕНИЯ • ОБЗОР НЕДВИЖИМОСТИ',
      fr: 'SUITE DE GESTION • APERÇU IMMOBILIER',
      zh: '管理套件 • 房产概览',
      ar: 'مجموعة الإدارة • نظرة عامة على العقارات',
    };

    const activeLeasesByLang: Record<string, string> = {
      en: 'Active Leases',
      he: 'חוזים פעילים',
      ru: 'Активные договоры',
      fr: 'Baux actifs',
      zh: '有效租约',
      ar: 'العقود النشطة',
    };

    const baseGreeting = (greetingsByLang[language] || greetingsByLang.en)[period];
    const cleanFirstName = (userFirstName || '').trim();
    const greetingLine = cleanFirstName
      ? language === 'zh'
        ? `${baseGreeting}，${cleanFirstName}`
        : language === 'ar'
        ? `${baseGreeting}، ${cleanFirstName}`
        : `${baseGreeting}, ${cleanFirstName}`
      : baseGreeting;

    return {
      formattedDate,
      greetingLine,
      subtitle: subtitleByLang[language] || subtitleByLang.en,
      occupancyLabel: t.dashboard.occupancy || 'Occupancy',
      activeLeasesLabel: (t.dashboard as any).activeLeases || activeLeasesByLang[language] || 'Active Leases',
    };
  }, [dashboardNow, language, userFirstName, t.dashboard]);

  const portfolioOverview = useMemo(() => {
    const parseLeaseDate = (raw?: string): Date | null => {
      if (!raw || typeof raw !== 'string') return null;
      const trimmed = raw.trim();
      if (!trimmed) return null;
      if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
        const [y, m, d] = trimmed.split('T')[0].split('-').map(Number);
        if (y && m && d) return new Date(y, m - 1, d);
      }
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
        const [d, m, y] = trimmed.split('/').map(Number);
        if (y && m && d) return new Date(y, m - 1, d);
      }
      const parsed = new Date(trimmed);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    const todayStart = new Date(
      dashboardNow.getFullYear(),
      dashboardNow.getMonth(),
      dashboardNow.getDate()
    ).getTime();
    const todayEnd = todayStart + 24 * 60 * 60 * 1000 - 1;

    const uniqueTenants = deduplicateTenants<Tenant>(tenants || []);
    const propertyIds = new Set((properties || []).map((p) => p.id));
    let activeLeases = 0;
    const occupiedPropertyIds = new Set<string>();

    uniqueTenants.forEach((tenant) => {
      if (tenant.propertyId && propertyIds.size > 0 && !propertyIds.has(tenant.propertyId)) {
        return;
      }
      const startD = parseLeaseDate(tenant.startDate);
      const endD = parseLeaseDate(tenant.endDate);
      const startMs = startD ? startD.getTime() : null;
      const endMs = endD
        ? new Date(endD.getFullYear(), endD.getMonth(), endD.getDate(), 23, 59, 59).getTime()
        : null;

      const isActiveNow =
        (startMs === null || startMs <= todayEnd) &&
        (endMs === null || endMs >= todayStart);

      if (isActiveNow) {
        activeLeases += 1;
        if (tenant.propertyId) occupiedPropertyIds.add(tenant.propertyId);
      }
    });

    const readyProperties = (properties || []).filter((p) => p.status === 'ready');
    const occupancyBase = readyProperties.length > 0 ? readyProperties.length : (properties || []).length;
    const occupancyPct =
      occupancyBase > 0 ? Math.min(100, Math.round((occupiedPropertyIds.size / occupancyBase) * 100)) : 0;
    const leaseTotal = Math.max(occupancyBase, activeLeases);

    return {
      occupancyPct,
      activeLeases,
      leaseTotal,
    };
  }, [properties, tenants, dashboardNow]);

  const renderWelcomeOverviewCard = (compact = false) => (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onNavigate('manager', 'push')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNavigate('manager', 'push');
        }
      }}
      className={`w-full ${
        compact ? 'rounded-2xl p-4 sm:p-5' : 'rounded-3xl px-7 py-6'
      } border text-start transition-all duration-200 active:scale-[0.995] cursor-pointer group ${
        isLight
          ? 'bg-gradient-to-r from-[#e8faef] via-[#f4fdf8] to-white border-[#ccead7] hover:border-[#129c47]/65 shadow-sm hover:shadow-md'
          : 'bg-gradient-to-r from-[#112518] via-[#131e16] to-[#161d17] border-[#243d2c] hover:border-[#2ecc71]/60 shadow-lg'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        {/* Left: Date label, time-of-day greeting + first name + emoji, overview subtitle */}
        <div className="min-w-0 space-y-2.5">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold tracking-tight ${
              isLight
                ? 'bg-[#dcf6e6] border-[#b3e6c7] text-[#116b36]'
                : 'bg-[#2ecc71]/12 border-[#2ecc71]/25 text-[#75eb9f]'
            }`}
          >
            <Calendar size={13} className="shrink-0" />
            <span>{greetingBanner.formattedDate}</span>
          </div>

          <h3
            className={`${
              compact ? 'text-2xl sm:text-[28px]' : 'text-3xl xl:text-[34px]'
            } font-black tracking-tight leading-tight break-words ${
              isLight ? 'text-[#0f1811]' : 'text-white'
            }`}
          >
            <span>{greetingBanner.greetingLine}</span>
            <span className="inline-block ms-2" aria-hidden="true">👋</span>
          </h3>

          <p
            className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] ${
              isLight ? 'text-[#546958]' : 'text-[#8da090]'
            }`}
          >
            {greetingBanner.subtitle}
          </p>
        </div>

        {/* Right: Occupancy Rate & Active Leases */}
        <div className={`grid grid-cols-2 md:flex items-center gap-3 shrink-0`}>
          <div
            className={`rounded-2xl border ${
              compact ? 'px-4 py-3' : 'px-5 py-3.5 min-w-[126px]'
            } text-center transition-colors ${
              isLight
                ? 'bg-white/95 border-[#dce7df] group-hover:border-[#b7dec6]'
                : 'bg-[#0e1610]/85 border-[#243628] group-hover:border-[#2ecc71]/40'
            }`}
          >
            <p
              className={`text-xs font-semibold whitespace-nowrap ${
                isLight ? 'text-[#5b6f5f]' : 'text-[#8ea192]'
              }`}
            >
              {greetingBanner.occupancyLabel}
            </p>
            <p
              className={`text-xl sm:text-2xl font-black tabular-nums mt-0.5 leading-tight ${
                isLight ? 'text-[#0f1811]' : 'text-white'
              }`}
            >
              {portfolioOverview.occupancyPct}%
            </p>
          </div>

          <div
            className={`rounded-2xl border ${
              compact ? 'px-4 py-3' : 'px-5 py-3.5 min-w-[136px]'
            } text-center transition-colors ${
              isLight
                ? 'bg-white/95 border-[#dce7df] group-hover:border-[#b7dec6]'
                : 'bg-[#0e1610]/85 border-[#243628] group-hover:border-[#2ecc71]/40'
            }`}
          >
            <p
              className={`text-xs font-semibold whitespace-nowrap ${
                isLight ? 'text-[#5b6f5f]' : 'text-[#8ea192]'
              }`}
            >
              {greetingBanner.activeLeasesLabel}
            </p>
            <p
              dir="ltr"
              className={`text-xl sm:text-2xl font-black tabular-nums mt-0.5 leading-tight ${
                isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
              }`}
            >
              {portfolioOverview.activeLeases} / {portfolioOverview.leaseTotal}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
  const activeAlertsCount = (window as any).__activeAlertsCount || 0;
  const propertiesCount = properties.length;
  const realPropertiesCount = useMemo(
    () => properties.filter((p) => !isDemoPropertyItem(p)).length,
    [properties]
  );
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  const isPaidPro = checkIsPaidPremiumActive(userProfile);
  const trialStatus = getTrialStatus(userProfile, sevenDaysTrialEnabled);
  const isPro = isPaidPro || trialStatus.isActive;
  const trialDaysText = trialStatus.daysRemaining === 1
    ? (t.dashboard.trialOneDayLeft || '1d left')
    : (t.dashboard.trialDaysLeft || '{days}d left').replace('{days}', String(trialStatus.daysRemaining));

  // Task 2.5: Release-date driven "New" badge cleared on first tap
  const [toolsBadgeDismissed, setToolsBadgeDismissed] = useState<boolean>(() => {
    return safeLocalStorageGetItem(TOOLS_BADGE_SEEN_KEY) === 'true';
  });

  const showToolsNewBadge = useMemo(() => {
    if (toolsBadgeDismissed) return false;
    const releaseMs = Date.parse(TOOLS_BADGE_RELEASE_ISO);
    if (isNaN(releaseMs)) return false;
    const ageMs = Date.now() - releaseMs;
    return ageMs >= 0 && ageMs <= TOOLS_BADGE_WINDOW_MS;
  }, [toolsBadgeDismissed]);

  const handleOpenTools = () => {
    if (showToolsNewBadge) {
      setToolsBadgeDismissed(true);
      safeLocalStorageSetItem(TOOLS_BADGE_SEEN_KEY, 'true');
    }
    onNavigate('tools', 'push');
  };

  // Merge upcoming tasks, rent due dates, pending bills, and lease ends strictly within the next 14 days from today
  const next14DaysItems = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const horizonMs = todayStart + 14 * 24 * 60 * 60 * 1000;
    const localeMap: Record<string, string> = {
      en: 'en-US',
      ru: 'ru-RU',
      fr: 'fr-FR',
      zh: 'zh-CN',
      he: 'he-IL',
      ar: 'ar-AE',
    };
    const locale = localeMap[language] || 'en-US';

    type UpcomingEntry = {
      id: string;
      property: Property;
      propertyName: string;
      title: string;
      categoryLabel: string;
      dueDateMs: number;
      dueDateStr: string;
      kind: 'task' | 'bill' | 'rent' | 'lease' | 'arrival';
      targetType: 'tenant' | 'task' | 'bill';
      targetId: string;
      phase?: 'planning' | 'work' | 'ready';
    };

    const items: UpcomingEntry[] = [];
    const seenIds = new Set<string>();
    const pushUnique = (entry: UpcomingEntry) => {
      if (seenIds.has(entry.id)) return;
      seenIds.add(entry.id);
      items.push(entry);
    };

    const propById = new Map<string, Property>();
    properties.forEach((p) => {
      if (p?.id) propById.set(p.id, p);
    });

    const formatShortDate = (ms: number) => {
      if (ms >= todayStart && ms < todayStart + 24 * 60 * 60 * 1000) {
        return t.dashboard.dueToday || 'Due today';
      }
      try {
        return new Date(ms).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      } catch {
        return new Date(ms).toISOString().split('T')[0];
      }
    };

    // 1. Incomplete property tasks strictly within [todayStart, horizonMs]
    properties.forEach((p, propIdx) => {
      const propKey = p.id || `p${propIdx}`;
      (p.tasks || []).forEach((task, taskIdx) => {
        if (task.completed) return;
        const ms = parseFlexibleDateMs(task.dueDate);
        if (ms === null || ms < todayStart || ms > horizonMs) return;
        pushUnique({
          id: `task-${propKey}-${task.id || taskIdx}`,
          property: p,
          propertyName: p.name,
          title: task.name,
          categoryLabel: t.dashboard.taskDue || 'Task',
          dueDateMs: ms,
          dueDateStr: formatShortDate(ms),
          kind: 'task',
          targetType: 'task',
          targetId: task.id || '',
          phase: task.phase,
        });
      });

      // 2. Unpaid / pending bills strictly within [todayStart, horizonMs]
      (p.bills || []).forEach((bill: any, billIdx: number) => {
        const isPaid = bill.paid === true || String(bill.status || '').toLowerCase() === 'paid';
        if (isPaid) return;
        const ms = parseFlexibleDateMs(bill.dueDate || bill.date);
        if (ms === null || ms < todayStart || ms > horizonMs) return;
        pushUnique({
          id: `bill-${propKey}-${bill.id || billIdx}`,
          property: p,
          propertyName: p.name,
          title: bill.name || bill.category || (t.dashboard.billDue || 'Bill due'),
          categoryLabel: t.dashboard.billDue || 'Bill due',
          dueDateMs: ms,
          dueDateStr: formatShortDate(ms),
          kind: 'bill',
          targetType: 'bill',
          targetId: bill.id || '',
          phase: bill.phase,
        });
      });
    });

    // 3. Tenant arrivals, rent due dates, and lease end dates strictly within [todayStart, horizonMs]
    (tenants || []).forEach((tenant, tenantIdx) => {
      const prop = tenant.propertyId ? propById.get(tenant.propertyId) : undefined;
      if (!prop) return;
      const tenantKey = tenant.id || `t${tenantIdx}`;
      const tenantName = `${tenant.firstName || ''} ${tenant.lastName || ''}`.trim() || prop.name;

      // Tenant arriving / check-in date strictly within [todayStart, horizonMs]
      const arrivalMs = parseFlexibleDateMs((tenant as any).startDate || (tenant as any).leaseStartDate);
      if (arrivalMs !== null && arrivalMs >= todayStart && arrivalMs <= horizonMs) {
        pushUnique({
          id: `arrival-${tenantKey}`,
          property: prop,
          propertyName: prop.name,
          title: `${t.dashboard.tenantArriving || 'Tenant arriving'} — ${tenantName}`,
          categoryLabel: t.dashboard.tenantArriving || 'Tenant arriving',
          dueDateMs: arrivalMs,
          dueDateStr: formatShortDate(arrivalMs),
          kind: 'arrival',
          targetType: 'tenant',
          targetId: tenant.id || '',
          phase: 'ready',
        });
      }

      // Next rent payment date within the next 14 days
      try {
        const payments = getTenantPayments(tenant);
        const upcomingPayment = payments.find((pm) => {
          const pmTime = pm.date.getTime();
          return pmTime >= todayStart && pmTime <= horizonMs;
        });
        if (upcomingPayment) {
          const nextRentMs = upcomingPayment.date.getTime();
          pushUnique({
            id: `rent-${tenantKey}`,
            property: prop,
            propertyName: prop.name,
            title: `${t.dashboard.rentDue || 'Rent due'} — ${tenantName}`,
            categoryLabel: t.dashboard.rentDue || 'Rent due',
            dueDateMs: nextRentMs,
            dueDateStr: formatShortDate(nextRentMs),
            kind: 'rent',
            targetType: 'tenant',
            targetId: tenant.id || '',
            phase: 'ready',
          });
        }
      } catch {}

      // Lease end date strictly within [todayStart, horizonMs]
      const leaseEndMs = parseFlexibleDateMs((tenant as any).endDate || (tenant as any).leaseEndDate);
      if (leaseEndMs !== null && leaseEndMs >= todayStart && leaseEndMs <= horizonMs) {
        pushUnique({
          id: `lease-${tenantKey}`,
          property: prop,
          propertyName: prop.name,
          title: `${t.dashboard.leaseEnds || 'Lease ends'} — ${tenantName}`,
          categoryLabel: t.dashboard.leaseEnds || 'Lease ends',
          dueDateMs: leaseEndMs,
          dueDateStr: formatShortDate(leaseEndMs),
          kind: 'lease',
          targetType: 'tenant',
          targetId: tenant.id || '',
          phase: 'ready',
        });
      }
    });

    return items.sort((a, b) => a.dueDateMs - b.dueDateMs);
  }, [properties, tenants, language, t]);

  const getItemIcon = (item: { kind: 'task' | 'bill' | 'rent' | 'lease' | 'arrival' }) => {
    if (item.kind === 'bill') return <ReceiptText size={20} />;
    if (item.kind === 'rent') return <CircleDollarSign size={20} />;
    if (item.kind === 'lease' || item.kind === 'arrival') return <Calendar size={20} />;
    return <Construction size={20} />;
  };

  const handleUpcomingItemClick = (item: {
    property: Property;
    targetType: 'tenant' | 'task' | 'bill';
    targetId: string;
    phase?: 'planning' | 'work' | 'ready';
  }) => {
    if (onSelectUpcomingItem) {
      onSelectUpcomingItem({
        property: item.property,
        targetType: item.targetType,
        targetId: item.targetId,
        phase: item.phase,
      });
    } else if (onSelectPropertyTasks) {
      onSelectPropertyTasks(item.property);
    } else {
      onNavigate('manager', 'push');
    }
  };

  const renderFirstPropertyCard = (compact = false) => (
    <div
      className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-start ${
        isLight
          ? 'bg-[#eef6f0] border-[#129c47]/35 text-[#0f1811]'
          : 'bg-[#142519] border-[#2ecc71]/35 text-[#eef3ee]'
      }`}
    >
      <div className="space-y-1 min-w-0">
        <h3 className={`font-extrabold tracking-tight ${compact ? 'text-base' : 'text-xl'} ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
          {t.dashboard.addFirstPropertyTitle || 'Add your first property'}
        </h3>
        <p className={`text-sm font-medium ${isLight ? 'text-[#465748]' : 'text-[#b6c4b7]'}`}>
          {t.dashboard.addFirstPropertyDesc || 'Start with just the name and address — you can add rent, bills, and tenants anytime.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onNavigate('add', 'push')}
        className={`min-h-[48px] px-5 py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shrink-0 transition-all active:scale-[0.98] cursor-pointer shadow-md ${
          isLight
            ? 'bg-[#129c47] hover:bg-[#0e823a] text-white'
            : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#0a110b]'
        }`}
      >
        <Plus size={18} strokeWidth={2.5} />
        <span>{t.dashboard.addFirstPropertyCta || 'Add your first property'}</span>
      </button>
    </div>
  );

  const upgradeLabel = t.dashboard.upgrade || 'Upgrade';

  const propertiesCountLabel =
    language === 'he'
      ? `סה״כ ${propertiesCount} נכסים`
      : language === 'ru' || language === 'fr' || language === 'zh'
      ? `${t.dashboard.totalProperties}: ${propertiesCount}`
      : `${propertiesCount} ${t.dashboard.totalProperties}`;

  return (
    <div className={`h-full w-full overflow-hidden ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0a0f0b] text-[#eef3ee]'}`}>
      {/* MOBILE & TABLET PORTRAIT VIEW (lg:hidden) */}
      <div className="lg:hidden h-full overflow-y-auto pb-32">
        <header className={`${isLight ? 'bg-white/95 border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-[#2a352c]'} backdrop-blur-md border-b fixed top-0 start-0 end-0 h-16 px-4 flex items-center justify-between z-50`}>
          <button
            type="button"
            onClick={() => onNavigate('account-settings', 'push')}
            aria-label={t.settings.account}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
          >
            <div className={`w-9 h-9 rounded-full overflow-hidden ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#2f372f] border-[#2a352c]'} border shadow-sm`}>
              <img alt="Profile" src={getDefaultAvatarIcon(userProfile?.name, userProfile?.image)} referrerPolicy="no-referrer" className="w-full h-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }} />
            </div>
          </button>

          <h1 className="flex items-center justify-center">
            <AppWordmark height={24} />
          </h1>

          <button 
            type="button"
            onClick={() => onNavigate('settings', 'push')}
            aria-label={t.navigation.settings}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors active:scale-95 cursor-pointer ${isLight ? 'text-[#465748] hover:text-[#129c47]' : 'text-[#98a899] hover:text-[#2ecc71]'}`}
          >
            <Settings size={20} />
          </button>
        </header>

        <main className="pt-20 px-5 max-w-5xl mx-auto space-y-6">
          <section className="flex items-end justify-between gap-3 text-start">
            <div className="min-w-0">
              <p className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>{t.dashboard.subtitle}</p>
              <h2 className={`text-2xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'}`}>{t.dashboard.title}</h2>
            </div>

            {onOpenQuickPick && (
              <button
                type="button"
                onClick={onOpenQuickPick}
                className={`min-h-[40px] px-3.5 py-2 rounded-full border text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-all active:scale-95 cursor-pointer shadow-xs ${
                  isLight
                    ? 'bg-white hover:bg-[#eef6f0] border-[#cddace] hover:border-[#129c47] text-[#0f1811]'
                    : 'bg-[#161d17] hover:bg-[#1d281f] border-[#2a382d] hover:border-[#2ecc71] text-[#eef3ee]'
                }`}
              >
                <Zap size={14} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                <span>{t.dashboard.quickPick || 'Quick Pick'}</span>
              </button>
            )}
          </section>

          {/* Full-width Time-of-day Greeting & Portfolio Overview Card */}
          <section>{renderWelcomeOverviewCard(true)}</section>

          {trialStatus.isActive && (
            <button
              type="button"
              onClick={() => onNavigate('billing', 'push')}
              className={`w-full px-4 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-start transition-all active:scale-[0.99] cursor-pointer ${
                isLight
                  ? 'bg-[#eef6f0] border-[#129c47]/35 shadow-sm'
                  : 'bg-[#142519] border-[#2ecc71]/35'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-xs font-black uppercase tracking-wider shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                  ♛ {t.dashboard.proTrialBadge || 'PRO Trial'}
                </span>
                <span className={`text-xs font-bold truncate ${isLight ? 'text-[#465748]' : 'text-[#b6c4b7]'}`}>
                  · {trialDaysText}
                </span>
              </div>
              <span className={`text-[11px] font-black uppercase tracking-wider shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                {upgradeLabel}
              </span>
            </button>
          )}

          {/* Task 2.2 & 2.7: Empty-state 60s card when 0 properties, or compact 160px (h-40) hero */}
          {propertiesCount === 0 ? (
            <section>{renderFirstPropertyCard(false)}</section>
          ) : (
            <section className="space-y-4">
              <div
                onClick={() => onNavigate('manager', 'push')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate('manager', 'push'); }}
                className={`relative w-full h-40 rounded-2xl overflow-hidden shadow-lg active:scale-[0.99] transition-all cursor-pointer border group ${
                  isLight ? 'border-[#d1dbd2]' : 'border-[#2a352c]'
                }`}
              >
                <PropertySlideshow properties={properties} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-0 start-0 end-0 p-3.5 flex justify-between items-end gap-3 z-10">
                  <div className={`text-start rounded-xl px-4 py-2.5 shadow-lg ${
                    isLight
                      ? 'bg-white/95 backdrop-blur-sm border border-white/80'
                      : 'bg-[#0e150f]/85 backdrop-blur-md border border-white/10'
                  }`}>
                    <h3 className={`text-lg font-extrabold leading-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.navigation.properties}
                    </h3>
                    <p className={`text-xs font-bold mt-0.5 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                      {propertiesCountLabel}
                    </p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl shadow-md flex items-center justify-center shrink-0 keep-white-ink ${
                    isLight ? 'bg-[#2ecc71]' : 'bg-[#2ecc71]'
                  }`}>
                    <Building2 size={20} />
                  </div>
                </div>
              </div>

              {realPropertiesCount === 0 && renderFirstPropertyCard(true)}
            </section>
          )}

          {/* Mobile Calendar Quick Access (between Properties and Financials) */}
          <section>
            <button
              type="button"
              onClick={() => onNavigate('calendar', 'push')}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border transition-all active:scale-[0.99] cursor-pointer text-start ${
                isLight
                  ? 'bg-white border-[#d1dbd2] hover:border-[#2ece72] shadow-sm'
                  : 'bg-[#141b15] border-[#263328] hover:border-[#2ece72]/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#2ece72]/15 text-[#2ece72] flex items-center justify-center shrink-0">
                  <Calendar size={20} />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-extrabold leading-tight ${isLight ? 'text-[#0f1811]' : 'text-[#eef5ef]'}`}>
                    {t.navigation.calendar}
                  </p>
                  <p className={`text-xs font-medium truncate mt-0.5 ${isLight ? 'text-[#556857]' : 'text-[#879a8a]'}`}>
                    {getCalendarStrings(language).subtitle}
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className={`shrink-0 ${isLight ? 'text-[#556857]' : 'text-[#879a8a]'}`} />
            </button>
          </section>

          {/* Dashboard Bento Navigation Cards (aligned with production design) */}
          <section className="grid grid-cols-2 gap-3.5">
            <BentoTile 
              variant="neutral"
              iconTone="amber"
              onClick={() => onNavigate('stats', 'push')}
              title={t.dashboard.statsCardTitle} 
              subtitle={t.dashboard.statsCardSubtitle} 
              icon={<PieChart size={22} />} 
            />
            <BentoTile 
              variant="neutral"
              iconTone="emerald"
              onClick={() => onNavigate('contacts', 'push')}
              title={t.dashboard.contactsCardTitle} 
              subtitle={t.dashboard.contactsCardSubtitle} 
              icon={<Users size={22} />} 
            />
            <BentoTile 
              variant="neutral"
              iconTone="rose"
              onClick={handleOpenTools}
              title={t.dashboard.toolsCardTitle} 
              subtitle={t.dashboard.toolsCardSubtitle} 
              icon={<Wrench size={22} />} 
            />
            <BentoTile 
              variant="neutral"
              iconTone="purple"
              onClick={() => onNavigate('design', 'push')}
              title={t.dashboard.designCardTitle} 
              subtitle={t.dashboard.designCardSubtitle} 
              icon={<Palette size={22} />} 
            />
          </section>

          {/* Upcoming Maintenance (Next 14 days from today) */}
          <section>
            <h3 className={`text-lg font-extrabold mb-3 text-start ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'}`}>
              {t.dashboard.upcomingMaintenance || 'Upcoming Maintenance'}
            </h3>
            {next14DaysItems.length > 0 ? (
              <div className="space-y-2.5">
                {next14DaysItems.slice(0, 5).map((item) => (
                  <MaintenanceItem 
                    key={`next14-mob-${item.id}`}
                    onClick={() => handleUpcomingItemClick(item)}
                    title={item.propertyName} 
                    desc={item.title}
                    dateStr={item.dueDateStr}
                    icon={getItemIcon(item)}
                  />
                ))}
              </div>
            ) : (
              <div className={`flex flex-col items-center justify-center text-center p-6 border border-dashed rounded-xl ${
                isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#2a352c] bg-[#161d17]/60'
              }`}>
                <Calendar size={22} className={`mb-2 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`} />
                <p className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                  {t.dashboard.noUpcoming14Days || t.dashboard.noUpcomingMaintenance || 'Nothing due in the next 14 days.'}
                </p>
              </div>
            )}
          </section>

          {/* Net Cash Flow & Maintenance Panels */}
          <DashboardInsightsPanels
            properties={properties}
            tenants={tenants || []}
            onNavigate={onNavigate}
            onSelectPropertyTasks={onSelectPropertyTasks}
          />
        </main>
        
        <div className="fixed bottom-0 start-0 end-0 z-50 lg:hidden">
          <Navigation active="home" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* DESKTOP SUITE VIEW (hidden lg:flex) */}
      <div className={`hidden lg:flex h-full w-full ${isLight ? 'bg-[#f6f8f5]' : 'bg-[#090d0a]'}`}>
        <main className={`flex-1 overflow-y-auto p-10 xl:p-12 ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'} no-scrollbar`}>
          {/* Header Bar */}
          <div className="flex justify-between items-start mb-8 max-w-6xl mx-auto">
            <div className="text-start">
              <span className={`text-xs font-bold uppercase tracking-[0.18em] mb-1.5 block ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                {t.dashboard.subtitle}
              </span>
              <h2 className={`text-4xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t.dashboard.title}
              </h2>
            </div>
            
            {/* Header Right Controls */}
            <div className="flex items-center gap-3 pt-1">
              {isPaidPro ? (
                <span className={`font-extrabold text-xs tracking-wider uppercase px-3.5 py-2 rounded-full border flex items-center gap-1 select-none ${
                  isLight ? 'bg-[#eef6f0] text-[#129c47] border-[#129c47]/30' : 'bg-[#2ecc71]/15 text-[#2ecc71] border-[#2ecc71]/30'
                }`}>
                  ♛ PRO
                </span>
              ) : trialStatus.isActive ? (
                <button
                  id="dashboard-trial-badge-btn"
                  type="button"
                  onClick={() => onNavigate('billing', 'push')}
                  className={`min-h-[44px] font-extrabold text-xs tracking-wider uppercase px-4 py-2 rounded-full border flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm ${
                    isLight
                      ? 'bg-[#eef6f0] hover:bg-[#dff0e3] border-[#129c47]/35'
                      : 'bg-[#2ecc71]/15 hover:bg-[#2ecc71]/25 border-[#2ecc71]/35'
                  }`}
                >
                  <span className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}>
                    ♛ {t.dashboard.proTrialBadge || 'PRO Trial'}
                  </span>
                  <span className={`text-[11px] font-bold normal-case tracking-normal px-2 py-0.5 rounded-full ${
                    isLight ? 'bg-white text-[#129c47] border border-[#129c47]/25' : 'bg-[#0a110b]/50 text-[#2ecc71]'
                  }`}>
                    {trialDaysText}
                  </span>
                </button>
              ) : realPropertiesCount > 0 ? (
                /* Task 2.8: Translated Upgrade button, shown only after first success (realPropertiesCount > 0) */
                <button 
                  id="dashboard-upgrade-btn"
                  type="button"
                  onClick={() => onNavigate('billing', 'push')}
                  className={`min-h-[44px] text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full transition-all active:scale-95 shadow-sm flex items-center gap-1.5 cursor-pointer ${
                    isLight
                      ? 'bg-[#129c47] hover:bg-[#0e823a] text-[#0e1410]'
                      : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#0a110b]'
                  }`}
                >
                  <Sparkles size={15} />
                  <span>{upgradeLabel}</span>
                </button>
              ) : null}

              {/* Quick Pick Button (between Upgrade/Trial and Reminders & Alerts) */}
              {onOpenQuickPick && (
                <button
                  id="dashboard-quick-pick-btn"
                  type="button"
                  onClick={onOpenQuickPick}
                  className={`min-h-[44px] px-4 py-2 rounded-full border font-extrabold text-xs tracking-wide flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm ${
                    isLight
                      ? 'bg-white hover:bg-[#eef6f0] text-[#0f1811] border-[#cddace] hover:border-[#129c47]'
                      : 'bg-[#161d17] hover:bg-[#1f2b22] text-[#eef3ee] border-[#2a382d] hover:border-[#2ecc71]'
                  }`}
                >
                  <Zap size={15} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                  <span>{t.dashboard.quickPick || 'Quick Pick'}</span>
                </button>
              )}

              <button 
                type="button"
                aria-label={t.settings.notifications}
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent('open_reminders_drawer'));
                }}
                data-desktop-bell="true"
                className={`relative w-11 h-11 rounded-full border flex items-center justify-center transition-colors active:scale-95 cursor-pointer ${
                  isLight ? 'bg-white text-[#465748] hover:text-[#129c47] border-[#d1dbd2] shadow-sm' : 'bg-[#161d17] text-[#98a899] hover:text-[#2ecc71] hover:bg-[#1f2720] border-[#2a352c]'
                }`}
              >
                <Bell size={20} />
                {activeAlertsCount > 0 && (
                  <span className={`absolute -bottom-0.5 -end-0.5 text-xs font-extrabold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-sm select-none ${
                    isLight ? 'bg-[#129c47] text-white' : 'bg-[#2ecc71] text-[#0a110b]'
                  }`}>
                    {activeAlertsCount}
                  </span>
                )}
              </button>

              <button 
                type="button"
                aria-label={t.navigation.settings}
                onClick={() => onNavigate('settings', 'push')}
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors active:scale-95 cursor-pointer ${
                  isLight ? 'bg-white text-[#465748] hover:text-[#129c47] border-[#d1dbd2] shadow-sm' : 'bg-[#161d17] text-[#98a899] hover:text-[#2ecc71] hover:bg-[#1f2720] border-[#2a352c]'
                }`}
              >
                <Settings size={20} />
              </button>

              <button
                type="button"
                aria-label={t.settings.account}
                onClick={() => onNavigate('account-settings', 'push')}
                className={`w-11 h-11 rounded-full overflow-hidden border-2 shadow-sm cursor-pointer active:scale-95 transition-all ${
                  isLight ? 'border-[#129c47] bg-white' : 'border-[#2ecc71] bg-[#2f372f]'
                }`}
              >
                <img alt="Profile" src={getDefaultAvatarIcon(userProfile?.name, userProfile?.image)} referrerPolicy="no-referrer" className="w-full h-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }} />
              </button>
            </div>
          </div>

          <div className="max-w-6xl mx-auto space-y-8">
            {/* Full-width Time-of-day Greeting & Portfolio Overview Card */}
            {renderWelcomeOverviewCard(false)}

            {/* Task 2.2: Single next-action onboarding card when user hasn't added a real property yet */}
            {realPropertiesCount === 0 && renderFirstPropertyCard(propertiesCount > 0)}

            {/* Main Grid: Properties Hero + 4 Neutral/Brand-Accent Bento Tiles */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              {propertiesCount > 0 && (
                <div 
                  onClick={() => onNavigate('manager', 'push')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate('manager', 'push'); }}
                  className={`xl:col-span-3 h-[300px] xl:h-[328px] relative rounded-3xl overflow-hidden shadow-xl active:scale-[0.99] transition-all cursor-pointer border group ${
                    isLight ? 'border-[#d1dbd2]' : 'border-[#2a352c]'
                  }`}
                >
                  <PropertySlideshow properties={properties} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  
                  <div className="absolute bottom-0 start-0 end-0 p-6 flex justify-between items-end z-10 gap-4">
                    <div className={`text-start rounded-2xl px-6 py-4 shadow-lg ${
                      isLight
                        ? 'bg-white/95 backdrop-blur-sm border border-white/80'
                        : 'bg-[#0e150f]/85 backdrop-blur-md border border-white/10'
                    }`}>
                      <h3 className={`text-3xl font-black mb-0.5 tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {t.navigation.properties}
                      </h3>
                      <p className={`text-sm font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                        {propertiesCountLabel}
                      </p>
                    </div>
                    
                    <div className={`w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center shrink-0 keep-white-ink ${
                      isLight ? 'bg-[#2ecc71]' : 'bg-[#2ecc71]'
                    }`}>
                      <Building2 size={26} />
                    </div>
                  </div>
                </div>
              )}

              {/* Dashboard Bento Cards (aligned with production design) */}
              <div className={`${propertiesCount > 0 ? 'xl:col-span-2' : 'xl:col-span-5'} grid grid-cols-2 ${propertiesCount === 0 ? 'lg:grid-cols-4' : ''} gap-4`}>
                {/* Stats Card */}
                <button
                  type="button"
                  onClick={() => onNavigate('stats', 'push')}
                  className={`p-6 rounded-3xl border text-start transition-all active:scale-[0.98] flex flex-col justify-between cursor-pointer group min-h-[152px] ${
                    isLight
                      ? 'bg-white border-[#e5ebe5] hover:border-[#129c47] shadow-sm hover:shadow-md'
                      : 'bg-[#161d17] border-[#2a352c] hover:border-[#2ecc71]/70 shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-amber-50 text-amber-500 border-amber-200/80'
                        : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    }`}>
                      <PieChart size={22} />
                    </div>
                  </div>
                  <div>
                    <h4 className={`text-xl font-black tracking-tight mb-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.statsCardTitle}
                    </h4>
                    <p className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                      {t.dashboard.statsCardSubtitle}
                    </p>
                  </div>
                </button>

                {/* Contacts Card */}
                <button
                  type="button"
                  onClick={() => onNavigate('contacts', 'push')}
                  className={`p-6 rounded-3xl border text-start transition-all active:scale-[0.98] flex flex-col justify-between cursor-pointer group min-h-[152px] ${
                    isLight
                      ? 'bg-white border-[#e5ebe5] hover:border-[#129c47] shadow-sm hover:shadow-md'
                      : 'bg-[#161d17] border-[#2a352c] hover:border-[#2ecc71]/70 shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-teal-50 text-teal-600 border-teal-200/80'
                        : 'bg-teal-500/15 text-teal-400 border-teal-500/30'
                    }`}>
                      <Users size={22} />
                    </div>
                  </div>
                  <div>
                    <h4 className={`text-xl font-black tracking-tight mb-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.contactsCardTitle}
                    </h4>
                    <p className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                      {t.dashboard.contactsCardSubtitle}
                    </p>
                  </div>
                </button>

                {/* Tools Card */}
                <button
                  type="button"
                  onClick={handleOpenTools}
                  className={`p-6 rounded-3xl border text-start transition-all active:scale-[0.98] flex flex-col justify-between cursor-pointer group min-h-[152px] ${
                    isLight
                      ? 'bg-white border-[#e5ebe5] hover:border-[#129c47] shadow-sm hover:shadow-md'
                      : 'bg-[#161d17] border-[#2a352c] hover:border-[#2ecc71]/70 shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-rose-50 text-rose-500 border-rose-200/80'
                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    }`}>
                      <Wrench size={22} />
                    </div>
                  </div>
                  <div>
                    <h4 className={`text-xl font-black tracking-tight mb-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.toolsCardTitle}
                    </h4>
                    <p className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                      {t.dashboard.toolsCardSubtitle}
                    </p>
                  </div>
                </button>

                {/* Design Card */}
                <button
                  type="button"
                  onClick={() => onNavigate('design', 'push')}
                  className={`p-6 rounded-3xl border text-start transition-all active:scale-[0.98] flex flex-col justify-between cursor-pointer group min-h-[152px] ${
                    isLight
                      ? 'bg-white border-[#e5ebe5] hover:border-[#129c47] shadow-sm hover:shadow-md'
                      : 'bg-[#161d17] border-[#2a352c] hover:border-[#2ecc71]/70 shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-purple-50 text-purple-600 border-purple-200/80'
                        : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                    }`}>
                      <Palette size={22} />
                    </div>
                  </div>
                  <div>
                    <h4 className={`text-xl font-black tracking-tight mb-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.designCardTitle}
                    </h4>
                    <p className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                      {t.dashboard.designCardSubtitle}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Upcoming Maintenance Section (Next 14 days from today) */}
            <div>
              <h3 className={`text-2xl font-black mb-5 text-start tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'}`}>
                {t.dashboard.upcomingMaintenance || 'Upcoming Maintenance'}
              </h3>
              {next14DaysItems.length > 0 ? (
                <div className="space-y-3">
                  {next14DaysItems.slice(0, 6).map((item) => (
                    <button
                      key={`next14-desk-${item.id}`}
                      type="button"
                      onClick={() => handleUpcomingItemClick(item)}
                      className={`w-full p-5 rounded-2xl border flex items-center justify-between gap-4 text-start active:scale-[0.99] transition-all cursor-pointer group ${
                        isLight
                          ? 'bg-white hover:bg-[#f6f8f5] border-[#e2e8e2] shadow-sm'
                          : 'bg-[#161d17] hover:bg-[#1c261e] border-[#2a352c]'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                          isLight
                            ? 'bg-[#f4f6f4] text-[#129c47] border-[#e5ebe5]'
                            : 'bg-[#1a211b] text-[#2ecc71] border-[#2a352c]'
                        }`}>
                          {getItemIcon(item)}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-extrabold text-base tracking-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                            {item.propertyName}
                          </p>
                          <p className={`text-sm font-medium mt-0.5 truncate ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                            {item.title} • <span className={isLight ? 'text-amber-500 font-bold' : 'text-amber-400 font-bold'}>{item.dueDateStr}</span>
                          </p>
                        </div>
                      </div>
                      <div className={`p-2 shrink-0 transition-colors ${isLight ? 'text-[#465748] group-hover:text-[#129c47]' : 'text-[#98a899] group-hover:text-[#2ecc71]'}`}>
                        <ArrowRight size={20} className="rtl:rotate-180" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className={`flex flex-col items-center justify-center text-center p-8 border border-dashed rounded-2xl py-10 ${
                  isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#2a352c] bg-[#161d17]/60'
                }`}>
                  <Calendar size={28} className={`mb-2.5 ${isLight ? 'text-[#129c47]' : 'text-[#98a899]'}`} />
                  <p className={`text-sm font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                    {t.dashboard.noUpcoming14Days || t.dashboard.noUpcomingMaintenance || 'Nothing due in the next 14 days.'}
                  </p>
                </div>
              )}
            </div>

            {/* Net Cash Flow & Maintenance Panels */}
            <DashboardInsightsPanels
              properties={properties}
              tenants={tenants || []}
              onNavigate={onNavigate}
              onSelectPropertyTasks={onSelectPropertyTasks}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function AddTaskScreen({ onNavigate, onSave, initialTask, property, currentPhase, isDuplicating }: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onSave: (t: MilestoneTask) => void, 
  initialTask?: MilestoneTask | null,
  property?: Property | null,
  currentPhase?: 'planning' | 'work' | 'ready' | null,
  isDuplicating?: boolean
}) {
  const { language, isRTL } = useLanguage();
  const [name, setName] = useState(isDuplicating && initialTask ? `${initialTask.name} - Copy` : (initialTask?.name || ''));
  const [notes, setNotes] = useState(initialTask?.notes || '');
  const [reminderDate, setReminderDate] = useState<Date | null>(initialTask?.reminderDate ? new Date(initialTask.reminderDate) : null);
  const [dueDate, setDueDate] = useState<Date | null>(initialTask?.dueDate ? new Date(initialTask.dueDate) : null);
  const [completed, setCompleted] = useState<boolean>(isDuplicating ? false : (initialTask?.completed || false));
  const [isReminderPickerOpen, setIsReminderPickerOpen] = useState(false);
  const [isDueDatePickerOpen, setIsDueDatePickerOpen] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);

  const doSave = () => {
    onSave({
      id: (initialTask && !isDuplicating) ? initialTask.id : Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      notes: notes.trim(),
      reminderDate: reminderDate || null,
      dueDate: dueDate || null,
      completed: completed,
      notified: isDuplicating ? false : (initialTask?.notified || false)
    });
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (reminderDate && typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted') {
      setIsNotifModalOpen(true);
    } else {
      doSave();
    }
  };

  return (
    <div className={`h-full overflow-y-auto bg-[#0a110b] pb-40 no-scrollbar relative ${isRTL ? 'text-right' : 'text-left'}`}>
      <header className="fixed top-0 left-0 right-0 bg-[#0a110b]/80 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b border-[#1a211b]">
        <button 
          onClick={() => onNavigate('detail', 'push_back')}
          className={`absolute ${isRTL ? 'right-6' : 'left-6'} text-[#2ecc71] hover:bg-[#1a211b] p-2 rounded-full transition-colors active:scale-95`}
        >
          {isRTL ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
            <ListTodo size={20} />
          </div>
          <h1 className="text-xl font-bold text-[#2ecc71]">
            {isDuplicating 
              ? (language === 'he' ? 'שכפול משימה' : 'Duplicate Task') 
              : initialTask 
              ? (language === 'he' ? 'ערוך משימה' : 'Edit Task') 
              : (language === 'he' ? 'הוסף משימה' : 'Add Task')}
          </h1>
        </div>
      </header>

      {/* Mobile Layout (lg:hidden) */}
      <main className="px-6 pt-24 space-y-6 lg:hidden max-w-lg mx-auto pb-32">
        {property && (
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-4 flex items-center gap-3 shadow-md">
            {property.image ? (
              <img 
                src={property.image} 
                alt={property.name} 
                className="w-10 h-10 rounded-xl object-cover border border-[#2ecc71]/20 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-xl flex items-center justify-center text-[#2ecc71] shrink-0 font-bold">
                {property.type === 'apartment' ? <Building2 size={20} /> : <HomeIcon size={20} />}
              </div>
            )}
            <div className="text-left min-w-0 flex-1">
              <h4 className="text-sm font-bold text-white truncate">{property.name}</h4>
              <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-wider mt-0.5">
                {currentPhase === 'planning' 
                  ? (language === 'he' ? 'שלב התכנון' : 'PLANNING STAGE') 
                  : (currentPhase === 'ready' || property?.status === 'ready') 
                  ? (language === 'he' ? 'שלב מוכנים' : 'READY STAGE') 
                  : (language === 'he' ? 'שלב העבודה' : 'WORKING STAGE')}
              </p>
            </div>
          </div>
        )}

        {/* Task Name */}
        <section className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-5 space-y-3 shadow-xl">
          <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block pl-1">
            {language === 'he' ? 'מה צריך לבצע?' : 'What needs to be done?'}
          </label>
          <div className="relative">
            <input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 pr-12 text-white placeholder:text-[#3d4a3e] text-base font-bold focus:outline-none focus:border-[#2ecc71]/50 transition-colors" 
              placeholder={language === 'he' ? 'לדוגמה: תיאום בדיקת מעלית' : 'e.g. Schedule elevator maintenance'} 
            />
            {name && (
              <button 
                type="button"
                onClick={() => setName('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#3d4a3e]/20 rounded-full flex items-center justify-center text-[#869486] hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </section>

        {/* Task Notes */}
        <section className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-5 space-y-3 shadow-xl">
          <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block pl-1">
            {language === 'he' ? 'פרטים נוספים' : 'Additional Details'}
          </label>
          <div className="relative group">
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl p-4 text-[#dce5da] placeholder:text-[#3d4a3e] text-sm font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors h-28 resize-none" 
              placeholder={language === 'he' ? 'הוסף הנחיות ספציפיות, פרטי קשר או דרישות...' : 'Add specific instructions, contact info, or requirements...'} 
            />
          </div>
        </section>

        {/* Date / Time Reminders and due date */}
        <div className="space-y-4">
          <button 
            type="button"
            onClick={() => setIsReminderPickerOpen(true)}
            className="w-full bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-5 flex items-center justify-between group active:scale-[0.98] transition-all hover:border-[#2ecc71]/50 cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#3498db]/10 rounded-xl flex items-center justify-center text-[#3498db]">
                <Bell size={20} />
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <p className="text-white font-bold text-sm">
                  {reminderDate ? reminderDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הגדר תזכורת' : 'Set Reminder')}
                </p>
                <p className="text-[#869486] text-[9px] font-black uppercase tracking-widest mt-0.5">
                  {language === 'he' ? 'התראת פוש ואימייל' : 'Push notification & Email'}
                </p>
              </div>
            </div>
            {isRTL ? (
              <ChevronLeft size={18} className="text-[#3d4a3e]" />
            ) : (
              <ChevronRight size={18} className="text-[#3d4a3e]" />
            )}
          </button>

          <button 
            type="button"
            onClick={() => setIsDueDatePickerOpen(true)}
            className="w-full bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-5 flex items-center justify-between group active:scale-[0.98] transition-all hover:border-[#2ecc71]/50 cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                <Calendar size={20} />
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <p className="text-white font-bold text-sm">
                  {dueDate ? dueDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : (language === 'he' ? 'הגדר תאריך יעד' : 'Set Due Date')}
                </p>
                <p className="text-[#869486] text-[9px] font-black uppercase tracking-widest mt-0.5">
                  {language === 'he' ? 'תאריך יעד לפרויקט' : 'Project deadline marker'}
                </p>
              </div>
            </div>
            {isRTL ? (
              <ChevronLeft size={18} className="text-[#3d4a3e]" />
            ) : (
              <ChevronRight size={18} className="text-[#3d4a3e]" />
            )}
          </button>
        </div>

        {initialTask && (
          <button
            type="button"
            onClick={() => setCompleted(!completed)}
            className={`w-full text-left p-5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
              completed 
                ? 'bg-[#2ecc71]/10 border-[#2ecc71]/30' 
                : 'bg-[#121a14] border-[#2ece72]/30'
            }`}
          >
            <div className="text-left">
              <p className="text-white font-bold text-sm">
                {completed 
                  ? (language === 'he' ? 'המשימה הושלמה' : 'Task Completed') 
                  : (language === 'he' ? 'משימה פתוחה' : 'Task Incomplete')}
              </p>
              <p className="text-[#869486] text-[9px] font-black uppercase tracking-widest mt-0.5">
                {completed 
                  ? (language === 'he' ? 'המשימה סומנה כבוצעה' : 'Task is done') 
                  : (language === 'he' ? 'סמן משימה זו כבוצעה' : 'Mark this task as done')}
              </p>
            </div>
            <div className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-300 flex items-center ${completed ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/30'}`}>
              <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${completed ? (language === 'he' ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'}`} />
            </div>
          </button>
        )}

        <div className="pt-4 flex gap-4">
          <button 
            type="button"
            onClick={() => onNavigate('detail', 'push_back')}
            className="px-6 bg-[#1a211b] border border-[#3d4a3e]/30 text-white font-bold py-4 rounded-xl active:scale-95 transition-all text-sm animate-pulse"
          >
            {language === 'he' ? 'ביטול' : 'Cancel'}
          </button>
          <button 
            type="button"
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 bg-[#2ecc71] disabled:opacity-50 disabled:cursor-not-allowed text-[#005027] font-black py-4 rounded-xl shadow-lg shadow-[#2ecc71]/10 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Check size={18} strokeWidth={3} />
            <span>{language === 'he' ? 'שמור משימה' : 'Save Task'}</span>
          </button>
        </div>
      </main>

      {/* Desktop Layout (hidden lg:grid) - aligns with AddExpenseScreen's max-w-6xl structure */}
      <main className={`hidden lg:grid grid-cols-12 gap-8 px-10 py-8 pt-24 max-w-6xl mx-auto items-stretch ${isRTL ? 'text-right' : 'text-left'}`}>
        <div className="col-span-12 flex justify-between items-center mb-4">
          <div className={`flex items-center gap-4 ${isRTL ? 'text-right' : 'text-left'}`}>
            {property && (
              property.image ? (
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
              )
            )}
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white tracking-tight">
                  {initialTask 
                    ? (language === 'he' ? 'ערוך משימה' : 'Edit Task') 
                    : (language === 'he' ? 'הוסף משימה' : 'Add Task')}
                </h2>
                {property && (
                  <span className="px-2.5 py-1 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-full text-[10px] font-black tracking-wider text-[#2ecc71] uppercase">
                    {property.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#869486] font-semibold mt-1.5 flex items-center gap-1.5">
                <span>{language === 'he' ? 'הגדר פרטים, מועדים ונקודות פעולה למשימה זו.' : 'Configure details, deadlines and action points for this task.'}</span>
                {currentPhase && (
                  <>
                    <span className="text-[#3d4a3e]">|</span>
                    <span className="text-[#2ecc71] font-bold uppercase tracking-widest text-[10px]">
                      {currentPhase === 'planning' 
                        ? (language === 'he' ? 'שלב התכנון' : 'PLANNING STAGE') 
                        : (currentPhase === 'ready' || property?.status === 'ready') 
                        ? (language === 'he' ? 'שלב מוכנים' : 'READY STAGE') 
                        : (language === 'he' ? 'שלב העבודה' : 'WORKING STAGE')}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Left column - col-span-7 */}
        <div className="col-span-7 space-y-6 flex flex-col justify-between">
          {/* Card 1: Task Information */}
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 space-y-6 flex-1 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <ListTodo size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">
                {language === 'he' ? 'יעד ופרטי המשימה' : 'Task Goal & Details'}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
                  {language === 'he' ? 'מה צריך לבצע?' : 'What needs to be done?'}
                </label>
                <div className="relative">
                  <input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full bg-[#0a110b] border border-[#1a211b] rounded-xl p-4 ${isRTL ? 'pr-4 pl-12 text-right' : 'pr-12 pl-4 text-left'} text-white placeholder:text-[#3d4a3e] text-base font-bold focus:outline-none focus:border-[#2ecc71]/50 transition-colors`}
                    placeholder={language === 'he' ? 'לדוגמה: תיאום בדיקת מעלית' : 'e.g. Schedule elevator maintenance'}
                  />
                  {name && (
                    <button 
                      type="button"
                      onClick={() => setName('')}
                      className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 w-8 h-8 bg-[#3d4a3e]/20 rounded-full flex items-center justify-center text-[#869486] hover:text-white transition-colors`}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className={`space-y-2 pt-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                <label className={`text-[10px] font-black text-[#869486] uppercase tracking-widest block ${isRTL ? 'pr-1' : 'pl-1'}`}>
                  {language === 'he' ? 'פרטים נוספים / הערות' : 'Additional details / Notes'}
                </label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={language === 'he' ? 'פרט דרישות, רשימת ביצוע, הנחיות או פרטי קשר של ספק לפעולה זו...' : 'Specify checklist, requirements, instructions or vendor contact details for this action point...'}
                  className={`w-full bg-[#0a110b] border border-[#1a211b] rounded-xl p-4 min-h-[160px] text-[#dce5da] text-sm font-semibold placeholder:text-[#3d4a3e] focus:outline-none focus:border-[#2ecc71]/50 transition-colors resize-none ${isRTL ? 'text-right' : 'text-left'}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right column - col-span-5 */}
        <div className="col-span-5 space-y-6 flex flex-col justify-between">
          <div className={`bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 shadow-2xl space-y-6 flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#3498db] flex items-center justify-center">
                <Calendar size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#3498db] tracking-widest uppercase">
                {language === 'he' ? 'לוח זמנים וסטטוס' : 'Schedule & Status'}
              </span>
            </div>

            {/* Reminder Date Desktop capsule */}
            <div className="space-y-3">
              <label className={`text-[10px] font-black text-[#869486] uppercase tracking-widest block ${isRTL ? 'pr-1' : 'pl-1'}`}>
                {language === 'he' ? 'תזכורת' : 'Reminder'}
              </label>
              <button 
                type="button"
                onClick={() => setIsReminderPickerOpen(true)}
                className="w-full bg-[#0a110b] border border-[#1a211b] hover:border-[#2ecc71]/25 rounded-xl p-4.5 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#3498db]/10 rounded-lg flex items-center justify-center text-[#3498db]">
                    <Bell size={18} />
                  </div>
                  <span className="text-white font-bold text-sm">
                    {reminderDate ? reminderDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הגדר תזכורת' : 'Set Reminder')}
                  </span>
                </div>
                {isRTL ? (
                  <ChevronLeft size={16} className="text-[#3d4a3e] group-hover:text-white" />
                ) : (
                  <ChevronRight size={16} className="text-[#3d4a3e] group-hover:text-white" />
                )}
              </button>
            </div>

            {/* Due Date Desktop Capsule */}
            <div className="space-y-3">
              <label className={`text-[10px] font-black text-[#869486] uppercase tracking-widest block ${isRTL ? 'pr-1' : 'pl-1'}`}>
                {language === 'he' ? 'תאריך יעד' : 'Due Date'}
              </label>
              <button 
                type="button"
                onClick={() => setIsDueDatePickerOpen(true)}
                className="w-full bg-[#0a110b] border border-[#1a211b] hover:border-[#2ecc71]/25 rounded-xl p-4.5 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
                    <Calendar size={18} />
                  </div>
                  <span className="text-white font-bold text-sm">
                    {dueDate ? dueDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : (language === 'he' ? 'הגדר תאריך יעד' : 'Set Due Date')}
                  </span>
                </div>
                {isRTL ? (
                  <ChevronLeft size={16} className="text-[#3d4a3e] group-hover:text-white" />
                ) : (
                  <ChevronRight size={16} className="text-[#3d4a3e] group-hover:text-white" />
                )}
              </button>
            </div>

            {/* Completion Switch */}
            {initialTask && (
              <div className="pt-4 border-t border-[#1a211b] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {language === 'he' ? 'סטטוס משימה' : 'Task Status'}
                  </span>
                  <span className="text-[9px] font-black text-[#869486] uppercase tracking-widest mt-0.5">
                    {language === 'he' ? 'החלף מצב השלמה' : 'Toggle Completion'}
                  </span>
                </div>
                <button 
                  type="button"
                  onClick={() => setCompleted(!completed)}
                  className={`w-12 h-7 rounded-full transition-all relative flex items-center p-0.5 shadow-inner ${completed ? 'bg-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/30'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-all shadow-md ${completed ? (language === 'he' ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`} />
                </button>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button 
              type="button"
              onClick={() => onNavigate('detail', 'push_back')}
              className="px-8 bg-[#1a211b] hover:bg-[#252f26] border border-[#3d4a3e]/30 text-white font-bold py-4 rounded-xl active:scale-95 transition-all text-sm cursor-pointer"
            >
              {language === 'he' ? 'ביטול' : 'Cancel'}
            </button>
            <button 
              type="button"
              onClick={handleSave}
              disabled={!name.trim()}
              className="flex-1 bg-[#2ecc71] hover:bg-[#27ae60] disabled:opacity-50 disabled:cursor-not-allowed text-[#005027] font-black py-4 rounded-xl shadow-lg shadow-[#2ecc71]/10 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              <Check size={18} strokeWidth={3} />
              <span>{language === 'he' ? 'שמור משימה' : 'Save Task'}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Full Date & Time Picker */}
      <AnimatePresence>
        {isReminderPickerOpen && (
          <div key="expensescreens-div-l2845" className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsReminderPickerOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121a14] rounded-2xl border border-[#3d4a3e]/30 p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#3498db]/10 rounded-xl flex items-center justify-center text-[#3498db]">
                    <Calendar size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {language === 'he' ? 'בחר מועד תזכורת' : 'Select Time'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsReminderPickerOpen(false)}
                  className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1">
                    {language === 'he' ? 'תאריך ושעה' : 'Date & Time'}
                  </label>
                  <div className="relative">
                    <input 
                      type="datetime-local"
                      value={reminderDate ? new Date(reminderDate.getTime() - reminderDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          setReminderDate(new Date(val));
                        } else {
                          setReminderDate(null);
                        }
                      }}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl p-5 text-white font-bold focus:outline-none focus:border-[#3498db]/50 transition-colors [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    onClick={() => {
                      const d = new Date();
                      d.setHours(d.getHours() + 1);
                      setReminderDate(d);
                    }}
                    className="bg-[#1a211b] border border-[#3d4a3e]/20 p-4 rounded-xl text-xs font-bold text-[#dce5da] hover:border-[#3498db]/50 transition-all"
                  >
                    {language === 'he' ? '+שעה אחת' : '+1 Hour'}
                  </button>
                  <button 
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() + 1);
                      d.setHours(9, 0, 0, 0);
                      setReminderDate(d);
                    }}
                    className="bg-[#1a211b] border border-[#3d4a3e]/20 p-4 rounded-xl text-xs font-bold text-[#dce5da] hover:border-[#3498db]/50 transition-all"
                  >
                    {language === 'he' ? 'מחר ב-09:00' : 'Tomorrow 9AM'}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[#1a211b] flex gap-3">
                <button 
                  onClick={() => {
                    setReminderDate(null);
                    setIsReminderPickerOpen(false);
                  }}
                  className="flex-1 py-4 rounded-2xl bg-[#1a211b] text-[#e74c3c] font-bold text-sm active:scale-95 transition-all"
                >
                  {language === 'he' ? 'נקה' : 'Clear'}
                </button>
                <button 
                  onClick={() => setIsReminderPickerOpen(false)}
                  className="flex-1 py-4 rounded-2xl bg-[#3498db] text-white font-bold text-sm active:scale-95 transition-all shadow-lg shadow-[#3498db]/20"
                >
                  {language === 'he' ? 'הגדר' : 'Set'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <UnifiedDatePickerModal
        isOpen={isDueDatePickerOpen}
        onClose={() => setIsDueDatePickerOpen(false)}
        selectedDate={dueDate}
        onChange={(newDate) => setDueDate(newDate)}
        language={language}
        title={language === 'he' ? 'בחר תאריך יעד' : 'Select Due Date'}
      />

      <NotificationPermissionModal
        isOpen={isNotifModalOpen}
        onClose={() => {
          setIsNotifModalOpen(false);
          doSave();
        }}
        onGranted={() => {
          setIsNotifModalOpen(false);
          doSave();
        }}
      />
    </div>
  );
}


export { AddExpenseScreen, AddBillScreen, Dashboard, AddTaskScreen };
