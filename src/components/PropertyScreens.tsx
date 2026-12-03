
import { Map, useMapsLibrary } from '@vis.gl/react-google-maps';
import { PropertyReadyView, PropertyPhaseView } from './PropertyViews';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { auth, logAnalyticsEvent } from '../lib/firebase';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, Wrench, FileText, CheckCircle2, ChevronRight, Plus, 
  ExternalLink, Calendar, Paperclip, Search, Sparkles, Filter, 
  Phone, Mail, MapPin, CreditCard, Clock, ShieldCheck, 
  TrendingUp, TrendingDown, Trash2, Edit3, Edit2, X, Upload, Check, AlertCircle, Info, Lock, Crown, ArrowLeft,
  Bot, LayoutDashboard, PlusCircle, ClipboardList, Users, Settings, Key, Compass,
  ChevronLeft, MoreVertical, Flag, CircleDollarSign, ReceiptText, Wallet, Palette, BrainCircuit,
  Building2, PieChart, Construction, Home as HomeIcon, UserCircle, Bell, BellOff, User, Wand2,
  HelpCircle, PencilRuler, BarChart3, Pencil, Contact, Activity, CloudLightning, Briefcase, Store,
  Archive, Layers, MessagesSquare, MessageSquare, Copy, Zap, Droplet, Wifi, Flame,
  Tv, Video, Camera, Navigation2, Locate, Minus, LandPlot, Save, CheckSquare, Square,
  ChevronDown, ChevronUp, GripVertical, BookOpen, UserPlus, Link, Smartphone, Image as ImageIcon,
  Eye, EyeOff, Download, Share2, ThumbsUp, ThumbsDown, Heart, Tag, Loader2, RefreshCw,
  ArrowDownUp, ArrowRightLeft, ArrowLeftRight, Maximize2, UserCheck, Fingerprint, History,
  ArrowUpDown, Banknote, Receipt, ListTodo, Milestone as MilestoneIcon, Play, LogOut,
  Smartphone as PhoneIcon, Fingerprint as BioIcon, Calculator, Repeat, Scale, PenTool,
  Coins, Percent, ArrowRight, LineChart, File as FileIcon, Star, Database, Grid, List,
  ArrowUpRight, Sliders, Send, Hammer, Volume2, VolumeX, Sun, Moon, Radar, Mic, MicOff,
  Radio, Hourglass, FileSpreadsheet, FileSignature, Home, Ruler, Box, UploadCloud
} from 'lucide-react';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, LabelList, PieChart as RePieChart, Pie, Legend 
} from 'recharts';
import { useLanguage } from '../lib/LanguageContext';
import { 
  Screen, TransitionDirection, Property, Bill, AppDocument, SupplierFile, SupplierService, 
  TenantFile, Tenant, AppImage, MilestoneTask, MilestoneReminder, MilestoneExpense, 
  MilestoneContact, Milestone, UserProfile, NavigationState, CSVValidationResult, DropdownOption,
  PropertyFloorPlan, PropertyFile
} from '../types';
import { FloorPlan3DViewer } from './FloorPlan3DViewer';
import { DocumentPreviewModal, PreviewableDocument } from './DocumentPreviewModal';
import { saveFileToStorage, deleteFileFromStorage, downloadFile, formatByteSize, getFileDataUrl } from '../lib/fileStorage';
import { CustomDropdown } from './CustomDropdown';
import { UnifiedDatePickerModal } from './UnifiedDatePickerModal';
import { ExpenseCSVGuideTooltip } from './ExpenseCSVGuideTooltip';
import { PropertyCSVGuideTooltip } from './PropertyCSVGuideTooltip';
import { VideoTutorialModal } from './VideoTutorialModal';
import RemindersDrawer from './RemindersDrawer';
import { AdNative } from './AdNative';
import { AdInterstitial } from './AdInterstitial';
import { isDemoPropertyItem } from '../utils/demoProperty';
import { GuestAdCard } from './GuestAdCard';
import { BillingScreen } from './BillingScreen';
import { BlogsScreen } from './BlogsScreen';
import { BlogArticleScreen } from './BlogArticleScreen';
import { BlogArticle } from '../data/blogData';
import { formatToDDMMYYYY, getRecurringIntervalLabel, cleanAndParseAmount, parseCsvDate, parseCSVLine, getUniqueSuppliers, createNewSupplierFromCsv, validateAndParseCSV } from '../utils/csvHelpers';
import { getPredefinedCategoryLabel, PREDEFINED_PROFESSIONS_LIST, getPredefinedProfessionLabel, getProfessionIcon, getPredefinedCategories } from '../utils/categoryHelpers';
import { checkIsPremiumActive, getContactConnectedProperties, getTenantPayments, deduplicateTenants, getPropertyNetIncome, getBillOccurrences, getNextPaymentDate } from '../utils/tenantHelpers';
import { GOOGLE_MAPS_API_KEY, hasValidMapsKey, PROPERTY_COLORS, PropertyMarkers, PropertyMap, PreviewMap, PropertyMarker, MapSetupSplash } from './PropertyMapMarkers';
import { AppLogo, AppWordmark } from './AppLogo';
import { SplashScreen } from './SplashScreen';
import { AboutScreen } from './AboutScreen';
import { LanguageSettingsScreen } from './LanguageSettingsScreen';
import { AddTenantScreen } from './AddTenantScreen';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { compressImage, compressObjectImages } from '../lib/imageCompressor';
import { adService } from '../services/adService';
import { ConfettiCanvas } from './ConfettiCanvas';
import { DesktopPropertiesView } from './DesktopPropertiesView';
import { ProCsvUpgradeModal } from './ProCsvUpgradeModal';
import { 
  canUserImportCsv, 
  recordSuccessfulFreeCsvImport,
  parsePropertiesFromCSV 
} from '../utils/propertyCsvImporter';
import { NotificationPermissionModal } from './NotificationPermissionModal';
import { FCMSettingsPanel } from './FCMSettingsPanel';
import { ServicesSearchDrawer } from './ServicesSearchDrawer';
import { TenantsRadarDrawer } from './TenantsRadarDrawer';
import { SmartDocsDrawer } from './SmartDocsDrawer';
import { MobileAppNotificationBanner } from './MobileAppNotificationBanner';
import { OfflineNotificationBanner } from './OfflineNotificationBanner';
import { PLReportDrawer } from './PLReportDrawer';
import { Navigation, AIChatWidget, PropertyListItem, CurrencyFlag, YieldDrawer, CurrencyDrawer, CalculatorDrawer, GenericDrawer, InputGroup } from "./LegacyHelpers";
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from "../lib/avatar";
import { getContractTemplate } from '../services/contractTemplates';
import { getCachedContract, setCachedContract } from '../services/contractCache';
import { generateContractPDFBlob } from '../services/pdfService';
import { ContractPdfViewer } from './ContractPdfViewer';
import { normalizeCurrencyCode } from '../services/currencyService';

function PropertiesManager({ 
  onNavigate, 
  properties, 
  tenants,
  onEdit, 
  onSelect,
  onDelete,
  onSaveProperty,
  onUpdateProperty,
  userProfile,
  onNavigateToStatsBottom,
  onNavigateToStatsRevenue,
  onSelectPropertyTasks,
  onSelectTask,
  onStartTutorial,
  draggedPropertyId,
  handlePropertyDragStart,
  handlePropertyDragOver,
  handlePropertyDragEnd,
  handlePropertyMove,
  setProperties,
  onRestoreProperties
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  properties: Property[],
  tenants: Tenant[],
  onEdit: (p: Property) => void,
  onSelect: (p: Property, phase?: 'planning' | 'work' | 'ready') => void,
  onDelete: (p: Property) => void,
  onSaveProperty?: (p: Property) => void,
  onUpdateProperty?: (p: Property) => void,
  userProfile?: UserProfile,
  onNavigateToStatsBottom?: () => void,
  onNavigateToStatsRevenue?: () => void,
  onSelectPropertyTasks?: (p: Property) => void,
  onSelectTask?: (p: Property, task: any) => void,
  onStartTutorial?: () => void,
  draggedPropertyId?: string | null,
  handlePropertyDragStart?: (e: React.DragEvent, id: string) => void,
  handlePropertyDragOver?: (e: React.DragEvent, id: string) => void,
  handlePropertyDragEnd?: () => void,
  handlePropertyMove?: (id: string, direction: 'up' | 'down') => void,
  setProperties?: React.Dispatch<React.SetStateAction<Property[]>>,
  onRestoreProperties?: () => void
}) {
  const { currency: globalCurrency, theme, language, isRTL } = useLanguage();
  const isLight = theme === 'light';

  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedPropertyId, setHighlightedPropertyId] = useState<string | null>(null);

  useEffect(() => {
    (window as any).__highlightPropertyInList = (propId: string) => {
      setHighlightedPropertyId(propId);
      setTimeout(() => {
        setHighlightedPropertyId(null);
      }, 4500);
    };
    return () => {
      delete (window as any).__highlightPropertyInList;
    };
  }, []);

  const hasPropertiesMobile = properties.length > 0;
  const filteredPropertiesMobile = properties.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isGuestUser = Boolean(
    auth?.currentUser?.isAnonymous ||
    (userProfile as any)?.isGuest ||
    userProfile?.email === 'guest@propertygenius.ai' ||
    auth?.currentUser?.email === 'guest@propertygenius.ai' ||
    !userProfile?.email ||
    userProfile?.name === 'Guest Explorer'
  );

  const isPro = checkIsPremiumActive(userProfile);
  const [showProUpgradeModal, setShowProUpgradeModal] = useState(false);
  const [showImportToast, setShowImportToast] = useState(false);
  const [importCount, setImportCount] = useState(0);

  const handleCSVImport = () => {
    // If free user already has 1 or more properties in the list, block and present the upgrade dialog
    if (!canUserImportCsv(isPro, userProfile?.email, properties.length)) {
      setShowProUpgradeModal(true);
      return;
    }

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv';
    fileInput.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (!text) return;

        const currentUserId = auth?.currentUser?.uid || userProfile?.email || 'user';
        const { validProperties, errors, missingHeaders } = parsePropertiesFromCSV(text, currentUserId, language);

        if (missingHeaders && missingHeaders.length > 0) {
          const msg = language === 'he' 
            ? `שגיאה בפורמט קובץ ה-CSV: עמודות חובה חסרות: ${missingHeaders.join(', ')}`
            : `Invalid CSV format: Missing mandatory header fields: ${missingHeaders.join(', ')}`;
          alert(msg);
          return;
        }

        if (errors.length > 0 && validProperties.length === 0) {
          const errorMsg = language === 'he'
            ? `לא ניתן היה לקרוא את קובץ ה-CSV:\n${errors.join('\n')}`
            : `Could not parse CSV file:\n${errors.join('\n')}`;
          alert(errorMsg);
          return;
        }

        if (errors.length > 0) {
          const errorMsg = language === 'he'
            ? `נמצאו שגיאות בחלק מהשורות:\n${errors.join('\n')}\n\nנכסים תקינים ייובאו בכל זאת.`
            : `Errors found in some rows:\n${errors.join('\n')}\n\nValid properties will still be imported.`;
          alert(errorMsg);
        }

        if (validProperties.length > 0) {
          // If free user, they can import up to 1 property on the free plan
          let toImport = validProperties;
          if (!isPro && validProperties.length > 1) {
            toImport = [validProperties[0]];
            const notice = language === 'he'
              ? `בתוכנית החינמית ניתן לייבא ולנהל נכס 1 בלבד. הנכס הראשון '${validProperties[0].name}' יובא בהצלחה! שדרגו ל-PRO לייבוא של כל שאר הנכסים.`
              : `On the Free plan, you can manage 1 property. The first property '${validProperties[0].name}' was imported! Upgrade to PRO to import all remaining properties in bulk.`;
            alert(notice);
          }

          if (onSaveProperty) {
            toImport.forEach((prop) => {
              prop.ownerId = currentUserId;
              prop.isUserCreated = true;
              prop.isGenuine = true;
              prop.imported = true;
              (onSaveProperty as any)(prop, true, true);
            });
            setImportCount(toImport.length);
            setShowImportToast(true);
            setTimeout(() => setShowImportToast(false), 5000);
          }

          if (!isPro) {
            recordSuccessfulFreeCsvImport(userProfile?.email);
          }
        } else {
          const noValidMsg = language === 'he'
            ? 'לא נמצאו נכסים תקינים לייבוא בקובץ.'
            : 'No valid properties found in the file to import.';
          alert(noValidMsg);
        }
      };
      reader.readAsText(file);
    };
    fileInput.click();
  };

  const getPropCurrencySymbol = (prop: Property) => {
    const propCurrency = prop.currency || globalCurrency || 'USD ($)';
    const match = propCurrency.match(/\(([^)]+)\)/);
    return match ? match[1] : '$';
  };

  return (
    <div className={`h-full w-full overflow-hidden ${isLight ? 'bg-[#f6f8f5]' : 'bg-[#0a0f0b]'}`}>
      
      {/* ========================================================== */}
      {/* MOBILE & TABLET LAYOUT (<lg) — Unaltered, highly polished */}
      {/* ========================================================== */}
      <div 
        className={`lg:hidden h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-44`}
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <header className={`fixed top-0 left-0 right-0 h-16 flex items-center justify-center px-6 z-50 border-b ${
          isLight 
            ? 'bg-white border-[#d1dbd2]' 
            : 'bg-[#0e150f] border-[#3d4a3e]/30'
        }`}>
          <button 
            onClick={() => onNavigate('dashboard', 'push_back')}
            className={`absolute ${isRTL ? 'right-6' : 'left-6'} text-[#2ECC71] p-2 ${isLight ? 'hover:bg-slate-100' : 'hover:bg-[#1a211b]'} rounded-full transition-colors active:scale-95`}
          >
            {isRTL ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
          </button>
          <div className="flex items-center justify-center" dir="ltr">
            <AppWordmark height={24} />
          </div>
        </header>

        <main className="pt-24 px-6 max-w-lg mx-auto pb-16">
          <div className="mb-6 flex justify-between items-end">
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <h2 className={`text-[32px] font-bold tracking-tight leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {language === 'he' ? 'ניהול נכסים' : 'Property Manager'}
              </h2>
              <p className={`text-base font-semibold mt-1 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                {hasPropertiesMobile 
                  ? (language === 'he' ? `מנהל/ת ${properties.length} נכסים` : `Managing ${properties.length} units`) 
                  : (language === 'he' ? 'נהל/י את הפורטפוליו שלך' : 'Manage your portfolio')}
              </p>
            </div>
            {hasPropertiesMobile && (
              <div className="flex items-center gap-2">
                <PropertyCSVGuideTooltip language={language} />
                <button
                  onClick={handleCSVImport}
                  className={`p-3 rounded-full border transition-all active:scale-95 flex items-center justify-center cursor-pointer ${
                    isLight
                      ? 'bg-white border-emerald-500 hover:bg-emerald-50 text-emerald-900 shadow-sm'
                      : 'bg-white/5 border-white/10 text-[#dce5da] hover:bg-white/10'
                  }`}
                  title={language === 'he' ? 'ייבוא מקובץ CSV' : 'Import from CSV'}
                  aria-label={language === 'he' ? 'ייבוא מקובץ CSV' : 'Import from CSV'}
                >
                  <Upload size={18} className={isLight ? 'text-emerald-700' : 'text-[#869486]'} strokeWidth={2.5} />
                </button>
                <button 
                  onClick={() => {
                    logAnalyticsEvent('click_add_new_property', { source: 'mobile_header' });
                    onNavigate('add', 'slide_up');
                  }}
                  className="bg-[#2ecc71]/10 text-[#2ecc71] p-3 rounded-full hover:bg-[#2ecc71]/20 transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                  title={language === 'he' ? 'הוספת נכס' : 'Add New Property'}
                  aria-label={language === 'he' ? 'הוספת נכס' : 'Add New Property'}
                >
                  <Plus size={24} />
                </button>
              </div>
            )}
          </div>

          {hasPropertiesMobile && (
            <div className="mb-8 space-y-4">
               {/* Search Component */}
               <div className="relative group">
                 <div className={`absolute inset-y-0 ${isRTL ? 'right-4' : 'left-4'} flex items-center pointer-events-none text-[#869486]`}>
                   <Search size={20} />
                 </div>
                 <input 
                   type="text" 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   placeholder={language === 'he' ? 'חיפוש לפי שם או עיר...' : 'Search by name or city...'}
                   className={`w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 ${isRTL ? 'pr-12 pl-12 text-right' : 'pl-12 pr-12 text-left'} text-white placeholder:text-[#869486] focus:outline-none focus:border-[#2ecc71]/50 transition-colors`}
                 />
                 {searchQuery && (
                   <button 
                     onClick={() => setSearchQuery('')}
                     className={`absolute inset-y-0 ${isRTL ? 'left-4' : 'right-4'} flex items-center text-[#869486] hover:text-white`}
                   >
                     <Check size={16} className="rotate-45" />
                   </button>
                 )}
               </div>

                {/* Portfolio Map View */}
                <section className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#1a211b] border border-[#3d4a3e]/30 shadow-2xl">
                  {!hasValidMapsKey ? (
                    <MapSetupSplash />
                  ) : (
                    <div className="w-full h-full">
                      <Map
                        defaultCenter={{ lat: 31.5, lng: 34.7 }}
                        defaultZoom={3}
                        mapId="PROPERTY_GENIUS_MAP"
                        mapTypeId="roadmap"
                        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                        disableDefaultUI
                      >
                        <PropertyMap properties={filteredPropertiesMobile} />
                      </Map>
                    </div>
                  )}
                 
                 {/* Active Listings Badge */}
                 <div className={`absolute bottom-4 ${isRTL ? 'right-4' : 'left-4'} bg-[#1a211b]/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[#3d4a3e] flex items-center gap-2 z-10 shadow-lg pointer-events-none`}>
                   <div className="w-2 h-2 rounded-full bg-[#2ecc71] animate-pulse"></div>
                   <span className="text-[12px] font-bold text-white tracking-wide">
                     {filteredPropertiesMobile.length} {filteredPropertiesMobile.length === 1 ? (language === 'he' ? 'תוצאה' : 'Showing') : (language === 'he' ? 'תוצאות' : 'Results')}
                   </span>
                 </div>
               </section>
            </div>
          )}

          {!hasPropertiesMobile ? (
            <div className="space-y-6 pb-12">
              {/* Empty State Card */}
              <div className={`rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
                isLight 
                  ? 'bg-white shadow-xl shadow-slate-200/50' 
                  : 'bg-[#1a211b] shadow-2xl'
              }`}>
                <div className={`w-full max-w-[240px] aspect-square rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden group select-none transition-colors ${
                  isLight 
                    ? 'bg-white border border-slate-200/80 shadow-inner' 
                    : 'bg-gradient-to-b from-[#2f372f]/20 to-[#0e150f]/60'
                }`}>
                  {!isLight && (
                    <>
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2d21_1px,transparent_1px),linear-gradient(to_bottom,#1f2d21_1px,transparent_1px)] bg-[size:24px_24px] opacity-15"></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e150f] to-transparent"></div>
                    </>
                  )}
                  
                  <div className="relative z-10 flex flex-col items-center transform scale-[0.83] origin-center">
                    <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-2 sm:mb-3">
                      <div className="absolute inset-0 bg-[#2ecc71]/10 rounded-full animate-[ping_3s_ease-in-out_infinite] opacity-35"></div>
                      <div className="absolute inset-3 bg-[#2ecc71]/10 rounded-full border border-[#2ecc71]/10"></div>
                      
                      <div className="relative transition-all duration-500 scale-100 group-hover:scale-105 filter drop-shadow-[0_15px_35px_rgba(46,204,113,0.35)]">
                        <AppLogo size={100} isCircle={true} />
                      </div>
                    </div>

                    <div dir="ltr" className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center justify-center select-none">
                      <span className={isLight ? 'text-[#1D3659]' : 'text-white'}>Key</span>
                      <span className="text-[#62C976]">Collect</span>
                    </div>
                  </div>
                </div>

                <h3 className={`text-2xl font-bold mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {language === 'he' ? 'הפורטפוליו שלך ריק' : 'No Properties Yet'}
                </h3>
                <p className={`text-sm font-semibold max-w-[280px] leading-relaxed mb-6 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                  {language === 'he' 
                    ? 'התחילו את בניית הפורטפוליו שלכם ע״י הוספת הנכס הראשון' 
                    : 'Start building your portfolio by adding your first property.'}
                </p>

                <button 
                  onClick={() => {
                    logAnalyticsEvent('click_add_new_property', { source: 'mobile_empty_state' });
                    onNavigate('add', 'slide_up');
                  }}
                  className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-bold py-4 sm:py-5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#2ecc71]/10 cursor-pointer"
                >
                  <Plus size={24} strokeWidth={3} />
                  <span className="text-lg">
                    {language === 'he' ? 'הוספת נכס' : 'Add New Property'}
                  </span>
                </button>

                <div className="flex items-center gap-2 w-full mt-3">
                  <button 
                    onClick={handleCSVImport}
                    className={`flex-1 py-3.5 sm:py-4 px-4 rounded-xl font-bold flex items-center justify-center gap-2 border-2 transition-all active:scale-[0.98] cursor-pointer text-base leading-none ${
                      isLight
                        ? 'bg-white border-emerald-500 hover:bg-emerald-50 text-emerald-950 shadow-md shadow-emerald-500/10'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-[#dce5da]'
                    }`}
                  >
                    <Upload size={18} className={isLight ? 'text-emerald-700' : 'text-[#869486]'} strokeWidth={2.5} />
                    <span>{language === 'he' ? 'ייבוא מקובץ CSV' : 'Import from CSV'}</span>
                  </button>
                  <PropertyCSVGuideTooltip language={language} />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-32">
              <section className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <h3 className={`text-2xl font-bold ${isLight ? 'text-slate-900' : 'text-white'} tracking-tight leading-tight`}>
                    {language === 'he' ? 'נכסים בפורטפוליו' : 'Portfolio Items'}
                  </h3>
                  <span className="text-sm font-bold text-[#869486] font-mono">
                    {language === 'he' ? `${filteredPropertiesMobile.length} נמצאו` : `${filteredPropertiesMobile.length} found`}
                  </span>
                </div>
                
                {filteredPropertiesMobile.length > 0 ? (
                  <div className="space-y-4">
                    {filteredPropertiesMobile.map((prop, index) => {
                      const netIncome = getPropertyNetIncome(prop, tenants || []);
                      const isPropHighlighted = highlightedPropertyId === prop.id;
                      return (
                        <React.Fragment key={`mobprop-${prop.id || index}-${index}`}>
                          <div 
                            id={`property-${prop.id}`} 
                            className={`transition-all duration-500 rounded-2xl ${
                              isPropHighlighted 
                                ? (isLight 
                                    ? 'ring-4 ring-[#129c47]/50 shadow-[0_0_25px_rgba(18,156,71,0.35)] scale-[1.02]' 
                                    : 'ring-4 ring-[#2ecc71]/60 shadow-[0_0_25px_rgba(46,204,113,0.45)] scale-[1.02]')
                                : ''
                            } ${draggedPropertyId === prop.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#2ecc71]' : ''}`}
                          >
                            <PropertyListItem 
                              isHighlighted={isPropHighlighted}
                              onClick={() => onSelect(prop)} 
                              onStatusClick={(phase) => {
                                if (phase === 'planning' || phase === 'work' || phase === 'ready') {
                                  onSelect(prop, phase);
                                } else {
                                  onSelect(prop);
                                }
                              }}
                              title={prop.name} 
                              addr={prop.address} 
                              type={prop.type}
                              status={prop.status}
                              img={prop.image || undefined}
                              icon={!prop.image ? (prop.type === 'apartment' ? <Building2 size={32} /> : <HomeIcon size={32} />) : undefined}
                              onEdit={() => onEdit(prop)}
                              isEditDisabled={!isPro && isGuestUser && isDemoPropertyItem(prop)}
                              onDelete={() => onDelete(prop)}
                              netIncome={netIncome}
                              currencySymbol={getPropCurrencySymbol(prop)}
                              onDragStart={(e) => handlePropertyDragStart(e, prop.id)}
                              onDragOver={(e) => handlePropertyDragOver(e, prop.id)}
                              onDragEnd={handlePropertyDragEnd}
                              onMoveUp={() => handlePropertyMove(prop.id, 'up')}
                              onMoveDown={() => handlePropertyMove(prop.id, 'down')}
                              canMoveUp={index > 0}
                              canMoveDown={index < filteredPropertiesMobile.length - 1}
                            />
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center text-center opacity-60">
                     <Search size={48} className="text-[#3d4a3e] mb-4" />
                     <p className="text-[#869486] font-semibold">
                       {language === 'he' ? `לא נמצאו תוצאות עבור "${searchQuery}"` : `No results for "${searchQuery}"`}
                     </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </main>

        <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden font-sans">
          <Navigation active="properties" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* ========================================================== */}
      {/* DESKTOP SUITE RENDERING                                    */}
      {/* ========================================================== */}
      <div className="hidden lg:block h-full w-full">
        <DesktopPropertiesView 
          onNavigate={onNavigate}
          properties={properties}
          tenants={tenants}
          onEdit={onEdit}
          onSelect={onSelect}
          onDelete={onDelete}
          onSaveProperty={onSaveProperty}
          onUpdateProperty={onUpdateProperty}
          userProfile={userProfile}
          onNavigateToStatsBottom={onNavigateToStatsBottom}
          onNavigateToStatsRevenue={onNavigateToStatsRevenue}
          onSelectPropertyTasks={onSelectPropertyTasks}
          onSelectTask={onSelectTask}
          onStartTutorial={onStartTutorial}
          onReorderProperties={(reordered) => {
            setProperties(reordered);
            safeLocalStorageSetItem('property_genius_properties_order', JSON.stringify(reordered.map(p => p.id)));
          }}
          onRestoreProperties={onRestoreProperties}
        />
      </div>

      {/* CSV Import Toast Notification for Mobile */}
      <AnimatePresence>
        {showImportToast && (
          <motion.div 
            key="mobile-import-toast"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className={`fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 rounded-2xl px-5 py-4 flex items-center justify-between gap-3 z-[9999] shadow-2xl backdrop-blur-md transition-all ${
              isLight
                ? 'bg-white/98 border-2 border-emerald-400 text-emerald-950 shadow-[0_16px_36px_rgba(16,185,129,0.2)]'
                : 'bg-[#122216]/95 border border-[#2ece72]/40 text-white shadow-[0_12px_40px_rgba(46,204,113,0.22)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                isLight
                  ? 'bg-emerald-500 text-white'
                  : 'bg-[#2ece72] text-[#0e1410]'
              }`}>
                <Check size={18} strokeWidth={3} />
              </div>
              <div>
                <p className={`font-black text-[14px] tracking-tight leading-snug ${
                  isLight ? 'text-emerald-950' : 'text-white'
                }`}>
                  {language === 'he' ? 'הייבוא הושלם בהצלחה' : 'Import Successful'}
                </p>
                <p className={`text-[12px] font-semibold mt-0.5 leading-tight ${
                  isLight ? 'text-emerald-800' : 'text-[#869486]'
                }`}>
                  {language === 'he' 
                    ? `${importCount} נכסים יובאו בהצלחה מקובץ ה-CSV.` 
                    : `${importCount} properties imported from CSV file.`
                  }
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowImportToast(false)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isLight 
                  ? 'text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/70' 
                  : 'text-[#869486] hover:text-white hover:bg-white/10'
              }`}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pro CSV Upgrade Plan Modal for Mobile */}
      <ProCsvUpgradeModal
        isOpen={showProUpgradeModal}
        onClose={() => setShowProUpgradeModal(false)}
        onUpgrade={() => onNavigate('billing', 'push')}
        language={language}
        theme={theme}
        isRTL={isRTL}
      />

    </div>
  );
}

const PROPERTY_FILES_I18N = {
  en: {
    title: 'PROPERTY DOCUMENTS & FILES',
    dropzoneTitle: 'Upload documents, spreadsheets or images',
    dropzoneSubtitle: 'Drag & drop files here, or click to browse',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, Images • Max 3MB',
    uploading: 'Uploading file...',
    preview: 'Preview file',
    download: 'Download file',
    delete: 'Delete file',
    countBadge: (n: number) => `${n} ${n === 1 ? 'file' : 'files'} attached`,
    unsupportedFormat: (name: string) => `File "${name}" is not supported. Allowed: PDF, DOCX, XLS, CSV, TXT, PNG, JPG.`,
    sizeExceeded: (name: string, size: string) => `File "${name}" (${size}) exceeds the maximum 3MB limit.`,
    deleteConfirmTitle: 'Delete Document?',
    deleteConfirmMessage: (name: string) => `Are you sure you want to delete "${name}"? This file will be permanently removed.`,
    confirmDelete: 'Delete',
    cancel: 'Cancel'
  },
  he: {
    title: 'מסמכים וקבצי הנכס',
    dropzoneTitle: 'העלאת מסמכים, גיליונות או תמונות לנכס',
    dropzoneSubtitle: 'גרור ושחרר קבצים לכאן, או לחץ לבחירה',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, תמונות • מקסימום 3MB',
    uploading: 'מעלה קובץ...',
    preview: 'תצוגה מקדימה',
    download: 'הורד קובץ',
    delete: 'מחק קובץ',
    countBadge: (n: number) => `${n} ${n === 1 ? 'קובץ מצורף' : 'קבצים מצורפים'}`,
    unsupportedFormat: (name: string) => `הקובץ "${name}" אינו נתמך. קבצים נתמכים: PDF, DOCX, XLS, CSV, TXT, PNG, JPG.`,
    sizeExceeded: (name: string, size: string) => `הקובץ "${name}" (${size}) חורג ממגבלת 3MB המקסימלית.`,
    deleteConfirmTitle: 'למחוק את המסמך?',
    deleteConfirmMessage: (name: string) => `האם אתה בטוח שברצונך למחוק את "${name}"? הקובץ יוסר לצמיתות.`,
    confirmDelete: 'מחק',
    cancel: 'ביטול'
  },
  ru: {
    title: 'ДОКУМЕНТЫ И ФАЙЛЫ ОБЪЕКТА',
    dropzoneTitle: 'Загрузить документы, таблицы или изображения',
    dropzoneSubtitle: 'Перетащите файлы сюда или нажмите для выбора',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, фото • До 3 МБ',
    uploading: 'Загрузка файла...',
    preview: 'Предпросмотр',
    download: 'Скачать файл',
    delete: 'Удалить файл',
    countBadge: (n: number) => `${n} ${n === 1 ? 'файл прикреплен' : 'файлов прикреплено'}`,
    unsupportedFormat: (name: string) => `Файл "${name}" не поддерживается. Допустимы: PDF, DOCX, XLS, CSV, TXT, PNG, JPG.`,
    sizeExceeded: (name: string, size: string) => `Файл "${name}" (${size}) превышает лимит 3 МБ.`,
    deleteConfirmTitle: 'Удалить документ?',
    deleteConfirmMessage: (name: string) => `Вы уверены, что хотите удалить "${name}"? Этот файл будет удален навсегда.`,
    confirmDelete: 'Удалить',
    cancel: 'Отмена'
  },
  fr: {
    title: 'DOCUMENTS ET FICHIERS DU BIEN',
    dropzoneTitle: 'Téléverser des documents, tableurs ou images',
    dropzoneSubtitle: 'Glissez-déposez des fichiers ici ou cliquez pour choisir',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, images • 3 Mo max',
    uploading: 'Téléversement en cours...',
    preview: 'Aperçu',
    download: 'Télécharger le fichier',
    delete: 'Supprimer le fichier',
    countBadge: (n: number) => `${n} ${n === 1 ? 'fichier joint' : 'fichiers joints'}`,
    unsupportedFormat: (name: string) => `Format non pris en charge pour "${name}". Autorisés : PDF, DOCX, XLS, CSV, TXT, PNG, JPG.`,
    sizeExceeded: (name: string, size: string) => `Le fichier "${name}" (${size}) dépasse la limite de 3 Mo.`,
    deleteConfirmTitle: 'Supprimer le document ?',
    deleteConfirmMessage: (name: string) => `Voulez-vous vraiment supprimer "${name}" ? Ce fichier sera définitivement effacé.`,
    confirmDelete: 'Supprimer',
    cancel: 'Annuler'
  },
  zh: {
    title: '房产文件与附件',
    dropzoneTitle: '上传房产文档、表格或图片',
    dropzoneSubtitle: '拖放文件到此处，或点击浏览',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, 图片 • 单文件最大 3MB',
    uploading: '正在上传文件...',
    preview: '预览文件',
    download: '下载文件',
    delete: '删除文件',
    countBadge: (n: number) => `已附加 ${n} 个文件`,
    unsupportedFormat: (name: string) => `文件 "${name}" 格式不支持。仅支持：PDF、DOCX、XLS、CSV、TXT、PNG、JPG。` ,
    sizeExceeded: (name: string, size: string) => `文件 "${name}" (${size}) 超过 3MB 限制。`,
    deleteConfirmTitle: '删除文件？',
    deleteConfirmMessage: (name: string) => `确定要删除 "${name}" 吗？此操作无法撤消。`,
    confirmDelete: '删除',
    cancel: '取消'
  },
  ar: {
    title: 'مستندات وملفات العقار',
    dropzoneTitle: 'رفع مستندات أو جداول بيانات أو صور',
    dropzoneSubtitle: 'اسحب الملفات وأفلتها هنا، أو انقر للاختيار',
    formatsInfo: 'PDF, DOCX, XLS, CSV, TXT, صور • أقصى حجم 3 ميجابايت',
    uploading: 'جارٍ رفع الملف...',
    preview: 'معاينة الملف',
    download: 'تنزيل الملف',
    delete: 'حذف الملف',
    countBadge: (n: number) => `${n} ${n === 1 ? 'ملف مرفق' : 'ملفات مرفقة'}`,
    unsupportedFormat: (name: string) => `الملف "${name}" غير مدعوم. الصيغ المدعومة: PDF, DOCX, XLS, CSV, TXT, PNG, JPG.`,
    sizeExceeded: (name: string, size: string) => `الملف "${name}" (${size}) يتجاوز الحد الأقصى 3 ميجابايت.`,
    deleteConfirmTitle: 'حذف المستند؟',
    deleteConfirmMessage: (name: string) => `هل أنت متأكد من رغبتك في حذف "${name}"؟ ستتم إزالة هذا الملف نهائياً.`,
    confirmDelete: 'حذف',
    cancel: 'إلغاء'
  }
};

function AddNewProperty({ 
  onNavigate, 
  onSave, 
  editData,
  userProfile,
  onUpdateHideCurrencyChangeAlert,
  onConvertPropertyCurrency
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onSave: (p: Property) => void | Promise<void>,
  editData?: Property | null,
  userProfile?: UserProfile,
  onUpdateHideCurrencyChangeAlert?: (hide: boolean) => void,
  onConvertPropertyCurrency?: (
    property: Property,
    oldCurrency: string,
    newCurrency: string
  ) => Promise<{ updatedProperty: Property; convertedCount: number }>
}) {
  const { language, isRTL, currency: globalCurrency, theme } = useLanguage();
  const isLight = theme === 'light';
  const defaultPropertyCurrency = editData?.currency || globalCurrency || 'USD ($)';
  const [name, setName] = useState(editData?.name || '');
  const [address, setAddress] = useState(editData?.address || '');
  const [selectedType, setSelectedType] = useState(editData?.type || 'apartment');
  const [status, setStatus] = useState(editData?.status || 'planning');
  const [image, setImage] = useState<string | null>(editData?.image || null);
  const [selectedCurrency, setSelectedCurrency] = useState(defaultPropertyCurrency);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [pendingCurrencyChange, setPendingCurrencyChange] = useState<{ from: string; to: string } | null>(null);
  const [dontShowCurrencyAlertAgain, setDontShowCurrencyAlertAgain] = useState(false);
  const [isConvertingCurrency, setIsConvertingCurrency] = useState(false);
  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [showCurrencySpinner, setShowCurrencySpinner] = useState(false);
  const [currencyConversionPair, setCurrencyConversionPair] = useState<{ from: string; to: string } | null>(null);
  const conversionSpinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedEditIdRef = useRef<string | null>(editData?.id || null);
  const initialSavedCurrencyRef = useRef<string>(defaultPropertyCurrency);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [keyboxPin, setKeyboxPin] = useState(editData?.keyboxPin || '');
  const [pinAlert, setPinAlert] = useState<string | null>(null);
  const [showStatusTooltip, setShowStatusTooltip] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // 3D Floor Plan states & ref
  const [floorPlan, setFloorPlan] = useState<PropertyFloorPlan | null>(editData?.floorPlan || null);
  const [isFloorPlanUploading, setIsFloorPlanUploading] = useState(false);
  const [floorPlanError, setFloorPlanError] = useState<string | null>(null);
  const floorPlanInputRef = useRef<HTMLInputElement>(null);

  // Property Documents & Files states & ref (Max 3MB, PDF, DOCX, XLS, CSV, TXT, PNG, JPG)
  const [propertyFiles, setPropertyFiles] = useState<PropertyFile[]>(editData?.files || []);
  const [isPropertyFilesUploading, setIsPropertyFilesUploading] = useState(false);
  const [propertyFilesError, setPropertyFilesError] = useState<string | null>(null);
  const [isPropertyFilesDragging, setIsPropertyFilesDragging] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PreviewableDocument | null>(null);
  const [fileToDelete, setFileToDelete] = useState<PropertyFile | null>(null);
  const propertyFileInputRef = useRef<HTMLInputElement>(null);

  // Localized string helper for property files
  const filesI18n = PROPERTY_FILES_I18N[(language as keyof typeof PROPERTY_FILES_I18N)] || PROPERTY_FILES_I18N.en;

  const currencyAlertPrefKey = `kc_hide_property_currency_change_alert_${auth?.currentUser?.uid || userProfile?.email || 'local'}`;

  const isCurrencyChangeAlertSuppressed = () => {
    if (userProfile?.hidePropertyCurrencyChangeAlert) return true;
    return safeLocalStorageGetItem(currencyAlertPrefKey) === 'true';
  };

  useEffect(() => {
    return () => {
      if (conversionSpinnerTimerRef.current) {
        clearTimeout(conversionSpinnerTimerRef.current);
      }
    };
  }, []);

  const handleSelectPropertyCurrency = (nextCurrency: string) => {
    setIsCurrencyDropdownOpen(false);
    if (isConvertingCurrency) return;

    // Only show alert & convert on Edit Property (not Add Property)
    if (!editData) {
      setSelectedCurrency(nextCurrency);
      return;
    }

    const originalSavedCurrency = initialSavedCurrencyRef.current || editData.currency || globalCurrency || 'USD ($)';
    const originalCode = normalizeCurrencyCode(originalSavedCurrency);
    const currentSelectedCode = normalizeCurrencyCode(selectedCurrency || originalSavedCurrency);
    const nextCode = normalizeCurrencyCode(nextCurrency);

    // If selecting the same currency already selected or reverting to the property's original currency, no alert needed
    if (nextCode === currentSelectedCode || nextCode === originalCode) {
      setSelectedCurrency(nextCurrency);
      return;
    }

    if (isCurrencyChangeAlertSuppressed()) {
      setSelectedCurrency(nextCurrency);
    } else {
      setDontShowCurrencyAlertAgain(false);
      setPendingCurrencyChange({ from: originalSavedCurrency, to: nextCurrency });
    }
  };

  const handleConfirmPendingCurrencyChange = () => {
    if (!pendingCurrencyChange) return;
    const { to } = pendingCurrencyChange;
    if (dontShowCurrencyAlertAgain) {
      safeLocalStorageSetItem(currencyAlertPrefKey, 'true');
      onUpdateHideCurrencyChangeAlert?.(true);
    }
    setPendingCurrencyChange(null);
    // Selection takes effect in the dropdown; actual conversion & DB update run when clicking 'Update Details'
    setSelectedCurrency(to);
  };

  // Synchronize form states whenever switching between Add/Edit or different properties
  useEffect(() => {
    const incomingId = editData?.id || null;
    if (editData) {
      if (lastSyncedEditIdRef.current !== incomingId) {
        const resolvedCurrency = editData.currency || globalCurrency || 'USD ($)';
        lastSyncedEditIdRef.current = incomingId;
        initialSavedCurrencyRef.current = resolvedCurrency;
        setName(editData.name || '');
        setAddress(editData.address || '');
        setSelectedType(editData.type || 'apartment');
        setStatus(editData.status || 'planning');
        setImage(editData.image || null);
        setSelectedCurrency(resolvedCurrency);
        setKeyboxPin(editData.keyboxPin || '');
        setFloorPlan(editData.floorPlan || null);
        setPropertyFiles(editData.files || []);
        setFloorPlanError(null);
        setPropertyFilesError(null);
        setFileToDelete(null);

        // Hydrate files dataUrl if missing
        if (editData.files && editData.files.length > 0) {
          editData.files.forEach(async (f) => {
            if (!f.dataUrl && !f.url) {
              const data = await getFileDataUrl(f.id || f.name);
              if (data) {
                setPropertyFiles(prev => prev.map(item => item.id === f.id ? { ...item, dataUrl: data, url: data } : item));
              }
            }
          });
        }
      }
    } else {
      const resolvedDefault = globalCurrency || 'USD ($)';
      lastSyncedEditIdRef.current = null;
      initialSavedCurrencyRef.current = resolvedDefault;
      setName('');
      setAddress('');
      setSelectedType('apartment');
      setStatus('planning');
      setImage(null);
      setSelectedCurrency(resolvedDefault);
      setKeyboxPin('');
      setFloorPlan(null);
      setPropertyFiles([]);
      setFloorPlanError(null);
      setPropertyFilesError(null);
      setFileToDelete(null);
    }
  }, [editData]);

  const handleFloorPlanFile = async (file: File) => {
    if (!file) return;
    setFloorPlanError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedExtensions = ['pdf', 'docx', 'png', 'jpg', 'jpeg'];

    // Check 1: Supported file types
    if (!allowedExtensions.includes(ext)) {
      const err = language === 'he'
        ? `סוג קובץ אינו נתמך (.${ext || 'לא ידוע'}). הקבצים הנתמכים הם: PDF, DOCX, PNG, JPG, JPEG בלבד.`
        : `Unsupported file format (.${ext || 'unknown'}). Supported formats are: PDF, DOCX, PNG, JPG, JPEG only.`;
      setFloorPlanError(err);
      return;
    }

    // Check 2: Max file size 5MB (5 * 1024 * 1024)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const err = language === 'he'
        ? `גודל הקובץ (${(file.size / (1024 * 1024)).toFixed(1)}MB) חורג מהמגבלה המקסימלית של 5MB. אנא העלה קובץ קטן יותר.`
        : `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum allowed limit of 5MB. Please upload a smaller file.`;
      setFloorPlanError(err);
      return;
    }

    setIsFloorPlanUploading(true);

    try {
      // Read file as base64 data URL
      const base64DataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Send to server Gemini AI floor plan validator & 3D model generator
      const response = await fetch('/api/analyze-floorplan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData: base64DataUrl,
          fileName: file.name,
          fileExtension: ext,
          fileSize: file.size
        })
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result || !result.isFloorPlan) {
        const isFormatOrSizeError = result?.code === 'UNSUPPORTED_EXTENSION' || result?.code === 'FILE_TOO_LARGE';
        const warningMsg = (isFormatOrSizeError && result?.message)
          ? result.message
          : (language === 'he'
            ? 'יש להעלות תוכנית קומה תקינה.'
            : language === 'ar'
            ? 'يرجى تحميل مخطط طابق صالح.'
            : 'Upload a valid floor plan.');
        setFloorPlanError(warningMsg);
        setIsFloorPlanUploading(false);
        return;
      }

      // Valid architectural floor plan! Synthesize PropertyFloorPlan
      let compressedPreviewUrl: string | undefined = undefined;
      if (['png', 'jpg', 'jpeg'].includes(ext)) {
        try {
          compressedPreviewUrl = await compressImage(base64DataUrl, 500, 500, 0.6);
        } catch {
          compressedPreviewUrl = undefined;
        }
      }

      const newPlan: PropertyFloorPlan = {
        id: Math.random().toString(36).substring(2, 9),
        fileName: file.name,
        fileType: ext,
        fileSize: file.size,
        previewUrl: compressedPreviewUrl,
        uploadedAt: new Date().toISOString(),
        isValid: true,
        validationExplanation: result.layoutType || result.detectedContent || 'Verified architectural floor plan',
        model3D: result.model3D
      };

      setFloorPlan(newPlan);
      setIsFloorPlanUploading(false);
    } catch (err: any) {
      console.error("Floor plan validation error:", err);
      setFloorPlanError(language === 'he'
        ? 'אירעה שגיאה בעיבוד הקובץ. אנא נסה שוב.'
        : 'An error occurred while processing the file. Please try again.');
      setIsFloorPlanUploading(false);
    }
  };

  let geocodingLib: any = null;
  if (hasValidMapsKey) {
    try {
      geocodingLib = useMapsLibrary('geocoding');
    } catch (e) {
      console.error("Maps hooks failed in AddNewProperty:", e);
    }
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      const errorMsg = language === 'he'
        ? 'מיקום גיאוגרפי אינו נתמך בדפדפן זה.'
        : 'Geolocation is not supported by this browser.';
      setPinAlert(errorMsg);
      return;
    }

    setIsLocating(true);
    setAddress(language === 'he' ? 'מאתר מיקום נוכחי...' : 'Locating...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        if (geocodingLib) {
          try {
            const geocoder = new geocodingLib.Geocoder();
            geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results: any, status: string) => {
              setIsLocating(false);
              if (status === 'OK' && results?.[0]) {
                setAddress(results[0].formatted_address);
              } else {
                setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
              }
            });
          } catch (err) {
            console.error("Error with geocoder in getCurrentPosition:", err);
            setIsLocating(false);
            setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          }
        } else {
          setIsLocating(false);
          setAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        }
      },
      (error) => {
        setIsLocating(false);
        setAddress(editData?.address || '');
        let errorMsg = language === 'he'
          ? 'לא הצלחנו לקבל את המיקום שלך. אנא ודא שאישרת הרשאת מיקום.'
          : 'Unable to retrieve your location. Please make sure location access is allowed.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = language === 'he'
            ? 'גישה למיקום נדחתה. אנא אפשר הרשאת מיקום בהגדרות הדפדפן.'
            : 'Location access denied. Please allow location permissions in your browser settings.';
        }
        setPinAlert(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handlePropertyFilesChosen = async (fileList: FileList | File[]) => {
    if (!fileList || fileList.length === 0) return;
    setPropertyFilesError(null);
    setIsPropertyFilesUploading(true);

    const allowedExtensions = ['docx', 'doc', 'pdf', 'txt', 'png', 'jpg', 'jpeg', 'csv', 'xls', 'xlsx'];
    const maxSizeBytes = 3 * 1024 * 1024; // 3MB limit

    const newFiles: PropertyFile[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      // Check format
      if (!allowedExtensions.includes(ext)) {
        setPropertyFilesError(filesI18n.unsupportedFormat(file.name));
        continue;
      }

      // Check 3MB limit
      if (file.size > maxSizeBytes) {
        const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + 'MB';
        setPropertyFilesError(filesI18n.sizeExceeded(file.name, sizeFormatted));
        continue;
      }

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        let finalDataUrl = dataUrl;
        if (file.type.startsWith('image/') || ['png', 'jpg', 'jpeg'].includes(ext)) {
          try {
            finalDataUrl = await compressImage(dataUrl);
          } catch {
            finalDataUrl = dataUrl;
          }
        }

        const fileId = `prop_file_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        await saveFileToStorage(fileId, file.name, file.type || ext, finalDataUrl, formatByteSize(file.size));

        newFiles.push({
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type || ext,
          dataUrl: finalDataUrl,
          url: finalDataUrl,
          uploadedAt: new Date().toISOString()
        });
      } catch (err) {
        console.error('Failed reading property file:', file.name, err);
      }
    }

    if (newFiles.length > 0) {
      setPropertyFiles(prev => [...prev, ...newFiles]);
    }
    setIsPropertyFilesUploading(false);
  };

  const handleDeletePropertyFile = async (fileId: string) => {
    try {
      await deleteFileFromStorage(fileId);
    } catch (e) {
      console.warn('Failed deleting file from storage', e);
    }
    setPropertyFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handlePreviewPropertyFile = async (f: PropertyFile) => {
    let url = f.dataUrl || f.url;
    if (!url) {
      const data = await getFileDataUrl(f.id || f.name);
      if (data) url = data;
    }
    setPreviewDoc({
      id: f.id,
      name: f.name,
      type: f.type,
      url: url || '',
      size: formatByteSize(f.size),
      date: f.uploadedAt ? new Date(f.uploadedAt).toLocaleDateString() : ''
    });
  };

  const handleDownloadPropertyFile = async (f: PropertyFile) => {
    let url = f.dataUrl || f.url;
    if (!url) {
      const data = await getFileDataUrl(f.id || f.name);
      if (data) url = data;
    }
    if (url) {
      downloadFile({
        id: f.id,
        name: f.name,
        type: f.type,
        url
      });
    }
  };

  const handleSave = async () => {
    if (!name || !address || isConvertingCurrency || isSavingDetails) return;
    
    // Check validation for KeyBox Pin (must be exactly 4 digits if provided)
    if (keyboxPin && !/^\d{4}$/.test(keyboxPin)) {
      const errorMsg = language === 'he' 
        ? 'קוד תיבת המפתחות (KeyBox) חייב להכיל בדיוק 4 ספרות.' 
        : 'The KeyBox PIN must be exactly 4 digits (0-9).';
      setPinAlert(errorMsg);
      return;
    }

    const updatedPropertyPayload: Property = {
      ...(editData || {}),
      id: editData?.id || Math.random().toString(36).substr(2, 9),
      name,
      address,
      type: selectedType,
      status,
      image,
      currency: selectedCurrency,
      keyboxPin,
      planningCompleted: editData?.planningCompleted !== undefined ? editData.planningCompleted : (status === 'work' || status === 'ready'),
      workCompleted: editData?.workCompleted !== undefined ? editData.workCompleted : (status === 'ready'),
      floorPlan: floorPlan !== undefined ? floorPlan : (editData?.floorPlan || null),
      files: propertyFiles,
      bills: editData?.bills || [],
      milestones: editData?.milestones || [],
      tasks: editData?.tasks || [],
      contacts: editData?.contacts || [],
      calendarEvents: editData?.calendarEvents || []
    };

    // Only execute historical currency conversion when editing an existing property and currency actually changed
    const originalCurrency = initialSavedCurrencyRef.current || editData?.currency || globalCurrency || 'USD ($)';
    const currencyChangedInEdit =
      Boolean(editData) &&
      normalizeCurrencyCode(selectedCurrency) !== normalizeCurrencyCode(originalCurrency);

    if (currencyChangedInEdit && onConvertPropertyCurrency) {
      setIsConvertingCurrency(true);
      setCurrencyConversionPair({ from: originalCurrency, to: selectedCurrency });

      if (conversionSpinnerTimerRef.current) {
        clearTimeout(conversionSpinnerTimerRef.current);
      }
      // Show custom waiting spinning wheel only if conversion + DB update takes longer than 1 second
      conversionSpinnerTimerRef.current = setTimeout(() => {
        setShowCurrencySpinner(true);
      }, 1000);

      try {
        await onConvertPropertyCurrency(updatedPropertyPayload, originalCurrency, selectedCurrency);
      } catch (err) {
        console.error('[EditProperty] Historical currency migration failed, falling back to direct save:', err);
        await onSave(updatedPropertyPayload);
      } finally {
        if (conversionSpinnerTimerRef.current) {
          clearTimeout(conversionSpinnerTimerRef.current);
          conversionSpinnerTimerRef.current = null;
        }
        setShowCurrencySpinner(false);
        setIsConvertingCurrency(false);
        setCurrencyConversionPair(null);
      }
      return;
    }

    setIsSavingDetails(true);
    try {
      await onSave(updatedPropertyPayload);
    } finally {
      setIsSavingDetails(false);
    }
  };

  const getAddPropertyCurrencies = () => {
    const baseCurrencies = [
      { label: 'USD ($)', value: 'USD ($)', description: 'United States Dollar', flag: '🇺🇸' },
      { label: 'EUR (€)', value: 'EUR (€)', description: 'Euro', flag: '🇪🇺' },
      { label: 'GBP (£)', value: 'GBP (£)', description: 'British Pound Sterling', flag: '🇬🇧' },
      { label: 'CAD (C$)', value: 'CAD (C$)', description: 'Canadian Dollar', flag: '🇨🇦' },
      { label: 'AUD (A$)', value: 'AUD (A$)', description: 'Australian Dollar', flag: '🇦🇺' },
      { label: 'JPY (¥)', value: 'JPY (¥)', description: 'Japanese Yen', flag: '🇯🇵' },
      { label: 'GEL (₾)', value: 'GEL (₾)', description: 'Georgian Lari', flag: '🇬🇪' },
      { label: 'CHF (CHF)', value: 'CHF (CHF)', description: 'Swiss Franc', flag: '🇨🇭' },
      { label: 'CNY (¥)', value: 'CNY (¥)', description: 'Chinese Yuan', flag: '🇨🇳' },
      { label: 'ILS (₪)', value: 'ILS (₪)', description: 'Israeli New Shekel', flag: '🇮🇱' },
      { label: 'INR (₹)', value: 'INR (₹)', description: 'Indian Rupee', flag: '🇮🇳' },
      { label: 'BRL (R$)', value: 'BRL (R$)', description: 'Brazilian Real', flag: '🇧🇷' },
      { label: 'MXN ($)', value: 'MXN ($)', description: 'Mexican Peso', flag: '🇲🇽' },
      { label: 'ZAR (R)', value: 'ZAR (R)', description: 'South African Rand', flag: '🇿🇦' },
      { label: 'AED (د.إ)', value: 'AED (د.إ)', description: 'UAE Dirham', flag: '🇦🇪' },
      { label: 'SGD (S$)', value: 'SGD (S$)', description: 'Singapore Dollar', flag: '🇸🇬' },
    ];
    if (language === 'he') {
      const ils = baseCurrencies.find(c => c.value === 'ILS (₪)');
      const rest = baseCurrencies.filter(c => c.value !== 'ILS (₪)');
      return ils ? [ils, ...rest] : baseCurrencies;
    }
    return baseCurrencies;
  };

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-40 no-scrollbar`}>
      <header className={`fixed top-0 left-0 right-0 h-16 flex items-center justify-center px-6 z-50 border-b ${
        isLight 
          ? 'bg-white border-[#d1dbd2]' 
          : 'bg-[#0e150f] border-[#2ece72]/30'
      }`}>
        <button 
          onClick={() => onNavigate('manager', 'push_back')}
          className={`absolute ${language === 'he' ? 'right-6' : 'left-6'} text-[#2ECC71] p-2 ${isLight ? 'hover:bg-slate-100' : 'hover:bg-[#1a211b]'} rounded-full transition-colors active:scale-95`}
        >
          {language === 'he' ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
        </button>
        <div className="flex items-center gap-2">
          <Building size={20} className="text-[#2ecc71]" />
          <h1 className="text-xl font-bold text-[#2ECC71]">
            {language === 'he' 
              ? (editData ? 'עריכת נכס' : 'הוספת נכס') 
              : (editData ? 'Edit Property' : 'Add Property')}
          </h1>
        </div>
      </header>

      <main className="mt-20 px-6 max-w-lg lg:max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-32">
        {/* LEFT COLUMN: Media Profiler & Location Map */}
        <div className="space-y-8 lg:col-span-7">
          {/* Property Name */}
          <section className="space-y-3">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1">
              {language === 'he' ? 'שם הנכס' : 'Property Name'}
            </label>
            <div className="relative">
              <input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2ece72]/30 text-[#dce5da]'} border rounded-xl py-5 ${
                  language === 'he' ? 'pr-5 pl-14 text-right' : 'pl-5 pr-14 text-left'
                } placeholder:text-[#869486] text-sm font-semibold focus:outline-none focus:border-[#2ecc71] transition-colors`} 
                placeholder={language === 'he' ? 'דוגמא: וילה בסנטוריני' : 'e.g. Sunset Heights Villa'} 
              />
              <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'he' ? 'left-4' : 'right-4'} flex items-center`}>
                {name ? (
                  <button
                    type="button"
                    onClick={() => setName('')}
                    className="p-1 rounded-lg text-[#869486] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title={language === 'he' ? 'נקה טקסט' : 'Clear text'}
                  >
                    <X size={18} />
                  </button>
                ) : (
                  <Pencil size={18} className="text-[#869486] pointer-events-none" />
                )}
              </div>
            </div>
          </section>

          {/* Upload Photo */}
          <section className="space-y-3">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1">
              {language === 'he' ? 'תמונת הנכס' : 'Property Profile'}
            </label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'} border-2 border-dashed flex flex-col items-center justify-center gap-2 group cursor-pointer transition-all hover:border-[#2ecc71] shadow-md`}
            >
              {image ? (
                <img src={image} alt="Property" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="relative mb-2">
                    <div className="p-1.5 absolute -top-1 -right-1 bg-[#2ecc71] rounded-lg text-[#005027] z-10">
                      <Camera size={16} />
                    </div>
                    <HomeIcon size={80} strokeWidth={1} className="text-[#3d4a3e]" />
                  </div>
                  <p className="text-xl font-bold text-[#2ecc71]">
                    {language === 'he' ? 'לחץ/י להעלאת תמונה' : 'Tap to upload photo'}
                  </p>
                  <p className="text-[#869486] text-xs font-semibold tracking-tight">
                    {language === 'he' ? 'תמונה באיכות גבוהה JPG או PNG' : 'High-resolution JPG or PNG'}
                  </p>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
            </div>
          </section>

          {/* Location & Map */}
          <section className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest">
                {language === 'he' ? 'מיקום הנכס' : 'Location Details'}
              </label>
              <button 
                onClick={handleGetCurrentLocation}
                disabled={isLocating}
                className={`flex items-center gap-1.5 text-[#2ecc71] text-[10px] font-black uppercase tracking-wider cursor-pointer hover:opacity-80 active:scale-95 transition-all ${isLocating ? 'animate-pulse opacity-50' : ''}`}
              >
                <Navigation2 size={12} fill="currentColor" className={isLocating ? 'animate-spin' : ''} /> {isLocating ? (language === 'he' ? 'מאתר...' : 'LOCATING...') : (language === 'he' ? 'מיקום נוכחי' : 'CURRENT LOCATION')}
              </button>
            </div>
            
            <div className="relative group">
              <div className={`absolute inset-y-0 ${language === 'he' ? 'right-4' : 'left-4'} flex items-center pointer-events-none text-[#869486]`}>
                <Search size={20} />
              </div>
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={language === 'he' ? 'כתובת' : 'Enter address or area...'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white'} border rounded-xl py-5 ${
                  language === 'he' ? 'pr-12 pl-12 text-right' : 'pl-12 pr-12 text-left'
                } placeholder:text-[#869486] text-sm font-semibold focus:outline-none focus:border-[#2ecc71] transition-colors`}
              />
              {address && (
                <button
                  type="button"
                  onClick={() => setAddress('')}
                  className={`absolute inset-y-0 ${language === 'he' ? 'left-4' : 'right-4'} flex items-center text-[#869486] hover:text-white cursor-pointer`}
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Real Map Widget */}
            <div className={`relative aspect-video rounded-xl overflow-hidden ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'} border shadow-inner`}>
              {!hasValidMapsKey ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0e150f]/60 backdrop-blur-sm">
                  <Navigation2 size={24} className="text-[#3d4a3e] mb-2" />
                  <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest leading-relaxed">
                    Real Map Preview requires<br/>VITE_GOOGLE_MAPS_PLATFORM_KEY
                  </p>
                </div>
              ) : (
                <div className="w-full h-full">
                  <Map
                    defaultCenter={{ lat: 31.5, lng: 34.7 }}
                    defaultZoom={3}
                    mapId="PROPERTY_ADD_MAP"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    disableDefaultUI
                  >
                    <PreviewMap 
                      address={address} 
                      pinColor={status === 'ready' ? '#2ecc71' : status === 'work' ? '#ffb961' : '#58e5c2'} 
                    />
                  </Map>
                </div>
              )}

              {/* Map Accents */}
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-[#0e150f]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#2ecc71]/30 z-10">
                 <Navigation2 size={12} className="text-[#2ecc71]" fill="currentColor" />
                 <span className="text-[10px] font-black text-[#2ecc71] tracking-widest uppercase">Live Tracking • v2</span>
              </div>
              
              <div className="absolute top-4 right-4 bg-[#1a211b] p-2 rounded-xl border border-[#2ece72]/30 text-[#869486] z-10 pointer-events-none">
                 <Locate size={18} />
              </div>
            </div>
          </section>

          {/* 3D Floor Plan Upload & Interactive Model Section */}
          <section className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1 flex items-center gap-2">
                <Box size={14} className="text-[#2ecc71]" />
                {language === 'he' ? 'תוכנית קומה ומודל 3D אינטראקטיבי' : 'Floor Plan & 3D Interactive Model'}
              </label>
              {floorPlan && (
                <span className="bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/30 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  {language === 'he' ? 'מאומת AI' : 'AI Verified'}
                </span>
              )}
            </div>

            {/* Hidden File Input */}
            <input
              ref={floorPlanInputRef}
              type="file"
              accept=".pdf,.docx,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFloorPlanFile(f);
                e.target.value = '';
              }}
            />

            {/* Upload Dropzone UI Element */}
            {!floorPlan && !isFloorPlanUploading && (
              <div
                onClick={() => floorPlanInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFloorPlanFile(f);
                }}
                className={`group cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                  floorPlanError 
                    ? 'border-red-500/50 bg-red-500/5' 
                    : isLight 
                      ? 'border-[#d1dbd2] bg-white hover:border-[#2ecc71] hover:bg-slate-50 shadow-sm' 
                      : 'border-[#2ece72]/30 bg-[#1a211b] hover:border-[#2ecc71] hover:bg-[#1a211b]/80 shadow-inner'
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#2ecc71]/10 text-[#2ecc71] flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                  <UploadCloud size={28} />
                </div>
                <h4 className={`text-base font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} group-hover:text-[#2ecc71] transition-colors`}>
                  {language === 'he' ? 'העלאת תוכנית קומה (שרטוט 2D)' : 'Upload 2D Floor Plan'}
                </h4>
                <p className="text-xs font-semibold text-[#869486] mt-1.5 max-w-sm mx-auto">
                  {language === 'he'
                    ? 'קבצים נתמכים: PDF, DOCX, PNG, JPG, JPEG (עד 5MB). המערכת תאמת ותהפוך את התוכנית למודל 3D אינטראקטיבי.'
                    : 'Supported formats: PDF, DOCX, PNG, JPG, JPEG (max 5MB). AI validates and generates an interactive 3D model.'}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#2ecc71] bg-[#2ecc71]/10 px-3.5 py-1.5 rounded-xl">
                  <Sparkles size={14} />
                  {language === 'he' ? 'בחר קובץ להמרה ל-3D' : 'Choose File to Convert to 3D'}
                </div>
              </div>
            )}

            {/* Uploading & AI Validation Spinning Wheel Animation */}
            {isFloorPlanUploading && (
              <div className={`rounded-2xl border p-8 text-center ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/40'
              } shadow-lg space-y-4`}>
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full border-4 border-[#2ecc71]/20 border-t-[#2ecc71] animate-spin" />
                  <Sparkles size={22} className="text-[#2ecc71] absolute animate-pulse" />
                </div>
                <div>
                  <h4 className={`text-base font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {language === 'he' ? 'מאמת וממיר תוכנית קומה ל-3D...' : 'Analyzing & Converting Floor Plan to 3D...'}
                  </h4>
                  <p className="text-xs font-semibold text-[#869486] mt-1">
                    {language === 'he'
                      ? 'מודל ה-AI בודק תקינות אדריכלית, מזהה חדרים ומידות, ובונה מודל 3D ב-Three.js...'
                      : 'AI is verifying architectural blueprints, extracting rooms & walls, and synthesizing 3D spatial geometry...'}
                  </p>
                </div>
              </div>
            )}

            {/* Validation Warning Message below the upload UI element */}
            {floorPlanError && (
              <div className={`p-3.5 rounded-xl border flex items-center gap-3 text-xs leading-relaxed animate-in fade-in ${
                isLight
                  ? 'bg-red-50 border-red-300 text-[#b91c1c]'
                  : 'bg-red-500/10 border-red-500/40 text-red-300'
              }`}>
                <AlertCircle size={18} className="flex-shrink-0" />
                <div className="flex-1 font-semibold">
                  {floorPlanError}
                </div>
                <button
                  type="button"
                  onClick={() => setFloorPlanError(null)}
                  className={`transition-colors p-1 rounded-lg cursor-pointer ${
                    isLight ? 'text-[#b91c1c] hover:bg-red-100' : 'text-red-300 hover:bg-red-500/20'
                  }`}
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Validated Floor Plan Details & 3D Interactive Model Panel */}
            {floorPlan && !isFloorPlanUploading && (
              <div className="space-y-4">
                {/* File Metadata Card with Replace / Remove actions */}
                <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'
                } shadow-md`}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-xl bg-[#2ecc71]/15 text-[#2ecc71] flex items-center justify-center flex-shrink-0 font-black text-xs uppercase">
                      {floorPlan.fileType}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-bold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {floorPlan.fileName}
                        </p>
                        <CheckCircle2 size={16} className="text-[#2ecc71] flex-shrink-0" />
                      </div>
                      <p className="text-[11px] font-semibold text-[#869486]">
                        {(floorPlan.fileSize / 1024).toFixed(0)} KB • {floorPlan.validationExplanation || 'Verified 3D Blueprint'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => floorPlanInputRef.current?.click()}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        isLight 
                          ? 'bg-slate-100 hover:bg-slate-200 text-[#0f1811] border-slate-300' 
                          : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                      }`}
                    >
                      {language === 'he' ? 'החלף' : 'Replace'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFloorPlan(null);
                        setFloorPlanError(null);
                      }}
                      className="p-1.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
                      title={language === 'he' ? 'הסר תוכנית' : 'Remove Floor Plan'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Three.js Dedicated 3D Interactive Floor Plan Widget */}
                {floorPlan.model3D && (
                  <div className="space-y-2">
                    <FloorPlan3DViewer
                      modelData={floorPlan.model3D}
                      isLight={isLight}
                      language={language}
                    />
                    <p className="text-[11px] text-[#869486] text-center font-medium">
                      {language === 'he' 
                        ? 'סובב ב-360° באמצעות גרירת עכבר או מקשי W/A/S/D • החלף זוויות צפייה בסרגל הכלים התחתון' 
                        : 'Navigate 360° with mouse drag or WASD keys • Switch camera view presets in the bottom dock'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Metadata Form, Currency list, Status steps */}
        <div className="space-y-8 lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-8">
            {/* Property Type */}
            <section className="space-y-4">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1">
                {language === 'he' ? 'סוג הנכס' : 'Property Type'}
              </label>
              <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar lg:grid lg:grid-cols-2 lg:gap-3 lg:overflow-visible">
                {[
                  { id: 'apartment', label: language === 'he' ? 'דירה' : 'APARTMENT', icon: <Building2 size={24} /> },
                  { id: 'house', label: language === 'he' ? 'בית' : 'HOUSE', icon: <HomeIcon size={24} /> },
                  { id: 'office', label: language === 'he' ? 'משרד' : 'OFFICE', icon: <Briefcase size={24} /> },
                  { id: 'store', label: language === 'he' ? 'חנות' : 'STORE', icon: <Store size={24} /> },
                  { id: 'storage', label: language === 'he' ? 'מחסן' : 'STORAGE', icon: <Archive size={24} /> },
                  { id: 'condo', label: language === 'he' ? 'קונדו' : 'CONDO', icon: <Building size={24} /> },
                  { id: 'land', label: language === 'he' ? 'קרקע' : 'LAND', icon: <LandPlot size={24} /> }
                ].map((type, tIdx) => (
                  <button 
                    key={`prop-type-${type.id}-${tIdx}`}
                    onClick={() => setSelectedType(type.id)}
                    className={`flex-shrink-0 w-32 lg:w-full p-4 rounded-xl flex flex-col items-center gap-2 border-2 transition-all active:scale-95 ${
                      selectedType === type.id ? 'border-[#2ecc71] bg-[#2ecc71]/10' : isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#2ece72]/30 bg-[#1a211b]'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedType === type.id ? 'bg-[#2ecc71] text-[#005027]' : 'bg-[#2f372f]/50 text-[#869486]'
                    }`}>
                      {type.icon}
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${
                      selectedType === type.id ? 'text-[#2ecc71]' : 'text-[#869486]'
                    }`}>{type.label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Property Currency Selection */}
            <section className="space-y-4">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest pl-1">
                {isRTL ? 'מטבע הנכס' : 'Property Currency'}
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white'} border rounded-xl p-5 text-sm font-semibold flex items-center justify-between hover:border-[#2ecc71] transition-colors focus:outline-none cursor-pointer`}
                >
                  <div className="flex items-center gap-3">
                    <CurrencyFlag code={selectedCurrency} className="w-5 h-3.5 rounded-xs shrink-0" />
                    <span className="font-bold">{selectedCurrency}</span>
                  </div>
                  <ChevronDown size={18} className={`text-[#869486] transition-transform duration-200 ${isCurrencyDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isCurrencyDropdownOpen && (
                  <div className={`absolute left-0 right-0 mt-2 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/40'} border rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto divide-y ${isLight ? 'divide-slate-200' : 'divide-[#2ece72]/20'}`}>
                    {getAddPropertyCurrencies().map((curr, currIdx) => {
                      const isSelected = selectedCurrency === curr.value;
                      return (
                        <button
                          key={`curr-opt-${curr.value}-${currIdx}`}
                          type="button"
                          onClick={() => handleSelectPropertyCurrency(curr.value)}
                          className={`w-full flex items-center justify-between p-4.5 text-sm transition-colors cursor-pointer ${
                            language === 'he' ? 'text-right' : 'text-left'
                          } ${
                            isSelected
                              ? 'bg-[#2ecc71]/10 text-[#129c47] font-bold'
                              : isLight
                              ? 'text-[#0f1811] hover:bg-slate-100'
                              : 'text-[#dce5da] hover:bg-[#2f372f]/30'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <CurrencyFlag code={curr.value} />
                            <div className={language === 'he' ? 'text-right' : 'text-left'}>
                              <span className={`font-bold block ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{curr.label}</span>
                              <span className="text-xs text-[#869486] font-medium">{curr.description}</span>
                            </div>
                          </div>
                          {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Current Status */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-[#869486] relative">
                <label className="text-[10px] font-black uppercase tracking-widest pl-1">
                  {language === 'he' ? 'סטטוס נוכחי' : 'Current Status'}
                </label>
                <div className="relative inline-block group">
                  <button
                    type="button"
                    onClick={() => setShowStatusTooltip(!showStatusTooltip)}
                    className="p-1 rounded-full text-[#869486] hover:text-[#2ece72] hover:bg-[#1a211b] transition-all cursor-pointer outline-none focus:outline-none"
                    title={language === 'he' ? 'מידע על סטטוס הנכס' : 'Information about property status'}
                  >
                    <Info size={14} />
                  </button>

                  {/* Tooltip Content - Hover and Click Support */}
                  <div className={`absolute left-0 top-full mt-2 w-72 p-4 bg-[#0f1611]/98 backdrop-blur-md border border-[#2ece72]/20 rounded-xl text-left text-xs text-[#dce5da] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.65)] z-50 pointer-events-auto transition-all ${
                    showStatusTooltip ? 'block' : 'hidden group-hover:block'
                  }`}>
                    {/* Pointer arrow */}
                    <div className="absolute left-[11px] top-[-6px] w-2.5 h-2.5 bg-[#0f1611] border-t border-l border-[#2ece72]/20 rotate-45 z-40" />
                    
                    <div className="relative z-50 font-sans space-y-2 whitespace-normal">
                      <p className="font-extrabold text-white text-[11.5px] uppercase tracking-wider text-[#2ece72]">
                        {language === 'he' ? 'בחר את השלב הנוכחי של הנכס:' : 'Choose the current phase of your property:'}
                      </p>
                      <div className="space-y-2 text-[11px] leading-relaxed">
                        <p>
                          <strong className="text-white">{language === 'he' ? 'בתכנון' : 'PLANNING'}</strong> – {language === 'he' ? 'פעילויות רכישה ואיתור הנכס.' : 'Property acquisition activities.'}
                        </p>
                        <p>
                          <strong className="text-[#ffb961]">{language === 'he' ? 'בעבודה' : 'WORK'}</strong> – {language === 'he' ? 'משימות שיפוץ, שדרוג ועבודה בנכס.' : 'Renovation and improvement tasks.'}
                        </p>
                        <p>
                          <strong className="text-[#2ece72]">{language === 'he' ? 'מוכן' : 'READY'}</strong> – {language === 'he' ? 'מוכן להשכרה או למכירה.' : 'Ready for rent or sale.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className={`flex p-2 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'} rounded-xl border gap-1`}>
                {[
                  { id: 'planning', label: language === 'he' ? 'בתכנון' : 'Planning', activeColor: 'bg-[#54e98a]/20 border border-[#54e98a]/30' },
                  { id: 'work', label: language === 'he' ? 'בעבודה' : 'Work', activeColor: 'bg-[#ffb961]' },
                  { id: 'ready', label: language === 'he' ? 'מוכן' : 'Ready', activeColor: 'bg-[#2ecc71]' }
                ].map((s, sIdx) => (
                  <button 
                    key={`prop-status-${s.id}-${sIdx}`}
                    onClick={() => setStatus(s.id as any)}
                    className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      status === s.id 
                        ? `${s.activeColor} ${s.id === 'planning' ? 'text-[#2ecc71]' : 'text-[#005027]'}` 
                        : 'text-[#869486] hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </section>

            {/* KeyBox 4-Digits PIN Code */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-[#869486]">
                <label className="text-[10px] font-black uppercase tracking-widest pl-1">
                  {language === 'he' ? 'קוד PIN לתיבת מפתחות (KeyBox)' : 'KeyBox 4-Digits PIN'}
                </label>
                <Key size={14} className="text-[#2ecc71]" />
              </div>
              <div className="relative">
                <input 
                  type="text"
                  maxLength={4}
                  value={keyboxPin}
                  onChange={(e) => {
                    // Only numerical values up to 4 digits
                    const val = e.target.value.replace(/\D/g, '');
                    setKeyboxPin(val);
                  }}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2ece72]/30 text-[#dce5da]'} border rounded-xl py-5 ${
                    language === 'he' ? 'pr-5 pl-14 text-right' : 'pl-5 pr-14 text-left'
                  } placeholder:text-[#869486] text-sm font-semibold tracking-wider focus:outline-none focus:border-[#2ecc71] transition-colors`} 
                  placeholder={language === 'he' ? 'לדוגמה: 1234' : 'e.g. 1234'} 
                />
                <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'he' ? 'left-4' : 'right-4'} flex items-center`}>
                  {keyboxPin ? (
                    <button
                      type="button"
                      onClick={() => setKeyboxPin('')}
                      className="p-1 rounded-lg text-[#869486] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      title={language === 'he' ? 'נקה קוד' : 'Clear PIN'}
                    >
                      <X size={18} />
                    </button>
                  ) : (
                    <Key size={18} className="text-[#869486] pointer-events-none" />
                  )}
                </div>
              </div>
              {/* Dynamic validation warning context indicator to look highly polished */}
              {keyboxPin && keyboxPin.length !== 4 && (
                <p className="text-rose-500 text-xs font-semibold pl-1">
                  {language === 'he' ? 'הקוד חייב להיות באורך 4 ספרות בדיוק' : 'PIN matches numbers but must be exactly 4 digits'}
                </p>
              )}
            </section>

            {/* Property Documents & Files Upload Component */}
            <section className="space-y-3">
              <div className="flex items-center justify-between text-[#869486]">
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest pl-1">
                    {filesI18n.title}
                  </label>
                  <Paperclip size={14} className="text-[#2ecc71]" />
                </div>
                {propertyFiles.length > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20">
                    {filesI18n.countBadge(propertyFiles.length)}
                  </span>
                )}
              </div>

              {/* Hidden file input */}
              <input 
                type="file" 
                ref={propertyFileInputRef} 
                className="hidden" 
                multiple 
                accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain,image/png,image/jpeg,image/jpg" 
                onChange={(e) => {
                  if (e.target.files) {
                    handlePropertyFilesChosen(e.target.files);
                    e.target.value = '';
                  }
                }} 
              />

              {/* Dropzone container */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsPropertyFilesDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsPropertyFilesDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsPropertyFilesDragging(false);
                  if (e.dataTransfer.files) {
                    handlePropertyFilesChosen(e.dataTransfer.files);
                  }
                }}
                onClick={() => propertyFileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-4 sm:p-5 text-center cursor-pointer transition-all ${
                  isPropertyFilesDragging
                    ? 'border-[#2ecc71] bg-[#2ecc71]/10 ring-2 ring-[#2ecc71]/30'
                    : isLight
                    ? 'bg-white border-slate-300 hover:border-[#2ecc71] hover:bg-emerald-50/20'
                    : 'bg-[#1a211b] border-[#2ece72]/30 hover:border-[#2ecc71] hover:bg-[#1f2820]'
                }`}
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    isPropertyFilesDragging
                      ? 'bg-[#2ecc71] text-[#005027]'
                      : 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20'
                  }`}>
                    {isPropertyFilesUploading ? (
                      <Loader2 size={20} className="animate-spin text-[#2ecc71]" />
                    ) : (
                      <UploadCloud size={20} />
                    )}
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${isLight ? 'text-slate-800' : 'text-[#dce5da]'}`}>
                      {isPropertyFilesUploading ? filesI18n.uploading : filesI18n.dropzoneTitle}
                    </p>
                    <p className="text-xs text-[#869486] mt-0.5">
                      {filesI18n.dropzoneSubtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2ecc71] bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-md px-2.5 py-0.5 mt-1">
                    {filesI18n.formatsInfo}
                  </span>
                </div>
              </div>

              {/* Warning/Error alert */}
              {propertyFilesError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs flex items-center justify-between gap-2 animate-in fade-in">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle size={16} className="flex-shrink-0" />
                    <span className="font-medium leading-tight">{propertyFilesError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPropertyFilesError(null)}
                    className="p-1 hover:bg-rose-500/20 rounded-lg text-rose-500 flex-shrink-0 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Uploaded files list */}
              {propertyFiles.length > 0 && (
                <div className="space-y-2 mt-2 max-h-60 overflow-y-auto pr-1">
                  {propertyFiles.map((f) => {
                    const isImg = f.type.startsWith('image/') || /\.(png|jpg|jpeg)$/i.test(f.name);
                    const isPdf = f.type.includes('pdf') || /\.pdf$/i.test(f.name);
                    const isDoc = f.type.includes('word') || f.type.includes('doc') || /\.(docx|doc)$/i.test(f.name);
                    const isSpreadsheet = f.type.includes('sheet') || f.type.includes('excel') || f.type.includes('csv') || /\.(csv|xls|xlsx)$/i.test(f.name);
                    const isTxt = f.type.includes('text') || /\.txt$/i.test(f.name);

                    return (
                      <div 
                        key={f.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                          isLight 
                            ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300' 
                            : 'bg-[#141b15] border-[#2ece72]/20 hover:border-[#2ecc71]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {isImg && (f.dataUrl || f.url) ? (
                            <img 
                              src={f.dataUrl || f.url} 
                              alt={f.name} 
                              className="w-10 h-10 rounded-lg object-cover border border-[#2ecc71]/20 flex-shrink-0"
                            />
                          ) : isPdf ? (
                            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 flex flex-col items-center justify-center flex-shrink-0">
                              <FileText size={16} />
                              <span className="text-[9px] font-black uppercase tracking-tighter">PDF</span>
                            </div>
                          ) : isDoc ? (
                            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-500 flex flex-col items-center justify-center flex-shrink-0">
                              <FileText size={16} />
                              <span className="text-[9px] font-black uppercase tracking-tighter">DOC</span>
                            </div>
                          ) : isSpreadsheet ? (
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex flex-col items-center justify-center flex-shrink-0">
                              <FileSpreadsheet size={16} />
                              <span className="text-[9px] font-black uppercase tracking-tighter">
                                {f.name.toLowerCase().endsWith('.csv') ? 'CSV' : 'XLS'}
                              </span>
                            </div>
                          ) : isTxt ? (
                            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 flex flex-col items-center justify-center flex-shrink-0">
                              <FileText size={16} />
                              <span className="text-[9px] font-black uppercase tracking-tighter">TXT</span>
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center flex-shrink-0">
                              <FileText size={18} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p 
                              className={`text-sm font-bold truncate ${isLight ? 'text-slate-800' : 'text-[#dce5da]'}`}
                              title={f.name}
                            >
                              {f.name}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-[#869486]">
                              <span>{formatByteSize(f.size)}</span>
                              <span>•</span>
                              <span className="uppercase font-semibold">
                                {f.name.split('.').pop() || 'FILE'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePreviewPropertyFile(f)}
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              isLight 
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200' 
                                : 'text-[#869486] hover:text-white hover:bg-white/10'
                            }`}
                            title={filesI18n.preview}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadPropertyFile(f)}
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              isLight 
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200' 
                                : 'text-[#869486] hover:text-white hover:bg-white/10'
                            }`}
                            title={filesI18n.download}
                          >
                            <Download size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFileToDelete(f)}
                            className="p-2 rounded-lg text-rose-500/80 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title={filesI18n.delete}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Inline save button (scrolls with content on all screen sizes) */}
          <div className="pt-8">
            <button 
              onClick={handleSave} 
              className={`w-full relative group overflow-hidden ${
                name && address 
                  ? 'bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] shadow-xl shadow-[#2ecc71]/20' 
                  : isLight
                  ? 'bg-slate-200 border border-slate-300 text-slate-400 cursor-not-allowed'
                  : 'bg-[#1a211b] border border-[#2ece72]/30 text-[#869486] cursor-not-allowed'
              } font-black text-xl py-6 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all cursor-pointer`}
              disabled={!name || !address || isConvertingCurrency || isSavingDetails}
            >
              <Save size={24} className={`${name && address ? 'opacity-100' : 'opacity-20'}`} />
              <span>
                {language === 'he' 
                  ? (editData ? 'עדכון פרטים' : 'שמירת נכס') 
                  : (editData ? 'Update Details' : 'Save Property')}
              </span>
              
              {/* Subtle shine effect */}
              {name && address && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Modern interactive PIN Alert modal overlay block */}
      {pinAlert && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0e150f]/80 backdrop-blur-sm p-4">
          <div className="bg-[#1a211b] border border-[#3d4a3e] rounded-2xl max-w-sm w-full p-6 shadow-2xl relative text-center space-y-4">
            <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto border border-rose-500/20">
              <AlertCircle size={24} />
            </div>
            <div>
              <h3 className="text-white font-extrabold text-lg">
                {language === 'he' ? 'קוד PIN לא תקין' : 'Invalid PIN Code'}
              </h3>
              <p className="text-[#869486] text-sm mt-2 font-medium leading-relaxed">
                {pinAlert}
              </p>
            </div>
            <button
              onClick={() => setPinAlert(null)}
              className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-black py-3.5 rounded-xl transition-all"
            >
              {language === 'he' ? 'הבנתי' : 'Got it'}
            </button>
          </div>
        </div>
      )}

      {/* Delete File Confirmation Modal */}
      <AnimatePresence>
        {fileToDelete && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 10 }}
              className={`rounded-2xl border p-6 sm:p-7 max-w-sm w-full shadow-2xl relative text-center space-y-4 ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-900' 
                  : 'bg-[#1a211b] border-[#3d4a3e] text-[#dce5da]'
              }`}
            >
              <div className="w-14 h-14 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/20">
                <Trash2 size={26} />
              </div>

              <div>
                <h3 className={`font-black text-lg ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {filesI18n.deleteConfirmTitle}
                </h3>
                <p className={`text-xs mt-2 font-medium leading-relaxed ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  {filesI18n.deleteConfirmMessage(fileToDelete.name)}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFileToDelete(null)}
                  className={`flex-1 py-3.5 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                      : 'bg-[#2f372f]/50 hover:bg-[#2f372f] text-white'
                  }`}
                >
                  {filesI18n.cancel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const idToDelete = fileToDelete.id;
                    setFileToDelete(null);
                    await handleDeletePropertyFile(idToDelete);
                  }}
                  className="flex-1 py-3.5 px-4 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20 transition-all cursor-pointer active:scale-95"
                >
                  {filesI18n.confirmDelete}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Property Currency Change Alert Dialog */}
      <AnimatePresence>
        {pendingCurrencyChange && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`rounded-2xl border p-6 sm:p-7 max-w-md w-full shadow-2xl relative space-y-5 ${
                isLight
                  ? 'bg-white border-[#d1dbd2] text-[#0f1811]'
                  : 'bg-[#1a211b] border-[#2ece72]/35 text-[#dce5da]'
              }`}
            >
              <button
                type="button"
                onClick={() => setPendingCurrencyChange(null)}
                aria-label={language === 'he' ? 'סגור' : language === 'ar' ? 'إغلاق' : 'Close'}
                className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLight
                    ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    : 'text-[#869486] hover:text-white hover:bg-white/10'
                }`}
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center space-y-3 pt-1">
                <h3 className={`font-black text-lg sm:text-xl ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he'
                    ? 'עדכון מטבע הנכס'
                    : language === 'ar'
                    ? 'تحديث عملة العقار'
                    : 'Update Property Currency?'}
                </h3>

                {/* Currency transition badge */}
                <div
                  dir="ltr"
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold ${
                    isLight
                      ? 'bg-[#f4f8f5] border-[#d1dbd2] text-[#0f1811]'
                      : 'bg-[#111812] border-[#2ece72]/25 text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CurrencyFlag code={pendingCurrencyChange.from} className="w-4 h-3 rounded-xs" />
                    <span>{pendingCurrencyChange.from}</span>
                  </span>
                  <ArrowRight size={14} className="text-[#2ecc71]" />
                  <span className="inline-flex items-center gap-1.5 text-[#129c47] dark:text-[#2ecc71]">
                    <CurrencyFlag code={pendingCurrencyChange.to} className="w-4 h-3 rounded-xs" />
                    <span>{pendingCurrencyChange.to}</span>
                  </span>
                </div>

                <p className={`text-xs sm:text-sm font-medium leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#9aa89b]'}`}>
                  {language === 'he'
                    ? `הוצאות, חשבונות, עסקאות והכנסות קיימים יומרו ל-${pendingCurrencyChange.to} לפי שער ההמרה בתאריך היצירה ויעדכנו את כל הנתונים הפיננסיים של הנכס.`
                    : language === 'ar'
                    ? `سيتم تحويل المصروفات والفواتير والصفقات والدخل الحالية إلى ${pendingCurrencyChange.to} وفق سعر الصرف بتاريخ الإنشاء وتحديث جميع البيانات المالية للعقار.`
                    : `Existing expenses, bills, deals, and income will convert to ${pendingCurrencyChange.to} by creation-date exchange rate and refresh all property financials.`}
                </p>
              </div>

              {/* Don't show me again checkbox */}
              <label
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border cursor-pointer select-none transition-colors ${
                  isLight
                    ? 'bg-[#f7faf7] border-[#e2eae3] hover:border-[#2ecc71]/50 text-[#2d3b2f]'
                    : 'bg-[#121913] border-[#2ece72]/20 hover:border-[#2ecc71]/40 text-[#c9d6ca]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={dontShowCurrencyAlertAgain}
                  onChange={(e) => setDontShowCurrencyAlertAgain(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#2ecc71] cursor-pointer shrink-0"
                />
                <span className="text-xs font-semibold">
                  {language === 'he'
                    ? 'אל תציג הודעה זו שוב'
                    : language === 'ar'
                    ? 'لا تظهر هذه الرسالة مرة أخرى'
                    : "Don't show me again"}
                </span>
              </label>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleConfirmPendingCurrencyChange}
                  className="w-full py-3.5 px-4 rounded-xl font-extrabold text-sm bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] shadow-lg shadow-[#2ecc71]/20 transition-all cursor-pointer active:scale-95"
                >
                  {language === 'he' ? 'אישור' : language === 'ar' ? 'موافق' : 'OK'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Waiting Spinning Wheel Overlay (shown only if currency conversion & DB update takes > 1s) */}
      <AnimatePresence>
        {showCurrencySpinner && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.2 }}
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`rounded-3xl border p-8 max-w-sm w-full shadow-2xl text-center space-y-5 ${
                isLight
                  ? 'bg-white border-[#d1dbd2] text-[#0f1811]'
                  : 'bg-[#141c15] border-[#2ece72]/40 text-white'
              }`}
            >
              {/* Custom dual-ring spinning wheel */}
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-[#2ecc71]/15" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#2ecc71] border-r-[#2ecc71]/60 animate-spin" />
                <div
                  className="absolute inset-2.5 rounded-full border-[3px] border-transparent border-b-[#129c47] border-l-[#129c47]/50 animate-spin"
                  style={{ animationDirection: 'reverse', animationDuration: '1.3s' }}
                />
                <div className="w-9 h-9 rounded-full bg-[#2ecc71]/15 flex items-center justify-center text-[#2ecc71]">
                  <Coins size={18} className="animate-pulse" />
                </div>
              </div>

              {currencyConversionPair && (
                <div
                  dir="ltr"
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${
                    isLight
                      ? 'bg-[#f4f8f5] border-[#d1dbd2] text-[#0f1811]'
                      : 'bg-[#0e150f] border-[#2ece72]/30 text-white'
                  }`}
                >
                  <CurrencyFlag code={currencyConversionPair.from} className="w-4 h-3 rounded-xs" />
                  <span>{normalizeCurrencyCode(currencyConversionPair.from)}</span>
                  <ArrowRight size={13} className="text-[#2ecc71]" />
                  <CurrencyFlag code={currencyConversionPair.to} className="w-4 h-3 rounded-xs" />
                  <span className="text-[#129c47] dark:text-[#2ecc71]">{normalizeCurrencyCode(currencyConversionPair.to)}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <h4 className={`text-base font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he'
                    ? 'ממיר נתונים לפי שערים היסטוריים...'
                    : language === 'ar'
                    ? 'جارٍ تحويل السجلات بأسعار الصرف التاريخية...'
                    : 'Converting Historical Records...'}
                </h4>
                <p className={`text-xs font-medium leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                  {language === 'he'
                    ? 'מאחזר שערי המרה היסטוריים לפי תאריך היצירה של כל פריט ומעדכן את מסד הנתונים. נא להמתין...'
                    : language === 'ar'
                    ? 'جارٍ جلب أسعار الصرف التاريخية حسب تاريخ إنشاء كل عنصر وتحديث قاعدة البيانات. يرجى الانتظار...'
                    : 'Looking up historical exchange rates for each item creation date and updating your database. Please wait...'}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Property Document Preview Modal */}
      <DocumentPreviewModal 
        isOpen={!!previewDoc} 
        file={previewDoc} 
        onClose={() => setPreviewDoc(null)} 
        language={language} 
      />
    </div>
  );
}

function getBillCategoryGroup(bill: Bill, language: string): string {
  if (bill.name && bill.name.trim() !== '') {
    return bill.name.trim();
  }
  const predefined = getPredefinedCategories(language);
  if (bill.category) {
    const found = predefined.find(
      c => c.code.toLowerCase() === bill.category!.toLowerCase() || c.label.toLowerCase() === bill.category!.toLowerCase()
    );
    if (found) return found.label;
    return bill.category;
  }
  return 'General';
}

function getBillCategoryLabel(bill: Bill, language: string): string {
  const predefined = getPredefinedCategories(language);
  if (bill.category) {
    const found = predefined.find(
      c => c.code.toLowerCase() === bill.category!.toLowerCase() || c.label.toLowerCase() === bill.category!.toLowerCase()
    );
    if (found) return found.label;
    return bill.category;
  }
  const foundByName = predefined.find(
    c => c.code.toLowerCase() === bill.name.toLowerCase() || c.label.toLowerCase() === bill.name.toLowerCase()
  );
  if (foundByName) return foundByName.label;
  return 'General';
}

function ExpenseStatisticsDrawer({
  isOpen,
  onClose,
  expenses,
  language,
  currencySymbol,
  onNavigate
}: {
  isOpen: boolean;
  onClose: () => void;
  expenses: Bill[];
  language: string;
  currencySymbol: string;
  onNavigate: (s: Screen, d: TransitionDirection) => void;
}) {
  const isRTL = language === 'he';
  const { theme } = useLanguage();
  const isLight = theme === 'light';

  const categoriesList = React.useMemo(() => {
    const cats = new Set<string>();
    expenses.forEach(exp => {
      cats.add(getBillCategoryGroup(exp, language));
    });
    return Array.from(cats);
  }, [expenses, language]);

  // Keep track of active year per category/widget
  const [activeYears, setActiveYears] = React.useState<Record<string, number>>({});

  // Initialize activeYears for new categories to their highest year of data, or current year
  React.useEffect(() => {
    const updated = { ...activeYears };
    let changed = false;
    categoriesList.forEach(cat => {
      if (updated[cat] === undefined) {
        const catYears = expenses
          .filter(e => getBillCategoryGroup(e, language) === cat && e.date)
          .map(e => parseInt(e.date.split('-')[0], 10))
          .filter(yr => !isNaN(yr));
        
        updated[cat] = catYears.length > 0 ? Math.max(...catYears) : new Date().getFullYear();
        changed = true;
      }
    });
    if (changed) {
      setActiveYears(updated);
    }
  }, [categoriesList, expenses, language]);

  const widgetData = React.useMemo(() => {
    const data: Record<string, number[]> = {};
    categoriesList.forEach(cat => {
      const year = activeYears[cat] || new Date().getFullYear();
      data[cat] = Array(12).fill(0);
      
      expenses.forEach(expense => {
        const catName = getBillCategoryGroup(expense, language);
        if (catName === cat && expense.date) {
          const dateParts = expense.date.split('-');
          if (dateParts.length >= 2) {
            const yr = parseInt(dateParts[0], 10);
            const mIdx = parseInt(dateParts[1], 10) - 1;
            if (yr === year && mIdx >= 0 && mIdx < 12) {
              data[cat][mIdx] += expense.amount;
            }
          }
        }
      });
    });
    return data;
  }, [categoriesList, expenses, activeYears, language]);

  const monthsList = language === 'he' 
    ? ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יוני', 'יולי', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="expense-stats-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black z-[1000] cursor-pointer"
        />
      )}
      {isOpen && (
        <motion.div
          key="expense-stats-drawer"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className={`fixed inset-y-0 right-0 w-80 max-w-[85vw] ${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#0c130d] border-[#1a211b]'} border-l z-[1001] shadow-2xl p-5 flex flex-col justify-between`}
        >
            <div className="flex flex-col h-full overflow-hidden">
              <div className={`flex items-center justify-between pb-4 border-b ${isLight ? 'border-[#d1dbd2]' : 'border-[#1a211b]'} mb-4 flex-shrink-0`}>
                <h3 className={`text-lg font-black tracking-tight flex items-center gap-2 ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                  <BarChart3 className="text-[#2ecc71]" size={18} />
                  <span>{language === 'he' ? 'פיננסים של הוצאות' : language === 'ru' ? 'Финансы расходов' : language === 'fr' ? 'Finances des dépenses' : language === 'zh' ? '费用财务' : language === 'ar' ? 'مالية المصاريف' : 'Expense Financials'}</span>
                </h3>
                <button 
                  onClick={onClose}
                  className={`${isLight ? 'text-[#4a5a4c] hover:text-[#0f1811] hover:bg-[#e2e8e2]' : 'text-[#869486] hover:text-[#2ecc71] hover:bg-[#1a211b]'} p-1.5 rounded-lg transition-all`}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-6 pr-1">
                {categoriesList.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
                    <div className={`w-16 h-16 ${isLight ? 'bg-white border-[#d1dbd2] text-[#869486]' : 'bg-[#121a14] border-[#1a211b] text-[#869486]/40'} rounded-2xl flex items-center justify-center shadow-inner border`}>
                      <BarChart3 size={32} />
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-base mb-1 ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                        {language === 'he' ? 'אין נתוני הוצאות' : 'No Expense Data'}
                      </h4>
                      <p className={`text-xs font-bold leading-relaxed max-w-[200px] mx-auto ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {language === 'he' 
                          ? 'הוסף הוצאות תחילה כדי להציג את הנתונים הפיננסיים הוויזואליים שלך.' 
                          : 'Add some expenses first to see visual financials.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  Object.entries(widgetData as Record<string, number[]>).map(([category, monthlySums], catIdx) => {
                    const maxVal = Math.max(...monthlySums, 25);
                    const currentYear = activeYears[category] || new Date().getFullYear();
                    const sampleBill = expenses.find(e => getBillCategoryGroup(e, language) === category);
                    const subLabel = sampleBill ? getBillCategoryLabel(sampleBill, language) : '';
                    return (
                      <div key={`exp-cat-${category}-${catIdx}`} className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#3d4a3e]/60 shadow-md'} border rounded-xl p-4 animate-in fade-in duration-300`}>
                        <div className={`flex items-center justify-between mb-4 border-b ${isLight ? 'border-[#d1dbd2]' : 'border-[#1a211b]/20'} pb-1.5 w-full min-w-0`}>
                          <div className="flex-1 text-left min-w-0 mr-2">
                            <h4 className={`font-extrabold text-sm truncate ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                              {category}
                            </h4>
                            {subLabel && subLabel.toLowerCase() !== category.toLowerCase() && (
                              <p className={`text-[10px] font-bold truncate mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                {subLabel}
                              </p>
                            )}
                          </div>
                          <div className={`flex items-center gap-1 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/15'} px-2 py-0.5 rounded-lg border select-none shrink-0`} style={{ direction: 'ltr' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveYears(prev => ({ ...prev, [category]: currentYear - 1 }));
                              }}
                              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#e2e8e2]' : 'text-[#869486] hover:text-[#2ecc71] hover:bg-[#252f26]'} transition-all p-0.5 cursor-pointer rounded`}
                              title={language === 'he' ? 'שנה קודמת' : 'Previous year'}
                            >
                              <ChevronLeft size={13} />
                            </button>
                            <span className={`text-[10px] font-black font-mono ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} min-w-[70px] text-center`}>
                              {isRTL ? 'שנה: ' : 'Year: '}{currentYear}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveYears(prev => ({ ...prev, [category]: currentYear + 1 }));
                              }}
                              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#e2e8e2]' : 'text-[#869486] hover:text-[#2ecc71] hover:bg-[#252f26]'} transition-all p-0.5 cursor-pointer rounded`}
                              title={language === 'he' ? 'שנה הבאה' : 'Next year'}
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex items-center">
                          {/* Y-axis Title */}
                          <div className={`text-[7px] font-black uppercase ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} tracking-widest select-none -rotate-90 origin-center translate-y-3 shrink-0 mr-1.5 w-3 leading-none whitespace-nowrap`}>
                            {language === 'he' ? 'סכום' : 'amount'} ({currencySymbol})
                          </div>
                          
                          {/* Y-axis labels / scale */}
                          <div className={`flex flex-col justify-between h-28 pr-1.5 text-[8px] font-mono ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} font-bold text-right w-8 select-none leading-none`}>
                            <span>{Math.round(maxVal)}</span>
                            <span>{Math.round(maxVal / 2)}</span>
                            <span>0</span>
                          </div>

                          {/* Chart Grid Area */}
                          <div className={`relative h-28 flex-1 flex items-end justify-between px-1 border-b ${isLight ? 'border-[#d1dbd2]' : 'border-[#2e372e]/60'}`}>
                            {/* Horizontal grid lines */}
                            <div className={`absolute inset-x-0 top-0 border-t ${isLight ? 'border-[#e2e8e2]' : 'border-[#1a211b]/30'} pointer-events-none`} />
                            <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 border-t ${isLight ? 'border-[#e2e8e2]' : 'border-[#1a211b]/30'} pointer-events-none`} />
                            <div className="absolute inset-x-0 bottom-0 pointer-events-none" />
                            
                            {/* The 12 monthly bars */}
                            {monthlySums.map((val, mIdx) => {
                              const heightPercent = val ? (val / maxVal * 100) : 0;
                              return (
                                <div key={`m-bar-${category}-${mIdx}`} className="relative flex flex-col items-center flex-1 h-full pt-1 group">
                                  {/* Bar wrapper */}
                                  <div className={`absolute bottom-0 w-2 xs:w-2.5 sm:w-3 ${isLight ? 'bg-[#f0f4f0]' : 'bg-[#1a211b]'} h-full rounded-t-sm flex items-end justify-center`}>
                                    {heightPercent > 0 && (
                                      <motion.div 
                                        initial={{ height: 0 }}
                                        animate={{ height: `${heightPercent}%` }}
                                        transition={{ duration: 0.6, ease: "easeOut" }}
                                        className="w-full bg-[#4285f4] rounded-t-sm transition-all duration-300 hover:bg-[#34a853] hover:shadow-lg hover:shadow-[#34a853]/20 relative cursor-pointer"
                                      >
                                        {/* Tooltip on hover */}
                                        <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2]' : 'bg-[#0a110b] text-white border-[#2ecc71]/40'} text-[8px] font-mono font-black py-1 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-xl border`}>
                                          {currencySymbol}{val.toLocaleString()}
                                        </div>
                                      </motion.div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Month labels at bottom, slightly offset left and rotated -45 degrees */}
                        <div className="flex pl-[48px] pt-2 justify-between">
                          {monthsList.map((m, mIdx) => (
                            <div key={`m-lbl-${category}-${mIdx}`} className={`text-[7px] font-black ${isLight ? 'text-[#4a5a4c]' : 'text-[#5a6a5a]'} text-center w-full select-none -rotate-45 origin-top-left -translate-x-1 whitespace-nowrap`}>
                              {m}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className={`pt-4 border-t ${isLight ? 'border-[#d1dbd2]' : 'border-[#1a211b]'} flex-shrink-0`}>
              <button 
                onClick={() => {
                  try {
                    onClose();
                    onNavigate('stats', 'slide_up');
                  } catch (e) {
                    console.warn('[Navigation Safe] Error navigating to stats:', e);
                  }
                }}
                className={`w-full text-center text-xs font-semibold ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} hover:underline flex items-center justify-center gap-1.5 py-1 cursor-pointer`}
              >
                <span>{language === 'he' ? 'למידע נוסף לחץ כאן...' : 'To learn more click here...'}</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}

function getPropertyCurrency(property: Property | null, fallbackSymbol: string): string {
  if (!property || !property.currency || typeof property.currency !== 'string') return fallbackSymbol || '$';
  try {
    const match = property.currency.match(/\(([^)]+)\)/);
    if (match && match[1]) return match[1];
    const c = property.currency.toUpperCase();
    if (c.includes('EUR') || c.includes('€')) return '€';
    if (c.includes('ILS') || c.includes('₪')) return '₪';
    if (c.includes('GBP') || c.includes('£')) return '£';
    if (c.includes('GEL') || c.includes('₾')) return '₾';
    if (c.includes('USD') || c.includes('$')) return '$';
  } catch (e) {
    console.error("Error in getPropertyCurrency:", e);
  }
  return fallbackSymbol || '$';
}

function getCountryFromString(str: string): string {
  if (!str) return '';
  const s = str.toLowerCase();
  if (s.includes('greece') || s.includes('grec') || s.includes('athens') || s.includes('יוון') || s.includes('אתונה')) return 'Greece';
  if (s.includes('israel') || s.includes('ישראל') || s.includes('tel aviv') || s.includes('תל אביב') || s.includes('jerusalem') || s.includes('ירושלים') || s.includes('סופר גז') || s.includes('חשמל לישראל')) return 'Israel';
  if (s.includes('georgia') || s.includes('גאורגיה') || s.includes('גרוזיה') || s.includes('batumi') || s.includes('batummi') || s.includes('בטומי') || s.includes('tbilisi') || s.includes('טביליסי') || s.includes('lari')) return 'Georgia';
  if (s.includes('usa') || s.includes('united states') || s.includes('america') || s.includes('ארה"ב') || s.includes('ארצות הברית')) return 'USA';
  if (s.includes('uk') || s.includes('united kingdom') || s.includes('london') || s.includes('בריטניה') || s.includes('לונדון')) return 'UK';
  if (s.includes('cyprus') || s.includes('קפריסין') || s.includes('larnaca') || s.includes('לרנקה')) return 'Cyprus';
  if (s.includes('spain') || s.includes('ספרד') || s.includes('madrid') || s.includes('barcelona')) return 'Spain';
  if (s.includes('germany') || s.includes('גרמניה') || s.includes('berlin')) return 'Germany';
  if (s.includes('france') || s.includes('צרפת') || s.includes('paris')) return 'France';
  if (s.includes('italy') || s.includes('איטליה') || s.includes('rome')) return 'Italy';
  
  const parts = str.split(',');
  const lastPart = parts[parts.length - 1].trim();
  if (lastPart) {
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1).toLowerCase();
  }
  return '';
}

function getPropertyCountry(property: Property | null): string {
  if (!property) return '';
  const fromAddr = getCountryFromString(property.address || '');
  if (fromAddr) return fromAddr;
  return getCountryFromString(property.name || '');
}

function getBillingCycleKey(profile: any, proMode: boolean): string {
  if (!proMode) return 'free_cycle';
  const renewalStr = profile?.subscriptionRenewalDate || profile?.subscriptionStartDate;
  if (!renewalStr) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const renewalDate = new Date(renewalStr);
  if (isNaN(renewalDate.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const today = new Date();
  let resetDate = new Date(today.getFullYear(), today.getMonth(), renewalDate.getDate());
  if (today < resetDate) {
    const prevMonth = today.getMonth() === 0 ? 11 : today.getMonth() - 1;
    const prevYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    resetDate = new Date(prevYear, prevMonth, renewalDate.getDate());
  }
  return resetDate.toISOString().slice(0, 10);
}

function getNextResetDate(profile: any): Date {
  const startDateStr = profile?.subscriptionStartDate || profile?.subscriptionRenewalDate;
  const today = new Date();
  let dayOfReset = 1;
  if (startDateStr) {
    const d = new Date(startDateStr);
    if (!isNaN(d.getTime())) {
      dayOfReset = d.getDate();
    }
  }
  let nextReset = new Date(today.getFullYear(), today.getMonth(), dayOfReset);
  if (today.getTime() >= nextReset.getTime()) {
    nextReset = new Date(today.getFullYear(), today.getMonth() + 1, dayOfReset);
  }
  return nextReset;
}

function checkTenantsRadarAccess(userProfile: any) {
  const isPro = checkIsPremiumActive(userProfile);
  const limit = isPro ? 10 : 1;
  const cycleKey = getBillingCycleKey(userProfile, isPro);
  const storageKey = `pg_usage_${userProfile?.email || 'guest'}_tenants_radar_${cycleKey}`;
  
  const currentUsageStr = localStorage.getItem(storageKey);
  const currentUsage = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
  
  return {
    allowed: currentUsage < limit,
    currentUsage,
    limit,
    isPro,
    storageKey,
    cycleKey
  };
}

function PropertyDetail({ property, viewPhase, onSetViewPhase, onNavigate, onDeleteMilestone, onEditMilestone, onAddMilestone, onViewMilestone, onUpdateProperty, tenants, onDeleteTenant, onEditTenant, onDeleteTask, onEditTask, onAddTask, onDeleteBill, onEditBill, onAddExpense, activeDetailTab, setActiveDetailTab, onEditContact, contacts, onAddGlobalContact, onAddContact, onAddTenant, suppliers = [], setSuppliers, onDuplicateTask, onDuplicateBill, properties = [], userProfile, onShowUpgrade, onOpenCurrencyConverter, alertNavigationTarget, onClearAlertNavigationTarget, onSelectBlogArticle }: { 
  property: Property, 
  viewPhase: 'planning' | 'work' | 'ready' | null,
  onSetViewPhase: (phase: 'planning' | 'work' | 'ready' | null) => void,
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onDeleteMilestone: (id: string) => void, 
  onEditMilestone: (m: Milestone) => void, 
  onAddMilestone: () => void,
  onViewMilestone: (m: Milestone) => void,
  onUpdateProperty: (p: Property, silent?: boolean) => void,
  tenants: Tenant[],
  onDeleteTenant: (id: string) => void,
  onEditTenant: (t: Tenant) => void,
  onDeleteTask: (id: string) => void,
  onEditTask: (t: MilestoneTask) => void,
  onAddTask: () => void,
  onDeleteBill: (id: string) => void,
  onEditBill: (b: Bill) => void,
  onAddExpense?: () => void,
  activeDetailTab: string,
  setActiveDetailTab: (s: string) => void,
  onEditContact: (c: MilestoneContact) => void,
  contacts: MilestoneContact[],
  onAddGlobalContact: (c: MilestoneContact) => void,
  onAddContact: () => void,
  onAddTenant: () => void,
  suppliers?: SupplierService[],
  setSuppliers?: React.Dispatch<React.SetStateAction<SupplierService[]>>,
  onDuplicateTask?: (t: MilestoneTask) => void,
  onDuplicateBill?: (b: Bill) => void,
  properties?: Property[],
  userProfile?: UserProfile,
  onShowUpgrade?: (title: string, message: string) => void,
  onOpenCurrencyConverter?: () => void,
  alertNavigationTarget?: { type: string; id: string; timestamp: number } | null,
  onClearAlertNavigationTarget?: () => void,
  onSelectBlogArticle?: (article: BlogArticle) => void
}) {
  if (viewPhase === 'ready' || (property.status === 'ready' && !viewPhase)) {
    return <PropertyReadyView 
      property={property} 
      onNavigate={onNavigate} 
      onSetViewPhase={onSetViewPhase}
      tenants={tenants} 
      onDeleteTenant={onDeleteTenant}
      onEditTenant={onEditTenant}
      onAddTenant={onAddTenant}
      onDeleteTask={onDeleteTask}
      onEditTask={onEditTask}
      onUpdateProperty={onUpdateProperty}
      onDeleteBill={onDeleteBill}
      onEditBill={onEditBill}
      onAddExpense={onAddExpense}
      activeTab={activeDetailTab}
      setActiveTab={setActiveDetailTab}
      suppliers={suppliers}
      setSuppliers={setSuppliers}
      properties={properties}
      userProfile={userProfile}
      onShowUpgrade={onShowUpgrade}
      onOpenCurrencyConverter={onOpenCurrencyConverter}
      alertNavigationTarget={alertNavigationTarget}
      onClearAlertNavigationTarget={onClearAlertNavigationTarget}
      onSelectBlogArticle={onSelectBlogArticle}
    />;
  }
  return (
    <PropertyPhaseView 
      property={property} 
      userProfile={userProfile}
      viewPhase={viewPhase as any}
      onSetViewPhase={onSetViewPhase}
      onNavigate={onNavigate} 
      onDeleteMilestone={onDeleteMilestone} 
      onEditMilestone={onEditMilestone} 
      onAddMilestone={onAddMilestone}
      onViewMilestone={onViewMilestone}
      onUpdateProperty={onUpdateProperty} 
      onDeleteTask={onDeleteTask}
      onEditTask={onEditTask}
      onAddTask={onAddTask}
      onDeleteContact={(id) => {
        const updatedContacts = (property.contacts || []).filter(c => c.id !== id);
        onUpdateProperty({ ...property, contacts: updatedContacts });
      }}
      onEditContact={onEditContact}
      globalContacts={contacts}
      onAddGlobalContact={onAddGlobalContact}
      onDeleteBill={onDeleteBill}
      onEditBill={onEditBill}
      onAddExpense={onAddExpense}
      activeCategory={activeDetailTab as any}
      setActiveCategory={setActiveDetailTab}
      onAddContact={onAddContact}
      suppliers={suppliers}
      setSuppliers={setSuppliers}
      onDuplicateTask={onDuplicateTask}
      onDuplicateBill={onDuplicateBill}
      alertNavigationTarget={alertNavigationTarget}
      onClearAlertNavigationTarget={onClearAlertNavigationTarget}
      onSelectBlogArticle={onSelectBlogArticle}
    />
  );
}


const getItemCreationTime = (item: { id?: string; createdAt?: number | string; date?: string; dueDate?: Date | string | null; reminderDate?: Date | string | null }): number => {
  if (item.createdAt) {
    const t = new Date(item.createdAt).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  if (item.id) {
    const match = item.id.match(/\d{10,}/);
    if (match) {
      const parsed = parseInt(match[0], 10);
      if (!isNaN(parsed) && parsed > 1000000000000) {
        return parsed;
      }
    }
  }
  if (item.date) {
    const t = new Date(item.date).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  if (item.dueDate) {
    const t = new Date(item.dueDate).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  if (item.reminderDate) {
    const t = new Date(item.reminderDate).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  return 0;
};
export {
  AddNewProperty,
  PropertiesManager,
  PropertyDetail,
  getBillCategoryGroup,
  getBillCategoryLabel,
  ExpenseStatisticsDrawer,
  getPropertyCurrency,
  getCountryFromString,
  getPropertyCountry,
  getBillingCycleKey,
  getNextResetDate,
  checkTenantsRadarAccess,
  getItemCreationTime
};
