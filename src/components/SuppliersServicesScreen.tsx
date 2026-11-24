
import { auth, logAnalyticsEvent } from '../lib/firebase';
import { saveSupplier, deleteSupplier, getSuppliers } from '../lib/firestoreService';
import { isSampleMockProperty } from '../utils/dataRecovery';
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
import { checkIsPremiumActive, getContactConnectedProperties, getTenantPayments, deduplicateTenants, getPropertyNetIncome, getBillOccurrences, getNextPaymentDate } from '../utils/tenantHelpers';
import { GOOGLE_MAPS_API_KEY, hasValidMapsKey, PROPERTY_COLORS, PropertyMarkers, PropertyMap, PreviewMap, PropertyMarker, MapSetupSplash } from './PropertyMapMarkers';
import { AppLogo } from './AppLogo';
import { SplashScreen } from './SplashScreen';
import { AboutScreen } from './AboutScreen';
import { LanguageSettingsScreen } from './LanguageSettingsScreen';
import { AddTenantScreen } from './AddTenantScreen';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { compressImage, compressObjectImages } from '../lib/imageCompressor';
import { saveUserCustomCategories, fetchUserCustomCategories } from '../lib/firestoreService';
import { adService } from '../services/adService';
import { ConfettiCanvas } from './ConfettiCanvas';
import { DesktopPropertiesView } from './DesktopPropertiesView';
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

function ActivityItem({ icon, title, subtitle, amount, amountColor }: { icon: React.ReactNode, title: string, subtitle: string, amount: string, amountColor: string, key?: any }) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';
  return (
    <div className={`flex items-center gap-4 p-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#1a211b] border-[#2ece72]/30'} rounded-2xl border`}>
      <div className="w-12 h-12 bg-[#2f372f]/50 rounded-xl flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1">
        <h5 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{title}</h5>
        <p className={`text-[10px] font-bold ${isLight ? 'text-slate-500' : 'text-[#869486]'} mt-0.5`}>{subtitle}</p>
      </div>
      <div className={`text-sm font-bold ${amountColor}`}>
        {amount}
      </div>
    </div>
  );
}

const SUPPLIERS_TRANSLATIONS: Record<string, Record<string, string>> = {
  editService: { en: 'Edit Service', he: 'ערוך שירות', ru: 'Редактировать услугу', fr: 'Modifier le service', zh: '编辑服务', ar: 'تعديل الخدمة' },
  addServices: { en: 'Add Service', he: 'הוסף שירות', ru: 'Добавить услугу', fr: 'Ajouter un service', zh: '添加服务', ar: 'إضافة خدمة' },
  supplierDetails: { en: 'SUPPLIER & SERVICE DETAILS', he: 'פרטי ספק ושירות', ru: 'ДЕТАЛИ ПОСТАВЩИКА И УСЛУГИ', fr: 'DÉTAILS DU FOURNISSEUR & DU SERVICE', zh: '供应商和服务详情', ar: 'تفاصيل المورد والخدمة' },
  supplierName: { en: 'Service / Supplier Name', he: 'שם השירות / ספק', ru: 'Название услуги / Поставщика', fr: 'Nom du service / Fournisseur', zh: '服务/供应商名称', ar: 'اسم الخدمة / المورد' },
  supplierPlaceholder: { en: 'e.g. Electric Co, Gas Supplier, Tax Agency', he: 'לדוגמה: ביטוח דירה, חברת גז', ru: 'например, Электросети, Поставщик газа', fr: "ex. Cie d'électricité, Fournisseur de gaz", zh: '例如：电力公司，天然气供应商，税务机关', ar: 'مثال: شركة الكهرباء، شركة الغاز، التأمين' },
  category: { en: 'Category', he: 'קטגוריה', ru: 'Категория', fr: 'Catégorie', zh: '类别', ar: 'التصنيف' },
  detailsLabel: { en: 'Details / Account Number / Notes', he: 'פרטים / מספר מנוי / הערות', ru: 'Детали / Номер счета / Примечания', fr: 'Détails / Numéro de compte / Notes', zh: '详情/账号/备注', ar: 'التفاصيل / رقم الحساب / ملاحظات' },
  detailsPlaceholder: { en: 'e.g. Account No: 12345, Contract details, notes...', he: 'לדוגמה: מספר חשבון חוזה, כתובת, שעות פעילות...', ru: 'например, Счет №: 12345, условия договора...', fr: 'ex. N° de compte: 12345, détails du contrat...', zh: '例如：账号：12345，合同细节，备注...', ar: 'مثال: رقم الحساب 12345، تفاصيل العقد، ملاحظات...' },
  phone: { en: 'Phone', he: 'טלפון', ru: 'Телефон', fr: 'Téléphone', zh: '电话', ar: 'الهاتف' },
  phonePlaceholder: { en: 'e.g. +1 (555) 1234567', he: 'e.g. +1 (555) 1234567', ru: 'e.g. +1 (555) 1234567', fr: 'e.g. +1 (555) 1234567', zh: 'e.g. +1 (555) 1234567', ar: 'e.g. +1 (555) 1234567' },
  email: { en: 'Email', he: 'דואר אלקטרוני', ru: 'Эл. почта', fr: 'E-mail', zh: '电子邮件', ar: 'البريد الإلكتروني' },
  emailPlaceholder: { en: 'e.g. johnsmith@example.com', he: 'e.g. johnsmith@example.com', ru: 'e.g. johnsmith@example.com', fr: 'e.g. johnsmith@example.com', zh: 'e.g. johnsmith@example.com', ar: 'e.g. johnsmith@example.com' },
  address: { en: 'Address', he: 'כתובת', ru: 'Адрес', fr: 'Adresse', zh: '地址', ar: 'العنوان' },
  addressPlaceholder: { en: 'e.g. 26 Stadiu St, Athens', he: 'לדוגמה: רחוב הרצל 10, תל אביב', ru: 'например, ул. Ленина 10, Москва', fr: 'ex. 10 rue de Rivoli, Paris', zh: '例如：北京市朝阳区建国门外大街1号', ar: 'مثال: شارع الملك فيصل 10، الرياض' },
  docsAndImages: { en: 'Documents & Images', he: 'מסמכים ותמונות', ru: 'Документы и изображения', fr: 'Documents & Images', zh: '文档和图片', ar: 'المستندات والصور' },
  files: { en: 'Files', he: 'קבצים', ru: 'Файлы', fr: 'Fichiers', zh: '文件', ar: 'الملفات' },
  tapToUpload: { en: 'Tap to Upload Files', he: 'לחץ להעלאת קבצים', ru: 'Нажмите, чтобы загрузить файлы', fr: 'Appuyez pour charger des fichiers', zh: '点击上传文件', ar: 'اضغط لرفع الملفات' },
  uploadFormats: { en: 'PDF, PNG, JPG, Word up to 10MB', he: 'תומך בתמונות ובמסמכים עד 10MB (PDF, PNG, JPG, Word)', ru: 'PDF, PNG, JPG, Word до 10 МБ', fr: 'PDF, PNG, JPG, Word jusqu’à 10 Mo', zh: 'PDF, PNG, JPG, Word 最大 10MB', ar: 'يدعم الصور والمستندات حتى 10MB (PDF, PNG, JPG, Word)' },
  updateService: { en: 'Update Service', he: 'עדכן שירות', ru: 'Обновить услугу', fr: 'Mettre à jour le service', zh: '更新服务', ar: 'تحديث الخدمة' },
  saveService: { en: 'Save Service', he: 'שמור שירות', ru: 'Сохранить услугу', fr: 'Enregistrer le service', zh: '保存服务', ar: 'حفظ الخدمة' },
  saveChanges: { en: 'Save Changes', he: 'שמור שינויים', ru: 'Сохранить изменения', fr: 'Enregistrer les modifications', zh: '保存更改', ar: 'حفظ التغييرات' },
  deleteService: { en: 'Delete Service', he: 'מחק שירות', ru: 'מחק שירות', fr: 'Supprimer le service', zh: '删除服务', ar: 'حذف الخدمة' },
  suppliersAndServices: { en: 'Suppliers & Services', he: 'ספקים ושירותים', ru: 'Поставщики и услуги', fr: 'Fournisseurs & Services', zh: '供应商和服务', ar: 'الموردون والخدمات' },
  accountManagement: { en: 'Account Management', he: 'ניהול ספקי שירות', ru: 'Управление счетами', fr: 'Gestion de compte', zh: '账户管理', ar: 'إدارة حسابات الموردين' },
  supplierHeaderDesc: { en: 'Summarize the information related to all your suppliers accounts in one place', he: 'רכז את המידע הקשור לכל חשבונות הספקים שלך במקום אחד', ru: 'Соберите всю информацию о счетах поставщиков в одном месте', fr: 'Rassemblez les informations de vos fournisseurs en un seul endroit', zh: '将与您所有供应商账户相关的信息汇总到一处', ar: 'رتب وجمّع كافة بيانات حسابات الموردين والخدمات في مكان واحد' },
  addSupplierOrService: { en: 'Add Supplier or service', he: 'הוסף ספק או שירות', ru: 'Добавить поставщика или услугу', fr: 'Ajouter un fournisseur ou un service', zh: '添加供应商或服务', ar: 'إضافة مورد أو خدمة' },
  letsGetOrganized: { en: "Let's get organized", he: 'ארגון אנשי הקשר שלך', ru: 'Давайте наведем порядок', fr: 'Organisons-nous', zh: '让我们井井有条', ar: 'تنظيم جهات الاتصال' },
  letsGetOrganizedDesc: { en: 'Manage contact persons, accounts, invoices, and vital info for electricity, water, internet, and insurances down to details.', he: 'נהל אנשי קשר, חשבונות, חשבוניות ומידע חיוני עבור חשמל, מים, אינטרנט וביטוחים – עד לפרטים הקטנים.', ru: 'Управляйте контактами, счетами, инвойсами и важной информацией по электричеству, воде, интернету и страховкам.', fr: "Gerez les contacts, comptes, factures et informations vitales pour l'electricite, l'eau, internet et les assurances.", zh: '管理用于电力、水、互联网以及保险的联系人、账户、发票以及关键信息。', ar: 'أدر جهات الاتصال والحسابات والفواتير والمعلومات الهامة للكهرباء والمياه والإنترنت والتأمين بدقة.' },
  getStarted: { en: 'GET STARTED', he: 'בואו נתחיל', ru: 'НАЧАТЬ', fr: 'COMMENCER', zh: '开始使用', ar: 'ابدأ الآن' },
  lastPayment: { en: 'Last Payment', he: 'תשלום אחרון', ru: 'Последний платеж', fr: 'Dernier paiement', zh: '最近付款', ar: 'آخر دفعة' },
  nextRenewal: { en: 'Next renewal', he: 'חידוש הבא', ru: 'Следующее продление', fr: 'Prochain renouvellement', zh: '下次续订', ar: 'التجديد القادم' },
  monthlyAverage: { en: 'Monthly average', he: 'ממוצע חודשי', ru: 'Среднемесячный', fr: 'Moyenne mensuelle', zh: '月度平均', ar: 'المتوسط الشهري' },
  filesAttached: { en: 'files attached', he: 'קבצים מצורפים', ru: 'файлов прикреплено', fr: 'fichiers joints', zh: '个附件', ar: 'ملفات مرفقة' },
  filterByCounter: { en: 'Counter / Service', he: 'מונה / שירות', ru: 'Счетчик / Услуга', fr: 'Compteur / Service', zh: '表计 / 服务', ar: 'العداد / الخدمة' },
  filterByProperty: { en: 'Property', he: 'נכס', ru: 'Объект', fr: 'Propriété', zh: '房产', ar: 'العقار' },
  allCounters: { en: 'All Counters & Services', he: 'כל המונים והשירותים', ru: 'Все счетчики и услуги', fr: 'Tous les compteurs et services', zh: '所有表计与服务', ar: 'جميع العدادات والخدمات' },
  allProperties: { en: 'All Properties', he: 'כל הנכסים', ru: 'Все объекты', fr: 'Toutes les propriétés', zh: '所有房产', ar: 'جميع العقارات' },
  unassignedProperty: { en: 'General / Unassigned', he: 'כללי / ללא שיוך נכס', ru: 'Общее / Без привязки', fr: 'Général / Non assigné', zh: '通用/未分配', ar: 'عام / غير مخصص لعقار' },
  noSuppliersMatchingFilters: { en: 'No suppliers match the selected filters.', he: 'לא נמצאו ספקים או שירותים התואמים את המסננים שנבחרו.', ru: 'По выбранным фильтрам поставщики не найдены.', fr: 'Aucun fournisseur ne correspond aux filtres sélectionnés.', zh: '没有符合所选筛选条件的供应商。', ar: 'لا توجد خدمات أو موردين يطابقون خيارات التصفية المحددة.' },
  clearFilters: { en: 'Clear Filters', he: 'נקה מסננים', ru: 'Сбросить фильтры', fr: 'Effacer les filtres', zh: '清除筛选', ar: 'مسح التصفيات' },
  clear: { en: 'Clear', he: 'נקה', ru: 'Сброс', fr: 'Effacer', zh: '清除', ar: 'مسح' }
};

function getSupplierTranslation(key: string, language: string = 'en'): string {
  const lang = (language === 'he' || language === 'en' || language === 'ru' || language === 'fr' || language === 'zh' || language === 'ar') ? language : 'en';
  return SUPPLIERS_TRANSLATIONS[key]?.[lang] || SUPPLIERS_TRANSLATIONS[key]?.['en'] || key;
}

function isSupplierUsedInProperty(item: SupplierService, property: Property): boolean {
  if (!item || !property) return false;

  // 1. Direct propertyId match on supplier
  if (item.propertyId && item.propertyId === property.id) {
    return true;
  }

  // 2. Included in property.serviceIds
  if (property.serviceIds && Array.isArray(property.serviceIds) && property.serviceIds.includes(item.id)) {
    return true;
  }

  const normItemName = item.name.trim().toLowerCase();

  const matchName = (candidateName?: string, candidateNotes?: string) => {
    if (!candidateName) return false;
    const normCand = candidateName.trim().toLowerCase();
    if (normCand === normItemName) return true;
    if (normCand.length > 2 && normItemName.length > 2) {
      if (normCand.includes(normItemName) || normItemName.includes(normCand)) {
        return true;
      }
    }
    if (candidateNotes) {
      const normNotes = candidateNotes.toLowerCase();
      if (normNotes.includes(normItemName)) return true;
    }
    return false;
  };

  // 3. Direct property.bills (expenses)
  if (property.bills && Array.isArray(property.bills)) {
    const hasBill = property.bills.some(b => matchName(b.name, b.notes));
    if (hasBill) return true;
  }

  // 4. Milestone expenses
  if (property.milestones && Array.isArray(property.milestones)) {
    const hasMilestoneExp = property.milestones.some(m => {
      if (!m.expenses || !Array.isArray(m.expenses)) return false;
      return m.expenses.some(exp => matchName(exp.name, exp.details));
    });
    if (hasMilestoneExp) return true;
  }

  return false;
}

function SuppliersServicesScreen({ 
  onNavigate,
  properties = [],
  onUpdateProperty,
  onSelectProperty,
  setActiveDetailTab,
  suppliers = [],
  setSuppliers,
  onCheckToolUsage,
  selectedProperty,
  userProfile,
  isPro,
  onShowUpgrade
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void,
  properties?: Property[],
  onUpdateProperty?: (p: Property, silent?: boolean) => void,
  onSelectProperty: (prop: Property, phase?: 'planning' | 'work' | 'ready') => void,
  setActiveDetailTab: React.Dispatch<React.SetStateAction<string>>,
  suppliers?: SupplierService[],
  setSuppliers: React.Dispatch<React.SetStateAction<SupplierService[]>>,
  onCheckToolUsage?: (toolName: 'AI Chatbot' | 'AI Portfolio Assistant' | 'Service Radar') => boolean,
  selectedProperty?: Property | null,
  userProfile?: any,
  isPro?: boolean,
  onShowUpgrade?: (title: string, message: string) => void
}) {
  const { language, currencySymbol, isRTL, theme } = useLanguage();
  const isLight = theme === 'light';

  function tLocal(key: string): string {
    return getSupplierTranslation(key, language);
  }

  const uniqueSuppliersList = useMemo(() => getUniqueSuppliers(suppliers), [suppliers]);

  // Resilient cloud supplier load fallback: If suppliers list is empty, fetch immediately from Firestore
  useEffect(() => {
    if (uniqueSuppliersList.length === 0 && auth?.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      const email = auth.currentUser.email || undefined;
      getSuppliers(uid, email).then(fetched => {
        if (fetched && fetched.length > 0) {
          const genuine = fetched.filter((s: any) => !isSampleMockProperty(s));
          if (genuine.length > 0) {
            const unique = getUniqueSuppliers(genuine);
            setSuppliers(unique);
            safeLocalStorageSetItem('property_genius_suppliers', JSON.stringify(unique));
            safeLocalStorageSetItem(`property_genius_suppliers_${uid}`, JSON.stringify(unique));
          }
        }
      }).catch(err => {
        console.warn("[SuppliersServicesScreen] Resilient fallback notice:", err);
      });
    }
  }, [uniqueSuppliersList.length]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLocalRadarOpen, setIsLocalRadarOpen] = useState(false);
  const [radarQuery, setRadarQuery] = useState('');
  const [radarLocation, setRadarLocation] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierService | null>(null);
  const [deletingSupplierItem, setDeletingSupplierItem] = useState<SupplierService | null>(null);
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  const [selectedPropertyFilter, setSelectedPropertyFilter] = useState<string>('all');
  const [selectedCounterFilter, setSelectedCounterFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const propertyOptions = useMemo(() => {
    const list = [
      { value: 'all', label: tLocal('allProperties') },
      ...(properties || []).map(p => ({ value: p.id, label: p.name }))
    ];
    const hasUnassigned = uniqueSuppliersList.some(s => {
      return !(properties || []).some(p => isSupplierUsedInProperty(s, p));
    });
    if (hasUnassigned) {
      list.push({ value: 'unassigned', label: tLocal('unassignedProperty') });
    }
    return list;
  }, [properties, uniqueSuppliersList, language]);

  const counterOptions = useMemo(() => {
    const options = [
      { value: 'all', label: tLocal('allCounters') }
    ];
    
    const presentCategories = Array.from(new Set(uniqueSuppliersList.map(s => s.category).filter(Boolean)));
    const predefined = getPredefinedCategories(language);

    presentCategories.forEach((code: string) => {
      const codeStr = String(code);
      const matched = predefined.find(p => String(p.code).toLowerCase() === codeStr.toLowerCase());
      options.push({
        value: codeStr.toLowerCase(),
        label: matched ? matched.label : codeStr
      });
    });

    return options;
  }, [uniqueSuppliersList, language]);

  const filteredSuppliers = useMemo(() => {
    return uniqueSuppliersList.filter(item => {
      // Search Filter
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const nameMatch = item.name?.toLowerCase().includes(query);
        const detailsMatch = item.details?.toLowerCase().includes(query);
        const addressMatch = item.address?.toLowerCase().includes(query);
        const accountMatch = item.accountNumber?.toLowerCase().includes(query);
        const catMatch = item.category?.toLowerCase().includes(query);
        if (!nameMatch && !detailsMatch && !addressMatch && !accountMatch && !catMatch) {
          return false;
        }
      }

      // Property Filter
      if (selectedPropertyFilter !== 'all') {
        if (selectedPropertyFilter === 'unassigned') {
          const isUsedInAnyProp = (properties || []).some(p => isSupplierUsedInProperty(item, p));
          if (isUsedInAnyProp) return false;
        } else {
          const targetProp = (properties || []).find(p => p.id === selectedPropertyFilter);
          if (!targetProp || !isSupplierUsedInProperty(item, targetProp)) {
            return false;
          }
        }
      }

      // Counter / Service Filter
      if (selectedCounterFilter !== 'all') {
        if (!item.category || item.category.toLowerCase() !== selectedCounterFilter.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [uniqueSuppliersList, searchQuery, selectedPropertyFilter, selectedCounterFilter, properties]);

  const renderFilterBar = () => {
    if (uniqueSuppliersList.length === 0) return null;

    const hasActiveFilters = searchQuery.trim() !== '' || selectedPropertyFilter !== 'all' || selectedCounterFilter !== 'all';

    return (
      <div className={`relative z-30 rounded-2xl p-4 my-5 shadow-sm backdrop-blur-sm border ${
        isLight ? 'bg-white/90 border-[#d1dbd2]' : 'bg-[#121813]/60 border-[#3d4a3e]/25'
      }`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Search Service Option - First item on left in desktop */}
          <div className="flex flex-col gap-1.5">
            <label className={`text-[11px] font-black uppercase tracking-wider flex items-center justify-between select-none ${
              isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
            }`}>
              <span className="flex items-center gap-1.5">
                <Search size={13} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                {language === 'he' ? 'חפש שירות / ספק' : language === 'ar' ? 'بحث عن خدمة / مورد' : 'Search Service / Supplier'}
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`text-[10px] hover:underline cursor-pointer font-bold ${
                    isLight ? 'text-[#129c47]' : 'text-[#2ece72]'
                  }`}
                >
                  {tLocal('clear')}
                </button>
              )}
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'he' ? 'חפש לפי שם, קטגוריה...' : language === 'ar' ? 'بحث بالاسم، التصنيف...' : 'Search by name, category...'}
                className={`w-full py-2.5 pl-9 pr-8 text-xs h-[42px] font-medium rounded-xl border focus:outline-none transition-all ${
                  isLight
                    ? 'bg-[#f0f4f0] border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486] focus:border-[#129c47]'
                    : 'bg-[#121a14] border-[#3d4a3e]/30 text-white placeholder:text-[#5c6e5d] focus:border-[#2ece72]/60'
                }`}
              />
              <Search size={14} className={`absolute left-3 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`} />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-2.5 p-1 rounded-full cursor-pointer hover:bg-black/5 ${
                    isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
                  }`}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Counter / Service Filter */}
          <div className="flex flex-col gap-1.5">
            <label className={`text-[11px] font-black uppercase tracking-wider flex items-center justify-between select-none ${
              isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
            }`}>
              <span className="flex items-center gap-1.5">
                <Zap size={13} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                {tLocal('filterByCounter')}
              </span>
              {selectedCounterFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCounterFilter('all')}
                  className={`text-[10px] hover:underline cursor-pointer font-bold ${
                    isLight ? 'text-[#129c47]' : 'text-[#2ece72]'
                  }`}
                >
                  {tLocal('clear')}
                </button>
              )}
            </label>
            <CustomDropdown
              value={selectedCounterFilter}
              onChange={setSelectedCounterFilter}
              options={counterOptions}
              placeholder={tLocal('allCounters')}
              inputBg={isLight ? "bg-[#f0f4f0] border-[#d1dbd2] hover:border-[#129c47]/50" : "bg-[#121a14] border-[#3d4a3e]/30 hover:border-[#2ece72]/50"}
              buttonClass={`py-2.5 px-4 text-xs h-[42px] font-extrabold ${isLight ? "text-[#0f1811]" : "text-white"}`}
            />
          </div>

          {/* Property Filter */}
          <div className="flex flex-col gap-1.5">
            <label className={`text-[11px] font-black uppercase tracking-wider flex items-center justify-between select-none ${
              isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
            }`}>
              <span className="flex items-center gap-1.5">
                <Building2 size={13} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                {tLocal('filterByProperty')}
              </span>
              {selectedPropertyFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedPropertyFilter('all')}
                  className={`text-[10px] hover:underline cursor-pointer font-bold ${
                    isLight ? 'text-[#129c47]' : 'text-[#2ece72]'
                  }`}
                >
                  {tLocal('clear')}
                </button>
              )}
            </label>
            <CustomDropdown
              value={selectedPropertyFilter}
              onChange={setSelectedPropertyFilter}
              options={propertyOptions}
              placeholder={tLocal('allProperties')}
              inputBg={isLight ? "bg-[#f0f4f0] border-[#d1dbd2] hover:border-[#129c47]/50" : "bg-[#121a14] border-[#3d4a3e]/30 hover:border-[#2ece72]/50"}
              buttonClass={`py-2.5 px-4 text-xs h-[42px] font-extrabold ${isLight ? "text-[#0f1811]" : "text-white"}`}
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className={`mt-3 pt-2.5 border-t flex items-center justify-between text-xs ${
            isLight ? 'border-[#d1dbd2] text-[#4a5a4c]' : 'border-[#3d4a3e]/20 text-[#869486]'
          }`}>
            <span className="font-medium text-[11px]">
              {language === 'he'
                ? `מציג ${filteredSuppliers.length} מתוך ${uniqueSuppliersList.length} ספקים ושירותים`
                : language === 'ar'
                  ? `عرض ${filteredSuppliers.length} من أصل ${uniqueSuppliersList.length} من الموردين والخدمات`
                  : `Showing ${filteredSuppliers.length} of ${uniqueSuppliersList.length} suppliers`}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedPropertyFilter('all');
                setSelectedCounterFilter('all');
              }}
              className={`text-[11px] font-extrabold hover:underline cursor-pointer flex items-center gap-1 ${
                isLight ? 'text-[#129c47]' : 'text-[#2ece72]'
              }`}
            >
              <X size={12} />
              {tLocal('clearFilters')}
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleOpenRadar = () => {
    setIsLocalRadarOpen(true);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const calculateMonthlyAverage = () => {
    const allBills = (properties || []).flatMap(p => p.bills || []);
    if (allBills.length === 0) return 0;
    
    // Sum of all bills
    const totalSum = allBills.reduce((sum, b) => sum + (b.amount || 0), 0);
    
    // Find distinct months (YYYY-MM)
    const months = new Set<string>();
    allBills.forEach(b => {
      if (b.date) {
        const yyyymm = b.date.substring(0, 7); // "YYYY-MM"
        months.add(yyyymm);
      }
    });
    
    const mCount = months.size || 1;
    return totalSum / mCount;
  };

  const getNextRenewalDate = () => {
    const allBills = (properties || []).flatMap(p => p.bills || []);
    const pendingBills = allBills.filter(b => b.status === 'Pending' && b.date);
    
    if (pendingBills.length === 0) {
      return language === 'he' ? 'אין' : language === 'ar' ? 'لا يوجد' : 'None';
    }
    
    const sorted = [...pendingBills].sort((a, b) => a.date.localeCompare(b.date));
    const earliestDate = sorted[0].date;
    
    try {
      const dObj = new Date(earliestDate);
      if (isNaN(dObj.getTime())) return earliestDate;
      
      return dObj.toLocaleDateString(language === 'he' ? 'he-IL' : language === 'ar' ? 'ar-SA' : 'en-US', {
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return earliestDate;
    }
  };

  const getRelatedBills = (supplier: SupplierService) => {
    const list: { bill: Bill; property: Property }[] = [];
    const propsToSearch = selectedProperty ? [selectedProperty] : (properties || []);
    propsToSearch.forEach(p => {
      if (p.bills) {
        p.bills.forEach(b => {
          const catMatch = b.category && b.category.toLowerCase() === supplier.category.toLowerCase();
          const nameMatch = b.name && supplier.name && (
            b.name.toLowerCase().includes(supplier.name.toLowerCase()) ||
            supplier.name.toLowerCase().includes(b.name.toLowerCase())
          );
          
          if (catMatch || nameMatch) {
            list.push({ bill: b, property: p });
          }
        });
      }
    });
    return list.sort((a, b) => b.bill.date.localeCompare(a.bill.date));
  };

  const getLastPayment = (supplier: SupplierService) => {
    const related = getRelatedBills(supplier);
    if (related.length === 0) return currencySymbol + '0.00';
    return `${currencySymbol}${related[0].bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const renderDeleteModal = () => {
    if (!deletingSupplierItem) return null;
    return (
      <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn" onClick={() => setDeletingSupplierItem(null)}>
        <div 
          className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl space-y-5 text-center relative overflow-hidden ${
            isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#121c14] border-red-500/30 text-white'
          }`}
          onClick={e => e.stopPropagation()}
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500 shadow-lg shadow-red-500/10">
            <Trash2 size={28} />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-black">
              {language === 'he' ? 'מחיקת שירות' : language === 'ar' ? 'حذف الخدمة' : 'Delete Service'}
            </h3>
            <p className="text-xs text-[#869486] leading-relaxed font-medium">
              {language === 'he' 
                ? `האם אתה בטוח שברצונך למחוק את "${deletingSupplierItem.name}"?`
                : language === 'ar'
                  ? `هل أنت متأكد من رغبتك في حذف "${deletingSupplierItem.name}"؟`
                  : `Are you sure you want to delete "${deletingSupplierItem.name}"?`}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDeletingSupplierItem(null)}
              className={`flex-1 py-3.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                isLight ? 'bg-[#f0f4f0] border-[#d1dbd2] text-[#0f1811] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] border-[#3d4a3e]/40 text-white hover:bg-[#252f26]'
              }`}
            >
              {language === 'he' ? 'ביטול' : language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                handleDeleteSupplierItem(deletingSupplierItem.id);
                setDeletingSupplierItem(null);
                if (selectedSupplier?.id === deletingSupplierItem.id) {
                  setSelectedSupplier(null);
                }
              }}
              className="flex-1 bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-red-600/20 cursor-pointer"
            >
              {language === 'he' ? 'מחק' : language === 'ar' ? 'حذف' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderSupplierDetailDesktop = (supplier: SupplierService) => {
    const theme = getCategoryTheme(supplier.category);
    const related = getRelatedBills(supplier);
    const isRTL = language === 'he' || language === 'ar';

    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`}>
        {/* Header */}
        <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} z-40 flex items-center justify-between px-6`}>
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={() => setSelectedSupplier(null)}
              className="p-2 text-[#2ece72] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95 flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div className="text-left">
              <h1 className="text-xl font-bold text-white tracking-tight">{supplier.name}</h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest block text-left mt-0.5 animate-none">
                {isRTL ? 'פרטי ספק ושירות' : 'SUPPLIER & SERVICE DETAILS'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleOpenEdit(supplier)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#2ece72]/10 hover:bg-[#2ece72]/20 text-[#2ece72] border border-[#2ece72]/25 rounded-xl font-extrabold text-xs transition-all active:scale-95 cursor-pointer"
            >
              <Settings size={14} />
              <span>{isRTL ? 'הגדרות ספק' : 'Settings'}</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="mt-28 px-8 max-w-6xl mx-auto space-y-8">
          {/* Supplier Info Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Primary Details */}
            <div className="md:col-span-2 bg-[#121a14]/60 border border-[#3d4a3e]/15 p-6 rounded-[24px] space-y-4 text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono block">
                {isRTL ? 'מידע כללי' : 'GENERAL INFO'}
              </span>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-[#869486] font-bold block">{isRTL ? 'שם' : 'Name'}</span>
                  <span className="text-sm font-extrabold text-white mt-1 block">{supplier.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#869486] font-bold block">{isRTL ? 'קטגוריה' : 'Category'}</span>
                  <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#1d2720]/80 text-[#2ece72] border border-[#2ece72]/10">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2ece72]" />
                    {theme.label}
                  </span>
                </div>
              </div>
              
              {supplier.details && (
                <div className="pt-2 border-t border-[#3d4a3e]/10">
                  <span className="text-[10px] text-[#869486] font-bold block">{isRTL ? 'פרטים / הערות' : 'Details / Notes'}</span>
                  <p className="text-xs text-[#dce5da] mt-1 font-mono leading-relaxed whitespace-pre-wrap">{supplier.details}</p>
                </div>
              )}
            </div>

            {/* Contacts Info */}
            <div className="bg-[#121a14]/60 border border-[#3d4a3e]/15 p-6 rounded-[24px] space-y-4 text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono block">
                {isRTL ? 'יצירת קשר' : 'CONTACT INFO'}
              </span>
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a211b] flex items-center justify-center text-[#869486]">
                    <Phone size={14} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] text-[#869486] font-bold block">{isRTL ? 'טלפון' : 'Phone'}</span>
                    <span className="text-xs font-bold text-white truncate block">{supplier.phone || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a211b] flex items-center justify-center text-[#869486]">
                    <Mail size={14} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] text-[#869486] font-bold block">{isRTL ? 'אימייל' : 'Email'}</span>
                    <span className="text-xs font-bold text-white truncate block">{supplier.email || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a211b] flex items-center justify-center text-[#869486]">
                    <MapPin size={14} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] text-[#869486] font-bold block">{isRTL ? 'כתובת' : 'Address'}</span>
                    <span className="text-xs font-bold text-white block leading-snug">{supplier.address || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Bills list section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#dce5da] tracking-tight">
                {isRTL ? `הוצאות וחשבונות קשורים (${related.length})` : `Related Bills & Expenses (${related.length})`}
              </h3>
            </div>

            <div className="bg-[#121a14]/60 border border-[#3d4a3e]/15 rounded-[22px] overflow-hidden">
              {related.length === 0 ? (
                <div className="p-12 text-center text-[#869486] font-medium text-xs">
                  {isRTL ? 'אין הוצאות או חשבונות המשויכים לספק זה' : 'No expenses or bills associated with this supplier.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#3d4a3e]/15 bg-[#121813]/40">
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-[#869486] text-left">
                          {isRTL ? 'נכס' : 'Property'}
                        </th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-[#869486] text-left">
                          {isRTL ? 'תאריך יצירה' : 'Date Created'}
                        </th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-[#869486] text-left">
                          {isRTL ? 'סטטוס' : 'Status'}
                        </th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-[#869486] text-left">
                          {isRTL ? 'תאריך תשלום' : 'Paid Date'}
                        </th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-[#869486] text-right pr-8">
                          {isRTL ? 'סכום' : 'Amount'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3d4a3e]/10">
                      {related.map(({ bill, property }, idx) => {
                        const isPaid = bill.status === 'Paid';
                        return (
                          <tr 
                            key={`dt-rel-${bill.id}-${idx}`}
                            onClick={() => {
                              onSelectProperty(property, property.status === 'ready' ? 'ready' : 'work');
                              setActiveDetailTab('Expenses');
                            }}
                            className="hover:bg-white/[0.02] cursor-pointer transition-colors active:scale-[0.99]"
                          >
                            <td className="px-6 py-4.5 flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5 bg-[#1a211b] flex items-center justify-center text-[#2ece72]">
                                {property.image ? (
                                  <img src={property.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <HomeIcon size={18} />
                                )}
                              </div>
                              <div className="text-left">
                                <span className="block text-sm font-bold text-white">{property.name}</span>
                                <span className="block text-[10px] text-[#869486] mt-0.5 max-w-[200px] truncate">{bill.name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4.5 text-xs text-gray-300 font-mono text-left">
                              {bill.date}
                            </td>
                            <td className="px-6 py-4.5 text-left">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                                isPaid ? 'bg-[#2ece72]/15 text-[#2ece72]' : 'bg-[#df8600]/15 text-[#df8600]'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-[#2ece72]' : 'bg-[#df8600]'}`} />
                                {isPaid ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                              </span>
                            </td>
                            <td className="px-6 py-4.5 text-xs text-gray-400 font-medium text-left">
                              {isPaid ? bill.date : 'N/A'}
                            </td>
                            <td className="px-6 py-4.5 text-sm font-black text-white text-right pr-8 font-mono">
                              {currencySymbol}{bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
        <ServicesSearchDrawer 
          isOpen={isLocalRadarOpen} 
          onClose={() => setIsLocalRadarOpen(false)} 
          initialSearchQuery={radarQuery}
          defaultLocation={radarLocation}
          onCheckToolUsage={onCheckToolUsage}
          userProfile={userProfile}
          isPro={isPro}
          onShowUpgrade={onShowUpgrade}
          onAddServiceFromRadar={applyRadarItemToForm}
          onNavigate={onNavigate}
        />
        {renderDeleteModal()}
      </div>
    );
  };

  const renderSupplierDetailMobile = (supplier: SupplierService) => {
    const theme = getCategoryTheme(supplier.category);
    const related = getRelatedBills(supplier);
    const isRTL = language === 'he' || language === 'ar';

    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        {/* Header */}
        <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-between px-6 z-50 border-b border-[#3d4a3e]/10`}>
          <button 
            type="button"
            onClick={() => setSelectedSupplier(null)}
            className="p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <ArrowLeft size={28} />
          </button>
          <div className="flex flex-col items-center flex-1">
            <h1 className="text-lg font-bold text-white tracking-tight">{supplier.name}</h1>
            <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest block text-center">
              {isRTL ? 'פרטי ספק' : 'SUPPLIER DETAILS'}
            </span>
          </div>
          <button
            onClick={() => handleOpenEdit(supplier)}
            className="p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <Settings size={22} />
          </button>
        </header>

        {/* Content */}
        <main className="mt-24 px-5 max-w-lg mx-auto space-y-6">
          {/* General Cards */}
          <div className="bg-[#1a211b] border border-[#3d4a3e]/20 rounded-[24px] p-5 space-y-4 text-left">
            <div>
              <span className="text-[10px] font-mono text-[#869486] uppercase tracking-wider block font-bold">{isRTL ? 'שם הספק' : 'Supplier Name'}</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">{supplier.name}</span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-[#869486] uppercase tracking-wider block font-bold">{isRTL ? 'קטגוריית שירות' : 'Service Category'}</span>
              <span className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20">
                {theme.label}
              </span>
            </div>

            {supplier.details && (
              <div className="pt-3 border-t border-[#3d4a3e]/15">
                <span className="text-[10px] font-mono text-[#869486] uppercase tracking-wider block font-bold">{isRTL ? 'הערות ופרטים' : 'Notes & Details'}</span>
                <p className="text-xs text-[#dce5da] mt-1 font-mono leading-relaxed whitespace-pre-wrap">{supplier.details}</p>
              </div>
            )}
          </div>

          {/* Contact Cards */}
          <div className="bg-[#1a211b] border border-[#3d4a3e]/20 rounded-[24px] p-5 space-y-3.5 text-left">
            <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono block">
              {isRTL ? 'יצירת קשר' : 'CONTACT INFO'}
            </span>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#121813] flex items-center justify-center text-[#869486] shrink-0">
                <Phone size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[9px] text-[#869486] block font-bold">{isRTL ? 'טלפון' : 'Phone'}</span>
                {supplier.phone ? (
                  <a href={`tel:${supplier.phone}`} className="text-xs font-bold text-[#2ecc71] hover:underline block truncate">
                    {supplier.phone}
                  </a>
                ) : (
                  <span className="text-xs font-bold text-white block">N/A</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#121813] flex items-center justify-center text-[#869486] shrink-0">
                <Mail size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[9px] text-[#869486] block font-bold">{isRTL ? 'אימייל' : 'Email'}</span>
                {supplier.email ? (
                  <a href={`mailto:${supplier.email}`} className="text-xs font-bold text-[#2ecc71] hover:underline block truncate">
                    {supplier.email}
                  </a>
                ) : (
                  <span className="text-xs font-bold text-white block">N/A</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#121813] flex items-center justify-center text-[#869486] shrink-0">
                <MapPin size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[9px] text-[#869486] block font-bold">{isRTL ? 'כתובת' : 'Address'}</span>
                <span className="text-xs font-bold text-white block leading-relaxed">{supplier.address || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Related bills */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-[#dce5da] tracking-tight text-left">
              {isRTL ? `חשבונות והוצאות (${related.length})` : `Bills & Expenses (${related.length})`}
            </h3>

            <div className="space-y-3">
              {related.length === 0 ? (
                <div className="p-8 text-center text-[#869486] font-medium text-xs bg-[#1a211b] rounded-2xl border border-[#3d4a3e]/10">
                  {isRTL ? 'אין הוצאות או חשבונות המשויכים לספק זה' : 'No expenses or bills associated with this supplier.'}
                </div>
              ) : (
                related.map(({ bill, property }, idx) => {
                  const isPaid = bill.status === 'Paid';
                  return (
                    <div 
                      key={`mob-rel-${bill.id}-${idx}`}
                      onClick={() => {
                        onSelectProperty(property, property.status === 'ready' ? 'ready' : 'work');
                        setActiveDetailTab('Expenses');
                      }}
                      className="bg-[#1a211b] border border-[#3d4a3e]/20 rounded-2xl p-4 flex flex-col gap-3 active:scale-[0.98] transition-all cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/5 bg-[#121813] flex items-center justify-center text-[#2ecc71]">
                            {property.image ? (
                              <img src={property.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <HomeIcon size={16} />
                            )}
                          </div>
                          <div className="text-left">
                            <span className="block text-sm font-bold text-white">{property.name}</span>
                            <span className="block text-[10px] text-[#869486] mt-0.5">{bill.name}</span>
                          </div>
                        </div>
                        <span className="text-sm font-black text-white font-mono">
                          {currencySymbol}{bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      
                      <div className="h-[1px] bg-[#3d4a3e]/10 w-full" />
                      
                      <div className="flex items-center justify-between text-[11px] font-medium text-gray-400">
                        <div>
                          <span className="text-[#869486] text-[10px] select-none block uppercase font-bold tracking-wider">{isRTL ? 'תאריך יצירה' : 'Date Created'}</span>
                          <span className="font-mono mt-0.5 block">{bill.date}</span>
                        </div>
                        
                        <div className="text-right">
                          <span className="text-[#869486] text-[10px] select-none block uppercase font-bold tracking-wider">{isRTL ? 'סטטוס תשלום' : 'Payment Status'}</span>
                          <span className={`inline-flex items-center gap-1.5 mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${
                            isPaid ? 'bg-[#2ecc71]/15 text-[#2ecc71]' : 'bg-[#df8600]/15 text-[#df8600]'
                          }`}>
                            {isPaid ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-[11px] font-medium text-gray-400">
                        <div>
                          <span className="text-[#869486] text-[10px] select-none block uppercase font-bold tracking-wider">{isRTL ? 'תאריך תשלום' : 'Paid Date'}</span>
                          <span className="font-mono mt-0.5 block">{isPaid ? bill.date : 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </main>
        <ServicesSearchDrawer 
          isOpen={isLocalRadarOpen} 
          onClose={() => setIsLocalRadarOpen(false)} 
          initialSearchQuery={radarQuery}
          defaultLocation={radarLocation}
          onCheckToolUsage={onCheckToolUsage}
          userProfile={userProfile}
          isPro={isPro}
          onShowUpgrade={onShowUpgrade}
          onAddServiceFromRadar={applyRadarItemToForm}
          onNavigate={onNavigate}
        />
        {renderDeleteModal()}
      </div>
    );
  };

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [categoryExpanded, setCategoryExpanded] = useState(false);
  const [newCustomCategoryName, setNewCustomCategoryName] = useState('');
  const currentUserId = auth?.currentUser?.uid || userProfile?.id || userProfile?.email || 'guest';
  const userCustomCategoriesKey = `property_genius_custom_categories_${currentUserId}`;

  const [customCategories, setCustomCategories] = useState<any[]>(() => {
    try {
      const savedUser = safeLocalStorageGetItem(userCustomCategoriesKey);
      if (savedUser) return JSON.parse(savedUser);
      // Fallback migration from legacy key if present
      const savedGlobal = safeLocalStorageGetItem('property_genius_custom_categories');
      if (savedGlobal) {
        const parsed = JSON.parse(savedGlobal);
        safeLocalStorageSetItem(userCustomCategoriesKey, savedGlobal);
        return parsed;
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  // Sync custom categories from Firestore for authenticated user
  useEffect(() => {
    if (!currentUserId || currentUserId === 'guest') return;
    let isMounted = true;
    fetchUserCustomCategories(currentUserId).then((cloudCats) => {
      if (!isMounted) return;
      if (Array.isArray(cloudCats) && cloudCats.length > 0) {
        const mapped = cloudCats.map((name: string) => ({
          code: name,
          label: name,
          color: '#2ece72',
          isCustom: true
        }));
        setCustomCategories(mapped);
        safeLocalStorageSetItem(userCustomCategoriesKey, JSON.stringify(mapped));
      }
    }).catch(err => {
      console.warn("Notice loading user custom categories:", err);
    });
    return () => { isMounted = false; };
  }, [currentUserId, userCustomCategoriesKey]);

  const categories = useMemo(() => {
    return getPredefinedCategories(language, 20, customCategories);
  }, [language, customCategories]);

  const handleAddCustomCategory = async (nameStr: string) => {
    const cleanName = nameStr.trim();
    if (!cleanName) return;

    // Check if duplicate case-insensitively across predefined or custom categories
    const exists = categories.some(c => c.label.toLowerCase() === cleanName.toLowerCase() || c.code.toLowerCase() === cleanName.toLowerCase());
    if (exists) {
      alert(language === 'he' ? 'קטגוריה זו כבר קיימת!' : language === 'ar' ? 'هذا التصنيف موجود بالفعل!' : 'This category already exists!');
      return;
    }

    logAnalyticsEvent('add_custom_category', { 
      name: cleanName,
      language
    });

    const newCat = {
      code: cleanName,
      label: cleanName,
      color: '#2ece72',
      isCustom: true
    };

    const updated = [...customCategories, newCat];
    setCustomCategories(updated);
    safeLocalStorageSetItem(userCustomCategoriesKey, JSON.stringify(updated));

    if (currentUserId && currentUserId !== 'guest') {
      try {
        await saveUserCustomCategories(
          currentUserId,
          updated.map(c => typeof c === 'string' ? c : (c.label || c.code))
        );
      } catch (err) {
        console.warn("Notice saving custom category to Firestore:", err);
      }
    }

    setCategory(cleanName);
    setNewCustomCategoryName('');
  };

  const handleDeleteCustomCategory = async (catCode: string) => {
    const confirmMsg = language === 'he'
      ? `האם ברצונך למחוק את הקטגוריה המותאמת אישית "${catCode}"?`
      : language === 'ar'
        ? `هل أنت متأكد من رغبتك في حذف التصنيف المخصص "${catCode}"؟`
        : `Are you sure you want to delete the custom category "${catCode}"?`;
    if (!window.confirm(confirmMsg)) return;

    const updated = customCategories.filter(c => {
      const code = typeof c === 'string' ? c : (c.code || c.label);
      return code.toLowerCase() !== catCode.toLowerCase();
    });

    setCustomCategories(updated);
    safeLocalStorageSetItem(userCustomCategoriesKey, JSON.stringify(updated));

    if (currentUserId && currentUserId !== 'guest') {
      try {
        await saveUserCustomCategories(
          currentUserId,
          updated.map(c => typeof c === 'string' ? c : (c.label || c.code))
        );
      } catch (err) {
        console.warn("Notice deleting custom category from Firestore:", err);
      }
    }

    if (category.toLowerCase() === catCode.toLowerCase()) {
      setCategory('Accountant');
    }
  };

  const [details, setDetails] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [files, setFiles] = useState<SupplierFile[]>([]);
  const [propertyId, setPropertyId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCategoryTheme = (cat: string) => {
    if (!cat) return { color: '#3498db', icon: <Briefcase size={20} />, label: language === 'he' ? 'אחר' : language === 'ar' ? 'أخرى' : 'Other' };
    const matched = categories.find(c => c.code && c.code.toLowerCase() === cat.toLowerCase());
    return matched || { color: '#3498db', icon: <Briefcase size={20} />, label: cat };
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setCategory('Electricity');
    setDetails('');
    setPhone('');
    setEmail('');
    setAddress('');
    setFiles([]);
    setPropertyId('');
    setIsOpen(true);
  };

  const handleOpenEdit = (item: SupplierService) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setDetails(item.details || '');
    setPhone(item.phone || '');
    setEmail(item.email || '');
    setAddress(item.address || '');
    setFiles(item.files || []);
    setPropertyId(item.propertyId || '');
    setIsOpen(true);
  };

  const applyRadarItemToForm = (item: any) => {
    if (!item) return;
    setEditingId(null);
    setSelectedSupplier(null);
    setIsLocalRadarOpen(false);
    setIsOpen(true);

    setName(item.name || item.title || '');
    setPhone(item.phone || '');
    setEmail(item.email || '');
    setAddress(item.address || '');

    let detailsText = item.description || '';
    if (item.rating) {
      const ratingStr = `Rating: ${item.rating}/5` + (item.ratingCount ? ` (${item.ratingCount} reviews)` : '');
      detailsText = detailsText ? `${detailsText}\n${ratingStr}` : ratingStr;
    }
    setDetails(detailsText);
    setFiles([]);
    setPropertyId('');

    // Category mapping:
    // "If the category doesnt exist in the preconfigured categories in the Add Service page suggest it inside the 'Add Custom Category'"
    const rawCategory = (item.category || '').trim();
    if (rawCategory) {
      const allPredefs = getPredefinedCategories(language);
      const baseOnly = allPredefs.filter((c: any) => !c.isCustom);

      const itemCatLower = rawCategory.toLowerCase();
      const matched = baseOnly.find((c: any) => 
        c.code.toLowerCase() === itemCatLower || 
        c.label.toLowerCase() === itemCatLower
      );

      if (matched) {
        setCategory(matched.code);
        setCategoryExpanded(false);
        setNewCustomCategoryName('');
      } else {
        // Does not exist in preconfigured categories: suggest it inside 'Add Custom Category'
        setCategory('Other');
        setCategoryExpanded(true);
        setNewCustomCategoryName(rawCategory);
      }
    } else {
      setCategory('Electricity');
      setCategoryExpanded(false);
      setNewCustomCategoryName('');
    }
  };

  useEffect(() => {
    try {
      const pendingRaw = safeLocalStorageGetItem('pg_radar_pending_service');
      if (pendingRaw) {
        safeLocalStorageRemoveItem('pg_radar_pending_service');
        const item = JSON.parse(pendingRaw);
        if (item) {
          applyRadarItemToForm(item);
        }
      }
    } catch (e) {
      console.error("Failed to load pending radar service:", e);
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (uploadedFiles && uploadedFiles.length > 0) {
      Array.from(uploadedFiles).forEach((file: any) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const rawUrl = event.target?.result as string;
          const finalUrl = file.type.includes('image') ? await compressImage(rawUrl) : rawUrl;
          setFiles(prev => [
            ...prev,
            {
              id: Math.random().toString(36).substring(2, 9),
              name: file.name,
              type: file.type.includes('pdf') ? 'pdf' : (file.type.includes('image') ? 'image' : 'document'),
              url: finalUrl
            }
          ]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSaveService = () => {
    if (!name.trim()) return;

    const updatedService: SupplierService = {
      id: editingId || 's_' + Date.now(),
      name: name.trim(),
      category,
      details: details.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      files: files,
      propertyId: propertyId || undefined
    };

    const prevService = editingId ? uniqueSuppliersList.find(s => s.id === editingId) : null;
    const prevName = prevService?.name || '';

    if (editingId && prevName && prevName.toLowerCase() !== updatedService.name.toLowerCase()) {
      properties.forEach(prop => {
        if (prop.bills) {
          const hasMatchingBill = prop.bills.some(b => b.name.trim().toLowerCase() === prevName.trim().toLowerCase());
          if (hasMatchingBill) {
            const updatedBills = prop.bills.map(b => 
              b.name.trim().toLowerCase() === prevName.trim().toLowerCase() 
                ? { ...b, name: updatedService.name, category: updatedService.category } 
                : b
            );
            if (onUpdateProperty) {
              onUpdateProperty({ ...prop, bills: updatedBills });
            }
          }
        }
      });
    }

    if (editingId) {
      // Edit mode
      setSuppliers(prev => getUniqueSuppliers(prev.map(item => item.id === editingId ? updatedService : item)));
    } else {
      // Add mode
      setSuppliers(prev => {
        const normName = updatedService.name.trim().toLowerCase();
        const exists = prev.some(item => item.id === updatedService.id || item.name.trim().toLowerCase() === normName);
        if (exists) {
          return getUniqueSuppliers(prev.map(item => (item.id === updatedService.id || item.name.trim().toLowerCase() === normName) ? updatedService : item));
        }
        return getUniqueSuppliers([...prev, updatedService]);
      });
    }

    if (auth?.currentUser?.uid) {
      const userId = auth.currentUser.uid;
      saveSupplier(userId, updatedService)
        .then(() => console.log("[Firestore Sync] Supplier direct save success:", updatedService.id))
        .catch(err => console.error("[Firestore Sync] Supplier direct save error:", err));

      if (onUpdateProperty) {
        // Find if old association existed
        const prevService = editingId ? uniqueSuppliersList.find(s => s.id === editingId) : null;
        const prevPropId = prevService?.propertyId || '';

        // 1. If propertyId was changed, remove service ID from the old property
        if (prevPropId && prevPropId !== propertyId) {
          const oldProp = properties.find(p => p.id === prevPropId);
          if (oldProp) {
            const newServiceIds = (oldProp.serviceIds || []).filter(id => id !== updatedService.id);
            const updatedProp = { ...oldProp, serviceIds: newServiceIds };
            onUpdateProperty(updatedProp);
          }
        }

        // 2. Add service ID to the new property
        if (propertyId) {
          const newProp = properties.find(p => p.id === propertyId);
          if (newProp) {
            const currentServiceIds = newProp.serviceIds || [];
            if (!currentServiceIds.includes(updatedService.id)) {
              const newServiceIds = [...currentServiceIds, updatedService.id];
              const updatedProp = { ...newProp, serviceIds: newServiceIds };
              onUpdateProperty(updatedProp);
            }
          }
        }
      }
    }

    setIsOpen(false);
    setEditingId(null);
  };

  const handleDeleteSupplierItem = (supplierId: string) => {
    const serviceToDelete = uniqueSuppliersList.find(s => s.id === supplierId);
    const serviceName = serviceToDelete?.name?.trim().toLowerCase();
    
    setSuppliers(prev => prev.filter(item => item.id !== supplierId && (!serviceName || item.name?.trim().toLowerCase() !== serviceName)));
    
    if (selectedSupplier?.id === supplierId) {
      setSelectedSupplier(null);
    }
    if (editingId === supplierId) {
      setEditingId(null);
    }

    if (auth?.currentUser?.uid) {
      deleteSupplier(supplierId).catch(err => console.error("Firestore Supplier deletion error:", err));

      if (serviceToDelete?.propertyId && onUpdateProperty) {
        const propId = serviceToDelete.propertyId;
        const linkedProp = properties.find(p => p.id === propId);
        if (linkedProp) {
          const newServiceIds = (linkedProp.serviceIds || []).filter(id => id !== supplierId);
          const updatedProp = { ...linkedProp, serviceIds: newServiceIds };
          onUpdateProperty(updatedProp);
        }
      }
    }
  };

  const handleDeleteService = () => {
    if (!editingId) return;
    handleDeleteSupplierItem(editingId);
    setIsOpen(false);
    setEditingId(null);
  };

  // --- DESKTOP RENDER FLOW (isDesktopScreen = true) ---
  if (isDesktopScreen) {
    if (isOpen) {
      return (
        <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`}>
          {/* Header */}
          <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} z-40 flex items-center justify-center px-6`}>
            <button 
              type="button"
              onClick={() => { setIsOpen(false); setEditingId(null); }}
              className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 text-[#2ece72] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95 flex items-center justify-center`}
            >
              <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div className="flex flex-col items-center select-none text-center">
              <h1 className="text-xl font-bold text-white tracking-tight">
                {editingId ? 'Edit Service' : tLocal('addServices')}
              </h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest block mt-0.5 animate-none">
                {tLocal('supplierDetails')}
              </span>
            </div>
          </header>

          {/* Form Content */}
          <main className="mt-28 px-8 max-w-6xl mx-auto space-y-6">
            {/* Service Radar Banner Link */}
            <div className="bg-[#005cfa]/10 border border-[#005cfa]/30 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between text-left gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-[#005cfa] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#005cfa]/25 shrink-0">
                  <Radar size={22} className="animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {language === 'he' ? 'צריך למצוא ספק או שירות מקומי?' : language === 'ar' ? 'هل تحتاج للبحث عن مورد أو خدمة محلية؟' : 'Need to find a local supplier?'}
                  </h4>
                  <p className="text-xs text-[#869486] font-medium mt-1">
                    {language === 'he' 
                      ? 'הפעל סריקה מהירה כדי לאתר בעלי מקצוע וסוכנויות שירות בסביבה.' 
                      : language === 'ar'
                        ? 'ابدأ مسحاً سريعاً لتحديد المهنيين ومقدمي الخدمات بالقرب من موقعك.'
                        : 'Scan for active suppliers, handymen, and contractors near your address.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const query = name.trim() || (categories.find(c => c.code === category)?.label || category);
                  setRadarQuery(query);
                  setRadarLocation(address.trim() || properties?.[0]?.address || '');
                  handleOpenRadar();
                }}
                className="px-5 py-2.5 bg-[#005cfa] hover:bg-[#1a73e8] hover:shadow-lg hover:shadow-[#005cfa]/20 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer shrink-0 inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Radar size={14} />
                <span>{language === 'he' ? 'פתח Service Radar' : language === 'ar' ? 'فتح رادار الخدمات' : 'Open Radar'}</span>
              </button>
            </div>

            {/* Service Supplier Name */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                {tLocal('supplierName')}
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={tLocal('supplierPlaceholder')}
                  className="w-full bg-[#1a211b] border border-[#3d4a3e]/35 rounded-2xl py-4.5 px-6 text-sm font-medium text-white/95 placeholder:text-gray-500 focus:outline-none focus:border-[#2ece72] transition-all"
                />
                {editingId && (
                  <Pencil size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#869486]" />
                )}
              </div>
            </div>

            {/* Category selection - Accordion based */}
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                {tLocal('category')}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(categoryExpanded ? categories : categories.slice(0, 6)).map((cat, idx) => {
                  const isSelected = category === cat.code;
                  let buttonClass = '';
                  let iconBoxClass = '';
                  
                  if (isLight) {
                    if (isSelected) {
                      buttonClass = 'bg-[#e2ebe2] border-2 border-[#129c47] text-[#0f1811] shadow-sm font-extrabold';
                      iconBoxClass = 'bg-[#129c47]/20 text-[#129c47]';
                    } else {
                      buttonClass = 'bg-[#f4f7f4] border border-[#d1dbd2] text-[#4a5a4c] hover:border-[#129c47]/30 hover:bg-[#e2ebe2] font-medium';
                      iconBoxClass = 'bg-[#e2e8e2] text-[#4a5a4c]';
                    }
                  } else {
                    if (isSelected) {
                      buttonClass = 'bg-[#1a251c] border-2 border-[#2ece72] ring-1 ring-[#2ece72] text-white shadow-[0_0_15px_rgba(46,204,113,0.15)] font-extrabold';
                      iconBoxClass = 'bg-[#2ece72]/15 text-[#2ece72]';
                    } else {
                      buttonClass = 'bg-[#0e1410] border border-[#3d4a3e]/20 text-gray-400 hover:border-[#2ece72]/20 hover:bg-[#121913] font-medium';
                      iconBoxClass = 'bg-[#1a211b] text-gray-500';
                    }
                  }

                  return (
                    <button
                      key={`dt-cat-${cat.code}-${idx}`}
                      type="button"
                      onClick={() => setCategory(cat.code)}
                      className={`flex items-center justify-between p-5 rounded-2xl border transition-all duration-200 outline-none text-left cursor-pointer group relative ${buttonClass}`}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}>
                          {cat.icon}
                        </div>
                        <span className="text-sm font-extrabold truncate">{cat.label}</span>
                      </div>
                      {cat.isCustom && (
                        <div
                          role="button"
                          tabIndex={0}
                          title={language === 'he' ? 'מחק קטגוריה מותאמת אישית' : language === 'ar' ? 'حذف التصنيف المخصص' : 'Delete custom category'}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCustomCategory(cat.code);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              handleDeleteCustomCategory(cat.code);
                            }
                          }}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-red-400 hover:text-white hover:bg-red-500 transition-all shrink-0 cursor-pointer ml-2 bg-red-500/10 hover:shadow-md"
                        >
                          <Trash2 size={16} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Accordion view toggles and add custom category */}
              <div className="flex flex-col gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => setCategoryExpanded(!categoryExpanded)}
                  className="text-xs text-[#2ece72] hover:underline font-bold text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {categoryExpanded 
                      ? (language === 'he' ? '↖ הצג פחות קטגוריות' : language === 'ar' ? '↖ عرض تصنيفات أقل' : '↖ Show Less Categories') 
                      : (language === 'he' ? '↘ הצג את כל הקטגוריות...' : language === 'ar' ? '↘ عرض كافة التصنيفات...' : '↘ Show All Categories...')}
                  </span>
                </button>

                {categoryExpanded && (
                  <div className={`border rounded-2xl p-4 mt-2 space-y-3 transition-all ${
                    isLight ? 'bg-emerald-50/60 border-emerald-200 shadow-xs' : 'bg-[#121a14]/60 border-[#3d4a3e]/15'
                  }`}>
                    <span className={`text-[10px] font-black uppercase tracking-widest block font-mono ${
                      isLight ? 'text-emerald-800' : 'text-[#869486]'
                    }`}>
                      {language === 'he' ? 'הוסף קטגוריה מותאמת אישית' : language === 'ar' ? 'إضافة تصنيف مخصص' : 'ADD CUSTOM CATEGORY'}
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCustomCategoryName}
                        onChange={(e) => setNewCustomCategoryName(e.target.value)}
                        placeholder={language === 'he' ? 'לדוגמה: אבטחה, ניקיון דירות...' : language === 'ar' ? 'مثال: حراسة، مكافحة حشرات...' : 'e.g. Gardening, Pest Control...'}
                        className={`rounded-xl px-4 py-2 text-xs transition-colors flex-1 focus:outline-none focus:border-[#2ece72] border ${
                          isLight 
                            ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400' 
                            : 'bg-[#131a14] border-[#3d4a3e]/35 text-white placeholder-gray-500'
                        }`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomCategory(newCustomCategoryName);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomCategory(newCustomCategoryName)}
                        className="bg-[#2ece72] hover:bg-[#27b361] text-[#0e1410] font-black text-xs px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-95"
                      >
                        {language === 'he' ? 'הוסף' : language === 'ar' ? 'إضافة' : 'Add'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Details Area */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                {tLocal('detailsLabel')}
              </label>
              <textarea 
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder={tLocal('detailsPlaceholder')}
                rows={4}
                className="w-full bg-[#131a14] border border-[#3d4a3e]/35 rounded-2xl py-4.5 px-6 text-sm font-medium text-white/95 placeholder:text-gray-500 focus:outline-none focus:border-[#2ece72] transition-colors resize-none"
              />
            </div>

            {/* Phone/Email */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                  {tLocal('phone')}
                </label>
                <input 
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder={tLocal('phonePlaceholder')}
                  className="w-full bg-[#131a14] border border-[#3d4a3e]/35 rounded-2xl py-4 px-5 text-sm font-medium text-white/95 placeholder:text-gray-500 focus:outline-none focus:border-[#2ece72] transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                  {tLocal('email')}
                </label>
                <input 
                  type="text"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={tLocal('emailPlaceholder')}
                  className="w-full bg-[#131a14] border border-[#3d4a3e]/35 rounded-2xl py-4 px-5 text-sm font-medium text-white/95 placeholder:text-gray-500 focus:outline-none focus:border-[#2ece72] transition-colors"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono ml-1 block text-left">
                {tLocal('address')}
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder={tLocal('addressPlaceholder')}
                  className="w-full bg-[#131a14] border border-[#3d4a3e]/35 rounded-2xl py-4.5 pl-6 pr-12 text-sm font-medium text-white/95 placeholder:text-gray-500 focus:outline-none focus:border-[#2ece72] transition-colors"
                />
                <MapPin size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#869486]" />
              </div>
            </div>

            {/* Documents & Images upload dropzone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono">
                  {tLocal('docsAndImages')}
                </label>
                <span className="text-[10px] font-bold text-[#869486] font-mono tracking-widest uppercase">
                  {files.length} {tLocal('files')}
                </span>
              </div>
              
              <input 
                type="file" 
                multiple
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
              />
              
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-[#3d4a3e]/40 hover:border-[#2ece72]/40 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 bg-[#131a14]/60 hover:bg-[#2ece72]/5 transition-all group active:scale-[0.98] cursor-pointer"
              >
                <div className="w-11 h-11 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] transition-colors group-hover:text-[#2ece72]">
                  <Upload size={22} />
                </div>
                <div className="text-center">
                  <span className="block text-xs font-bold text-[#dce5da]">{tLocal('tapToUpload')}</span>
                  <span className="block text-[9.5px] text-[#869486] mt-1 font-medium font-mono">{tLocal('uploadFormats')}</span>
                </div>
              </button>

              {/* Uploaded File List */}
              {files.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {files.map((file, idx) => (
                    <div key={`servfile-${file.id}-${idx}`} className="flex items-center justify-between gap-3 bg-[#0e1410] border border-[#3d4a3e]/15 rounded-xl p-3 shadow-md">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                        <div className="p-2 bg-[#2ece72]/15 text-[#2ece72] rounded-lg shrink-0">
                          {file.type === 'image' ? <ImageIcon size={14} /> : <FileText size={14} />}
                        </div>
                        <span className="text-xs text-[#dce5da] truncate font-bold flex-1 pr-1 text-left">{file.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0">
                        {file.url && (
                          <a 
                            href={file.url} 
                            download={file.name}
                            className="p-1 text-[#869486] hover:text-[#2ece72] hover:bg-[#2ece72]/5 rounded-lg transition-colors cursor-pointer"
                            title="Download"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Download size={14} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFiles(prev => prev.filter(f => f.id !== file.id));
                          }}
                          className="p-1 text-[#869486] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={handleSaveService}
                disabled={!name.trim()}
                className="w-full bg-[#2ece72] text-[#0e1410] font-black uppercase text-xs py-4.5 rounded-2xl hover:bg-[#27b361] hover:shadow-[0_0_20px_rgba(46,204,113,0.3)] transition-all select-none cursor-pointer duration-200 active:scale-[0.98] disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-2.5 h-14"
              >
                <Save size={18} />
                <span>{editingId ? tLocal('saveChanges') : tLocal('saveService')}</span>
              </button>
            </div>
          </main>
          <ServicesSearchDrawer 
            isOpen={isLocalRadarOpen} 
            onClose={() => setIsLocalRadarOpen(false)} 
            initialSearchQuery={radarQuery}
            defaultLocation={radarLocation}
            onCheckToolUsage={onCheckToolUsage}
            userProfile={userProfile}
            isPro={isPro}
            onShowUpgrade={onShowUpgrade}
            onAddServiceFromRadar={applyRadarItemToForm}
            onNavigate={onNavigate}
          />
          {renderDeleteModal()}
        </div>
      );
    } else if (selectedSupplier) {
      return renderSupplierDetailDesktop(selectedSupplier);
    } else {
      // Return Desktop list or empty view
      return (
        <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`}>
          {/* Header */}
          <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} z-40 flex items-center justify-center px-6`}>
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 text-[#2ece72] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95 flex items-center justify-center`}
            >
              <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div className="flex flex-col items-center select-none text-center">
              <h1 className="text-xl font-bold text-white tracking-tight">{tLocal('suppliersAndServices')}</h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest block mt-0.5 animate-none">
                {tLocal('accountManagement')}
              </span>
            </div>
          </header>

          <main className="mt-28 px-8 max-w-6xl mx-auto space-y-8">
            <div className="text-center">
              <p className="text-[#869486] text-sm leading-relaxed max-w-lg mx-auto font-medium">
                {tLocal('supplierHeaderDesc')}
              </p>
            </div>

            {/* Dash Box to Add Supplier or Service */}
            <div 
              onClick={handleOpenAdd}
              className="border-2 border-dashed border-[#2ece72]/30 bg-[#121813]/25 rounded-[2rem] p-7 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-[#2ece72]/5 active:scale-98 relative group"
            >
              <div className="w-12 h-12 bg-[#2ece72] rounded-full flex items-center justify-center text-[#0e140f] shadow-lg shadow-[#2ece72]/20 transition-all duration-300 group-hover:scale-105 active:scale-95 text-xl font-bold">
                <Plus size={24} strokeWidth={3} />
              </div>
              <span className="text-[11px] font-black text-[#2ece72] uppercase tracking-widest mt-3.5 select-none font-sans">
                {tLocal('addSupplierOrService')}
              </span>
            </div>

            {/* Filter controls bar placed between Add button and items list (hidden when list is empty) */}
            {renderFilterBar()}

            {/* List and empty state handler */}
            <div>
              {uniqueSuppliersList.length === 0 ? (
                /* Empty state */
                <div className="bg-[#121a14] border border-[#3d4a3e]/10 rounded-[2.2rem] p-12 text-center flex flex-col items-center justify-center shadow-2xl w-full mt-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#1d2720] flex items-center justify-center text-[#2ece72] mb-6 shadow">
                    <Briefcase size={28} />
                  </div>
                  <h3 className="text-lg font-extrabold text-white tracking-tight">
                    {tLocal('letsGetOrganized')}
                  </h3>
                  <p className="text-xs text-[#869486] leading-relaxed max-w-sm mt-2.5 font-medium">
                    {tLocal('letsGetOrganizedDesc')}
                  </p>
                  <button
                    onClick={handleOpenAdd}
                    className="bg-[#2ece72] text-[#0e1410] hover:bg-[#27b361] font-black text-xs uppercase px-10 py-4 rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#2ece72]/25 mt-8 cursor-pointer tracking-wider"
                  >
                    {tLocal('getStarted')}
                  </button>
                </div>
              ) : filteredSuppliers.length === 0 ? (
                /* No suppliers matching filters state */
                <div className="bg-[#121a14] border border-[#3d4a3e]/20 rounded-[22px] p-8 text-center flex flex-col items-center justify-center my-4">
                  <Filter size={32} className="text-[#869486] mb-3" />
                  <p className="text-sm font-bold text-[#dce5da]">
                    {tLocal('noSuppliersMatchingFilters')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPropertyFilter('all');
                      setSelectedCounterFilter('all');
                    }}
                    className="mt-4 px-4 py-2 bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/30 rounded-xl text-xs font-bold hover:bg-[#2ece72]/25 transition-all cursor-pointer"
                  >
                    {tLocal('clearFilters')}
                  </button>
                </div>
              ) : (
                /* Listed suppliers */
                <div className="space-y-4">
                  {filteredSuppliers.map((item, itemIdx) => {
                    // Custom Desktop Themeing to match Image 5/5 precisely
                    let iconBg = 'bg-[#ff4757]/10 text-[#ff4757]';
                    let labelColor = 'text-[#2ece72]';
                    let catLabel = item.category.toUpperCase();
                    let icon = <Briefcase size={22} />;

                    if (item.category.toLowerCase() === 'electricity') {
                      iconBg = 'bg-[#ba1a1a]/20 text-[#ffb4ab]'; // Red container
                      labelColor = 'text-[#2ece72]';
                      catLabel = '● ELECTRICITY';
                      icon = <Zap size={22} />;
                    } else if (item.category.toLowerCase() === 'water') {
                      iconBg = 'bg-[#1e2a21]/50 text-[#869486]';
                      labelColor = 'text-[#869486]';
                      catLabel = '● WATER & SEWAGE';
                      icon = <Droplet size={22} />;
                    } else if (item.category.toLowerCase() === 'internet') {
                      iconBg = 'bg-[#2ecc71]/10 text-[#2ecc71]';
                      catLabel = '● INTERNET';
                      icon = <Wifi size={22} />;
                    } else if (item.category.toLowerCase() === 'gas') {
                      iconBg = 'bg-[#e67e22]/10 text-[#e67e22]';
                      catLabel = '● GAS';
                      icon = <Flame size={22} />;
                    } else if (item.category.toLowerCase() === 'tv') {
                      iconBg = 'bg-[#9b59b6]/10 text-[#9b59b6]';
                      catLabel = '● TV / COMMUNICATIONS';
                      icon = <Tv size={22} />;
                    }

                    return (
                      <div 
                        key={`dt-supplier-${item.id}-${itemIdx}`}
                        onClick={() => setSelectedSupplier(item)}
                        className="bg-[#121a14] border border-[#2ece72]/30 hover:border-[#2ece72]/50 rounded-[22px] p-5 flex items-center justify-between transition-all hover:translate-y-[-2px] shadow-sm relative overflow-hidden active:scale-[0.99] cursor-pointer"
                      >
                        <div className={`flex items-center gap-5 flex-1 min-w-0 ${isRTL ? 'pl-4 text-right' : 'pr-4 text-left'}`}>
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 ${iconBg}`}>
                            {icon}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="text-base font-extrabold text-[#dce5da] truncate leading-snug">
                              {item.name}
                            </h4>
                            <p className={`text-[11px] mt-1 font-black uppercase tracking-wider ${labelColor}`}>
                              {catLabel}
                            </p>
                            {item.details && (
                              <p className="text-[10px] text-[#5c6e5d] mt-1 font-mono truncate">{item.details}</p>
                            )}
                            {item.address && (
                              <p className="text-[10.5px] text-[#2ece72]/60 mt-0.5 font-medium truncate">📍 {item.address}</p>
                            )}
                          </div>
                        </div>

                        {/* Right payment section from reference layout with edit button */}
                        <div className={`flex items-center gap-4 shrink-0 ${isRTL ? 'text-left' : 'text-right'}`}>
                          <div className="hidden sm:flex flex-col justify-center">
                            <span className="text-[9px] font-bold text-[#5c6e5d] uppercase tracking-wider block">{tLocal('lastPayment')}</span>
                            <span className="text-sm font-extrabold text-white mt-0.5">{getLastPayment(item)}</span>
                          </div>
                          
                          <div className="flex flex-col gap-1.5 shrink-0 items-center justify-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEdit(item);
                              }}
                              className="p-2 bg-[#2ece72]/15 hover:bg-[#2ece72]/25 text-[#2ece72] rounded-xl border border-[#2ece72]/25 cursor-pointer transition-all active:scale-95 flex items-center justify-center shrink-0"
                              title={language === 'he' ? 'ערוך' : 'Edit'}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                setDeletingSupplierItem(item);
                              }}
                              className="p-2 bg-red-500/15 hover:bg-red-500/25 text-red-500 rounded-xl border border-red-500/25 cursor-pointer transition-all active:scale-95 flex items-center justify-center shrink-0"
                              title={language === 'he' ? 'מחק' : 'Delete'}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dynamic visual stats panels on the bottom */}
            {uniqueSuppliersList.length > 0 && (
              <div className="grid grid-cols-2 gap-6 mt-8 pt-4">
                {/* Left card metrics (Green) */}
                <div className="bg-[#2ece72] rounded-3xl p-6 text-[#0e1410] flex items-center gap-5 relative overflow-hidden flex-1 shadow-lg shadow-[#2ece72]/15">
                  <div className="w-12 h-12 bg-black/10 rounded-xl flex items-center justify-center text-[#0e1410]">
                    <TrendingUp size={24} />
                  </div>
                  <div className={isRTL ? 'text-right' : 'text-left'}>
                    <span className="text-[10px] text-[#00382c]/75 font-black uppercase tracking-widest block">{tLocal('monthlyAverage')}</span>
                    <span className="text-2xl font-black text-[#00382c] tracking-tight block mt-0.5">
                      {currencySymbol}{Math.round(calculateMonthlyAverage()).toLocaleString()}
                    </span>
                  </div>
                  {/* fading icon pattern */}
                  <div className="absolute right-[-10px] bottom-[-15px] text-black/5 text-8xl font-black pointer-events-none select-none">
                    $
                  </div>
                </div>

                {/* Right card metrics (Orange) */}
                <div className="bg-[#df8600] rounded-3xl p-6 text-[#201000] flex items-center gap-5 relative overflow-hidden flex-1 shadow-lg shadow-[#df8600]/15">
                  <div className="w-12 h-12 bg-black/10 rounded-xl flex items-center justify-center text-[#201000]">
                    <Calendar size={24} />
                  </div>
                  <div className={isRTL ? 'text-right' : 'text-left'}>
                    <span className="text-[10px] text-[#201000]/75 font-black uppercase tracking-widest block font-sans">{tLocal('nextRenewal')}</span>
                    <span className="text-2xl font-black text-[#201000] tracking-tight block mt-0.5">
                      {getNextRenewalDate()}
                    </span>
                  </div>
                  {/* fading icon pattern */}
                  <div className="absolute right-[-10px] bottom-[-15px] text-black/5 text-8xl font-black pointer-events-none select-none">
                    📅
                  </div>
                </div>
              </div>
            )}
          </main>
          <ServicesSearchDrawer 
            isOpen={isLocalRadarOpen} 
            onClose={() => setIsLocalRadarOpen(false)} 
            initialSearchQuery={radarQuery}
            defaultLocation={radarLocation}
            onCheckToolUsage={onCheckToolUsage}
            userProfile={userProfile}
            isPro={isPro}
            onShowUpgrade={onShowUpgrade}
            onAddServiceFromRadar={applyRadarItemToForm}
            onNavigate={onNavigate}
          />
          {renderDeleteModal()}
        </div>
      );
    }
  }

  // --- MOBILE AND TABLET LAYOUT (isDesktopScreen = false) ---
  if (isOpen) {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-between px-6 z-50 border-b border-[#3d4a3e]/10`}>
          <button 
            type="button"
            onClick={() => { setIsOpen(false); setEditingId(null); }}
            className="p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <ArrowLeft size={28} />
          </button>
          <div className="flex flex-col items-center flex-1">
            <h1 className="text-xl font-bold text-white tracking-tight">
              {editingId 
                ? tLocal('editService')
                : tLocal('addServices')
              }
            </h1>
            <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">{tLocal('supplierDetails')}</span>
          </div>
          <div className="w-11" />
        </header>

        <main className="mt-24 px-5 max-w-lg mx-auto space-y-6">
          {/* Service Radar Banner Link */}
          <div className="bg-[#005cfa]/10 border border-[#005cfa]/30 p-4.5 rounded-2xl flex flex-col justify-between text-left gap-3.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#005cfa] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#005cfa]/25 shrink-0 font-sans">
                <Radar size={20} className="animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  {language === 'he' ? 'צריך למצוא ספק או שירות מקומי?' : language === 'ar' ? 'هل تحتاج للبحث عن مورد أو خدمة محلية؟' : 'Need to find a local supplier?'}
                </h4>
                <p className="text-[10px] text-[#869486] font-medium mt-0.5 leading-relaxed">
                  {language === 'he' 
                    ? 'הפעל סריקה מהירה כדי לאתר בעלי מקצוע וסוכנויות שירות בסביבה.' 
                    : language === 'ar'
                      ? 'ابدأ مسحاً سريعاً لتحديد المهنيين ومقدمي الخدمات بالقرب من موقعك.'
                      : 'Scan for active suppliers, handymen, and contractors near your address.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const query = name.trim() || (categories.find(c => c.code === category)?.label || category);
                setRadarQuery(query);
                setRadarLocation(address.trim() || properties?.[0]?.address || '');
                handleOpenRadar();
              }}
              className="w-full py-2.5 bg-[#005cfa] hover:bg-[#1a73e8] hover:shadow-lg hover:shadow-[#005cfa]/20 text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Radar size={13} />
              <span>{language === 'he' ? 'פתח Service Radar' : language === 'ar' ? 'فتح رادار الخدمات' : 'Open Radar'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">{tLocal('supplierName')}</label>
            <input 
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={tLocal('supplierPlaceholder')}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl py-4 px-5 text-sm font-medium text-white focus:outline-none focus:border-[#2ecc71]/40 transition-colors"
            />
          </div>



          <div className="space-y-4 text-left">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">{tLocal('category')}</label>
            <div className="grid grid-cols-2 gap-2 max-h-[190px] overflow-y-auto pr-1 no-scrollbar border p-2 rounded-2xl text-left font-medium">
              {(categoryExpanded ? categories : categories.slice(0, 6)).map((cat, idx) => {
                const isSelected = category === cat.code;
                let buttonClass = '';
                
                if (isLight) {
                  if (isSelected) {
                    buttonClass = 'bg-[#e2ebe2] border-2 border-[#129c47] text-[#0f1811] shadow-sm font-extrabold';
                  } else {
                    buttonClass = 'bg-[#f4f7f4] border border-[#d1dbd2] text-[#4a5a4c] hover:border-[#129c47]/30 hover:bg-[#e2ebe2] font-medium';
                  }
                } else {
                  if (isSelected) {
                    buttonClass = 'bg-[#2ecc71]/10 border-[#2ecc71] text-[#2ecc71] font-bold';
                  } else {
                    buttonClass = 'bg-[#1a211b] border-[#3d4a3e]/20 text-[#869486] hover:border-[#2ecc71]/30 font-medium';
                  }
                }

                return (
                  <button
                    key={`mob-cat-${cat.code}-${idx}`}
                    type="button"
                    onClick={() => setCategory(cat.code)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all active:scale-[0.98] group relative ${buttonClass}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span style={{ color: isSelected ? (isLight ? '#129c47' : '#2ecc71') : cat.color }}>{cat.icon}</span>
                      <span className="text-xs font-bold truncate">{cat.label}</span>
                    </div>
                    {cat.isCustom && (
                      <div
                        role="button"
                        tabIndex={0}
                        title={language === 'he' ? 'מחק קטגוריה מותאמת אישית' : language === 'ar' ? 'حذف التصنيف المخصص' : 'Delete custom category'}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomCategory(cat.code);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            handleDeleteCustomCategory(cat.code);
                          }
                        }}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-red-400 hover:text-white hover:bg-red-500 transition-all shrink-0 cursor-pointer ml-1.5 bg-red-500/10"
                      >
                        <Trash2 size={13} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 mt-3 text-left">
              <button
                type="button"
                onClick={() => setCategoryExpanded(!categoryExpanded)}
                className="text-xs text-[#2ece72] hover:underline font-bold text-left flex items-center gap-1.5 cursor-pointer animate-none"
              >
                <span>
                  {categoryExpanded 
                    ? (language === 'he' ? '↖ הצג פחות קטגוריות' : language === 'ar' ? '↖ عرض تصنيفات أقل' : '↖ Show Less Categories') 
                    : (language === 'he' ? '↘ הצג את כל הקטגוריות...' : language === 'ar' ? '↘ عرض كافة التصنيفات...' : '↘ Show All Categories...')}
                </span>
              </button>

              {categoryExpanded && (
                <div className={`border rounded-2xl p-4 mt-2 space-y-3 transition-all ${
                  isLight ? 'bg-emerald-50/60 border-emerald-200 shadow-xs' : 'bg-[#121a14]/60 border-[#3d4a3e]/15'
                }`}>
                  <span className={`text-[10px] font-black uppercase tracking-widest block font-mono ${
                    isLight ? 'text-emerald-800' : 'text-[#869486]'
                  }`}>
                    {language === 'he' ? 'הוסף קטגוריה מותאמת אישית' : language === 'ar' ? 'إضافة تصنيف مخصص' : 'ADD CUSTOM CATEGORY'}
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCustomCategoryName}
                      onChange={(e) => setNewCustomCategoryName(e.target.value)}
                      placeholder={language === 'he' ? 'לדוגמה: אבטחה, ניקיון דירות...' : language === 'ar' ? 'مثال: حراسة، مكافحة حشرات...' : 'e.g. Gardening, Pest Control...'}
                      className={`rounded-xl px-4 py-2 text-xs transition-colors flex-1 focus:outline-none focus:border-[#2ece72] border ${
                        isLight 
                          ? 'bg-white border-slate-300 text-slate-900 placeholder-slate-400' 
                          : 'bg-[#131a14] border-[#3d4a3e]/35 text-white placeholder-gray-500'
                      }`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomCategory(newCustomCategoryName);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustomCategory(newCustomCategoryName)}
                      className="bg-[#2ece72] hover:bg-[#27b361] text-[#0e1410] font-black text-xs px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      {language === 'he' ? 'הוסף' : language === 'ar' ? 'إضافة' : 'Add'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">{tLocal('detailsLabel')}</label>
            <textarea 
              value={details}
              onChange={e => setDetails(e.target.value)}
              placeholder={tLocal('detailsPlaceholder')}
              rows={3}
              className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl py-4 px-5 text-sm font-medium text-white focus:outline-none focus:border-[#2ecc71]/40 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">{tLocal('phone')}</label>
              <input 
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder={tLocal('phonePlaceholder')}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl py-4 px-5 text-sm font-medium text-white focus:outline-none focus:border-[#2ecc71]/40 transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">{tLocal('email')}</label>
              <input 
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={tLocal('emailPlaceholder')}
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl py-4 px-5 text-sm font-medium text-white focus:outline-none focus:border-[#2ecc71]/40 transition-colors"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest ml-1">ADDRESS</label>
            <div className="relative">
              <input 
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="e.g. 26 Stadiu St, Athens"
                className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-2xl py-4 pl-5 pr-12 text-sm font-medium text-white focus:outline-none focus:border-[#2ecc71]/40 transition-colors"
              />
              <MapPin size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#869486]" />
            </div>
          </div>

          {/* Documents & Images upload dropzone */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono">
                DOCUMENTS & IMAGES
              </label>
              <span className="text-[10px] font-bold text-[#869486] font-mono tracking-widest uppercase">
                {files.length} FILES
              </span>
            </div>
            
            <input 
              type="file" 
              multiple
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
            />
            
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-[#3d4a3e]/40 hover:border-[#2ece72]/40 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 bg-[#131a14]/60 hover:bg-[#2ece72]/5 transition-all group active:scale-[0.98] cursor-pointer"
            >
              <div className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] transition-colors group-hover:text-[#2ece72]">
                <Upload size={20} />
              </div>
              <div className="text-center">
                <span className="block text-xs font-bold text-[#dce5da]">Tap to Upload Files</span>
                <span className="block text-[9.5px] text-[#869486] mt-0.5 font-medium font-mono">PDF, PNG, JPG, Word up to 10MB</span>
              </div>
            </button>

            {files.length > 0 && (
              <div className="grid grid-cols-1 gap-2 mt-2">
                {files.map((file, idx) => (
                  <div key={`mobfile-${file.id}-${idx}`} className="flex items-center justify-between gap-3 bg-[#0e1410] border border-[#3d4a3e]/15 rounded-xl p-2.5 shadow-md">
                    <div className="flex items-center gap-2 min-w-0 flex-1 text-left">
                      <div className="p-1.5 bg-[#2ece72]/15 text-[#2ece72] rounded-lg shrink-0">
                        {file.type === 'image' ? <ImageIcon size={14} /> : <FileText size={14} />}
                      </div>
                      <span className="text-xs text-[#dce5da] truncate font-bold flex-1 pr-1 text-left">{file.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 shrink-0">
                      {file.url && (
                        <a 
                          href={file.url} 
                          download={file.name}
                          className="p-1 text-[#869486] hover:text-[#2ece72] hover:bg-[#2ece72]/5 rounded-lg transition-colors cursor-pointer"
                          title="Download"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download size={14} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFiles(prev => prev.filter(f => f.id !== file.id));
                        }}
                        className="p-1 text-[#869486] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="button"
              onClick={handleSaveService}
              disabled={!name.trim()}
              className="w-full bg-[#2ece72] text-[#0e1410] font-black uppercase text-xs py-4 rounded-2xl hover:bg-[#27b361] hover:shadow-[0_0_20px_rgba(46,204,113,0.3)] transition-all select-none cursor-pointer duration-200 active:scale-[0.98] disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-2.5 h-13 shadow-lg shadow-[#2ece72]/20"
            >
              <Save size={18} />
              <span>{editingId ? (language === 'he' ? 'שמור שינויים' : language === 'ar' ? 'حفظ التغييرات' : 'Save Changes') : (language === 'he' ? 'שמור שירות' : language === 'ar' ? 'حفظ الخدمة' : 'Save Service')}</span>
            </button>
          </div>
        </main>
        <ServicesSearchDrawer 
          isOpen={isLocalRadarOpen} 
          onClose={() => setIsLocalRadarOpen(false)} 
          initialSearchQuery={radarQuery}
          defaultLocation={radarLocation}
          onCheckToolUsage={onCheckToolUsage}
          userProfile={userProfile}
          isPro={isPro}
          onShowUpgrade={onShowUpgrade}
          onAddServiceFromRadar={applyRadarItemToForm}
          onNavigate={onNavigate}
        />
      </div>
    );
  } else if (selectedSupplier) {
    return renderSupplierDetailMobile(selectedSupplier);
  } else {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        {/* Header */}
        <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-6 z-40`}>
          <button 
            onClick={() => onNavigate('settings', 'push_back')}
            className={`p-2 ${isLight ? 'text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#2ece72] hover:bg-[#1a211b]'} rounded-full transition-colors active:scale-95`}
          >
            <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
          </button>
          <div className="flex flex-col items-center flex-1 select-none text-center">
            <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {tLocal('suppliersAndServices')}
            </h1>
            <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest block mt-0.5">
              {tLocal('accountManagement')}
            </span>
          </div>
          <div className="w-11" />
        </header>

        <main className="mt-24 px-5 max-w-lg mx-auto space-y-6">
          <div className="text-center">
            <p className="text-[#869486] text-xs leading-relaxed max-w-sm mx-auto font-medium">
              {tLocal('supplierHeaderDesc')}
            </p>
          </div>

          {/* Dash Box to Add Supplier or Service */}
          <div 
            onClick={handleOpenAdd}
            className={`border-2 border-dashed border-[#2ece72]/30 ${isLight ? 'bg-white' : 'bg-[#121813]/25'} rounded-[2rem] p-6 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-[#2ece72]/5 active:scale-98 relative group`}
          >
            <div className="w-12 h-12 bg-[#2ece72] rounded-full flex items-center justify-center text-[#0e140f] shadow-lg shadow-[#2ece72]/20 transition-all duration-300 group-hover:scale-105 active:scale-95 text-xl font-bold">
              <Plus size={24} strokeWidth={3} />
            </div>
            <span className="text-[11px] font-black text-[#2ece72] uppercase tracking-widest mt-3.5 select-none font-sans">
              {tLocal('addSupplierOrService')}
            </span>
          </div>

          {/* Filter Bar */}
          {renderFilterBar()}

          {/* List or Zero State */}
          {uniqueSuppliersList.length === 0 ? (
            /* Zero state */
            <div className={`border rounded-[2rem] p-8 text-center flex flex-col items-center justify-center shadow-xl ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/10'
            }`}>
              <div className="w-14 h-14 rounded-2xl bg-[#1d2720] flex items-center justify-center text-[#2ece72] mb-5 shadow">
                <Briefcase size={26} />
              </div>
              <h3 className={`text-base font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {tLocal('letsGetOrganized')}
              </h3>
              <p className="text-xs text-[#869486] leading-relaxed mt-2 font-medium">
                {tLocal('letsGetOrganizedDesc')}
              </p>
              <button
                onClick={handleOpenAdd}
                className="bg-[#2ece72] text-[#0e1410] hover:bg-[#27b361] font-black text-xs uppercase px-8 py-3.5 rounded-full active:scale-95 transition-all shadow-lg shadow-[#2ece72]/25 mt-6 cursor-pointer tracking-wider"
              >
                {tLocal('getStarted')}
              </button>
            </div>
          ) : filteredSuppliers.length === 0 ? (
            /* No suppliers matching filters */
            <div className={`border rounded-[22px] p-6 text-center flex flex-col items-center justify-center ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/20'
            }`}>
              <Filter size={28} className="text-[#869486] mb-2" />
              <p className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                {tLocal('noSuppliersMatchingFilters')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPropertyFilter('all');
                  setSelectedCounterFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-3.5 py-1.5 bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/30 rounded-xl text-xs font-bold hover:bg-[#2ece72]/25 transition-all cursor-pointer"
              >
                {tLocal('clearFilters')}
              </button>
            </div>
          ) : (
            /* Listed suppliers */
            <div className="space-y-3">
              {filteredSuppliers.map((item, itemIdx) => {
                let iconBg = 'bg-[#ff4757]/10 text-[#ff4757]';
                let labelColor = 'text-[#2ece72]';
                let catLabel = item.category.toUpperCase();
                let icon = <Briefcase size={20} />;

                if (item.category.toLowerCase() === 'electricity') {
                  iconBg = 'bg-[#ba1a1a]/20 text-[#ffb4ab]';
                  labelColor = 'text-[#2ece72]';
                  catLabel = '● ELECTRICITY';
                  icon = <Zap size={20} />;
                } else if (item.category.toLowerCase() === 'water') {
                  iconBg = 'bg-[#1e2a21]/50 text-[#869486]';
                  labelColor = 'text-[#869486]';
                  catLabel = '● WATER & SEWAGE';
                  icon = <Droplet size={20} />;
                } else if (item.category.toLowerCase() === 'internet') {
                  iconBg = 'bg-[#2ecc71]/10 text-[#2ecc71]';
                  catLabel = '● INTERNET';
                  icon = <Wifi size={20} />;
                } else if (item.category.toLowerCase() === 'gas') {
                  iconBg = 'bg-[#e67e22]/10 text-[#e67e22]';
                  catLabel = '● GAS';
                  icon = <Flame size={20} />;
                } else if (item.category.toLowerCase() === 'tv') {
                  iconBg = 'bg-[#9b59b6]/10 text-[#9b59b6]';
                  catLabel = '● TV / COMMUNICATIONS';
                  icon = <Tv size={20} />;
                }

                return (
                  <div 
                    key={`mob-supplier-${item.id}-${itemIdx}`}
                    onClick={() => setSelectedSupplier(item)}
                    className={`border rounded-2xl p-4 flex items-center justify-between transition-all shadow-sm relative overflow-hidden active:scale-[0.99] cursor-pointer ${
                      isLight 
                        ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]' 
                        : 'bg-[#121a14] border-[#2ece72]/30 hover:border-[#2ece72]/50'
                    }`}
                  >
                    <div className={`flex items-center gap-3.5 flex-1 min-w-0 ${isRTL ? 'pl-2 text-right' : 'pr-2 text-left'}`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-white/5 ${iconBg}`}>
                        {icon}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className={`text-sm font-extrabold truncate leading-snug ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                          {item.name}
                        </h4>
                        <p className={`text-[10px] mt-0.5 font-black uppercase tracking-wider ${labelColor}`}>
                          {catLabel}
                        </p>
                        {item.details && (
                          <p className="text-[10px] text-[#869486] mt-0.5 font-mono truncate">{item.details}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex flex-col gap-1 shrink-0 items-center justify-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(item);
                          }}
                          className="p-1.5 bg-[#2ece72]/15 text-[#2ece72] rounded-xl border border-[#2ece72]/25 cursor-pointer active:scale-95 flex items-center justify-center"
                          title={language === 'he' ? 'ערוך' : 'Edit'}
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setDeletingSupplierItem(item);
                          }}
                          className="p-1.5 bg-red-500/15 text-red-500 rounded-xl border border-red-500/25 cursor-pointer active:scale-95 flex items-center justify-center"
                          title={language === 'he' ? 'מחק' : 'Delete'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats Cards */}
          {uniqueSuppliersList.length > 0 && (
            <div className="grid grid-cols-2 gap-3.5 mt-6">
              <div className="bg-[#2ece72] rounded-2xl p-4 text-[#0e1410] flex flex-col justify-between relative overflow-hidden shadow-md">
                <div className="w-9 h-9 bg-black/10 rounded-lg flex items-center justify-center text-[#0e1410]">
                  <TrendingUp size={18} />
                </div>
                <div className={`${isRTL ? 'text-right' : 'text-left'} mt-3`}>
                  <span className="text-[9px] text-[#00382c]/75 font-black uppercase tracking-widest block">{tLocal('monthlyAverage')}</span>
                  <span className="text-lg font-black text-[#00382c] tracking-tight block mt-0.5">
                    {currencySymbol}{Math.round(calculateMonthlyAverage()).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-[#df8600] rounded-2xl p-4 text-[#201000] flex flex-col justify-between relative overflow-hidden shadow-md">
                <div className="w-9 h-9 bg-black/10 rounded-lg flex items-center justify-center text-[#201000]">
                  <Calendar size={18} />
                </div>
                <div className={`${isRTL ? 'text-right' : 'text-left'} mt-3`}>
                  <span className="text-[9px] text-[#201000]/75 font-black uppercase tracking-widest block">{tLocal('nextRenewal')}</span>
                  <span className="text-lg font-black text-[#201000] tracking-tight block mt-0.5">
                    {getNextRenewalDate()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>
        <ServicesSearchDrawer 
          isOpen={isLocalRadarOpen} 
          onClose={() => setIsLocalRadarOpen(false)} 
          initialSearchQuery={radarQuery}
          defaultLocation={radarLocation}
          onCheckToolUsage={onCheckToolUsage}
          userProfile={userProfile}
          isPro={isPro}
          onShowUpgrade={onShowUpgrade}
          onAddServiceFromRadar={applyRadarItemToForm}
          onNavigate={onNavigate}
        />

        {renderDeleteModal()}
      </div>
    );
  }
}


export default SuppliersServicesScreen;
export { SuppliersServicesScreen };
