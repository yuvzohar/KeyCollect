
import { logAnalyticsEvent } from '../lib/firebase';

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
import { checkIsPremiumActive, getContactConnectedProperties, getTenantPayments, getTenantPaymentOccurrences, deduplicateTenants, getPropertyNetIncome, getPropertyAllExpenseBills, getBillOccurrences, getNextPaymentDate, parseFinancialDate, parseNumericAmount } from '../utils/tenantHelpers';
import { normalizeCurrencyCode, getCurrencySymbolFromCode, getCachedRates, fetchLiveExchangeRates } from '../services/currencyService';
import { GOOGLE_MAPS_API_KEY, hasValidMapsKey, PROPERTY_COLORS, PropertyMarkers, PropertyMap, PreviewMap, PropertyMarker, MapSetupSplash } from './PropertyMapMarkers';
import { AppLogo } from './AppLogo';
import { SplashScreen } from './SplashScreen';
import { AboutScreen } from './AboutScreen';
import { LanguageSettingsScreen } from './LanguageSettingsScreen';
import { AddTenantScreen } from './AddTenantScreen';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { compressImage, compressObjectImages } from '../lib/imageCompressor';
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

function StatsScreen({ 
  onNavigate, 
  properties, 
  tenants, 
  onSelectProperty, 
  setActiveDetailTab, 
  userProfile, 
  onEditBill, 
  suppliers = [], 
  onOpenPLReport,
  initialViewRevenueDetails,
  onViewRevenueDetailsChange,
  initialScrollToBottom,
  onScrollToBottomChange
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void,
  properties: Property[],
  tenants: Tenant[],
  onSelectProperty: (p: Property) => void,
  setActiveDetailTab: (t: string) => void,
  userProfile?: UserProfile,
  onEditBill: (b: Bill) => void,
  suppliers?: SupplierService[],
  onOpenPLReport?: () => void,
  initialViewRevenueDetails?: boolean,
  onViewRevenueDetailsChange?: (v: boolean) => void,
  initialScrollToBottom?: boolean,
  onScrollToBottomChange?: (b: boolean) => void
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';
  const { t, language, currency } = useLanguage();
  const isPro = userProfile ? checkIsPremiumActive(userProfile) : false;
  const isAdVisible = !isPro && adService.isAdEligible();
  const activeAlertsCount = (window as any).__activeAlertsCount || 0;
  const [expandedSection, _setExpandedSection] = useState<'revenue' | 'expenses' | null>(null);
  const setExpandedSection = (section: 'revenue' | 'expenses' | null | ((prev: 'revenue' | 'expenses' | null) => 'revenue' | 'expenses' | null)) => {
    _setExpandedSection(prev => {
      const nextSection = typeof section === 'function' ? section(prev) : section;
      logAnalyticsEvent('toggle_expanded_section', { section: nextSection || 'none' });
      return nextSection;
    });
  };

  const [globalFilterPropertyId, setGlobalFilterPropertyId] = useState<string>('all');

  const [liveRates, setLiveRates] = useState<Record<string, number>>(() => getCachedRates().rates);

  useEffect(() => {
    let mounted = true;
    fetchLiveExchangeRates()
      .then((res) => {
        if (mounted && res?.rates) {
          setLiveRates(res.rates);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);



  // Unified Selector Options for Dropdowns
  const propertyOptions = useMemo(() => {
    const list = [{ value: 'all', label: language === 'he' ? 'כל הנכסים' : language === 'ar' ? 'جميع العقارات' : 'All Properties' }];
    properties.forEach(p => {
      list.push({ value: p.id, label: p.name });
    });
    return list;
  }, [properties, language]);

  const categoryOptions = useMemo(() => {
    const list = [{ value: 'all', label: language === 'he' ? 'כל הקטגוריות' : language === 'ar' ? 'جميع الفئات' : 'All Categories' }];
    getPredefinedCategories(language).forEach(c => {
      list.push({ value: c.code, label: c.label });
    });
    return list;
  }, [language]);

  const statusOptions = useMemo(() => [
    { value: 'all', label: language === 'he' ? 'סטטוס: הכל' : language === 'ar' ? 'الحالة: الكل' : 'Agreement Status: All' },
    { value: 'Paid', label: language === 'he' ? 'שולם (Paid)' : language === 'ar' ? 'مدفوع' : 'Paid' },
    { value: 'Pending', label: language === 'he' ? 'במתנה (Pending)' : language === 'ar' ? 'قيد الانتظار' : 'Pending' }
  ], [language]);

  const sortByOptions = useMemo(() => [
    { value: 'date-desc', label: language === 'he' ? 'מיון: תאריך (חדש קודם)' : language === 'ar' ? 'الترتيب: التاريخ (الأحدث أولاً)' : 'Sort: Date (Newest)' },
    { value: 'date-asc', label: language === 'he' ? 'מיון: תאריך (ישן קודם)' : language === 'ar' ? 'الترتيب: التاريخ (الأقدم أولاً)' : 'Sort: Date (Oldest)' },
    { value: 'amount-desc', label: language === 'he' ? 'מיון: סכום (גבוה קודם)' : language === 'ar' ? 'الترتيب: المبلغ (الأعلى أولاً)' : 'Sort: Amount (Highest)' },
    { value: 'amount-asc', label: language === 'he' ? 'מיון: סכום (נמוך קודם)' : language === 'ar' ? 'الترتيب: المبلغ (الأقل أولاً)' : 'Sort: Amount (Lowest)' },
    { value: 'name-asc', label: language === 'he' ? 'מיון: שם ספק' : language === 'ar' ? 'الترتيب: اسم المورد' : 'Sort: Supplier Name' }
  ], [language]);

  // Advanced Expenses Deviation states
  const [viewExpensesDetails, _setViewExpensesDetails] = useState(false);
  const setViewExpensesDetails = (val: boolean | ((p: boolean) => boolean)) => {
    _setViewExpensesDetails(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('toggle_expenses_details', { show: next });
      return next;
    });
  };

  const [filterPropertyId, _setFilterPropertyId] = useState<string>('all');
  const setFilterPropertyId = (val: string | ((p: string) => string)) => {
    _setFilterPropertyId(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_filter_property', { id: next, section: 'stats_expenses' });
      return next;
    });
  };

  const [filterCategory, _setFilterCategory] = useState<string>('all');
  const setFilterCategory = (val: string | ((p: string) => string)) => {
    _setFilterCategory(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_filter_category', { category: next });
      return next;
    });
  };

  const [filterStatus, _setFilterStatus] = useState<string>('all');
  const setFilterStatus = (val: string | ((p: string) => string)) => {
    _setFilterStatus(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_filter_status', { status: next });
      return next;
    });
  };

  const [searchQuery, setSearchQuery] = useState('');

  const [sortBy, _setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc'>('date-desc');
  const setSortBy = (val: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc' | ((p: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc') => 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc')) => {
    _setSortBy(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_sort_by', { option: next, section: 'stats_expenses' });
      return next;
    });
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [timeFrame, setTimeFrame] = useState<'all' | '30-days' | '3-months' | '6-months' | '1-year'>('30-days');

  const timeframeOptions = useMemo(() => [
    { value: 'all', label: language === 'he' ? 'הכל' : language === 'ar' ? 'الكل' : 'All' },
    { value: '30-days', label: language === 'he' ? '30 ימים' : language === 'ar' ? '30 يوماً' : '30 days' },
    { value: '3-months', label: language === 'he' ? '3 חודשים' : language === 'ar' ? '3 أشهر' : '3 mos' },
    { value: '6-months', label: language === 'he' ? '6 חודשים' : language === 'ar' ? '6 أشهر' : '6 mos' },
    { value: '1-year', label: language === 'he' ? 'שנה' : language === 'ar' ? 'سنة' : '1 Year' }
  ], [language]);

  const timeframeDateLimit = useMemo(() => {
    if (timeFrame === 'all') return null;
    const date = new Date();
    if (timeFrame === '30-days') {
      date.setDate(date.getDate() - 30);
    } else if (timeFrame === '3-months') {
      date.setMonth(date.getMonth() - 3);
    } else if (timeFrame === '6-months') {
      date.setMonth(date.getMonth() - 6);
    } else if (timeFrame === '1-year') {
      date.setFullYear(date.getFullYear() - 1);
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }, [timeFrame]);

  // Advanced Revenue states
  const [viewRevenueDetails, _setViewRevenueDetails] = useState(initialViewRevenueDetails || false);
  const setViewRevenueDetails = (val: boolean | ((p: boolean) => boolean)) => {
    _setViewRevenueDetails(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('toggle_revenue_details', { show: next });
      return next;
    });
  };

  const [revSearchQuery, setRevSearchQuery] = useState('');

  const [revFilterPropertyId, _setRevFilterPropertyId] = useState<string>('all');
  const setRevFilterPropertyId = (val: string | ((p: string) => string)) => {
    _setRevFilterPropertyId(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_filter_property', { id: next, section: 'stats_revenue' });
      return next;
    });
  };

  const [viewAllActivityOpen, _setViewAllActivityOpen] = useState(false);
  const setViewAllActivityOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setViewAllActivityOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('toggle_all_activity', { show: next });
      return next;
    });
  };

  const [activitySearch, setActivitySearch] = useState('');

  const [activityTypeFilter, _setActivityTypeFilter] = useState<'all' | 'tenant' | 'bill'>('all');
  const setActivityTypeFilter = (val: 'all' | 'tenant' | 'bill' | ((p: 'all' | 'tenant' | 'bill') => 'all' | 'tenant' | 'bill')) => {
    _setActivityTypeFilter(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent('change_activity_type_filter', { filter: next });
      return next;
    });
  };

  const activeFilterPropertyId = useMemo(() => {
    if (viewExpensesDetails) {
      return filterPropertyId;
    }
    if (viewRevenueDetails) {
      return revFilterPropertyId;
    }
    return globalFilterPropertyId;
  }, [viewExpensesDetails, viewRevenueDetails, filterPropertyId, revFilterPropertyId, globalFilterPropertyId]);

  const targetCurrency = useMemo(() => {
    if (activeFilterPropertyId !== 'all') {
      const prop = properties.find(p => p.id === activeFilterPropertyId);
      return prop?.currency || currency || 'USD ($)';
    } else {
      if (properties.length > 0) {
        const firstCurrency = properties[0].currency || 'USD ($)';
        const firstCode = normalizeCurrencyCode(firstCurrency);
        const allSame = properties.every(p => normalizeCurrencyCode(p.currency || 'USD ($)') === firstCode);
        if (allSame) {
          return firstCurrency;
        }
      }
      return currency || 'USD ($)';
    }
  }, [properties, activeFilterPropertyId, currency]);

  const targetCurrencySymbol = useMemo(() => {
    return getCurrencySymbolFromCode(targetCurrency);
  }, [targetCurrency]);

  const currencySymbol = targetCurrencySymbol;

  const convertAmount = useCallback((amount: number, fromCurrencyStr?: string) => {
    if (!amount || isNaN(amount)) return 0;
    const fromCode = normalizeCurrencyCode(fromCurrencyStr || 'USD');
    const toCode = normalizeCurrencyCode(targetCurrency || 'USD');
    if (fromCode === toCode) return amount;

    const fromRate = liveRates[fromCode] || 1.0;
    const toRate = liveRates[toCode] || 1.0;

    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
  }, [targetCurrency, liveRates]);

  const conversionRate = useMemo(() => {
    const code = normalizeCurrencyCode(targetCurrency || 'USD');
    return liveRates[code] || 1.0;
  }, [targetCurrency, liveRates]);

  useEffect(() => {
    if (initialViewRevenueDetails !== undefined && initialViewRevenueDetails !== viewRevenueDetails) {
      setViewRevenueDetails(initialViewRevenueDetails);
    }
  }, [initialViewRevenueDetails]);

  useEffect(() => {
    if (onViewRevenueDetailsChange) {
      onViewRevenueDetailsChange(viewRevenueDetails);
    }
  }, [viewRevenueDetails, onViewRevenueDetailsChange]);

  useEffect(() => {
    if (initialScrollToBottom) {
      const el = document.getElementById('ready-segment-stats-panel');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        if (onScrollToBottomChange) {
          onScrollToBottomChange(false);
        }
      } else {
        const timer = setTimeout(() => {
          const elRetry = document.getElementById('ready-segment-stats-panel');
          if (elRetry) {
            elRetry.scrollIntoView({ behavior: 'smooth' });
          }
          if (onScrollToBottomChange) {
            onScrollToBottomChange(false);
          }
        }, 120);
        return () => clearTimeout(timer);
      }
    }
  }, [initialScrollToBottom, onScrollToBottomChange]);

  // Custom Dropdowns states
  const [openDropdown, setOpenDropdown] = useState<'property' | 'category' | 'status' | 'sort' | null>(null);
  const [openRevDropdown, setOpenRevDropdown] = useState<'property' | null>(null);
  const [openStatsDropdown, setOpenStatsDropdown] = useState<'property' | 'sort' | null>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const revFiltersRef = useRef<HTMLDivElement>(null);
  const statsFiltersRef = useRef<HTMLDivElement>(null);

  // READY phase segments stats states
  const [readySegmentPropertyId, setReadySegmentPropertyId] = useState<string>('all');
  const [readySegmentMetric, setReadySegmentMetric] = useState<'revenue' | 'leases'>('revenue');
  const [readySegmentSort, setReadySegmentSort] = useState<'desc' | 'asc' | 'alphabetical'>('desc');
  const [hoveredSegmentItem, setHoveredSegmentItem] = useState<{ segment: string; key: string } | null>(null);

  const readyProperties = useMemo(() => {
    return properties.filter(p => p.status?.toLowerCase() === 'ready');
  }, [properties]);

  const readyPropertyOptions = useMemo(() => {
    const list = [{ value: 'all', label: language === 'he' ? 'כל הנכסים המוכנים' : 'All Ready Properties' }];
    readyProperties.forEach(p => {
      list.push({ value: p.id, label: p.name });
    });
    return list;
  }, [readyProperties, language]);

  const readySegmentSortOptions = useMemo(() => [
    { value: 'desc', label: language === 'he' ? 'מהגבוה לנמוך' : 'Highest First' },
    { value: 'asc', label: language === 'he' ? 'מהנמוך לגבוה' : 'Lowest First' },
    { value: 'alphabetical', label: language === 'he' ? 'לפי א-ב' : 'Alphabetical (A-Z)' }
  ], [language]);

  const segmentTenants = useMemo(() => {
    return deduplicateTenants(tenants).filter(t => {
      const parentProperty = properties.find(p => p.id === t.propertyId);
      if (!parentProperty) return false;
      if (parentProperty.status?.toLowerCase() !== 'ready') return false;
      if (readySegmentPropertyId !== 'all' && t.propertyId !== readySegmentPropertyId) {
        return false;
      }
      return true;
    });
  }, [tenants, properties, readySegmentPropertyId]);

  const segmentStatsData = useMemo(() => {
    let totalRevenue = 0;
    let totalLeases = segmentTenants.length;

    segmentTenants.forEach(t => {
      const parentProperty = properties.find(p => p.id === t.propertyId);
      const amt = convertAmount(parseNumericAmount(t.amount), parentProperty?.currency);
      totalRevenue += amt;
    });

    const sourcesMap: { [key: string]: { label: string; count: number; revenue: number } } = {};
    const freqMap: { [key: string]: { label: string; count: number; revenue: number } } = {};
    const methodMap: { [key: string]: { label: string; count: number; revenue: number } } = {};

    segmentTenants.forEach(t => {
      const parentProperty = properties.find(p => p.id === t.propertyId);
      const amt = convertAmount(parseNumericAmount(t.amount), parentProperty?.currency);
      
      // 1. Booking Source
      const src = t.bookingSource?.trim() || (language === 'he' ? 'ישיר/אחר' : 'Direct/Other');
      if (!sourcesMap[src]) {
        sourcesMap[src] = { label: src, count: 0, revenue: 0 };
      }
      sourcesMap[src].count += 1;
      sourcesMap[src].revenue += amt;

      // 2. Payment Frequency
      const freqCode = t.paymentFrequency || 'Monthly';
      let freqLabel: string = freqCode;
      if (language === 'he') {
        if (freqCode === 'Monthly') freqLabel = 'חודשי';
        else if (freqCode === 'Weekly') freqLabel = 'שבועי';
        else if (freqCode === 'Annual') freqLabel = 'שנתי';
        else if (freqCode === 'Once') freqLabel = 'חד פעמי';
      } else {
        if (freqCode === 'Monthly') freqLabel = 'Monthly';
        else if (freqCode === 'Weekly') freqLabel = 'Weekly';
        else if (freqCode === 'Annual') freqLabel = 'Annual';
        else if (freqCode === 'Once') freqLabel = 'Once';
      }
      if (!freqMap[freqCode]) {
        freqMap[freqCode] = { label: freqLabel, count: 0, revenue: 0 };
      }
      freqMap[freqCode].count += 1;
      freqMap[freqCode].revenue += amt;

      // 3. Payment Method
      const methodCode = t.paymentMethod || 'Debit Card';
      let methodLabel: string = methodCode;
      if (language === 'he') {
        if (methodCode === 'Debit Card') methodLabel = 'כרטיס חיוב/אשראי';
        else if (methodCode === 'Bank') methodLabel = 'העברה בנקאית';
        else if (methodCode === 'Cash') methodLabel = 'מזומן';
      } else {
        if (methodCode === 'Debit Card') methodLabel = 'Debit/Credit Card';
        else if (methodCode === 'Bank') methodLabel = 'Bank Transfer';
        else if (methodCode === 'Cash') methodLabel = 'Cash';
      }
      if (!methodMap[methodCode]) {
        methodMap[methodCode] = { label: methodLabel, count: 0, revenue: 0 };
      }
      methodMap[methodCode].count += 1;
      methodMap[methodCode].revenue += amt;
    });

    const formatSegmentList = (map: { [key: string]: { label: string; count: number; revenue: number } }) => {
      const list = Object.entries(map).map(([key, value]) => ({
        key,
        label: value.label,
        count: value.count,
        revenue: value.revenue,
        countPercentage: totalLeases > 0 ? Math.round((value.count / totalLeases) * 100) : 0,
        revenuePercentage: totalRevenue > 0 ? Math.round((value.revenue / totalRevenue) * 100) : 0,
      }));

      list.sort((a, b) => {
        if (readySegmentSort === 'desc') {
          return readySegmentMetric === 'revenue' ? b.revenue - a.revenue : b.count - a.count;
        } else if (readySegmentSort === 'asc') {
          return readySegmentMetric === 'revenue' ? a.revenue - b.revenue : a.count - b.count;
        } else {
          return a.label.localeCompare(b.label, language === 'he' ? 'he' : 'en');
        }
      });

      return list;
    };

    return {
      sources: formatSegmentList(sourcesMap),
      frequencies: formatSegmentList(freqMap),
      methods: formatSegmentList(methodMap),
      totalRevenue,
      totalLeases
    };
  }, [segmentTenants, properties, convertAmount, readySegmentSort, readySegmentMetric, language]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filtersRef.current && !filtersRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
      if (revFiltersRef.current && !revFiltersRef.current.contains(event.target as Node)) {
        setOpenRevDropdown(null);
      }
      if (statsFiltersRef.current && !statsFiltersRef.current.contains(event.target as Node)) {
        setOpenStatsDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const resolveBillCategory = (billName: string, billCategory?: string) => {
    if (billCategory && billCategory !== 'Other' && billCategory !== '') {
      return billCategory;
    }
    
    const predefinedCats = getPredefinedCategories(language);
    const directPredefinedMatch = predefinedCats.find(
      c => c.code.toLowerCase() === billName.toLowerCase() || c.label.toLowerCase() === billName.toLowerCase()
    );
    if (directPredefinedMatch) {
      return directPredefinedMatch.code;
    }

    const normalizedBillName = billName.trim().toLowerCase();
    const matchedSupplier = suppliers.find(
      (s: any) => s.name.trim().toLowerCase() === normalizedBillName
    );
    if (matchedSupplier && matchedSupplier.category) {
      return matchedSupplier.category;
    }

    for (const cat of predefinedCats) {
      if (normalizedBillName.includes(cat.code.toLowerCase()) || normalizedBillName.includes(cat.label.toLowerCase())) {
        return cat.code;
      }
    }

    return billCategory || 'Other';
  };

  const triggerLocalToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const allBills = useMemo(() => {
    const billsList: { bill: Bill, rawBill: Bill, property: Property }[] = [];
    const limitDate = timeframeDateLimit;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    properties.forEach(p => {
      const propExpenseBills = getPropertyAllExpenseBills(p);
      propExpenseBills.forEach(b => {
        const occurrences = getBillOccurrences(b, endOfToday);
        occurrences.forEach((occ, index) => {
          if (limitDate && occ.date < limitDate) {
            return;
          }
          billsList.push({
            bill: {
              ...b,
              id: occurrences.length > 1 ? `${b.id}-occ-${index}` : b.id,
              date: occ.date.toISOString(),
              amount: convertAmount(occ.amount, p.currency),
              status: occ.status
            },
            rawBill: b,
            property: p
          });
        });
      });
    });
    return billsList;
  }, [properties, convertAmount, timeframeDateLimit]);

  const filteredAndSortedBills = useMemo(() => {
    let result = [...allBills];

    // Filter by property
    if (filterPropertyId !== 'all') {
      result = result.filter(item => item.property.id === filterPropertyId);
    }

    // Filter by category
    if (filterCategory !== 'all') {
      result = result.filter(item => {
        const billCategory = resolveBillCategory(item.bill.name, item.bill.category);
        return billCategory.toLowerCase() === filterCategory.toLowerCase();
      });
    }

    // Filter by status (Paid vs Pending)
    if (filterStatus !== 'all') {
      result = result.filter(item => item.bill.status === filterStatus);
    }

    // Filter by search query (bill name or property name)
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.bill.name.toLowerCase().includes(q) || 
        item.property.name.toLowerCase().includes(q) ||
        (item.bill.notes && item.bill.notes.toLowerCase().includes(q))
      );
    }

    // Sort results
    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.bill.date).getTime() - new Date(a.bill.date).getTime();
      } else if (sortBy === 'date-asc') {
        return new Date(a.bill.date).getTime() - new Date(b.bill.date).getTime();
      } else if (sortBy === 'amount-desc') {
        return b.bill.amount - a.bill.amount;
      } else if (sortBy === 'amount-asc') {
        return a.bill.amount - b.bill.amount;
      } else { // name-asc
        return a.bill.name.localeCompare(b.bill.name);
      }
    });

    return result;
  }, [allBills, filterPropertyId, filterCategory, filterStatus, searchQuery, sortBy, language, suppliers]);

  const propertyFilteredBills = useMemo(() => {
    if (filterPropertyId === 'all') {
      return allBills;
    }
    return allBills.filter(item => item.property.id === filterPropertyId);
  }, [allBills, filterPropertyId]);

  const deviationByProperty = useMemo(() => {
    const propTotals: { [key: string]: { property: Property, total: number, percentage: number } } = {};
    let grandTotal = 0;

    propertyFilteredBills.forEach(item => {
      const pId = item.property.id;
      if (!propTotals[pId]) {
        propTotals[pId] = { property: item.property, total: 0, percentage: 0 };
      }
      propTotals[pId].total += item.bill.amount;
      grandTotal += item.bill.amount;
    });

    const list = Object.values(propTotals);
    list.forEach(item => {
      if (grandTotal > 0) {
        item.percentage = Math.round((item.total / grandTotal) * 100);
      }
    });

    list.sort((a, b) => b.total - a.total);
    return { list, grandTotal };
  }, [propertyFilteredBills]);

  const deviationByCategory = useMemo(() => {
    const catTotals: { [key: string]: { categoryCode: string, label: string, color: string, total: number, percentage: number, icon: React.ReactNode } } = {};
    let grandTotal = 0;
    const preCats = getPredefinedCategories(language);

    propertyFilteredBills.forEach(item => {
      const catCode = resolveBillCategory(item.bill.name, item.bill.category);
      grandTotal += item.bill.amount;

      if (!catTotals[catCode]) {
        const catObj = preCats.find(c => c.code.toLowerCase() === catCode.toLowerCase()) || preCats[preCats.length - 1]; // fallback to Other
        catTotals[catCode] = {
          categoryCode: catCode,
          label: catObj.label,
          color: catObj.color || '#ffb961',
          total: 0,
          percentage: 0,
          icon: catObj.icon
        };
      }
      catTotals[catCode].total += item.bill.amount;
    });

    const list = Object.values(catTotals);
    list.forEach(item => {
      if (grandTotal > 0) {
        item.percentage = Math.round((item.total / grandTotal) * 100);
      }
    });

    list.sort((a, b) => b.total - a.total);
    return list;
  }, [propertyFilteredBills, language, suppliers]);

  const downloadCSVReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Property,Expense/Supplier,Amount,Date,Status,Category,Notes\r\n";
    
    filteredAndSortedBills.forEach(item => {
      const dateStr = new Date(item.bill.date).toLocaleDateString();
      const category = resolveBillCategory(item.bill.name, item.bill.category);
      const propertyName = item.property.name.replace(/"/g, '""');
      const billName = item.bill.name.replace(/"/g, '""');
      const notes = (item.bill.notes || '').replace(/"/g, '""');
      csvContent += `"${propertyName}","${billName}",${item.bill.amount},"${dateStr}","${item.bill.status}","${category}","${notes}"\r\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `property_genius_expenses_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerLocalToast("CSV Report downloaded successfully!");
  };

  const shareReportSummary = () => {
    const textStats = `Expense Report Summary:
Total Expenses Analyzed: ${currencySymbol}${deviationByProperty.grandTotal.toLocaleString()}
Property Count: ${properties.length}
Most Expensive Category: ${deviationByCategory[0] ? `${deviationByCategory[0].label} (${currencySymbol}${deviationByCategory[0].total.toLocaleString()})` : 'N/A'}
Report Generated on: ${new Date().toLocaleDateString()}
Managed via KeyCollect`;

    if (navigator.share) {
      navigator.share({
        title: language === 'he' ? 'סיכום דוח הוצאות' : 'Expense Report Summary',
        text: textStats
      })
      .then(() => triggerLocalToast(language === 'he' ? 'שותף בהצלחה!' : "Summary shared successfully!"))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          navigator.clipboard.writeText(textStats)
            .then(() => triggerLocalToast(language === 'he' ? 'הסיכום הועתק ללוח!' : "Summary copied to clipboard!"))
            .catch(() => triggerLocalToast(language === 'he' ? 'ההעתקה נכשלה' : "Failed to copy summary."));
        }
      });
    } else {
      navigator.clipboard.writeText(textStats)
        .then(() => triggerLocalToast(language === 'he' ? 'הסיכום הועתק ללוח!' : "Summary copied to clipboard!"))
        .catch(() => triggerLocalToast(language === 'he' ? 'ההעתקה נכשלה' : "Failed to copy summary."));
    }
  };

  const financialData = useMemo(() => {
    const netRevenueItems: { propertyName: string, amount: number, description: string, property: Property, type: 'tenant' | 'income' }[] = [];
    const expenseItems: { propertyName: string, amount: number, description: string, property: Property, type: 'bill' }[] = [];

    let netRevenue = 0;
    let totalExpenses = 0;
    const limitDate = timeframeDateLimit;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const uniqueTenants = deduplicateTenants(tenants);

    // 1. Calculate Net Revenue across all matching properties (all payment frequencies + calendar income)
    properties.forEach(property => {
      if (globalFilterPropertyId !== 'all' && property.id !== globalFilterPropertyId) return;

      const propertyTenants = uniqueTenants.filter(t => t.propertyId === property.id);
      propertyTenants.forEach(tenant => {
        const payments = getTenantPaymentOccurrences(tenant);
        payments.forEach(pay => {
          if (timeFrame !== 'all') {
            if (limitDate && pay.date < limitDate) return;
            if (pay.date > endOfToday) return;
          }
          const amount = convertAmount(pay.amount, property.currency);
          if (amount <= 0) return;
          netRevenue += amount;
          netRevenueItems.push({
            propertyName: property.name,
            amount,
            description: `${tenant.firstName} ${tenant.lastName}${pay.date ? ` (${pay.date.toLocaleDateString()})` : ''}`.trim(),
            property,
            type: 'tenant'
          });
        });
      });

      // Include Calendar Income items synced for this property
      (property.calendarEvents || []).forEach(ev => {
        if (ev.type === 'income' && ev.status !== 'cancelled') {
          const rawAmt = parseNumericAmount(ev.amount);
          if (rawAmt <= 0) return;
          const evDate = parseFinancialDate(ev.date);
          if (timeFrame !== 'all' && limitDate) {
            if (!evDate || evDate < limitDate) return;
          }
          const amount = convertAmount(rawAmt, property.currency);
          netRevenue += amount;
          netRevenueItems.push({
            propertyName: property.name,
            amount,
            description: evDate
              ? `${ev.title || (language === 'he' ? 'הכנסה' : 'Income')} (${evDate.toLocaleDateString()})`
              : (ev.title || (language === 'he' ? 'הכנסה' : 'Income')),
            property,
            type: 'income'
          });
        }
      });
    });

    // 2. Calculate Total Expenses from ALL bills + ALL milestone expenses across ALL phases (PLAN, WORK, READY)
    properties.forEach(property => {
      if (globalFilterPropertyId !== 'all' && property.id !== globalFilterPropertyId) return;
      const allPropExpenses = getPropertyAllExpenseBills(property);
      allPropExpenses.forEach(bill => {
        const occurrences = getBillOccurrences(bill, endOfToday);
        occurrences.forEach((occ, index) => {
          if (limitDate && occ.date < limitDate) {
            return; // skip if before timeframe start
          }
          const amount = convertAmount(occ.amount, property.currency);
          totalExpenses += amount;
          expenseItems.push({
            propertyName: property.name,
            amount,
            description: occurrences.length > 1 ? `${bill.name} (Occurrence ${index + 1})` : bill.name,
            property,
            type: 'bill'
          });
        });
      });
    });

    const netIncome = netRevenue - totalExpenses;

    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return {
        month: d.getMonth(),
        year: d.getFullYear(),
        label: d.toLocaleString('en-US', { month: 'short' }).toUpperCase()
      };
    }).reverse();

    const monthlyData = last6Months.map(m => {
      const currentMonthYear = m.year * 12 + m.month;

      let income = 0;
      properties.forEach(p => {
        if (globalFilterPropertyId !== 'all' && p.id !== globalFilterPropertyId) return;

        // Tenant payment occurrences falling in this calendar month
        const propTenants = uniqueTenants.filter(t => t.propertyId === p.id);
        propTenants.forEach(t => {
          const payments = getTenantPaymentOccurrences(t);
          payments.forEach(pay => {
            if ((pay.date.getFullYear() * 12 + pay.date.getMonth()) === currentMonthYear) {
              income += convertAmount(pay.amount, p.currency);
            }
          });
        });

        // Calendar Income items recorded in this month
        (p.calendarEvents || []).forEach(ev => {
          if (ev.type === 'income' && ev.status !== 'cancelled') {
            const evDate = parseFinancialDate(ev.date);
            const rawAmt = parseNumericAmount(ev.amount);
            if (evDate && rawAmt > 0 && (evDate.getFullYear() * 12 + evDate.getMonth()) === currentMonthYear) {
              income += convertAmount(rawAmt, p.currency);
            }
          }
        });
      });

      let expenses = 0;
      properties.forEach(p => {
        if (globalFilterPropertyId !== 'all' && p.id !== globalFilterPropertyId) return;
        const allPropExpenses = getPropertyAllExpenseBills(p);
        allPropExpenses.forEach(b => {
          const occurrences = getBillOccurrences(b, endOfToday);
          occurrences.forEach(occ => {
            const billDate = occ.date;
            const billMonthYear = billDate.getFullYear() * 12 + billDate.getMonth();
            if (billMonthYear === currentMonthYear) {
              expenses += convertAmount(occ.amount, p.currency);
            }
          });
        });
      });

      return {
        name: m.label,
        month: m.label,
        income,
        expenses
      };
    });

    return {
      netRevenue,
      totalExpenses,
      netIncome,
      netRevenueItems,
      expenseItems,
      monthlyData
    };
  }, [properties, tenants, convertAmount, timeframeDateLimit, timeFrame, globalFilterPropertyId, language]);

  const computedStats = useMemo(() => {
    const filteredProps = globalFilterPropertyId === 'all' 
      ? properties 
      : properties.filter(p => p.id === globalFilterPropertyId);
    
    const filteredTenants = globalFilterPropertyId === 'all'
      ? deduplicateTenants(tenants)
      : deduplicateTenants(tenants).filter(t => t.propertyId === globalFilterPropertyId);

    const totalCount = filteredProps.length;
    if (totalCount === 0) {
      return {
        occupancyRate: 0,
        occupiedUnits: 0,
        totalUnits: 0,
        onTimePaymentsRate: 0,
        leaseRenewalsRate: 0,
        maintenanceTickets: 0
      };
    }
    const occupiedPropertyIds = new Set(filteredTenants.map(t => t.propertyId));
    const occupiedCount = filteredProps.filter(p => occupiedPropertyIds.has(p.id)).length;
    const occupancyRate = totalCount > 0 ? Math.round((occupiedCount / totalCount) * 100) : 0;

    const onTimePayments = filteredTenants.length > 0 ? 100 : 0;
    const leaseRenewals = filteredTenants.length > 0 ? 100 : 0;

    let maintenanceCount = 0;
    filteredProps.forEach(p => {
      if (p.tasks) {
        maintenanceCount += p.tasks.filter(t => !t.completed).length;
      }
    });

    return {
      occupancyRate,
      occupiedUnits: occupiedCount,
      totalUnits: totalCount,
      onTimePaymentsRate: onTimePayments,
      leaseRenewalsRate: leaseRenewals,
      maintenanceTickets: maintenanceCount
    };
  }, [properties, tenants, globalFilterPropertyId]);

  const topPerformingSector = useMemo(() => {
    const filteredProps = globalFilterPropertyId === 'all' 
      ? properties 
      : properties.filter(p => p.id === globalFilterPropertyId);
    
    const filteredTenants = globalFilterPropertyId === 'all'
      ? deduplicateTenants(tenants)
      : deduplicateTenants(tenants).filter(t => t.propertyId === globalFilterPropertyId);

    if (filteredProps.length === 0) return { name: language === 'he' ? 'אין מגזרים פעילים' : 'No Active Sectors', count: 0, percentage: 0 };
    
    // Group properties by type
    const sectors: { [key: string]: { type: string, totalCount: number, occupiedCount: number, revenue: number } } = {};
    
    filteredProps.forEach(p => {
      const typeKey = (p.type || 'Other').trim();
      const capitalizedType = typeKey.charAt(0).toUpperCase() + typeKey.slice(1);
      
      if (!sectors[capitalizedType]) {
        sectors[capitalizedType] = { type: capitalizedType, totalCount: 0, occupiedCount: 0, revenue: 0 };
      }
      
      sectors[capitalizedType].totalCount += 1;
      
      const pTenants = filteredTenants.filter(t => t.propertyId === p.id);
      if (pTenants.length > 0) {
        sectors[capitalizedType].occupiedCount += 1;
      }
      
      pTenants.forEach(t => {
        const payments = getTenantPaymentOccurrences(t);
        const totalTenantRev = payments.reduce((sum, pay) => sum + pay.amount, 0);
        sectors[capitalizedType].revenue += convertAmount(totalTenantRev, p.currency);
      });
      (p.calendarEvents || []).forEach(ev => {
        if (ev.type === 'income' && ev.status !== 'cancelled') {
          const rawAmt = parseNumericAmount(ev.amount);
          if (rawAmt > 0) {
            sectors[capitalizedType].revenue += convertAmount(rawAmt, p.currency);
          }
        }
      });
    });
    
    const sectorList = Object.values(sectors).sort((a, b) => {
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      if (b.occupiedCount !== a.occupiedCount) return b.occupiedCount - a.occupiedCount;
      return b.totalCount - a.totalCount;
    });
    
    const topSector = sectorList[0];
    const totalCount = filteredProps.length;
    const percentage = totalCount > 0 ? Math.round((topSector.totalCount / totalCount) * 100) : 0;
    
    let mappedName = topSector.type;
    if (language === 'he') {
      const lower = topSector.type.toLowerCase();
      if (lower === 'apartment') mappedName = 'דירות';
      else if (lower === 'house') mappedName = 'בתים';
      else if (lower === 'room') mappedName = 'חדרים להשכרה';
      else if (lower === 'commercial') mappedName = 'נדל״ן מסחרי';
    }
    
    return {
      name: mappedName,
      count: topSector.totalCount,
      percentage
    };
  }, [properties, tenants, language, convertAmount, globalFilterPropertyId]);

  const allRecentActivities = useMemo(() => {
    const list: { 
      id: string, 
      type: 'tenant' | 'bill',
      title: string, 
      subtitle: string, 
      amount: string, 
      amountColor: string, 
      time: string, 
      rawDate?: string,
      property: Property,
      itemId: string
    }[] = [];
    
    deduplicateTenants(tenants).forEach(t => {
      if (globalFilterPropertyId !== 'all' && t.propertyId !== globalFilterPropertyId) return;
      const prop = properties.find(p => p.id === t.propertyId);
      if (!prop) return;
      list.push({
        id: `activity-tenant-${t.id}`,
        type: 'tenant',
        title: language === 'he' ? `נחתם חוזה שכירות: ${t.firstName} ${t.lastName}` : `Lease Signed: ${t.firstName} ${t.lastName}`,
        subtitle: `${language === 'he' ? 'נכס' : 'Unit'}: ${prop.name || 'Property'}`,
        amount: `+${currencySymbol}${convertAmount(parseNumericAmount(t.amount), prop.currency).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        amountColor: 'text-[#2ece72]',
        time: language === 'he' ? 'חדש' : 'NEW',
        rawDate: t.startDate || '',
        property: prop,
        itemId: t.id
      });
    });

    properties.forEach(p => {
      if (globalFilterPropertyId !== 'all' && p.id !== globalFilterPropertyId) return;

      // Include calendar income items
      (p.calendarEvents || []).forEach(ev => {
        if (ev.type === 'income' && ev.status !== 'cancelled') {
          const rawAmt = parseNumericAmount(ev.amount);
          if (rawAmt > 0) {
            list.push({
              id: `activity-income-${ev.id}`,
              type: 'tenant',
              title: ev.title || (language === 'he' ? 'הכנסה' : 'Income'),
              subtitle: `${language === 'he' ? 'נכס משוייך' : 'Property'}: ${p.name}`,
              amount: `+${currencySymbol}${convertAmount(rawAmt, p.currency).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              amountColor: 'text-[#2ece72]',
              time: language === 'he' ? 'הכנסה' : 'INCOME',
              rawDate: ev.date || '',
              property: p,
              itemId: ev.id
            });
          }
        }
      });

      // Include ALL bills + ALL milestone expenses across ALL phases
      const allPropExpenses = getPropertyAllExpenseBills(p);
      allPropExpenses.forEach(b => {
        list.push({
          id: `activity-bill-${b.id}`,
          type: 'bill',
          title: b.name,
          subtitle: `${language === 'he' ? 'נכס משוייך' : 'Property'}: ${p.name}`,
          amount: `-${currencySymbol}${convertAmount(b.amount, p.currency).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          amountColor: b.status === 'Paid' ? 'text-[#849284]' : 'text-[#ffb961]',
          time: language === 'he' ? 'נרשם' : 'RECORDED',
          rawDate: b.date || '',
          property: p,
          itemId: b.id
        });
      });
    });

    // Sort by rawDate descending so newer ones are on top, fallback to ID sorting
    return list.sort((a, b) => {
      const timeA = parseFinancialDate(a.rawDate)?.getTime() || 0;
      const timeB = parseFinancialDate(b.rawDate)?.getTime() || 0;
      if (timeA !== timeB) {
        return timeB - timeA;
      }
      return b.id.localeCompare(a.id);
    });
  }, [properties, tenants, currencySymbol, language, convertAmount, globalFilterPropertyId]);

  const recentActivities = useMemo(() => {
    return allRecentActivities.slice(0, 3);
  }, [allRecentActivities]);

  const filteredAllActivities = useMemo(() => {
    let result = allRecentActivities;

    if (activityTypeFilter !== 'all') {
      result = result.filter(act => act.type === activityTypeFilter);
    }

    if (activitySearch.trim() !== '') {
      const q = activitySearch.toLowerCase();
      result = result.filter(act => 
        act.title.toLowerCase().includes(q) || 
        act.subtitle.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allRecentActivities, activityTypeFilter, activitySearch]);

  const handleActivityClick = (act: typeof allRecentActivities[0]) => {
    setViewAllActivityOpen(false);
    onSelectProperty(act.property);
    const targetTab = act.type === 'tenant' ? 'Tenants' : 'Expenses';
    setActiveDetailTab(targetTab);
    onNavigate('detail', 'push');
    
    setTimeout(() => {
      const elementId = act.type === 'tenant' ? `tenant-${act.itemId}` : `bill-${act.itemId}`;
      const element = document.getElementById(elementId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-4', 'ring-[#2ece72]', 'ring-offset-4', 'ring-offset-[#0a110b]');
        setTimeout(() => {
          element.classList.remove('ring-4', 'ring-[#2ece72]', 'ring-offset-4', 'ring-offset-[#0a110b]');
        }, 3000);
      }
    }, 350);
  };

  const handleItemClick = (property: Property, tab: string) => {
    onSelectProperty(property);
    setActiveDetailTab(tab);
    onNavigate('detail', 'push');
  };

  const filteredRevenueItems = useMemo(() => {
    const list: { tenant: Tenant, property: Property }[] = [];
    const limitDate = timeframeDateLimit;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const uniqueTenants = deduplicateTenants(tenants);

    properties.forEach(p => {
      const pTenants = uniqueTenants.filter(t => t.propertyId === p.id);
      pTenants.forEach(t => {
        const payments = getTenantPaymentOccurrences(t).filter(pay => {
          if (timeFrame === 'all') return true;
          if (limitDate && pay.date < limitDate) return false;
          if (pay.date > endOfToday) return false;
          return true;
        });
        const periodTotal = payments.reduce((sum, pay) => sum + pay.amount, 0);
        if (periodTotal <= 0 && timeFrame !== 'all') return;
        const convertedTenant = { ...t, amount: String(convertAmount(periodTotal, p.currency)) };
        list.push({ tenant: convertedTenant, property: p });
      });

      (p.calendarEvents || []).forEach(ev => {
        if (ev.type === 'income' && ev.status !== 'cancelled') {
          const rawAmt = parseNumericAmount(ev.amount);
          if (rawAmt <= 0) return;
          const evDate = parseFinancialDate(ev.date);
          if (timeFrame !== 'all' && limitDate) {
            if (!evDate || evDate < limitDate) return;
          }
          const syntheticIncomeTenant: Tenant = {
            id: `cal-income-${ev.id}`,
            propertyId: p.id,
            firstName: ev.title || 'Income',
            lastName: '',
            email: '',
            phone: '',
            address: p.address || '',
            notes: ev.notes || '',
            title: ev.title || 'Income',
            startDate: ev.date || '',
            endDate: ev.endDate || ev.date || '',
            bookingSource: 'Calendar Income',
            paymentFrequency: 'Once',
            recurringDate: ev.date || '',
            amount: String(convertAmount(rawAmt, p.currency)),
            paymentMethod: 'Bank',
            image: null,
            addToContacts: false,
          };
          list.push({ tenant: syntheticIncomeTenant, property: p });
        }
      });
    });

    let result = list;

    if (revFilterPropertyId !== 'all') {
      result = result.filter(item => item.property.id === revFilterPropertyId);
    }

    if (revSearchQuery.trim() !== '') {
      const q = revSearchQuery.toLowerCase();
      result = result.filter(item => {
        const fullName = `${item.tenant.firstName} ${item.tenant.lastName}`.toLowerCase();
        const pName = item.property.name.toLowerCase();
        const email = (item.tenant.email || '').toLowerCase();
        return fullName.includes(q) || pName.includes(q) || email.includes(q);
      });
    }

    return result;
  }, [properties, tenants, revFilterPropertyId, revSearchQuery, convertAmount, timeFrame, timeframeDateLimit]);

  const shareRevenueSummary = () => {
    const totalRev = filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0);
    const textStats = `Revenue Report Summary:
Total Monthly Rental Revenue: ${currencySymbol}${totalRev.toLocaleString()}
Active Tenants count: ${filteredRevenueItems.length}
Properties Monitored: ${properties.length}
Report Generated on: ${new Date().toLocaleDateString()}
Managed via KeyCollect`;

    navigator.clipboard.writeText(textStats)
      .then(() => triggerLocalToast("Revenue summary copied to clipboard!"))
      .catch(() => triggerLocalToast("Failed to copy summary."));
  };

  const downloadRevenueCSVReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Property,Tenant,Monthly Rent,Frequency,Start Date,End Date,Email\r\n";
    
    filteredRevenueItems.forEach(item => {
      const pName = item.property.name.replace(/"/g, '""');
      const tName = `${item.tenant.firstName} ${item.tenant.lastName}`.replace(/"/g, '""');
      const email = (item.tenant.email || '').replace(/"/g, '""');
      const amount = parseFloat(item.tenant.amount) || 0;
      const freq = item.tenant.paymentFrequency || 'Monthly';
      const start = item.tenant.startDate || '';
      const end = item.tenant.endDate || '';
      
      csvContent += `"${pName}","${tName}",${amount},"${freq}","${start}","${end}","${email}"\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `property_genius_revenue_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerLocalToast("Exporting Revenue CSV database...");
  };

  if (viewRevenueDetails) {
    return (
      <div className="h-full min-h-screen bg-[#0a110b] pb-24 text-[#dce5da] font-sans no-scrollbar overflow-y-auto">
        <header className="sticky top-0 bg-[#0a110b]/90 backdrop-blur-md h-16 flex items-center justify-between px-6 z-[200] border-b border-[#1a211b]">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setViewRevenueDetails(false)}
              className="text-[#2ece72] p-2 hover:bg-[#1a211b] rounded-full transition-colors active:scale-95 flex items-center justify-center cursor-pointer text-left"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight flex items-center gap-2 text-left">
                <CircleDollarSign className="text-[#2ece72] shrink-0" size={22} />
                {language === 'he' ? 'ניתוח הכנסות ורווחים מפורט' : language === 'ar' ? 'التحليل التفصيلي لصافي الإيرادات' : 'Net Revenue Detailed Analysis'}
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={shareRevenueSummary}
              className="px-3 py-1.5 bg-[#1a211b] hover:bg-[#253227] text-sm font-semibold rounded-lg text-[#2ece72] flex items-center gap-2 border border-[#2ece72]/20 active:scale-95 transition-all text-xs cursor-pointer"
            >
              <Share2 size={14} />
              <span className="hidden sm:inline">{language === 'he' ? 'שתף סיכום' : language === 'ar' ? 'مشاركة الملخص' : 'Share Summary'}</span>
            </button>
            <button 
              onClick={downloadRevenueCSVReport}
              className="px-3 py-1.5 bg-[#2ece72] hover:bg-[#25b561] text-sm font-black rounded-lg text-[#0a110b] flex items-center gap-2 active:scale-95 transition-all text-xs cursor-pointer"
            >
              <Download size={14} />
              <span className="hidden sm:inline">{language === 'he' ? 'ייצוא CSV' : language === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-8 text-left">
          {/* TOAST NOTIFICATION */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                key="stats-rev-toast"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-[#1a211b] border border-[#2ece72] text-[#2ece72] text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2"
              >
                <div className="w-2 h-2 bg-[#2ece72] rounded-full animate-ping"></div>
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* INTERACTIVE FILTERS & SEARCH MODULE */}
          <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-md space-y-4 text-left">
            <h4 className="text-xs font-black text-white uppercase tracking-[0.15em] mb-1">
              {language === 'he' ? 'מנוע סינון ואנליזה' : language === 'ar' ? 'أدوات التصفية والبحث والتحليل' : 'Revenue Filter, Search & Analyze Tools'}
            </h4>
            
            <div ref={revFiltersRef} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left relative z-[85]">
              {/* Search Bar */}
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#869486] w-4 h-4" />
                <input
                  type="text"
                  value={revSearchQuery}
                  onChange={(e) => setRevSearchQuery(e.target.value)}
                  placeholder={language === 'he' ? 'חפש לפי שם שוכר, נכס, אימייל...' : language === 'ar' ? 'ابحث حسب اسم المستأجر، العقار، البريد...' : 'Search by tenant name, property asset, email...'}
                  className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 placeholder-[#869486]/40 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#2ece72] transition-all"
                />
              </div>

              {/* Property Filter */}
              <div className="relative">
                <CustomDropdown
                  value={revFilterPropertyId}
                  onChange={setRevFilterPropertyId}
                  options={propertyOptions}
                  placeholder={language === 'he' ? 'כל הנכסים' : language === 'ar' ? 'جميع العقارات' : 'All Properties'}
                  inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
                  buttonClass="py-2.5 px-4 text-xs h-[38px] text-white"
                />
              </div>
            </div>
          </div>

          {/* DYNAMIC ANALYTICAL SEGMENTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'סה״כ הכנסות' : language === 'ar' ? 'إجمالي صافي الإيرادات الشهري' : 'Total Monthly Net Revenue'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-[#2ece72]">
                  {currencySymbol}{filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1.5">
                  {language === 'he' ? `מתוך ${properties.length} נכסים פעילים` : language === 'ar' ? `من ${properties.length} عقارات مراقبة` : `From ${properties.length} monitored properties`}
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'חוזי שכירות פעילים' : language === 'ar' ? 'عقود الإيجار النشطة' : 'Active Tenancy Contracts'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-white">
                  {filteredRevenueItems.length}
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1.5">
                  {language === 'he' 
                    ? `שכירות ממוצעת: ${currencySymbol}${Math.round(filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0) / (filteredRevenueItems.length || 1)).toLocaleString()}`
                    : language === 'ar'
                    ? `متوسط إيجار الوحدة: ${currencySymbol}${Math.round(filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0) / (filteredRevenueItems.length || 1)).toLocaleString()}`
                    : `Average Unit Rent: ${currencySymbol}${Math.round(filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0) / (filteredRevenueItems.length || 1)).toLocaleString()}`}
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'שכירות הגבוהה ביותר' : language === 'ar' ? 'أعلى إيجار شهري' : 'Highest Monthly Rent'}
              </span>
              <div className="mt-2.5">
                {(() => {
                  const sorted = [...filteredRevenueItems].sort((a, b) => (parseFloat(b.tenant.amount) || 0) - (parseFloat(a.tenant.amount) || 0));
                  const highest = sorted[0];
                  return (
                    <>
                      <h3 className="text-3xl font-black text-[#ffb961] truncate">
                        {highest ? `${currencySymbol}${parseFloat(highest.tenant.amount).toLocaleString()}` : `${currencySymbol}0`}
                      </h3>
                      <p className="text-[10px] text-[#869486] font-semibold mt-1.5 truncate">
                        {highest ? `${highest.tenant.firstName} ${highest.tenant.lastName} (${highest.property.name})` : (language === 'he' ? 'אין נתונים מאוכלסים' : language === 'ar' ? 'لا توجد إيجارات نشطة' : 'No active rents')}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'שיעור תפוסה נוכחי' : language === 'ar' ? 'معدل الإشغال الحالي' : 'Current Occupancy Rate'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-[#32c8a7]">
                  {computedStats.occupancyRate}%
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1.5">
                  {language === 'he' 
                    ? `${computedStats.occupiedUnits} מתוך ${computedStats.totalUnits} נכסים מושכרים` 
                    : language === 'ar'
                    ? `${computedStats.occupiedUnits} من أصل ${computedStats.totalUnits} عقارات مؤجرة بنجاح`
                    : `${computedStats.occupiedUnits} of ${computedStats.totalUnits} assets successfully rented`}
                </p>
              </div>
            </div>
          </div>

          {/* REVENUE VISUALIZATIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
            {/* Historic performance or Area Chart trend */}
            <div className="p-6 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-lg min-w-0 w-full overflow-hidden">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-5 flex items-center gap-2">
                <TrendingUp size={16} className="text-[#2ece72]" />
                {language === 'he' ? 'מגמת הכנסות חודשית (6 חודשים אחרונים)' : language === 'ar' ? 'أداء الإيرادات الشهري (آخر 6 أشهر)' : 'Monthly Revenue Performance (Last 6 Months)'}
              </h3>
              
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ReBarChart data={financialData.monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1d2620" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#5c6e5f" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="#5c6e5f" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `${currencySymbol}${value.toLocaleString()}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#121a14", borderColor: "#2ece72", borderRadius: "12px", color: "#fff" }}
                      formatter={(value: any) => [`${currencySymbol}${parseFloat(value).toLocaleString()}`, language === 'he' ? 'הכנסה' : language === 'ar' ? 'الإيراد' : 'Income']}
                      cursor={{ fill: "rgba(46, 206, 114, 0.05)" }}
                    />
                    <Bar dataKey="income" fill="#2ece72" radius={[4, 4, 0, 0]}>
                      {financialData.monthlyData.map((entry, index) => (
                        <Cell key={`stats-monthly-bar-cell-${entry.month || 'm'}-${index}`} fill={index === financialData.monthlyData.length - 1 ? "#2ece72" : "#1e723d"} />
                      ))}
                    </Bar>
                  </ReBarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Income Distribution by Property Asset */}
            <div className="p-6 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-lg">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-5 flex items-center gap-2 col-span-1">
                <Building2 size={16} className="text-[#32c8a7]" />
                {language === 'he' ? 'חלוקת הכנסות לפי נכסים' : language === 'ar' ? 'توزيع الإيرادات حسب العقار' : 'Revenue Distribution by Property Asset'}
              </h3>
              
              <div className="space-y-4 max-h-64 overflow-y-auto no-scrollbar scroll-smooth pr-1">
                {(() => {
                  const totalSum = filteredRevenueItems.reduce((acc, item) => acc + (parseFloat(item.tenant.amount) || 0), 0) || 1;
                  const propertyContributions: { [key: string]: { property: Property, total: number } } = {};
                  properties.forEach(p => {
                    propertyContributions[p.id] = { property: p, total: 0 };
                  });
                  filteredRevenueItems.forEach(item => {
                    if (propertyContributions[item.property.id]) {
                      propertyContributions[item.property.id].total += parseFloat(item.tenant.amount) || 0;
                    }
                  });

                  const sortedContributions = Object.values(propertyContributions)
                    .sort((a, b) => b.total - a.total);

                  return sortedContributions.map((item, idx) => {
                    const percentage = Math.round((item.total / totalSum) * 100);
                    const colors = ['#2ece72', '#32c8a7', '#ffb961', '#3498db', '#9b59b6'];
                    const color = colors[idx % colors.length];
                    return (
                      <div key={`contrib-prop-${item.property.id || 'p'}-${idx}`} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-bold text-white">
                          <span className="truncate max-w-[200px] md:max-w-xs">{item.property.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[#869486] text-[10px]">{percentage}% {language === 'he' ? 'מהסך הכל' : language === 'ar' ? 'من الإجمالي' : 'of total'}</span>
                            <span className="text-[#2ece72]">{currencySymbol}{item.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                        </div>
                        <div className="h-2.5 bg-[#1a211b] rounded-full overflow-hidden border border-[#3d4a3e]/10">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            style={{ backgroundColor: color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* DETAILED REVENUE GRID */}
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl overflow-hidden shadow-xl text-left">
            <div className="p-5 border-b border-[#2ece72]/30 flex flex-wrap gap-4 justify-between items-center bg-[#151e17]/50 text-left">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">{language === 'he' ? 'ספריית הכנסות וחוזהים' : language === 'ar' ? 'دليل إيرادات الإيجار' : 'Rental Revenue Directory'}</h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1">
                  {language === 'he' 
                    ? `מציג ${filteredRevenueItems.length} חוזי שכירות פעילים. לחץ לניווט ועריכה.` 
                    : language === 'ar'
                    ? `عرض ${filteredRevenueItems.length} عقود إيجار نشطة. اضغط للتنقل والإدارة.`
                    : `Showing ${filteredRevenueItems.length} active rental contracts. Click to navigate and manage.`}
                </p>
              </div>
              <div className="text-xs font-bold text-[#869486]">
                {language === 'he' ? 'סך הכל מסונן:' : language === 'ar' ? 'الإجمالي المصفى:' : 'Filtered Total: '} <span className="text-[#2ece72] font-black">{currencySymbol}{filteredRevenueItems.reduce((acc, i) => acc + (parseFloat(i.tenant.amount) || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto text-left">
              <table className="w-full text-xs border-collapse table-fixed text-left">
                <thead>
                  <tr className="border-b border-[#1a211b] text-[10px] uppercase tracking-[0.1em] text-[#869486] font-black bg-[#151e17]/30 text-left">
                    <th className="py-3.5 px-5 w-[20%] text-left">{language === 'he' ? 'שם שוכר / חוזה' : language === 'ar' ? 'المستأجر / العقد' : 'Tenant / Lease'}</th>
                    <th className="py-3.5 px-4 w-[25%] text-left">{language === 'he' ? 'נכס משוייך' : language === 'ar' ? 'العقار المرتبط' : 'Property Asset'}</th>
                    <th className="py-3.5 px-4 w-[20%] text-left">{language === 'he' ? 'תקופת שכירות' : language === 'ar' ? 'مدة الإيجار' : 'Tenancy Duration'}</th>
                    <th className="py-3.5 px-4 w-[15%] text-left">{language === 'he' ? 'תדירות תשלום' : language === 'ar' ? 'تكرار الدفع' : 'Payment Frequency'}</th>
                    <th className="py-3.5 px-4 w-[10%] text-left">{language === 'he' ? 'סטטוס' : language === 'ar' ? 'الحالة' : 'Status'}</th>
                    <th className="py-3.5 px-5 w-[10%] text-right">{language === 'he' ? 'דמי שכירות' : language === 'ar' ? 'الإيجار الشهري' : 'Monthly Rent'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a211b]/40 text-left">
                  {filteredRevenueItems.map((item, idx) => (
                    <tr 
                      key={`dt-rev-${item.tenant.id}-${idx}`} 
                      onClick={() => handleItemClick(item.property, 'tenants')}
                      className="hover:bg-[#1a211b]/60 transition-colors duration-150 cursor-pointer text-gray-200 group font-medium text-left"
                    >
                      <td className="py-4 px-5 truncate text-white font-bold group-hover:text-[#2ece72] transition-colors text-left">
                        {item.tenant.firstName} {item.tenant.lastName}
                      </td>
                      <td className="py-4 px-4 truncate text-left">
                        <span className="flex items-center gap-2 truncate justify-start">
                          <Building2 size={13} className="text-[#32c8a7]" />
                          <span className="truncate">{item.property.name}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[#869486] whitespace-nowrap text-left">
                        {item.tenant.startDate ? new Date(item.tenant.startDate).toLocaleDateString() : 'N/A'} - {item.tenant.endDate ? new Date(item.tenant.endDate).toLocaleDateString() : (language === 'he' ? 'שוטף' : language === 'ar' ? 'سارٍ' : 'Ongoing')}
                      </td>
                      <td className="py-4 px-4 text-left">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-[#1a211b] border border-[#2b3a2e] text-[#869486]">
                          {item.tenant.paymentFrequency || 'Monthly'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-left">
                        <div className="flex items-center gap-1.5 justify-start">
                          <span className="w-2 h-2 rounded-full bg-[#2ece72] animate-pulse"></span>
                          <span className="text-[10px] font-bold text-[#2ece72] uppercase tracking-wider">{language === 'he' ? 'פעיל' : language === 'ar' ? 'نشط' : 'Active'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right font-black text-[#2ece72]">
                        {currencySymbol}{(parseFloat(item.tenant.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  {filteredRevenueItems.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-xs text-[#869486]">
                        {language === 'he' ? 'אין הכנסות תואמות לקריטריונים הנוכחיים.' : language === 'ar' ? 'لا توجد عقود إيجار مطابقة لمعايير التصفية.' : 'No matching rental contracts match the filter criteria.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stack layout for responsive screens */}
            <div className="block md:hidden divide-y divide-[#1a211b] text-left">
              {filteredRevenueItems.map((item, idx) => (
                <div
                  key={`mob-rev-${item.tenant.id}-${idx}`}
                  onClick={() => handleItemClick(item.property, 'tenants')}
                  className="p-4 space-y-3 hover:bg-[#1a211b]/50 transition-all cursor-pointer font-medium text-left"
                >
                  <div className="flex justify-between items-start text-left">
                    <div>
                      <h4 className="text-white font-bold text-sm tracking-tight text-left">{item.tenant.firstName} {item.tenant.lastName}</h4>
                      <div className="text-[10px] text-[#869486] flex items-center gap-1 mt-1 font-semibold text-left">
                        <Building2 size={11} className="text-[#32c8a7]" />
                        <span className="truncate">{item.property.name}</span>
                      </div>
                    </div>
                    <span className="text-sm font-black text-[#2ece72]">
                      {currencySymbol}{(parseFloat(item.tenant.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-left">
                    <div className="font-mono text-[#869486] text-left">
                      {item.tenant.startDate ? new Date(item.tenant.startDate).toLocaleDateString() : 'N/A'} - {item.tenant.endDate ? new Date(item.tenant.endDate).toLocaleDateString() : (language === 'he' ? 'שוטף' : language === 'ar' ? 'سارٍ' : 'Ongoing')}
                    </div>
                    <div className="flex items-center gap-1.5 justify-end">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2ece72] animate-pulse"></span>
                      <span className="text-[9px] font-black uppercase text-[#2ece72] tracking-wider">{language === 'he' ? 'פעיל' : language === 'ar' ? 'نشط' : 'Active'}</span>
                    </div>
                  </div>
                </div>
              ))}
              {filteredRevenueItems.length === 0 && (
                <div className="p-12 text-center text-xs text-[#869486]">
                  {language === 'he' ? 'אין הכנסות תואמות לקריטריונים הנוכחיים.' : language === 'ar' ? 'لا توجد عقود إيجار مطابقة لمعايير التصفية.' : 'No matching rental contracts match the filter criteria.'}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (viewExpensesDetails) {
    return (
      <div className="h-full min-h-screen bg-[#0a110b] pb-24 text-[#dce5da] font-sans no-scrollbar overflow-y-auto">
        <header className="sticky top-0 bg-[#0a110b]/90 backdrop-blur-md h-16 flex items-center justify-between px-3 sm:px-6 z-[200] border-b border-[#1a211b]">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button 
              onClick={() => setViewExpensesDetails(false)}
              className="text-[#ffb961] p-1.5 sm:p-2 hover:bg-[#1a211b] rounded-full transition-colors active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base md:text-xl font-black text-white tracking-tight flex items-center gap-1.5 sm:gap-2 truncate">
                <Receipt className="text-[#ffb961] shrink-0 w-4.5 h-4.5 sm:w-5.5 sm:h-5.5" />
                <span className="truncate">
                  {language === 'he' ? (
                    <>
                      <span className="inline md:hidden">ניתוח הוצאות</span>
                      <span className="hidden md:inline">ניתוח הוצאות וסטיות מפורט</span>
                    </>
                  ) : language === 'ar' ? (
                    <>
                      <span className="inline md:hidden">تحليل المصاريف</span>
                      <span className="hidden md:inline">التحليل التفصيلي والانحراف للمصاريف</span>
                    </>
                  ) : (
                    <>
                      <span className="inline md:hidden">Expense Analytics</span>
                      <span className="hidden md:inline">Expenses Detailed Analysis & Deviation</span>
                    </>
                  )}
                </span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button 
              onClick={shareReportSummary}
              className="px-2 py-1.5 sm:px-3 bg-[#1a211b] hover:bg-[#253227] text-[11px] sm:text-xs font-semibold rounded-lg text-[#ffb961] flex items-center gap-1.5 border border-[#ffb961]/20 active:scale-95 transition-all text-xs cursor-pointer"
            >
              <Share2 size={13} />
              <span className="hidden sm:inline">{language === 'he' ? 'שתף סיכום' : language === 'ar' ? 'مشاركة الملخص' : 'Share Summary'}</span>
            </button>
            <button 
              onClick={downloadCSVReport}
              className="px-2 py-1.5 sm:px-3 bg-[#ffb961] hover:bg-[#e69b3e] text-[11px] sm:text-xs font-black rounded-lg text-[#0a110b] flex items-center gap-1.5 active:scale-95 transition-all text-xs cursor-pointer"
            >
              <Download size={13} />
              <span className="hidden sm:inline">{language === 'he' ? 'ייצוא CSV' : language === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-8 text-left">
          {/* TOAST NOTIFICATION */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                key="stats-exp-toast"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-[#1a211b] border border-[#ffb961] text-[#ffb961] text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2"
              >
                <div className="w-2 h-2 bg-[#ffb961] rounded-full animate-ping"></div>
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* INTERACTIVE FILTERS & SORTING PANEL */}
          <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-md space-y-4">
            <h4 className="text-xs font-black text-white uppercase tracking-[0.15em] mb-1">
              {language === 'he' ? 'סינון לפי נכס' : language === 'ar' ? 'تصفية حسب العقار' : 'Filter by Property Asset'}
            </h4>
            
            <div ref={filtersRef} className="max-w-xs text-left relative z-[85]">
              {/* Property Filter Only */}
              <div className="relative">
                <CustomDropdown
                  value={filterPropertyId}
                  onChange={setFilterPropertyId}
                  options={propertyOptions}
                  placeholder={language === 'he' ? 'כל הנכסים' : language === 'ar' ? 'جميع العقارات' : 'All Properties'}
                  inputBg="bg-[#1a211b] border-[#2ece72]/30"
                  buttonClass="py-2.5 px-4 text-xs h-[38px] text-white"
                />
              </div>
            </div>
          </div>

          {/* DYNAMIC ANALYTICAL SEGMENTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'סך הוצאות שנותחו' : language === 'ar' ? 'إجمالي المصاريف التي تم تحليلها' : 'Total Expenses Analyzed'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-[#ffb961]">
                  {currencySymbol}{deviationByProperty.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1.5">
                  {(() => {
                    const uniqueFilteredPropertyCount = new Set(propertyFilteredBills.map(i => i.property.id)).size;
                    return uniqueFilteredPropertyCount === 1
                      ? (language === 'he' ? 'עבור נכס פעיל אחד' : language === 'ar' ? 'لعقار نشط واحد' : 'For 1 active property asset')
                      : (language === 'he' ? `על פני ${uniqueFilteredPropertyCount} נכסים פעילים` : language === 'ar' ? `عبر ${uniqueFilteredPropertyCount} عقارات نشطة` : `Across ${uniqueFilteredPropertyCount} active property assets`);
                  })()}
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'חשבונות פתוחים לתשלום (יחס חוב)' : language === 'ar' ? 'الفواتير المستحقة (نسبة الدين)' : 'Outstanding Bills (Debt Ratio)'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-[#d86b77]">
                  {currencySymbol}{propertyFilteredBills.filter(i => i.bill.status === 'Pending').reduce((acc, i) => acc + i.bill.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
                {(() => {
                  const pendingSum = propertyFilteredBills.filter(i => i.bill.status === 'Pending').reduce((acc, i) => acc + i.bill.amount, 0);
                  const grandT = deviationByProperty.grandTotal;
                  const ratio = grandT > 0 ? Math.round((pendingSum / grandT) * 100) : 0;
                  const pendingCount = propertyFilteredBills.filter(i => i.bill.status === 'Pending').length;
                  return (
                    <p className={`text-[10px] font-bold mt-1.5 ${ratio > 30 ? 'text-[#ff9f43]' : 'text-[#869486]'}`}>
                      {language === 'he'
                        ? `${ratio}% מסך ההוצאות טרם שולם (${pendingCount} חשבונות פתוחים)`
                        : language === 'ar'
                        ? `${ratio}% من المصاريف ما زالت معلقة (${pendingCount} فواتير مستحقة)`
                        : `${ratio}% of incurrence remains pending (${pendingCount} bills outstanding)`}
                    </p>
                  );
                })()}
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'ממוצע לעסקה' : language === 'ar' ? 'متوسط المعاملة' : 'Avg Transaction Size'}
              </span>
              <div className="mt-2.5">
                <h3 className="text-3xl font-black text-[#32c8a7]">
                  {currencySymbol}{(propertyFilteredBills.length > 0 ? Math.round(deviationByProperty.grandTotal / propertyFilteredBills.length) : 0).toLocaleString()}
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1.5">
                  {language === 'he'
                    ? `מבוסס על ${propertyFilteredBills.length} עסקאות הוצאה רשומות`
                    : language === 'ar'
                    ? `بناءً على ${propertyFilteredBills.length} معاملات مصاريف مسجلة`
                    : `Based on ${propertyFilteredBills.length} recorded expense transactions`}
                </p>
              </div>
            </div>

            <div className="p-5 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl flex flex-col justify-between shadow-lg">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                {language === 'he' ? 'הוצאה בודדת מרבית' : language === 'ar' ? 'أعلى مصروف فردي' : 'Max Single Expense'}
              </span>
              <div className="mt-2.5">
                {(() => {
                  const maxItem = propertyFilteredBills.length > 0 ? [...propertyFilteredBills].sort((a,b) => b.bill.amount - a.bill.amount)[0] : null;
                  return (
                    <>
                      <h3 className="text-3xl font-black text-white truncate">
                        {maxItem ? `${currencySymbol}${maxItem.bill.amount.toLocaleString()}` : `${currencySymbol}0`}
                      </h3>
                      <p className="text-[10px] text-[#869486] font-semibold mt-1.5 truncate">
                        {maxItem ? `${maxItem.bill.name} (${maxItem.property.name})` : (language === 'he' ? 'אין נתונים רשומים' : language === 'ar' ? 'لا توجد بيانات مسجلة' : 'No data recorded')}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* DEVIATION VISUALIZATIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deviation by Specific Property Asset */}
            <div className="p-6 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-lg">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-5 flex items-center gap-2">
                <Building2 size={16} className="text-[#32c8a7]" />
                {language === 'he' ? 'התפלגות וסטיות הוצאות לפי נכס' : language === 'ar' ? 'انحراف المصاريف حسب العقار' : 'Expense Deviation by Property Asset'}
              </h3>
              
              <div className="space-y-4">
                {deviationByProperty.list.map((item, idx) => {
                  const colors = ['#32c8a7', '#ffb961', '#2ece72', '#3498db', '#9b59b6'];
                  const color = colors[idx % colors.length];
                  return (
                    <div key={`dev-prop-${item.property.id || 'p'}-${idx}`} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold text-white">
                        <span className="truncate max-w-[200px] md:max-w-xs">{item.property.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#869486] text-[10px]">{item.percentage}% {language === 'he' ? 'מסך הכל' : language === 'ar' ? 'من الإجمالي' : 'of total'}</span>
                          <span className="text-[#ffb961]">{currencySymbol}{item.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                      <div className="h-2.5 bg-[#1a211b] rounded-full overflow-hidden border border-[#3d4a3e]/10">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.05 }}
                          className="h-full rounded-full" 
                          style={{ backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
                {deviationByProperty.list.length === 0 && (
                  <div className="py-12 text-center text-xs text-[#869486] border border-dashed border-[#1a211b] rounded-xl">
                    {language === 'he' ? 'לא נמצאו נכסים עם הוצאות רשומות.' : language === 'ar' ? 'لم يتم العثور على عقارات بها مصاريف مسجلة.' : 'No property assets found with recorded expenses.'}
                  </div>
                )}
              </div>
            </div>

            {/* Deviation by Service Type/Category */}
            <div className="p-6 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl shadow-lg">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-5 flex items-center gap-2">
                <Receipt size={16} className="text-[#ffb961]" />
                {language === 'he' ? 'התפלגות וסטיות הוצאות לפי ספק / קטגוריה' : language === 'ar' ? 'انحراف المصاريف حسب فئة المورد' : 'Expense Deviation by Supplier Group / Category'}
              </h3>

              <div className="space-y-4">
                {deviationByCategory.map((item, idx) => (
                  <div key={`dev-cat-${item.categoryCode || 'cat'}-${idx}`} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-bold text-white">
                      <div className="flex items-center gap-2">
                        <span className="text-[#ffb961] shrink-0">{item.icon}</span>
                        <span className="truncate max-w-[150px]">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#869486] text-[10px]">{item.percentage}% {language === 'he' ? 'נתח' : language === 'ar' ? 'حصة' : 'share'}</span>
                        <span className="text-white">{currencySymbol}{item.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                    <div className="h-2.5 bg-[#1a211b] rounded-full overflow-hidden border border-[#3d4a3e]/10">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.05 }}
                        className="h-full rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
                {deviationByCategory.length === 0 && (
                  <div className="py-12 text-center text-xs text-[#869486] border border-dashed border-[#1a211b] rounded-xl">
                    {language === 'he' ? 'לא נמצאו הוצאות התואמות לקטגוריות ספקים.' : language === 'ar' ? 'لا توجد مصاريف مطابقة لفئات الموردين.' : 'No expenses matched standard supplier categories.'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* DETAILED EXPENSES TABULAR DATA GRID */}
          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-[#2ece72]/30 flex flex-wrap gap-4 justify-between items-center bg-[#151e17]/50 text-left">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {language === 'he' ? 'ספריית הוצאות מפורטת' : language === 'ar' ? 'دليل المصاريف التفصيلي' : 'Detailed Expenses Directory'}
                </h3>
                <p className="text-[10px] text-[#869486] font-semibold mt-1">
                  {language === 'he' 
                    ? `מציג ${filteredAndSortedBills.length} קבלות תואמות. לחץ על פריט לעריכה וניווט.` 
                    : language === 'ar'
                    ? `عرض ${filteredAndSortedBills.length} فواتير مطابقة. اضغط على أي عنصر للتعديل والاطلاع.`
                    : `Showing ${filteredAndSortedBills.length} matched receipts. Click any item to navigate and edit.`}
                </p>
              </div>
              <div className="text-xs font-bold text-[#869486]">
                {language === 'he' ? 'סה״כ מסונן:' : language === 'ar' ? 'المجموع المصفى:' : 'Filtered Total:'} <span className="text-[#ffb961] font-black">{currencySymbol}{filteredAndSortedBills.reduce((acc, i) => acc + i.bill.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto text-left">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#1a211b] text-[10px] font-black tracking-widest text-[#869486] uppercase select-none">
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'ספק / הוצאה' : language === 'ar' ? 'المورد / المصروف' : 'Supplier/Expense'}</th>
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'נכס' : language === 'ar' ? 'العقار' : 'Property'}</th>
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'קטגוריה' : language === 'ar' ? 'الفئة' : 'Category'}</th>
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'תאריך' : language === 'ar' ? 'التاريخ' : 'Date'}</th>
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'הערות' : language === 'ar' ? 'ملاحظات' : 'Notes'}</th>
                    <th className="py-4 px-6 text-left">{language === 'he' ? 'סטטוס' : language === 'ar' ? 'الحالة' : 'Status'}</th>
                    <th className="py-4 px-6 text-right">{language === 'he' ? 'סכום' : language === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a211b]/40">
                  {filteredAndSortedBills.map((item, idx) => {
                    const resolvedCat = resolveBillCategory(item.bill.name, item.bill.category);
                    const prepCat = getPredefinedCategories(language).find(c => c.code.toLowerCase() === resolvedCat.toLowerCase());
                    const categoryIcon = prepCat ? prepCat.icon : <Briefcase size={14} />;
                    const categoryLabel = prepCat ? prepCat.label : resolvedCat;
                    const isPaid = item.bill.status === 'Paid';
                    return (
                      <tr 
                        key={`dt-bill-${item.bill.id}-${idx}`} 
                        onClick={() => {
                          onSelectProperty(item.property);
                          onEditBill(item.rawBill);
                        }}
                        className="hover:bg-[#1a211b]/30 cursor-pointer active:bg-[#1a211b]/60 transition-colors group"
                      >
                        <td className="py-4 px-6 font-bold text-white group-hover:text-[#ffb961] transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="text-[#ffb961]">{categoryIcon}</span>
                            <span>{item.bill.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-[#869486] font-semibold max-w-[150px] truncate">{item.property.name}</td>
                        <td className="py-4 px-6 text-xs font-semibold text-[#869486]">
                          <span className="px-2 py-0.5 bg-[#1a211b] rounded border border-[#3d4a3e]/20 text-[10px] uppercase font-black tracking-wider text-[#869486]">
                            {categoryLabel}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-[#869486] font-medium">{new Date(item.bill.date).toLocaleDateString()}</td>
                        <td className="py-4 px-6 text-xs text-[#869486]/70 italic max-w-[180px] truncate">{item.bill.notes || '—'}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            isPaid 
                              ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20' 
                              : 'bg-[#ffb961]/10 text-[#ffb961] border border-[#ffb961]/20'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-[#2ecc71]' : 'bg-[#ffb961]'}`} />
                            {language === 'he' ? (isPaid ? 'שולם' : 'בהמתנה') : language === 'ar' ? (isPaid ? 'مدفوع' : 'قيد الانتظار') : item.bill.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right font-bold text-[#ffb961]">
                          {currencySymbol}{item.bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAndSortedBills.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-xs text-[#869486]">
                        {language === 'he' ? 'אין הוצאות תואמות לקריטריונים הנוכחיים.' : language === 'ar' ? 'لا توجد مصاريف مطابقة للمعايير الحالية.' : 'No matching expenses match current analytical criteria.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stack List Layout */}
            <div className="block md:hidden divide-y divide-[#1a211b] text-left">
              {filteredAndSortedBills.map((item, idx) => {
                const resolvedCat = resolveBillCategory(item.bill.name, item.bill.category);
                const prepCat = getPredefinedCategories(language).find(c => c.code.toLowerCase() === resolvedCat.toLowerCase());
                const categoryIcon = prepCat ? prepCat.icon : <Briefcase size={14} />;
                const isPaid = item.bill.status === 'Paid';
                return (
                  <div
                    key={`mob-bill-${item.bill.id}-${idx}`}
                    onClick={() => {
                      onSelectProperty(item.property);
                      onEditBill(item.rawBill);
                    }}
                    className="p-4 bg-[#121a14]/65 active:bg-[#1a211b]/80 space-y-3 cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="text-[#ffb961] shrink-0">{categoryIcon}</span>
                        <div>
                          <h4 className="text-sm font-bold text-white leading-tight">{item.bill.name}</h4>
                          <span className="text-[10px] text-[#869486] font-medium block mt-0.5">{item.property.name}</span>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-[#ffb961]">
                        {currencySymbol}{item.bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-[#869486] font-medium pt-1">
                      <span>{new Date(item.bill.date).toLocaleDateString()}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider ${
                        isPaid 
                          ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20' 
                          : 'bg-[#ffb961]/10 text-[#ffb961] border border-[#ffb961]/20'
                      }`}>
                        {language === 'he' ? (isPaid ? 'שולם' : 'בהמתנה') : language === 'ar' ? (isPaid ? 'مدفوع' : 'قيد الانتظار') : item.bill.status}
                      </span>
                    </div>
                  </div>
                );
              })}
              {filteredAndSortedBills.length === 0 && (
                <div className="p-12 text-center text-xs text-[#869486]">
                  {language === 'he' ? 'אין הוצאות תואמות לקריטריונים הנוכחיים.' : language === 'ar' ? 'لا توجد مصاريف مطابقة للمعايير الحالية.' : 'No matching expenses match current analytical criteria.'}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const renderSegmentCard = (
    title: string,
    icon: React.ReactNode,
    items: Array<{
      key: string;
      label: string;
      count: number;
      revenue: number;
      countPercentage: number;
      revenuePercentage: number;
    }>,
    segmentType: string,
    totalRev: number,
    totalL: number
  ) => {
    return (
      <div className={`p-5 ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#2ecc71]' : 'bg-[#161d17] hover:bg-[#1b241c] border-[#2ece72]/30'} border rounded-xl space-y-4 transition-all duration-200 text-left`}>
        <div className={`flex items-center gap-2 border-b ${isLight ? 'border-gray-200' : 'border-[#242f26]/20'} pb-2.5`}>
          {icon}
          <h4 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>{title}</h4>
        </div>

        <div className="space-y-4">
          {items.map((item, itemIdx) => {
            const isHovered = hoveredSegmentItem?.segment === segmentType && hoveredSegmentItem?.key === item.key;
            const percentageToUse = readySegmentMetric === 'revenue' ? item.revenuePercentage : item.countPercentage;
            
            return (
              <div
                key={`item-seg-${item.key}-${itemIdx}`}
                onMouseEnter={() => setHoveredSegmentItem({ segment: segmentType, key: item.key })}
                onMouseLeave={() => setHoveredSegmentItem(null)}
                className={`relative group cursor-pointer space-y-1.5 p-2 rounded-lg ${isLight ? 'bg-[#f4f7f4] hover:bg-[#e8f0e9]' : 'bg-[#0e1410]/40 hover:bg-[#0e1410]/95'} transition-all text-left`}
              >
                <div className="flex justify-between items-center text-xs font-bold text-left">
                  <span className={`${isLight ? 'text-slate-800' : 'text-[#dce5da]'} truncate max-w-[130px]`}>{item.label}</span>
                  <span className={`font-mono ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} shrink-0`}>
                    {readySegmentMetric === 'revenue' 
                      ? `${currencySymbol}${Math.round(item.revenue).toLocaleString()}` 
                      : `${item.count} ${language === 'he' ? 'חוזים' : 'leases'}`
                    }
                    <span className={`${isLight ? 'text-slate-500' : 'text-[#5c6e5f]/80'} text-[10px] ml-1`}>({percentageToUse}%)</span>
                  </span>
                </div>

                {/* Progress bar */}
                <div className={`h-2 ${isLight ? 'bg-[#e2e8e2]' : 'bg-[#1a241c]'} rounded-full overflow-hidden`}>
                  <div
                    className="h-full bg-gradient-to-r from-[#2ece72]/80 to-[#2ece72] transition-all duration-500 rounded-full"
                    style={{ width: `${percentageToUse}%` }}
                  />
                </div>

                {/* Interactive Tooltip Card - Shown on Hover */}
                {isHovered && (
                  <div className={`absolute z-30 left-1/2 -translate-x-1/2 -top-24 w-60 ${
                    isLight ? 'bg-white border-[#d1dbd2] shadow-xl text-slate-900' : 'bg-[#070c08] border-[#2ece72]/40 text-white shadow-2xl'
                  } border rounded-xl p-3 space-y-1.5 pointer-events-none text-left`}>
                    <p className={`text-[10px] font-black uppercase ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>
                      {item.label}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className={`block font-bold uppercase ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{language === 'he' ? 'סנכרון חוזים' : language === 'ar' ? 'العقود' : 'LEASES'}</span>
                        <span className={`font-extrabold ${isLight ? 'text-slate-900' : 'text-[#dce5da]'}`}>{item.count}</span>
                        <span className={`text-[9px] block mt-0.5 ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'}`}>({item.countPercentage}% total)</span>
                      </div>
                      <div>
                        <span className={`block font-bold uppercase ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{language === 'he' ? 'ערך רנטה' : language === 'ar' ? 'الإيراد' : 'REVENUE'}</span>
                        <span className={`font-extrabold ${isLight ? 'text-slate-900' : 'text-[#dce5da]'}`}>{currencySymbol}{Math.round(item.revenue).toLocaleString()}</span>
                        <span className={`text-[9px] block mt-0.5 ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'}`}>({item.revenuePercentage}% total)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderReadySegmentStats = () => {
    const { sources, frequencies, methods, totalRevenue, totalLeases } = segmentStatsData;

    return (
      <div className={`space-y-6 mt-8 p-6 ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl select-none relative text-left`} id="ready-segment-stats-panel">
        {/* SECTION HEADER & CONTROL BAR */}
        <div className={`flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b ${isLight ? 'border-gray-200' : 'border-[#2ece72]/30'} pb-6 text-left`}>
          <div className="text-left">
            <h3 className={`text-base font-extrabold ${isLight ? 'text-slate-900' : 'text-white'} flex items-center gap-2 text-left`}>
              <BarChart3 className="text-[#2ece72] shrink-0" size={20} />
              <span>{language === 'he' ? 'ניתוח פלחי שוק ונכסים מוכנים' : language === 'ar' ? 'تحليل قطاعات العقارات الجاهزة' : 'Ready Phase Segment Insights'}</span>
            </h3>
            <p className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'} mt-1 text-left`}>
              {language === 'he' 
                ? 'מדדי ערוצי הזמנות, תדירות תשלומים ואמצעי רנטה של נכסים מוכנים.' 
                : language === 'ar'
                ? 'مؤشرات قنوات الحجز ودورات الدفع وطرق التحصيل للعقارات الجاهزة.'
                : 'Booking source, frequency, and payment distribution for active ready leases.'}
            </p>
          </div>

          {/* CONTROL BAR (Filters & Sorts) */}
          <div ref={statsFiltersRef} className="flex flex-wrap items-center gap-3 relative z-[90]">
            {/* Property Filter */}
            <div className="flex flex-col gap-1 relative z-30">
              <span className={`text-[8px] font-extrabold ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'} uppercase tracking-wider`}>
                {language === 'he' ? 'נכס בשלב מוכן' : language === 'ar' ? 'العقار الجاهز' : 'READY PROPERTY'}
              </span>
              <CustomDropdown
                value={readySegmentPropertyId}
                onChange={setReadySegmentPropertyId}
                options={readyPropertyOptions}
                placeholder={language === 'he' ? 'כל הנכסים המוכנים' : language === 'ar' ? 'جميع العقارات الجاهزة' : 'All Ready Properties'}
                inputBg={isLight ? "bg-[#f4f7f4] border-[#d1dbd2]" : "bg-[#161d17] border-[#2ece72]/30"}
                buttonClass={`py-1.5 px-3 text-xs h-[34px] ${isLight ? 'text-slate-900' : 'text-white'} min-w-[135px]`}
              />
            </div>

            {/* Metric Selector Toggle */}
            <div className="flex flex-col gap-1">
              <span className={`text-[8px] font-extrabold ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'} uppercase tracking-wider`}>
                {language === 'he' ? 'ערך תצוגה' : language === 'ar' ? 'المقياس المعروض' : 'SHOW METRIC'}
              </span>
              <div className={`flex ${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#161d17] border-[#2ece72]/30'} border rounded-xl p-0.5 h-[34px] items-center`}>
                <button
                  type="button"
                  onClick={() => setReadySegmentMetric('revenue')}
                  className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${readySegmentMetric === 'revenue' ? 'bg-[#2ece72] text-[#005027]' : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-gray-400 hover:text-white')}`}
                >
                  {language === 'he' ? 'פיננסי' : language === 'ar' ? 'القيمة المالية' : 'Rent Value'}
                </button>
                <button
                  type="button"
                  onClick={() => setReadySegmentMetric('leases')}
                  className={`px-2.5 py-1 text-[10px] font-black rounded-lg transition-all ${readySegmentMetric === 'leases' ? 'bg-[#2ece72] text-[#005027]' : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-gray-400 hover:text-white')}`}
                >
                  {language === 'he' ? 'חוזים' : language === 'ar' ? 'العقود' : 'Leases'}
                </button>
              </div>
            </div>

            {/* Sorting */}
            <div className="flex flex-col gap-1 relative z-30">
              <span className={`text-[8px] font-extrabold ${isLight ? 'text-slate-500' : 'text-[#5c6e5f]'} uppercase tracking-wider`}>
                {language === 'he' ? 'מיון' : language === 'ar' ? 'الترتيب' : 'SORT ORDER'}
              </span>
              <CustomDropdown
                value={readySegmentSort}
                onChange={(val) => setReadySegmentSort(val as any)}
                options={readySegmentSortOptions}
                placeholder={language === 'he' ? 'מיון' : language === 'ar' ? 'الترتيب' : 'Sort Order'}
                inputBg={isLight ? "bg-[#f4f7f4] border-[#d1dbd2]" : "bg-[#161d17] border-[#2ece72]/30"}
                buttonClass={`py-1.5 px-3 text-xs h-[34px] ${isLight ? 'text-slate-900' : 'text-white'} min-w-[120px]`}
              />
            </div>
          </div>
        </div>

        {/* STATS CONTENT GRIDS */}
        {readyProperties.length === 0 ? (
          <div className="p-10 bg-[#161d17]/50 border border-dashed border-[#242f26] rounded-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-[#2ece72]/10 rounded-full flex items-center justify-center text-[#2ece72] mx-auto border border-[#2ece72]/20">
              <CheckCircle2 size={24} />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h4 className="text-sm font-bold text-[#dce5da]">
                {language === 'he' ? 'אין נכסים בשלב המוכנות' : language === 'ar' ? 'لا توجد عقارات في مرحلة الجاهزية' : 'No Ready Properties Found'}
              </h4>
              <p className="text-xs text-[#5c6e5f] leading-relaxed">
                {language === 'he' 
                  ? 'סמן נכסים כ"מוכנים" בשלבי ההתקדמות והוסף להם מגורים/שוכרים כדי להפעיל את תובנות המגזר.' 
                  : language === 'ar'
                  ? 'قم بتعيين العقارات إلى مرحلة "جاهز" وأضف مستأجرين لعرض مؤشرات التوزيع والتحليلات.'
                  : 'Transition properties to the "Ready" stage and schedule tenant terms to view live distribution charts and analytics.'}
              </p>
            </div>
          </div>
        ) : totalLeases === 0 ? (
          <div className="p-10 bg-[#161d17]/50 border border-dashed border-[#242f26] rounded-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-[#ffb961]/10 rounded-full flex items-center justify-center text-[#ffb961] mx-auto border border-[#ffb961]/20">
              <Info size={24} />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h4 className="text-sm font-bold text-[#dce5da]">
                {language === 'he' ? 'אין חוזים עבור הנכסים המסוננים' : language === 'ar' ? 'لا توجد عقود للعقارات المصفاة' : 'No Tenants/Leases on Ready Properties'}
              </h4>
              <p className="text-xs text-[#5c6e5f] leading-relaxed">
                {language === 'he' 
                  ? 'נכסים אלה נמצאים בשלב מוכן, אך טרם הוקצו להם שוכרים. הוסף שוכר כדי לראות את אמצעי התשלום וערוצי ההזמנה שלו.' 
                  : language === 'ar'
                  ? 'هذه العقارات في مرحلة الجاهزية ولكن لم يُسجل لها مستأجرون بعد. أضف مستأجراً لبدء تحليل القنوات وطرق الدفع.'
                  : 'The ready properties selected do not have active leases. Assign a tenant to start charting their channels, cycles, and payment methods.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* CARD 1: BOOKING SOURCE */}
            {renderSegmentCard(
              language === 'he' ? 'ערוצי הזמנות' : language === 'ar' ? 'قنوات الحجز' : 'Booking Channels',
              <Globe size={18} className="text-[#32c8a7]" />,
              sources,
              'sources',
              totalRevenue,
              totalLeases
            )}

            {/* CARD 2: PAYMENT FREQUENCY */}
            {renderSegmentCard(
              language === 'he' ? 'תדירות תשלום' : language === 'ar' ? 'دورة الدفع' : 'Payment Cycle',
              <Clock size={18} className="text-[#ffb961]" />,
              frequencies,
              'frequencies',
              totalRevenue,
              totalLeases
            )}

            {/* CARD 3: PAYMENT METHOD */}
            {renderSegmentCard(
              language === 'he' ? 'אמצעי תשלום' : language === 'ar' ? 'طريقة الدفع' : 'Payment Method',
              <CreditCard size={18} className="text-[#2ece72]" />,
              methods,
              'methods',
              totalRevenue,
              totalLeases
            )}
          </div>
        )}
      </div>
    );
  };

  const renderTimeframeSelector = () => {
    return (
      <div className="flex bg-[#161d17] border border-[#242f26] rounded-xl p-0.5 h-[36px] items-center w-full overflow-x-auto no-scrollbar select-none">
        {timeframeOptions.map((opt, optIdx) => {
          const isActive = timeFrame === opt.value;
          return (
            <button
              key={`timeframe-${opt.value}-${optIdx}`}
              type="button"
              onClick={() => {
                setTimeFrame(opt.value as any);
                logAnalyticsEvent('change_timeframe', { timeframe: opt.value });
              }}
              className={`flex-1 min-w-[75px] text-center py-1.5 px-2 text-[10px] sm:text-[11px] font-black rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                isActive 
                  ? 'bg-[#2ece72] text-[#005027]' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  };

     return (
    <>
      {/* MOBILE & TABLET LAYOUT (<lg) — Unaltered, highly polished */}
      <div className={`lg:hidden h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        <header className="fixed top-0 left-0 right-0 bg-[#0e150f]/95 backdrop-blur-md h-16 flex items-center justify-center px-6 z-[150] border-b border-[#1d2620]/30">
          <button 
            onClick={() => onNavigate('dashboard', 'push_back')}
            className="absolute left-6 text-[#2ECC71] p-2 hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-2">
            <BarChart3 size={20} className="text-[#2ecc71]" />
            <h1 className="text-xl font-bold text-[#dce5da]">{t.stats.title}</h1>
          </div>
        </header>

        <main className="mt-20 px-6 max-w-lg mx-auto space-y-6">
          {/* Currency setting helper */}
          <div className="flex justify-center pb-2">
            <button
              onClick={() => onNavigate('general', 'push')}
              className="text-[#2ece72] hover:text-[#2ece72]/85 text-xs font-semibold flex items-center gap-1.5 focus:outline-none cursor-pointer"
            >
              <Globe size={13} className="shrink-0" />
              <span className="underline">
                {language === 'he' 
                  ? 'התאם אישית את מטבע ברירת המחדל שלך בהגדרות המערכת' 
                  : language === 'ar'
                  ? 'خصص عملتك المفضلة في إعدادات التخصيص'
                  : 'Customize your preferred currency in Personalization Settings'
                }
              </span>
            </button>
          </div>

          {/* Calculated Time Frame selector */}
          <div className={`space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#121a14] border-[#2ece72]/30'} p-3 rounded-xl border`}>
            <span className="text-[8px] font-extrabold text-[#5c6e5f] uppercase tracking-wider block">
              {language === 'he' ? 'טווח זמן מחושב' : language === 'ar' ? 'نطاق الوقت المحسوب' : 'CALCULATED TIME FRAME'}
            </span>
            {renderTimeframeSelector()}
          </div>

          {/* Property selector */}
          <div className={`space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#121a14] border-[#2ece72]/30'} p-3 rounded-xl border relative z-[90]`}>
            <span className="text-[8px] font-extrabold text-[#5c6e5f] uppercase tracking-wider block">
              {language === 'he' ? 'סינון לפי נכס' : language === 'ar' ? 'تصفية حسب العقار' : 'FILTER BY PROPERTY'}
            </span>
            <CustomDropdown
              value={globalFilterPropertyId}
              onChange={setGlobalFilterPropertyId}
              options={propertyOptions}
              placeholder={language === 'he' ? 'כל הנכסים' : language === 'ar' ? 'جميع العقارات' : 'All Properties'}
              inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
              buttonClass="py-1.5 px-4 text-xs h-[36px] text-white"
            />
          </div>

          {/* Net Income Header Card */}
          <div className="p-6 bg-[#2ecc71] rounded-xl relative overflow-hidden shadow-2xl shadow-[#2ecc71]/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="relative z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#005027]/70">{t.stats.netIncome}</span>
              <div className="flex items-baseline gap-2 mt-1">
                <h2 className="text-3xl font-bold text-[#005027]">{currencySymbol}{financialData.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
              </div>
            </div>
            <div className="absolute right-6 top-6 flex flex-col items-end">
              <div className="p-2 bg-[#005027]/10 rounded-xl mb-2">
                <TrendingUp size={24} className="text-[#005027]" />
              </div>
              <div className="bg-[#005027]/10 text-[#005027] text-xs font-black px-2 py-1 rounded-lg">
                {t.stats.active}
              </div>
            </div>
          </div>

          {/* Profit & Loss CPA Report CTA */}
          <button
            onClick={onOpenPLReport}
            className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#2ecc71] text-slate-900' : 'bg-[#111813] border-[#3d4a3e]/30 hover:border-[#2ece72]/50 text-white'} border p-4 rounded-xl flex items-center justify-between text-left transition-all active:scale-[0.98] cursor-pointer`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#2ecc71]/10 rounded-lg text-[#2ecc71]">
                <FileSpreadsheet size={18} />
              </div>
              <div>
                <h4 className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-white'} uppercase tracking-wider`}>{language === 'he' ? 'דוח רווח והפסד (P&L)' : language === 'ar' ? 'تقرير الأرباح والخسائر (P&L)' : 'Generate CPA P&L Report'}</h4>
                <p className={`text-[9px] ${isLight ? 'text-slate-500' : 'text-[#869486]'} font-medium mt-0.5`}>{language === 'he' ? 'הורדת קובץ דוח מס' : language === 'ar' ? 'بيان محاسبي للأرباح والخسائر' : 'CPA Profit & Loss statement'}</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-[#2ecc71] rtl:rotate-180 mb-0.5" />
          </button>

          {/* Small Cards Row */}
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setExpandedSection(expandedSection === 'revenue' ? null : 'revenue')}
              className={`p-5 rounded-xl border transition-all text-left ${expandedSection === 'revenue' ? 'bg-[#2ecc71]/10 border-[#2ecc71] ring-1 ring-[#2ecc71]' : 'bg-[#1a211b] border-[#3d4a3e]/30'}`}
            >
              <div className="w-8 h-8 flex items-center justify-center bg-[#2ecc71]/10 rounded-lg mb-4">
                 <CircleDollarSign size={18} className="text-[#2ecc71]" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#869486]">{t.stats.netRevenue}</span>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xl font-bold text-[#2ecc71]">{currencySymbol}{financialData.netRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                {expandedSection === 'revenue' ? <ChevronUp size={16} className="text-[#2ecc71]" /> : <ChevronDown size={16} className="text-[#869486]" />}
              </div>
            </button>
            
            <button 
              onClick={() => {
                setFilterPropertyId(globalFilterPropertyId);
                setViewExpensesDetails(true);
              }}
              className="p-5 rounded-xl border border-[#3d4a3e]/30 bg-[#1a211b] hover:bg-[#1f2920] hover:border-[#ffb961]/40 transition-all text-left cursor-pointer active:scale-[0.98]"
            >
              <div className="w-8 h-8 flex items-center justify-center bg-[#ffb961]/10 rounded-lg mb-4">
                 <Receipt size={18} className="text-[#ffb961]" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#869486]">{t.stats.totalExpenses}</span>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xl font-bold text-[#ffb961]">{currencySymbol}{financialData.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <ChevronRight size={16} className="text-[#869486]" />
              </div>
            </button>
          </div>

          {/* Expandable Content breakdown */}
          <AnimatePresence mode="wait">
            {expandedSection && (
              <motion.div
                key={`stats-expand-${expandedSection}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden pb-4"
              >
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[10px] font-black text-[#869486] uppercase tracking-widest flex items-center gap-2">
                      {expandedSection === 'revenue' ? `${t.stats.netRevenue} ${t.stats.breakdown}` : `${t.stats.totalExpenses} ${t.stats.breakdown}`}
                    </h3>
                    <span className="text-[8px] font-black text-[#869486] uppercase tracking-tight bg-[#2ecc71]/5 px-2 py-0.5 rounded border border-[#2ecc71]/10">{t.stats.tapToView}</span>
                  </div>
                  
                  <div className="grid gap-3">
                    {(expandedSection === 'revenue' ? financialData.netRevenueItems : financialData.expenseItems).map((item, idx) => (
                      <motion.div
                        key={`breakdown-${expandedSection}-${item.propertyName || 'item'}-${idx}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => handleItemClick(item.property, expandedSection === 'revenue' ? 'Tenants' : 'Expenses')}
                        className={`group p-4 bg-[#121a14] border border-[#1a211b] rounded-xl flex items-center justify-between hover:border-${expandedSection === 'revenue' ? '[#2ecc71]' : '[#ffb961]'}/30 transition-all cursor-pointer active:scale-[0.98] shadow-lg`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${expandedSection === 'revenue' ? 'bg-[#2ecc71]/10 text-[#2ecc71]' : 'bg-[#ffb961]/10 text-[#ffb961]'}`}>
                             {expandedSection === 'revenue' ? <Building2 size={20} /> : <Receipt size={20} />}
                          </div>
                          <div className="overflow-hidden">
                            <h4 className="text-sm font-bold text-white group-hover:text-[#2ecc71] transition-colors truncate">{item.propertyName}</h4>
                            <p className="text-[10px] text-[#869486] font-medium uppercase tracking-tight truncate">{item.description}</p>
                          </div>
                        </div>
                        <div className="text-right ml-4 shrink-0">
                          <p className={`font-bold ${expandedSection === 'revenue' ? 'text-[#2ecc71]' : 'text-[#ffb961]'}`}>
                            {currencySymbol}{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-[8px] font-bold text-[#869486] group-hover:text-[#2ecc71] transition-colors uppercase">
                              {language === 'he' ? 'צפה' : language === 'ar' ? 'عرض' : 'View'}
                            </span>
                            <ChevronRight size={10} className="text-[#869486] group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {(expandedSection === 'revenue' ? financialData.netRevenueItems : financialData.expenseItems).length === 0 && (
                      <div className="p-8 text-center bg-[#121a14] border border-[#1a211b] border-dashed rounded-xl">
                        <p className="text-xs text-[#869486]">
                          {language === 'he' ? 'לא נמצאו פריטים בסעיף זה.' : language === 'ar' ? 'لا توجد عناصر مسجلة في هذا القسم.' : 'No items recorded in this section.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Income & Expenses Chart Container */}
          <div className={`p-6 ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-slate-900' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white'} rounded-2xl border min-h-[350px] flex flex-col min-w-0 w-full overflow-hidden`}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{t.stats.incomeVsExpenses}</h3>
                <p className={`text-[10px] font-medium uppercase tracking-tight mt-1 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>{t.stats.performance}</p>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-tighter">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#2ecc71]"></div>
                  <span className={isLight ? 'text-slate-600' : 'text-[#869486]'}>{t.stats.revenue}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#ff4757]"></div>
                  <span className={isLight ? 'text-slate-600' : 'text-[#869486]'}>{t.stats.expenses}</span>
                </div>
              </div>
            </div>
            
            <div className={`w-full h-[250px] mt-2 ${isLight ? 'bg-[#f4f7f4]' : 'bg-[#121a14]/50'} rounded-xl p-2 relative`}>
              {financialData.monthlyData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <ReBarChart
                      data={financialData.monthlyData}
                      margin={{ top: 25, right: 10, left: 0, bottom: 20 }}
                      barGap={4}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isLight ? '#d1dbd2' : '#3d4a3e'} opacity={isLight ? 0.6 : 0.2} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: isLight ? '#5f6e60' : '#869486', fontSize: 10, fontWeight: 700 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: isLight ? '#5f6e60' : '#869486', fontSize: 10, fontWeight: 700 }}
                      />
                      <Tooltip 
                        cursor={{ fill: isLight ? '#e1e8e2' : '#3d4a3e', opacity: 0.15 }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className={`${isLight ? 'bg-white border-[#d1dbd2] text-slate-900 shadow-xl' : 'bg-[#0e150f] border-[#1a211b] text-white shadow-2xl'} border p-3 rounded-xl z-50`}>
                                <p className={`text-[10px] font-black uppercase tracking-widest mb-2 border-b pb-1 ${isLight ? 'text-slate-500 border-gray-200' : 'text-[#869486] border-[#1a211b]'}`}>
                                  {payload[0].payload.name}
                                </p>
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-4">
                                    <span className="text-[10px] font-bold text-[#2ecc71] uppercase">{t.stats.revenue}</span>
                                    <span className={`text-[10px] font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{currencySymbol}{payload[0].value?.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center justify-between gap-4">
                                    <span className="text-[10px] font-bold text-[#ff4757] uppercase">{t.stats.expenses}</span>
                                    <span className={`text-[10px] font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{currencySymbol}{payload[1].value?.toLocaleString()}</span>
                                  </div>
                                  <div className={`flex items-center justify-between gap-4 pt-1 mt-1 border-t ${isLight ? 'border-gray-200' : 'border-[#1a211b]'}`}>
                                    <span className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>{language === 'he' ? 'נטו' : language === 'ar' ? 'الصافي' : 'NET'}</span>
                                    <span className={`text-[10px] font-black ${Number(payload[0].value) - Number(payload[1].value) >= 0 ? 'text-[#2ecc71]' : 'text-[#ff4757]'}`}>
                                      {currencySymbol}{(Number(payload[0].value) - Number(payload[1].value)).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar 
                        dataKey="income" 
                        fill="#2ecc71" 
                        radius={[4, 4, 0, 0]} 
                        barSize={16}
                      />
                      <Bar 
                        dataKey="expenses" 
                        fill="#ff4757" 
                        radius={[4, 4, 0, 0]} 
                        barSize={16}
                      />
                    </ReBarChart>
                  </ResponsiveContainer>
                  
                  {/* Overlay labels displaying latest recorded month's stats dynamically */}
                  {financialData.monthlyData.length > 0 && (
                    <div className="absolute top-2 right-4 flex gap-2 sm:gap-4 text-right text-[11px] sm:text-xs font-bold leading-normal">
                      <span className={`font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border ${
                        isLight 
                          ? 'text-[#005027] bg-[#2ece72]/15 border-[#2ece72]/30' 
                          : 'text-[#2ece72] bg-[#2ece72]/5 border-[#2ece72]/15'
                      }`}>
                        {currencySymbol}{financialData.monthlyData[financialData.monthlyData.length - 1].income.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                      <span className={`font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border ${
                        isLight 
                          ? 'text-[#c0392b] bg-[#ff4757]/15 border-[#ff4757]/30' 
                          : 'text-[#ff4757] bg-[#ff4757]/5 border-[#ff4757]/15'
                      }`}>
                        {currencySymbol}{financialData.monthlyData[financialData.monthlyData.length - 1].expenses.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-[#3d4a3e]/30 rounded-xl">
                  <BarChart3 size={32} className="text-[#3d4a3e] mb-2" />
                  <p className="text-xs text-[#869486]">
                    {language === 'he' ? 'אין נתונים פיננסיים זמינים עבור 6 החודשים האחרונים.' : language === 'ar' ? 'لا توجد بيانات مالية متاحة لآخر 6 أشهر.' : 'No financial data available for the last 6 months.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Occupancy Rate Card */}
          <div className="p-6 bg-[#1a211b] rounded-xl border border-[#3d4a3e]/30 flex items-center gap-6">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="40" fill="transparent" stroke="#3d4a3e" strokeWidth="8" />
                <circle cx="48" cy="48" r="40" fill="transparent" stroke="#2ecc71" strokeWidth="8" strokeDasharray={`${2 * Math.PI * 40 * (computedStats.occupancyRate / 100)} ${2 * Math.PI * 40 * (1 - computedStats.occupancyRate / 100)}`} strokeLinecap="round" />
              </svg>
              <span className="absolute text-lg font-bold text-[#2ecc71]">{computedStats.occupancyRate}%</span>
            </div>
            <div>
              <h4 className="text-lg font-bold text-white">
                {language === 'he' ? 'שיעור תפוסה' : language === 'ar' ? 'معدل الإشغال' : 'Occupancy Rate'}
              </h4>
              <p className="text-[#869486] text-xs font-semibold mt-1">
                {language === 'he'
                  ? `${computedStats.occupiedUnits}/${computedStats.totalUnits} יחידות מושכרות`
                  : language === 'ar'
                  ? `${computedStats.occupiedUnits}/${computedStats.totalUnits} وحدات مؤجرة`
                  : `${computedStats.occupiedUnits}/${computedStats.totalUnits} Units Leased`}
              </p>
              <div className="flex items-center gap-1 mt-2 text-[#2ecc71] text-[10px] font-black">
                 <TrendingUp size={12} />
                 <span>
                   {language === 'he'
                     ? (computedStats.occupancyRate > 0 ? 'תיק נכסים פעיל' : 'אין תיק נכסים פעיל')
                     : language === 'ar'
                     ? (computedStats.occupancyRate > 0 ? 'محفظة نشطة' : 'لا توجد محفظة نشطة')
                     : (computedStats.occupancyRate > 0 ? 'ACTIVE PORTFOLIO' : 'NO ACTIVE PORTFOLIO')}
                 </span>
              </div>
            </div>
          </div>

          {/* Tenant Performance */}
          <div className="p-6 bg-[#1a211b] rounded-xl border border-[#3d4a3e]/30">
            <h4 className="text-lg font-bold text-white mb-6">
              {language === 'he' ? 'ביצועי שוכרים' : language === 'ar' ? 'أداء المستأجرين' : 'Tenant Performance'}
            </h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-bold text-white mb-2">
                  <span className="text-[#869486]">{language === 'he' ? 'תשלומים בזמן' : language === 'ar' ? 'دفعات في الوقت المحدد' : 'On-time Payments'}</span>
                  <span className="text-[#2ecc71]">{computedStats.onTimePaymentsRate}%</span>
                </div>
                <div className="h-2 bg-[#3d4a3e] rounded-full overflow-hidden">
                  <div className="h-full bg-[#2ecc71] transition-all duration-300" style={{ width: `${computedStats.onTimePaymentsRate}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-white mb-2">
                  <span className="text-[#869486]">{language === 'he' ? 'חידושי חוזים' : language === 'ar' ? 'تجديد العقود' : 'Lease Renewals'}</span>
                  <span className="text-[#ffb961]">{computedStats.leaseRenewalsRate}%</span>
                </div>
                <div className="h-2 bg-[#3d4a3e] rounded-full overflow-hidden">
                  <div className="h-full bg-[#ffb961] transition-all duration-300" style={{ width: `${computedStats.leaseRenewalsRate}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio Banner */}
          <div className="relative h-44 rounded-2xl overflow-hidden flex flex-col justify-end p-6 border border-[#3d4a3e]/30">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
            <div className="absolute inset-0 opacity-20 flex gap-4 p-4">
               <div className="flex-1 bg-[#2ecc71] rounded-xl"></div>
               <div className="flex-1 bg-[#1a211b] border border-[#3d4a3e] rounded-xl flex items-center justify-center">
                  <PieChart size={32} className="text-[#869486]" />
               </div>
            </div>
            <div className="relative z-20">
              <h4 className="text-xl font-bold text-white leading-tight">{topPerformingSector.name}</h4>
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] mt-1">
                {language === 'he' ? 'מגזר בעל ביצועים מובילים' : language === 'ar' ? 'القطاع الأفضل أداءً' : 'TOP PERFORMING SECTOR'} ({topPerformingSector.count} {language === 'he' ? 'יחידות' : language === 'ar' ? 'وحدات' : 'UNITS'} • {topPerformingSector.percentage}%)
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h4 className="text-lg font-bold text-white">{language === 'he' ? 'פעילות אחרונה' : language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}</h4>
              <span className="text-[10px] font-black text-[#2ece72] uppercase tracking-widest">{language === 'he' ? 'מעודכן' : language === 'ar' ? 'مباشر' : 'Live'}</span>
            </div>
            
            <div className="space-y-3">
               {recentActivities.map((act, idx) => (
                 <ActivityItem 
                   key={`act-item-${act.id}-${idx}`}
                   icon={act.type === 'tenant' ? <CircleDollarSign size={20} className="text-[#2ece72]"/> : <Receipt size={20} className="text-[#ffb961]"/>}
                   title={act.title}
                   subtitle={`${act.time} • ${act.subtitle}`}
                   amount={act.amount}
                   amountColor={act.amountColor}
                 />
               ))}
               {recentActivities.length === 0 && (
                 <div className="p-6 text-center bg-[#1a211b] border border-dashed border-[#3d4a3e]/30 rounded-xl">
                   <p className="text-xs text-[#869486]">{language === 'he' ? 'אין פעילות אחרונה' : language === 'ar' ? 'لا يوجد نشاط أخير' : 'No recent activity.'}</p>
                 </div>
               )}
            </div>
          </div>

          {renderReadySegmentStats()}

          {/* Sponsoring Ad space via Google AdSense/AdMob native */}
          {isAdVisible && (
            <div className="py-4">
              <AdNative onNavigate={onNavigate} variant="property" />
            </div>
          )}
        </main>

        <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
          <Navigation active="stats" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* DESKTOP SUITE RENDERING OVERLAYS & LAYOUTS */}
      <div className="hidden lg:block h-screen w-full overflow-y-auto bg-[#0a0f0b] text-[#dce5da] pb-32 no-scrollbar font-sans px-12 py-8">
        {/* HEADER ROW */}
        <div className="flex justify-between items-start mb-10 select-none">
          {/* Search analytics bar */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 w-96">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5c6e5f] w-5 h-5" />
                <input 
                  type="text" 
                  placeholder={language === 'he' ? 'חיפוש בניתוח נתונים...' : language === 'ar' ? 'البحث في التحليلات...' : 'Search analytics...'} 
                  className="w-full bg-[#111813] border border-[#1d2620] rounded-xl pl-12 pr-4 py-3 text-sm text-[white] placeholder-[#5c6e5f] focus:outline-none focus:border-[#2ece72] transition-all"
                />
              </div>
              <button
                onClick={() => onNavigate('general', 'push')}
                className="text-[#2ece72] hover:text-[#2ece72]/80 transition-colors text-xs font-semibold flex items-center gap-1.5 focus:outline-none cursor-pointer w-fit"
              >
                <Globe size={13} className="shrink-0" />
                <span className="underline">
                  {language === 'he' 
                    ? 'התאם אישית את מטבע ברירת המחדל שלך בהגדרות המערכת' 
                    : language === 'ar'
                    ? 'خصص عملتك المفضلة في إعدادات التخصيص'
                    : 'Customize your preferred currency in Personalization Settings'
                  }
                </span>
              </button>
            </div>

            {/* Selector Row */}
            <div className="flex items-center gap-4">
              {/* Calculated Time Frame selector */}
              <div className={`space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#121a14] border-[#2ece72]/30'} p-3.5 rounded-xl border w-96`}>
                <span className="text-[8px] font-extrabold text-[#5c6e5f] uppercase tracking-wider block">
                  {language === 'he' ? 'טווח זמן מחושב' : language === 'ar' ? 'نطاق الوقت المحسوب' : 'CALCULATED TIME FRAME'}
                </span>
                {renderTimeframeSelector()}
              </div>

              {/* Global Property Filter dropdown */}
              <div className={`space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#121a14] border-[#2ece72]/30'} p-3.5 rounded-xl border w-72 relative z-[110]`}>
                <span className="text-[8px] font-extrabold text-[#5c6e5f] uppercase tracking-wider block">
                  {language === 'he' ? 'סינון לפי נכס' : language === 'ar' ? 'تصفية حسب العقار' : 'FILTER BY PROPERTY'}
                </span>
                <CustomDropdown
                  value={globalFilterPropertyId}
                  onChange={setGlobalFilterPropertyId}
                  options={propertyOptions}
                  placeholder={language === 'he' ? 'כל הנכסים' : language === 'ar' ? 'جميع العقارات' : 'All Properties'}
                  inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
                  buttonClass="py-1.5 px-4 text-xs h-[36px] text-white"
                />
              </div>
            </div>
          </div>

          {/* User profile identifier bar on right */}
          <div className="flex items-center gap-6">
            <button 
              onClick={onOpenPLReport}
              className={`px-5 py-3 ${isLight ? 'bg-white border-[#d1dbd2] text-[#129c47] hover:bg-slate-50 shadow-sm' : 'bg-[#111813] border-[#2ece72]/30 hover:border-[#2ece72]/50 hover:bg-[#1a2d1d] text-[#2ece72]'} border text-xs font-black uppercase tracking-wider rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-md cursor-pointer`}
            >
              <FileSpreadsheet size={15} />
              <span>{language === 'he' ? 'דוח רווח והפסד (P&L)' : language === 'ar' ? 'بيان الأرباح والخسائر' : 'P&L Statement'}</span>
            </button>
            <div className="w-[1px] h-8 bg-[#1a231c]" />
            <button 
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open_reminders_drawer'));
              }}
              data-desktop-bell="true"
              className="relative text-[#dce5da] hover:text-[#2ece72] p-2 hover:bg-[#111812] rounded-xl transition-all cursor-pointer"
            >
              <Bell size={22} />
              {activeAlertsCount > 0 && (
                <span className="absolute bottom-1 right-1 bg-[#2ece72] text-[#0e1410] text-[9.5px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-[#111812] shadow-sm select-none">
                  {activeAlertsCount}
                </span>
              )}
            </button>
            <div className="w-[1px] h-8 bg-[#1a231c]" />
            <div 
              onClick={() => onNavigate('account-settings', 'push')}
              className="w-11 h-11 rounded-full overflow-hidden bg-[#2f372f] border-2 border-[#2ece72] shadow-md cursor-pointer active:scale-95 transition-all hover:opacity-85 select-none"
              title={(userProfile as any)?.fullName || userProfile?.name || 'User Profile'}
            >
              <img 
                alt="Profile" 
                src={getDefaultAvatarIcon(userProfile?.name, userProfile?.image)} 
                referrerPolicy="no-referrer" 
                className="w-full h-full object-cover" 
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }}
              />
            </div>
          </div>
        </div>

        {/* TOP ROW: THREE CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* CARD 1: NET INCOME (Mint green background) */}
          <div className="p-8 bg-[#2ece72] border border-[#2ece72]/30 rounded-2xl relative overflow-hidden shadow-xl shadow-green-950/10 min-h-[170px] flex flex-col justify-between">
            {/* Background circle watermarks */}
            <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-[#239f58]/25 rounded-full flex items-center justify-center">
              <div className="w-24 h-24 bg-[#1e8a4c]/20 rounded-full flex items-center justify-center">
                <div className="w-2.5 h-10 bg-[#005027]/15 rounded-full mb-1"></div>
              </div>
            </div>
            
            <div className="flex justify-between items-start relative z-10">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#005027]/70">
                  {language === 'he' ? 'רווח נקי' : language === 'ar' ? 'صافي الدخل' : 'NET INCOME'}
                </span>
                <h2 className="text-4xl font-extrabold text-[#005027] tracking-tight mt-2">
                  {currencySymbol}{financialData.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="text-right flex flex-col items-end">
                <div className="p-3 bg-[#005027]/10 rounded-xl mb-4">
                  <TrendingUp size={20} className="text-[#005027]" />
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <span className="inline-block bg-[#005027]/10 text-[#005027] text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-wider">
                {language === 'he' ? 'פעיל' : language === 'ar' ? 'نشط' : 'ACTIVE'}
              </span>
            </div>
          </div>

          {/* CARD 2: NET REVENUE */}
          <button 
            onClick={() => {
              setRevFilterPropertyId(globalFilterPropertyId);
              setViewRevenueDetails(true);
            }}
            className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/50'} border rounded-2xl min-h-[170px] flex flex-col justify-between text-left transition-all active:scale-[0.98] cursor-pointer group w-full`}
          >
            <div className="flex justify-between items-start w-full">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5c6e5f] group-hover:text-[#2ece72] transition-colors">{language === 'he' ? 'הכנסה נטו' : language === 'ar' ? 'صافي الإيرادات' : 'NET REVENUE'}</span>
                <h2 className="text-4xl font-extrabold text-[#2ece72] tracking-tight mt-2">
                  {currencySymbol}{financialData.netRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#2ece72]/10 group-hover:bg-[#2ece72]/20 flex items-center justify-center text-[#2ece72] transition-all">
                  <CircleDollarSign size={24} className="text-[#2ece72]" />
                </div>
                <ChevronRight size={18} className="text-[#869486] group-hover:text-[#2ece72] transition-all" />
              </div>
            </div>
            <div className="text-xs text-[#5c6e5f] font-semibold mt-1">
              {language === 'he' ? 'מבוסס על חוזי שכירות חודשיים (הקש לניתוח)' : language === 'ar' ? 'بناءً على عقود الإيجار الشهرية (اضغط للتحليل)' : 'Based on monthly rental contracts (Tap to analyze)'}
            </div>
          </button>

          {/* CARD 3: TOTAL EXPENSES (Interactive Button) */}
          <button 
            onClick={() => {
              setFilterPropertyId(globalFilterPropertyId);
              setViewExpensesDetails(true);
            }}
            className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#ffb961]/40'} border rounded-2xl min-h-[170px] flex flex-col justify-between text-left transition-all active:scale-[0.98] cursor-pointer group w-full`}
          >
            <div className="flex justify-between items-start w-full">
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5c6e5f] group-hover:text-[#ffb961] transition-colors">
                  {language === 'he' ? 'סך הוצאות' : language === 'ar' ? 'إجمالي المصاريف' : 'TOTAL EXPENSES'}
                </span>
                <h2 className="text-4xl font-extrabold text-[#ffb961] tracking-tight mt-2">
                  {currencySymbol}{financialData.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#ffb961]/10 group-hover:bg-[#ffb961]/20 flex items-center justify-center text-[#ffb961] transition-all">
                  <Receipt size={24} className="text-[#ffb961]" />
                </div>
                <ChevronRight size={18} className="text-[#869486] group-hover:text-[#ffb961] transition-all" />
              </div>
            </div>
            <div className="text-xs text-[#5c6e5f] font-semibold mt-1">
              {language === 'he' 
                ? 'חשבונות לתשלום, חשבונות שירות ומדדי חריגה (הקש לניתוח)' 
                : language === 'ar'
                ? 'الفواتير المستحقة ومعدلات الخدمات ومقاييس الانحراف (اضغط للتحليل)'
                : 'Outstanding bills, utility rates & deviation metrics (Tap to analyze)'}
            </div>
          </button>
        </div>

        {/* MIDDLE ROW: SPLIT COLUMNS (2/3 vs 1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue vs Expenses monthly performance chart */}
          <div className={`lg:col-span-2 p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl flex flex-col justify-between min-h-[380px] min-w-0 w-full overflow-hidden`}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-base font-bold text-white leading-none">
                  {language === 'he' ? 'הכנסות לעומת הוצאות' : language === 'ar' ? 'الإيرادات مقابل المصاريف' : 'Revenue vs Expenses'}
                </h3>
                <span className="text-[10px] font-extrabold text-[#5c6e5f] tracking-wider uppercase block mt-2">
                  {language === 'he' ? 'ביצועים חודשיים' : language === 'ar' ? 'الأداء الشهري' : 'MONTHLY PERFORMANCE'}
                </span>
              </div>
              <div className="flex gap-4 select-none">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2ece72]"></div>
                  <span className="text-[10px] font-extrabold tracking-wider text-[#869486] uppercase">
                    {language === 'he' ? 'הכנסות' : language === 'ar' ? 'الإيرادات' : 'REVENUE'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff4757]"></div>
                  <span className="text-[10px] font-extrabold tracking-wider text-[#869486] uppercase">
                    {language === 'he' ? 'הוצאות' : language === 'ar' ? 'المصاريف' : 'EXPENSES'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-[220px] bg-[#0c120e]/40 rounded-xl p-2 relative">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart
                  data={financialData.monthlyData}
                  margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
                  barGap={6}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1d2620" opacity={0.4} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#5c6e5f', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#5c6e5f', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#1d2620', opacity: 0.15 }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className={`${isLight ? 'bg-white border-[#d1dbd2] text-slate-900 shadow-xl' : 'bg-[#111812] border border-[#2ece72]/30 text-white shadow-2xl'} p-4 rounded-xl`}>
                            <p className={`text-[10px] font-black ${isLight ? 'text-slate-500 border-gray-200' : 'text-[#869486] border-[#1d2620]'} uppercase tracking-widest mb-2 border-b pb-1.5`}>
                              {payload[0].payload.name}
                            </p>
                            <div className="space-y-1.5 min-w-[120px]">
                              <div className="flex items-center justify-between gap-4">
                                <span className={`text-[10px] font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} uppercase`}>
                                  {language === 'he' ? 'הכנסות' : language === 'ar' ? 'الإيرادات' : 'REVENUE'}
                                </span>
                                <span className={`text-[11px] font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{currencySymbol}{payload[0].value?.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-[10px] font-bold text-[#ff4757] uppercase">
                                  {language === 'he' ? 'הוצאות' : language === 'ar' ? 'المصاريف' : 'EXPENSES'}
                                </span>
                                <span className={`text-[11px] font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{currencySymbol}{payload[1].value?.toLocaleString()}</span>
                              </div>
                              <div className={`flex items-center justify-between gap-4 pt-1.5 mt-1 border-t ${isLight ? 'border-gray-200' : 'border-[#1d2620]'}`}>
                                <span className={`text-[10px] font-bold ${isLight ? 'text-slate-500' : 'text-[#869486]'} uppercase`}>
                                  {language === 'he' ? 'נטו' : language === 'ar' ? 'الصافي' : 'NET'}
                                </span>
                                <span className={`text-[11px] font-black ${Number(payload[0].value) - Number(payload[1].value) >= 0 ? (isLight ? 'text-[#129c47]' : 'text-[#2ece72]') : 'text-[#ff4757]'}`}>
                                  {currencySymbol}{(Number(payload[0].value) - Number(payload[1].value)).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="income" 
                    fill="#2ece72" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                  />
                  <Bar 
                    dataKey="expenses" 
                    fill="#ff4757" 
                    radius={[4, 4, 0, 0]} 
                    barSize={20}
                  />
                </ReBarChart>
              </ResponsiveContainer>
              
              {/* Overlay labels displaying latest recorded month's stats dynamically */}
              {financialData.monthlyData.length > 0 && (
                <div className="absolute top-2 right-4 flex gap-4 text-right text-xs font-bold leading-normal">
                  <span className="text-[#2ece72] font-semibold bg-[#2ece72]/5 px-2.5 py-1 rounded-md border border-[#2ece72]/15">
                    {currencySymbol}{financialData.monthlyData[financialData.monthlyData.length - 1].income.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[#ff4757] font-semibold bg-[#ff4757]/5 px-2.5 py-1 rounded-md border border-[#ff4757]/15">
                    {currencySymbol}{financialData.monthlyData[financialData.monthlyData.length - 1].expenses.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (Tenant Performance & Recent Activity) */}
          <div className="space-y-6">
            {/* Tenant Performance */}
            <div className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl flex flex-col justify-between min-h-[170px]`}>
              <h3 className="text-base font-bold text-white mb-4">
                {language === 'he' ? 'ביצועי שוכרים' : language === 'ar' ? 'أداء المستأجرين' : 'Tenant Performance'}
              </h3>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-bold text-white mb-2">
                    <span className="text-[#5c6e5f]">{language === 'he' ? 'תשלומים בזמן' : language === 'ar' ? 'دفعات في الوقت المحدد' : 'On-time Payments'}</span>
                    <span className="text-[#2ece72]">{computedStats.onTimePaymentsRate}%</span>
                  </div>
                  <div className="h-2 bg-[#1b251e] rounded-full overflow-hidden">
                    <div className="h-full bg-[#2ece72] rounded-full transition-all duration-300" style={{ width: `${computedStats.onTimePaymentsRate}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold text-white mb-2">
                    <span className="text-[#5c6e5f]">{language === 'he' ? 'חידושי חוזים' : language === 'ar' ? 'تجديد العقود' : 'Lease Renewals'}</span>
                    <span className="text-[#ffb961]">{computedStats.leaseRenewalsRate}%</span>
                  </div>
                  <div className="h-2 bg-[#1b251e] rounded-full overflow-hidden">
                    <div className="h-full bg-[#ffb961] rounded-full transition-all duration-300" style={{ width: `${computedStats.leaseRenewalsRate}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl flex flex-col justify-between min-h-[290px]`}>
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#1c241e]">
                <h3 className="text-base font-bold text-white">
                  {language === 'he' ? 'פעילות אחרונה' : language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
                </h3>
                <button 
                  onClick={() => setViewAllActivityOpen(true)}
                  className="text-[10px] font-black text-[#2ece72] hover:underline uppercase tracking-widest cursor-pointer"
                >
                  {language === 'he' ? 'הצג הכל' : language === 'ar' ? 'عرض الكل' : 'VIEW ALL'}
                </button>
              </div>

              <div className="space-y-3.5">
                {recentActivities.map((act, idx) => (
                  <div key={`recent-act-${act.id}-${idx}`} className={`flex items-center gap-4 p-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#161d17] hover:bg-[#1b241c] border-[#2ece72]/30'} rounded-xl border transition-all`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${act.type === 'tenant' ? 'bg-[#2ece72]/10 text-[#2ece72]' : 'bg-[#ffb961]/10 text-[#ffb961]'}`}>
                      {act.type === 'tenant' ? <Plus size={18} /> : <Wrench size={18} />}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h5 className="text-sm font-bold text-white truncate">{act.title}</h5>
                      <p className="text-[10px] font-bold text-[#5c6e5f] mt-0.5 uppercase tracking-wide truncate">
                        {act.time} • {act.subtitle}
                      </p>
                    </div>
                    <div className={`text-sm font-extrabold ${act.amountColor} shrink-0`}>
                      {act.amount}
                    </div>
                  </div>
                ))}

                {recentActivities.length === 0 && (
                  <div className={`p-8 text-center ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0e1410] border-[#2ece72]/30'} border border-dashed rounded-xl`}>
                    <p className="text-xs text-[#5c6e5f] font-semibold">
                      {language === 'he' 
                        ? 'לא זוהתה פעילות אחרונה. נסה לרשום נכסים, חוזי שכירות או חשבונות.' 
                        : language === 'ar'
                        ? 'لم يتم رصد أي نشاط أخير. حاول تسجيل عقارات أو عقود أو فواتير.'
                        : 'No recent activity detected. Try registering properties, leases or bills.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* BOTTOM ROW: TWO CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Top Performing Sector */}
          <div className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl flex justify-between items-center transition-all hover:border-[#2ece72]/30 min-h-[140px]`}>
            <div className="flex-1">
              <span className="text-[10px] font-black tracking-[0.25em] text-[#2ece72] uppercase block">
                {language === 'he' ? 'מגזר בעל ביצועים מובילים' : language === 'ar' ? 'القطاع الأفضل أداءً' : 'TOP PERFORMING SECTOR'}
              </span>
              <h3 className="text-2xl font-black text-white mt-1.5 leading-tight">
                {topPerformingSector.name}
              </h3>
              <div className="flex items-center gap-6 mt-4.5 text-xs font-semibold text-[#869486] tracking-wider uppercase">
                <span>{topPerformingSector.count} {language === 'he' ? 'יחידות' : language === 'ar' ? 'وحدات' : 'UNITS'}</span>
                <span className="text-[#2ece72]">{topPerformingSector.percentage}% {language === 'he' ? 'מכלל התיק' : language === 'ar' ? 'من المحفظة' : 'OF PORTFOLIO'}</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-[#2ece72]/10 text-[#2ece72] rounded-2xl flex items-center justify-center shrink-0">
              <Layers size={26} />
            </div>
          </div>

          {/* Card 2: Occupancy Rate */}
          <div className={`p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#2ece72]/30'} border rounded-2xl flex items-center gap-8 min-h-[140px]`}>
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90">
                <circle cx="40" cy="40" r="34" fill="transparent" stroke="#1c241e" strokeWidth="6" />
                <circle cx="40" cy="40" r="34" fill="transparent" stroke="#2ece72" strokeWidth="6" strokeDasharray={`${2 * Math.PI * 34 * (computedStats.occupancyRate / 100)} ${2 * Math.PI * 34 * (1 - computedStats.occupancyRate / 100)}`} strokeLinecap="round" />
              </svg>
              <span className="absolute text-base font-extrabold text-[#2ece72]">{computedStats.occupancyRate}%</span>
            </div>
            <div className="flex-1">
              <h3 className={`text-xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} leading-none`}>
                {language === 'he' ? 'שיעור תפוסה' : language === 'ar' ? 'معدل الإشغال' : 'Occupancy Rate'}
              </h3>
              <span className="text-[11px] font-bold text-[#5c6e5f] block uppercase tracking-wide mt-2">
                {language === 'he'
                  ? `${computedStats.occupiedUnits}/${computedStats.totalUnits} יחידות מושכרות`
                  : language === 'ar'
                  ? `${computedStats.occupiedUnits}/${computedStats.totalUnits} وحدات مؤجرة`
                  : `${computedStats.occupiedUnits}/${computedStats.totalUnits} UNITS LEASED`}
              </span>
              <div className="flex items-center gap-1.5 mt-3 text-[#2ece72] text-[10px] font-black tracking-wider uppercase">
                <TrendingUp size={14} />
                <span>
                  {language === 'he'
                    ? (computedStats.occupancyRate > 0 ? 'תיק נכסים פעיל' : 'אין תיק נכסים פעיל')
                    : language === 'ar'
                    ? (computedStats.occupancyRate > 0 ? 'محفظة نشطة' : 'لا توجد محفظة نشطة')
                    : (computedStats.occupancyRate > 0 ? 'ACTIVE PORTFOLIO' : 'NO ACTIVE PORTFOLIO')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {renderReadySegmentStats()}

        {/* Sponsoring Ad space via Google AdSense/AdMob native */}
        {isAdVisible && (
          <div className="pt-10 pb-6">
            <AdNative onNavigate={onNavigate} variant="property" />
          </div>
        )}

        {/* View All Recent Activities Drawer */}
        <GenericDrawer
          isOpen={viewAllActivityOpen}
          onClose={() => {
            setViewAllActivityOpen(false);
            setActivitySearch('');
            setActivityTypeFilter('all');
          }}
          title={language === 'he' ? 'כל הפעילויות האחרונות' : language === 'ar' ? 'جميع الأنشطة الأخيرة' : 'All Recent Activities'}
          icon={<Activity size={24} />}
          color="emerald"
        >
          <div className="space-y-6">
            {/* Search Box & Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between pb-4 border-b border-[#1c241e]/50">
              <div className="relative w-full md:w-72">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5c6e5f]" />
                <input
                  type="text"
                  placeholder={language === 'he' ? 'חפש פעילות...' : language === 'ar' ? 'بحث في الأنشطة...' : 'Search activity...'}
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="w-full bg-[#161d17] border border-[#242f26]/60 text-white rounded-full pl-11 pr-5 py-2.5 text-xs focus:outline-none focus:border-[#2ece72]/40 transition-colors placeholder:text-[#5c6e5f]"
                />
                {activitySearch && (
                  <button
                    onClick={() => setActivitySearch('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5c6e5f] hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter Pills */}
              <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                <button
                  onClick={() => setActivityTypeFilter('all')}
                  className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    activityTypeFilter === 'all'
                      ? 'bg-[#2ece72] text-[#0e1410]'
                      : 'bg-[#161d17] border border-[#242f26]/60 text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'הכל' : language === 'ar' ? 'الكل' : 'All'} ({allRecentActivities.length})
                </button>
                <button
                  onClick={() => setActivityTypeFilter('tenant')}
                  className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    activityTypeFilter === 'tenant'
                      ? 'bg-[#2ece72] text-[#0e1410]'
                      : 'bg-[#161d17] border border-[#242f26]/60 text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'חוזי שכירות' : language === 'ar' ? 'عقود الإيجار' : 'Leases'} ({allRecentActivities.filter(a => a.type === 'tenant').length})
                </button>
                <button
                  onClick={() => setActivityTypeFilter('bill')}
                  className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    activityTypeFilter === 'bill'
                      ? 'bg-[#2ece72] text-[#0e1410]'
                      : 'bg-[#161d17] border border-[#242f26]/60 text-[#869486] hover:text-white'
                  }`}
                >
                  {language === 'he' ? 'חשבונות / הוצאות' : language === 'ar' ? 'الفواتير / المصاريف' : 'Bills'} ({allRecentActivities.filter(a => a.type === 'bill').length})
                </button>
              </div>
            </div>

            {/* List of Activities inside Drawer */}
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              {filteredAllActivities.map((act, idx) => (
                <div 
                  key={`all-act-${act.id}-${idx}`} 
                  onClick={() => handleActivityClick(act)}
                  className="flex items-center gap-4 p-4.5 bg-[#161d17] hover:bg-[#1b241c] rounded-2xl border border-[#242f26]/30 cursor-pointer active:scale-[0.98] transition-all shadow-md group"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${act.type === 'tenant' ? 'bg-[#2ece72]/10 text-[#2ece72]' : 'bg-[#ffb961]/10 text-[#ffb961]'}`}>
                    {act.type === 'tenant' ? <Plus size={20} /> : <Wrench size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-[#2ece72] transition-colors truncate">{act.title}</h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[10px] text-[#5c6e5f] font-semibold uppercase tracking-wider">
                      <span className="truncate max-w-[200px]">{act.subtitle}</span>
                      {act.rawDate && (
                        <>
                          <span className="hidden sm:inline text-[#242f26]">•</span>
                          <span className="text-[#869486] font-mono">{act.rawDate}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <div className={`text-base font-black tracking-tight ${act.amountColor}`}>
                      {act.amount}
                    </div>
                    <span className="text-[9px] font-bold text-[#5c6e5f] uppercase tracking-widest block mt-0.5">
                      {act.time}
                    </span>
                  </div>
                </div>
              ))}

              {filteredAllActivities.length === 0 && (
                <div className="p-16 text-center bg-[#090e0a] border border-dashed border-[#1c241e] rounded-3xl">
                  <p className="text-sm text-[#5c6e5f] font-bold">
                    {language === 'he' ? 'לא נמצאו פעילויות התואמות את החיפוש.' : language === 'ar' ? 'لم يتم العثور على أنشطة مطابقة للبحث.' : 'No matching activities found.'}
                  </p>
                  <p className="text-xs text-[#5c6e5f]/60 mt-1 font-medium">
                    {language === 'he' ? 'נסה לשנות את מסנני החיפוש או להוסיף רשומות חדשות.' : language === 'ar' ? 'حاول تعديل معايير البحث أو إضافة سجلات جديدة.' : 'Try adjusting your search criteria or filter options.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </GenericDrawer>
      </div>
    </>
  );
}


export default StatsScreen;
export { StatsScreen };
