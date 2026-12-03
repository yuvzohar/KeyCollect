import { ServicesSearchDrawer } from './components/ServicesSearchDrawer';
import { TenantsRadarDrawer } from './components/TenantsRadarDrawer';
import { SmartDocsDrawer } from './components/SmartDocsDrawer';
import { MobileAppNotificationBanner } from './components/MobileAppNotificationBanner';
import { OfflineNotificationBanner } from './components/OfflineNotificationBanner';
import { PLReportDrawer } from './components/PLReportDrawer';
import { FilesManagerDrawer, ManagedFileItem } from './components/FilesManagerDrawer';
import { CalendarScreen, CalendarNavigateTarget } from './components/CalendarScreen';
import { ExternalCalendarSource, HolidayCountryConfig } from './types';
import {
  loadLocalExternalCalendars,
  saveLocalExternalCalendars,
  loadLocalHolidayCountries,
  saveLocalHolidayCountries,
} from './lib/externalCalendarService';
import { Navigation, AIChatWidget, PropertyListItem, CurrencyFlag, YieldDrawer, CurrencyDrawer, CalculatorDrawer, GenericDrawer, InputGroup } from "./components/LegacyHelpers";
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from "./lib/avatar";
import { getContractTemplate } from './services/contractTemplates';
import { getCachedContract, setCachedContract } from './services/contractCache';
import { generateContractPDFBlob } from './services/pdfService';
import { ContractPdfViewer } from './components/ContractPdfViewer';
import { GoogleMailNotificationBanner } from './components/GoogleMailNotificationBanner';
import { GoogleMailPaymentActionModal } from './components/GoogleMailPaymentActionModal';
import { googleMailMcpService, DetectedEmail, GMAIL_MCP_EVENT } from './services/googleMailMcpService';
import { convertPropertyHistoricalFinancials } from './services/propertyCurrencyMigrationService';
import { APP_VERSION } from './version';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, googleProvider, signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, logAnalyticsEvent, requestFCMToken, onForegroundMessage, signInAsGuest, autoInitPushNotifications } from './lib/firebase';
import { initializeExperiments, useShowOnboardingDemoProperty, getShowOnboardingDemoProperty, useAdFreeFirstWeek, useSevenDaysTrial, getSevenDaysTrial } from './lib/remoteConfig';
import { 
  createOnboardingDemoProperty, 
  isDemoPropertyItem, 
  getDemoPropertyId, 
  isDemoPropertyDeleted, 
  markDemoPropertyDeleted, 
  resolvePropertiesWithDemo 
} from './utils/demoProperty';
import { onSnapshot, collection, query, where } from 'firebase/firestore';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from './lib/storage';
import { 
  playReminderVoice, 
  getReminderVoiceUrl, 
  isReminderVoiceEnabled, 
  initReminderVoiceBackgroundListener 
} from './lib/reminderVoiceService';
import { recoverUserData, getDefaultStarterProperties, isSampleMockProperty, purgeMockDataFromStorage } from './utils/dataRecovery';
import { 
  getUserProfile, 
  saveUserProfile, 
  sendWelcomeEmail,
  createHubspotCustomer,
  migrateLegacyUserDataByEmail,
  getProperties, 
  saveProperty, 
  deleteProperty, 
  getContacts, 
  saveContact, 
  deleteContact, 
  getTenants, 
  saveTenant, 
  deleteTenant,
  saveSupplier,
  getSuppliers,
  deleteSupplier,
  runFirestoreDiagnostics,
  saveDocumentScan,
  deleteDocumentScan,
  getDocumentScans,
  recordPersistentToolUsage,
  fetchPersistentToolUsage,
  syncToolUsagesToLocal,
  resolveTargetOwners,
  saveStandaloneFile
} from './lib/firestoreService';
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  Pin, 
  useMap, 
  useMapsLibrary,
  InfoWindow,
  useAdvancedMarkerRef
} from '@vis.gl/react-google-maps';
import { LanguageProvider, useLanguage } from './lib/LanguageContext';
import GuidesScreen from './components/GuidesScreen';
import AddContactScreen from './components/AddContactScreen';
import { NotificationPermissionModal } from './components/NotificationPermissionModal';
import { compressImage, compressObjectImages } from './lib/imageCompressor';
import { 
  BarChart as ReBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LabelList,
  PieChart as RePieChart,
  Pie,
  Legend
} from 'recharts';
import { 
  Bot,
  LayoutDashboard, 
  PlusCircle, 
  ClipboardList, 
  Users, 
  Settings, 
  Search, 
  Key,
  MapPin, 
  Compass,
  ChevronRight, 
  ChevronLeft,
  ArrowLeft, 
  MoreVertical, 
  Flag, 
  CircleDollarSign, 
  ReceiptText,
  Wallet,
  Building,
  Palette, 
  BrainCircuit,
  Building2,
  PieChart,
  Construction,
  Home as HomeIcon,
  TrendingUp,
  TrendingDown,
  UserCircle,
  Bell,
  BellOff,
  User,
  Wand2,
  HelpCircle,
  PencilRuler,
  Wrench,
  BarChart3,
  Plus,
  Phone,
  Pencil,
  Trash2,
  Contact,
  Info,
  Activity,
  CloudLightning,
  Briefcase,
  Store,
  Archive,
  Globe,
  Map as MapIcon,
  Layers,
  MessagesSquare,
  MessageSquare,
  Check,
  Copy,
  Zap,
  Droplet,
  Wifi,
  Flame,
  Tv,
  Video,
  Camera,
  Navigation2,
  Locate,
  Minus,
  LandPlot,
  Save,
  AlertCircle,
  CheckCircle2,
  Calendar,
  CheckSquare,
  Square,
  Edit2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  FileText,
  BookOpen,
  UserPlus,
  Link,
  Smartphone,
  Image as ImageIcon,
  ExternalLink,
  X,
  Eye,
  EyeOff,
  Download,
  Upload,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Heart,
  Tag,
  Loader2,
  RefreshCw,
  ArrowDownUp,
  ArrowRightLeft,
  ArrowLeftRight,
  Maximize2,
  Sparkles,
  UserCheck,
  Lock,
  Fingerprint,
  History,
  Clock,
  ArrowUpDown,
  CreditCard,
  Banknote,
  Receipt,
  ListTodo,
  Mail,
  Milestone as MilestoneIcon,
  Play,
  LogOut,
  ShieldCheck,
  Smartphone as PhoneIcon,
  Fingerprint as BioIcon,
  FolderOpen,
  Calculator,
  Repeat,
  Scale,
  PenTool,
  Coins,
  Percent,
  Filter,
  ArrowRight,
  LineChart,
  File as FileIcon,
  Star,
  Database,
  Grid,
  List,
  ArrowUpRight,
  Sliders,
  Send,
  Hammer,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Crown,
  Radar,
  Mic,
  MicOff,
  Radio,
  Hourglass,
  FileSpreadsheet,
  FileSignature,
  Home,
  Ruler
} from 'lucide-react';
import { adService } from './services/adService';
import { AdNative } from './components/AdNative';
import { AdInterstitial } from './components/AdInterstitial';
import { PropertySlideshow } from './components/PropertySlideshow';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DesktopPropertiesView } from './components/DesktopPropertiesView';
import { GuestAdCard } from './components/GuestAdCard';
import RemindersDrawer, { NotificationItem } from './components/RemindersDrawer';
import { QuickPickDrawer, QuickPickActionType } from './components/QuickPickDrawer';
import Markdown from 'react-markdown';
import { BillingScreen } from './components/BillingScreen';
import { OnboardingTour } from './components/OnboardingTour';
import { ExpenseCSVGuideTooltip } from './components/ExpenseCSVGuideTooltip';
import { VideoTutorialModal } from './components/VideoTutorialModal';
import { FCMSettingsPanel } from './components/FCMSettingsPanel';
import { BlogsScreen } from './components/BlogsScreen';
import { BlogArticleScreen } from './components/BlogArticleScreen';
import { BlogArticle } from './data/blogData';

import { 
  Screen, 
  TransitionDirection, 
  Property, 
  Bill, 
  AppDocument, 
  SupplierFile, 
  SupplierService, 
  TenantFile, 
  Tenant, 
  AppImage, 
  MilestoneTask, 
  MilestoneReminder, 
  MilestoneExpense, 
  MilestoneContact, 
  Milestone, 
  UserProfile, 
  NavigationState, 
  CSVValidationResult, 
  DropdownOption,
  SystemAlertItem
} from './types';
export type { 
  Screen, 
  TransitionDirection, 
  Property, 
  Bill, 
  MilestoneContact, 
  MilestoneTask, 
  Tenant, 
  SupplierService, 
  UserProfile 
};

import { UnifiedDatePickerModal } from './components/UnifiedDatePickerModal';
import {
  formatToDDMMYYYY,
  getRecurringIntervalLabel,
  cleanAndParseAmount,
  parseCsvDate,
  parseCSVLine,
  getUniqueSuppliers,
  createNewSupplierFromCsv,
  validateAndParseCSV
} from './utils/csvHelpers';
import {
  getPredefinedCategoryLabel,
  PREDEFINED_PROFESSIONS_LIST,
  getPredefinedProfessionLabel,
  getProfessionIcon,
  getPredefinedCategories
} from './utils/categoryHelpers';
import {
  checkIsPremiumActive,
  checkIsPaidPremiumActive,
  hasUserEverBeenPaidPro,
  SEVEN_DAYS_TRIAL_MS,
  getContactConnectedProperties,
  getTenantPayments,
  deduplicateTenants,
  deduplicateContacts,
  getPropertyNetIncome,
  getBillOccurrences,
  getNextPaymentDate
} from './utils/tenantHelpers';
import {
  GOOGLE_MAPS_API_KEY,
  hasValidMapsKey,
  PROPERTY_COLORS,
  PropertyMarkers,
  PropertyMap,
  PreviewMap,
  PropertyMarker,
  MapSetupSplash
} from './components/PropertyMapMarkers';
import { AppLogo, AppWordmark } from './components/AppLogo';
import { SplashScreen } from './components/SplashScreen';
import { AboutScreen } from './components/AboutScreen';
import { LanguageSettingsScreen } from './components/LanguageSettingsScreen';



// --- Animation Variants ---
const variants = {
  push: {
    enter: { x: '8%', opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: '-8%', opacity: 0 }
  },
  push_back: {
    enter: { x: '-8%', opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: '8%', opacity: 0 }
  },
  slide_up: {
    enter: { y: '8%', opacity: 0 },
    center: { y: 0, opacity: 1 },
    exit: { y: '-8%', opacity: 0 }
  },
  none: {
    enter: { opacity: 0 },
    center: { opacity: 1 },
    exit: { opacity: 0 }
  }
};

// --- Main App Component ---


import { AddExpenseScreen, AddBillScreen, Dashboard, AddTaskScreen } from './components/ExpenseScreens';
import { AddNewProperty, PropertiesManager, PropertyDetail, getBillCategoryGroup, getBillCategoryLabel, ExpenseStatisticsDrawer, getPropertyCurrency, getCountryFromString, getPropertyCountry, getBillingCycleKey, getNextResetDate, checkTenantsRadarAccess } from './components/PropertyScreens';
import { PropertyPhaseView, PropertyReadyView, ManagementTab, DetailCategoryBtn } from './components/PropertyViews';
import { ToolsAIScreen } from './components/ToolsAIScreen';
import { DesignTipsScreen } from './components/DesignTipsScreen';
import { AddMilestoneScreen, MilestoneDetailScreen, AttachmentBtn, ContactRow } from './components/MilestoneScreens';
import { ContactsScreen } from './components/ContactsScreen';
import { StatsScreen } from './components/StatsScreen';
import { SuppliersServicesScreen } from './components/SuppliersServicesScreen';

import { AddTenantScreen } from './components/AddTenantScreen';

export default function App() {
  return (
    <LanguageProvider>
      <AppWrapper />
    </LanguageProvider>
  );
}

// --- Helpers and constants for tenant payment reminders ---
const WEEKDAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEKDAYS_HE = ['יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'יום שבת', 'יום ראשון'];

const getDayBefore = (day: string) => {
  const idx = WEEKDAYS_EN.indexOf(day);
  if (idx === -1) return 'Sunday';
  const prevIdx = (idx - 1 + 7) % 7;
  return WEEKDAYS_EN[prevIdx];
};

const getOrdinal = (n: number, language: string = 'en') => {
  if (language === 'he') return `${n} לחודש`;
  if (language === 'ar') return `${n} من الشهر`;
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const normalizeProperties = (props: Property[]): Property[] => {
  return props.map(p => ({
    ...p,
    bills: (p.bills || []).map(b => ({
      ...b,
      amount: typeof b.amount === 'number' && !isNaN(b.amount) ? b.amount : (parseFloat(String(b.amount || '0')) || 0)
    })),
    planningCompleted: p.planningCompleted !== undefined ? p.planningCompleted : (p.status === 'work' || p.status === 'ready'),
    workCompleted: p.workCompleted !== undefined ? p.workCompleted : (p.status === 'ready')
  }));
};

function AppWrapper() {
  // Start empty until Firebase Auth resolves the exact current user (prevents any cross-user cache flash)
  const [properties, setProperties] = useState<Property[]>([]);
  const [contacts, setContacts] = useState<MilestoneContact[]>([]);
  const [tenantsState, setTenantsState] = useState<Tenant[]>([]);

  const tenants = tenantsState;

  const setTenants = (valOrFn: Tenant[] | ((prev: Tenant[]) => Tenant[])) => {
    setTenantsState(prev => {
      const resolved = typeof valOrFn === 'function' ? valOrFn(prev) : valOrFn;
      const normalized = resolved.map(t => {
        if (!t) return t;
        const hasName = Boolean((t.firstName && t.firstName.trim()) || (t.lastName && t.lastName.trim()));
        if (hasName) return t;

        const src = t.bookingSource?.trim().toLowerCase();
        if (src === 'airbnb') return { ...t, firstName: 'AIRBNB', lastName: 'GUEST' };
        if (src === 'booking.com') return { ...t, firstName: 'BOOKING.COM', lastName: 'GUEST' };
        if (src === 'agoda') return { ...t, firstName: 'AGODA', lastName: 'GUEST' };
        return { ...t, firstName: 'GUEST', lastName: '' };
      });
      return deduplicateTenants(normalized);
    });
  };

  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
    company: '',
    image: getDefaultAvatarIcon('KeyCollect')
  });

  // Drag & drop state for properties
  const [draggedPropertyId, setDraggedPropertyId] = useState<string | null>(null);

  const handlePropertyDragStart = (e: React.DragEvent, id: string) => {
    setDraggedPropertyId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handlePropertyDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedPropertyId === null || draggedPropertyId === id) return;

    const fromIndex = properties.findIndex(p => p.id === draggedPropertyId);
    const toIndex = properties.findIndex(p => p.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(properties) as Property[];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    setProperties(reordered);
    const orderIds = reordered.map(p => p.id);
    safeLocalStorageSetItem('property_genius_properties_order', JSON.stringify(orderIds));
  };

  const handlePropertyDragEnd = () => {
    setDraggedPropertyId(null);
  };

  const handlePropertyMove = (id: string, direction: 'up' | 'down') => {
    const index = properties.findIndex(p => p.id === id);
    if (index === -1) return;
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= properties.length) return;

    const reordered = Array.from(properties) as Property[];
    const [removed] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, removed);
    
    setProperties(reordered);
    const orderIds = reordered.map(p => p.id);
    safeLocalStorageSetItem('property_genius_properties_order', JSON.stringify(orderIds));
  };

  // Drag & drop state for global contacts
  const [draggedGlobalContactId, setDraggedGlobalContactId] = useState<string | null>(null);

  const handleContactGlobalDragStart = (e: React.DragEvent, id: string) => {
    setDraggedGlobalContactId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleContactGlobalDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedGlobalContactId === null || draggedGlobalContactId === id) return;

    const fromIndex = contacts.findIndex(c => c.id === draggedGlobalContactId);
    const toIndex = contacts.findIndex(c => c.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(contacts) as MilestoneContact[];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    setContacts(reordered);
    const orderIds = reordered.map(c => c.id);
    safeLocalStorageSetItem('property_genius_contacts_order', JSON.stringify(orderIds));
  };

  const handleContactGlobalDragEnd = () => {
    setDraggedGlobalContactId(null);
  };

  const handleContactGlobalMove = (id: string, direction: 'up' | 'down') => {
    const index = contacts.findIndex(c => c.id === id);
    if (index === -1) return;
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= contacts.length) return;

    const reordered = Array.from(contacts) as MilestoneContact[];
    const [removed] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, removed);
    
    setContacts(reordered);
    const orderIds = reordered.map(c => c.id);
    safeLocalStorageSetItem('property_genius_contacts_order', JSON.stringify(orderIds));
  };

  const [suppliers, setSuppliers] = useState<SupplierService[]>([]);

  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedBlogArticle, setSelectedBlogArticle] = useState<BlogArticle | null>(null);
  const [viewPhase, _setViewPhase] = useState<'planning' | 'work' | 'ready' | null>(null);
  const setViewPhase = (phase: 'planning' | 'work' | 'ready' | null | ((prev: 'planning' | 'work' | 'ready' | null) => 'planning' | 'work' | 'ready' | null)) => {
    _setViewPhase(prev => {
      const nextPhase = typeof phase === 'function' ? phase(prev) : phase;
      logAnalyticsEvent('change_property_phase', { phase: nextPhase || 'none', property_id: selectedProperty?.id || 'none' });
      return nextPhase;
    });
  };
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isUserDataLoading, setIsUserDataLoading] = useState<boolean>(false);
  const loadedUserIdRef = useRef<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [globalToast, setGlobalToast] = useState<{ message: string; type: 'success' | 'err' | 'info' } | null>(null);
  const triggerGlobalToast = (message: string, type: 'success' | 'err' | 'info' = 'info') => {
    setGlobalToast({ message, type });
    setTimeout(() => {
      setGlobalToast(null);
    }, 4500);
  };
  const [contactToEdit, setContactToEdit] = useState<MilestoneContact | null>(null);
  const [billToEdit, setBillToEdit] = useState<Bill | null>(null);
  const prevIsAuthenticatedRef = useRef<boolean | null>(null);
  const hasRunCompressionRef = useRef(false);

  const initialOnboardingHandoff = useMemo(() => {
    if (typeof window === 'undefined') return { openFirstProperty: false, token: null as string | null };
    try {
      const params = new URLSearchParams(window.location.search);
      const pathname = window.location.pathname.toLowerCase();
      const openFirstProperty =
        params.get('onboarding') === 'first-property' ||
        pathname.includes('/create-account/open-first-property');
      const rawToken = (params.get('handoff') || params.get('token') || '').trim();
      const validToken = /^[a-f0-9]{16,64}$/i.test(rawToken) ? rawToken.toLowerCase() : null;
      return { openFirstProperty, token: validToken };
    } catch {
      return { openFirstProperty: false, token: null as string | null };
    }
  }, []);

  const [nav, setNav] = useState<NavigationState>({
    currentScreen: initialOnboardingHandoff.openFirstProperty ? 'auth' : 'splash',
    lastScreen: null,
    direction: 'none'
  });

  const [screenHistory, setScreenHistory] = useState<Screen[]>([
    initialOnboardingHandoff.openFirstProperty ? 'auth' : 'splash'
  ]);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSignUpOnboardingActive, setIsSignUpOnboardingActive] = useState(
    initialOnboardingHandoff.openFirstProperty
  );
  const [onboardingHandoffToken, setOnboardingHandoffToken] = useState<string | null>(
    initialOnboardingHandoff.token
  );
  const isSignUpOnboardingActiveRef = useRef(initialOnboardingHandoff.openFirstProperty);
  const onboardingPropertyRef = useRef<Property | null>(null);
  const setSignUpOnboardingActive = (active: boolean) => {
    const wasActive = isSignUpOnboardingActiveRef.current;
    isSignUpOnboardingActiveRef.current = active;
    setIsSignUpOnboardingActive(active);
    if (!active) {
      const tokenToClear = onboardingHandoffToken;
      setOnboardingHandoffToken(null);
      if (wasActive || tokenToClear) {
        const clearUrl = tokenToClear
          ? `/api/create-account/clear-draft?token=${encodeURIComponent(tokenToClear)}`
          : '/api/create-account/clear-draft';
        fetch(clearUrl, { method: 'POST', credentials: 'include' }).catch(() => {});
      }
    }
  };

  // Strip onboarding handoff query params after capturing them so later reloads behave normally
  useEffect(() => {
    if (initialOnboardingHandoff.openFirstProperty && typeof window !== 'undefined') {
      try {
        window.history.replaceState({}, document.title, '/');
      } catch {}
    }
  }, [initialOnboardingHandoff.openFirstProperty]);
  const [isVideoTutorialOpen, setIsVideoTutorialOpen] = useState(false);
  const [viewStatsRevenueDetails, setViewStatsRevenueDetails] = useState(false);
  const [scrollStatsToBottom, setScrollStatsToBottom] = useState(false);

  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  const isPro = checkIsPremiumActive(userProfile, sevenDaysTrialEnabled);
  const adFreeFirstWeek = useAdFreeFirstWeek();
  const realPropertiesCount = useMemo(
    () => properties.filter((p) => !isDemoPropertyItem(p)).length,
    [properties]
  );

  const isGuestUser = Boolean(
    auth?.currentUser?.isAnonymous ||
    userProfile?.isGuest ||
    userProfile?.email === 'guest@propertygenius.ai' ||
    auth?.currentUser?.email === 'guest@propertygenius.ai' ||
    (auth?.currentUser && !auth.currentUser.email)
  );

  // Sync ad eligibility context (Task 3.1: no ads until >= 2 real properties or >= 7 days)
  useEffect(() => {
    const uid = auth?.currentUser?.uid || 'guest';
    const firstSeenKey = `pg_first_seen_at_${uid}`;
    let firstSeenMs = Date.now();
    const storedFirstSeen = safeLocalStorageGetItem(firstSeenKey) || safeLocalStorageGetItem('pg_first_seen_at');
    if (storedFirstSeen && !isNaN(Number(storedFirstSeen))) {
      firstSeenMs = Number(storedFirstSeen);
    } else if (auth?.currentUser?.metadata?.creationTime) {
      const createdMs = Date.parse(auth.currentUser.metadata.creationTime);
      if (!isNaN(createdMs)) firstSeenMs = createdMs;
    }
    safeLocalStorageSetItem(firstSeenKey, String(firstSeenMs));

    adService.setEligibilityContext({
      isPremium: isPro,
      realPropertyCount: realPropertiesCount,
      firstSeenAtMs: firstSeenMs,
      adFreeFirstWeek,
    });

    // Section 6: Record day_1_return and day_7_return retention events & returning session flag
    if (isAuthenticated && !isGuestUser && uid !== 'guest') {
      safeLocalStorageSetItem('pg_has_previous_session', 'true');
      const elapsedMs = Date.now() - firstSeenMs;
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;
      const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;
      if (elapsedMs >= ONE_DAY_MS && safeLocalStorageGetItem(`pg_day_1_return_${uid}`) !== 'true') {
        safeLocalStorageSetItem(`pg_day_1_return_${uid}`, 'true');
        logAnalyticsEvent('day_1_return', { real_property_count: realPropertiesCount });
      }
      if (elapsedMs >= SEVEN_DAYS_MS && safeLocalStorageGetItem(`pg_day_7_return_${uid}`) !== 'true') {
        safeLocalStorageSetItem(`pg_day_7_return_${uid}`, 'true');
        logAnalyticsEvent('day_7_return', { real_property_count: realPropertiesCount });
      }
    }
  }, [isPro, realPropertiesCount, adFreeFirstWeek, isAuthenticated, isGuestUser]);

  const isAdVisible = !isPro && adService.isAdEligible();

  // Ensure eligible NEW free users (never upgraded to PRO) have a persisted trialStartDate when 'seven_days_trial' is true
  useEffect(() => {
    if (!sevenDaysTrialEnabled || !isAuthenticated || !currentUserId || isUserDataLoading) return;
    if (userProfile.subscriptionTier === 'premium' || userProfile.trialStartDate || hasUserEverBeenPaidPro(userProfile)) return;
    const trialKey = `pg_trial_start_${currentUserId}`;
    const existing = safeLocalStorageGetItem(trialKey);
    const creationTime = auth?.currentUser?.metadata?.creationTime;
    const createdMs = creationTime ? Date.parse(creationTime) : NaN;
    const isNewAccount = isGuestUser || (!isNaN(createdMs) && Date.now() - createdMs < SEVEN_DAYS_TRIAL_MS);
    if (!existing && !isNewAccount) return;
    const resolvedStart = existing || (!isNaN(createdMs) ? new Date(createdMs).toISOString() : new Date().toISOString());
    safeLocalStorageSetItem(trialKey, resolvedStart);
    setUserProfile(prev => {
      if (prev.trialStartDate || hasUserEverBeenPaidPro(prev)) return prev;
      const updated = { ...prev, trialStartDate: resolvedStart };
      safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));
      return updated;
    });
    if (!isGuestUser) {
      saveUserProfile(currentUserId, { ...userProfile, trialStartDate: resolvedStart }).catch(() => {});
    }
  }, [sevenDaysTrialEnabled, isAuthenticated, currentUserId, isUserDataLoading, userProfile.subscriptionTier, userProfile.trialStartDate, userProfile.hasEverBeenPro, isGuestUser]);

  const showOnboardingDemoProperty = useShowOnboardingDemoProperty();

  // Monitor Firebase Remote Config 'show_onboarding_demo_property'
  useEffect(() => {
    const currentUid = auth?.currentUser?.uid || 'guest';
    if (!showOnboardingDemoProperty) {
      // If remote config flag is false, remove demo property from state, storage, and database
      setProperties(prev => {
        const hasDemo = prev.some(p => isDemoPropertyItem(p));
        if (!hasDemo) return prev;
        const cleaned = prev.filter(p => !isDemoPropertyItem(p));
        safeLocalStorageSetItem('property_genius_data', JSON.stringify(cleaned));
        return cleaned;
      });
      if (auth?.currentUser?.uid) {
        deleteProperty(getDemoPropertyId(auth.currentUser.uid)).catch(() => {});
        deleteProperty(getDemoPropertyId('guest')).catch(() => {});
      }
    } else {
      // When showOnboardingDemoProperty is true, ensure demo property is visible for new users / guests
      setProperties(prev => {
        const resolved = resolvePropertiesWithDemo(prev, currentUid, isGuestUser, true);
        if (resolved.length !== prev.length || (resolved.length > 0 && prev.length === 0)) {
          safeLocalStorageSetItem('property_genius_data', JSON.stringify(resolved));
          if (isAuthenticated && auth?.currentUser?.uid && !isGuestUser) {
            const demoProp = resolved.find(p => isDemoPropertyItem(p));
            if (demoProp) {
              saveProperty(auth.currentUser.uid, demoProp).catch(() => {});
            }
          }
          return normalizeProperties(resolved);
        }
        return prev;
      });
    }
  }, [showOnboardingDemoProperty, isAuthenticated, isGuestUser, userProfile?.demoPropertyDeleted]);

  const [guestModal, setGuestModal] = useState<{
    show: boolean;
    title: string;
    message: string;
  }>({
    show: false,
    title: '',
    message: '',
  });

  const triggerGuestNotice = (actionType: 'upgrade' | 'save_property') => {
    if (actionType === 'upgrade') {
      setGuestModal({
        show: true,
        title: language === 'he' ? 'הרשמה נדרשת לשדרוג מנוי' : 'Sign Up / Log In Required',
        message: language === 'he'
          ? 'אתה מחובר במצב אורח. כדי לשדרג לתוכנית PRO ולהישאר עם מנוי פעיל בחשבונך, יש להירשם או להתחבר.'
          : 'You are currently using KeyCollect in Guest Mode. Upgrading to KeyCollect PRO requires an account. Please sign up or log in to upgrade your subscription.'
      });
    } else {
      setGuestModal({
        show: true,
        title: language === 'he' ? 'הרשמה נדרשת לשמירת נכס' : 'Sign Up / Log In Required',
        message: language === 'he'
          ? 'אתה מחובר במצב אורח. כדי ליצור ולשמור נכסים בתיק הענן שלך, יש להירשם או להתחבר למערכת.'
          : 'You are currently using KeyCollect in Guest Mode. Creating and saving properties requires an account. Please sign up or log in to save properties to your cloud portfolio.'
      });
    }
  };

  const [upgradeModal, setUpgradeModal] = useState<{ show: boolean; title: string; message: string }>({
    show: false,
    title: '',
    message: '',
  });

  const checkAndIncrementToolUsage = (toolName: 'AI Chatbot' | 'AI Portfolio Assistant' | 'Service Radar') => {
    const limit = isPro ? 15 : 3;
    const date = new Date();
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const userKey = userProfile?.email || 'guest';
    const storageKey = toolName === 'Service Radar' 
      ? `pg_usage_${userKey}_${yearMonth}_service_radar` 
      : `pg_usage_${userKey}_${yearMonth}_tools`;
    
    const currentUsageStr = localStorage.getItem(storageKey);
    const currentUsage = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
    
    if (currentUsage >= limit) {
      setUpgradeModal({
        show: true,
        title: language === 'he' ? `הגעת למכסה החודשית של מנוי ${isPro ? 'PRO' : 'FREE'}` : `Reached ${isPro ? 'PRO' : 'FREE'} Monthly Limit`,
        message: language === 'he' 
          ? `הגעת למכסה של ${limit} שימושים בחודש זה עבור כלי ה-${toolName}. ${isPro ? 'להרחבת המכסה או לכל שאלה, ניתן לפנות לתמיכה.' : 'שדרג לתוכנית PRO עכשיו כדי ליהנות מ-15 שימושים בחודש ועוד המון כלים מתקדמים!'}`
          : `You have reached the maximum allowed ${limit} monthly runs for ${toolName} on our ${isPro ? 'PRO' : 'FREE'} plan. ${isPro ? 'Contact premium customer support or update your billing cycle to request higher quotas.' : 'Upgrade to KeyCollect PRO now to dynamically expand your limits to 15 usages/month, and completely remove all ads!'}`,
      });
      return false;
    }
    
    return true;
  };

  // Guided Tour Wizard: Triggered ONLY under the 3 strictly allowed use cases:
  // 1. New users (first time after signup)
  // 2. Guest users (first time entering as guest)
  // 3. User manually clicks on the 'START GUIDED TOUR' button on the 'Support Center' page
  // Never triggered for returning users logging in, and never re-triggered unexpectedly during navigation.
  const hasEvaluatedTourTriggerRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) {
      hasEvaluatedTourTriggerRef.current = false;
      return;
    }

    // Do not run the legacy guided tour while the new Sign-Up onboarding wizard is active
    if (isSignUpOnboardingActive || isSignUpOnboardingActiveRef.current) return;

    // Only evaluate once when user lands on home/dashboard after authentication
    if (hasEvaluatedTourTriggerRef.current) return;
    if (nav.currentScreen !== 'dashboard' && nav.currentScreen !== 'manager') return;

    const currentUser = auth.currentUser;
    const isGuest = Boolean(
      isGuestUser ||
      currentUser?.isAnonymous ||
      !currentUser?.email ||
      userProfile?.isGuest ||
      userProfile?.email === 'guest@propertygenius.ai' ||
      currentUser?.email === 'guest@propertygenius.ai'
    );
    const userUid = currentUser?.uid;

    // Use Case 2: Guest users (first time entering as guest)
    if (isGuest) {
      hasEvaluatedTourTriggerRef.current = true;
      const guestAlreadyCompleted = safeLocalStorageGetItem('property_genius_onboarding_guest_completed') === 'true';
      const guestTourPending = safeLocalStorageGetItem('pg_guest_tour_pending') === 'true';

      if (guestTourPending || !guestAlreadyCompleted) {
        safeLocalStorageRemoveItem('pg_guest_tour_pending');
        safeLocalStorageSetItem('property_genius_onboarding_guest_completed', 'true');
        setIsOnboardingOpen(true);
      }
      return;
    }

    // Use Case 1: New users (first time after signup)
    if (userUid) {
      hasEvaluatedTourTriggerRef.current = true;
      const isNewUserPending = 
        safeLocalStorageGetItem(`pg_new_user_tour_pending_${userUid}`) === 'true' ||
        safeLocalStorageGetItem(`pg_just_signed_up_${userUid}`) === 'true';

      const userAlreadyCompleted = 
        safeLocalStorageGetItem(`property_genius_onboarding_${userUid}_completed`) === 'true' ||
        (userProfile?.email && safeLocalStorageGetItem(`property_genius_onboarding_${userProfile.email}_completed`) === 'true');

      if (isNewUserPending && !userAlreadyCompleted) {
        // Trigger tour ONLY for genuine first-time signup
        safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${userUid}`);
        safeLocalStorageRemoveItem(`pg_just_signed_up_${userUid}`);
        safeLocalStorageSetItem(`property_genius_onboarding_${userUid}_completed`, 'true');
        if (userProfile?.email) {
          safeLocalStorageSetItem(`property_genius_onboarding_${userProfile.email}_completed`, 'true');
        }
        setIsOnboardingOpen(true);
      } else {
        // Returning user logging in: ensure completed flag is set so tour never pops unexpectedly
        safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${userUid}`);
        safeLocalStorageRemoveItem(`pg_just_signed_up_${userUid}`);
        if (!userAlreadyCompleted) {
          safeLocalStorageSetItem(`property_genius_onboarding_${userUid}_completed`, 'true');
          if (userProfile?.email) {
            safeLocalStorageSetItem(`property_genius_onboarding_${userProfile.email}_completed`, 'true');
          }
        }
      }
    }
  }, [isAuthenticated, nav.currentScreen, isGuestUser, userProfile?.email, isSignUpOnboardingActive]);

  // Initialize Ad Service
  useEffect(() => {
    adService.initialize('YOUR_APPLOVIN_SDK_KEY');
  }, []);

  // Proactive Auto-Compression of pre-existing local storage data to fix oversized payloads on boot
  useEffect(() => {
    if (hasRunCompressionRef.current) return;
    
    const compressLocalDataOnBoot = async () => {
      try {
        if (properties && properties.length > 0) {
          let hasLargeImages = false;
          const optimizedProps = await Promise.all(
            properties.map(async (p) => {
              const cleaned = await compressObjectImages(p);
              if (JSON.stringify(cleaned) !== JSON.stringify(p)) {
                hasLargeImages = true;
                return cleaned;
              }
              return p;
            })
          );
          if (hasLargeImages) {
            console.log("[SaaS Cloud Engine] Found and compressed pre-existing oversized local properties.");
            hasRunCompressionRef.current = true;
            setProperties(optimizedProps);
          }
        }
      } catch (err) {
        console.warn("[SaaS Cloud Engine] Initial local property compression skipped:", err);
      }
    };
    compressLocalDataOnBoot();
  }, [properties]);

  const clearSharedLocalCache = () => {
    [
      'property_genius_data',
      'property_genius_data_backup',
      'property_genius_tenants',
      'property_genius_tenants_backup',
      'property_genius_contacts',
      'property_genius_contacts_backup',
      'property_genius_suppliers',
      'property_genius_suppliers_backup',
      'property_genius_standalone_files',
      'property_genius_user_email',
      'user_email',
    ].forEach((key) => safeLocalStorageRemoveItem(key));
  };

  // Firebase Auth Listener with Immediate User Data Isolation
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setCurrentUserId(user.uid);
        googleMailMcpService.setUser(user.uid, user.email || '');
        if (loadedUserIdRef.current !== user.uid) {
          console.log(`[SaaS Security Guard] User authenticated: ${user.email || 'guest'} (${user.uid}). Synchronizing portfolio from Firestore.`);
          const prevUid = loadedUserIdRef.current;
          loadedUserIdRef.current = user.uid;
          setIsUserDataLoading(true);

          if (prevUid && prevUid !== user.uid) {
            clearSharedLocalCache();
          }

          setSelectedProperty(null);
          setEditingProperty(null);
          setProperties([]);
          setTenants([]);
          setContacts([]);
          setSuppliers([]);

          // 1. Fast UID-scoped local cache fill so state is primed instantly if available for this exact UID
          try {
            purgeMockDataFromStorage();
            const recovered = recoverUserData(user.uid, user.email || undefined);
            if (recovered && recovered.properties.length > 0) {
              setProperties(normalizeProperties(recovered.properties));
              setTenants(recovered.tenants || []);
              setContacts(recovered.contacts || []);
              setSuppliers(recovered.suppliers || []);
            } else {
              const isGuest = user.uid === 'guest-demo-user-123' || user.isAnonymous || !user.email;
              const resolved = resolvePropertiesWithDemo([], user.uid, isGuest, getShowOnboardingDemoProperty());
              setProperties(normalizeProperties(resolved));
              setTenants(recovered?.tenants || []);
              setContacts(recovered?.contacts || []);
              setSuppliers(recovered?.suppliers || []);
            }
          } catch (e) {
            console.warn("Could not handle local user data recovery on auth load:", e);
            const isGuest = user.uid === 'guest-demo-user-123' || user.isAnonymous || !user.email;
            const resolved = resolvePropertiesWithDemo([], user.uid, isGuest, getShowOnboardingDemoProperty());
            setProperties(normalizeProperties(resolved));
            setTenants([]);
            setContacts([]);
            setSuppliers([]);
          }

          // 2. Automatically fetch user's genuine data from Firestore in background
          (async () => {
            try {
              const isGuest = user.uid === 'guest-demo-user-123' || user.isAnonymous || !user.email;
              if (!isGuest && user.email) {
                try {
                  await migrateLegacyUserDataByEmail(user.uid, user.email);
                } catch {}
              }

              const fetchPromise = Promise.all([
                getProperties(user.uid, user.email || undefined),
                getTenants(user.uid, user.email || undefined),
                getContacts(user.uid, user.email || undefined),
                getSuppliers(user.uid, user.email || undefined)
              ]);
              const timeoutPromise = new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('Sync timeout')), 25000)
              );
              const [cloudProps, cloudTenantsList, cloudContactsList, cloudSuppliersList] = await Promise.race([fetchPromise, timeoutPromise]);

              let realProps = (cloudProps || []).filter(p => !isSampleMockProperty(p));
              const realNonDemoProps = realProps.filter(p => !isDemoPropertyItem(p));
              if (!getShowOnboardingDemoProperty() || realNonDemoProps.length > 0) {
                realProps.filter(p => isDemoPropertyItem(p)).forEach(dp => {
                  deleteProperty(dp.id).catch(() => {});
                });
                realProps = realNonDemoProps;
              }
              const realTenants = (cloudTenantsList || []).filter(t => !isSampleMockProperty(t));
              const realContacts = deduplicateContacts((cloudContactsList || []).filter(c => !isSampleMockProperty(c)));
              const realSuppliers = getUniqueSuppliers((cloudSuppliersList || []).filter(s => !isSampleMockProperty(s)));

              // Proactively clean up any sample/mock tenants or properties that were previously seeded to Firestore
              (cloudTenantsList || []).forEach(ct => {
                if (isSampleMockProperty(ct)) {
                  console.log(`[SaaS Cleanup] Removing sample mock tenant from Firestore: ${ct.id}`);
                  deleteTenant(ct.id).catch(() => {});
                }
              });
              (cloudProps || []).forEach(cp => {
                if (isSampleMockProperty(cp)) {
                  deleteProperty(cp.id).catch(() => {});
                }
              });
              (cloudContactsList || []).forEach(cc => {
                if (isSampleMockProperty(cc)) {
                  deleteContact(cc.id, cc.email, user.uid).catch(() => {});
                }
              });
              // Proactively delete any duplicate contact documents from Firestore
              if ((cloudContactsList || []).length > realContacts.length) {
                const keptIds = new Set(realContacts.map(c => c.id));
                (cloudContactsList || []).forEach(cc => {
                  if (!keptIds.has(cc.id) && !isSampleMockProperty(cc)) {
                    deleteContact(cc.id, cc.email, user.uid).catch(() => {});
                  }
                });
              }

              console.log(`[SaaS Cloud Sync] Automatically loaded ${realProps.length} properties, ${realTenants.length} tenants, ${realContacts.length} contacts from Firestore for ${user.email}`);

              // Sort properties by user custom order if saved
              let sortedProps = [...realProps];
              try {
                const savedOrder = safeLocalStorageGetItem(`property_genius_properties_order_${user.uid}`);
                if (savedOrder) {
                  const orderIds = JSON.parse(savedOrder) as string[];
                  sortedProps.sort((a, b) => {
                    const idxA = orderIds.indexOf(a.id);
                    const idxB = orderIds.indexOf(b.id);
                    if (idxA === -1 && idxB === -1) return 0;
                    if (idxA === -1) return 1;
                    if (idxB === -1) return -1;
                    return idxA - idxB;
                  });
                }
              } catch {}

              // Merge any property freshly created during the Sign-Up onboarding wizard so cloud sync never drops it
              const pendingOnboardingProp = onboardingPropertyRef.current;
              if (
                pendingOnboardingProp &&
                (!pendingOnboardingProp.ownerId || pendingOnboardingProp.ownerId === user.uid || pendingOnboardingProp.ownerId === 'local')
              ) {
                const alreadyInSorted = sortedProps.some(p => p.id === pendingOnboardingProp.id);
                if (!alreadyInSorted) {
                  sortedProps = [
                    { ...pendingOnboardingProp, ownerId: user.uid },
                    ...sortedProps.filter(p => !isDemoPropertyItem(p)),
                  ];
                }
              }

              const resolvedProps = resolvePropertiesWithDemo(sortedProps, user.uid, isGuest, getShowOnboardingDemoProperty());
              if (!isGuest && resolvedProps.length > sortedProps.length) {
                const demoProp = resolvedProps.find(p => isDemoPropertyItem(p));
                if (demoProp) {
                  saveProperty(user.uid, demoProp).catch(() => {});
                }
              }

              setProperties(normalizeProperties(resolvedProps));
              setTenants(realTenants);
              setContacts(realContacts);
              setSuppliers(realSuppliers);

              // Cache user-isolated data strictly under this user's UID
              safeLocalStorageSetItem(`property_genius_data_${user.uid}`, JSON.stringify(resolvedProps));
              safeLocalStorageSetItem(`property_genius_tenants_${user.uid}`, JSON.stringify(realTenants));
              safeLocalStorageSetItem(`property_genius_contacts_${user.uid}`, JSON.stringify(realContacts));
              safeLocalStorageSetItem(`property_genius_suppliers_${user.uid}`, JSON.stringify(realSuppliers));

              // Cross-environment SaaS Sync: Upload only standalone files explicitly owned by this user
              try {
                const rawLocalFiles = safeLocalStorageGetItem(`property_genius_standalone_files_${user.uid}`);
                if (rawLocalFiles) {
                  const parsed = JSON.parse(rawLocalFiles);
                  if (Array.isArray(parsed) && parsed.length > 0) {
                    for (const localFile of parsed) {
                      if (!localFile?.ownerId || localFile.ownerId === user.uid) {
                        saveStandaloneFile(user.uid, user.email || '', localFile).catch(() => {});
                      }
                    }
                  }
                }
              } catch {}
            } catch (err) {
              console.warn("[SaaS Cloud Sync] Firestore auto-sync notice:", err);
            } finally {
              // Only after data is fetched from Firestore (or fallback), allow dashboard to show
              setIsUserDataLoading(false);
            }
          })();
        }

        // Sync profile from firebase user with strict data isolation
        const storedTrialStart = safeLocalStorageGetItem(`pg_trial_start_${user.uid}`) || '';
        const storedHadPro = safeLocalStorageGetItem(`pg_had_pro_${user.uid}`) === 'true';
        if (user.isAnonymous || !user.email) {
          const guestTrialStart = storedHadPro
            ? ''
            : (storedTrialStart || (getSevenDaysTrial() ? new Date().toISOString() : ''));
          if (guestTrialStart) {
            safeLocalStorageSetItem(`pg_trial_start_${user.uid}`, guestTrialStart);
          }
          setUserProfile({
            name: 'Guest Explorer',
            email: '',
            phone: '',
            company: '',
            image: getDefaultAvatarIcon('Guest Explorer'),
            subscriptionTier: 'free',
            subscriptionRenewalDate: '',
            subscriptionCancelled: false,
            subscriptionStartDate: '',
            subscriptionIsSandbox: false,
            hasEverBeenPro: storedHadPro || undefined,
            trialStartDate: guestTrialStart || undefined,
          });
        } else {
          const providerDisplayName = (user.providerData || [])
            .map((p) => (p?.displayName || '').trim())
            .find((n) => n && !n.includes('@') && n.toLowerCase() !== 'registered user' && n.toLowerCase() !== 'guest explorer');
          const cachedName = (safeLocalStorageGetItem(`kc_user_display_name_${user.uid}`) || '').trim();
          setUserProfile(prev => {
            const prevValidName =
              prev.name &&
              !prev.name.includes('@') &&
              prev.name.toLowerCase() !== 'registered user' &&
              prev.name.toLowerCase() !== 'guest explorer'
                ? prev.name.trim()
                : '';
            const resolvedName =
              (user.displayName && !user.displayName.includes('@') ? user.displayName.trim() : '') ||
              providerDisplayName ||
              prevValidName ||
              cachedName ||
              user.email?.split('@')[0] ||
              'Registered User';
            if (resolvedName && resolvedName !== 'Registered User' && !resolvedName.includes('@')) {
              safeLocalStorageSetItem(`kc_user_display_name_${user.uid}`, resolvedName);
            }
            return {
              ...prev,
              name: resolvedName,
              email: user.email,
              image: getDefaultAvatarIcon(resolvedName || user.email, user.photoURL),
              hasEverBeenPro: storedHadPro || prev.hasEverBeenPro,
              trialStartDate: storedHadPro ? undefined : (storedTrialStart || prev.trialStartDate),
            };
          });
        }
      } else {
        setIsAuthenticated(false);
        setCurrentUserId(null);
        loadedUserIdRef.current = null;
        setIsUserDataLoading(false);
        clearSharedLocalCache();
        setProperties([]);
        setTenants([]);
        setContacts([]);
        setSuppliers([]);
        setSelectedProperty(null);
        setEditingProperty(null);
        setUserProfile({
          name: '',
          email: '',
          phone: '',
          company: '',
          image: getDefaultAvatarIcon('KeyCollect'),
          subscriptionTier: 'free',
          subscriptionRenewalDate: '',
          subscriptionCancelled: false,
          subscriptionStartDate: '',
          subscriptionIsSandbox: false,
        });
        googleMailMcpService.setUser(null, null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Strict route guard to prevent accessing any pages if user is logged out
  useEffect(() => {
    if (!authLoading && !isAuthenticated && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth') {
      navigate('auth', 'none');
    }
  }, [authLoading, isAuthenticated, nav.currentScreen]);

  // Immediate automatic routing to dashboard as soon as user is authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && nav.currentScreen === 'auth' && !isSignUpOnboardingActive && !isSignUpOnboardingActiveRef.current) {
      navigate('dashboard', 'push');
    }
  }, [authLoading, isAuthenticated, nav.currentScreen, isSignUpOnboardingActive]);

  // Deep-Link Parameter Routing with Authentication Security Check
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      if (window.location.pathname.toLowerCase().includes('/blogs') || window.location.hash.toLowerCase().includes('/blogs')) {
        navigate('blogs', 'none');
        return;
      }
      if (window.location.pathname.toLowerCase().includes('/guides') || window.location.hash.toLowerCase().includes('/guides')) {
        navigate('guides', 'none');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const screen = params.get('screen');
      const propertyId = params.get('propertyId');
      const tab = params.get('tab');

      if (screen) {
        let routed = false;
        if (screen === 'detail' && propertyId) {
          if (properties && properties.length > 0) {
            const prop = properties.find(p => p.id === propertyId);
            if (prop) {
              setSelectedProperty(prop);
              if (tab) {
                setActiveDetailTab(tab);
              }
              navigate('detail', 'none');
              routed = true;
            }
          }
        } else if (['manager', 'dashboard', 'settings', 'tools', 'stats', 'contacts', 'notifications', 'general', 'advanced', 'support', 'about', 'guides', 'blogs'].includes(screen)) {
          navigate(screen as any, 'none');
          routed = true;
        }

        if (routed) {
          // Clean the parameters from URL so refreshes don't re-trigger navigation
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    }
  }, [authLoading, isAuthenticated, properties]);

  // Keep selectedProperty synchronized with the latest data from the properties list (real-time snapshot updates)
  useEffect(() => {
    if (selectedProperty) {
      const currentVersion = properties.find(p => p.id === selectedProperty.id);
      if (currentVersion) {
        const currentVersionStr = JSON.stringify(currentVersion);
        const selectedPropertyStr = JSON.stringify(selectedProperty);
        if (currentVersionStr !== selectedPropertyStr) {
          console.log("[SaaS Real-time Sync] Syncing active selectedProperty with latest real-time data...");
          setSelectedProperty(currentVersion);
        }
      }
    }
  }, [properties, selectedProperty]);

  // Sandbox Security & Data Isolation: Sweep memory/cache only when auth transitions from fully authenticated to unauthenticated (logout)
  useEffect(() => {
    if (!authLoading) {
      if (prevIsAuthenticatedRef.current === true && !isAuthenticated) {
        console.log("[SaaS Cloud Engine] User logged out. Resetting portfolio state.");
        clearSharedLocalCache();
        setProperties([]);
        setTenants([]);
        setContacts([]);
        setSuppliers([]);
        setSelectedProperty(null);
        setEditingProperty(null);
        setViewPhase(null);
        setUserProfile({
          name: '',
          email: '',
          phone: '',
          company: '',
          image: getDefaultAvatarIcon('KeyCollect')
        });
      }
      prevIsAuthenticatedRef.current = isAuthenticated;
    }
  }, [authLoading, isAuthenticated]);

  // SaaS Real-Time Bidirectional Cloud Sync & Seeding Engine (onSnapshot)
  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !auth?.currentUser?.uid) return;
    const userId = auth.currentUser.uid;
    const isGuestUser = userId === 'guest-demo-user-123' || auth.currentUser?.isAnonymous || !auth.currentUser?.email;

    if (isGuestUser) {
      console.log("[SaaS Cloud Engine] Guest session active. Retaining local-first offline state.");
      setIsSyncing(false);
      setIsUserDataLoading(false);
      if (getShowOnboardingDemoProperty()) {
        setProperties(prev => {
          const resolved = resolvePropertiesWithDemo(prev, 'guest', true, true);
          if (resolved.length !== prev.length || (resolved.length > 0 && prev.length === 0)) {
            safeLocalStorageSetItem('property_genius_data', JSON.stringify(resolved));
            return normalizeProperties(resolved);
          }
          return prev;
        });
      }
      return;
    }

    setIsSyncing(true);
    console.log("[SaaS Cloud Engine] Triggering real-time properties, tenants, contacts, and services database sync...");

    const userEmail = auth.currentUser?.email || '';
    let migrationSettled = !userEmail;

    // 1. Snapshot Listener for Properties (direct equality query for strict Firestore rules alignment)
    const qProps = query(collection(db, 'properties'), where('ownerId', '==', userId));
    const unsubscribeProperties = onSnapshot(qProps, (snapshot) => {
      if (!active) return;
      const list: Property[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data() as Property;
        list.push({
          ...data,
          id: data.id || docSnap.id,
          firestoreDocId: docSnap.id,
        });
      });
      // Safety filter: ensure properties strictly belong to this exact userId and are not mock items
      let genuineProps = list.filter(p => !isSampleMockProperty(p) && (p.ownerId === userId || (!p.ownerId && (p as any).userId === userId)));
      const realNonDemoProps = genuineProps.filter(p => !isDemoPropertyItem(p));
      if (!getShowOnboardingDemoProperty() || realNonDemoProps.length > 0) {
        const demoProps = genuineProps.filter(p => isDemoPropertyItem(p));
        demoProps.forEach(dp => {
          deleteProperty(dp.id).catch(() => {});
        });
        genuineProps = realNonDemoProps;
      }
      console.log(`[SaaS Real-time Sync] Real properties updated (${genuineProps.length} item(s)) for ${userEmail || userId}`);
      let sortedList = [...genuineProps];
      try {
        const savedOrder = safeLocalStorageGetItem(`property_genius_properties_order_${userId}`);
        if (savedOrder) {
          const orderIds = JSON.parse(savedOrder) as string[];
          sortedList.sort((a, b) => {
            const idxA = orderIds.indexOf(a.id);
            const idxB = orderIds.indexOf(b.id);
            if (idxA === -1 && idxB === -1) return 0;
            if (idxA === -1) return 1;
            if (idxB === -1) return -1;
            return idxA - idxB;
          });
        }
      } catch (e) {
        console.warn("Error sorting properties:", e);
      }

      // Only resolve onboarding demo property AFTER legacy migration check has settled
      let targetList = sortedList;
      if (migrationSettled && sortedList.length === 0 && getShowOnboardingDemoProperty()) {
        const isDemoDeleted = safeLocalStorageGetItem(`demo_property_deleted_${userId}`) === 'true';
        if (!isDemoDeleted) {
          targetList = resolvePropertiesWithDemo(sortedList, userId, false, true);
          if (targetList.length > sortedList.length) {
            const demoProp = targetList.find(p => isDemoPropertyItem(p));
            if (demoProp) {
              saveProperty(userId, demoProp).catch(() => {});
            }
          }
        }
      }

      setProperties(prevProps => {
        // Preserve any active local attachment URLs so cloud echoes don't clear them
        const mergedList = targetList.map(newP => {
          const oldP = prevProps.find(p => p.id === newP.id);
          if (!oldP) return newP;
          return {
            ...newP,
            bills: (newP.bills || []).map(newB => {
              const oldB = (oldP.bills || []).find(b => b.id === newB.id);
              if (!oldB || !oldB.attachments) return newB;
              return {
                ...newB,
                attachments: (newB.attachments || []).map(newAtt => {
                  if (newAtt.url && newAtt.url.trim() !== '') return newAtt;
                  const oldAtt = oldB.attachments?.find(a => a.id === newAtt.id || a.name === newAtt.name);
                  if (oldAtt && oldAtt.url) {
                    return { ...newAtt, url: oldAtt.url };
                  }
                  return newAtt;
                })
              };
            }),
            milestones: (newP.milestones || []).map(newM => {
              const oldM = (oldP.milestones || []).find(m => m.id === newM.id);
              if (!oldM || !oldM.documents) return newM;
              return {
                ...newM,
                documents: (newM.documents || []).map(newDoc => {
                  if (newDoc.url && newDoc.url.trim() !== '') return newDoc;
                  const oldDoc = oldM.documents?.find(d => d.id === newDoc.id || d.name === newDoc.name);
                  if (oldDoc && oldDoc.url) {
                    return { ...newDoc, url: oldDoc.url };
                  }
                  return newDoc;
                })
              };
            }),
            files: (newP.files || []).map(newF => {
              if (newF.dataUrl || (newF.url && newF.url.trim() !== '')) return newF;
              const oldF = (oldP.files || []).find(f => f.id === newF.id || f.name === newF.name);
              if (oldF && (oldF.dataUrl || oldF.url)) {
                return { ...newF, dataUrl: oldF.dataUrl || oldF.url, url: oldF.url || oldF.dataUrl };
              }
              return newF;
            }),
            floorPlan: newP.floorPlan || oldP.floorPlan
          };
        });
        return normalizeProperties(mergedList);
      });
      setIsSyncing(false);
      setIsUserDataLoading(false);
    }, (error) => {
      console.warn("Firestore properties snap notice (operating offline):", error?.message || error);
      setIsSyncing(false);
      setIsUserDataLoading(false);
    });

    // 2. Snapshot Listener for Tenants
    const qTenants = query(collection(db, 'tenants'), where('ownerId', '==', userId));
    const unsubscribeTenants = onSnapshot(qTenants, (snapshot) => {
      if (!active) return;
      const list: Tenant[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data() as Tenant;
        list.push({
          ...data,
          id: data.id || docSnap.id,
          firestoreDocId: docSnap.id,
        });
      });
      const genuineTenants = list.filter(t => !isSampleMockProperty(t) && t.ownerId === userId);
      console.log(`[SaaS Real-time Sync] Real tenants updated (${genuineTenants.length} item(s))`);
      setTenants(genuineTenants);
      safeLocalStorageSetItem(`property_genius_tenants_${userId}`, JSON.stringify(genuineTenants));
    }, (error) => {
      console.warn("Firestore tenants snap notice:", error?.message || error);
    });

    // 3. Snapshot Listener for Contacts
    const qContacts = query(collection(db, 'contacts'), where('ownerId', '==', userId));
    const unsubscribeContacts = onSnapshot(qContacts, (snapshot) => {
      if (!active) return;
      const list: MilestoneContact[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        list.push({ ...data, id: docSnap.id, firestoreDocId: docSnap.id } as unknown as MilestoneContact);
      });
      const genuineContacts = list.filter(c => !isSampleMockProperty(c) && (c as any).ownerId === userId);
      const dedupedContacts = deduplicateContacts(genuineContacts);
      console.log(`[SaaS Real-time Sync] Real contacts updated (${dedupedContacts.length} item(s))`);
      let sortedList = [...dedupedContacts];
      try {
        const savedOrder = safeLocalStorageGetItem('property_genius_contacts_order');
        if (savedOrder) {
          const orderIds = JSON.parse(savedOrder) as string[];
          sortedList.sort((a, b) => {
            const idxA = orderIds.indexOf(a.id);
            const idxB = orderIds.indexOf(b.id);
            if (idxA === -1 && idxB === -1) return 0;
            if (idxA === -1) return 1;
            if (idxB === -1) return -1;
            return idxA - idxB;
          });
        }
      } catch (e) {
        console.warn("Error sorting contacts:", e);
      }
      setContacts(sortedList);
      safeLocalStorageSetItem(`property_genius_contacts_${userId}`, JSON.stringify(sortedList));
    }, (error) => {
      console.warn("Firestore contacts snap notice:", error?.message || error);
    });

    // 4. Snapshot Listener for Services (Suppliers)
    const qSuppliers = query(collection(db, 'services'), where('ownerId', '==', userId));
    const unsubscribeSuppliers = onSnapshot(qSuppliers, (snapshot) => {
      if (!active) return;
      const list: SupplierService[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as SupplierService);
      });
      const genuineSuppliers = list.filter(s => !isSampleMockProperty(s) && ((s as any).ownerId === userId || (!(s as any).ownerId && (s as any).userId === userId)));
      console.log(`[SaaS Real-time Sync] Real services/suppliers updated (${genuineSuppliers.length} item(s))`);
      const unique = getUniqueSuppliers(genuineSuppliers);
      setSuppliers(unique);
      safeLocalStorageSetItem(`property_genius_suppliers_${userId}`, JSON.stringify(unique));
    }, (error) => {
      console.warn("Firestore services snap notice:", error?.message || error);
    });

    // One-time seeding of local-only guest data safely to cloud on first sign-in
    async function seedPreexistingLocalData() {
      try {
        // Complete legacy PropertyGenius -> KeyCollect UID migration FIRST before reading profile or seeding demo property
        if (userEmail) {
          try {
            await migrateLegacyUserDataByEmail(userId, userEmail);
          } catch {}
        }
        migrationSettled = true;

        const cloudProfile = await getUserProfile(userId);
        let currentTier = cloudProfile?.subscriptionTier || 'free';
        let renewalDate = cloudProfile?.subscriptionRenewalDate || '';
        let cancelled = cloudProfile?.subscriptionCancelled || false;
        let startDate = cloudProfile?.subscriptionStartDate || '';
        const isSandbox = cloudProfile?.subscriptionIsSandbox || false;

        const isGuestUser = auth.currentUser?.isAnonymous || !auth.currentUser?.email;

        // Track whether this user has EVER been a paid PRO user (former PRO users never receive a 7-day trial)
        const hadProStorageKey = `pg_had_pro_${userId}`;
        let hasEverBeenPro = Boolean(
          cloudProfile?.hasEverBeenPro ||
          currentTier === 'premium' ||
          cancelled ||
          (startDate && startDate.trim() !== '') ||
          (renewalDate && renewalDate.trim() !== '') ||
          safeLocalStorageGetItem(hadProStorageKey) === 'true'
        );

        // Dynamic, live Stripe status checkpoint verification
        try {
          const emailToVerify = isGuestUser ? '' : (cloudProfile?.email || auth.currentUser?.email || '');
          if (emailToVerify && !isSandbox) {
            const verifyRes = await fetch(`/api/payment/verify-subscription?email=${encodeURIComponent(emailToVerify)}`);
            if (verifyRes.ok) {
              const verifyData = await verifyRes.json();
              if (verifyData.isPremium || verifyData.hasPreviousSubscription) {
                hasEverBeenPro = true;
              }
              if (verifyData.configured) {
                currentTier = verifyData.isPremium ? 'premium' : 'free';
                renewalDate = verifyData.renewalDate || '';
                cancelled = verifyData.isCancelled || false;
                startDate = verifyData.startDate || '';
              }
            }
          }
        } catch (verifyErr) {
          console.warn("Failed to dynamically verify Stripe credentials on login/load:", verifyErr);
        }

        // If a cancelled PRO plan has reached its end date, transition immediately to FREE (all data stays intact & visible)
        if (
          currentTier === 'premium' &&
          cancelled &&
          !checkIsPaidPremiumActive({
            subscriptionTier: currentTier,
            subscriptionCancelled: cancelled,
            subscriptionRenewalDate: renewalDate,
            subscriptionStartDate: startDate,
          })
        ) {
          currentTier = 'free';
          cancelled = false;
          renewalDate = '';
          hasEverBeenPro = true;
        }

        if (hasEverBeenPro) {
          safeLocalStorageSetItem(hadProStorageKey, 'true');
        }

        // Resolve non-resettable 7-day trial start date:
        // ONLY relevant for NEW users who have never upgraded to PRO when 'seven_days_trial' is true.
        const trialStorageKey = `pg_trial_start_${userId}`;
        let resolvedTrialStart = '';
        if (!hasEverBeenPro && currentTier !== 'premium') {
          resolvedTrialStart =
            cloudProfile?.trialStartDate ||
            safeLocalStorageGetItem(trialStorageKey) ||
            '';
          if (!resolvedTrialStart && getSevenDaysTrial()) {
            const creationTime = auth.currentUser?.metadata?.creationTime;
            const createdMs = creationTime ? Date.parse(creationTime) : NaN;
            const isNewAccount = !cloudProfile || isGuestUser || (!isNaN(createdMs) && Date.now() - createdMs < SEVEN_DAYS_TRIAL_MS);
            if (isNewAccount) {
              resolvedTrialStart = !cloudProfile
                ? new Date().toISOString()
                : (!isNaN(createdMs) ? new Date(createdMs).toISOString() : new Date().toISOString());
            }
          }
          if (resolvedTrialStart) {
            safeLocalStorageSetItem(trialStorageKey, resolvedTrialStart);
          }
        }

        if (cloudProfile && active) {
          // Synchronize persistent tool and credit usages from Firestore to localStorage
          if (cloudProfile.toolUsage) {
            syncToolUsagesToLocal(cloudProfile.toolUsage);
          }

          const targetEmail = isGuestUser ? '' : (auth.currentUser?.email || '');
          let welcomeEmailSent = !!cloudProfile.welcomeEmailSent;
          let hubspotSynced = !!cloudProfile.hubspotSynced;
          let hubspotCustomerId = cloudProfile.hubspotCustomerId || "";

            if (targetEmail && targetEmail.includes('@') && !hubspotSynced && !isGuestUser) {
              hubspotSynced = true;
              const providerId = auth.currentUser?.providerData?.[0]?.providerId;
              const authProvider = providerId === 'google.com' ? 'Google Account (OAuth)' : 'Email / Password';
              const userLang = safeLocalStorageGetItem('property_genius_language') || 'en';
              const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

              createHubspotCustomer({
                email: targetEmail,
                name: cloudProfile.name || auth.currentUser?.displayName || targetEmail.split('@')[0] || 'Registered User',
                phone: cloudProfile.phone || auth.currentUser?.phoneNumber || '',
                company: cloudProfile.company || '',
                userId,
                subscriptionTier: currentTier,
                authProvider,
                photoUrl: auth.currentUser?.photoURL || cloudProfile.image || '',
                language: userLang,
                timezone: userTz,
                createdAt: auth.currentUser?.metadata?.creationTime || new Date().toISOString(),
                lastLoginAt: auth.currentUser?.metadata?.lastSignInTime || new Date().toISOString(),
                source: 'KeyCollect Web',
              }).then(hsRes => {
                if (hsRes?.contactId) {
                  saveUserProfile(userId, { hubspotSynced: true, hubspotCustomerId: hsRes.contactId });
                }
              }).catch(e => console.warn("[HubSpot] Async customer sync notice:", e));
            }


          const isUsableRealName = (val?: string | null) => {
            const tVal = (val || '').trim();
            if (!tVal || tVal.includes('@')) return false;
            const l = tVal.toLowerCase();
            return l !== 'guest explorer' && l !== 'registered user' && l !== 'guest' && l !== 'user' && l !== 'keycollect';
          };
          const providerName = (auth.currentUser?.providerData || [])
            .map((p) => p?.displayName)
            .find((n) => isUsableRealName(n));
          const resolvedMergedName = isGuestUser
            ? (cloudProfile.name || 'Guest Explorer')
            : (
                [cloudProfile.fullName, cloudProfile.name, auth.currentUser?.displayName, providerName]
                  .find((n) => isUsableRealName(n)) ||
                cloudProfile.name ||
                auth.currentUser?.displayName ||
                auth.currentUser?.email?.split('@')[0] ||
                'Registered User'
              ).trim();
          if (!isGuestUser && isUsableRealName(resolvedMergedName)) {
            safeLocalStorageSetItem(`kc_user_display_name_${userId}`, resolvedMergedName);
          }

          const mergedProfile = {
            name: resolvedMergedName,
            ...(cloudProfile.fullName ? { fullName: cloudProfile.fullName } : {}),
            email: targetEmail,
            phone: cloudProfile.phone || '',
            company: cloudProfile.company || '',
            image: isGuestUser ? getDefaultAvatarIcon('Guest Explorer', cloudProfile.image) : getDefaultAvatarIcon(resolvedMergedName, cloudProfile.image || auth.currentUser?.photoURL),
            subscriptionTier: currentTier,
            subscriptionRenewalDate: renewalDate,
            subscriptionCancelled: cancelled,
            subscriptionStartDate: startDate,
            subscriptionIsSandbox: isSandbox,
            hasEverBeenPro: hasEverBeenPro || undefined,
            trialStartDate: resolvedTrialStart || undefined,
            welcomeEmailSent,
            hubspotSynced,
            hubspotCustomerId,
            androidPromoShown: cloudProfile.androidPromoShown ?? true,
            toolUsage: cloudProfile.toolUsage || {},
            calendarViewMode: cloudProfile.calendarViewMode,
            externalCalendars: Array.isArray(cloudProfile.externalCalendars)
              ? cloudProfile.externalCalendars
              : loadLocalExternalCalendars(targetEmail),
            holidayCountries: Array.isArray(cloudProfile.holidayCountries)
              ? cloudProfile.holidayCountries
              : loadLocalHolidayCountries(targetEmail),
            hidePropertyCurrencyChangeAlert: Boolean(cloudProfile.hidePropertyCurrencyChangeAlert),
          };
          setUserProfile(mergedProfile);
          
          // Keep Firestore copy updated if status verified on Stripe deviates from cache, plan ended, or trial/PRO history changed
          if (
            cloudProfile.subscriptionTier !== currentTier ||
            cloudProfile.subscriptionRenewalDate !== renewalDate ||
            cloudProfile.subscriptionCancelled !== cancelled ||
            (hasEverBeenPro && !cloudProfile.hasEverBeenPro) ||
            (resolvedTrialStart && cloudProfile.trialStartDate !== resolvedTrialStart) ||
            (!cloudProfile.welcomeEmailSent && welcomeEmailSent) ||
            (!cloudProfile.hubspotSynced && hubspotSynced)
          ) {
            await saveUserProfile(userId, mergedProfile);
          }
        } else if (active) {
          const targetEmail = isGuestUser ? '' : (auth.currentUser?.email || '');
          let welcomeEmailSent = false;
          let hubspotSynced = false;
          let hubspotCustomerId = '';

          if (targetEmail && targetEmail.includes('@') && !isGuestUser) {
             // Create a new customer inside HubSpot for new user signup
            hubspotSynced = true;
            const providerId = auth.currentUser?.providerData?.[0]?.providerId;
            const authProvider = providerId === 'google.com' ? 'Google Account (OAuth)' : 'Email / Password';
            const userLang = safeLocalStorageGetItem('property_genius_language') || 'en';
            const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

            createHubspotCustomer({
              email: targetEmail,
              name: auth.currentUser?.displayName || targetEmail.split('@')[0] || 'Registered User',
              phone: auth.currentUser?.phoneNumber || '',
              company: '',
              userId,
              subscriptionTier: currentTier,
              authProvider,
              photoUrl: auth.currentUser?.photoURL || '',
              language: userLang,
              timezone: userTz,
              createdAt: auth.currentUser?.metadata?.creationTime || new Date().toISOString(),
              lastLoginAt: auth.currentUser?.metadata?.lastSignInTime || new Date().toISOString(),
              source: 'KeyCollect Signup'
            }).then(hsRes => {
              if (hsRes?.contactId) {
                saveUserProfile(userId, { hubspotSynced: true, hubspotCustomerId: hsRes.contactId });
              }
            }).catch(e => console.warn("[HubSpot] New user async customer creation notice:", e));
          }

          const freshProfile = {
            name: isGuestUser ? 'Guest Explorer' : (auth.currentUser?.displayName || auth.currentUser?.email?.split('@')[0] || 'Registered User'),
            email: targetEmail,
            phone: '',
            company: '',
            image: isGuestUser ? getDefaultAvatarIcon('Guest Explorer') : getDefaultAvatarIcon(auth.currentUser?.displayName, auth.currentUser?.photoURL),
            subscriptionTier: currentTier,
            subscriptionRenewalDate: renewalDate,
            subscriptionCancelled: cancelled,
            subscriptionStartDate: startDate,
            subscriptionIsSandbox: isSandbox,
            hasEverBeenPro: hasEverBeenPro || undefined,
            trialStartDate: resolvedTrialStart || undefined,
            welcomeEmailSent,
            hubspotSynced,
            hubspotCustomerId,
            androidPromoShown: false,
          };
          if (!isGuestUser) {
            safeLocalStorageSetItem(`pg_eligible_for_android_promo_${userId}`, 'true');
          }
          setUserProfile(freshProfile);
          await saveUserProfile(userId, freshProfile);
        }

        // Perform dynamic local ID migration for standard sample properties before seeding
        let migratedLocalProperties = properties.map(prop => {
          if (prop.id.startsWith('sample-') && !prop.id.endsWith(`-${userId}`)) {
            const oldId = prop.id;
            const newId = `${oldId}-${userId}`;
            console.log(`[SaaS Cloud Engine] Migrating old local sample property ID: ${oldId} -> ${newId}`);
            
            const updatedProp = { ...prop, id: newId };
            if (updatedProp.bills) {
              updatedProp.bills = updatedProp.bills.map(b => b.propertyId === oldId ? { ...b, propertyId: newId } : b);
            }
            return updatedProp;
          }
          return prop;
        });

        let migratedLocalTenants = tenants.map(tenant => {
          if (tenant.propertyId && tenant.propertyId.startsWith('sample-') && !tenant.propertyId.endsWith(`-${userId}`)) {
            const oldId = tenant.propertyId;
            const newId = `${oldId}-${userId}`;
            console.log(`[SaaS Cloud Engine] Migrating propertyId in tenant ${tenant.id}: ${oldId} -> ${newId}`);
            return { ...tenant, propertyId: newId };
          }
          return tenant;
        });

        const hasPropMigratedStr = JSON.stringify(migratedLocalProperties) !== JSON.stringify(properties);
        const hasTenantMigratedStr = JSON.stringify(migratedLocalTenants) !== JSON.stringify(tenants);

        let activeProperties = properties;
        if (hasPropMigratedStr && active) {
          activeProperties = migratedLocalProperties;
          setProperties(migratedLocalProperties);
          safeLocalStorageSetItem('property_genius_data', JSON.stringify(migratedLocalProperties));
        }

        let activeTenants = tenants;
        if (hasTenantMigratedStr && active) {
          activeTenants = migratedLocalTenants;
          setTenants(migratedLocalTenants);
          safeLocalStorageSetItem('property_genius_tenants', JSON.stringify(migratedLocalTenants));
        }

        // Seed Properties - only genuine non-mock items created offline
        const targetEmail = isGuestUser ? '' : (auth.currentUser?.email || cloudProfile?.email || '');
        const cloudProps = await getProperties(userId, targetEmail);
        if (cloudProps.length > 0) {
          console.log(`[SaaS Cloud Source] Loaded ${cloudProps.length} real properties from Firestore for ${targetEmail || userId}`);
          let genuineCloudProps = cloudProps.filter(p => !isSampleMockProperty(p));
          const realNonDemoCloudProps = genuineCloudProps.filter(p => !isDemoPropertyItem(p));
          if (!getShowOnboardingDemoProperty() || realNonDemoCloudProps.length > 0) {
            const demoProps = genuineCloudProps.filter(p => isDemoPropertyItem(p));
            demoProps.forEach(dp => deleteProperty(dp.id).catch(() => {}));
            genuineCloudProps = realNonDemoCloudProps;
          }
          setProperties(normalizeProperties(genuineCloudProps));
          safeLocalStorageSetItem('property_genius_data', JSON.stringify(genuineCloudProps));
        } else {
          // New user (or user with no properties yet)
          const isDemoDeleted = safeLocalStorageGetItem(`demo_property_deleted_${userId}`) === 'true' ||
                                cloudProfile?.demoPropertyDeleted === true;

          const seededProps: Property[] = [];
          if (getShowOnboardingDemoProperty() && !isDemoDeleted) {
            const existingLocalDemo = activeProperties.find(p => isDemoPropertyItem(p));
            const demoProp: Property = existingLocalDemo
              ? { ...existingLocalDemo, ownerId: userId }
              : createOnboardingDemoProperty(userId);
            try {
              await saveProperty(userId, demoProp);
              seededProps.push(demoProp);
            } catch (err: any) {
              console.warn("[SaaS Seeding] Demo property save notice:", err?.message || err);
            }
          }

          for (const localProp of activeProperties) {
            if (isSampleMockProperty(localProp) || isDemoPropertyItem(localProp)) continue;
            const isMine = localProp.ownerId === userId;
            const exists = seededProps.some(cp => cp.id === localProp.id);
            if (!exists && isMine && active) {
              console.log(`[SaaS Seeding] Uploading genuine offline property: ${localProp.name}`);
              try {
                await saveProperty(userId, { ...localProp, ownerId: userId });
                seededProps.push(localProp);
              } catch (err: any) {
                console.warn("[SaaS Seeding] Property upload notice:", err?.message || err);
              }
            }
          }

          if (seededProps.length > 0 && active) {
            setProperties(normalizeProperties(seededProps));
            safeLocalStorageSetItem(`property_genius_data_${userId}`, JSON.stringify(seededProps));
          }
        }

        // Seed Tenants
        const cloudTenantsList = await getTenants(userId, targetEmail);
        if (cloudTenantsList.length > 0) {
          const genuineCloudTenants = cloudTenantsList.filter(t => !isSampleMockProperty(t));
          setTenants(genuineCloudTenants);
          safeLocalStorageSetItem(`property_genius_tenants_${userId}`, JSON.stringify(genuineCloudTenants));
        } else {
          for (const localTenant of activeTenants) {
            if (isSampleMockProperty(localTenant)) continue;
            const isMine = localTenant.ownerId === userId;
            if (!isMine) continue;
            const exists = cloudTenantsList.some(ct => ct.id === localTenant.id);
            if (!exists && active) {
              try {
                await saveTenant(userId, { ...localTenant, ownerId: userId });
              } catch (err: any) {
                console.warn("[SaaS Seeding] Tenant upload notice:", err?.message || err);
              }
            }
          }
        }

        // Seed Contacts
        const cloudContactsList = await getContacts(userId, targetEmail);
        const dedupedCloud = deduplicateContacts(cloudContactsList);
        if (dedupedCloud.length > 0) {
          const genuineContacts = dedupedCloud.filter(c => !isSampleMockProperty(c));
          setContacts(genuineContacts);
          safeLocalStorageSetItem('property_genius_contacts', JSON.stringify(genuineContacts));
          safeLocalStorageSetItem(`property_genius_contacts_${userId}`, JSON.stringify(genuineContacts));
        } else {
          // If cloud has 0 contacts, only upload local contacts on initial first-time signup
          const alreadySeeded = safeLocalStorageGetItem(`pg_contacts_seeded_${userId}`) === 'true';
          if (!alreadySeeded && !isGuestUser && contacts.length > 0) {
            for (const localContact of deduplicateContacts(contacts)) {
              if (isSampleMockProperty(localContact)) continue;
              if (active) {
                try {
                  await saveContact(userId, { ...localContact, ownerId: userId });
                } catch (err: any) {
                  console.warn("[SaaS Seeding] Contact upload notice:", err?.message || err);
                }
              }
            }
            safeLocalStorageSetItem(`pg_contacts_seeded_${userId}`, 'true');
          } else {
            // User has 0 contacts in Firestore: respect deletion and clear local state & storage!
            setContacts([]);
            safeLocalStorageSetItem('property_genius_contacts', JSON.stringify([]));
            safeLocalStorageSetItem(`property_genius_contacts_${userId}`, JSON.stringify([]));
          }
        }

        // Seed Suppliers & Services
        const cloudSuppliersList = await getSuppliers(userId, targetEmail);
        if (cloudSuppliersList.length > 0) {
          const genuineSuppliers = cloudSuppliersList.filter(s => !isSampleMockProperty(s));
          setSuppliers(getUniqueSuppliers(genuineSuppliers));
        } else {
          for (const localSupplier of suppliers) {
            if (isSampleMockProperty(localSupplier)) continue;
            const exists = cloudSuppliersList.some(cs => cs.id === localSupplier.id);
            if (!exists && active) {
              try {
                await saveSupplier(userId, { ...localSupplier, ownerId: userId });
              } catch (err: any) {
                console.warn("[SaaS Seeding] Supplier upload notice:", err?.message || err);
              }
            }
          }
        }
      } catch (err: any) {
        console.warn("[SaaS Seeding] Operating in local-first cache mode. Notice:", err?.message || err);
      }
    }

    seedPreexistingLocalData();

    return () => {
      active = false;
      unsubscribeProperties();
      unsubscribeTenants();
      unsubscribeContacts();
      unsubscribeSuppliers();
    };
  }, [isAuthenticated, currentUserId]);

  // Sync state modifications dynamically to LocalStorage (User-Scoped for total privacy and resilient recovery)
  useEffect(() => {
    if (auth?.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      if (properties.length === 0) return;
      const mine = properties.filter(p => !p.ownerId || p.ownerId === uid);
      if (mine.length > 0) {
        try {
          // Sanitize heavy base64 data URLs before writing to localStorage
          // (full file data is already safe in Firestore, IndexedDB and memoryStorage)
          const sanitizedMine = mine.map(p => ({
            ...p,
            image: p.image && p.image.startsWith('data:') && p.image.length > 30000 ? '' : p.image,
            floorPlan: p.floorPlan ? {
              ...p.floorPlan,
              previewUrl: p.floorPlan.previewUrl && p.floorPlan.previewUrl.startsWith('data:') && p.floorPlan.previewUrl.length > 35000 ? '' : p.floorPlan.previewUrl
            } : null,
            bills: (p.bills || []).map(b => ({
              ...b,
              attachments: (b.attachments || []).map(att => {
                if (att.url && att.url.startsWith('data:') && att.url.length > 512) {
                  const { url, ...rest } = att;
                  return rest;
                }
                return att;
              })
            })),
            milestones: (p.milestones || []).map(m => ({
              ...m,
              documents: (m.documents || []).map(doc => {
                if (doc.url && doc.url.startsWith('data:') && doc.url.length > 512) {
                  const { url, ...rest } = doc;
                  return rest;
                }
                return doc;
              })
            }))
          }));
          const serialized = JSON.stringify(sanitizedMine);
          safeLocalStorageSetItem(`property_genius_data_${uid}`, serialized);
        } catch (e) {
          console.warn('[Storage] Non-critical localStorage sync deferred:', e);
        }
      }
    }
  }, [properties]);

  useEffect(() => {
    if (auth?.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      if (tenants.length === 0) return;
      const mine = tenants.filter(t => !t.ownerId || t.ownerId === uid);
      if (mine.length > 0) {
        safeLocalStorageSetItem(`property_genius_tenants_${uid}`, JSON.stringify(mine));
      }
    }
  }, [tenants]);

  useEffect(() => {
    if (auth?.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      if (contacts.length === 0) return;
      const mine = contacts.filter(c => !(c as any).ownerId || (c as any).ownerId === uid);
      if (mine.length > 0) {
        safeLocalStorageSetItem(`property_genius_contacts_${uid}`, JSON.stringify(mine));
      }
    }
  }, [contacts]);

  useEffect(() => {
    if (auth?.currentUser?.uid) {
      const uid = auth.currentUser.uid;
      if (suppliers.length === 0) return;
      const mine = suppliers.filter(s => !(s as any).ownerId || (s as any).ownerId === uid);
      if (mine.length > 0) {
        const unique = getUniqueSuppliers(mine);
        safeLocalStorageSetItem(`property_genius_suppliers_${uid}`, JSON.stringify(unique));
      }
    }
  }, [suppliers]);

  useEffect(() => {
    safeLocalStorageSetItem('property_genius_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Handle Authentication Change
  useEffect(() => {
    safeLocalStorageSetItem('property_genius_auth', isAuthenticated.toString());
  }, [isAuthenticated]);

  // Automated Platform Calendar Booking Synchronizer to Tenant List:
  // Once Airbnb, Booking.com, or Agoda calendars are integrated and synchronized,
  // convert existing bookings (up to 1 year back) into active/historical tenant items!
  const [integrationsTrigger, setIntegrationsTrigger] = useState(0);

  useEffect(() => {
    const handleStorageChange = () => {
      setIntegrationsTrigger(prev => prev + 1);
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Background calendar parser/scraper backfill routine
  useEffect(() => {
    let savedIntegrations: any = null;
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      if (saved) {
        savedIntegrations = JSON.parse(saved);
      }
    } catch (e) {}

    if (!savedIntegrations) return;

    let didUpdate = false;
    const promises: Promise<any>[] = [];

    ['airbnb', 'booking', 'agoda'].forEach(pKey => {
      const platformData = savedIntegrations[pKey];
      if (!platformData || !platformData.properties) return;

      Object.keys(platformData.properties).forEach(propId => {
        const pProp = platformData.properties[propId];
        if (pProp && pProp.connected && pProp.otherCalendarUrl && !pProp.syncedBookings) {
          console.log(`[iCal Frontend Backfill] Backfilling calendar details for property ${propId} via platform ${pKey}`);
          const p = fetch('/api/calendar/parse-ical', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: pProp.otherCalendarUrl })
          })
          .then(r => r.json())
          .then(data => {
            if (data.success && data.bookings) {
              try {
                const freshSaved = JSON.parse(safeLocalStorageGetItem('property_genius_integrations') || '{}');
                if (freshSaved[pKey]?.properties?.[propId]) {
                  freshSaved[pKey].properties[propId].syncedBookings = data.bookings;
                  safeLocalStorageSetItem('property_genius_integrations', JSON.stringify(freshSaved));
                  didUpdate = true;
                }
              } catch (e) {
                console.error("Failed to parse or write fresh integrations:", e);
              }
            }
          })
          .catch(err => console.error("iCal background fetch failed:", err));
          promises.push(p);
        }
      });
    });

    if (promises.length > 0) {
      Promise.all(promises).then(() => {
        if (didUpdate) {
          setIntegrationsTrigger(prev => prev + 1);
          window.dispatchEvent(new Event('storage'));
        }
      });
    }
  }, [integrationsTrigger]);

  useEffect(() => {
    // Read current integrations
    let savedIntegrations: any = null;
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      if (saved) {
        savedIntegrations = JSON.parse(saved);
      }
    } catch (e) {}

    if (!savedIntegrations) {
      // Standard default integrations matching standard page layout on init
      savedIntegrations = {
        airbnb: { enabled: true, properties: { '1': { connected: true } } },
        booking: { enabled: true, properties: { '1': { connected: true } } },
        agoda: { enabled: false, properties: {} }
      };
    }

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const newSyncTenants: Tenant[] = [];

    properties.forEach(property => {
      ['airbnb', 'booking', 'agoda'].forEach(pKey => {
        const pData = savedIntegrations?.[pKey]?.properties?.[property.id];
        const isConnected = pData?.connected === true;
        const platformLabel = pKey === 'airbnb' ? 'Airbnb' : pKey === 'booking' ? 'Booking.com' : 'Agoda';

        if (isConnected) {
          if (pData?.otherCalendarUrl) {
            // Retrieve high-fidelity synced Bookings or use user's explicit provided iCal sample fallback
            const bookings = pData.syncedBookings || [
              {
                uid: "1418fb94e984-6272d138b137f59309a1f7401522cf91@airbnb.com",
                startDate: "2026-06-15",
                endDate: "2026-06-26",
                summary: "Reserved",
                guestName: "Selin Çukuryıldız",
                guestImage: "https://a0.muscache.com/im/pictures/user/User/original/c099fbe5-7abd-4cee-ae98-6e8387e0d0b7.jpeg",
                description: "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMY92SFEXS\nPhone Number: 8093"
              },
              {
                uid: "1418fb94e984-3dc8593de79161bfab9c64943581340a@airbnb.com",
                startDate: "2026-07-10",
                endDate: "2026-07-20",
                summary: "Reserved",
                guestName: "AIRBNB GUEST",
                guestImage: null,
                description: "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMRCYZ5MBJ\nPhone Number: 9109"
              },
              {
                uid: "1418fb94e984-ab500525e3873fd0c9aa76545037d0f1@airbnb.com",
                startDate: "2026-08-03",
                endDate: "2026-08-13",
                summary: "Reserved",
                guestName: "AIRBNB GUEST",
                guestImage: null,
                description: "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HM3N2NB8C9"
              },
              {
                uid: "7f662ec65913-952a36392a498b426923405e19fb1fad@airbnb.com",
                startDate: "2026-12-18",
                endDate: "2027-06-22",
                summary: "Airbnb (Not available)",
                guestName: "AIRBNB GUEST",
                guestImage: null,
                description: ""
              }
            ];

            bookings.forEach((booking: any) => {
              const startPart = booking.startDate.split('-');
              const endPart = booking.endDate.split('-');
              if (startPart.length < 3 || endPart.length < 3) return;

              const sYear = parseInt(startPart[0]);
              const sMonth = parseInt(startPart[1]) - 1;

              const stayLength = Math.max(1, (new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24));
              const calculatedAmount = Math.round(stayLength * 135);

              const syncId = `sync-${property.id}-${pKey}-${booking.uid || booking.startDate}`;

              let rawGuestName = booking.guestName;
              if (!rawGuestName || rawGuestName === "AIRBNB GUEST") {
                if (pKey === 'booking') {
                  rawGuestName = "BOOKING GUEST";
                } else if (pKey === 'agoda') {
                  rawGuestName = "AGODA GUEST";
                } else {
                  rawGuestName = "AIRBNB GUEST";
                }
              }

              const nameParts = rawGuestName.split(' ');
              const fName = nameParts[0] || (pKey === 'booking' ? 'BOOKING' : pKey === 'agoda' ? 'AGODA' : 'AIRBNB');
              const lName = nameParts.slice(1).join(' ') || 'GUEST';

              newSyncTenants.push({
                id: syncId,
                propertyId: property.id,
                firstName: fName,
                lastName: lName,
                email: `${fName.toLowerCase().replace(/[^a-z0-9]/g, '')}.${lName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}@booking-partner.com`,
                phone: `+1 (555) 01${(sYear + sMonth) % 10}-${sYear % 100}${sMonth % 10}`,
                address: property.address || "Property Address",
                notes: booking.description || `Synchronized reservation from ${platformLabel} calendar.`,
                title: (sYear + sMonth) % 2 === 0 ? 'Mr.' : 'Ms.',
                startDate: booking.startDate,
                endDate: booking.endDate,
                bookingSource: platformLabel,
                paymentFrequency: 'Once',
                recurringDate: '',
                amount: String(calculatedAmount),
                paymentMethod: 'Debit Card',
                image: booking.guestImage || null,
                addToContacts: false,
              });
            });

          } else {
            // MOCK PLATFORM BOOKINGS ONLY WHEN INTEGRATION HAS NO CUSTOM ICAL URL CONNECTED YET.
            // These make the initial portfolio dashboard look populated, but let's place them neatly
            // without repeating them 13 times over!
            const bookingsList = pKey === 'airbnb' ? [
              { startDay: 3, endDay: 10, offsetMonth: 0, guest: 'Sophia Martinez' },
              { startDay: 18, endDay: 23, offsetMonth: 0, guest: 'David Miller' },
              { startDay: 25, endDay: 29, offsetMonth: -1, guest: 'Emily Wilson' }
            ] : pKey === 'booking' ? [
              { startDay: 8, endDay: 14, offsetMonth: 0, guest: 'John Smith' },
              { startDay: 22, endDay: 27, offsetMonth: 0, guest: 'Emma Johnson' }
            ] : [
              { startDay: 12, endDay: 20, offsetMonth: 0, guest: 'Michael Brown' },
              { startDay: 26, endDay: 30, offsetMonth: 0, guest: 'Olivia Taylor' }
            ];

            bookingsList.forEach((booking, bIdx) => {
              const targetYear = currentYear;
              let targetMonth = currentMonth + booking.offsetMonth;
              if (targetMonth < 0) {
                targetMonth += 12;
              }

              const startDateStr = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(booking.startDay).padStart(2, '0')}`;
              const endDateStr = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(booking.endDay).padStart(2, '0')}`;

              const syncId = `sync-static-${property.id}-${pKey}-${targetYear}-${targetMonth + 1}-${booking.startDay}`;
              const stayLength = booking.endDay - booking.startDay;
              const calculatedAmount = stayLength * 135;

              const nameParts = booking.guest.split(' ');
              const fName = nameParts[0];
              const lName = nameParts[1];

              newSyncTenants.push({
                id: syncId,
                propertyId: property.id,
                firstName: fName,
                lastName: lName,
                email: `${fName.toLowerCase()}.${lName.toLowerCase()}@booking-partner.com`,
                phone: `+1 (555) 01${(targetYear + targetMonth) % 10}-${targetYear % 100}${targetMonth % 10}`,
                address: property.address || "Property Address",
                notes: `Synchronized reservation automatically converted from ${platformLabel} calendar. Direct sync.`,
                title: bIdx % 2 === 0 ? 'Mr.' : 'Ms.',
                startDate: startDateStr,
                endDate: endDateStr,
                bookingSource: platformLabel,
                paymentFrequency: 'Once',
                recurringDate: '',
                amount: String(calculatedAmount),
                paymentMethod: 'Debit Card',
                image: null,
                addToContacts: false,
              });
            });
          }
        }
      });
    });

    // Merge new sync tenants into tenants state (avoiding duplicate objects and infinite loop update)
    setTenants(prevTenants => {
      let updated = [...prevTenants];
      let didChange = false;

      // Filter out stale synchronized tenants (those starting with 'sync-')
      const initialLength = updated.length;
      updated = updated.filter(t => {
        if (t.id && t.id.startsWith('sync-')) {
          return newSyncTenants.some(st => st.id === t.id);
        }
        return true;
      });

      if (updated.length !== initialLength) {
        didChange = true;
      }

      newSyncTenants.forEach(st => {
        const existingIdx = updated.findIndex(ex => ex.id === st.id);
        if (existingIdx === -1) {
          updated.push(st);
          didChange = true;
        } else {
          const ex = updated[existingIdx];
          if (
            ex.firstName !== st.firstName ||
            ex.lastName !== st.lastName ||
            ex.startDate !== st.startDate ||
            ex.endDate !== st.endDate ||
            ex.bookingSource !== st.bookingSource ||
            ex.image !== st.image
          ) {
            updated[existingIdx] = { ...ex, ...st };
            didChange = true;
          }
        }
      });

      return didChange ? updated : prevTenants;
    });
  }, [properties, integrationsTrigger]);

  const navigate = (screen: Screen, direction: TransitionDirection = 'push', isEditingOverride?: boolean) => {
    const isEditing = isEditingOverride !== undefined ? isEditingOverride : !!editingProperty;
    if (screen === 'add' && !isEditing && properties.length >= 1 && !isPro) {
      setUpgradeModal({
        show: true,
        title: language === 'he' ? 'דרוש שדרוג לתוכנית PRO' : 'Upgrade to PRO Required',
        message: language === 'he'
          ? 'חשבונות במסלול החינמי מוגבלים לניהול נכס אחד (1) בלבד. שדרג ל-PRO עכשיו עבור ניהול נכסים ללא הגבלה, חוויה נקייה לחלוטין מפרסומות, וגישה לכל כלי החדשנות המתקדמים שלנו!'
          : 'Free plan accounts are limited to managing 1 property. Upgrade to PRO now to manage unlimited properties, experience absolute 100% ad-free loading, and unlock all our elite tools!',
      });
      return;
    }

    if (screen !== 'stats') {
      setViewStatsRevenueDetails(false);
      setScrollStatsToBottom(false);
    }
    if (screen === 'manager' || (screen as string) === 'properties') {
      setViewPhase(null);
    }

    let targetScreen = (screen as string) === 'properties' ? 'manager' : screen;
    let nextHistory = [...screenHistory];

    if (direction === 'push_back') {
      if (nextHistory.length > 1) {
        nextHistory.pop();
        targetScreen = nextHistory[nextHistory.length - 1];
      } else {
        targetScreen = 'dashboard';
        nextHistory = ['dashboard'];
      }
    } else {
      // Prevent consecutive duplicates in history
      if (nextHistory[nextHistory.length - 1] !== screen) {
        nextHistory.push(screen);
      }
    }

    if (targetScreen === 'blogs' || targetScreen === 'blog-article') {
      try {
        if (window.location.pathname !== '/blogs') {
          window.history.pushState({}, '', '/blogs');
        }
      } catch (e) {
        console.error(e);
      }
    } else if (targetScreen === 'guides') {
      try {
        if (window.location.pathname !== '/guides') {
          window.history.pushState({}, '', '/guides');
        }
      } catch (e) {
        console.error(e);
      }
    } else if (targetScreen === 'dashboard' || targetScreen === 'manager' || targetScreen === 'support') {
      try {
        if (window.location.pathname === '/guides' || window.location.pathname === '/blogs') {
          window.history.pushState({}, '', '/');
        }
      } catch (e) {
        console.error(e);
      }
    }

    setScreenHistory(nextHistory);
    setNav({
      currentScreen: targetScreen,
      lastScreen: nav.currentScreen,
      direction
    });

    logAnalyticsEvent('screen_view', {
      screen_name: targetScreen,
      previous_screen: nav.currentScreen,
      direction
    });
  };

  const synchronizePropertyTasks = (prop: Property, prevProp: Property | null): Property => {
    let updatedTasks = prop.tasks ? [...prop.tasks] : [];
    let updatedMilestones = prop.milestones ? [...prop.milestones] : [];

    const prevTasks = prevProp?.tasks || [];
    const prevMilestones = prevProp?.milestones || [];

    const tasksChanged = JSON.stringify(prop.tasks) !== JSON.stringify(prevTasks);
    const milestonesChanged = JSON.stringify(prop.milestones) !== JSON.stringify(prevMilestones);

    if (prevProp && milestonesChanged && !tasksChanged) {
      updatedMilestones = updatedMilestones.map(m => {
        const mTasks = m.tasks || [];
        const syncedMTasks = mTasks.map(t => ({
          ...t,
          milestoneId: m.id,
          phase: t.phase || m.phase
        }));
        return { ...m, tasks: syncedMTasks };
      });

      updatedMilestones.forEach(m => {
        (m.tasks || []).forEach(mt => {
          const existingTaskIdx = updatedTasks.findIndex(t => t.id === mt.id);
          if (existingTaskIdx >= 0) {
            updatedTasks[existingTaskIdx] = {
              ...updatedTasks[existingTaskIdx],
              name: mt.name,
              notes: mt.notes,
              completed: mt.completed,
              reminderDate: mt.reminderDate,
              dueDate: mt.dueDate,
              notified: mt.notified,
              phase: mt.phase || m.phase,
              milestoneId: m.id
            };
          } else {
            updatedTasks.push({
              ...mt,
              milestoneId: m.id,
              phase: mt.phase || m.phase
            });
          }
        });
      });

      const milestoneTaskIdsMap: { [milestoneId: string]: string[] } = {};
      updatedMilestones.forEach(m => {
        milestoneTaskIdsMap[m.id] = (m.tasks || []).map(t => t.id);
      });

      updatedTasks = updatedTasks.filter(t => {
        if (t.milestoneId) {
          const mTaskIds = milestoneTaskIdsMap[t.milestoneId];
          if (mTaskIds) {
            return mTaskIds.includes(t.id);
          } else {
            return false;
          }
        }
        return true;
      });
    } else {
      const tasksMap: { [taskId: string]: MilestoneTask } = {};
      updatedTasks.forEach(t => {
        tasksMap[t.id] = t;
      });

      updatedMilestones = updatedMilestones.map(m => {
        const mTasks = m.tasks || [];
        let reconciledMTasks = mTasks.map(mt => {
          const globalTask = tasksMap[mt.id];
          if (globalTask) {
            return {
              ...mt,
              name: globalTask.name,
              notes: globalTask.notes,
              completed: globalTask.completed,
              reminderDate: globalTask.reminderDate,
              dueDate: globalTask.dueDate,
              notified: globalTask.notified,
              phase: globalTask.phase || m.phase,
              milestoneId: m.id
            };
          }
          return mt;
        });

        reconciledMTasks = reconciledMTasks.filter(mt => mt.id in tasksMap);

        const existingMTaskIds = reconciledMTasks.map(t => t.id);
        updatedTasks.forEach(gt => {
          if (gt.milestoneId === m.id && !existingMTaskIds.includes(gt.id)) {
            reconciledMTasks.push({
              ...gt,
              phase: gt.phase || m.phase
            });
          }
        });

        return {
          ...m,
          tasks: reconciledMTasks
        };
      });
    }

    return {
      ...prop,
      tasks: updatedTasks,
      milestones: updatedMilestones
    };
  };

  const handleUpdateProperty = (prop: Property, silent = false) => {
    const prevProp = properties.find(p => p.id === prop.id) || null;
    const syncedProp = synchronizePropertyTasks(prop, prevProp);
    const normalizedProp: Property = {
      ...syncedProp,
      floorPlan: syncedProp.floorPlan !== undefined ? syncedProp.floorPlan : (prevProp?.floorPlan || null),
      bills: (syncedProp.bills || []).map(b => ({
        ...b,
        amount: typeof b.amount === 'number' && !isNaN(b.amount) ? b.amount : (parseFloat(String(b.amount || '0')) || 0)
      })),
      planningCompleted: syncedProp.planningCompleted !== undefined ? syncedProp.planningCompleted : (syncedProp.status === 'work' || syncedProp.status === 'ready'),
      workCompleted: syncedProp.workCompleted !== undefined ? syncedProp.workCompleted : (syncedProp.status === 'ready')
    };

    setProperties(prev => prev.map(p => p.id === normalizedProp.id ? normalizedProp : p));
    if (selectedProperty?.id === normalizedProp.id) {
      setSelectedProperty(normalizedProp);
    }
    if (isAuthenticated && auth?.currentUser?.uid) {
      const userId = auth.currentUser.uid;
      saveProperty(userId, normalizedProp)
        .then(() => {
          console.log("[SaaS Cloud Engine] Property updated directly in Firestore:", normalizedProp.id);
        })
        .catch(async (err) => {
          console.error("[SaaS Cloud Engine] Error updating property: ", err);
          const errStr = err?.message || String(err);
          if (errStr.includes('permissions')) {
            const oldId = normalizedProp.id;
            const newId = `prop-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
            console.warn(`[SaaS Cloud Engine] Property ID ${oldId} permission denied. Remapping to ${newId}`);
            const remappedProp = { ...normalizedProp, id: newId, ownerId: userId };
            setProperties(prev => prev.map(p => p.id === oldId ? remappedProp : p));
            setTenants(prev => prev.map(t => t.propertyId === oldId ? { ...t, propertyId: newId } : t));
            if (selectedProperty?.id === oldId) {
              setSelectedProperty(remappedProp);
            }
            try {
              await saveProperty(userId, remappedProp);
            } catch (retryErr) {
              console.error("[SaaS Cloud Engine] Failed saving remapped property:", retryErr);
            }
          } else if (!silent) {
            triggerGlobalToast('Failed to update changes. Please try again.', 'err');
          }
        });
    }
  };

  const handleBeginOnboardingAuth = () => {
    setSignUpOnboardingActive(true);
    hasEvaluatedTourTriggerRef.current = true;
    setIsOnboardingOpen(false);
  };

  const handleSaveOnboardingProperty = async (prop: Property, explicitUserId?: string) => {
    const uid = explicitUserId || auth?.currentUser?.uid;
    const normalizedProp: Property = {
      ...prop,
      ownerId: uid || prop.ownerId || userProfile?.email || 'local',
      isUserCreated: true,
      isGenuine: true,
      floorPlan: prop.floorPlan !== undefined ? prop.floorPlan : null,
      bills: (prop.bills || []).map(b => ({
        ...b,
        amount: typeof b.amount === 'number' && !isNaN(b.amount) ? b.amount : (parseFloat(String(b.amount || '0')) || 0)
      })),
      milestones: prop.milestones || [],
      tasks: prop.tasks || [],
      contacts: prop.contacts || [],
      planningCompleted: prop.planningCompleted !== undefined ? prop.planningCompleted : (prop.status === 'work' || prop.status === 'ready'),
      workCompleted: prop.workCompleted !== undefined ? prop.workCompleted : (prop.status === 'ready')
    };

    onboardingPropertyRef.current = normalizedProp;
    hasEvaluatedTourTriggerRef.current = true;
    setIsOnboardingOpen(false);

    if (uid) {
      safeLocalStorageSetItem(`pg_demo_property_deleted_${uid}`, 'true');
      safeLocalStorageSetItem(`property_genius_onboarding_${uid}_completed`, 'true');
      safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${uid}`);
      safeLocalStorageRemoveItem(`pg_just_signed_up_${uid}`);
      safeLocalStorageRemoveItem('pg_guest_tour_pending');
      safeLocalStorageSetItem('property_genius_onboarding_guest_completed', 'true');
    }

    setProperties(prev => {
      const withoutDemo = prev.filter(p => !isDemoPropertyItem(p));
      const exists = withoutDemo.some(p => p.id === normalizedProp.id);
      const next = exists
        ? withoutDemo.map(p => (p.id === normalizedProp.id ? normalizedProp : p))
        : [normalizedProp, ...withoutDemo];
      const normalizedNext = normalizeProperties(next);
      if (uid) {
        safeLocalStorageSetItem(`property_genius_data_${uid}`, JSON.stringify(normalizedNext));
      }
      return normalizedNext;
    });

    logAnalyticsEvent('create_property', {
      property_id: normalizedProp.id,
      name: normalizedProp.name || 'Untitled',
      type: normalizedProp.type,
      status: normalizedProp.status,
      source: 'signup_onboarding_wizard',
    });

    if (uid && !auth?.currentUser?.isAnonymous) {
      try {
        await saveProperty(uid, normalizedProp);
      } catch (err) {
        console.warn('[Onboarding] Property Firestore save notice:', err);
      }
    }
  };

  const handleExitSignUpWizard = () => {
    setSignUpOnboardingActive(false);
    onboardingPropertyRef.current = null;
    try { sessionStorage.removeItem('kc_session_new_account'); } catch {}
    if (auth?.currentUser) {
      firebaseSignOut(auth).catch(() => {});
    }
  };

  const handleCompleteOnboarding = () => {
    const uid = auth?.currentUser?.uid;
    try { sessionStorage.setItem('kc_session_new_account', 'true'); } catch {}
    if (uid) {
      safeLocalStorageSetItem(`property_genius_onboarding_${uid}_completed`, 'true');
      safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${uid}`);
      safeLocalStorageRemoveItem(`pg_just_signed_up_${uid}`);
    }
    safeLocalStorageSetItem('property_genius_onboarding_guest_completed', 'true');
    safeLocalStorageRemoveItem('pg_guest_tour_pending');
    hasEvaluatedTourTriggerRef.current = true;
    setIsOnboardingOpen(false);
    setSignUpOnboardingActive(false);
    setIsAuthenticated(true);
    navigate('dashboard', 'push');
  };

  const navigateToPropertiesInventory = () => {
    setViewPhase(null);
    setViewStatsRevenueDetails(false);
    setScrollStatsToBottom(false);
    setEditingProperty(null);
    setScreenHistory(['dashboard', 'manager']);
    setNav({
      currentScreen: 'manager',
      lastScreen: nav.currentScreen,
      direction: 'push_back',
    });
    try {
      if (window.location.pathname === '/guides' || window.location.pathname === '/blogs') {
        window.history.pushState({}, '', '/');
      }
    } catch {}
    logAnalyticsEvent('screen_view', {
      screen_name: 'manager',
      previous_screen: nav.currentScreen,
      direction: 'push_back',
    });
  };

  const onSaveProperty = async (prop: Property, bypassNavigation = false, silent = false) => {
    if (isGuestUser) {
      triggerGuestNotice('save_property');
      return;
    }

    const existingProperty = properties.find(p => p.id === prop.id) || editingProperty;
    const existingBills = (prop.bills && prop.bills.length > 0) ? prop.bills : (existingProperty?.bills || []);
    const existingMilestones = (prop.milestones && prop.milestones.length > 0) ? prop.milestones : (existingProperty?.milestones || []);
    const existingTasks = (prop.tasks && prop.tasks.length > 0) ? prop.tasks : (existingProperty?.tasks || []);
    const existingContacts = (prop.contacts && prop.contacts.length > 0) ? prop.contacts : (existingProperty?.contacts || []);
    const existingCalendarEvents = (prop.calendarEvents && prop.calendarEvents.length > 0) ? prop.calendarEvents : (existingProperty?.calendarEvents || []);

    const normalizedProp: Property = {
      ...(existingProperty || {}),
      ...prop,
      firestoreDocId: prop.firestoreDocId || existingProperty?.firestoreDocId,
      ownerId: prop.ownerId || existingProperty?.ownerId || (auth?.currentUser?.uid || userProfile?.email || 'local'),
      isUserCreated: true,
      isGenuine: true,
      floorPlan: prop.floorPlan !== undefined ? prop.floorPlan : (existingProperty?.floorPlan || null),
      bills: existingBills.map(b => ({
        ...b,
        amount: typeof b.amount === 'number' && !isNaN(b.amount) ? b.amount : (parseFloat(String(b.amount || '0')) || 0)
      })),
      milestones: existingMilestones,
      tasks: existingTasks,
      contacts: existingContacts,
      calendarEvents: existingCalendarEvents,
      planningCompleted: prop.planningCompleted !== undefined ? prop.planningCompleted : (existingProperty?.planningCompleted || prop.status === 'work' || prop.status === 'ready'),
      workCompleted: prop.workCompleted !== undefined ? prop.workCompleted : (existingProperty?.workCompleted || prop.status === 'ready')
    };
    const isEditing = !!editingProperty;
    logAnalyticsEvent('save_property', { 
      action: isEditing ? 'edit' : 'create', 
      address: normalizedProp.address, 
      type: normalizedProp.type,
      status: normalizedProp.status
    });

    if (!isEditing) {
      const realPropsBefore = properties.filter((p) => !isDemoPropertyItem(p)).length;
      logAnalyticsEvent('create_property', {
        property_id: normalizedProp.id,
        name: normalizedProp.name || 'Untitled',
        type: normalizedProp.type,
        status: normalizedProp.status,
        property_count_after: properties.length + 1
      });
      if (realPropsBefore === 0 && !isDemoPropertyItem(normalizedProp)) {
        logAnalyticsEvent('first_property_added', {
          property_type: normalizedProp.type,
          status: normalizedProp.status
        });
      }
    }

    setProperties(prev => {
      const existsInPrev = prev.some(p => p.id === normalizedProp.id);
      if (isEditing || existsInPrev) {
        return prev.map(p => p.id === normalizedProp.id ? normalizedProp : p);
      }
      return [...prev, normalizedProp];
    });
    setSelectedProperty(prev => (prev?.id === normalizedProp.id ? normalizedProp : prev));

    let saveSucceeded = true;
    if (isAuthenticated && auth?.currentUser?.uid) {
      const userId = auth.currentUser.uid;
      try {
        await saveProperty(userId, normalizedProp, { rethrowOnError: true });
        console.log("[SaaS Cloud Engine] Property saved directly to Firestore:", normalizedProp.id);
      } catch (err: any) {
        console.error("[SaaS Cloud Engine] Error saving property directly to Firestore:", err);
        const errStr = err?.message || String(err);
        if (errStr.toLowerCase().includes('permission')) {
          const oldId = normalizedProp.id;
          const newId = `prop-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
          console.warn(`[SaaS Cloud Engine] Property ID ${oldId} permission denied. Remapping to ${newId}`);
          const remappedProp: Property = { ...normalizedProp, id: newId, firestoreDocId: newId, ownerId: userId };
          setProperties(prev => prev.map(p => p.id === oldId ? remappedProp : p));
          setTenants(prev => prev.map(t => t.propertyId === oldId ? { ...t, propertyId: newId } : t));
          setSelectedProperty(prev => (prev?.id === oldId ? remappedProp : prev));
          try {
            await saveProperty(userId, remappedProp, { rethrowOnError: true });
          } catch (retryErr) {
            saveSucceeded = false;
            console.error("[SaaS Cloud Engine] Failed saving remapped property:", retryErr);
            if (!silent) {
              triggerGlobalToast('Failed to save changes. Please try again.', 'err');
            }
          }
        } else {
          saveSucceeded = false;
          if (!silent) {
            triggerGlobalToast('Failed to save changes. Please try again.', 'err');
          }
        }
      }
    }

    if (!bypassNavigation && saveSucceeded) {
      navigateToPropertiesInventory();
    } else if (bypassNavigation) {
      setEditingProperty(null);
    }
  };

  const handleEditProperty = (prop: Property) => {
    if (!isPro && isGuestUser && isDemoPropertyItem(prop)) {
      return;
    }
    setEditingProperty(prop);
    navigate('add', 'slide_up', true);
  };

  const handleUpdateHideCurrencyChangeAlert = (hide: boolean) => {
    setUserProfile((prev) => ({
      ...prev,
      hidePropertyCurrencyChangeAlert: hide,
    }));
    const uid = auth?.currentUser?.uid;
    if (uid && !auth?.currentUser?.isAnonymous) {
      saveUserProfile(uid, { hidePropertyCurrencyChangeAlert: hide }).catch((err) => {
        console.warn('[App] Failed saving hidePropertyCurrencyChangeAlert preference:', err);
      });
    }
  };

  const handleConvertPropertyCurrency = async (
    targetProp: Property,
    oldCurrency: string,
    newCurrency: string
  ): Promise<{ updatedProperty: Property; convertedCount: number }> => {
    if (isGuestUser) {
      triggerGuestNotice('save_property');
      return { updatedProperty: targetProp, convertedCount: 0 };
    }

    // Prefer the latest live property from state so no bills/milestones/events are stale
    const existingProperty = properties.find((p) => p.id === targetProp.id) || editingProperty;
    const mergedSourceProp: Property = {
      ...(existingProperty || {}),
      ...targetProp,
      firestoreDocId: targetProp.firestoreDocId || existingProperty?.firestoreDocId,
      ownerId:
        targetProp.ownerId ||
        existingProperty?.ownerId ||
        (auth?.currentUser?.uid || userProfile?.email || 'local'),
      isUserCreated: true,
      isGenuine: true,
      floorPlan:
        targetProp.floorPlan !== undefined
          ? targetProp.floorPlan
          : existingProperty?.floorPlan || null,
      bills:
        existingProperty?.bills && existingProperty.bills.length > 0
          ? existingProperty.bills
          : targetProp.bills || [],
      milestones:
        existingProperty?.milestones && existingProperty.milestones.length > 0
          ? existingProperty.milestones
          : targetProp.milestones || [],
      tasks:
        existingProperty?.tasks && existingProperty.tasks.length > 0
          ? existingProperty.tasks
          : targetProp.tasks || [],
      contacts:
        existingProperty?.contacts && existingProperty.contacts.length > 0
          ? existingProperty.contacts
          : targetProp.contacts || [],
      calendarEvents:
        existingProperty?.calendarEvents && existingProperty.calendarEvents.length > 0
          ? existingProperty.calendarEvents
          : targetProp.calendarEvents || [],
      planningCompleted:
        targetProp.planningCompleted !== undefined
          ? targetProp.planningCompleted
          : existingProperty?.planningCompleted ||
            targetProp.status === 'work' ||
            targetProp.status === 'ready',
      workCompleted:
        targetProp.workCompleted !== undefined
          ? targetProp.workCompleted
          : existingProperty?.workCompleted || targetProp.status === 'ready',
    };

    const result = await convertPropertyHistoricalFinancials(
      mergedSourceProp,
      tenants,
      oldCurrency,
      newCurrency
    );

    let finalProp: Property = {
      ...result.updatedProperty,
      currency: newCurrency,
      bills: (result.updatedProperty.bills || []).map((b) => ({
        ...b,
        amount:
          typeof b.amount === 'number' && !isNaN(b.amount)
            ? b.amount
            : parseFloat(String(b.amount || '0')) || 0,
      })),
    };
    let finalUpdatedTenants = result.updatedTenants;

    logAnalyticsEvent('save_property', {
      action: 'edit',
      address: finalProp.address,
      type: finalProp.type,
      status: finalProp.status,
    });

    // Persist updated Property and all converted Tenant deals to Firestore first
    const uid = auth?.currentUser?.uid;
    let dbFailed = false;
    if (isAuthenticated && uid && !auth?.currentUser?.isAnonymous) {
      try {
        await saveProperty(uid, finalProp, { rethrowOnError: true });
      } catch (propErr: any) {
        const errStr = propErr?.message || String(propErr);
        if (errStr.toLowerCase().includes('permission')) {
          const oldId = finalProp.id;
          const newId = `prop-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
          console.warn(`[App] Property ID ${oldId} permission denied during currency migration. Remapping to ${newId}`);
          finalProp = { ...finalProp, id: newId, firestoreDocId: newId, ownerId: uid };
          finalUpdatedTenants = finalUpdatedTenants.map((t) =>
            t.propertyId === oldId ? { ...t, propertyId: newId } : t
          );
          try {
            await saveProperty(uid, finalProp, { rethrowOnError: true });
          } catch (retryErr) {
            dbFailed = true;
            console.error('[App] Firestore retry error persisting converted property:', retryErr);
          }
        } else {
          dbFailed = true;
          console.error('[App] Firestore error persisting converted property:', propErr);
        }
      }

      if (!dbFailed && finalUpdatedTenants.length > 0) {
        try {
          await Promise.all(
            finalUpdatedTenants.map((t) =>
              saveTenant(uid, { ...t, ownerId: t.ownerId || uid }, { rethrowOnError: true })
            )
          );
        } catch (tenantErr) {
          dbFailed = true;
          console.error('[App] Firestore error persisting converted tenant deals:', tenantErr);
        }
      }

      if (dbFailed) {
        triggerGlobalToast(
          language === 'he'
            ? 'המטבע עודכן מקומית אך אירעה שגיאה בשמירה לענן. אנא נסה שוב.'
            : 'Currency updated locally, but some records failed to sync to the database.',
          'err'
        );
      }
    }

    const originalPropId = mergedSourceProp.id;
    const updatedTenantById: Record<string, Tenant> = {};
    finalUpdatedTenants.forEach((t) => {
      if (t?.id) updatedTenantById[t.id] = t;
    });

    // Update all in-memory app states via functional updaters so stale closures cannot revert changes
    setProperties((prev) =>
      prev.map((p) => (p.id === originalPropId || p.id === finalProp.id ? finalProp : p))
    );
    setSelectedProperty((prev) =>
      prev && (prev.id === originalPropId || prev.id === finalProp.id) ? finalProp : prev
    );
    if (finalUpdatedTenants.length > 0 || finalProp.id !== originalPropId) {
      setTenants((prev) =>
        prev.map((t) => {
          const converted = t?.id ? updatedTenantById[t.id] : undefined;
          if (converted) return converted;
          if (finalProp.id !== originalPropId && t.propertyId === originalPropId) {
            return { ...t, propertyId: finalProp.id };
          }
          return t;
        })
      );
    }

    const totalConverted = result.convertedCounts.total;
    if (!dbFailed) {
      triggerGlobalToast(
        language === 'he'
          ? totalConverted > 0
            ? `המטבע עודכן ל-${newCurrency} ו-${totalConverted} פריטים הומרו לפי שערי העבר.`
            : `מטבע הנכס עודכן ל-${newCurrency}.`
          : totalConverted > 0
          ? `Currency updated to ${newCurrency} — ${totalConverted} item${totalConverted === 1 ? '' : 's'} converted using historical rates.`
          : `Property currency updated to ${newCurrency}.`,
        'success'
      );
      navigateToPropertiesInventory();
    }

    return {
      updatedProperty: finalProp,
      convertedCount: totalConverted,
    };
  };

  const handleRestoreUserProperties = useCallback(async () => {
    const uid = auth?.currentUser?.uid;
    const email = auth?.currentUser?.email;
    if (!uid) {
      triggerGlobalToast(language === 'he' ? 'יש להתחבר כדי לסנכרן נתונים' : 'Please sign in to sync database', 'info');
      return;
    }
    try {
      setIsUserDataLoading(true);
      const [cloudProps, cloudTenantsList, cloudContactsList, cloudSuppliersList] = await Promise.all([
        getProperties(uid, email || undefined),
        getTenants(uid, email || undefined),
        getContacts(uid, email || undefined),
        getSuppliers(uid, email || undefined)
      ]);
      const realProps = cloudProps.filter(p => !isSampleMockProperty(p));
      setProperties(normalizeProperties(realProps));
      setTenants(cloudTenantsList.filter(t => !isSampleMockProperty(t)));
      setContacts(deduplicateContacts(cloudContactsList.filter(c => !isSampleMockProperty(c))));
      setSuppliers(getUniqueSuppliers(cloudSuppliersList.filter(s => !isSampleMockProperty(s))));

      safeLocalStorageSetItem('property_genius_data', JSON.stringify(realProps));

      triggerGlobalToast(
        language === 'he' 
          ? `הנתונים סונכרנו בהצלחה (${realProps.length} נכסים)` 
          : `Synced successfully from database (${realProps.length} properties)`, 
        'success'
      );
    } catch (err) {
      console.error("Failed to restore properties from Firestore:", err);
      triggerGlobalToast(language === 'he' ? 'שגיאה בסנכרון הנתונים' : 'Error syncing from database', 'err');
    } finally {
      setIsUserDataLoading(false);
    }
  }, [language]);

  const handleSelectProperty = (prop: Property, phase?: 'planning' | 'work' | 'ready', tab?: string) => {
    logAnalyticsEvent('select_property', { 
      id: prop.id, 
      name: prop.name, 
      status: prop.status, 
      phase: phase || 'none' 
    });

    setBillToEdit(null);
    setIsDuplicatingBill(false);
    setSelectedProperty(prop);
    const resolvedPhase = phase || null;
    setViewPhase(resolvedPhase);
    if (tab) {
      setActiveDetailTab(tab);
    } else if (resolvedPhase === 'ready' || (prop.status === 'ready' && !resolvedPhase)) {
      setActiveDetailTab('Tenants');
    } else {
      setActiveDetailTab('Milestones');
    }
    navigate('detail', 'push');
  };

  const handleDeleteProperty = (id: string) => {
    logAnalyticsEvent('delete_property', { id });

    const propToDelete = properties.find(p => p.id === id) || propertyToDelete;
    if (propToDelete && isDemoPropertyItem(propToDelete)) {
      if (isGuestUser || !auth?.currentUser?.uid) {
        safeLocalStorageSetItem('demo_property_deleted_guest', 'true');
      } else {
        const uid = auth.currentUser.uid;
        safeLocalStorageSetItem(`demo_property_deleted_${uid}`, 'true');
        saveUserProfile(uid, { demoPropertyDeleted: true }).catch(() => {});
      }
    }

    setProperties(prev => prev.filter(p => p.id !== id));
    setPropertyToDelete(null);
    if (isAuthenticated && auth?.currentUser?.uid) {
      deleteProperty(id)
        .then(() => {
          // Toast removed per user request
        })
        .catch(err => {
          console.error("Firestore Property deletion error:", err);
          triggerGlobalToast('Failed to delete property. Please try again.', 'err');
        });
    }
  };

  const [activeDetailTab, _setActiveDetailTab] = useState<string>('Milestones');
  const setActiveDetailTab = (tab: string | ((prev: string) => string)) => {
    _setActiveDetailTab(prev => {
      const nextTab = typeof tab === 'function' ? tab(prev) : tab;
      logAnalyticsEvent('change_property_tab', { tab: nextTab, property_id: selectedProperty?.id || 'none' });
      return nextTab;
    });
  };
  const [milestoneToEdit, setMilestoneToEdit] = useState<Milestone | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [tenantToEdit, setTenantToEdit] = useState<Tenant | null>(null);
  const [taskToEdit, setTaskToEdit] = useState<MilestoneTask | null>(null);
  const [isDuplicatingTask, setIsDuplicatingTask] = useState(false);
  const [isDuplicatingBill, setIsDuplicatingBill] = useState(false);

  const onSaveMilestone = (milestone: Milestone) => {
    if (!selectedProperty) return;
    
    // Assign phase based on viewPhase or property status
    const currentPhase = viewPhase || (selectedProperty.status === 'work' ? 'work' : 'planning');
    
    const milestoneWithPhase: Milestone = {
      ...milestone,
      phase: currentPhase as any
    };

    // Check if we are updating an existing milestone
    const existingIndex = (selectedProperty.milestones || []).findIndex(m => m.id === milestone.id);
    
    let updatedMilestones: Milestone[];
    if (existingIndex >= 0) {
      updatedMilestones = [...(selectedProperty.milestones || [])];
      updatedMilestones[existingIndex] = milestoneWithPhase;
    } else {
      updatedMilestones = [...(selectedProperty.milestones || []), milestoneWithPhase];
    }

    const updatedProperty = {
      ...selectedProperty,
      milestones: updatedMilestones
    };
    handleUpdateProperty(updatedProperty);
    setMilestoneToEdit(null);

    // Task 3.1: Never show an interstitial after saving a milestone
    navigate('detail', 'push_back');
  };

  const handleSaveTenant = (t: Tenant, silent = false) => {
    const exists = tenants.find(ex => ex.id === t.id);
    const nextTenants = exists 
      ? tenants.map(ex => ex.id === t.id ? t : ex)
      : [...tenants, t];
    setTenants(nextTenants);
    if (!silent) {
      setTenantToEdit(null);
    } else if (tenantToEdit && tenantToEdit.id === t.id) {
      setTenantToEdit(t);
    }

    if (isAuthenticated && auth?.currentUser?.uid) {
      const userId = auth.currentUser.uid;
      saveTenant(userId, t)
        .then(() => console.log("[Firestore Sync] Tenant saved immediately safely:", t.id))
        .catch(err => console.error("[Firestore Sync] Tenant direct save error:", err));
    }

    try {
      safeLocalStorageSetItem('property_genius_tenants', JSON.stringify(nextTenants));
    } catch {}

    if (!silent) {
      if (t.addToContacts) {
        const isDuplicate = contacts.some(c => {
          const cFull = `${c.firstName || ''} ${c.lastName || ''}`.replace(/\s+/g, ' ').trim().toLowerCase();
          const tFull = `${t.firstName || ''} ${t.lastName || ''}`.replace(/\s+/g, ' ').trim().toLowerCase();
          if (cFull && tFull && cFull === tFull) return true;
          if (c.email && t.email && c.email.trim().toLowerCase() === t.email.trim().toLowerCase()) return true;
          const cPhone = (c.phone || '').replace(/[\s\-\(\)\+]/g, '');
          const tPhone = (t.phone || '').replace(/[\s\-\(\)\+]/g, '');
          if (cPhone && tPhone && cPhone.length >= 7 && cPhone === tPhone) return true;
          return false;
        });

        if (!isDuplicate) {
          const newContact: MilestoneContact = {
            id: Math.random().toString(36).substring(2, 9),
            firstName: t.firstName,
            lastName: t.lastName,
            email: t.email,
            phone: t.phone,
            profession: 'guest',
            company: 'Tenant',
            notes: `Added from tenant: ${t.firstName} ${t.lastName}`.trim(),
            notified: false
          };
          setContacts(prev => deduplicateContacts([...prev, newContact]));

          if (isAuthenticated && auth?.currentUser?.uid) {
            const userId = auth.currentUser.uid;
            saveContact(userId, newContact)
              .then(() => console.log("[Firestore Sync] Associated tenant contact saved immediately safely:", newContact.id))
              .catch(err => console.error("[Firestore Sync] Associated contact direct save error:", err));
          }
        }
      }

      // Task 3.1: Never show an interstitial after saving a tenant
      navigate('detail', 'push_back');
    }
  };

  const handleSaveTenantSilent = (t: Tenant) => {
    handleSaveTenant(t, true);
  };

  const handleSaveTask = (task: MilestoneTask) => {
    if (!selectedProperty) return;
    const currentPhase = viewPhase || (selectedProperty.status === 'ready' ? 'ready' : selectedProperty.status === 'work' ? 'work' : 'planning');
    const taskWithPhase: MilestoneTask = {
      ...task,
      phase: task.phase || (currentPhase as any)
    };
    const propertyTasks = selectedProperty.tasks || [];
    let updatedTasks: MilestoneTask[];
    if (taskToEdit && !isDuplicatingTask) {
      updatedTasks = propertyTasks.map(t => t.id === task.id ? taskWithPhase : t);
    } else {
      updatedTasks = [...propertyTasks, taskWithPhase];
      // Section 6: Track first_reminder_set once per user
      const uid = auth?.currentUser?.uid || 'guest';
      const firstRemKey = `pg_first_reminder_set_${uid}`;
      if (safeLocalStorageGetItem(firstRemKey) !== 'true') {
        safeLocalStorageSetItem(firstRemKey, 'true');
        logAnalyticsEvent('first_reminder_set', { source: 'task', has_due_date: Boolean(task.dueDate) });
      }
    }
    handleUpdateProperty({ ...selectedProperty, tasks: updatedTasks });
    setTaskToEdit(null);
    setIsDuplicatingTask(false);
    setActiveDetailTab('Tasks');
    navigate('detail', 'push_back');
  };

  const handleDeleteTask = (id: string) => {
    if (!selectedProperty) return;
    const propertyTasks = selectedProperty.tasks || [];
    const updatedTasks = propertyTasks.filter(t => t.id !== id);
    handleUpdateProperty({ ...selectedProperty, tasks: updatedTasks });
  };

  const handleDeleteTenant = (tenantId: string) => {
    setTenants(prev => {
      const target = prev.find(t => t.id === tenantId);
      let updated = prev.filter(t => t.id !== tenantId);

      if (target) {
        const targetProp = (target.propertyId || '').trim();
        const targetFn = (target.firstName || '').trim().toLowerCase();
        const targetLn = (target.lastName || '').trim().toLowerCase();
        const targetStart = (target.startDate || '').trim();
        const targetEnd = (target.endDate || '').trim();

        const duplicates = prev.filter(t => {
          if (t.id === tenantId) return false;
          const prop = (t.propertyId || '').trim();
          const fn = (t.firstName || '').trim().toLowerCase();
          const ln = (t.lastName || '').trim().toLowerCase();
          const start = (t.startDate || '').trim();
          const end = (t.endDate || '').trim();
          return prop === targetProp && fn === targetFn && ln === targetLn && start === targetStart && end === targetEnd;
        });

        if (duplicates.length > 0) {
          const duplicateIds = new Set(duplicates.map(d => d.id));
          updated = updated.filter(t => !duplicateIds.has(t.id));

          if (isAuthenticated && auth?.currentUser?.uid) {
            duplicates.forEach(d => {
              if (d.id) {
                deleteTenant(d.id).catch(err => console.error("Firestore duplicate deletion error:", err));
              }
            });
          }
        }
      }

      safeLocalStorageSetItem('property_genius_tenants', JSON.stringify(updated));
      return updated;
    });

    if (isAuthenticated && auth?.currentUser?.uid) {
      deleteTenant(tenantId).catch(err => console.error("Firestore Tenant deletion error:", err));
    }
  };

  const handleSaveBill = (bill: Bill) => {
    if (!selectedProperty) return;
    const currentPhase = viewPhase || (selectedProperty.status === 'ready' ? 'ready' : selectedProperty.status === 'work' ? 'work' : 'planning');
    const billWithPhase: Bill = {
      ...bill,
      amount: typeof bill.amount === 'number' && !isNaN(bill.amount) ? bill.amount : (parseFloat(String(bill.amount || '0')) || 0),
      phase: bill.phase || (currentPhase as any)
    };

    const isEditing = !!billToEdit && !isDuplicatingBill;
    logAnalyticsEvent('save_bill_or_expense', {
      action: isEditing ? 'edit' : 'create',
      category: bill.category || 'none',
      amount: bill.amount,
      status: bill.status,
      phase: billWithPhase.phase,
      propertyId: selectedProperty.id
    });

    const propertyBills = selectedProperty.bills || [];
    let updatedBills: Bill[];
    if (billToEdit && !isDuplicatingBill) {
      updatedBills = propertyBills.map(b => b.id === bill.id ? billWithPhase : b);
    } else {
      updatedBills = [...propertyBills, billWithPhase];
    }

    // Auto-link selected supplier to property's serviceIds for one-to-many relationship
    let updatedServiceIds = selectedProperty.serviceIds || [];
    const matchedSupplier = (suppliers || []).find(s => s.name.trim().toLowerCase() === bill.name.trim().toLowerCase());
    if (matchedSupplier && !updatedServiceIds.includes(matchedSupplier.id)) {
      updatedServiceIds = [...updatedServiceIds, matchedSupplier.id];
    }

    handleUpdateProperty({ 
      ...selectedProperty, 
      bills: updatedBills,
      serviceIds: updatedServiceIds
    });
    setBillToEdit(null);
    setIsDuplicatingBill(false);
    setActiveDetailTab('Expenses');
    navigate('detail', 'push_back');
  };

  const handleAddExpense = () => {
    setBillToEdit(null);
    setIsDuplicatingBill(false);
    navigate('add-expense', 'slide_up');
  };

  const handleDeleteBill = (id: string) => {
    if (!selectedProperty) return;
    logAnalyticsEvent('delete_bill_or_expense', {
      id,
      propertyId: selectedProperty.id
    });

    if (id.startsWith('ms-exp-')) {
      const updatedMilestones = (selectedProperty.milestones || []).map(m => ({
        ...m,
        expenses: (m.expenses || []).filter(e => `ms-exp-${m.id}-${e.id}` !== id)
      }));
      handleUpdateProperty({ ...selectedProperty, milestones: updatedMilestones });
      return;
    }

    const propertyBills = selectedProperty.bills || [];
    const updatedBills = propertyBills.filter(b => b.id !== id);
    handleUpdateProperty({ ...selectedProperty, bills: updatedBills });
  };

  const onDeleteMilestone = (milestoneId: string) => {
    if (!selectedProperty) return;
    const updatedProperty = {
      ...selectedProperty,
      milestones: (selectedProperty.milestones || []).filter(m => m.id !== milestoneId)
    };
    handleUpdateProperty(updatedProperty);
  };

  const onUpdateMilestoneSilent = (milestone: Milestone) => {
    if (!selectedProperty) return;
    const existingIndex = (selectedProperty.milestones || []).findIndex(m => m.id === milestone.id);
    if (existingIndex < 0) return;

    const updatedMilestones = [...(selectedProperty.milestones || [])];
    updatedMilestones[existingIndex] = milestone;

    const updatedProperty = {
      ...selectedProperty,
      milestones: updatedMilestones
    };
    handleUpdateProperty(updatedProperty, true);
  };

  // Splash timeout
  useEffect(() => {
    if (nav.currentScreen === 'splash') {
      if (authLoading) return;
      const timer = setTimeout(() => {
        if (isSignUpOnboardingActive || isSignUpOnboardingActiveRef.current) {
          navigate('auth', 'none');
        } else if (isAuthenticated) {
          navigate('dashboard', 'push');
        } else {
          navigate('auth', 'none');
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [nav.currentScreen, isAuthenticated, authLoading, isSignUpOnboardingActive]);

  const handleClearCache = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn("Storage Engine clear failed:", e);
    }
    setProperties([]);
    setContacts([]);
    setTenants([]);
    setUserProfile({
      name: '',
      email: '',
      phone: '',
      company: '',
      image: getDefaultAvatarIcon('KeyCollect')
    });
    setIsAuthenticated(false);
    navigate('splash', 'none');
  };

  return (
    <div className="fixed inset-0 bg-[#0e150f] text-[#dce5da] font-sans overflow-hidden">
      {hasValidMapsKey ? (
        <APIProvider apiKey={GOOGLE_MAPS_API_KEY} version="weekly">
          <AppContent
            nav={nav}
            navigate={navigate}
            properties={properties}
            handleEditProperty={handleEditProperty}
            handleSelectProperty={handleSelectProperty}
            setPropertyToDelete={setPropertyToDelete}
            onSaveProperty={onSaveProperty}
            editingProperty={editingProperty}
            selectedProperty={selectedProperty}
            propertyToDelete={propertyToDelete}
            setPropertyToDeleteNull={() => setPropertyToDelete(null)}
            handleDeleteProperty={handleDeleteProperty}
            resetEditingProperty={() => setEditingProperty(null)}
            onSaveMilestone={onSaveMilestone}
            onDeleteMilestone={onDeleteMilestone}
            onSaveTenant={handleSaveTenant}
            onSaveTenantSilent={handleSaveTenantSilent}
            onDeleteTenant={handleDeleteTenant}
            onSaveTask={handleSaveTask}
            onDeleteTask={handleDeleteTask}
            onSaveBill={handleSaveBill}
            onDeleteBill={handleDeleteBill}
            billToEdit={billToEdit}
            setBillToEdit={setBillToEdit}
            milestoneToEdit={milestoneToEdit}
            setMilestoneToEdit={setMilestoneToEdit}
            selectedMilestone={selectedMilestone}
            setSelectedMilestone={setSelectedMilestone}
            onUpdateMilestoneSilent={onUpdateMilestoneSilent}
            tenantToEdit={tenantToEdit}
            setTenantToEdit={setTenantToEdit}
            taskToEdit={taskToEdit}
            setTaskToEdit={setTaskToEdit}
            onUpdateProperty={handleUpdateProperty}
            setSelectedProperty={setSelectedProperty}
            viewPhase={viewPhase}
            setViewPhase={setViewPhase}
            contacts={contacts}
            setContacts={setContacts}
            contactToEdit={contactToEdit}
            setContactToEdit={setContactToEdit}
            tenants={tenants}
            activeDetailTab={activeDetailTab}
            setActiveDetailTab={setActiveDetailTab}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            isAuthenticated={isAuthenticated}
            setIsAuthenticated={setIsAuthenticated}
            showLogoutConfirm={showLogoutConfirm}
            setShowLogoutConfirm={setShowLogoutConfirm}
            onClearCache={handleClearCache}
            globalToast={globalToast}
            setGlobalToast={setGlobalToast}
            suppliers={suppliers}
            setSuppliers={setSuppliers}
            isOnboardingOpen={isOnboardingOpen}
            setIsOnboardingOpen={setIsOnboardingOpen}
            isVideoTutorialOpen={isVideoTutorialOpen}
            setIsVideoTutorialOpen={setIsVideoTutorialOpen}
            viewStatsRevenueDetails={viewStatsRevenueDetails}
            setViewStatsRevenueDetails={setViewStatsRevenueDetails}
            scrollStatsToBottom={scrollStatsToBottom}
            setScrollStatsToBottom={setScrollStatsToBottom}
            isPro={isPro}
            onCheckToolUsage={checkAndIncrementToolUsage}
            onShowUpgradeModal={(title, message) => setUpgradeModal({ show: true, title, message })}
            draggedPropertyId={draggedPropertyId}
            handlePropertyDragStart={handlePropertyDragStart}
            handlePropertyDragOver={handlePropertyDragOver}
            handlePropertyDragEnd={handlePropertyDragEnd}
            handlePropertyMove={handlePropertyMove}
            setProperties={setProperties}
            isUserDataLoading={isUserDataLoading}
            setIsUserDataLoading={setIsUserDataLoading}
            onRestoreProperties={handleRestoreUserProperties}
            isSignUpWizardActive={isSignUpOnboardingActive}
            onboardingHandoffToken={onboardingHandoffToken}
            onStartSignUpWizard={() => setSignUpOnboardingActive(true)}
            onExitSignUpWizard={handleExitSignUpWizard}
            onBeginOnboardingAuth={handleBeginOnboardingAuth}
            onSaveOnboardingProperty={handleSaveOnboardingProperty}
            onCompleteOnboarding={handleCompleteOnboarding}
            setIntegrationsTrigger={setIntegrationsTrigger}
            onConvertPropertyCurrency={handleConvertPropertyCurrency}
            onUpdateHideCurrencyChangeAlert={handleUpdateHideCurrencyChangeAlert}
          />
        </APIProvider>
      ) : (
        <AppContent
          nav={nav}
          navigate={navigate}
          properties={properties}
          handleEditProperty={handleEditProperty}
          handleSelectProperty={handleSelectProperty}
          setPropertyToDelete={setPropertyToDelete}
          onSaveProperty={onSaveProperty}
          editingProperty={editingProperty}
          selectedProperty={selectedProperty}
          propertyToDelete={propertyToDelete}
          setPropertyToDeleteNull={() => setPropertyToDelete(null)}
          handleDeleteProperty={handleDeleteProperty}
          resetEditingProperty={() => setEditingProperty(null)}
          onSaveMilestone={onSaveMilestone}
          onDeleteMilestone={onDeleteMilestone}
          onSaveTenant={handleSaveTenant}
          onSaveTenantSilent={handleSaveTenantSilent}
          onDeleteTenant={handleDeleteTenant}
          onSaveTask={handleSaveTask}
          onDeleteTask={handleDeleteTask}
          onSaveBill={handleSaveBill}
          onDeleteBill={handleDeleteBill}
          billToEdit={billToEdit}
          setBillToEdit={setBillToEdit}
          milestoneToEdit={milestoneToEdit}
          setMilestoneToEdit={setMilestoneToEdit}
          selectedMilestone={selectedMilestone}
          setSelectedMilestone={setSelectedMilestone}
          onUpdateMilestoneSilent={onUpdateMilestoneSilent}
          tenantToEdit={tenantToEdit}
          setTenantToEdit={setTenantToEdit}
          taskToEdit={taskToEdit}
          setTaskToEdit={setTaskToEdit}
          onUpdateProperty={handleUpdateProperty}
          setSelectedProperty={setSelectedProperty}
          viewPhase={viewPhase}
          setViewPhase={setViewPhase}
          contacts={contacts}
          setContacts={setContacts}
          contactToEdit={contactToEdit}
          setContactToEdit={setContactToEdit}
          tenants={tenants}
          activeDetailTab={activeDetailTab}
          setActiveDetailTab={setActiveDetailTab}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
          showLogoutConfirm={showLogoutConfirm}
          setShowLogoutConfirm={setShowLogoutConfirm}
          onClearCache={handleClearCache}
          globalToast={globalToast}
          setGlobalToast={setGlobalToast}
          suppliers={suppliers}
          setSuppliers={setSuppliers}
          isOnboardingOpen={isOnboardingOpen}
          setIsOnboardingOpen={setIsOnboardingOpen}
          isVideoTutorialOpen={isVideoTutorialOpen}
          setIsVideoTutorialOpen={setIsVideoTutorialOpen}
          viewStatsRevenueDetails={viewStatsRevenueDetails}
          setViewStatsRevenueDetails={setViewStatsRevenueDetails}
          scrollStatsToBottom={scrollStatsToBottom}
          setScrollStatsToBottom={setScrollStatsToBottom}
          isPro={isPro}
          onCheckToolUsage={checkAndIncrementToolUsage}
          onShowUpgradeModal={(title, message) => setUpgradeModal({ show: true, title, message })}
          draggedPropertyId={draggedPropertyId}
          handlePropertyDragStart={handlePropertyDragStart}
          handlePropertyDragOver={handlePropertyDragOver}
          handlePropertyDragEnd={handlePropertyDragEnd}
          handlePropertyMove={handlePropertyMove}
          setProperties={setProperties}
          isUserDataLoading={isUserDataLoading}
          setIsUserDataLoading={setIsUserDataLoading}
          onRestoreProperties={handleRestoreUserProperties}
          isSignUpWizardActive={isSignUpOnboardingActive}
          onboardingHandoffToken={onboardingHandoffToken}
          onStartSignUpWizard={() => setSignUpOnboardingActive(true)}
          onExitSignUpWizard={handleExitSignUpWizard}
          onBeginOnboardingAuth={handleBeginOnboardingAuth}
          onSaveOnboardingProperty={handleSaveOnboardingProperty}
          onCompleteOnboarding={handleCompleteOnboarding}
          setIntegrationsTrigger={setIntegrationsTrigger}
          onConvertPropertyCurrency={handleConvertPropertyCurrency}
          onUpdateHideCurrencyChangeAlert={handleUpdateHideCurrencyChangeAlert}
        />
      )}

      {/* Floating AI Chatbot Assistant */}
      {isAuthenticated && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth' && (
        <AIChatWidget
          properties={properties}
          tenants={tenantsState}
          contacts={contacts}
          currentScreen={nav.currentScreen}
          hideFloatingButton={
            nav.currentScreen === 'tools' ||
            nav.currentScreen === 'design'
          }
          onSaveProperty={onSaveProperty}
          onSelectProperty={handleSelectProperty}
          onNavigate={navigate}
          onSaveTenant={handleSaveTenant}
          onCheckToolUsage={checkAndIncrementToolUsage}
        />
      )}

      {/* Customized Premium Upgrade Plans Dialog Modal */}
      {typeof document !== 'undefined' && document.body && upgradeModal.show && createPortal(
        <AnimatePresence>
          <div key="upgrade-modal-portal" className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              key="upgrade-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setUpgradeModal(prev => ({ ...prev, show: false }))}
              className="absolute inset-0 bg-[#060907]/80 backdrop-blur-md"
            />
            {/* Modal Box */}
            <motion.div
              key="upgrade-modal-dialog"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-[#0e1410] border-2 border-[#2ece72]/30 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden z-10 text-center"
            >
              {/* Decorative radial gradient glow */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#2ece72]/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#2ece72]/5 rounded-full blur-3xl" />

              <div className="relative z-10 flex flex-col items-center">
                {/* Visual Crown icon with glowing green badge */}
                <div className="w-16 h-16 bg-[#2ece72]/10 rounded-3xl flex items-center justify-center border border-[#2ece72]/30 text-[#2ece72] shadow-lg shadow-[#2ece72]/10 mb-6 shrink-0">
                  <Crown size={32} className="text-[#2ece72]" />
                </div>

                <h3 className="text-2xl font-black text-white px-2 tracking-tight leading-tight mb-3">
                  {upgradeModal.title}
                </h3>

                <p className="text-sm text-[#869486] font-medium leading-relaxed mb-8 px-1">
                  {upgradeModal.message}
                </p>

                {/* Dual Option Column */}
                <div className="w-full space-y-4">
                  <button
                    onClick={() => {
                      setUpgradeModal(prev => ({ ...prev, show: false }));
                      if (isGuestUser) {
                        triggerGuestNotice('upgrade');
                      } else {
                        navigate('billing', 'push');
                      }
                    }}
                    className="w-full bg-[#2ece72] hover:bg-[#3ce583] text-[#0e1410] font-black py-4.5 rounded-2xl shadow-xl shadow-[#2ece72]/10 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-sm tracking-wider uppercase"
                  >
                    {language === 'he' ? 'שדרג ל-PRO עכשיו' : 'Upgrade to PRO'}
                  </button>

                  <button
                    onClick={() => setUpgradeModal(prev => ({ ...prev, show: false }))}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-4.5 rounded-2xl transition-all cursor-pointer text-sm"
                  >
                    {language === 'he' ? 'חזור' : 'Go Back'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </AnimatePresence>,
        document.body
      )}

      {/* Guest Restriction Alert Modal */}
      {typeof document !== 'undefined' && document.body && guestModal.show && createPortal(
        <AnimatePresence>
          <div key="guest-modal-portal" className="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              key="guest-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGuestModal(prev => ({ ...prev, show: false }))}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />
            
            {/* Modal Content Box */}
            <motion.div
              key="guest-modal-dialog"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative z-10 max-w-sm w-full bg-[#121813] border border-[#2ecc71]/40 rounded-3xl p-6 shadow-2xl text-center overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#2ecc71]/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="w-14 h-14 bg-[#2ecc71]/10 border border-[#2ecc71]/30 rounded-2xl flex items-center justify-center text-[#2ecc71] mx-auto mb-4 shadow-lg shadow-[#2ecc71]/10">
                <Lock size={28} />
              </div>
              
              <h3 className="text-xl font-black text-white mb-2 leading-snug">
                {guestModal.title}
              </h3>
              
              <p className="text-xs text-[#869486] font-medium leading-relaxed mb-6">
                {guestModal.message}
              </p>
              
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setGuestModal(prev => ({ ...prev, show: false }));
                    firebaseSignOut(auth).catch(() => {});
                    navigate('auth', 'push');
                  }}
                  className="w-full py-3.5 bg-[#2ecc71] hover:bg-[#27ae60] text-[#0a110b] font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl shadow-[#2ecc71]/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <UserCheck size={16} />
                  <span>{language === 'he' ? 'הרשם / התחבר עכשיו' : 'Sign Up / Log In Now'}</span>
                </button>
                
                <button
                  onClick={() => setGuestModal(prev => ({ ...prev, show: false }))}
                  className="w-full py-3 bg-[#1a211b] hover:bg-[#252f27] text-[#869486] hover:text-white font-bold text-xs rounded-2xl transition-all cursor-pointer"
                >
                  {language === 'he' ? 'המשך במצב אורח' : 'Continue as Guest'}
                </button>
              </div>
            </motion.div>
          </div>
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

interface AppContentProps {
  nav: NavigationState;
  navigate: (screen: Screen, direction?: TransitionDirection) => void;
  properties: Property[];
  handleEditProperty: (prop: Property) => void;
  handleSelectProperty: (prop: Property, phase?: 'planning' | 'work' | 'ready') => void;
  setPropertyToDelete: (prop: Property) => void;
  onSaveProperty: (prop: Property, bypassNavigation?: boolean, silent?: boolean) => void | Promise<void>;
  viewPhase: 'planning' | 'work' | 'ready' | null;
  editingProperty: Property | null;
  selectedProperty: Property | null;
  propertyToDelete: Property | null;
  setPropertyToDeleteNull: () => void;
  handleDeleteProperty: (id: string) => void;
  resetEditingProperty: () => void;
  onSaveMilestone: (m: Milestone) => void;
  onDeleteMilestone: (id: string) => void;
  onSaveTenant: (t: Tenant) => void;
  onSaveTenantSilent?: (t: Tenant) => void;
  onDeleteTenant: (id: string) => void;
  onSaveTask: (t: MilestoneTask) => void;
  onDeleteTask: (id: string) => void;
  onSaveBill: (bill: Bill) => void;
  onDeleteBill: (id: string) => void;
  billToEdit: Bill | null;
  setBillToEdit: (b: Bill | null) => void;
  milestoneToEdit: Milestone | null;
  setMilestoneToEdit: (m: Milestone | null) => void;
  selectedMilestone: Milestone | null;
  setSelectedMilestone: (m: Milestone | null) => void;
  onUpdateMilestoneSilent: (m: Milestone) => void;
  tenantToEdit: Tenant | null;
  setTenantToEdit: (t: Tenant | null) => void;
  taskToEdit: MilestoneTask | null;
  setTaskToEdit: (t: MilestoneTask | null) => void;
  onUpdateProperty: (p: Property, silent?: boolean) => void;
  setSelectedProperty: (p: Property | null) => void;
  setViewPhase: (phase: 'planning' | 'work' | 'ready' | null) => void;
  contacts: MilestoneContact[];
  setContacts: React.Dispatch<React.SetStateAction<MilestoneContact[]>>;
  contactToEdit: MilestoneContact | null;
  setContactToEdit: (c: MilestoneContact | null) => void;
  tenants: Tenant[];
  activeDetailTab: string;
  setActiveDetailTab: (s: string) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  isAuthenticated: boolean;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  showLogoutConfirm: boolean;
  setShowLogoutConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  onClearCache: () => void;
  globalToast: { message: string; type: 'success' | 'err' | 'info' } | null;
  setGlobalToast: React.Dispatch<React.SetStateAction<{ message: string; type: 'success' | 'err' | 'info' } | null>>;
  suppliers: SupplierService[];
  setSuppliers: React.Dispatch<React.SetStateAction<SupplierService[]>>;
  isOnboardingOpen?: boolean;
  setIsOnboardingOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  isVideoTutorialOpen?: boolean;
  setIsVideoTutorialOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  viewStatsRevenueDetails: boolean;
  setViewStatsRevenueDetails: React.Dispatch<React.SetStateAction<boolean>>;
  scrollStatsToBottom: boolean;
  setScrollStatsToBottom: React.Dispatch<React.SetStateAction<boolean>>;
  isPro?: boolean;
  onCheckToolUsage?: (toolName: 'AI Chatbot' | 'AI Portfolio Assistant' | 'Service Radar') => boolean;
  onOpenPLReport?: () => void;
  onShowUpgradeModal?: (title: string, message: string) => void;
  draggedPropertyId?: string | null;
  handlePropertyDragStart?: (e: React.DragEvent, id: string) => void;
  handlePropertyDragOver?: (e: React.DragEvent, id: string) => void;
  handlePropertyDragEnd?: () => void;
  handlePropertyMove?: (id: string, direction: 'up' | 'down') => void;
  setProperties?: React.Dispatch<React.SetStateAction<Property[]>>;
  isUserDataLoading?: boolean;
  setIsUserDataLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  onRestoreProperties?: () => void;
  isSignUpWizardActive?: boolean;
  onboardingHandoffToken?: string | null;
  onStartSignUpWizard?: () => void;
  onExitSignUpWizard?: () => void;
  onBeginOnboardingAuth?: () => void;
  onSaveOnboardingProperty?: (property: Property, userId?: string) => Promise<void> | void;
  onCompleteOnboarding?: () => void;
  setIntegrationsTrigger?: React.Dispatch<React.SetStateAction<number>>;
  onConvertPropertyCurrency?: (
    property: Property,
    oldCurrency: string,
    newCurrency: string
  ) => Promise<{ updatedProperty: Property; convertedCount: number }>;
  onUpdateHideCurrencyChangeAlert?: (hide: boolean) => void;
}



function AppContent({
  isUserDataLoading,
  setIsUserDataLoading,
  onRestoreProperties,
  nav,
  navigate,
  properties,
  handleEditProperty,
  handleSelectProperty,
  setPropertyToDelete,
  onSaveProperty,
  viewPhase,
  setViewPhase,
  editingProperty,
  selectedProperty,
  propertyToDelete,
  setPropertyToDeleteNull,
  handleDeleteProperty,
  resetEditingProperty,
  onSaveMilestone,
  onDeleteMilestone,
  onSaveTenant,
  onSaveTenantSilent,
  onDeleteTenant,
  onSaveTask,
  onDeleteTask,
  onSaveBill,
  onDeleteBill,
  billToEdit,
  setBillToEdit,
  activeDetailTab,
  setActiveDetailTab,
  milestoneToEdit,
  setMilestoneToEdit,
  selectedMilestone,
  setSelectedMilestone,
  onUpdateMilestoneSilent,
  tenantToEdit,
  setTenantToEdit,
  taskToEdit,
  setTaskToEdit,
  onUpdateProperty,
  setSelectedProperty,
  contacts,
  setContacts,
  contactToEdit,
  setContactToEdit,
  tenants,
  userProfile,
  setUserProfile,
  isAuthenticated,
  setIsAuthenticated,
  showLogoutConfirm,
  setShowLogoutConfirm,
  onClearCache,
  globalToast,
  setGlobalToast,
  suppliers,
  setSuppliers,
  isOnboardingOpen = false,
  setIsOnboardingOpen = () => {},
  isVideoTutorialOpen = false,
  setIsVideoTutorialOpen = () => {},
  viewStatsRevenueDetails,
  setViewStatsRevenueDetails,
  scrollStatsToBottom,
  setScrollStatsToBottom,
  isPro,
  onCheckToolUsage,
  onOpenPLReport,
  onShowUpgradeModal,
  draggedPropertyId,
  handlePropertyDragStart,
  handlePropertyDragOver,
  handlePropertyDragEnd,
  handlePropertyMove,
  setProperties,
  isSignUpWizardActive = false,
  onboardingHandoffToken = null,
  onStartSignUpWizard,
  onExitSignUpWizard,
  onBeginOnboardingAuth,
  onSaveOnboardingProperty,
  onCompleteOnboarding,
  setIntegrationsTrigger,
  onConvertPropertyCurrency,
  onUpdateHideCurrencyChangeAlert,
}: AppContentProps) {
  const { t, isRTL, language, currencySymbol, theme } = useLanguage();
  const isLight = theme === 'light';
  const isGuestUser = Boolean(
    auth?.currentUser?.isAnonymous ||
    userProfile?.isGuest ||
    userProfile?.email === 'guest@propertygenius.ai' ||
    auth?.currentUser?.email === 'guest@propertygenius.ai' ||
    (auth?.currentUser &&
      !auth.currentUser.email &&
      !userProfile?.email &&
      !(auth.currentUser.providerData || []).some((p) => Boolean(p?.email)))
  );
  const [selectedBlogArticle, setSelectedBlogArticle] = useState<BlogArticle | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isGlobalCurrencyOpen, setIsGlobalCurrencyOpen] = useState(false);
  const [isQuickPickOpen, setIsQuickPickOpen] = useState(false);
  const authUid = auth?.currentUser?.uid || '';
  const authDisplayName = auth?.currentUser?.displayName || '';
  const authProviderDisplayName =
    (auth?.currentUser?.providerData || [])
      .map((p) => (p?.displayName || '').trim())
      .find(Boolean) || '';

  const resolvedUserFirstName = useMemo(() => {
    if (isGuestUser) return '';
    const isGeneric = (val?: string | null) => {
      const trimmed = (val || '').trim();
      if (!trimmed || trimmed.includes('@')) return true;
      const lower = trimmed.toLowerCase();
      return (
        lower === 'guest explorer' ||
        lower === 'registered user' ||
        lower === 'guest' ||
        lower === 'user' ||
        lower === 'keycollect'
      );
    };

    const cachedName = authUid
      ? (safeLocalStorageGetItem(`kc_user_display_name_${authUid}`) || '').trim()
      : '';
    const candidates = [
      userProfile?.fullName,
      userProfile?.name,
      authDisplayName,
      authProviderDisplayName,
      cachedName,
    ];
    const bestName = (candidates.find((c) => !isGeneric(c)) || '').trim();
    if (!bestName) return '';
    if (authUid && bestName !== cachedName) {
      safeLocalStorageSetItem(`kc_user_display_name_${authUid}`, bestName);
    }
    return bestName.split(/\s+/)[0].trim();
  }, [
    isGuestUser,
    isAuthenticated,
    authUid,
    authDisplayName,
    authProviderDisplayName,
    userProfile?.fullName,
    userProfile?.name,
    userProfile?.email,
  ]);

  const handleQuickPickAction = useCallback(
    (action: QuickPickActionType, prop: Property) => {
      const propPhase: 'planning' | 'work' | 'ready' =
        prop.status === 'ready' ? 'ready' : prop.status === 'work' ? 'work' : 'planning';

      setSelectedProperty(prop);

      if (action === 'task') {
        setViewPhase(propPhase);
        setTaskToEdit(null);
        setIsDuplicatingTask(false);
        setActiveDetailTab('Tasks');
        navigate('add-task', 'slide_up');
      } else if (action === 'milestone') {
        const milestonePhase: 'planning' | 'work' = propPhase === 'work' ? 'work' : 'planning';
        setViewPhase(milestonePhase);
        setMilestoneToEdit(null);
        navigate('add-milestone', 'push');
      } else if (action === 'expense') {
        setViewPhase(propPhase);
        setBillToEdit(null);
        setIsDuplicatingBill(false);
        setActiveDetailTab('Expenses');
        navigate('add-expense', 'slide_up');
      } else if (action === 'tenant') {
        setViewPhase('ready');
        setTenantToEdit(null);
        setActiveDetailTab('Tenants');
        navigate('add-tenant', 'slide_up');
      }
    },
    [
      navigate,
      setSelectedProperty,
      setViewPhase,
      setTaskToEdit,
      setMilestoneToEdit,
      setBillToEdit,
      setTenantToEdit,
      setActiveDetailTab,
    ]
  );

  useEffect(() => {
    (window as any).__isCurrencyOpen = isGlobalCurrencyOpen;
  }, [isGlobalCurrencyOpen]);

  useEffect(() => {
    (window as any).openCurrencyConverter = () => setIsGlobalCurrencyOpen(true);
    (window as any).openVideoTutorial = () => setIsVideoTutorialOpen(true);
    return () => {
      delete (window as any).openCurrencyConverter;
      delete (window as any).openVideoTutorial;
    };
  }, [setIsVideoTutorialOpen]);

  useEffect(() => {
    const handleOpenBlogArticleEvent = (e: any) => {
      if (e.detail) {
        setSelectedBlogArticle(e.detail);
        navigate('blog-article', 'push');
      }
    };
    window.addEventListener('open-blog-article', handleOpenBlogArticleEvent);
    return () => {
      window.removeEventListener('open-blog-article', handleOpenBlogArticleEvent);
    };
  }, []);

  const [isDuplicatingTask, setIsDuplicatingTask] = useState(false);
  const [isDuplicatingBill, setIsDuplicatingBill] = useState(false);

  const handleAddExpense = () => {
    setBillToEdit(null);
    setIsDuplicatingBill(false);
    navigate('add-expense', 'slide_up');
  };

  const [alertNavigationTarget, setAlertNavigationTarget] = useState<{ type: string; id: string; timestamp: number } | null>(null);
  const [activeGlobalAlert, setActiveGlobalAlert] = useState<{
    id: string;
    title: string;
    message: string;
    propertyName?: string;
    propertyId?: string;
    itemType?: 'task' | 'bill' | 'milestone_reminder' | string;
    phase?: 'planning' | 'work' | 'ready';
    billId?: string;
  } | null>(null);

  // System message states (updates/announcements from Firebase)
  const [activeSystemMessage, setActiveSystemMessage] = useState<any>(null);
  const [systemMessageClosed, setSystemMessageClosed] = useState<boolean>(false);

  // FCM / Push notification state variables
  const [fcmToken, setFcmToken] = useState<string | null>(() => safeLocalStorageGetItem('fcm_token'));
  const [fcmPermission, setFcmPermission] = useState<string>(() => typeof Notification !== 'undefined' ? Notification.permission : 'default');
  const [fcmRegistering, setFcmRegistering] = useState<boolean>(false);
  const [fcmNotificationsList, setFcmNotificationsList] = useState<any[]>([]);

  // System Alerts (In-App campaigns / FCM notifications marked with system-alert key)
  const [systemAlerts, setSystemAlerts] = useState<SystemAlertItem[]>(() => {
    try {
      const raw = safeLocalStorageGetItem('property_genius_system_alerts');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed to load system alerts from storage:", e);
    }
    return [
      {
        id: 'sys-alert-gmail-initial',
        type: 'system',
        isSystem: true,
        title: 'Processing payment email',
        description: 'Turn payment emails into expense items',
        target: 'gmail-integration',
        systemAlertKey: 'gmail-integration',
        date: new Date().toISOString(),
        completed: false,
        category: 'Gmail Integration'
      }
    ];
  });

  // Keep system alerts in localStorage in sync
  useEffect(() => {
    try {
      safeLocalStorageSetItem('property_genius_system_alerts', JSON.stringify(systemAlerts));
    } catch (e) {
      console.warn("Failed to persist system alerts:", e);
    }
  }, [systemAlerts]);

  const handleUpdateSystemAlerts = (updated: SystemAlertItem[]) => {
    setSystemAlerts(updated);
    try {
      safeLocalStorageSetItem('property_genius_system_alerts', JSON.stringify(updated));
    } catch (e) {
      console.warn("Failed to persist system alerts:", e);
    }
  };

  // Helper to accurately detect if any incoming FCM / Firestore / Broadcast message is a system alert campaign
  const detectSystemAlert = (input: any): { 
    isSystemAlert: boolean; 
    targetKey: string; 
    title: string; 
    body: string; 
    date?: string; 
  } | null => {
    if (!input || typeof input !== 'object') return null;

    const candidates: any[] = [];
    if (input.data && typeof input.data === 'object') {
      candidates.push(input.data);
      if (input.data.additionalOptions && typeof input.data.additionalOptions === 'object') candidates.push(input.data.additionalOptions);
      if (input.data.customData && typeof input.data.customData === 'object') candidates.push(input.data.customData);
      if (input.data.data && typeof input.data.data === 'object') candidates.push(input.data.data);
    }
    if (input.additionalOptions && typeof input.additionalOptions === 'object') candidates.push(input.additionalOptions);
    if (input.customData && typeof input.customData === 'object') candidates.push(input.customData);
    candidates.push(input);

    let systemAlertVal: string | null = null;

    for (const obj of candidates) {
      if (!obj || typeof obj !== 'object') continue;
      for (const key of Object.keys(obj)) {
        const normalized = key.toLowerCase().trim().replace(/[-_]/g, '');
        if (normalized === 'systemalert') {
          const raw = obj[key];
          if (raw !== undefined && raw !== null && raw !== '') {
            systemAlertVal = String(raw).trim();
            break;
          }
        }
      }
      if (systemAlertVal) break;

      if (obj.key && typeof obj.key === 'string') {
        const normKey = obj.key.toLowerCase().trim().replace(/[-_]/g, '');
        if (normKey === 'systemalert') {
          systemAlertVal = String(obj.value || 'gmail-integration').trim();
          break;
        }
      }

      if (obj.type === 'system-alert' || obj.itemType === 'system-alert' || obj.category === 'system-alert') {
        systemAlertVal = String(obj.target || obj.value || obj.systemAlertKey || 'gmail-integration').trim();
        break;
      }
    }

    if (systemAlertVal) {
      const title = input.notification?.title || input.data?.title || input.title || "Processing payment email";
      const body = input.notification?.body || input.data?.body || input.body || input.message || "Turn payment emails into expense items";
      const date = input.createdAt || input.data?.createdAt || new Date().toISOString();

      return {
        isSystemAlert: true,
        targetKey: systemAlertVal,
        title,
        body,
        date
      };
    }

    return null;
  };

  const handleIncomingSystemAlert = (detection: {
    targetKey: string;
    title: string;
    body: string;
    date?: string;
  }) => {
    const targetKey = detection.targetKey || 'gmail-integration';
    let category = 'System Feature';
    const norm = (targetKey + ' ' + detection.title).toLowerCase();
    if (norm.includes('gmail') || norm.includes('email') || norm.includes('mail') || norm.includes('payment email')) {
      category = 'Gmail Integration';
    } else if (norm.includes('tenant') || norm.includes('radar')) {
      category = 'Tenants Radar';
    } else if (norm.includes('calendar') || norm.includes('sync')) {
      category = 'Calendar Sync';
    } else if (norm.includes('cpa') || norm.includes('pl') || norm.includes('profit')) {
      category = 'CPA & Reports';
    } else if (norm.includes('tool') || norm.includes('ai')) {
      category = 'Tools & AI';
    }

    const newAlert: SystemAlertItem = {
      id: `sys-alert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: 'system',
      isSystem: true,
      title: detection.title,
      description: detection.body,
      target: targetKey,
      systemAlertKey: targetKey,
      date: detection.date || new Date().toISOString(),
      completed: false,
      category
    };

    setSystemAlerts(prev => {
      const existsIndex = prev.findIndex(a => 
        a.title === newAlert.title && 
        (a.systemAlertKey === newAlert.systemAlertKey || a.target === newAlert.target)
      );
      let nextList: SystemAlertItem[];
      if (existsIndex >= 0) {
        nextList = [...prev];
        nextList[existsIndex] = {
          ...nextList[existsIndex],
          description: newAlert.description,
          date: newAlert.date,
          completed: false
        };
      } else {
        nextList = [newAlert, ...prev];
      }
      try {
        safeLocalStorageSetItem('property_genius_system_alerts', JSON.stringify(nextList));
      } catch {}
      return nextList;
    });

    // Play sound/voice, trigger browser notification, and open drawer ONLY after user is logged in and not on splash or auth screens
    if (isAuthenticated && !auth?.currentUser?.isAnonymous && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth') {
      playReminderVoice('system', { title: newAlert.title, message: newAlert.description });
      playBipSound();

      // Trigger browser system notification if permitted
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(newAlert.title, {
            body: newAlert.description,
            icon: '/favicon.svg',
            silent: false
          });
        } catch {}
      }

      // Auto-open Reminders drawer to highlight new system alert
      setIsRemindersDrawerOpen(true);
    }
  };

  const handleNavigateToSystemAlert = (item: SystemAlertItem) => {
    setIsRemindersDrawerOpen(false);

    const target = (item.target || item.systemAlertKey || '').toLowerCase();
    const titleLower = (item.title || '').toLowerCase();
    const descLower = (item.description || '').toLowerCase();

    if (
      target === 'gmail-integration' ||
      target.includes('gmail') ||
      target.includes('email') ||
      titleLower.includes('gmail') ||
      titleLower.includes('payment email') ||
      descLower.includes('gmail') ||
      descLower.includes('payment email')
    ) {
      navigate('integrations', 'push');
      setTimeout(() => {
        const el = document.getElementById('gmail-integration-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 350);
    } else if (target.includes('tenant') || target.includes('radar')) {
      navigate('manager', 'push');
    } else if (target.includes('calendar')) {
      navigate('manager', 'push');
    } else if (target.includes('tool') || target.includes('ai')) {
      navigate('tools', 'push');
    } else if (target.includes('stat')) {
      navigate('stats', 'push');
    } else if (target.includes('contact')) {
      navigate('contacts', 'push');
    } else if (target.includes('design')) {
      navigate('design', 'push');
    } else if (target.includes('blog')) {
      navigate('blogs', 'push');
    } else if (target.includes('setting') || target.includes('general')) {
      navigate('settings', 'push');
    } else if (target.includes('support')) {
      navigate('support', 'push');
    } else {
      navigate('dashboard', 'push');
    }
  };

  // Google Mail MCP Background AI Agent Notification State
  const [activeGmailEmail, setActiveGmailEmail] = useState<DetectedEmail | null>(null);
  const [gmailActionModalEmail, setGmailActionModalEmail] = useState<DetectedEmail | null>(null);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState<boolean>(false);

  // Automatic background registration of Push Notifications, Remote Config, and A/B Testing Experiments
  useEffect(() => {
    autoInitPushNotifications();
    initializeExperiments().catch(() => {});
  }, []);

  // Real-Time System Notification Messages Listener from Firestore
  useEffect(() => {
    if (!db) return;
    const qMessages = query(collection(db, 'system_messages'), where('active', '==', true));
    const unsubscribeMessages = onSnapshot(qMessages, (snapshot) => {
      const messages: any[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        messages.push({ id: docSnap.id, ...data });
      });

      // Sort by createdAt descending to get the newest system message
      messages.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      if (messages.length > 0) {
        setActiveSystemMessage(messages[0]);
        setSystemMessageClosed(false);
      } else {
        setActiveSystemMessage(null);
      }
    }, (error) => {
      console.warn("[SaaS Cloud Engine] Sync notice:", error);
    });

    return () => unsubscribeMessages();
  }, []);

  // Real-time listener for incoming broadcast FCM / Push Notifications in Firestore
  useEffect(() => {
    if (!db) return;

    // Track when this listener started to avoid triggering alert for older records on initial fetch
    const listenerStartTime = Date.now();

    const qNotifications = query(
      collection(db, 'fcm_notifications')
    );

    const unsubscribeFcm = onSnapshot(qNotifications, (snapshot) => {
      // Must be authenticated and not on splash or auth screens
      if (!isAuthenticated || auth?.currentUser?.isAnonymous || nav.currentScreen === 'splash' || nav.currentScreen === 'auth') {
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const recordTime = data.createdAt ? new Date(data.createdAt).getTime() : Date.now();
          const targetUserId = data.userId || "all";
          const myUserId = auth?.currentUser?.uid || "guest";
          const isForAll = targetUserId === "all" || !data.userId;
          const isForMe = targetUserId === myUserId;
          
          // Only trigger if it is a fresh notification added AFTER the listener was initialized and matches this user (or broadcast to all)
          if (recordTime > listenerStartTime - 5000 && (isForAll || isForMe)) {
            console.log("[FCM Realtime Engine] New notification triggered:", data);
            
            // Check if this notification is a SYSTEM ALERT campaign
            const sysAlert = detectSystemAlert(data);
            if (sysAlert) {
              handleIncomingSystemAlert(sysAlert);
              setFcmNotificationsList(prev => [data, ...prev].slice(0, 5));
              return;
            }

            // Normal notification flow (only if NOT system alert)
            playReminderVoice(data.itemType || 'default', { title: data.title, message: data.body });
            playBipSound();

            // Trigger browser system notification
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              try {
                const voiceUrl = getReminderVoiceUrl(data.itemType || 'default', data.title, data.body);
                new Notification(data.title || "KeyCollect Alert", {
                  body: data.body || "You have a new message.",
                  icon: '/favicon-keycollect.png',
                  sound: isReminderVoiceEnabled() ? voiceUrl : undefined,
                  silent: false
                } as any);
              } catch (e) {
                console.warn("Could not fire standard browser Notification:", e);
              }
            }

            // Trigger in-app global alert bar ONLY if authenticated and not on splash or auth
            if (isAuthenticated && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth') {
              setActiveGlobalAlert({
                id: change.doc.id,
                title: data.title || "KeyCollect Alert",
                message: data.body || "You have a new message.",
                propertyName: "Firebase Message",
                itemType: "task"
              });
            }

            // Add to session notifications list
            setFcmNotificationsList(prev => [data, ...prev].slice(0, 5));
          }
        }
      });
    }, (error) => {
      console.warn("[FCM Realtime Engine] Sync notice:", error);
    });

    return () => unsubscribeFcm();
  }, [isAuthenticated, nav.currentScreen]);

  // Handle Foreground Messages from the native FCM SDK and Service Worker BroadcastChannel
  useEffect(() => {
    let unsubscribeForeground: any = null;
    
    onForegroundMessage((payload) => {
      console.log("[FCM SDK Foreground] Incoming foreground message:", payload);
      
      // Check if this notification campaign is tagged with key: 'system-alert'
      const sysAlert = detectSystemAlert(payload);
      if (sysAlert) {
        handleIncomingSystemAlert(sysAlert);
        setFcmNotificationsList(prev => [payload, ...prev].slice(0, 5));
        return;
      }

      // Non-system alerts: trigger only after user is authenticated and not on splash or auth screen
      if (!isAuthenticated || auth?.currentUser?.isAnonymous || nav.currentScreen === 'splash' || nav.currentScreen === 'auth') {
        return;
      }

      const title = payload.notification?.title || payload.data?.title || "KeyCollect Notification";
      const body = payload.notification?.body || payload.data?.body || "You have a new update.";
      
      playReminderVoice(payload.data?.itemType || 'default', { title, message: body });
      playBipSound();
      
      setActiveGlobalAlert({
        id: "sdk-" + Date.now(),
        title,
        message: body,
        propertyName: "Firebase Cloud Messaging",
        itemType: "task"
      });

      setFcmNotificationsList(prev => [payload, ...prev].slice(0, 5));
    }).then(unsub => {
      unsubscribeForeground = unsub;
    }).catch(err => console.warn("Failed to subscribe to SDK foreground messages:", err));

    // Register BroadcastChannel listener to catch messages forwarded by the Service Worker
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('fcm_broadcast_channel');
      bc.onmessage = (event) => {
        console.log("[FCM SW Broadcast Channel] Received message:", event.data);
        if (event.data && (event.data.type === 'FCM_BG_MESSAGE' || event.data.type === 'FCM_PUSH_RECEIVED')) {
          const payload = event.data.payload;
          
          // Check if this background message is a system alert campaign
          const sysAlert = detectSystemAlert(payload);
          if (sysAlert) {
            handleIncomingSystemAlert(sysAlert);
            setFcmNotificationsList(prev => [payload, ...prev].slice(0, 5));
            return;
          }

          // Non-system alerts: trigger only after user is authenticated and not on splash or auth screen
          if (!isAuthenticated || auth?.currentUser?.isAnonymous || nav.currentScreen === 'splash' || nav.currentScreen === 'auth') {
            return;
          }

          const title = payload.notification?.title || payload.data?.title || "KeyCollect Notification";
          const body = payload.notification?.body || payload.data?.body || "You have a new update.";
          
          playReminderVoice(payload.data?.itemType || 'default', { title, message: body });
          playBipSound();
          
          setActiveGlobalAlert({
            id: "sw-bc-" + Date.now(),
            title,
            message: body,
            propertyName: "Firebase Cloud Messaging",
            itemType: "task"
          });
          
          setFcmNotificationsList(prev => [payload, ...prev].slice(0, 5));
        }
      };
    } catch (bcErr) {
      console.warn("Failed to set up BroadcastChannel in React app:", bcErr);
    }

    // Direct Service Worker message listener (handles click events or background forward)
    const handleSwMessage = (event: MessageEvent) => {
      if (!event.data) return;
      if (event.data.type === 'FCM_NOTIFICATION_CLICK' || event.data.type === 'OPEN_SYSTEM_ALERT') {
        const sysAlert = detectSystemAlert(event.data.data);
        if (sysAlert) {
          handleIncomingSystemAlert(sysAlert);
        }
      } else if (event.data.type === 'FCM_BG_MESSAGE') {
        const sysAlert = detectSystemAlert(event.data.payload);
        if (sysAlert) {
          handleIncomingSystemAlert(sysAlert);
        }
      }
    };

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      if (typeof unsubscribeForeground === 'function') {
        unsubscribeForeground();
      }
      if (bc) {
        bc.close();
      }
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [isAuthenticated, nav.currentScreen]);

  // Refs to prevent interval resets and guarantee reliable timer execution
  const propertiesRef = useRef(properties);
  const tenantsRef = useRef(tenants);
  const onUpdatePropertyRef = useRef(onUpdateProperty);
  const onSaveTenantRef = useRef(onSaveTenant);
  const userProfileEmailRef = useRef(userProfile.email);
  const languageRef = useRef(language);
  const currencySymbolRef = useRef(currencySymbol);

  useEffect(() => {
    propertiesRef.current = properties;
  }, [properties]);

  useEffect(() => {
    tenantsRef.current = tenants;
  }, [tenants]);

  useEffect(() => {
    onUpdatePropertyRef.current = onUpdateProperty;
  }, [onUpdateProperty]);

  useEffect(() => {
    onSaveTenantRef.current = onSaveTenant;
  }, [onSaveTenant]);

  useEffect(() => {
    userProfileEmailRef.current = userProfile.email;
  }, [userProfile.email]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    currencySymbolRef.current = currencySymbol;
  }, [currencySymbol]);

  const playBipSound = () => {
    if (safeLocalStorageGetItem('muteNotificationSound') === 'true') {
      return;
    }
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const playTone = (freq: number, startTime: number, duration: number, volume: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
        
        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration);
      };

      // Play soft harmonic sequence (C5 followed by E5) for a premium, gentle feeling
      playTone(523.25, 0, 0.4, 0.08);     // C5
      playTone(659.25, 0.08, 0.45, 0.08);  // E5
    } catch (e) {
      console.warn("Chime sound Synthesis failed", e);
    }
  };

  // Google Mail MCP AI Background Agent Listener & Auto-Starter
  useEffect(() => {
    googleMailMcpService.startBackgroundAgent();

    const handleGmailEvent = (e: any) => {
      const email = e.detail as DetectedEmail;
      if (email) {
        setActiveGmailEmail(email);
        playBipSound();
      }
    };

    window.addEventListener(GMAIL_MCP_EVENT, handleGmailEvent);
    return () => {
      googleMailMcpService.stopBackgroundAgent();
      window.removeEventListener(GMAIL_MCP_EVENT, handleGmailEvent);
    };
  }, []);

  const handleGmailNotificationAction = (email: DetectedEmail) => {
    setActiveGmailEmail(null);
    setGmailActionModalEmail(email);
    setIsGmailModalOpen(true);
  };

  const handleGmailNotificationClose = () => {
    if (activeGmailEmail) {
      googleMailMcpService.dismissEmail(activeGmailEmail.id);
    }
    setActiveGmailEmail(null);
  };

  const handleNotificationClick = (alert: { id: string; title: string; message: string; propertyId?: string; propertyName?: string; itemType?: 'task' | 'bill' | 'milestone_reminder' | string; phase?: 'planning' | 'work' | 'ready'; billId?: string }) => {
    const prop = alert.propertyId 
      ? properties.find(p => p.id === alert.propertyId)
      : properties.find(p => p.name === alert.propertyName);

    if (!prop) return;

    setSelectedProperty(prop);

    const targetBillId = alert.billId || alert.id;
    const matchedBill = (prop.bills || []).find(b => b.id === targetBillId);
    const matchedTask = (prop.tasks || []).find(t => t.id === alert.id);
    const resolvedPhase = alert.phase || (matchedBill ? matchedBill.phase : null) || (matchedTask ? matchedTask.phase : null) || (prop.status === 'ready' ? 'ready' : prop.status === 'work' ? 'work' : 'planning');
    setViewPhase(resolvedPhase);

    if (alert.itemType === 'bill') {
      setActiveDetailTab('Expenses');
      navigate('detail', 'push');
      if (targetBillId) {
        setAlertNavigationTarget({ type: 'bill', id: targetBillId, timestamp: Date.now() });
      }
    } else {
      if (matchedTask) {
        setTaskToEdit(matchedTask);
        setActiveDetailTab('Tasks');
        navigate('add-task', 'push');
      } else {
        setActiveDetailTab('Tasks');
        navigate('detail', 'push');
      }
    }

    setActiveGlobalAlert(null);
  };

  const [isRemindersDrawerOpen, setIsRemindersDrawerOpen] = useState(false);
  const [isPLDrawerOpen, setIsPLDrawerOpen] = useState(false);
  const [isFilesManagerOpen, setIsFilesManagerOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const activeAlertsCount = useMemo(() => {
    let count = 0;
    (properties || []).forEach(property => {
      // 1. Property tasks
      if (property.tasks) {
        property.tasks.forEach((task: any) => {
          if (task.reminderDate && !task.completed) {
            count++;
          }
        });
      }

      // 2. Property bills
      if (property.bills) {
        property.bills.forEach((bill: any) => {
          if (bill.reminderDate && bill.status !== 'Paid') {
            count++;
          }
        });
      }

      // 3. Milestone reminders
      if (property.milestones) {
        property.milestones.forEach((milestone: any) => {
          if (milestone.reminders) {
            milestone.reminders.forEach((reminder: any) => {
              if (!reminder.completed) {
                count++;
              }
            });
          }
        });
      }
    });

    // 4. System alerts
    (systemAlerts || []).forEach((alert: any) => {
      if (!alert.completed) {
        count++;
      }
    });

    return count;
  }, [properties, systemAlerts]);

  if (typeof window !== 'undefined') {
    (window as any).__activeAlertsCount = activeAlertsCount;
  }

  const handleTryOpenPLReport = () => {
    if (!isPro) {
      if (onShowUpgradeModal) {
        onShowUpgradeModal(
          language === 'he' ? 'דוח רווח והפסד דורש מנוי PRO' : 'PRO Profit & Loss Report Gated',
          language === 'he'
            ? 'דוח רווח והפסד (P&L) אינו זמין במסלול החינמי. שדרג ל-PRO עכשיו עבור דוחות פיננסיים מלאים, ניהול בלתי מוגבל של נכסים, וחוויה נקייה לחלוטין מפרסומות!'
            : 'Accessing the customized Profit & Loss (P&L) financial report is a premium feature reserved for PRO plan members. Upgrade to PRO now to track your entire asset portfolio revenue and operate 100% ad-free!'
        );
      }
      return;
    }
    setIsPLDrawerOpen(true);
  };

  // Global listener intercepting any click on a Bell button / icon to open the drawer
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const desktopBellTrigger = target.closest('[data-desktop-bell="true"]');
      if (desktopBellTrigger) {
        e.preventDefault();
        e.stopPropagation();
        setIsRemindersDrawerOpen(true);
      }
    };

    const handleCustomOpen = () => {
      setIsRemindersDrawerOpen(true);
    };

    window.addEventListener('click', handleGlobalClick, true);
    window.addEventListener('open_reminders_drawer', handleCustomOpen);
    return () => {
      window.removeEventListener('click', handleGlobalClick, true);
      window.removeEventListener('open_reminders_drawer', handleCustomOpen);
    };
  }, []);

  const handleNavigateToLocation = (item: NotificationItem) => {
    const prop = properties.find(p => p.id === item.propertyId);
    if (!prop) return;

    // Set active property
    setSelectedProperty(prop);

    // Set active detail tab based on item type and phase
    setViewPhase(item.phase);
    
    if (item.phase === 'ready') {
      if (item.type === 'task') {
        setActiveDetailTab('Tasks');
      } else if (item.type === 'bill') {
        setActiveDetailTab('Expenses');
      } else {
        setActiveDetailTab('Tenants');
      }
    } else {
      if (item.type === 'task') {
        setActiveDetailTab('Tasks');
      } else if (item.type === 'bill') {
        setActiveDetailTab('Expenses');
      } else if (item.type === 'milestone_reminder') {
        setActiveDetailTab('Milestones');
      }
    }

    // Set main app navigation screen
    navigate('detail', 'push');

    setAlertNavigationTarget({
      type: item.type,
      id: item.type === 'milestone_reminder' ? (item.milestoneId || item.originalId) : item.originalId,
      timestamp: Date.now()
    });

    // Close drawer
    setIsRemindersDrawerOpen(false);
  };

  const handleNavigateFromCalendar = (target: CalendarNavigateTarget) => {
    const prop = properties.find(p => p.id === target.propertyId);
    if (!prop) return;

    setSelectedProperty(prop);
    setViewPhase(target.phase);

    if (target.type === 'task') {
      setActiveDetailTab('Tasks');
    } else if (target.type === 'bill') {
      setActiveDetailTab('Expenses');
    } else if (target.type === 'tenant') {
      setActiveDetailTab('Tenants');
    } else if (target.type === 'milestone_reminder') {
      setActiveDetailTab('Milestones');
    }

    navigate('detail', 'push');

    setAlertNavigationTarget({
      type: target.type,
      id: target.id,
      timestamp: Date.now()
    });
  };

  const [integrationsHighlightSection, setIntegrationsHighlightSection] = useState<'calendars' | 'calendar-apps' | null>(null);

  const handleUpdateExternalCalendars = useCallback((nextCalendars: ExternalCalendarSource[]) => {
    setUserProfile(prev => {
      saveLocalExternalCalendars(nextCalendars, prev?.email);
      return { ...prev, externalCalendars: nextCalendars };
    });
    const uid = auth?.currentUser?.uid;
    if (uid) {
      saveUserProfile(uid, { externalCalendars: nextCalendars }).catch(() => {});
    }
  }, []);

  const handleUpdateHolidayCountries = useCallback((nextCountries: HolidayCountryConfig[]) => {
    setUserProfile(prev => {
      saveLocalHolidayCountries(nextCountries, prev?.email);
      return { ...prev, holidayCountries: nextCountries };
    });
    const uid = auth?.currentUser?.uid;
    if (uid) {
      saveUserProfile(uid, { holidayCountries: nextCountries }).catch(() => {});
    }
  }, []);

  const handleOpenCalendarIntegrations = useCallback(() => {
    setIntegrationsHighlightSection('calendar-apps');
    navigate('integrations', 'push');
  }, [navigate]);

  const handleNavigateToFile = (item: ManagedFileItem) => {
    if (!item.reference) return;
    const prop = properties.find(p => p.id === item.reference?.propertyId);
    if (!prop) return;

    setSelectedProperty(prop);
    const phase = item.reference.phase || 'ready';
    setViewPhase(phase);

    if (item.reference.type === 'bill') {
      setActiveDetailTab('Expenses');
      navigate('detail', 'push');
      setAlertNavigationTarget({
        type: 'bill',
        id: item.reference.billId || item.reference.itemId,
        timestamp: Date.now()
      });
    } else if (item.reference.type === 'milestone') {
      setActiveDetailTab('Milestones');
      navigate('detail', 'push');
      setAlertNavigationTarget({
        type: 'milestone_reminder',
        id: item.reference.milestoneId || item.reference.itemId,
        timestamp: Date.now()
      });
    } else if (item.reference.type === 'tenant') {
      setActiveDetailTab('Tenants');
      navigate('detail', 'push');
      setAlertNavigationTarget({
        type: 'tenant',
        id: item.reference.tenantId || item.reference.itemId,
        timestamp: Date.now()
      });
    }

    setIsFilesManagerOpen(false);
  };

  useEffect(() => {
    (window as any).triggerGlobalAlert = (alert: any) => setActiveGlobalAlert(alert);
    (window as any).playBipSound = playBipSound;
    (window as any).playReminderVoice = playReminderVoice;

    // Listen to background service worker and push broadcast messages to play reminder voice
    const unsubscribeVoiceListener = initReminderVoiceBackgroundListener();
    return () => {
      unsubscribeVoiceListener();
    };
  }, [playBipSound]);

  useEffect(() => {
    // Request notification permission on mount
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Must be authenticated, non-guest, and NOT on splash or auth screens
      if (!isAuthenticated || !auth?.currentUser?.uid || auth.currentUser.isAnonymous) return;
      if (nav.currentScreen === 'splash' || nav.currentScreen === 'auth') return;

      const currentUserId = auth.currentUser.uid;
      const currentUserEmail = auth.currentUser.email || '';
      const now = new Date();
      const currentProps = propertiesRef.current;
      const currentEmail = userProfileEmailRef.current || auth.currentUser?.email || userProfile.email || '';
      const currentSymbol = currencySymbolRef.current;

      currentProps.forEach(property => {
        // Never trigger reminders for sample/mock properties
        if (isSampleMockProperty(property)) return;

        // Verify that the property belongs exclusively to the currently authenticated user
        const isOwner = property.ownerId === currentUserId || property.userId === currentUserId || 
          (currentUserEmail && (property as any).ownerEmail === currentUserEmail);
        if (!isOwner) return;

        // Check tasks
        if (property.tasks) {
          property.tasks.forEach(task => {
            if (task.reminderDate && !task.notified && !task.completed) {
              const reminderDate = new Date(task.reminderDate);
              if (now >= reminderDate) {
                // Determine voice url for browser notification
                const voiceUrl = getReminderVoiceUrl('task', task.name, task.notes);

                // Trigger notification
                if ('Notification' in window && Notification.permission === 'granted') {
                  const notif = new Notification(`Reminder: ${task.name}`, {
                    body: task.notes || 'You have a scheduled task to complete.',
                    icon: '/favicon.ico',
                    sound: isReminderVoiceEnabled() ? voiceUrl : undefined,
                    silent: false
                  } as any);
                  notif.onclick = () => {
                    window.focus();
                    handleNotificationClick({
                      id: task.id,
                      title: `Reminder: ${task.name}`,
                      message: task.notes || 'You have a scheduled task to complete.',
                      propertyId: property.id,
                      propertyName: property.name,
                      itemType: 'task',
                      phase: task.phase
                    });
                  };
                } else {
                  console.log(`[IN-APP REMINDER] ${task.name}: ${task.notes}`);
                }

                // Play voice reminder sound (when a task reminder is triggered --> youve_got_a_task.mp3)
                playReminderVoice('task', { title: task.name, message: task.notes });

                // Play custom bip synthesizer sound (if not muted in General Settings)
                playBipSound();

                // Always trigger beautifully styled in-app Notification Bar!
                setActiveGlobalAlert({
                  id: task.id,
                  title: `Reminder: ${task.name}`,
                  message: task.notes || 'You have a scheduled task to complete.',
                  propertyName: property.name,
                  propertyId: property.id,
                  itemType: 'task',
                  phase: task.phase
                });
                
                // Send Real Email Notification
                if (currentEmail) {
                  fetch('/api/send-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      taskName: task.name,
                      taskNotes: task.notes || 'You have a scheduled task to complete.',
                      email: currentEmail,
                      propertyId: property.id,
                      tab: 'Tasks'
                    })
                  }).catch(err => console.error('Email failed:', err));
                  
                  console.log(`%c[EMAIL SYSTEM] Sending reminder email to ${currentEmail} about task: "${task.name}"`, 'color: #3498db; font-weight: bold;');
                }
                
                // Mark as notified so we don't repeat
                const updatedTasks = property.tasks.map(t => 
                  t.id === task.id ? { ...t, notified: true } : t
                );
                onUpdatePropertyRef.current({ ...property, tasks: updatedTasks }, true);
              }
            }
          });
        }

        // Check bills reminders
        if (property.bills) {
          property.bills.forEach(bill => {
            if (bill.reminderDate && !bill.notified && bill.status !== 'Paid') {
              const reminderDate = new Date(bill.reminderDate);
              if (now >= reminderDate) {
                const voiceUrl = getReminderVoiceUrl('bill', bill.name, bill.notes);

                if ('Notification' in window && Notification.permission === 'granted') {
                  const notif = new Notification(`Bill Reminder: ${bill.name}`, {
                    body: bill.notes || `Your bill "${bill.name}" of ${currentSymbol}${bill.amount} is due.`,
                    icon: '/favicon.ico',
                    sound: isReminderVoiceEnabled() ? voiceUrl : undefined,
                    silent: false
                  } as any);
                  notif.onclick = () => {
                    window.focus();
                    handleNotificationClick({
                      id: bill.id,
                      title: `Bill Reminder: ${bill.name}`,
                      message: bill.notes || `Your bill "${bill.name}" is due.`,
                      propertyId: property.id,
                      propertyName: property.name,
                      itemType: 'bill',
                      phase: bill.phase
                    });
                  };
                }

                // Play voice reminder sound (when a bill/expense reminder is triggered --> bill_is_due_soon.mp3)
                playReminderVoice('bill', { title: bill.name, message: bill.notes });

                // Play custom bip synthesizer sound (if not muted in General Settings)
                playBipSound();

                setActiveGlobalAlert({
                  id: bill.id,
                  title: `Bill Reminder: ${bill.name}`,
                  message: bill.notes || `Your bill "${bill.name}" is due.`,
                  propertyName: property.name,
                  propertyId: property.id,
                  itemType: 'bill',
                  phase: bill.phase
                });

                if (currentEmail) {
                  fetch('/api/send-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      taskName: `Expense Reminder: ${bill.name}`,
                      taskNotes: bill.notes || `Your expense "${bill.name}" of ${currentSymbol}${bill.amount} is due.`,
                      email: currentEmail,
                      propertyId: property.id,
                      tab: 'Expenses'
                    })
                  }).catch(err => console.error('Expense email failed:', err));
                }

                const updatedBills = property.bills!.map(b =>
                  b.id === bill.id ? { ...b, notified: true } : b
                );
                onUpdatePropertyRef.current({ ...property, bills: updatedBills }, true);
              }
            }
          });
        }

        // Check milestone reminders
        if (property.milestones) {
          property.milestones.forEach(milestone => {
            if (milestone.reminders) {
              milestone.reminders.forEach(reminder => {
                if (reminder.date && !reminder.notified) {
                  const reminderDate = new Date(reminder.date);
                  if (now >= reminderDate) {
                    const voiceUrl = getReminderVoiceUrl('milestone', reminder.name, reminder.description);

                    if ('Notification' in window && Notification.permission === 'granted') {
                      const notif = new Notification(`Milestone Reminder: ${reminder.name}`, {
                        body: reminder.description || `Milestone "${milestone.name}" alert for ${property.name}`,
                        icon: '/favicon.ico',
                        sound: isReminderVoiceEnabled() ? voiceUrl : undefined,
                        silent: false
                      } as any);
                      notif.onclick = () => {
                        window.focus();
                        handleNotificationClick({
                          id: reminder.id,
                          title: `Milestone Reminder: ${reminder.name}`,
                          message: reminder.description || `Milestone "${milestone.name}" alert for ${property.name}`,
                          propertyId: property.id,
                          propertyName: property.name,
                          itemType: 'milestone_reminder',
                          phase: property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'
                        });
                      };
                    }

                    // Play voice reminder sound (when a milestone reminder is triggered --> new_milestone_coming_up_v1.mp3)
                    playReminderVoice('milestone', { title: reminder.name, message: reminder.description });

                    playBipSound();

                    setActiveGlobalAlert({
                      id: reminder.id,
                      title: `Milestone Reminder: ${reminder.name}`,
                      message: reminder.description || `Milestone "${milestone.name}" alert for ${property.name}`,
                      propertyName: property.name,
                      propertyId: property.id,
                      itemType: 'milestone_reminder',
                      phase: property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'
                    });

                    if (currentEmail) {
                      fetch('/api/send-email', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          taskName: reminder.name,
                          taskNotes: reminder.description || `Milestone reminder for ${milestone.name}`,
                          email: currentEmail,
                          propertyId: property.id,
                          tab: 'Milestones'
                        })
                      }).catch(err => console.error('Email failed:', err));
                    }

                    const updatedMilestones = property.milestones!.map(m =>
                      m.id === milestone.id ? {
                        ...m,
                        reminders: (m.reminders || []).map(r => r.id === reminder.id ? { ...r, notified: true } : r)
                      } : m
                    );
                    onUpdatePropertyRef.current({ ...property, milestones: updatedMilestones }, true);
                  }
                }
              });
            }
          });
        }
      });
    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, []);

  // Monitor tenant rent payment schedules for automated email and in-app alert reminders
  useEffect(() => {
    const tenantInterval = setInterval(() => {
      // Must be authenticated, non-guest, and NOT on splash or auth screens
      if (!isAuthenticated || !auth?.currentUser?.uid || auth.currentUser.isAnonymous) return;
      if (nav.currentScreen === 'splash' || nav.currentScreen === 'auth') return;

      const currentUserId = auth.currentUser.uid;
      const currentUserEmail = auth.currentUser.email || '';
      const now = new Date();
      const currentTenants = tenantsRef.current;
      const currentProps = propertiesRef.current;
      const currentEmail = userProfileEmailRef.current || auth.currentUser?.email || userProfile.email || '';
      const currentLang = languageRef.current;
      const currentSymbol = currencySymbolRef.current;

      if (!currentTenants || currentTenants.length === 0) return;

      currentTenants.forEach(tenant => {
        // Never trigger reminders for sample/mock tenants (e.g. Sophia Chen)
        if (isSampleMockProperty(tenant)) return;

        // Tenant must belong to the authenticated user
        const isTenantOwner = tenant.ownerId === currentUserId || tenant.userId === currentUserId;
        const matchedProp = currentProps.find(p => p.id === tenant.propertyId);
        const isPropOwner = matchedProp && (
          matchedProp.ownerId === currentUserId || 
          matchedProp.userId === currentUserId || 
          (currentUserEmail && (matchedProp as any).ownerEmail === currentUserEmail)
        );

        if (!isTenantOwner && !isPropOwner) return;

        const freq = tenant.paymentFrequency;
        if (!freq || freq === 'Once') return;

        // Extract reminderTime, e.g. "09:00"
        const reminderTimeStr = (tenant as any).reminderTime || '09:00';
        const [remHour, remMin] = reminderTimeStr.split(':').map(Number);

        // Get target date/time for the reminder
        let reminderDate: Date | null = null;

        if (freq === 'Weekly') {
          // recurringDate is a weekday name, e.g. "Monday"
          // reminderWeekday is a weekday name, e.g. "Sunday" (default is day before)
          const targetDayName = (tenant as any).reminderWeekday || getDayBefore(tenant.recurringDate || 'Monday');
          
          // Find the date of targetDayName in the current week
          const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          const targetDayIndex = daysOfWeek.indexOf(targetDayName);
          if (targetDayIndex !== -1) {
            const currentDayIndex = now.getDay();
            const diff = targetDayIndex - currentDayIndex;
            const targetDate = new Date(now);
            targetDate.setDate(now.getDate() + diff);
            targetDate.setHours(remHour, remMin, 0, 0);
            reminderDate = targetDate;
          }
        } else if (freq === 'Monthly') {
          // recurringDate is a calendar day, e.g. "3"
          const dayNum = parseInt(tenant.recurringDate || '1', 10);
          if (!isNaN(dayNum) && dayNum >= 1 && dayNum <= 31) {
            const targetDate = new Date(now);
            const maxDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            const finalDay = Math.min(dayNum, maxDays);
            targetDate.setDate(finalDay);
            targetDate.setHours(remHour, remMin, 0, 0);
            reminderDate = targetDate;
          }
        } else if (freq === 'Annual') {
          // recurringDate is like "January 2"
          const recDateStr = tenant.recurringDate || '';
          const parts = recDateStr.split(' ');
          if (parts.length === 2) {
            const monthName = parts[0];
            const dayNum = parseInt(parts[1], 10);
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            const monthIdx = monthNames.indexOf(monthName);
            if (monthIdx !== -1 && !isNaN(dayNum)) {
              const targetDate = new Date(now);
              targetDate.setMonth(monthIdx);
              const maxDays = new Date(now.getFullYear(), monthIdx + 1, 0).getDate();
              const finalDay = Math.min(dayNum, maxDays);
              targetDate.setDate(finalDay);
              targetDate.setHours(remHour, remMin, 0, 0);
              reminderDate = targetDate;
            }
          }
        }

        if (reminderDate) {
          // Create a periodic key to avoid double firing
          let cycleKey = '';
          const y = reminderDate.getFullYear();
          if (freq === 'Weekly') {
            const sunDate = new Date(reminderDate);
            sunDate.setDate(reminderDate.getDate() - reminderDate.getDay());
            cycleKey = `weekly-${y}-${sunDate.getMonth() + 1}-${sunDate.getDate()}`;
          } else if (freq === 'Monthly') {
            cycleKey = `monthly-${y}-${reminderDate.getMonth() + 1}`;
          } else if (freq === 'Annual') {
            cycleKey = `annual-${y}`;
          }

          const isAtOrPast = now >= reminderDate;
          const notTriggeredYet = (tenant as any).reminderLastTriggered !== cycleKey;
          const withinValidTimeframe = Math.abs(now.getTime() - reminderDate.getTime()) < 3 * 24 * 60 * 60 * 1000;

          if (isAtOrPast && notTriggeredYet && withinValidTimeframe) {
            console.log(`[ALERT TRIGGER] Rent reminder for Tenant: ${tenant.firstName} ${tenant.lastName} - Cycle Key: ${cycleKey}`);

            const alertTitle = currentLang === 'he' 
              ? `תזכורת תשלום שכר דירה: ${tenant.firstName} ${tenant.lastName}`
              : `Rent Payment Reminder: ${tenant.firstName} ${tenant.lastName}`;
            
            const alertMessage = currentLang === 'he'
              ? `דייר/ת זה צפוי לשלם (${tenant.paymentFrequency || 'חודשי'}) סכום של ${currentSymbol}${tenant.amount} במועד: ${tenant.recurringDate}`
              : `This tenant is scheduled to pay ${currentSymbol}${tenant.amount} (${tenant.paymentFrequency || 'Monthly'}) on recurring date: ${tenant.recurringDate}`;

            // Play reminder voice audio (default voice for other reminders)
            playReminderVoice('default', { title: alertTitle, message: alertMessage });

            // Trigger bip sound
            playBipSound();

            // Set beautiful in-app Notification Alert
            setActiveGlobalAlert({
              id: `tenant-${tenant.id}-${cycleKey}`,
              title: alertTitle,
              message: alertMessage,
              propertyName: currentProps.find(p => p.id === tenant.propertyId)?.name || 'Property',
              propertyId: tenant.propertyId,
              itemType: 'task'
            });

            // Browser push notification
            if ('Notification' in window && Notification.permission === 'granted') {
              const voiceUrl = getReminderVoiceUrl('default', alertTitle, alertMessage);
              new Notification(alertTitle, {
                body: alertMessage,
                icon: '/favicon.ico',
                sound: isReminderVoiceEnabled() ? voiceUrl : undefined,
                silent: false
              } as any);
            }

            // Real Email Notification
            if (currentEmail) {
              fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  taskName: alertTitle,
                  taskNotes: alertMessage,
                  email: currentEmail,
                  propertyId: tenant.propertyId,
                  tab: 'Tenants'
                })
              }).catch(err => console.error('Tenant reminder email failed:', err));
            }

            const updatedTenant = {
              ...tenant,
              reminderLastTriggered: cycleKey
            };

            onSaveTenantRef.current(updatedTenant);
          }
        }
      });
    }, 20000); // Check every 20 seconds

    return () => clearInterval(tenantInterval);
  }, []);

  const showSidebar = isAuthenticated && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth';

  return (
    <div className="h-full w-full flex bg-[#0a0f0b] overflow-hidden relative">
      {/* Global Real-time Firebase In-App System Message / Notification Bar */}
      <AnimatePresence>
        {activeSystemMessage && !systemMessageClosed && isAuthenticated && !auth?.currentUser?.isAnonymous && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth' && (
          <motion.div
            key={`sysmsg-${activeSystemMessage.id || 'banner'}`}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 120 }}
            className="fixed top-0 left-0 right-0 w-full bg-[#f9d749] text-slate-900 border-b border-[#e5c12e] shadow-lg z-[10001] select-none"
          >
            <div className="w-full max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="flex-shrink-0 w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse border border-amber-800" />
                <p className="font-extrabold text-xs md:text-sm tracking-tight truncate text-slate-900">
                  {activeSystemMessage.text}
                </p>
                {activeSystemMessage.linkUrl && (
                  <a
                    href={activeSystemMessage.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-2 inline-flex items-center gap-0.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] md:text-xs font-black px-3 py-1.5 rounded-xl shadow transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
                  >
                    {activeSystemMessage.linkText || 'Learn more'}
                    <ChevronRight size={12} strokeWidth={2.5} />
                  </a>
                )}
              </div>
              <button
                onClick={() => setSystemMessageClosed(true)}
                className="text-slate-700 hover:text-slate-950 hover:bg-slate-900/10 p-1.5 rounded-xl active:scale-90 transition-all cursor-pointer flex-shrink-0"
                aria-label="Dismiss banner"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Traditional full-width top-of-screen Notification Bar (hidden on splash and auth screens) */}
      <AnimatePresence>
        {activeGlobalAlert && isAuthenticated && !auth?.currentUser?.isAnonymous && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth' && (
          <motion.div
            key={`global-alert-${activeGlobalAlert.id || 'alert'}`}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 120 }}
            className="fixed left-0 right-0 w-full bg-gradient-to-r from-rose-600 via-[#ee5253] to-orange-500 text-white border-b border-rose-700/20 shadow-xl z-[10005] select-none"
            style={{ top: activeSystemMessage && !systemMessageClosed ? '41px' : '0px' }}
            onClick={() => handleNotificationClick(activeGlobalAlert)}
          >
            <div className="relative w-full max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center cursor-pointer hover:opacity-95 transition-opacity">
              <div className="flex items-center justify-center gap-2.5 min-w-0 max-w-[calc(100%-70px)] text-center">
                <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-white">
                  <Bell size={13} className="animate-bounce" />
                </div>
                <div className="font-extrabold text-xs md:text-sm tracking-tight text-white flex items-center justify-center gap-x-2 truncate">
                  <span className="font-black text-white whitespace-nowrap">{activeGlobalAlert.title}</span>
                  <span className="opacity-90 font-medium hidden sm:inline">—</span>
                  <span className="opacity-90 font-semibold truncate">{activeGlobalAlert.message}</span>
                </div>
              </div>
              
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveGlobalAlert(null);
                  }}
                  className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-xl active:scale-90 transition-all cursor-pointer flex-shrink-0"
                  aria-label="Dismiss Notification"
                >
                  <X size={16} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Internet Disconnection Local Notification Banner */}
      <OfflineNotificationBanner
        language={language}
        isLight={isLight}
        playBipSound={playBipSound}
        offsetTop={activeSystemMessage && !systemMessageClosed ? 41 : 0}
      />

      {/* Mobile App Download In-App Notification: Shown ONLY 1 time after users sign up for the first time */}
      {isAuthenticated && !isGuestUser && Boolean(auth.currentUser?.uid) && nav.currentScreen !== 'auth' && nav.currentScreen !== 'splash' && (
        <MobileAppNotificationBanner
          userId={auth.currentUser?.uid || null}
          isGuest={false}
          isAuthenticated={isAuthenticated}
          isLight={isLight}
          language={language}
          currentScreen={nav.currentScreen}
          userProfile={userProfile}
          onDismissed={() => {
            if (userProfile && !userProfile.androidPromoShown) {
              setUserProfile({ ...userProfile, androidPromoShown: true });
            }
          }}
          playBipSound={playBipSound}
          offsetTop={(activeSystemMessage && !systemMessageClosed ? 41 : 0) + (activeGlobalAlert ? 45 : 0)}
        />
      )}

      {/* Google Mail MCP AI Agent Real-Time Notification Banner */}
      <GoogleMailNotificationBanner
        email={activeGmailEmail}
        onClose={handleGmailNotificationClose}
        onAction={handleGmailNotificationAction}
        offsetTop={(activeSystemMessage && !systemMessageClosed ? 41 : 0) + (activeGlobalAlert ? 45 : 0)}
      />

      {/* Google Mail MCP Payment Request / Confirmation Dialog */}
      <GoogleMailPaymentActionModal
        email={gmailActionModalEmail}
        properties={properties}
        isOpen={isGmailModalOpen}
        onClose={() => {
          setIsGmailModalOpen(false);
          setGmailActionModalEmail(null);
        }}
        onUpdateProperty={onUpdateProperty}
        onSuccessToast={(msg, navTarget) => {
          playBipSound();
          setActiveGlobalAlert({
            id: navTarget?.billId || `gmail-alert-${Date.now()}`,
            title: 'Google Mail MCP',
            message: msg,
            propertyId: navTarget?.propertyId,
            propertyName: navTarget?.propertyName,
            phase: navTarget?.phase,
            itemType: 'bill',
            billId: navTarget?.billId
          });
          setTimeout(() => {
            setActiveGlobalAlert((prev) => (prev?.billId === navTarget?.billId || prev?.id?.startsWith('gmail-alert-') ? null : prev));
          }, 12000);
        }}
      />

      {/* Reminders & Alerts right panel drawer */}
      <RemindersDrawer
        isOpen={isRemindersDrawerOpen && (isAuthenticated || !!auth?.currentUser) && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth'}
        onClose={() => setIsRemindersDrawerOpen(false)}
        properties={properties}
        onUpdateProperty={onUpdateProperty}
        onNavigateToLocation={handleNavigateToLocation}
        currencySymbol={currencySymbol || '$'}
        systemAlerts={systemAlerts}
        onUpdateSystemAlerts={handleUpdateSystemAlerts}
        onNavigateToSystemAlert={handleNavigateToSystemAlert}
      />

      {/* CPA Profit and Loss report drawer */}
      <PLReportDrawer
        isOpen={isPLDrawerOpen}
        onClose={() => setIsPLDrawerOpen(false)}
        properties={properties}
        tenants={tenants}
        userDisplayName={userProfile?.name || userProfile?.company}
        userEmail={userProfile?.email}
        isPro={isPro}
        onUpgradeToPro={() => {
          setIsPLDrawerOpen(false);
          if (onShowUpgradeModal) {
            onShowUpgradeModal(
              language === 'he' ? 'דוח רווח והפסד דורש מנוי PRO' : 'PRO Profit & Loss Report Gated',
              language === 'he'
                ? 'דוח רווח והפסד (P&L) אינו זמין במסלול החינמי. שדרג ל-PRO עכשיו עבור דוחות פיננסיים מלאים, ניהול בלתי מוגבל של נכסים, וחוויה נקייה לחלוטין מפרסומות!'
                : 'Accessing the customized Profit & Loss (P&L) financial report is a premium feature reserved for PRO plan members. Upgrade to PRO now to track your entire asset portfolio revenue and operate 100% ad-free!'
            );
          } else if (typeof navigate === 'function') {
            navigate('billing', 'push');
          }
        }}
      />

      {/* Financial Calculator Drawer */}
      <CalculatorDrawer
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />

      {/* Files Manager side drawer */}
      <FilesManagerDrawer
        isOpen={isFilesManagerOpen}
        onClose={() => setIsFilesManagerOpen(false)}
        properties={properties}
        tenants={tenants}
        onSaveTenant={onSaveTenantSilent || onSaveTenant}
        onUpdateProperty={onUpdateProperty}
        onNavigateToFile={handleNavigateToFile}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
      />

      {/* Quick Pick Right-Side Slide-Over Drawer (LTR right / RTL left) */}
      <QuickPickDrawer
        isOpen={isQuickPickOpen && (isAuthenticated || !!auth?.currentUser) && nav.currentScreen !== 'splash' && nav.currentScreen !== 'auth'}
        onClose={() => setIsQuickPickOpen(false)}
        properties={properties}
        onNewProperty={() => {
          resetEditingProperty();
          navigate('add', 'push');
        }}
        onAddContact={() => {
          setContactToEdit(null);
          navigate('add-contact', 'slide_up');
        }}
        onSelectPropertyForAction={handleQuickPickAction}
      />

      {/* Global Desktop Sidebar */}
      {showSidebar && (
        <aside className={`hidden lg:flex relative overflow-visible ${isSidebarExpanded ? 'w-80' : 'w-24'} bg-[#0e1410] ${isRTL ? 'border-l' : 'border-r'} border-[#1a211b] flex-col select-none h-full sticky top-0 transition-all duration-300 z-50`}>
          {/* Circular Expand/Collapse button placed directly on the drawer border in both open and collapsed states */}
          <button
            type="button"
            onClick={() => setIsSidebarExpanded((prev) => !prev)}
            aria-label={isSidebarExpanded ? (t.dashboard.collapseSidebar || 'Collapse Sidebar') : (t.dashboard.expandSidebar || 'Expand Sidebar')}
            title={isSidebarExpanded ? (t.dashboard.collapseSidebar || 'Collapse Sidebar') : (t.dashboard.expandSidebar || 'Expand Sidebar')}
            className={`absolute top-6 end-0 translate-x-1/2 rtl:-translate-x-1/2 w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer z-50 ${
              isLight
                ? 'bg-white border-[#c8d6ca] text-[#465748] hover:text-[#129c47] hover:border-[#129c47]'
                : 'bg-[#0e1410] border-[#4b584d] text-[#b4c2b5] hover:text-[#2ecc71] hover:border-[#2ecc71]'
            }`}
          >
            {isSidebarExpanded
              ? (isRTL ? <ChevronRight size={16} strokeWidth={2.4} /> : <ChevronLeft size={16} strokeWidth={2.4} />)
              : (isRTL ? <ChevronLeft size={16} strokeWidth={2.4} /> : <ChevronRight size={16} strokeWidth={2.4} />)}
          </button>

          <div className={`h-full w-full flex flex-col justify-between overflow-y-auto no-scrollbar ${isSidebarExpanded ? 'p-7' : 'p-5'}`}>
          <div className={isSidebarExpanded ? 'space-y-6' : 'space-y-8'}>
            {/* Logo / Title Area */}
            <div className={`flex ${isSidebarExpanded ? 'flex-row items-center' : 'flex-col items-center'} gap-2`}>
              <div className="flex items-center gap-3 min-w-0">
                {isSidebarExpanded ? (
                  <div className="min-w-0">
                    <AppWordmark height={28} />
                    <span className="text-[9px] font-extrabold text-[#54cca3] tracking-[0.12em] uppercase block mt-1.5 leading-none whitespace-nowrap">{t.dashboard.drawerTagline}</span>
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center" title="KeyCollect">
                    <AppLogo size={38} />
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Navigation */}
            <nav className={`flex flex-col gap-1.5 ${isSidebarExpanded ? 'pt-1' : 'pt-2'}`}>
              {/* Dashboard */}
              <button 
                onClick={() => navigate('dashboard', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'dashboard' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.dashboard}
              >
                <HomeIcon size={20} />
                {isSidebarExpanded && <span>{t.navigation.dashboard}</span>}
              </button>

              {/* Properties */}
              <button 
                onClick={() => navigate('manager', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'manager' || nav.currentScreen === 'detail' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.properties}
              >
                <Building2 size={20} />
                {isSidebarExpanded && <span>{t.navigation.properties}</span>}
              </button>

              {/* Calendar */}
              <button 
                onClick={() => navigate('calendar', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'calendar' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.calendar}
              >
                <Calendar size={20} />
                {isSidebarExpanded && <span>{t.navigation.calendar}</span>}
              </button>

              {/* Statistics */}
              <button 
                onClick={() => navigate('stats', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'stats' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.stats}
              >
                <BarChart3 size={20} />
                {isSidebarExpanded && <span>{t.navigation.stats}</span>}
              </button>

              {/* Contacts */}
              <button 
                onClick={() => navigate('contacts', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'contacts' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.contacts}
              >
                <Users size={20} />
                {isSidebarExpanded && <span>{t.navigation.contacts}</span>}
              </button>

              {/* Tools & AI */}
              <button 
                onClick={() => navigate('tools', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'tools' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.tools}
              >
                <Wrench size={20} />
                {isSidebarExpanded && <span>{t.navigation.tools}</span>}
              </button>

              {/* Design Tips */}
              <button 
                onClick={() => navigate('design', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'design' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.designTips}
              >
                <Palette size={20} />
                {isSidebarExpanded && <span>{t.navigation.designTips}</span>}
              </button>

              {/* Blogs */}
              <button 
                onClick={() => navigate('blogs', 'none')}
                className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3.5' : 'justify-center p-3.5'} ${nav.currentScreen === 'blogs' || nav.currentScreen === 'blog-article' ? 'bg-[#2ece72] text-[#0e1410] font-black' : 'text-[#869486] hover:text-[#2ece72] hover:bg-white/5 font-semibold'} rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
                title={t.navigation.blogs}
              >
                <BookOpen size={20} />
                {isSidebarExpanded && <span>{t.navigation.blogs}</span>}
              </button>
            </nav>
          </div>

          {/* Footer menu settings / support */}
          <div className="space-y-1.5 pt-6 border-t border-[#1a211b]/80">
            <button 
              onClick={() => navigate('settings', 'none')}
              className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3' : 'justify-center p-3'} ${nav.currentScreen === 'settings' ? 'text-[#2ece72]' : 'text-[#869486]'} hover:text-white font-semibold rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
              title={t.navigation.settings}
            >
              <Settings size={20} />
              {isSidebarExpanded && <span>{t.navigation.settings}</span>}
            </button>
            <button 
              onClick={() => navigate('support', 'none')}
              className={`w-full flex items-center ${isSidebarExpanded ? 'gap-4 px-4.5 py-3' : 'justify-center p-3'} ${nav.currentScreen === 'support' ? 'text-[#2ece72]' : 'text-[#869486]'} hover:text-white font-semibold rounded-xl text-[15px] transition-all duration-200 cursor-pointer`}
              title={t.navigation.support}
            >
              <HelpCircle size={20} />
              {isSidebarExpanded && <span>{t.navigation.support}</span>}
            </button>

            {/* App Version (Desktop mode only, below Support option) */}
            <div 
              dir="ltr"
              className={`pt-2.5 font-mono text-center select-none transition-colors ${
                isSidebarExpanded ? 'text-xs' : 'text-[10px]'
              } ${
                isLight ? 'text-[#6b7b6d]' : 'text-[#869486]'
              } font-medium`}
              title={`KeyCollect v${APP_VERSION}`}
            >
              <span>v{APP_VERSION}</span>
            </div>
          </div>
          </div>
        </aside>
      )}

      {/* Main Screen Router Workspace */}
      <div className="flex-1 h-full relative overflow-hidden [transform:translate3d(0,0,0)] pointer-events-auto">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={nav.currentScreen}
            initial={variants[nav.direction].enter}
            animate={variants[nav.direction].center}
            exit={variants[nav.direction].exit}
            transition={{ type: 'tween', ease: 'easeOut', duration: 0.15 }}
            className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:translate3d(0,0,0)]"
            style={{ willChange: 'transform, opacity' }}
          >
            <>
              {nav.currentScreen === 'splash' && <SplashScreen onEnter={() => isAuthenticated ? navigate('dashboard', 'push') : navigate('auth', 'none')} />}
              {nav.currentScreen === 'auth' && (
                <AuthScreen 
                  onNavigate={navigate} 
                  onAuthenticated={() => {
                    setIsAuthenticated(true);
                    navigate('dashboard', 'push');
                  }}
                  isSignUpWizardActive={isSignUpWizardActive}
                  onboardingHandoffToken={onboardingHandoffToken}
                  onStartSignUpWizard={onStartSignUpWizard}
                  onExitSignUpWizard={onExitSignUpWizard}
                  onBeginOnboardingAuth={onBeginOnboardingAuth}
                  onSaveOnboardingProperty={onSaveOnboardingProperty}
                  onCompleteOnboarding={onCompleteOnboarding}
                  userProfile={userProfile}
                  setUserProfile={setUserProfile}
                  setIntegrationsTrigger={setIntegrationsTrigger}
                />
              )}
              {nav.currentScreen === 'dashboard' && (
            <Dashboard 
              onNavigate={navigate} 
              properties={properties} 
              tenants={tenants}
              userProfile={userProfile} 
              onSelectPropertyTasks={(prop) => {
                setSelectedProperty(prop);
                setViewPhase(prop.status === 'ready' ? 'ready' : (prop.status === 'work' ? 'work' : 'planning'));
                setActiveDetailTab('Tasks');
                navigate('detail', 'push');
              }}
              onSelectUpcomingItem={({ property, targetType, targetId, phase }) => {
                setSelectedProperty(property);
                const fallbackPhase = property.status === 'ready' ? 'ready' : (property.status === 'work' ? 'work' : 'planning');
                if (targetType === 'tenant') {
                  setViewPhase('ready');
                  setActiveDetailTab('Tenants');
                } else if (targetType === 'bill') {
                  setViewPhase(phase || fallbackPhase);
                  setActiveDetailTab('Expenses');
                } else {
                  setViewPhase(phase || fallbackPhase);
                  setActiveDetailTab('Tasks');
                }
                if (targetId) {
                  setAlertNavigationTarget({
                    type: targetType,
                    id: targetId,
                    timestamp: Date.now(),
                  });
                }
                navigate('detail', 'push');
              }}
              onRestoreProperties={onRestoreProperties}
              onOpenQuickPick={() => setIsQuickPickOpen(true)}
              userFirstName={resolvedUserFirstName}
            />
          )}
          {nav.currentScreen === 'manager' && (
            <PropertiesManager 
              onNavigate={navigate} 
              properties={properties} 
              tenants={tenants}
              onEdit={handleEditProperty}
              onSelect={handleSelectProperty}
              onDelete={(p) => setPropertyToDelete(p)}
              onSaveProperty={onSaveProperty}
              onUpdateProperty={onUpdateProperty}
              userProfile={userProfile}
              onNavigateToStatsBottom={() => {
                setScrollStatsToBottom(true);
                navigate('stats', 'push');
              }}
              onNavigateToStatsRevenue={() => {
                setViewStatsRevenueDetails(true);
                navigate('stats', 'push');
              }}
              onSelectPropertyTasks={(prop) => {
                setSelectedProperty(prop);
                setViewPhase(prop.status === 'ready' ? 'ready' : (prop.status === 'work' ? 'work' : 'planning'));
                setActiveDetailTab('Tasks');
                navigate('detail', 'push');
              }}
              onSelectTask={(prop, task) => {
                setSelectedProperty(prop);
                setViewPhase(task.phase || 'ready');
                setActiveDetailTab('Tasks');
                setTaskToEdit(task);
                setIsDuplicatingTask(false);
                navigate('add-task', 'slide_up');
              }}
              onStartTutorial={() => setIsVideoTutorialOpen(true)}
              draggedPropertyId={draggedPropertyId}
              handlePropertyDragStart={handlePropertyDragStart}
              handlePropertyDragOver={handlePropertyDragOver}
              handlePropertyDragEnd={handlePropertyDragEnd}
              handlePropertyMove={handlePropertyMove}
              setProperties={setProperties}
              onRestoreProperties={onRestoreProperties}
            />
          )}
          {nav.currentScreen === 'detail' && selectedProperty && (
            <PropertyDetail 
              property={properties.find(p => p.id === selectedProperty.id) || selectedProperty} 
              properties={properties}
              userProfile={userProfile}
              viewPhase={viewPhase}
              onSetViewPhase={setViewPhase}
              onNavigate={navigate} 
              onSelectBlogArticle={(art) => {
                setSelectedBlogArticle(art);
                navigate('blog-article', 'push');
              }}
              alertNavigationTarget={alertNavigationTarget}
              onClearAlertNavigationTarget={() => setAlertNavigationTarget(null)}
              onShowUpgrade={(title, message) => onShowUpgradeModal?.(title, message)}
              onOpenCurrencyConverter={() => setIsGlobalCurrencyOpen(true)}
              onDeleteMilestone={onDeleteMilestone}
              onEditMilestone={(m) => {
                setMilestoneToEdit(m);
                navigate('add-milestone', 'push');
              }}
              onAddMilestone={() => {
                setMilestoneToEdit(null);
                navigate('add-milestone', 'push');
              }}
              onViewMilestone={(m) => {
                setMilestoneToEdit(m);
                navigate('add-milestone', 'push');
              }}
              onUpdateProperty={onUpdateProperty}
              onDeleteTenant={onDeleteTenant}
              onEditTenant={(t) => {
                setTenantToEdit(t);
                navigate('add-tenant', 'slide_up');
              }}
              onAddTenant={() => {
                setTenantToEdit(null);
                navigate('add-tenant', 'slide_up');
              }}
              onDeleteTask={onDeleteTask}
              onEditTask={(t) => {
                setActiveDetailTab('Tasks');
                setTaskToEdit(t);
                navigate('add-task', 'slide_up');
              }}
              onAddTask={() => {
                setTaskToEdit(null);
                navigate('add-task', 'slide_up');
              }}
              onDeleteBill={onDeleteBill}
              onAddExpense={handleAddExpense}
              onEditBill={(b) => {
                setBillToEdit(b);
                setIsDuplicatingBill(false);
                navigate('add-expense', 'slide_up');
              }}
              activeDetailTab={activeDetailTab}
              setActiveDetailTab={setActiveDetailTab}
              tenants={tenants}
              onEditContact={(c) => {
                setContactToEdit(c);
                navigate('add-contact', 'slide_up');
              }}
              contacts={contacts}
              onAddGlobalContact={(c) => setContacts(prev => deduplicateContacts([...prev, c]))}
              onAddContact={() => {
                setContactToEdit(null);
                navigate('add-contact', 'slide_up');
              }}
              suppliers={suppliers}
              setSuppliers={setSuppliers}
              onDuplicateTask={(t) => {
                setTaskToEdit(t);
                setIsDuplicatingTask(true);
                navigate('add-task', 'slide_up');
              }}
              onDuplicateBill={(b) => {
                setBillToEdit(b);
                setIsDuplicatingBill(true);
                navigate('add-expense', 'slide_up');
              }}
            />
          )}
          {nav.currentScreen === 'view-milestone' && selectedMilestone && (
            <MilestoneDetailScreen 
              onNavigate={navigate} 
              milestone={selectedMilestone}
              property={selectedProperty || properties.find(p => p.milestones?.some(m => m.id === selectedMilestone.id))}
              onEdit={(m) => {
                setMilestoneToEdit(m);
              }}
              onDelete={onDeleteMilestone}
              onSave={(m) => {
                setSelectedMilestone(m);
                onUpdateMilestoneSilent(m);
              }}
            />
          )}
          {nav.currentScreen === 'add' && (
            <AddNewProperty 
              onNavigate={(s, d) => {
                resetEditingProperty();
                navigate(s, d);
              }} 
              onSave={onSaveProperty} 
              editData={editingProperty}
              userProfile={userProfile}
              onUpdateHideCurrencyChangeAlert={onUpdateHideCurrencyChangeAlert}
              onConvertPropertyCurrency={onConvertPropertyCurrency}
            />
          )}
          {nav.currentScreen === 'settings' && <SettingsScreen onNavigate={navigate} userProfile={userProfile} />}
          {nav.currentScreen === 'billing' && <BillingScreen onNavigate={navigate} userProfile={userProfile} setUserProfile={setUserProfile} />}
          {nav.currentScreen === 'integrations' && (
            <IntegrationsScreen 
              onNavigate={navigate} 
              properties={properties} 
              userProfile={userProfile}
              onUpdateProperty={onUpdateProperty}
              onTriggerEmailAction={handleGmailNotificationAction}
              externalCalendars={userProfile.externalCalendars || []}
              holidayCountries={userProfile.holidayCountries || []}
              onUpdateExternalCalendars={handleUpdateExternalCalendars}
              onUpdateHolidayCountries={handleUpdateHolidayCountries}
              highlightSection={integrationsHighlightSection}
              onClearHighlight={() => setIntegrationsHighlightSection(null)}
            />
          )}
          {nav.currentScreen === 'notifications' && (
            <NotificationsScreen 
              onNavigate={navigate} 
              properties={properties} 
              tenants={tenants} 
              userProfile={userProfile} 
            />
          )}
          {nav.currentScreen === 'general' && (
            <GeneralScreen 
              onNavigate={navigate} 
              userProfile={userProfile}
              setActiveGlobalAlert={setActiveGlobalAlert}
              playBipSound={playBipSound}
            />
          )}
          {nav.currentScreen === 'support' && <SupportScreen onNavigate={navigate} onStartOnboarding={() => setIsOnboardingOpen(true)} userProfile={userProfile} />}
          {nav.currentScreen === 'about' && <AboutScreen onNavigate={navigate} />}
          {nav.currentScreen === 'advanced' && <AdvancedScreen onNavigate={navigate} onClearCache={onClearCache} />}
          {nav.currentScreen === 'language-settings' && (
            <LanguageSettingsScreen 
              onNavigate={navigate} 
              userProfile={userProfile} 
              onShowUpgradeModal={onShowUpgradeModal} 
            />
          )}
          {nav.currentScreen === 'suppliers-services' && (
            <SuppliersServicesScreen 
              onNavigate={navigate} 
              properties={properties}
              onUpdateProperty={onUpdateProperty}
              onSelectProperty={handleSelectProperty}
              setActiveDetailTab={setActiveDetailTab}
              suppliers={suppliers}
              setSuppliers={setSuppliers}
              onCheckToolUsage={onCheckToolUsage}
              selectedProperty={selectedProperty}
              userProfile={userProfile}
              isPro={isPro}
              onShowUpgrade={onShowUpgradeModal}
            />
          )}
          {nav.currentScreen === 'account-settings' && (
            <AccountSettingsScreen 
              onNavigate={navigate} 
              userProfile={userProfile} 
              setUserProfile={setUserProfile} 
              onLogout={() => setShowLogoutConfirm(true)}
            />
          )}
          {nav.currentScreen === 'tools' && (
            <ToolsAIScreen 
              onNavigate={navigate} 
              properties={properties} 
              tenants={tenants} 
              contacts={contacts} 
              userProfile={userProfile} 
              onOpenPLReport={handleTryOpenPLReport} 
              onOpenFilesManager={() => setIsFilesManagerOpen(true)}
              onCheckToolUsage={onCheckToolUsage}
              onShowUpgrade={(title, message) => onShowUpgradeModal?.(title, message)}
              onSaveProperty={onSaveProperty}
              onSelectProperty={handleSelectProperty}
              onSaveTenant={onSaveTenant}
              auth={auth}
            />
          )}
          {nav.currentScreen === 'calendar' && (
            <CalendarScreen
              properties={properties}
              tenants={tenants}
              userProfile={userProfile}
              onNavigate={navigate}
              onUpdateProperty={onUpdateProperty}
              onSaveTenantSilent={onSaveTenantSilent || onSaveTenant}
              onNavigateToItem={handleNavigateFromCalendar}
              onCalendarViewModeChange={(mode) => {
                setUserProfile(prev => ({ ...prev, calendarViewMode: mode }));
                const uid = auth?.currentUser?.uid;
                if (uid) {
                  saveUserProfile(uid, { calendarViewMode: mode }).catch(() => {});
                }
              }}
              currencySymbol={currencySymbol || '$'}
              externalCalendars={userProfile.externalCalendars || []}
              holidayCountries={userProfile.holidayCountries || []}
              onUpdateExternalCalendars={handleUpdateExternalCalendars}
              onUpdateHolidayCountries={handleUpdateHolidayCountries}
              onOpenCalendarIntegrations={handleOpenCalendarIntegrations}
            />
          )}
          {nav.currentScreen === 'stats' && (
            <StatsScreen 
              onNavigate={navigate} 
              properties={properties} 
              tenants={tenants} 
              onSelectProperty={setSelectedProperty}
              setActiveDetailTab={setActiveDetailTab}
              userProfile={userProfile}
              onEditBill={(b) => {
                setBillToEdit(b);
                navigate('add-expense', 'slide_up');
              }}
              suppliers={suppliers}
              onOpenPLReport={handleTryOpenPLReport}
              initialViewRevenueDetails={viewStatsRevenueDetails}
              onViewRevenueDetailsChange={setViewStatsRevenueDetails}
              initialScrollToBottom={scrollStatsToBottom}
              onScrollToBottomChange={setScrollStatsToBottom}
            />
          )}
          {nav.currentScreen === 'contacts' && (
            <ContactsScreen 
              onNavigate={navigate} 
              contacts={contacts} 
              setContacts={setContacts}
              onDelete={(c) => {
                const normEmail = (c.email || '').trim().toLowerCase();
                // 1. Remove from local contacts state immediately
                setContacts(prev => {
                  const cleaned = prev.filter(contact => {
                    if (contact.id === c.id) return false;
                    if ((c as any)._allIds && (c as any)._allIds.includes(contact.id)) return false;
                    if (normEmail && (contact.email || '').trim().toLowerCase() === normEmail) return false;
                    return true;
                  });
                  safeLocalStorageSetItem('property_genius_contacts', JSON.stringify(cleaned));
                  if (auth?.currentUser?.uid) {
                    safeLocalStorageSetItem(`property_genius_contacts_${auth.currentUser.uid}`, JSON.stringify(cleaned));
                  }
                  return cleaned;
                });

                // 2. Remove from connected properties in state
                setProperties(prevProps => prevProps.map(p => {
                  if (!p.contacts || p.contacts.length === 0) return p;
                  const filtered = p.contacts.filter(pc => {
                    if (pc.id === c.id) return false;
                    if ((c as any)._allIds && (c as any)._allIds.includes(pc.id)) return false;
                    if (normEmail && (pc.email || '').trim().toLowerCase() === normEmail) return false;
                    return true;
                  });
                  return { ...p, contacts: filtered };
                }));

                // 3. Delete completely from Firestore (all docs matching ID and unique email)
                if (isAuthenticated && auth?.currentUser?.uid) {
                  deleteContact(c.id, c.email, auth.currentUser.uid)
                    .then(() => console.log("[Firestore Sync] Contact deleted completely:", c.id, c.email))
                    .catch(err => console.error("Firestore Contact deletion error:", err));
                }
              }}
              onEdit={(c) => {
                setContactToEdit(c);
                navigate('add-contact', 'push');
              }}
              onAdd={() => {
                setContactToEdit(null);
                navigate('add-contact', 'slide_up');
              }}
              userProfile={userProfile}
              properties={properties}
              onSelectProperty={(prop, phase) => {
                setSelectedProperty(prop);
                setViewPhase(phase || null);
                if (phase === 'ready') {
                  setActiveDetailTab('Tenants');
                } else {
                  setActiveDetailTab('Contacts');
                }
                navigate('detail', 'push');
              }}
            />
          )}

          {/* Ad Banner at the bottom of all screens except splash/auth */}
          {nav.currentScreen === 'add-contact' && (
            <AddContactScreen 
              onNavigate={navigate} 
              isLight={isLight}
              existingContacts={contacts}
              onSave={(contact) => {
                const normEmail = (contact.email || '').trim().toLowerCase();
                
                // If a contact with this email already exists, merge with it rather than duplicating
                let targetId = contact.id;
                const existing = contacts.find(c => 
                  (c.id === contact.id) || 
                  (normEmail && (c.email || '').trim().toLowerCase() === normEmail)
                );
                if (existing) {
                  targetId = existing.id;
                }
                const contactToSave: MilestoneContact = {
                  ...contact,
                  id: targetId,
                  email: contact.email ? contact.email.trim() : ''
                };

                if (isAuthenticated && auth?.currentUser?.uid) {
                  const userId = auth.currentUser.uid;
                  saveContact(userId, contactToSave)
                    .then(() => console.log("[Firestore Sync] Contact saved immediately safely:", contactToSave.id))
                    .catch(err => console.error("[Firestore Sync] Contact direct save error:", err));
                }
                if (selectedProperty) {
                  const currentPhase = viewPhase || (selectedProperty.status === 'ready' ? 'ready' : selectedProperty.status === 'work' ? 'work' : 'planning');
                  const contactWithPhase: MilestoneContact = {
                    ...contactToSave,
                    phase: contactToSave.phase || (currentPhase as any)
                  };
                  const propertyContacts = selectedProperty.contacts || [];
                  let updatedContacts: MilestoneContact[];
                  if (contactToEdit) {
                    updatedContacts = propertyContacts.map(c => c.id === targetId ? contactWithPhase : c);
                  } else {
                    updatedContacts = [...propertyContacts.filter(c => c.id !== targetId && (!normEmail || (c.email || '').trim().toLowerCase() !== normEmail)), contactWithPhase];
                  }
                  onUpdateProperty({ ...selectedProperty, contacts: updatedContacts });
                  
                  // Sync with global contacts
                  setContacts(prev => deduplicateContacts(prev.map(c => (c.id === targetId || (normEmail && (c.email || '').trim().toLowerCase() === normEmail)) ? contactToSave : c).concat(
                    prev.some(c => c.id === targetId || (normEmail && (c.email || '').trim().toLowerCase() === normEmail)) ? [] : [contactToSave]
                  )));

                  setContactToEdit(null);
                  navigate('detail', 'push_back');
                } else {
                  setContacts(prev => deduplicateContacts(prev.map(c => (c.id === targetId || (normEmail && (c.email || '').trim().toLowerCase() === normEmail)) ? contactToSave : c).concat(
                    prev.some(c => c.id === targetId || (normEmail && (c.email || '').trim().toLowerCase() === normEmail)) ? [] : [contactToSave]
                  )));
                  setContactToEdit(null);
                  navigate('contacts', 'push_back');
                }
              }}
              initialContact={contactToEdit}
              connectedProperties={contactToEdit ? getContactConnectedProperties(contactToEdit.id, properties) : []}
            />
          )}
          {nav.currentScreen === 'design' && <DesignTipsScreen onNavigate={navigate} userProfile={userProfile} />}
          {nav.currentScreen === 'add-milestone' && (
            <AddMilestoneScreen 
              onNavigate={navigate} 
              onSave={onSaveMilestone} 
              initialMilestone={milestoneToEdit}
              globalContacts={contacts}
              setGlobalContacts={setContacts}
              userProfile={userProfile}
              property={selectedProperty}
              currentPhase={selectedProperty ? (viewPhase || (selectedProperty.status === 'ready' ? 'ready' : selectedProperty.status === 'work' ? 'work' : 'planning')) : null}
              onUpdateProperty={onUpdateProperty}
            />
          )}

          {nav.currentScreen === 'add-tenant' && selectedProperty && (
            <AddTenantScreen 
              propertyId={selectedProperty.id}
              onNavigate={navigate}
              onSave={onSaveTenant}
              onSilentUpdate={onSaveTenantSilent}
              tenantToEdit={tenantToEdit}
              setContacts={setContacts}
              globalContacts={contacts}
              globalTenants={tenants}
              property={selectedProperty}
              onOpenCurrencyConverter={() => setIsGlobalCurrencyOpen(true)}
            />
          )}

          {nav.currentScreen === 'add-task' && selectedProperty && (
            <AddTaskScreen 
              onNavigate={(s, d) => {
                setIsDuplicatingTask(false);
                setActiveDetailTab('Tasks');
                navigate(s, d);
              }}
              onSave={(t) => {
                setActiveDetailTab('Tasks');
                onSaveTask(t);
              }}
              initialTask={taskToEdit}
              isDuplicating={isDuplicatingTask}
              property={selectedProperty}
              currentPhase={viewPhase || (selectedProperty.status === 'ready' ? 'ready' : selectedProperty.status === 'work' ? 'work' : 'planning')}
            />
          )}
          {nav.currentScreen === 'add-bill' && selectedProperty && (
            <AddBillScreen 
              onNavigate={(s, d) => {
                setIsDuplicatingBill(false);
                setActiveDetailTab('Expenses');
                setBillToEdit(null);
                navigate(s, d);
              }}
              onSave={onSaveBill}
              propertyId={selectedProperty.id}
              initialBill={billToEdit || undefined}
              isDuplicating={isDuplicatingBill}
              property={selectedProperty}
              onOpenCurrencyConverter={() => setIsGlobalCurrencyOpen(true)}
            />
          )}

          {nav.currentScreen === 'add-expense' && selectedProperty && (
            <AddExpenseScreen 
              onNavigate={(s, d) => {
                setIsDuplicatingBill(false);
                setActiveDetailTab('Expenses');
                setBillToEdit(null);
                navigate(s, d);
              }}
              onSave={onSaveBill}
              propertyId={selectedProperty.id}
              initialBill={billToEdit || undefined}
              isDuplicating={isDuplicatingBill}
              suppliers={suppliers}
              property={selectedProperty}
              setSuppliers={setSuppliers}
              setIsDuplicatingBill={setIsDuplicatingBill}
              onOpenCurrencyConverter={() => setIsGlobalCurrencyOpen(true)}
            />
          )}
          {nav.currentScreen === 'guides' && (
            <GuidesScreen onNavigate={navigate} />
          )}
          {nav.currentScreen === 'blogs' && (
            <BlogsScreen
              onNavigate={navigate}
              onSelectArticle={(article) => {
                setSelectedBlogArticle(article);
                navigate('blog-article', 'push');
              }}
              isLight={isLight}
              language={language}
            />
          )}
          {nav.currentScreen === 'blog-article' && selectedBlogArticle && (
            <BlogArticleScreen
              article={selectedBlogArticle}
              onBack={() => {
                if (nav.lastScreen === 'detail') {
                  navigate('detail', 'push_back');
                } else {
                  navigate('blogs', 'push_back');
                }
              }}
              onSelectArticle={(article) => {
                setSelectedBlogArticle(article);
              }}
              isLight={isLight}
              language={language}
            />
          )}
            </>
        </motion.div>
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {propertyToDelete && (
          <div key="property-delete-portal" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              key="property-delete-dialog"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              dir={isRTL ? "rtl" : "ltr"}
              className="bg-[#1a211b] border border-[#3d4a3e] rounded-xl p-8 max-w-sm w-full shadow-2xl"
            >
              <div className="w-16 h-16 bg-[#ba1a1a]/20 rounded-2xl flex items-center justify-center text-[#ffb4ab] mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {language === 'he' ? 'למחוק נכס?' : language === 'ar' ? 'حذف العقار؟' : 'Delete Property?'}
              </h3>
              <p className="text-[#869486] text-sm font-semibold leading-relaxed mb-8">
                {language === 'he' ? (
                  <>האם אתה בטוח שברצונך להסיר את <span className="text-white">"{propertyToDelete.name}"</span>? פעולה זו אינה ניתנת לביטול.</>
                ) : language === 'ar' ? (
                  <>هل أنت متأكد من رغبتك في إزالة <span className="text-white">"{propertyToDelete.name}"</span>؟ لا يمكن التراجع عن هذا الإجراء.</>
                ) : (
                  <>Are you sure you want to remove <span className="text-white">"{propertyToDelete.name}"</span>? This action cannot be undone.</>
                )}
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={setPropertyToDeleteNull}
                  className="flex-1 bg-[#2f372f]/50 hover:bg-[#2f372f] text-white font-bold py-4 rounded-2xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button 
                  onClick={() => handleDeleteProperty(propertyToDelete.id)}
                  className="flex-1 bg-[#ba1a1a] hover:bg-[#93000a] text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-[#ba1a1a]/20 active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'מחק נכס' : language === 'ar' ? 'حذف العقار' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div key="logout-confirm-portal" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              key="logout-confirm-dialog"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1a211b] border border-[#3d4a3e] rounded-2xl p-8 max-w-sm w-full shadow-2xl"
            >
              <div className="w-16 h-16 bg-[#ba1a1a]/20 rounded-2xl flex items-center justify-center text-[#ffb4ab] mb-6">
                <LogOut size={32} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{t.settings.signOutConfirm}</h3>
              <p className="text-[#869486] text-sm font-semibold leading-relaxed mb-8">
                {t.settings.signOutMessage}
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 bg-[#2f372f]/50 hover:bg-[#2f372f] text-white font-bold py-4 rounded-2xl transition-all active:scale-95"
                >
                  {t.common.cancel}
                </button>
                <button 
                  onClick={async () => {
                    await firebaseSignOut(auth);
                    googleMailMcpService.setUser(null, null);
                    
                    // Immediately clear modifiable state props to prevent any transient flash
                    try { sessionStorage.removeItem('kc_session_new_account'); } catch {}
                    setActiveGlobalAlert(null);
                    setIsRemindersDrawerOpen(false);
                    setIsQuickPickOpen(false);
                    setContacts([]);
                    setSuppliers([]);
                    setSelectedProperty(null);
                    setUserProfile({
                      name: '',
                      email: '',
                      phone: '',
                      company: '',
                      image: getDefaultAvatarIcon('KeyCollect')
                    });

                    try {
                      safeLocalStorageRemoveItem('property_genius_data');
                      safeLocalStorageRemoveItem('property_genius_contacts');
                      safeLocalStorageRemoveItem('property_genius_tenants');
                      safeLocalStorageRemoveItem('property_genius_profile');
                      safeLocalStorageRemoveItem('property_genius_auth');
                    } catch (e) {
                      console.warn("Could not sweep localStorage:", e);
                    }

                    setShowLogoutConfirm(false);
                    // Trigger the central AppWrapper security effect to thoroughly sweep properties & tenants
                    setIsAuthenticated(false);
                    navigate('auth', 'push_back');
                  }}
                  className="flex-1 bg-[#ba1a1a] hover:bg-[#93000a] text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-[#ba1a1a]/20 active:scale-95"
                >
                  {t.settings.signOut}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Floating Toast Feedback System */}
      <AnimatePresence>
        {globalToast && (
          <motion.div
            key={`global-toast-${globalToast.message}`}
            initial={{ y: 50, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 50, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[99999] w-[90%] max-w-sm p-4 rounded-2xl border flex items-center gap-3 shadow-2xl backdrop-blur-md transition-all ${
              globalToast.type === 'success' 
                ? (isLight 
                    ? 'bg-white/98 border-2 border-emerald-400 text-emerald-950 shadow-[0_16px_36px_rgba(16,185,129,0.2)]' 
                    : 'bg-[#121c15]/90 border-[#2ecc71]/40 text-[#2ecc71]')
                : globalToast.type === 'err' 
                ? (isLight 
                    ? 'bg-white/98 border-2 border-rose-400 text-rose-950 shadow-[0_16px_36px_rgba(244,63,94,0.18)]' 
                    : 'bg-rose-950/90 border-rose-500/40 text-rose-200')
                : (isLight 
                    ? 'bg-white/98 border-2 border-slate-300 text-slate-900 shadow-xl' 
                    : 'bg-zinc-900/95 border-zinc-700/50 text-zinc-100')
            }`}
          >
            {globalToast.type === 'success' ? (
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                isLight 
                  ? 'bg-emerald-100 text-emerald-700 border-emerald-300' 
                  : 'bg-[#2ecc71]/10 text-[#2ecc71] border-[#2ecc71]/20'
              }`}>
                <ShieldCheck size={18} />
              </div>
            ) : globalToast.type === 'err' ? (
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                isLight 
                  ? 'bg-rose-100 text-rose-700 border-rose-300' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              }`}>
                <Trash2 size={18} />
              </div>
            ) : (
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                isLight 
                  ? 'bg-slate-100 text-slate-700 border-slate-300' 
                  : 'bg-zinc-700/25 text-zinc-400 border-zinc-600/30'
              }`}>
                <Info size={18} />
              </div>
            )}
            <div className={`flex-1 text-xs font-bold tracking-wide text-left leading-snug ${
              isLight 
                ? (globalToast.type === 'success' ? 'text-emerald-950' : globalToast.type === 'err' ? 'text-rose-950' : 'text-slate-900') 
                : 'text-current'
            }`}>
              {globalToast.message}
            </div>
            <button 
              onClick={() => setGlobalToast(null)}
              className={`p-1.5 rounded-lg transition-all active:scale-95 cursor-pointer ${
                isLight 
                  ? 'hover:bg-slate-100 text-slate-500 hover:text-slate-900' 
                  : 'hover:bg-white/10 text-current opacity-70 hover:opacity-100'
              }`}
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <OnboardingTour 
        isOpen={isOnboardingOpen} 
        onClose={() => {
          setIsOnboardingOpen(false);
          const currentUser = auth.currentUser;
          const email = userProfile?.email || currentUser?.email || 'guest';
          const uid = currentUser?.uid;
          try {
            safeLocalStorageSetItem(`property_genius_onboarding_${email}_completed`, 'true');
            if (uid) {
              safeLocalStorageSetItem(`property_genius_onboarding_${uid}_completed`, 'true');
              safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${uid}`);
              safeLocalStorageRemoveItem(`pg_just_signed_up_${uid}`);
            }
            if (isGuestUser || currentUser?.isAnonymous || !currentUser?.email) {
              safeLocalStorageSetItem('property_genius_onboarding_guest_completed', 'true');
              safeLocalStorageRemoveItem('pg_guest_tour_pending');
            }
          } catch (e) {}
        }} 
        currentScreen={nav.currentScreen}
        onNavigate={navigate}
        properties={properties}
        selectedProperty={selectedProperty}
        onSelectProperty={handleSelectProperty}
        activeDetailTab={activeDetailTab}
        setActiveDetailTab={setActiveDetailTab}
        viewPhase={viewPhase}
        setViewPhase={setViewPhase}
      />

      <VideoTutorialModal 
        isOpen={isVideoTutorialOpen} 
        onClose={() => setIsVideoTutorialOpen(false)} 
        language={language} 
      />

      <CurrencyDrawer isOpen={isGlobalCurrencyOpen} onClose={() => setIsGlobalCurrencyOpen(false)} />

    </div>
  </div>
  );
}

// --- Screens ---

import { SettingsScreen, BentoTile, MaintenanceItem, SettingsBentoTile } from './components/SettingsScreen';

import { IntegrationsScreen } from './components/IntegrationsScreen';

import { NotificationsScreen } from './components/NotificationsScreen';

import { GeneralScreen } from './components/GeneralScreen';

import { AdvancedScreen } from './components/AdvancedScreen';


import { SupportScreen } from './components/SupportScreen';

import { AccountSettingsScreen, AccountField } from './components/AccountSettingsScreen';

import { AuthScreen } from './components/AuthScreen';

import { 
  PortfolioAssistantDrawer, 
  MortgageDrawer, 
  InvestmentDrawer, 
  ContractGeneratorDrawer, 
  PredictionsDrawer, 
  AutoTaxDrawer, 
  ProfitAndLossDrawer 
} from './components/AiDrawers';
