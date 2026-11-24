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
import { auth, db, logAnalyticsEvent } from '../lib/firebase';
import { recordPersistentToolUsage, fetchPersistentToolUsage } from '../lib/firestoreService';
import { doc, setDoc } from 'firebase/firestore';
import { getOrCreateDeviceId } from '../utils/deviceIdentifier';

function DesignTipsScreen({ onNavigate, userProfile }: { onNavigate: (s: Screen, d: TransitionDirection) => void, userProfile?: UserProfile }) {
  const { t, language, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const isPro = userProfile ? checkIsPremiumActive(userProfile) : false;
  const isAdVisible = !isPro && adService.isAdEligible();
  const styles = [
    'Scandinavian', 'Traditional', 'Vintage', 'Feng Shui', 
    'Bohemian', 'Industrial', 'Japanese', 'Mexican', 
    'Greek', 'Moroccan', 'Minimalism', 'Country', '80s'
  ];

  const getStyleTranslation = (styleName: string) => {
    if (language === 'he') {
      const map: Record<string, string> = {
        'Scandinavian': 'סקנדינבי',
        'Traditional': 'מסורתי',
        'Vintage': 'וינטג׳',
        'Feng Shui': 'פנג שואי',
        'Bohemian': 'בוהמייני',
        'Industrial': 'תעשייתי',
        'Japanese': 'יפני',
        'Mexican': 'מקסיקני',
        'Greek': 'יווני',
        'Moroccan': 'מרוקאי',
        'Minimalism': 'מינימליסטי',
        'Country': 'כפרי',
        '80s': 'שנות ה־80'
      };
      return map[styleName] || styleName;
    }
    if (language === 'ar') {
      const map: Record<string, string> = {
        'Scandinavian': 'اسكندنافي',
        'Traditional': 'تقليدي',
        'Vintage': 'كلاسيكي (فنتج)',
        'Feng Shui': 'فنغ شوي',
        'Bohemian': 'بوهيمي',
        'Industrial': 'صناعي',
        'Japanese': 'ياباني',
        'Mexican': 'مكسيكي',
        'Greek': 'يوناني',
        'Moroccan': 'مغربي',
        'Minimalism': 'تبسيطي',
        'Country': 'ريفي',
        '80s': 'الثمانينيات'
      };
      return map[styleName] || styleName;
    }
    return styleName;
  };

  interface GeneratedDesign {
    id: string;
    url: string;
    style: string;
    description: string;
    liked: boolean;
    disliked: boolean;
    createdAt: number;
    type?: 'space' | 'floorplan';
    floorPlanDetails?: {
      spaces: { name: string; estimatedSize?: string; zoneType?: string; architecturalFeatures?: string }[];
      totalRooms?: number;
      layoutType?: string;
      architecturalSummary?: string;
    };
  }

  // Determine user account tier
  const isGuestUser = Boolean(
    auth?.currentUser?.isAnonymous ||
    userProfile?.isGuest ||
    userProfile?.email === 'guest@propertygenius.ai' ||
    auth?.currentUser?.email === 'guest@propertygenius.ai' ||
    (!userProfile?.email && !auth?.currentUser?.email) ||
    userProfile?.email === 'guest' ||
    (!auth?.currentUser && !userProfile)
  );

  // Persistent unique device identifier for guest users across browser sessions
  const deviceId = useMemo(() => getOrCreateDeviceId(), []);

  // Identification strategy:
  // - Guest users: Identified by device (unique device ID) -> 2 credits / month
  // - FREE users: Identified by email -> 3 credits / month
  // - PRO users: Identified by email -> 10 credits / month
  const userKey = useMemo(() => {
    if (isGuestUser) {
      return `device_${deviceId}`;
    }
    const emailKey = (userProfile?.email || auth?.currentUser?.email || '').trim().toLowerCase();
    if (emailKey && emailKey.includes('@')) {
      return emailKey.replace(/[^a-zA-Z0-9_@-]/g, '_');
    }
    return auth.currentUser?.uid || `device_${deviceId}`;
  }, [isGuestUser, deviceId, userProfile?.email]);

  // Quota allocation:
  // - Guest users: 2 credits per month (identified by device)
  // - FREE users: 3 credits per month (identified by email)
  // - PRO users: 10 credits per month (identified by email)
  const maxCredits = isPro ? 10 : (isGuestUser ? 2 : 3);
  const userTier: 'pro' | 'free' | 'guest' = isPro ? 'pro' : (isGuestUser ? 'guest' : 'free');

  // Monthly credit cycle helper based on user registration / first use date
  const cycleInfo = useMemo(() => {
    let regDateStr: string | null | undefined = null;
    if (!isGuestUser) {
      regDateStr = auth.currentUser?.metadata?.creationTime || userProfile?.subscriptionStartDate || (userProfile as any)?.createdAt;
    }
    if (!regDateStr && typeof window !== 'undefined') {
      regDateStr = safeLocalStorageGetItem(`pg_reg_date_${userKey}`);
      if (!regDateStr) {
        regDateStr = new Date().toISOString();
        safeLocalStorageSetItem(`pg_reg_date_${userKey}`, regDateStr);
      }
    }

    let regDate = regDateStr ? new Date(regDateStr) : new Date();
    if (isNaN(regDate.getTime())) {
      regDate = new Date();
    }

    const now = new Date();
    const anchorDay = regDate.getDate();

    // Calculate elapsed whole months
    let monthsDiff = (now.getFullYear() - regDate.getFullYear()) * 12 + (now.getMonth() - regDate.getMonth());
    if (now.getDate() < anchorDay) {
      monthsDiff -= 1;
    }
    const cycleIndex = Math.max(0, monthsDiff);

    // Current cycle start date (safe month addition)
    const currentCycleStartYear = regDate.getFullYear() + Math.floor((regDate.getMonth() + cycleIndex) / 12);
    const currentCycleStartMonth = ((regDate.getMonth() + cycleIndex) % 12 + 12) % 12;
    const daysInCurrentMonth = new Date(currentCycleStartYear, currentCycleStartMonth + 1, 0).getDate();
    const cycleDay = Math.min(anchorDay, daysInCurrentMonth);
    const currentCycleStartDate = new Date(currentCycleStartYear, currentCycleStartMonth, cycleDay);

    // Next reset date (1 month after current cycle start)
    const nextResetYear = regDate.getFullYear() + Math.floor((regDate.getMonth() + cycleIndex + 1) / 12);
    const nextResetMonth = ((regDate.getMonth() + cycleIndex + 1) % 12 + 12) % 12;
    const daysInNextMonth = new Date(nextResetYear, nextResetMonth + 1, 0).getDate();
    const nextResetDay = Math.min(anchorDay, daysInNextMonth);
    const nextResetDate = new Date(nextResetYear, nextResetMonth, nextResetDay);

    const cycleKey = `${currentCycleStartYear}-${String(currentCycleStartMonth + 1).padStart(2, '0')}-${String(cycleDay).padStart(2, '0')}`;
    const storageKey = `pg_design_credits_${userKey}_${cycleKey}`;
    const floorPlanStorageKey = `pg_floorplan_credits_${userKey}_${cycleKey}`;

    return {
      cycleIndex,
      cycleKey,
      storageKey,
      floorPlanStorageKey,
      currentCycleStartDate,
      nextResetDate,
      anchorDay
    };
  }, [userKey, isGuestUser, userProfile]);

  const [usageCount, setUsageCount] = useState<number>(() => {
    const localVal = safeLocalStorageGetItem(cycleInfo.storageKey);
    const parsed = localVal ? parseInt(localVal, 10) : 0;
    return isNaN(parsed) ? 0 : parsed;
  });

  // Budget for floor plan: FREE users 1 credit / month, PRO users 5 credits / month
  const floorPlanMaxCredits = isPro ? 5 : 1;
  const [floorPlanUsageCount, setFloorPlanUsageCount] = useState<number>(() => {
    const localVal = safeLocalStorageGetItem(cycleInfo.floorPlanStorageKey);
    const parsed = localVal ? parseInt(localVal, 10) : 0;
    return isNaN(parsed) ? 0 : parsed;
  });

  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  // Sync credit usage count with Firestore
  useEffect(() => {
    let isMounted = true;
    const fetchUsage = async () => {
      try {
        const cloudUserIdentifier = isGuestUser ? `device_${deviceId}` : (auth.currentUser?.uid || userKey);
        const cloudUsage = await fetchPersistentToolUsage(cycleInfo.storageKey, cloudUserIdentifier);
        if (!isMounted) return;
        if (typeof cloudUsage === 'number') {
          const localVal = safeLocalStorageGetItem(cycleInfo.storageKey);
          const localCount = localVal ? parseInt(localVal, 10) : 0;
          const finalCount = Math.max(cloudUsage, isNaN(localCount) ? 0 : localCount);
          setUsageCount(finalCount);
          safeLocalStorageSetItem(cycleInfo.storageKey, String(finalCount));
        }

        // Fetch Floor Plan persistent usage
        const cloudFPUsage = await fetchPersistentToolUsage(cycleInfo.floorPlanStorageKey, cloudUserIdentifier);
        if (!isMounted) return;
        if (typeof cloudFPUsage === 'number') {
          const localFPVal = safeLocalStorageGetItem(cycleInfo.floorPlanStorageKey);
          const localFPCount = localFPVal ? parseInt(localFPVal, 10) : 0;
          const finalFPCount = Math.max(cloudFPUsage, isNaN(localFPCount) ? 0 : localFPCount);
          setFloorPlanUsageCount(finalFPCount);
          safeLocalStorageSetItem(cycleInfo.floorPlanStorageKey, String(finalFPCount));
        }
      } catch (err) {
        console.warn("[DesignTipsScreen] Error fetching persistent usage:", err);
      }
    };
    fetchUsage();
    return () => { isMounted = false; };
  }, [cycleInfo.storageKey, cycleInfo.floorPlanStorageKey, userKey, isGuestUser, deviceId]);

  const formatResetDate = useCallback((d: Date) => {
    try {
      const locale = language === 'he' ? 'he-IL' : language === 'ru' ? 'ru-RU' : language === 'fr' ? 'fr-FR' : language === 'zh' ? 'zh-CN' : 'en-US';
      return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return d.toLocaleDateString();
    }
  }, [language]);

  const dialogTexts = useMemo(() => {
    const dict: Record<string, {
      title: string;
      badge: string;
      desc: string;
      guestDesc: string;
      proNotice: string;
      bullet1: string;
      bullet2: string;
      bullet3: string;
      maybeLater: string;
      upgrade: string;
      gotIt: string;
      resetOn: string;
    }> = {
      he: {
        title: "שדרג ל-PropertyGenius PRO",
        badge: "10 קרדיטים לעיצוב בחודש",
        desc: "הגעת למכסה החודשית של 3 קרדיטים חינמיים. שדרג עכשיו ל-PRO ותיהנה מ-10 קרדיטים חודשיים לעיצוב והדמיה באמצעות AI, ללא פרסומות ועם גישה בלתי מוגבלת!",
        guestDesc: "הגעת למכסה החודשית של 2 קרדיטים כאורח במכשיר זה. הירשם ושדרג ל-PRO ותיהנה מ-10 קרדיטים חודשיים לעיצוב והדמיה באמצעות AI, שמירת הדמיות בענן, ללא פרסומות וגישה מלאה!",
        proNotice: "הגעת למכסה החודשית שלך כמשתמש PRO (10/10). הקרדיטים יתאפסו באופן אוטומטי במחזור הבא:",
        bullet1: isGuestUser ? "10 הדמיות וקונספטים של עיצוב AI מדי חודש (במקום 2 לאורח)" : "10 הדמיות וקונספטים של עיצוב AI מדי חודש (במקום 3)",
        bullet2: "מגוון סגנונות עיצוב פנים וחוץ ברזולוציה גבוהה",
        bullet3: "חוויית שימוש ללא פרסומות וגישה מלאה לכל כלי הפלטפורמה",
        maybeLater: "אולי מאוחר יותר",
        upgrade: "שדרג עכשיו ל-PRO",
        gotIt: "הבנתי",
        resetOn: "מתאפס ב:"
      },
      en: {
        title: "Upgrade to PropertyGenius PRO",
        badge: "10 AI Design Credits / Month",
        desc: "You have used all 3 free monthly design credits. Upgrade to PRO to enjoy 10 AI design credits every month, zero ads, and full access to all premium tools!",
        guestDesc: "You have used all 2 monthly guest design credits on this device. Sign up and upgrade to PRO to enjoy 10 AI design credits every month, save designs to your cloud account, zero ads, and full access!",
        proNotice: "You have reached your PRO monthly quota of 10 design credits. Your credits will automatically reset on:",
        bullet1: isGuestUser ? "10 AI interior design concepts each month (vs 2 for guests)" : "10 AI interior design concepts each month (vs 3 on Free)",
        bullet2: "Virtual staging across multiple interior styles in high-res",
        bullet3: "100% ad-free experience with priority AI generation",
        maybeLater: "Maybe Later",
        upgrade: "UPGRADE TO PRO",
        gotIt: "Got it",
        resetOn: "Resets on:"
      },
      ru: {
        title: "Перейдите на PropertyGenius PRO",
        badge: "10 кредитов на дизайн в месяц",
        desc: "Вы использовали все 3 бесплатных кредита на этот месяц. Перейдите на PRO, чтобы получать 10 кредитов на дизайн с ИИ каждый месяц и доступ ко всем функциям!",
        guestDesc: "Вы использовали все 2 гостевых кредита на этом устройстве на этот месяц. Зарегистрируйтесь и перейдите на PRO, чтобы получать 10 кредитов на дизайн с ИИ каждый месяц!",
        proNotice: "Вы достигли ежемесячного лимита PRO (10/10 кредитов). Кредиты автоматически обновятся:",
        bullet1: isGuestUser ? "10 концептов дизайна с ИИ каждый месяц (вместо 2 для гостей)" : "10 концептов дизайна с ИИ каждый месяц (вместо 3)",
        bullet2: "Виртуальный стейджинг во множестве стилей в высоком разрешении",
        bullet3: "Работа без рекламы и приоритетная генерация",
        maybeLater: "Может позже",
        upgrade: "ОБНОВИТЬ ДО PRO",
        gotIt: "Понятно",
        resetOn: "Сброс:"
      },
      fr: {
        title: "Passer à PropertyGenius PRO",
        badge: "10 crédits de design / mois",
        desc: "Vous avez utilisé vos 3 crédits de design gratuits ce mois-ci. Passez à PRO pour profiter de 10 crédits de design IA chaque mois et de tous les outils !",
        guestDesc: "Vous avez utilisé vos 2 crédits invités sur cet appareil ce mois-ci. Inscrivez-vous et passez à PRO pour profiter de 10 crédits de design IA chaque mois !",
        proNotice: "Vous avez atteint votre quota mensuel PRO (10/10 crédits). Vos crédits se réinitialiseront automatiquement le :",
        bullet1: isGuestUser ? "10 concepts de design d'intérieur IA par mois (au lieu de 2 en invité)" : "10 concepts de design d'intérieur IA par mois (au lieu de 3)",
        bullet2: "Home staging virtuel dans tous les styles en haute résolution",
        bullet3: "100% sans publicité avec génération prioritaire",
        maybeLater: "Peut-être plus tard",
        upgrade: "PASSER À PRO",
        gotIt: "Compris",
        resetOn: "Réinitialisation le :"
      },
      zh: {
        title: "升级至 PropertyGenius PRO",
        badge: "每月 10 次 AI 设计额度",
        desc: "您已用完本月3次免费AI设计额度。升级至PRO版即可每月畅享10次AI设计额度，并解锁全部高级房地产工具！",
        guestDesc: "您已用完此设备上本月2次访客设计额度。注册并升级至PRO版即可每月畅享10次AI设计额度及全部高级工具！",
        proNotice: "您已达到本月PRO配额上限（10/10次）。额度将于以下日期自动重置：",
        bullet1: isGuestUser ? "每月10次AI室内设计概念生成（访客仅2次）" : "每月10次AI室内设计概念生成（免费版仅3次）",
        bullet2: "多种建筑风格的高清虚拟家具陈设",
        bullet3: "100%无广告体验及优先AI处理",
        maybeLater: "稍后再说",
        upgrade: "立即升级至 PRO",
        gotIt: "我知道了",
        resetOn: "重置日期："
      },
      ar: {
        title: "الترقية إلى PropertyGenius PRO",
        badge: "10 رصيد لتصميمات الذكاء الاصطناعي / شهرياً",
        desc: "لقد استهلكت رصيدك الشهري المجاني البالغ 3 تصميمات. قم بالترقية الآن إلى PRO للحصول على 10 أرصدة شهرياً وتصميم ديكورات وافتراضات فورية بدون إعلانات!",
        guestDesc: "لقد استهلكت الرصيد المخصص للزوار (2 رصيد) على هذا الجهاز. سجّل حسابك وقم بالترقية إلى PRO للاستمتاع بـ 10 أرصدة شهرياً وحفظ التصاميم في السحابة!",
        proNotice: "لقد وصلت إلى حد باقة PRO الشهري (10/10 أرصدة). سيتم إعادة ضبط الرصيد تلقائياً في الدورة القادمة:",
        bullet1: isGuestUser ? "10 تصاميم ديكور افتراضية بالذكاء الاصطناعي شهرياً (بدلاً من 2 للزائر)" : "10 تصاميم ديكور افتراضية شهرياً (بدلاً من 3 في الباقة المجانية)",
        bullet2: "تأثيث وتصميم افتراضي بأنماط ديكور متنوعة بدقة فائقة",
        bullet3: "تجربة خالية تماماً من الإعلانات مع أولوية المعالجة بالذكاء الاصطناعي",
        maybeLater: "ربما لاحقاً",
        upgrade: "الترقية إلى PRO",
        gotIt: "حسناً",
        resetOn: "تاريخ التجديد:"
      }
    };
    const active = dict[language] || dict.en;
    return {
      ...active,
      desc: isGuestUser ? active.guestDesc : active.desc
    };
  }, [language, isGuestUser]);

  const [selectedStyle, setSelectedStyle] = useState('Traditional'); // Default to Traditional like the reference image
  const [customDescription, setCustomDescription] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  // New capability: Mode toggle between Space Photo (existing) vs Floor Plan Diagram (new)
  const [inputMode, setInputMode] = useState<'space' | 'floorplan'>('space');

  interface FloorPlanSpace {
    name: string;
    estimatedSize?: string;
    zoneType?: string;
    architecturalFeatures?: string;
  }

  interface FloorPlanFile {
    dataUrl: string;
    name: string;
    size: number;
    extension: string;
  }

  const [floorPlanFile, setFloorPlanFile] = useState<FloorPlanFile | null>(null);
  const [floorPlanAnalysis, setFloorPlanAnalysis] = useState<{
    isFloorPlan: boolean;
    spaces: FloorPlanSpace[];
    totalRooms: number;
    layoutType: string;
    architecturalSummary: string;
  } | null>(null);

  // Validation alert dialog states
  const [dialogState, setDialogState] = useState<{
    type: 'none' | 'unsupported_extension' | 'file_too_large' | 'not_a_floor_plan' | 'style_required';
    data?: any;
  }>({ type: 'none' });

  // Supported floor plan formats: .pdf, .cad, .skp, .obj, .fbx, .dwg, or image formats
  const SUPPORTED_FLOORPLAN_EXTENSIONS = useMemo(() => [
    'pdf', 'cad', 'skp', 'obj', 'fbx', 'dwg', 'png', 'jpg', 'jpeg', 'webp', 'svg', 'bmp', 'tiff', 'heic'
  ], []);

  const [historyDesigns, setHistoryDesigns] = useState<GeneratedDesign[]>([]);
  const [sessionDesigns, setSessionDesigns] = useState<GeneratedDesign[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isQuotaExhausted, setIsQuotaExhausted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(true); // Default to true so it shows on screen
  const [selectedImage, setSelectedImage] = useState<GeneratedDesign | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Floor plan file validator and parser
  const handleFloorPlanFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    // Validation 1: First validate its file extension. If not supported, do not use it
    if (!SUPPORTED_FLOORPLAN_EXTENSIONS.includes(ext)) {
      setDialogState({
        type: 'unsupported_extension',
        data: { ext: ext ? `.${ext}` : 'unknown', fileName: file.name }
      });
      return;
    }

    // Validation 2: Max. size of the uploaded file is 5MB
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setDialogState({
        type: 'file_too_large',
        data: { sizeMb: (file.size / (1024 * 1024)).toFixed(1), fileName: file.name }
      });
      return;
    }

    setFloorPlanAnalysis(null);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setFloorPlanFile({
        dataUrl,
        name: file.name,
        size: file.size,
        extension: ext
      });
    };
    reader.readAsDataURL(file);
  };

  const handleFloorPlanInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFloorPlanFile(file);
    }
    e.target.value = '';
  };

  // Persistence: Load from localStorage on mount
  useEffect(() => {
    const saved = safeLocalStorageGetItem('propertygenius_designs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistoryDesigns(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to parse saved designs", e);
      }
    }
    
    // Fallback Mock data matching the design history screenshot perfectly!
    const initialMocks: GeneratedDesign[] = [
      {
        id: 'mock-1',
        url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80',
        style: 'Traditional',
        description: 'Master Suite',
        liked: true,
        disliked: false,
        createdAt: 1779628800000 // May 24, 2026
      },
      {
        id: 'mock-2',
        url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80',
        style: 'Scandinavian',
        description: 'Home Office',
        liked: false,
        disliked: false,
        createdAt: 1779456000000 // May 22, 2026
      },
      {
        id: 'mock-3',
        url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
        style: 'Industrial',
        description: 'Main Kitchen',
        liked: true,
        disliked: false,
        createdAt: 1779283200000 // May 20, 2026
      }
    ];
    setHistoryDesigns(initialMocks);
  }, []);

  // Save to localStorage when history changes
  useEffect(() => {
    try {
      // Limit to 20 recent designs for history to stay within quota but be useful
      const toSave = historyDesigns.slice(0, 20);
      if (toSave.length > 0 || safeLocalStorageGetItem('propertygenius_designs')) {
        safeLocalStorageSetItem('propertygenius_designs', JSON.stringify(toSave));
      }
    } catch (e) {
      console.warn("Storage quota exceeded, limiting history further", e);
      if (historyDesigns.length > 10) {
        setHistoryDesigns(prev => prev.slice(0, 10));
      }
    }
  }, [historyDesigns]);

  const handleGenerate = async () => {
    // Mode 1: FLOOR PLAN CONCEPT GENERATION
    if (inputMode === 'floorplan') {
      // 1. Check if floor plan file is provided
      if (!floorPlanFile) {
        alert(language === 'he' 
          ? 'נא להעלות קובץ תוכנית קומה (.pdf, .cad, .skp, .obj, .fbx, .dwg או תמונה).' 
          : 'Please upload a floor plan file (.pdf, .cad, .skp, .obj, .fbx, .dwg, or image formats).');
        return;
      }

      // 2. Budget check for floor plan: FREE users 1 credit / mo, PRO users 5 credits / mo
      if (floorPlanUsageCount >= floorPlanMaxCredits) {
        logAnalyticsEvent('generate_floorplan_concept_limit_reached', {
          credits_used: floorPlanUsageCount,
          max_credits: floorPlanMaxCredits,
          user_tier: userTier
        });
        setShowUpgradeDialog(true);
        return;
      }

      setIsGenerating(true);
      setErrorMessage(null);
      setIsQuotaExhausted(false);

      try {
        // Step A: Floor Plan Content Validation via Gemini Vision
        let currentAnalysis = floorPlanAnalysis;
        if (!currentAnalysis) {
          const analyzeResp = await fetch('/api/analyze-floorplan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileData: floorPlanFile.dataUrl,
              fileName: floorPlanFile.name,
              fileExtension: floorPlanFile.extension,
              fileSize: floorPlanFile.size
            })
          });

          const analyzeData = await analyzeResp.json();

          // Validation Rule: If file content is not recognized as a floor plan, stop and notify user with alert dialog
          if (!analyzeResp.ok || !analyzeData.success || !analyzeData.isFloorPlan) {
            setIsGenerating(false);
            setDialogState({
              type: 'not_a_floor_plan',
              data: {
                fileName: floorPlanFile.name,
                detectedContent: analyzeData.detectedContent,
                message: analyzeData.message
              }
            });
            return;
          }

          currentAnalysis = {
            isFloorPlan: true,
            spaces: analyzeData.spaces || [],
            totalRooms: analyzeData.totalRooms || (analyzeData.spaces?.length || 4),
            layoutType: analyzeData.layoutType || 'Apartment Floor Plan',
            architecturalSummary: analyzeData.architecturalSummary || ''
          };
          setFloorPlanAnalysis(currentAnalysis);
        }

        // Step B: Style & Prompt Validation
        // "If the uploaded file was detected as a valid floor plan but the user didnt select a style , or did not provide a prompt explaining what he wants the space to look like, stop and pop a dialog asking the user to provide an interior design style to be used."
        if ((!selectedStyle || selectedStyle.trim() === '') && (!customDescription || customDescription.trim() === '')) {
          setIsGenerating(false);
          setDialogState({
            type: 'style_required',
            data: {
              spaces: currentAnalysis.spaces,
              totalRooms: currentAnalysis.totalRooms
            }
          });
          return;
        }

        // Step C: Generate AI Concept visual breakdown using Gemini API
        const genResp = await fetch('/api/generate-floorplan-concept', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            style: selectedStyle,
            description: customDescription,
            floorPlanImage: floorPlanFile.dataUrl,
            spaces: currentAnalysis.spaces,
            quality: 'standard',
            fileName: floorPlanFile.name
          })
        });

        const genData = await genResp.json();

        if (!genResp.ok || !genData.success || !genData.images || genData.images.length === 0) {
          setIsQuotaExhausted(true);
          setErrorMessage(language === 'he'
            ? 'אנחנו עורכים מספר שיפורים. אנא נסה שוב בקרוב!'
            : 'We’re making a few improvements. Please try again soon!');
          return;
        }

        const newDesigns: GeneratedDesign[] = genData.images.map((url: string) => ({
          id: Math.random().toString(36).substr(2, 9),
          url,
          style: selectedStyle || 'Mexican',
          description: customDescription || `${selectedStyle || 'Renovation'} breakdown for ${currentAnalysis?.spaces.length || 4} spaces based on floor plan`,
          type: 'floorplan',
          floorPlanDetails: {
            spaces: genData.spaces || currentAnalysis?.spaces || [],
            totalRooms: currentAnalysis?.totalRooms,
            layoutType: currentAnalysis?.layoutType,
            architecturalSummary: currentAnalysis?.architecturalSummary
          },
          liked: false,
          disliked: false,
          createdAt: Date.now()
        }));

        setSessionDesigns(prev => [...newDesigns, ...prev]);
        setHistoryDesigns(prev => [...newDesigns, ...prev]);
        setShowBanner(true);

        // Deduct 1 Floor Plan Credit
        const nextFPUsage = floorPlanUsageCount + 1;
        setFloorPlanUsageCount(nextFPUsage);
        safeLocalStorageSetItem(cycleInfo.floorPlanStorageKey, String(nextFPUsage));
        const cloudUserIdentifier = isGuestUser ? `device_${deviceId}` : (auth.currentUser?.uid || userKey);
        recordPersistentToolUsage(cycleInfo.floorPlanStorageKey, nextFPUsage, cloudUserIdentifier);

        logAnalyticsEvent('generate_floorplan_concept_success', {
          style: selectedStyle,
          spaces_count: currentAnalysis.spaces.length,
          used_credits: nextFPUsage,
          max_credits: floorPlanMaxCredits,
          remaining_credits: Math.max(0, floorPlanMaxCredits - nextFPUsage),
          user_tier: userTier
        });

      } catch (err: any) {
        setErrorMessage(language === 'he' ? 'אירעה שגיאה בתקשורת עם השרת. אנא נסה שוב.' : 'Communication error with server. Please try again.');
      } finally {
        setIsGenerating(false);
      }

      return;
    }

    // Mode 2: EXISTING SPACE PHOTO GENERATION
    logAnalyticsEvent('click_generate_ai_concept', {
      style: selectedStyle || 'none',
      has_custom_description: Boolean(customDescription && customDescription.trim()),
      has_reference_image: Boolean(referenceImage),
      credits_used: usageCount,
      max_credits: maxCredits,
      remaining_credits: Math.max(0, maxCredits - usageCount),
      user_tier: userTier
    });

    // Check credits limit: Free max 3/mo, PRO max 10/mo
    if (usageCount >= maxCredits) {
      logAnalyticsEvent('generate_ai_concept_limit_reached', {
        credits_used: usageCount,
        max_credits: maxCredits,
        user_tier: userTier
      });
      setShowUpgradeDialog(true);
      return;
    }

    if (!selectedStyle && !customDescription && !referenceImage) {
      alert(language === 'he' 
        ? 'נא לבחור סגנון, להזין תיאור או להעלות תמונת מקור.' 
        : 'Please select a style, enter a description, or upload a reference image.');
      return;
    }

    setErrorMessage(null);
    setIsQuotaExhausted(false);
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          style: selectedStyle, 
          description: customDescription,
          referenceImage: referenceImage,
          quality: 'standard' // Request 512px
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.images || data.images.length === 0) {
        setIsQuotaExhausted(true);
        setErrorMessage(
          language === 'he'
            ? 'אנחנו עורכים מספר שיפורים. אנא נסה שוב בקרוב!'
            : 'We’re making a few improvements. Please try again soon!'
        );
        return;
      }

      const newDesigns: GeneratedDesign[] = data.images.map((url: string) => ({
        id: Math.random().toString(36).substr(2, 9),
        url,
        style: selectedStyle,
        description: customDescription,
        type: 'space',
        liked: false,
        disliked: false,
        createdAt: Date.now()
      }));

      // Add new ones to session and history
      setSessionDesigns(prev => [...newDesigns, ...prev]);
      setHistoryDesigns(prev => [...newDesigns, ...prev]);
      setShowBanner(true);

      // Successfully generated: consume 1 credit, sync locally & cloud
      const nextUsage = usageCount + 1;
      setUsageCount(nextUsage);
      safeLocalStorageSetItem(cycleInfo.storageKey, String(nextUsage));
      const cloudUserIdentifier = isGuestUser ? `device_${deviceId}` : (auth.currentUser?.uid || userKey);
      recordPersistentToolUsage(cycleInfo.storageKey, nextUsage, cloudUserIdentifier);

      // Log analytics
      logAnalyticsEvent('generate_design_concept', {
        style: selectedStyle,
        used_credits: nextUsage,
        max_credits: maxCredits,
        remaining_credits: Math.max(0, maxCredits - nextUsage),
        user_tier: userTier,
        device_id: deviceId
      });
    } catch (err: any) {
      setErrorMessage(language === 'he' ? 'אירעה שגיאה בתקשורת עם השרת. אנא נסה שוב.' : 'Communication error with server. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRating = async (id: string, action: 'like' | 'dislike') => {
    const target = historyDesigns.find(d => d.id === id) || sessionDesigns.find(d => d.id === id);
    if (!target) return;

    let newLiked = false;
    let newDisliked = false;

    if (action === 'like') {
      newLiked = !target.liked;
      newDisliked = false;
    } else {
      newDisliked = !target.disliked;
      newLiked = false;
    }

    const mapper = (d: GeneratedDesign) => d.id === id ? { ...d, liked: newLiked, disliked: newDisliked } : d;
    setSessionDesigns(prev => prev.map(mapper));
    setHistoryDesigns(prev => prev.map(mapper));
    if (selectedImage && selectedImage.id === id) {
      setSelectedImage(prev => prev ? { ...prev, liked: newLiked, disliked: newDisliked } : null);
    }

    const currentUid = isGuestUser ? `device_${deviceId}` : (auth.currentUser?.uid || userProfile?.email || 'anonymous');
    const eventRating = newLiked ? 'thumb_up' : (newDisliked ? 'thumb_down' : 'neutral');

    // 1. Firebase Analytics Logging - Dedicated thumb up / down events to measure satisfaction
    if (newLiked) {
      logAnalyticsEvent('design_thumb_up', {
        design_id: id,
        style: target.style,
        user_tier: userTier,
        user_id: currentUid,
        device_id: deviceId
      });
      logAnalyticsEvent('design_rating', {
        design_id: id,
        rating: 'thumb_up',
        style: target.style,
        user_tier: userTier,
        user_id: currentUid,
        device_id: deviceId
      });
    } else if (newDisliked) {
      logAnalyticsEvent('design_thumb_down', {
        design_id: id,
        style: target.style,
        user_tier: userTier,
        user_id: currentUid,
        device_id: deviceId
      });
      logAnalyticsEvent('design_rating', {
        design_id: id,
        rating: 'thumb_down',
        style: target.style,
        user_tier: userTier,
        user_id: currentUid,
        device_id: deviceId
      });
    } else {
      logAnalyticsEvent('design_rating_cleared', {
        design_id: id,
        style: target.style,
        user_tier: userTier,
        user_id: currentUid,
        device_id: deviceId
      });
    }

    // 2. Save rating in Firestore
    if (db) {
      try {
        const sanitizedUid = currentUid.replace(/[^a-zA-Z0-9_-]/g, '_');
        const ratingDocId = `${id}_${sanitizedUid}`;
        await setDoc(doc(db, 'design_ratings', ratingDocId), {
          designId: id,
          userId: currentUid,
          userEmail: isGuestUser ? '' : (auth.currentUser?.email || userProfile?.email || ''),
          deviceId: deviceId,
          style: target.style,
          description: target.description || '',
          imageUrl: target.url,
          rating: eventRating,
          thumbUp: newLiked,
          thumbDown: newDisliked,
          userTier: userTier,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        }, { merge: true });

        if (auth.currentUser?.uid) {
          await setDoc(doc(db, 'users', auth.currentUser.uid), {
            designRatings: {
              [id]: eventRating
            },
            updatedAt: new Date().toISOString()
          }, { merge: true });
        }
      } catch (err) {
        console.warn("[Firestore] Failed to save design rating:", err);
      }
    }
  };

  const toggleLike = (id: string) => handleRating(id, 'like');
  const toggleDislike = (id: string) => handleRating(id, 'dislike');

  const deleteDesign = (id: string | null) => {
    if (!id) return;
    setSessionDesigns(prev => prev.filter(d => d.id !== id));
    setHistoryDesigns(prev => prev.filter(d => d.id !== id));
    setShowDeleteConfirm(null);
    if (selectedImage?.id === id) {
      setSelectedImage(null);
    }
  };

  const handleShare = async (url: string) => {
    try {
      const isDataUri = url.startsWith('data:');
      
      // Try to share as a file if it's a data URI
      if (isDataUri && navigator.share && navigator.canShare && typeof window.File !== 'undefined') {
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const file = new window.File([blob], 'property-design.png', { type: blob.type });
          
          const shareData = {
            title: 'My Property Design',
            text: 'Check out this design I generated with PropertyGenius!',
            files: [file]
          };

          if (navigator.canShare(shareData)) {
            await navigator.share(shareData);
            return;
          }
        } catch (fileShareErr: any) {
          const msg = String(fileShareErr?.message || fileShareErr || '').toLowerCase();
          const name = fileShareErr?.name || '';
          if (name === 'AbortError' || name === 'NotAllowedError' || msg.includes('abort') || msg.includes('cancel')) {
            return;
          }
          console.warn("File sharing failed, falling back to basic sharing", fileShareErr);
        }
      }

      // Standard link sharing fallback
      if (navigator.share) {
        await navigator.share({
          title: 'My Property Design',
          text: 'Check out this design I generated with PropertyGenius!',
          url: isDataUri ? undefined : url 
        });
      } else if (!isDataUri) {
        await navigator.clipboard.writeText(url);
        alert('Link copied to clipboard');
      } else {
        alert('Direct sharing is not supported for these designs in this browser. Please use the Save button.');
      }
    } catch (err: any) {
      const msg = String(err?.message || err || '').toLowerCase();
      const name = err?.name || '';
      if (name === 'AbortError' || name === 'NotAllowedError' || msg.includes('abort') || msg.includes('cancel')) {
        return;
      }
      console.error("Error sharing", err);
      alert('Could not share this design. Try downloading it instead.');
    }
  };

  const handleDownload = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `property-design-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawUrl = reader.result as string;
        const compressedUrl = await compressImage(rawUrl);
        setReferenceImage(compressedUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawUrl = reader.result as string;
        const compressedUrl = await compressImage(rawUrl);
        setReferenceImage(compressedUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {/* MOBILE & TABLET LAYOUT (<lg) — Unaltered, highly polished */}
      <div className={`lg:hidden h-full overflow-y-auto pb-40 no-scrollbar relative ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#dce5da]'}`}>
      <header className={`fixed top-0 left-0 right-0 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b ${isLight ? 'bg-white/90 border-[#d1dbd2]' : 'bg-[#0e150f]/80 border-[#3d4a3e]/20'}`}>
        <button 
          onClick={() => onNavigate('dashboard', 'push_back')}
          className={`absolute left-6 p-2 rounded-full transition-colors active:scale-95 ${isLight ? 'text-[#129c47] hover:bg-gray-100' : 'text-[#2ECC71] hover:bg-[#1a211b]'}`}
        >
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="flex items-center gap-2">
          <Palette size={20} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
          <h1 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
            {language === 'he' ? 'טיפים לעיצוב' : 'Design tips'}
          </h1>
        </div>
        <button 
          onClick={() => setIsHistoryOpen(true)}
          className={`absolute right-6 p-2 rounded-full transition-all active:scale-95 ${isLight ? 'text-[#5f6e60] hover:bg-gray-100 hover:text-[#129c47]' : 'text-[#869486] hover:bg-[#1a211b] hover:text-[#2ecc71]'}`}
        >
          <History size={22} />
        </button>
      </header>

      <main className="mt-20 px-6 max-w-lg mx-auto space-y-8">
        <p className={`text-lg font-medium leading-tight ${isLight ? 'text-[#3d4a3e]' : 'text-[#dce5da]'}`}>
          {language === 'he' ? 'צור קונספטים ויזואליים והדמיות וירטואליות מבוססי AI לנכסים שלך באופן מיידי.' : 'Create AI-powered visual concepts and virtual staging for your properties.'}
        </p>

        {/* Capability Mode Switcher: Space Photo (Existing) vs Floor Plan Diagram (New) */}
        <div className={`p-1.5 rounded-2xl border flex items-center gap-1.5 transition-all ${
          isLight ? 'bg-slate-100/90 border-slate-200 shadow-xs' : 'bg-[#151c16] border-[#2e3b2f]'
        }`}>
          <button
            type="button"
            onClick={() => setInputMode('space')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              inputMode === 'space'
                ? (isLight ? 'bg-white text-emerald-700 shadow-sm border border-emerald-600/20' : 'bg-[#2ecc71] text-[#0a150c] shadow-md')
                : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
            }`}
          >
            <Camera size={15} />
            <span>{language === 'he' ? 'תמונת חלל קיים' : 'Existing Space Staging'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('floorplan')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              inputMode === 'floorplan'
                ? (isLight ? 'bg-white text-emerald-700 shadow-sm border border-emerald-600/20' : 'bg-[#2ecc71] text-[#0a150c] shadow-md')
                : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
            }`}
          >
            <LayoutDashboard size={15} />
            <span>{language === 'he' ? 'הדמיית תוכנית קומה' : 'Floor Plan Concept'}</span>
            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
              inputMode === 'floorplan' ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-950' : 'bg-slate-200 dark:bg-white/10'
            }`}>
              {language === 'he' ? 'חדש' : 'NEW'}
            </span>
          </button>
        </div>

        {/* Dynamic Credits Card & Progress Counter based on active mode */}
        <div className={`p-4 rounded-2xl border transition-all ${
          (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits)
            ? (isLight ? 'bg-amber-50/80 border-amber-300' : 'bg-amber-950/20 border-amber-800/40')
            : (isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/30')
        }`}>
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits)
                  ? 'bg-amber-500/10 text-amber-500' 
                  : (isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]')
              }`}>
                <Zap size={16} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {inputMode === 'floorplan'
                      ? (language === 'he' ? 'קרדיטים חודשיים לתוכניות קומה' : 'Monthly Floor Plan Credits')
                      : (language === 'he' ? 'קרדיטים חודשיים לעיצוב חלל' : 'Monthly Space Design Credits')}
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                    isPro 
                      ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' 
                      : (isLight ? 'bg-gray-100 text-gray-700 border border-gray-300' : 'bg-[#111812] text-[#869486] border border-[#2e3b2f]')
                  }`}>
                    {isPro ? 'PRO' : (isGuestUser ? (language === 'he' ? 'אורח' : 'GUEST') : 'FREE')}
                  </span>
                </div>
                <p className={`text-[11px] ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                  {inputMode === 'floorplan'
                    ? (language === 'he' 
                        ? `נוצלו ${floorPlanUsageCount} מתוך ${floorPlanMaxCredits} החודש (FREE: 1 / PRO: 5)` 
                        : `${floorPlanUsageCount} of ${floorPlanMaxCredits} credits used this month (FREE: 1 / PRO: 5)`)
                    : (language === 'he' 
                        ? `נוצלו ${usageCount} מתוך ${maxCredits} החודש${isGuestUser ? ' (אורח)' : ''}` 
                        : `${usageCount} of ${maxCredits} credits used this month${isGuestUser ? ' (Guest)' : ''}`)}
                  {' • '}
                  <span className="font-semibold">
                    {language === 'he' ? 'מתאפס ב־' : 'Resets '}
                    {formatResetDate(cycleInfo.nextResetDate)}
                  </span>
                </p>
              </div>
            </div>

            {!isPro && (
              <button
                onClick={() => setShowUpgradeDialog(true)}
                className={`text-[11px] font-extrabold px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits)
                    ? 'bg-amber-500 text-black shadow-md hover:bg-amber-400 active:scale-95' 
                    : (isLight ? 'text-[#129c47] bg-[#129c47]/10 hover:bg-[#129c47]/20' : 'text-[#2ece72] bg-[#2ece72]/10 hover:bg-[#2ece72]/20')
                }`}
              >
                {inputMode === 'floorplan'
                  ? (language === 'he' ? 'שדרג ל־5' : 'Get 5/mo')
                  : (language === 'he' ? 'שדרג ל־10' : 'Get 10/mo')}
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200/70 dark:bg-[#111812] h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits)
                  ? 'bg-amber-500' 
                  : (isLight ? 'bg-[#129c47]' : 'bg-[#2ece72]')
              }`}
              style={{ 
                width: `${Math.min(100, ((inputMode === 'floorplan' ? floorPlanUsageCount / floorPlanMaxCredits : usageCount / maxCredits)) * 100)}%` 
              }}
            />
          </div>
        </div>

        {/* INPUT UPLOAD SECTION — Switches dynamically based on mode */}
        {inputMode === 'floorplan' ? (
          <section>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <PencilRuler size={18} className={isLight ? 'text-[#129c47]' : 'text-[#54e98a]'} />
                <h3 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}`}>
                  {language === 'he' ? 'תוכנית קומה' : 'Floor Plan Diagram'}
                </h3>
              </div>
              <span className={`text-[10px] font-black tracking-widest uppercase ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                {language === 'he' ? 'פילוח חללים ב-AI' : 'Space Breakdown'}
              </span>
            </div>

            {floorPlanFile ? (
              <div className={`p-4 rounded-3xl border-2 transition-all space-y-3 ${
                isLight ? 'bg-white border-[#129c47]/40 shadow-md' : 'bg-[#151c16] border-[#2ece72]/40 shadow-lg'
              }`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      isLight ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                    }`}>
                      {['pdf', 'cad', 'dwg', 'skp', 'obj', 'fbx'].includes(floorPlanFile.extension) ? (
                        <FileText size={24} />
                      ) : (
                        <LayoutDashboard size={24} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-black truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {floorPlanFile.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono uppercase">
                          .{floorPlanFile.extension}
                        </span>
                        <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          {(floorPlanFile.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFloorPlanFile(null);
                      setFloorPlanAnalysis(null);
                    }}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all cursor-pointer"
                    title="Remove file"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* If it's an image format, render compact preview */}
                {!['pdf', 'cad', 'dwg', 'skp', 'obj', 'fbx'].includes(floorPlanFile.extension) && (
                  <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-black/5">
                    <img src={floorPlanFile.dataUrl} alt="Floor plan preview" className="w-full h-full object-contain" />
                  </div>
                )}

                {/* Display analyzed spaces badges if verified */}
                {floorPlanAnalysis && (
                  <div className={`p-3 rounded-2xl border text-xs space-y-2 ${
                    isLight ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                  }`}>
                    <div className="flex items-center gap-2 font-black text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      <span>{language === 'he' ? `${floorPlanAnalysis.totalRooms} חללים זוהו בהצלחה:` : `${floorPlanAnalysis.totalRooms} Spaces Analyzed:`}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {floorPlanAnalysis.spaces.map((sp, sIdx) => (
                        <span key={`sp-tag-${sIdx}`} className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                          isLight ? 'bg-white border-emerald-200 text-emerald-900' : 'bg-black/30 border-emerald-700/40 text-white'
                        }`}>
                          {sp.name} {sp.estimatedSize ? `(${sp.estimatedSize.split(' ')[0]})` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center aspect-[21/9] w-full border-2 border-dashed rounded-3xl cursor-pointer transition-all group ${
                isLight ? 'border-[#d1dbd2] bg-white hover:border-[#129c47]/50 hover:bg-gray-50' : 'border-[#3d4a3e] bg-[#1a211b]/50 hover:border-[#58e5c2]/50 hover:bg-[#1a211b]'
              }`}>
                <div className={`p-4 rounded-full mb-2 group-hover:scale-110 transition-transform ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#58e5c2]/10 text-[#58e5c2]'}`}>
                  <LayoutDashboard size={28} />
                </div>
                <p className={`text-sm font-bold mb-1 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he' ? 'העלה תוכנית קומה' : 'Upload floor plan'}
                </p>
                <p className={`text-[10px] font-black uppercase tracking-wider text-center px-4 ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                  .PDF, .CAD, .SKP, .OBJ, .FBX, .DWG, {language === 'he' ? 'או תמונה (עד 5MB)' : 'or images (max 5MB)'}
                </p>
                <input 
                  type="file" 
                  accept=".pdf,.cad,.skp,.obj,.fbx,.dwg,.png,.jpg,.jpeg,.webp,.svg,.bmp,.tiff,.heic,application/pdf,image/*" 
                  className="hidden" 
                  onChange={handleFloorPlanInputChange} 
                />
              </label>
            )}
          </section>
        ) : (
          /* Reference Image Upload for Existing Room */
          <section>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#58e5c2]'}`}>
                {language === 'he' ? 'תמונת מקור' : 'Reference Photo'}
              </h3>
              <span className={`text-[10px] font-black tracking-widest uppercase ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                {language === 'he' ? 'הדמיה וירטואלית' : 'Virtual Staging'}
              </span>
            </div>
            
            {referenceImage ? (
              <div className={`relative group aspect-video rounded-3xl overflow-hidden border-2 ${isLight ? 'border-[#129c47]/50' : 'border-[#58e5c2]/50'}`}>
                <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => setReferenceImage(null)}
                    className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 active:scale-90 transition-all cursor-pointer"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center aspect-video w-full border-2 border-dashed rounded-3xl cursor-pointer transition-all group ${isLight ? 'border-[#d1dbd2] bg-white hover:border-[#129c47]/50 hover:bg-gray-50' : 'border-[#3d4a3e] bg-[#1a211b]/50 hover:border-[#58e5c2]/50 hover:bg-[#1a211b]'}`}>
                <div className={`p-4 rounded-full mb-3 group-hover:scale-110 transition-transform ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#58e5c2]/10 text-[#58e5c2]'}`}>
                  <Camera size={32} />
                </div>
                <p className={`text-sm font-bold mb-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he' ? 'העלאת תמונה' : 'Upload space photo'}
                </p>
                <p className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                  {language === 'he' ? 'AI יעצב מחדש את החדר' : 'AI will redesign this room'}
                </p>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </section>
        )}

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#ffb961]'}`}>
              {language === 'he' ? 'בחירת סגנון' : 'Style Selection'}
            </h3>
            <span className={`text-[10px] font-black tracking-widest uppercase ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
              {language === 'he' ? 'בחר אחד' : 'Select One'}
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {styles.map((style, sIdx) => (
              <button 
                key={`style-mob-${style}-${sIdx}`}
                onClick={() => setSelectedStyle(prev => prev === style ? '' : style)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold border transition-all active:scale-95 cursor-pointer ${
                  selectedStyle === style 
                    ? (isLight ? 'bg-[#129c47] border-[#129c47] text-white flex items-center gap-2 shadow-md' : 'bg-[#2ecc71]/10 border-[#2ecc71] text-[#2ecc71] flex items-center gap-2')
                    : (isLight ? 'bg-white border-[#d1dbd2] text-[#3d4a3e] hover:border-[#129c47]' : 'bg-[#1a211b] border-[#3d4a3e] text-[#869486] hover:border-[#869486]/50')
                }`}
              >
                {selectedStyle === style && <Check size={16} strokeWidth={3} />}
                {getStyleTranslation(style)}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-col mb-4">
            <h3 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#32c8a7]'}`}>
              {language === 'he' ? 'תיאור מותאם אישית' : 'Custom Description'}
            </h3>
            <span className={`text-[10px] font-black tracking-widest uppercase ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
              {language === 'he' ? 'אופציונלי' : 'Optional'}
            </span>
          </div>
          <div className="relative">
            <textarea 
              value={customDescription}
              onChange={(e) => {
                setCustomDescription(e.target.value);
                if (e.target.value.trim().length > 0) {
                  setSelectedStyle('');
                }
              }}
              className={`w-full h-32 rounded-xl p-6 text-sm leading-relaxed focus:outline-none transition-colors resize-none border ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486] focus:border-[#129c47]' : 'bg-[#1a211b] border-[#3d4a3e] text-white placeholder:text-[#869486] focus:border-[#2ecc71]/50'}`}
              placeholder={
                language === 'he' 
                  ? "תאר את מצב הנכס הנוכחי או יעדים ספציפיים (לדוגמה: ׳חידוש מטבח שנות ה-20 עם יותר אור׳)..." 
                  : language === 'ar'
                  ? "صف حالة العقار الحالية أو أهدافك المحددة (مثال: 'تحديث مطبخ على الطراز الكلاسيكي مع إضاءة أكثر')..."
                  : "Describe your property's current state or specific goals (e.g., 'Modernize a 1920s kitchen with more light')..."
              }
            />
            <span className={`absolute bottom-4 right-4 text-[10px] font-black ${isLight ? 'text-[#869486]' : 'text-[#4a5a4b]'}`}>
              {customDescription.length}/250
            </span>
          </div>
        </section>

        {/* Active AdMob Bidding Native Ad */}
        {isAdVisible && (
          <div className="w-full">
            <AdNative onNavigate={onNavigate} variant="task" />
          </div>
        )}

        {/* Credit Limit Alert Banner (if reached) */}
        {usageCount >= maxCredits && (
          <div 
            onClick={() => setShowUpgradeDialog(true)}
            className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 cursor-pointer hover:bg-amber-500/15 transition-colors"
          >
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold">
              <AlertCircle size={16} className="shrink-0" />
              <span>
                {language === 'he' 
                  ? `הגעת למכסה של ${maxCredits} קרדיטים החודש. לחץ לשדרוג ל-10 קרדיטים!` 
                  : language === 'ar'
                  ? `لقد وصلت إلى حد ${maxCredits} رصيد لهذا الشهر. اضغط للترقية إلى 10 أرصدة!`
                  : `Monthly limit reached (${maxCredits}/${maxCredits}). Tap to unlock 10 credits!`}
              </span>
            </div>
            <ChevronRight size={16} className="text-amber-500 shrink-0 rtl:rotate-180" />
          </div>
        )}

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 shadow-md ${
              isLight 
                ? 'bg-[#f4fbf7] border-[#129c47]/25 text-slate-800' 
                : 'bg-[#152319] border-[#2ece72]/30 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`} />
              <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {errorMessage}
              </p>
            </div>
            <button 
              onClick={() => { setErrorMessage(null); setIsQuotaExhausted(false); }}
              className={`p-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'
              }`}
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}

        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`w-full ${
            isGenerating 
              ? (isLight ? 'bg-gray-200 border border-gray-300 text-gray-500' : 'bg-[#1a211b] border border-[#3d4a3e] text-[#869486]') 
              : (isLight ? 'bg-[#129c47] hover:bg-[#0f853c] text-white shadow-lg shadow-[#129c47]/20' : 'bg-[#54e98a] hover:bg-[#47d17a] text-[#005027] shadow-xl shadow-[#54e98a]/20')
          } font-extrabold py-6 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all disabled:cursor-not-allowed cursor-pointer`}
        >
          {isGenerating ? (
            <>
              <Loader2 size={24} className={`animate-spin ${isLight ? 'text-gray-500' : 'text-[#2ecc71]'}`} />
              <span className="text-lg">
                {language === 'he' ? 'מעצב את החלל באמצעות AI...' : language === 'ar' ? 'جارٍ تصميم الحيز بالذكاء الاصطناعي...' : 'Generating Your Design...'}
              </span>
            </>
          ) : (
            <>
              <Zap size={24} />
              <span className="text-lg">
                {language === 'he' ? 'יצירת קונספט באמצעות AI' : language === 'ar' ? 'إنشاء تصميم بالذكاء الاصطناعي' : 'Generate Design'}
              </span>
            </>
          )}
        </button>

        {/* Pro Tip Banner */}
        {showBanner && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border p-5 rounded-2xl flex items-start gap-4 relative overflow-hidden group ${
              isLight 
                ? 'bg-emerald-50/80 border-[#129c47]/30 text-[#0f1811]' 
                : 'bg-gradient-to-r from-[#2ecc71]/20 to-[#32c8a7]/10 border-[#2ecc71]/30 text-[#dce5da]'
            }`}
          >
            <div className="absolute top-0 right-0 p-1 opacity-10">
              <Sparkles size={60} />
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
              isLight ? 'bg-[#129c47] text-white shadow-[#129c47]/20' : 'bg-[#2ecc71] text-[#0e150f] shadow-[#2ecc71]/20'
            }`}>
              <Sparkles size={24} />
            </div>
            <div className="space-y-1">
              <h4 className={`text-sm font-black uppercase tracking-wider ${isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}`}>
                {language === 'he' ? 'טיפ עיצוב מקצועי' : language === 'ar' ? 'نصيحة تصميم احترافية' : 'Pro Design Tip'}
              </h4>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-[#3d4a3e]' : 'text-[#dce5da]'}`}>
                {language === 'he' 
                  ? 'עקביות היא המפתח. השתמש בגימורי מתכת דומים (כגון שחור מט או זהב מוברש) בין חדרים שונים למראה מקצועי ואחיד.' 
                  : language === 'ar'
                  ? 'التناسق هو سر الجمال. استخدم تشطيبات معدنية متقاربة (مثل الأسود المات أو الذهبي المطفأ) في الغرف لإضفاء طابع احترافي متناسق.'
                  : 'Consistency is key. Try to use similar metallic finishes (like matte black or brushed gold) across multiple rooms for a cohesive professional feel.'}
              </p>
            </div>
            <button 
              onClick={() => setShowBanner(false)}
              className={`absolute top-2 right-2 p-1 cursor-pointer ${isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'}`}
            >
              <X size={14} />
            </button>
          </motion.div>
        )}

        {/* Results Slideshow/Scroller (Session only) */}
        {sessionDesigns.length > 0 && (
          <section className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className={`text-xl font-bold ${isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}`}>
                {language === 'he' ? 'תוצאות אחרונות' : 'Recent Results'}
              </h3>
              <span className={`text-[10px] font-black uppercase ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>{sessionDesigns.length} {language === 'he' ? 'חדשים' : 'NEW'}</span>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory -mx-6 px-6">
              {sessionDesigns.map((design, idx) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={`sess-design-${design.id}-${idx}`} 
                  className={`relative min-w-[280px] h-[340px] rounded-3xl overflow-hidden snap-center border group shadow-2xl ${
                    isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/30'
                  }`}
                >
                  <img 
                    src={design.url} 
                    alt={design.style} 
                    onClick={() => setSelectedImage(design)}
                    className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{getStyleTranslation(design.style)}</span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleLike(design.id)}
                        className={`p-2 rounded-full transition-all active:scale-90 ${design.liked ? 'bg-[#2ecc71] text-white' : 'bg-black/40 text-white/70 hover:text-white'}`}
                      >
                        <ThumbsUp size={18} fill={design.liked ? 'currentColor' : 'none'} />
                      </button>
                      <button 
                        onClick={() => toggleDislike(design.id)}
                        className={`p-2 rounded-full transition-all active:scale-90 ${design.disliked ? 'bg-red-500 text-white' : 'bg-black/40 text-white/70 hover:text-white'}`}
                      >
                        <ThumbsDown size={18} fill={design.disliked ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                       <button 
                        onClick={() => handleShare(design.url)}
                        className="p-2 bg-black/40 text-white/70 hover:text-[#2ecc71] rounded-full transition-all active:scale-90"
                      >
                        <Share2 size={18} />
                      </button>
                       <button 
                        onClick={() => handleDownload(design.url)}
                        className="p-2 bg-black/40 text-white/70 hover:text-white rounded-full transition-all active:scale-90"
                      >
                        <Download size={18} />
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm(design.id)}
                        className="p-2 bg-black/40 text-white/70 hover:text-red-400 rounded-full transition-all active:scale-90"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

      </main>

      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div key="designtipsscreen-motion-div-l638" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col pt-12"
          >
            <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
              <div className="flex flex-col text-left">
                <span className="text-xs font-black text-[#54e98a] uppercase tracking-widest">{selectedImage.style} STYLE</span>
                <span className="text-[10px] text-white/40">{new Date(selectedImage.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleShare(selectedImage.url)}
                  className="p-3 bg-white/10 hover:bg-white/20 hover:text-[#54e98a] rounded-full text-white transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                  title="Share"
                >
                  <Share2 size={20} />
                </button>
                <button 
                  onClick={() => handleDownload(selectedImage.url)}
                  className="p-3 bg-white/10 hover:bg-white/20 hover:text-white rounded-full text-white transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                  title="Save Image"
                >
                  <Download size={20} />
                </button>
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all active:scale-90 flex items-center justify-center cursor-pointer"
                  title="Close"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-4">
              <motion.img 
                layoutId={`img-${selectedImage.id}`}
                src={selectedImage.url} 
                className="w-full h-auto max-h-[70vh] object-contain rounded-2xl shadow-2xl"
                alt="Fullscreen Design"
              />
            </div>
            <div className="p-10 space-y-8 bg-gradient-to-t from-black to-transparent">
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white tracking-tight">Design Context</h4>
                <p className="text-[#869486] text-sm leading-relaxed italic">
                  "{selectedImage.description || `AI conceptualization of a ${selectedImage.style} space.`}"
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handleShare(selectedImage.url)}
                  className="flex items-center justify-center gap-3 bg-[#1a211b] text-[#2ecc71] py-4 rounded-xl border border-[#2ecc71]/20 font-bold active:scale-95 transition-all"
                >
                  <Share2 size={20} />
                  Share
                </button>
                <button 
                  onClick={() => handleDownload(selectedImage.url)}
                  className="flex items-center justify-center gap-3 bg-[#2ecc71] text-[#005027] py-4 rounded-xl font-bold active:scale-95 transition-all"
                >
                  <Download size={20} />
                  Save Image
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <div key="designtipsscreen-div-l711" className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative w-full max-w-sm p-8 rounded-3xl shadow-2xl border ${
                isLight ? 'bg-white border-gray-200 text-[#0f1811]' : 'bg-[#121a14] border-[#ba1a1a]/20 text-white'
              }`}
            >
              <div className="w-16 h-16 bg-[#ba1a1a]/10 rounded-full flex items-center justify-center text-[#ba1a1a] mb-6 mx-auto">
                <Trash2 size={32} />
              </div>
              <h3 className={`text-2xl font-extrabold text-center tracking-tight mb-3 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>Delete Design?</h3>
              <p className={`text-center mb-8 leading-relaxed text-sm ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                This will permanently remove the generated design concept from your history. This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className={`flex-1 py-4 font-bold rounded-xl active:scale-95 transition-all cursor-pointer ${
                    isLight ? 'bg-gray-100 hover:bg-gray-200 text-[#0f1811]' : 'bg-[#1a211b] text-white'
                  }`}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => deleteDesign(showDeleteConfirm)}
                  className="flex-1 py-4 bg-[#ba1a1a] text-white font-bold rounded-xl active:scale-95 transition-all shadow-lg shadow-[#ba1a1a]/20 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Drawer */}
      <AnimatePresence>
        {isHistoryOpen && (
          <div key="designtipsscreen-div-l758" className="fixed inset-0 z-[120] flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`relative w-full max-w-[340px] h-full shadow-2xl border-l flex flex-col pt-12 ${
                isLight ? 'bg-[#f6f8f5] border-[#d1dbd2]' : 'bg-[#0e150f] border-[#3d4a3e]/30'
              }`}
            >
              <div className={`p-6 flex items-center justify-between border-b ${
                isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#3d4a3e]/30'
              }`}>
                <div className="flex items-center gap-2">
                  <Clock size={20} className={isLight ? 'text-[#129c47]' : 'text-[#ffb961]'} />
                  <h3 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>Design History</h3>
                </div>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className={`p-2 rounded-full transition-colors cursor-pointer ${
                    isLight ? 'text-[#5f6e60] hover:bg-gray-200 hover:text-[#0f1811]' : 'text-[#869486] hover:bg-[#1a211b] hover:text-white'
                  }`}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                {historyDesigns.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                      isLight ? 'bg-white border border-[#d1dbd2] text-[#5f6e60]' : 'bg-[#1a211b] text-[#4a5a4b]'
                    }`}>
                      <History size={32} />
                    </div>
                    <p className={`text-sm ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>No designs generated yet. Start creating to build your history!</p>
                  </div>
                ) : (
                  historyDesigns.map((design, idx) => (
                    <div 
                      key={`hist-design-mob-${design.id}-${idx}`}
                      className={`border rounded-2xl overflow-hidden group transition-all duration-300 ${
                        isLight ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/50 shadow-sm' : 'bg-[#1a211b] border-[#3d4a3e]/30 hover:border-[#2ecc71]/30'
                      }`}
                    >
                      <img 
                        src={design.url} 
                        className="w-full h-40 object-cover cursor-pointer"
                        onClick={() => {
                          setSelectedImage(design);
                          setIsHistoryOpen(false);
                        }}
                      />
                      <div className={`p-3 ${isLight ? 'bg-[#f9fbf9]' : 'bg-[#111812]'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-[10px] font-black uppercase tracking-widest ${isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}`}>{design.style}</span>
                          <span className={`text-[10px] ${isLight ? 'text-[#5f6e60]' : 'text-[#4a5a4b]'}`}>{new Date(design.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className={`flex items-center justify-between gap-2 border-t pt-2 ${isLight ? 'border-[#d1dbd2]/60' : 'border-[#3d4a3e]/20'}`}>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => toggleLike(design.id)}
                              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                design.liked 
                                  ? (isLight ? 'text-[#129c47]' : 'text-[#2ecc71]') 
                                  : (isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white')
                              }`}
                            >
                              <ThumbsUp size={16} fill={design.liked ? 'currentColor' : 'none'} />
                            </button>
                            <button 
                              onClick={() => toggleDislike(design.id)}
                              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                design.disliked ? 'text-red-500' : (isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white')
                              }`}
                            >
                              <ThumbsDown size={16} fill={design.disliked ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => handleShare(design.url)}
                              className={`p-1.5 transition-all cursor-pointer ${isLight ? 'text-[#5f6e60] hover:text-[#129c47]' : 'text-[#869486] hover:text-[#54e98a]'}`}
                            >
                              <Share2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDownload(design.url)}
                              className={`p-1.5 transition-all cursor-pointer ${isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'}`}
                            >
                              <Download size={16} />
                            </button>
                            <button 
                              onClick={() => setShowDeleteConfirm(design.id)}
                              className={`p-1.5 transition-all cursor-pointer ${isLight ? 'text-[#5f6e60] hover:text-red-600' : 'text-[#869486] hover:text-red-400'}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>

      {/* DESKTOP LAYOUT (lg:flex) — Symmetrically matched with Reference Image */}
      <div className={`hidden lg:flex h-full w-full font-sans overflow-hidden ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0d120e] text-[#dce5da]'}`}>
        {/* Left Side: Main Form Workspace */}
        <div className="flex-1 h-full overflow-y-auto no-scrollbar p-12 flex flex-col">
          {/* Header Line */}
          <header className={`flex items-center justify-between border-b pb-6 mb-8 select-none shrink-0 font-sans ${isLight ? 'border-[#d1dbd2]' : 'border-[#1e2720]/50'}`}>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => onNavigate('dashboard', 'push_back')}
                className={`p-2 rounded-full transition-all active:scale-90 cursor-pointer ${
                  isLight ? 'text-[#129c47] hover:bg-gray-200' : 'text-[#2ece72] hover:bg-[#1a2d1d] hover:text-[#3ce583]'
                }`}
                title="Back to Dashboard"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47] border-[#129c47]/20' : 'bg-[#1a2d1d] text-[#2ece72] border-[#2ece72]/20'
                }`}>
                  <Palette size={16} />
                </div>
                <h1 className={`text-base font-black uppercase tracking-wider ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>Design Tips</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Monthly credits pill */}
              <button
                onClick={() => {
                  const currUsage = inputMode === 'floorplan' ? floorPlanUsageCount : usageCount;
                  const currMax = inputMode === 'floorplan' ? floorPlanMaxCredits : maxCredits;
                  if (currUsage >= currMax || !isPro) {
                    setShowUpgradeDialog(true);
                  }
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-all select-none cursor-pointer ${
                  (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits)
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
                    : (isLight 
                        ? 'border-[#d1dbd2] bg-white text-[#0f1811] hover:border-[#129c47]' 
                        : 'border-[#1e2720] bg-[#111813] text-[#dce5da] hover:border-[#2ece72]/40')
                }`}
                title={`${inputMode === 'floorplan' ? floorPlanUsageCount : usageCount}/${inputMode === 'floorplan' ? floorPlanMaxCredits : maxCredits} ${language === 'he' ? 'קרדיטים נוצלו. איפוס ב־' : language === 'ar' ? 'أرصدة مستخدمة. التجديد في ' : 'credits used. Resets '} ${formatResetDate(cycleInfo.nextResetDate)}`}
              >
                <Zap size={14} className={(inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits) ? 'text-amber-500' : (isLight ? 'text-[#129c47]' : 'text-[#2ece72]')} />
                <div className="flex items-center gap-1.5 text-xs font-bold font-sans">
                  <span>
                    {(inputMode === 'floorplan' ? floorPlanMaxCredits - floorPlanUsageCount : maxCredits - usageCount) > 0 
                      ? `${(inputMode === 'floorplan' ? floorPlanMaxCredits - floorPlanUsageCount : maxCredits - usageCount)} ${language === 'he' ? 'נותרו' : language === 'ar' ? 'متبقي' : 'left'}` 
                      : (language === 'he' ? 'מכסה נוצלה' : language === 'ar' ? 'تم استنفاد الرصيد' : 'Limit reached')}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-black uppercase ${
                    isPro ? 'bg-amber-500/20 text-amber-500' : (isLight ? 'bg-gray-100 text-gray-600' : 'bg-white/10 text-white/60')
                  }`}>
                    {isPro ? 'PRO' : (isGuestUser ? (language === 'he' ? 'אורח' : language === 'ar' ? 'زائر' : 'GUEST') : 'FREE')}
                  </span>
                </div>
                {!isPro && (
                  <span className="text-[10px] font-extrabold text-amber-500 underline ml-1">
                    {language === 'he' ? 'שדרג' : language === 'ar' ? 'ترقية' : 'Upgrade'}
                  </span>
                )}
              </button>

              <button 
                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                className={`p-2 rounded-full transition-all active:scale-90 cursor-pointer ${
                  isLight 
                    ? (isHistoryOpen ? 'text-[#129c47] bg-gray-200' : 'text-[#5f6e60] hover:bg-gray-200 hover:text-[#129c47]')
                    : (isHistoryOpen ? 'text-[#2ece72] bg-[#1a2d1d]' : 'text-[#869486] hover:bg-[#1a2d1d] hover:text-[#2ece72]')
                }`}
                title="Toggle Design History"
              >
                <History size={20} />
              </button>
            </div>
          </header>

          {/* Form Content Wrapper */}
          <div className="max-w-[720px] w-full mx-auto space-y-8 flex-1 pb-16 font-sans">
            {/* Title / Hero */}
            <div className={`space-y-1.5 select-none ${isRTL ? 'text-right' : 'text-left'}`}>
              <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {language === 'he' ? 'טיפים לעיצוב' : language === 'ar' ? 'نصائح وأفكار التصميم' : 'Design Tips'}
              </h2>
              <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                {language === 'he' 
                  ? 'צור קונספטים ויזואליים והדמיות וירטואליות מבוססי AI לנכסים שלך באופן מיידי.' 
                  : language === 'ar'
                  ? 'أنشئ تصاميم بصرية وهندسة ديكور افتراضية مدعومة بالذكاء الاصطناعي لعقاراتك فوراً.'
                  : 'Create AI-powered visual concepts and virtual staging for your properties instantly.'}
              </p>
            </div>

            {/* Desktop Mode Switcher */}
            <div className={`p-1.5 rounded-2xl border flex items-center gap-2 transition-all ${
              isLight ? 'bg-slate-100/90 border-slate-200 shadow-xs' : 'bg-[#151c16] border-[#2e3b2f]'
            }`}>
              <button
                type="button"
                onClick={() => setInputMode('space')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  inputMode === 'space'
                    ? (isLight ? 'bg-white text-emerald-700 shadow-sm border border-emerald-600/20' : 'bg-[#2ecc71] text-[#0a150c] shadow-md')
                    : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                }`}
              >
                <Camera size={16} />
                <span>{language === 'he' ? 'תמונת חלל קיים (Space Photo)' : language === 'ar' ? 'تأثيث حيز حالي (صورة الغرفة)' : 'Existing Space Staging'}</span>
              </button>

              <button
                type="button"
                onClick={() => setInputMode('floorplan')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  inputMode === 'floorplan'
                    ? (isLight ? 'bg-white text-emerald-700 shadow-sm border border-emerald-600/20' : 'bg-[#2ecc71] text-[#0a150c] shadow-md')
                    : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                }`}
              >
                <LayoutDashboard size={16} />
                <span>{language === 'he' ? 'הדמיית תוכנית קומה (Floor Plan)' : language === 'ar' ? 'تصميم مخطط الطابق (Floor Plan)' : 'Floor Plan Concept'}</span>
                <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                  inputMode === 'floorplan' ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-950' : 'bg-slate-200 dark:bg-white/10'
                }`}>
                  {language === 'he' ? 'חדש' : language === 'ar' ? 'جديد' : 'NEW'}
                </span>
              </button>
            </div>

            {/* UPLOAD SECTION (FLOOR PLAN OR SPACE PHOTO) */}
            {inputMode === 'floorplan' ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between select-none font-black text-[10px] uppercase tracking-widest">
                  <span className={isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}>
                    {language === 'he' ? 'תוכנית קומה אדריכלית' : language === 'ar' ? 'مخطط الطابق المعماري' : 'Architectural Floor Plan'}
                  </span>
                  <span className={isLight ? 'text-[#5f6e60]' : 'text-[#869486]/70'}>
                    {language === 'he' ? 'פילוח חללים ב-AI' : language === 'ar' ? 'تحليل المساحات بالذكاء الاصطناعي' : 'Space Breakdown'}
                  </span>
                </div>

                {floorPlanFile ? (
                  <div className={`p-4 rounded-2xl border-2 transition-all space-y-3 shadow-xl ${
                    isLight ? 'bg-white border-[#129c47]/40' : 'bg-[#151c16] border-[#2ece72]/40'
                  }`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isLight ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                        }`}>
                          {['pdf', 'cad', 'dwg', 'skp', 'obj', 'fbx'].includes(floorPlanFile.extension) ? (
                            <FileText size={24} />
                          ) : (
                            <LayoutDashboard size={24} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-xs font-black truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            {floorPlanFile.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono uppercase">
                              .{floorPlanFile.extension}
                            </span>
                            <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                              {(floorPlanFile.size / (1024 * 1024)).toFixed(2)} MB
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setFloorPlanFile(null);
                          setFloorPlanAnalysis(null);
                        }}
                        className="py-1.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all text-xs font-bold cursor-pointer flex items-center gap-1.5"
                      >
                        <X size={15} />
                        <span>{language === 'he' ? 'מחק' : language === 'ar' ? 'حذف' : 'Delete'}</span>
                      </button>
                    </div>

                    {!['pdf', 'cad', 'dwg', 'skp', 'obj', 'fbx'].includes(floorPlanFile.extension) && (
                      <div className="aspect-[21/9] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-black/5">
                        <img src={floorPlanFile.dataUrl} alt="Floor plan preview" className="w-full h-full object-contain" />
                      </div>
                    )}

                    {floorPlanAnalysis && (
                      <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                        isLight ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                      }`}>
                        <div className="flex items-center gap-2 font-black text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={15} />
                          <span>{language === 'he' ? `${floorPlanAnalysis.totalRooms} חללים זוהו בתוכנית:` : language === 'ar' ? `تم رصد ${floorPlanAnalysis.totalRooms} مساحات في المخطط:` : `${floorPlanAnalysis.totalRooms} Spaces Detected in Layout:`}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {floorPlanAnalysis.spaces.map((sp, sIdx) => (
                            <span key={`desk-sp-tag-${sIdx}`} className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shadow-xs ${
                              isLight ? 'bg-white border-emerald-200 text-emerald-900' : 'bg-black/30 border-emerald-700/40 text-white'
                            }`}>
                              {sp.name} {sp.estimatedSize ? `• ${sp.estimatedSize.split(' ')[0]}` : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFloorPlanFile(file);
                    }}
                    className={`flex flex-col items-center justify-center aspect-[21/9] w-full border-2 border-dashed rounded-[24px] cursor-pointer transition-all duration-300 group ${
                      isDragging 
                        ? (isLight ? 'border-[#129c47] bg-[#129c47]/10 scale-[1.01]' : 'border-[#2ece72] bg-[#1a2d1d]/30 scale-[1.01]')
                        : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#129c47]/50 hover:bg-gray-50' : 'border-[#1e2720]/80 bg-[#111813]/40 hover:border-[#2ece72]/40 hover:bg-[#111813]')
                    }`}
                  >
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-6">
                      <div className={`p-4 rounded-full mb-3 group-hover:scale-110 transition-transform shadow-inner ${
                        isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]'
                      }`}>
                        <LayoutDashboard size={28} />
                      </div>
                      <p className={`text-sm font-black mb-1 select-none ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {language === 'he' ? 'העלאת תוכנית קומה אדריכלית' : language === 'ar' ? 'رفع مخطط طابق معماري' : 'Upload Floor Plan Diagram'}
                      </p>
                      <p className={`text-[10px] font-black uppercase tracking-widest select-none mb-3 ${isLight ? 'text-[#5f6e60]' : 'text-[#5c6e5f]'}`}>
                        .PDF, .CAD, .SKP, .OBJ, .FBX, .DWG, {language === 'he' ? 'או תמונות (עד 5MB)' : language === 'ar' ? 'أو صيغ الصور (حتى 5MB)' : 'or image formats (Max 5MB)'}
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5 opacity-80">
                        {['.PDF', '.CAD', '.DWG', '.SKP', '.OBJ', '.FBX', '.PNG', '.JPG'].map(extBadge => (
                          <span key={extBadge} className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            isLight ? 'bg-slate-100 text-slate-700 border border-slate-200' : 'bg-white/5 text-slate-400 border border-white/10'
                          }`}>
                            {extBadge}
                          </span>
                        ))}
                      </div>
                      <input 
                        type="file" 
                        accept=".pdf,.cad,.skp,.obj,.fbx,.dwg,.png,.jpg,.jpeg,.webp,.svg,.bmp,.tiff,.heic,application/pdf,image/*" 
                        className="hidden" 
                        onChange={handleFloorPlanInputChange} 
                      />
                    </label>
                  </div>
                )}
              </section>
            ) : (
              /* REFERENCE PHOTO SECTION */
              <section className="space-y-3">
                <div className="flex items-center justify-between select-none font-black text-[10px] uppercase tracking-widest">
                  <span className={isLight ? 'text-[#129c47]' : 'text-[#ffb961]'}>
                    {language === 'he' ? 'תמונת מקור' : language === 'ar' ? 'صورة الغرفة الأصلية' : 'Reference Photo'}
                  </span>
                  <span className={isLight ? 'text-[#5f6e60]' : 'text-[#869486]/70'}>
                    {language === 'he' ? 'הדמיה וירטואלית' : language === 'ar' ? 'تأثيث وتصميم افتراضي' : 'Virtual Staging'}
                  </span>
                </div>

                {referenceImage ? (
                  <div className={`relative group aspect-[21/9] w-full rounded-2xl overflow-hidden border shadow-2xl ${
                    isLight ? 'border-[#129c47]/40' : 'border-[#2ece72]/30'
                  }`}>
                    <img src={referenceImage} alt="User Reference space" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                      <button 
                        onClick={() => setReferenceImage(null)}
                        className="bg-red-500 hover:bg-red-600 hover:scale-105 text-white py-2.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer"
                      >
                        {language === 'he' ? 'מחק תמונת חלל' : language === 'ar' ? 'حذف صورة الحيز' : 'Delete Space Photo'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center aspect-[21/9] w-full border-2 border-dashed rounded-[24px] cursor-pointer transition-all duration-300 group ${
                      isDragging 
                        ? (isLight ? 'border-[#129c47] bg-[#129c47]/10 scale-[1.01]' : 'border-[#2ece72] bg-[#1a2d1d]/30 scale-[1.01]')
                        : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#129c47]/50 hover:bg-gray-50' : 'border-[#1e2720]/80 bg-[#111813]/40 hover:border-[#2ece72]/40 hover:bg-[#111813]')
                    }`}
                  >
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                      <div className={`p-3.5 rounded-full mb-3 group-hover:scale-110 transition-transform shadow-inner ${
                        isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]'
                      }`}>
                        <Camera size={26} />
                      </div>
                      <p className={`text-sm font-black mb-1 select-none ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {language === 'he' ? 'העלאת תמונה' : language === 'ar' ? 'رفع صورة الحيز' : 'Upload space photo'}
                      </p>
                      <p className={`text-[10px] font-black uppercase tracking-widest select-none ${isLight ? 'text-[#5f6e60]' : 'text-[#5c6e5f]'}`}>
                        {language === 'he' ? 'AI יעצב מחדש את החדר' : language === 'ar' ? 'الذكاء الاصطناعي سيعيد تصميم الغرفة' : 'AI will redesign this room'}
                      </p>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                )}
              </section>
            )}

            {/* STYLE SELECTION SECTION */}
            <section className="space-y-3">
              <div className="flex items-center justify-between select-none font-black text-[10px] uppercase tracking-widest">
                <span className={isLight ? 'text-[#129c47]' : 'text-[#ffb961]'}>
                  {language === 'he' ? 'בחירת סגנון' : language === 'ar' ? 'اختيار نمط الديكور' : 'Style Selection'}
                </span>
                <span className={isLight ? 'text-[#5f6e60]' : 'text-[#869486]/70'}>
                  {language === 'he' ? 'בחר אחד' : language === 'ar' ? 'اختر نمطاً واحداً' : 'Select One'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {styles.map((style, sIdx) => (
                  <button 
                    key={`style-desk-${style}-${sIdx}`}
                    onClick={() => {
                      setSelectedStyle(style);
                      setCustomDescription('');
                    }}
                    className={`px-5 py-2.5 rounded-full text-xs font-bold border transition-all active:scale-95 cursor-pointer ${
                      selectedStyle === style 
                        ? (isLight ? 'bg-[#129c47] border-transparent text-white font-black shadow-lg shadow-[#129c47]/20' : 'bg-[#2ece72] border-transparent text-[#003816] font-black shadow-lg shadow-[#2ece72]/10')
                        : (isLight ? 'bg-white border-[#d1dbd2] text-[#3d4a3e] hover:border-[#129c47] hover:text-[#0f1811]' : 'bg-[#111813] border-[#1e2720]/85 text-[#869486] hover:border-[#2ece72]/40 hover:text-white')
                    }`}
                  >
                    {getStyleTranslation(style)}
                  </button>
                ))}
              </div>
            </section>

            {/* CUSTOM DESCRIPTION SECTION */}
            <section className="space-y-3">
              <div className="flex items-center justify-between select-none font-black text-[10px] uppercase tracking-widest">
                <span className={isLight ? 'text-[#129c47]' : 'text-[#32c8a7]'}>
                  {language === 'he' ? 'תיאור מותאם אישית' : language === 'ar' ? 'وصف تفصيلي مخصص' : 'Custom Description'}
                </span>
                <span className={isLight ? 'text-[#5f6e60]' : 'text-[#869486]/70'}>
                  {language === 'he' ? 'אופציונלי' : language === 'ar' ? 'اختياري' : 'Optional'}
                </span>
              </div>

              <div className="relative">
                <textarea 
                  value={customDescription}
                  onChange={(e) => {
                    setCustomDescription(e.target.value);
                    if (e.target.value.trim().length > 0) {
                      setSelectedStyle('');
                    }
                  }}
                  maxLength={250}
                  className={`w-full h-32 border rounded-[20px] p-5 text-xs leading-relaxed resize-none focus:outline-none transition-colors ${
                    isLight 
                      ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486] focus:border-[#129c47]' 
                      : 'bg-[#111813]/60 border-[#1e2720]/80 text-[#dce5da] placeholder-[#5c6e5d] focus:border-[#2ece72]/40'
                  }`}
                  placeholder={
                    language === 'he' 
                      ? "תאר את מצב הנכס הנוכחי או יעדים ספציפיים (לדוגמה: ׳חידוש מטבח שנות ה-20 עם יותר אור׳)..." 
                      : language === 'ar'
                      ? "صف حالة العقار الحالية أو أهدافك المحددة (مثال: 'تحديث مطبخ على الطراز الكلاسيكي مع إضاءة أكثر')..."
                      : "Describe your property's current state or specific goals (e.g., 'Modernize a 1920s kitchen with more light')...."
                  }
                />
                <span className={`absolute bottom-4 right-5 text-[10px] font-black select-none font-mono ${isLight ? 'text-[#869486]' : 'text-[#4a5a4b]'}`}>
                  {customDescription.length}/250
                </span>
              </div>
            </section>

            {/* Action Trigger Line */}
            <div className="pt-2 space-y-3">
              {/* Desktop credit counter & reset strip */}
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-sans transition-all ${
                (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits) 
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400' 
                  : (isLight ? 'bg-white border-[#d1dbd2] text-[#5f6e60]' : 'bg-[#111813]/60 border-[#1e2720] text-[#869486]')
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    (inputMode === 'floorplan' ? floorPlanUsageCount >= floorPlanMaxCredits : usageCount >= maxCredits) 
                      ? 'bg-amber-500/20 text-amber-500' 
                      : (isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]')
                  }`}>
                    <Zap size={15} />
                  </div>
                  <span>
                    {inputMode === 'floorplan'
                      ? (language === 'he' 
                          ? `קרדיטים לתוכניות קומה: ${floorPlanUsageCount} מתוך ${floorPlanMaxCredits} נוצלו (FREE: 1 / PRO: 5)` 
                          : language === 'ar'
                          ? `أرصدة مخطط الطابق: ${floorPlanUsageCount} من ${floorPlanMaxCredits} مستخدمة (مجاناً: 1 / PRO: 5)`
                          : `Floor Plan Credits: ${floorPlanUsageCount} of ${floorPlanMaxCredits} used (FREE: 1 / PRO: 5)`)
                      : (language === 'he' 
                          ? `קרדיטים חודשיים: ${usageCount} מתוך ${maxCredits} נוצלו${isGuestUser ? ' (אורח)' : ''}` 
                          : language === 'ar'
                          ? `الأرصدة الشهرية: ${usageCount} من ${maxCredits} مستخدمة${isGuestUser ? ' (زائر)' : ''}`
                          : `Monthly Credits: ${usageCount} of ${maxCredits} used${isGuestUser ? ' (Guest)' : ''}`)}
                    {' • '}
                    <span className="font-semibold">
                      {language === 'he' ? 'איפוס ב־' : language === 'ar' ? 'التجديد في ' : 'Resets '}
                      {formatResetDate(cycleInfo.nextResetDate)}
                    </span>
                  </span>
                </div>
                {!isPro && (
                  <button
                    onClick={() => setShowUpgradeDialog(true)}
                    className="font-extrabold text-amber-500 hover:text-amber-400 hover:underline cursor-pointer text-xs uppercase tracking-wider"
                  >
                    {inputMode === 'floorplan' 
                      ? (language === 'he' ? 'שדרג ל־5 קרדיטים' : language === 'ar' ? 'الترقية لـ 5 أرصدة' : 'Upgrade to 5 credits') 
                      : (language === 'he' ? 'שדרג ל־10 קרדיטים' : language === 'ar' ? 'الترقية لـ 10 أرصدة' : 'Upgrade to 10 credits')}
                  </button>
                )}
              </div>

              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 shadow-md mb-2.5 ${
                    isLight 
                      ? 'bg-[#f4fbf7] border-[#129c47]/25 text-slate-800' 
                      : 'bg-[#152319] border-[#2ece72]/30 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`} />
                    <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-slate-800' : 'text-white'}`}>
                      {errorMessage}
                    </p>
                  </div>
                  <button 
                    onClick={() => { setErrorMessage(null); setIsQuotaExhausted(false); }}
                    className={`p-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                      isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'
                    }`}
                    aria-label="Close"
                  >
                    <X size={15} />
                  </button>
                </motion.div>
              )}

              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full ${
                  isGenerating 
                    ? (isLight ? 'bg-gray-200 text-gray-500 border border-gray-300' : 'bg-[#1a211b] text-[#869486] border border-[#1e2720]') 
                    : (isLight ? 'bg-[#129c47] hover:bg-[#0f853c] text-white shadow-xl shadow-[#129c47]/15' : 'bg-[#2ece72] hover:bg-[#3ce583] text-[#003816] shadow-xl shadow-[#2ece72]/5')
                } font-extrabold py-5 rounded-[18px] flex items-center justify-center gap-3 active:scale-[0.99] transition-all disabled:cursor-not-allowed cursor-pointer uppercase tracking-widest text-xs font-sans`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={18} className={`animate-spin ${isLight ? 'text-gray-500' : 'text-[#003816]'}`} />
                    <span>{language === 'he' ? 'מעצב את החלל באמצעות AI...' : language === 'ar' ? 'جارٍ تصميم الحيز بالذكاء الاصطناعي...' : 'Generating Space Spec...'}</span>
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    <span>{language === 'he' ? 'יצירת קונספט באמצעות AI' : language === 'ar' ? 'إنشاء تصميم بالذكاء الاصطناعي' : 'Generate AI Concept'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Panel: Design History sidebar aligned beautifully with mockup */}
        <AnimatePresence>
          {isHistoryOpen && (
            <motion.div key="designtipsscreen-motion-div-l1076" 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className={`border-l h-full flex flex-col overflow-hidden shrink-0 relative ${
                isLight ? 'border-[#d1dbd2] bg-white text-[#0f1811]' : 'border-[#1a211b] bg-[#090d0a] text-[#dce5da]'
              }`}
            >
              {/* Header block */}
              <div className={`p-6 border-b flex items-center justify-between select-none shrink-0 ${isRTL ? 'text-right' : 'text-left'} cursor-default ${
                isLight ? 'border-[#d1dbd2] bg-[#f6f8f5]' : 'border-[#1e2720]/80 bg-[#111813]/30'
              }`}>
                <div className="flex items-center gap-2.5">
                  <History size={16} className={isLight ? 'text-[#129c47]' : 'text-[#ffb961]'} />
                  <h3 className={`text-sm font-extrabold tracking-tight uppercase font-sans ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {language === 'he' ? 'היסטוריית עיצובים' : language === 'ar' ? 'سجل التصاميم' : 'Design History'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className={`p-1 rounded-lg transition-colors cursor-pointer ${isLight ? 'text-[#5f6e60] hover:text-[#0f1811] hover:bg-gray-200' : 'text-[#869486] hover:text-white'}`}
                  title="Close Side Panel"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Card List Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
                {historyDesigns.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4 font-sans">
                    <div className={`w-14 h-14 rounded-xl border flex items-center justify-center ${
                      isLight ? 'bg-gray-50 border-[#d1dbd2] text-[#5f6e60]' : 'bg-[#111813]/60 border-[#1e2720] text-[#4a5a4b]'
                    }`}>
                      <History size={26} />
                    </div>
                    <p className={`text-xs leading-relaxed ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                      {language === 'he' 
                        ? 'אין עיצובים שמורים עדיין. השתמש בטופס כדי ליצור הדמיה וירטואלית ראשונה.' 
                        : language === 'ar'
                        ? 'لا توجد تصاميم محفوظة حتى الآن. استخدم النموذج لإنشاء أول تصميم افتراضي.'
                        : 'No custom designs stored. Use the left canvas to generate your virtual staging space.'}
                    </p>
                  </div>
                ) : (
                  historyDesigns.map((design, idx) => (
                    <div 
                      key={`hist-design-desk-${design.id}-${idx}`}
                      className={`border rounded-[22px] overflow-hidden p-3.5 space-y-3.5 transition-all duration-300 relative group shadow-lg font-sans ${
                        isLight 
                          ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/50 shadow-sm' 
                          : 'bg-[#111813]/85 border-[#1e2720]/60 hover:border-[#2ece72]/20 shadow-lg'
                      }`}
                    >
                      <div className={`relative aspect-[16/10] rounded-xl overflow-hidden cursor-pointer ${isLight ? 'bg-gray-100' : 'bg-[#0e1410]'}`}>
                        <img 
                          src={design.url} 
                          alt={design.style} 
                          onClick={() => setSelectedImage(design)}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      
                      <div className="flex items-start justify-between gap-3 text-left">
                        <div className="space-y-1">
                          <p className={`text-[11px] font-black uppercase tracking-widest ${isLight ? 'text-[#129c47]' : 'text-[#54e98a]'}`}>
                            {getStyleTranslation(design.style)}
                          </p>
                          <p className={`text-[10px] font-bold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                            {new Date(design.createdAt).toLocaleDateString()} • {design.description || (language === 'he' ? 'קונספט הדמיה' : language === 'ar' ? 'تصميم افتراضي' : 'Staged Concept')}
                          </p>
                        </div>
                        
                        <div className={`flex items-center gap-1 shrink-0 p-1 rounded-lg border select-none ${
                          isLight ? 'bg-[#f6f8f5] border-[#d1dbd2]' : 'bg-[#0e1410]/80 border-[#1e2720]/60'
                        }`}>
                          <button 
                            onClick={() => toggleLike(design.id)}
                            className={`p-1 rounded-md transition-all cursor-pointer ${
                              design.liked 
                                ? (isLight ? 'text-[#129c47]' : 'text-[#2ece72]') 
                                : (isLight ? 'text-[#5f6e60] hover:text-[#0f1811] hover:bg-gray-200' : 'text-[#869486] hover:text-white hover:bg-[#1a2d1d]')
                            }`}
                            title={language === 'he' ? 'אהבתי את העיצוב' : language === 'ar' ? 'أعجبني التصميم' : 'Love this design'}
                          >
                            <ThumbsUp size={13} fill={design.liked ? 'currentColor' : 'none'} />
                          </button>
                          <button 
                            onClick={() => toggleDislike(design.id)}
                            className={`p-1 rounded-md transition-all cursor-pointer ${
                              design.disliked 
                                ? 'text-red-500' 
                                : (isLight ? 'text-[#5f6e60] hover:text-red-600 hover:bg-gray-200' : 'text-[#869486] hover:text-red-400 hover:bg-[#1a2d1d]')
                            }`}
                            title={language === 'he' ? 'לא אהבתי את העיצוב' : language === 'ar' ? 'لم يعجبني التصميم' : 'Dislike this design'}
                          >
                            <ThumbsDown size={13} fill={design.disliked ? 'currentColor' : 'none'} />
                          </button>
                          <button 
                            onClick={() => handleShare(design.url)}
                            className={`p-1 rounded-md transition-all cursor-pointer ${
                              isLight ? 'text-[#5f6e60] hover:text-[#129c47] hover:bg-gray-200' : 'text-[#869486] hover:text-[#54e98a] hover:bg-[#1a2d1d]'
                            }`}
                            title="Share design"
                          >
                            <Share2 size={13} />
                          </button>
                          <button 
                            onClick={() => handleDownload(design.url)}
                            className={`p-1 rounded-md transition-all cursor-pointer ${
                              isLight ? 'text-[#5f6e60] hover:text-[#0f1811] hover:bg-gray-200' : 'text-[#869486] hover:text-white hover:bg-[#1a2d1d]'
                            }`}
                            title="Save/Download design"
                          >
                            <Download size={13} />
                          </button>
                          <button 
                            onClick={() => setShowDeleteConfirm(design.id)}
                            className={`p-1 rounded-md transition-all cursor-pointer ${
                              isLight ? 'text-[#5f6e60] hover:text-red-600 hover:bg-red-50' : 'text-[#869486] hover:text-red-400 hover:bg-red-950/20'
                            }`}
                            title="Delete this design"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Sponsoring Ad space via Google AdMob native bidding */}
              {isAdVisible && (
                <div className={`p-5 border-t shrink-0 font-sans ${isLight ? 'border-[#d1dbd2] bg-gray-50' : 'border-[#1e2720]/80 bg-[#111813]/20'}`}>
                  <AdNative onNavigate={onNavigate} variant="property" />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div key="designtipsscreen-motion-div-l1208" 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col pt-12"
          >
            <div className="flex justify-between items-center px-6 py-4 border-b border-white/10 select-none">
              <div className="flex flex-col text-left">
                <span className="text-xs font-black text-[#54e98a] uppercase tracking-widest font-sans">{selectedImage.style} STYLE</span>
                <span className="text-[10px] text-white/40">{new Date(selectedImage.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleShare(selectedImage.url)}
                  className="p-3 bg-white/10 hover:bg-white/20 hover:text-[#54e98a] rounded-full text-white transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                  title="Share"
                >
                  <Share2 size={20} />
                </button>
                <button 
                  onClick={() => handleDownload(selectedImage.url)}
                  className="p-3 bg-white/10 hover:bg-white/20 hover:text-white rounded-full text-white transition-all active:scale-95 flex items-center justify-center cursor-pointer"
                  title="Save Image"
                >
                  <Download size={20} />
                </button>
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all active:scale-90 flex items-center justify-center cursor-pointer animate-none"
                  title="Close"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-4">
              <img 
                src={selectedImage.url} 
                className="w-full h-auto max-h-[70vh] object-contain rounded-2xl shadow-2xl"
                alt="Fullscreen Design"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-10 space-y-8 bg-gradient-to-t from-black to-transparent font-sans">
              <div className="space-y-2 text-left">
                <h4 className="text-xl font-bold text-white tracking-tight">Design Context</h4>
                <p className="text-[#869486] text-sm leading-relaxed italic">
                  "{selectedImage.description || `AI conceptualization of a ${selectedImage.style} space.`}"
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto select-none">
                <button 
                  onClick={() => handleShare(selectedImage.url)}
                  className="flex items-center justify-center gap-3 bg-[#1a211b] text-[#2ece72] py-4 rounded-xl border border-[#2ece72]/20 font-bold active:scale-95 transition-all cursor-pointer"
                >
                  <Share2 size={20} />
                  Share
                </button>
                <button 
                  onClick={() => handleDownload(selectedImage.url)}
                  className="flex items-center justify-center gap-3 bg-[#2ece72] text-[#003816] py-4 rounded-xl font-bold active:scale-95 transition-all cursor-pointer animate-none font-sans"
                >
                  <Download size={20} />
                  Save Image
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <div key="designtipsscreen-div-l1281" className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/55 backdrop-blur-xs font-sans">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(null)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-[#111813] border border-[#ba1a1a]/25 p-8 rounded-3xl shadow-2xl"
            >
              <div className="w-14 h-14 bg-[#ba1a1a]/15 rounded-full flex items-center justify-center text-[#ba1a1a] mb-5 mx-auto">
                <Trash2 size={26} />
              </div>
              <h3 className="text-xl font-extrabold text-white text-center tracking-tight mb-2 font-sans">Delete Design?</h3>
              <p className="text-[#869486] text-xs text-center mb-6 leading-relaxed font-semibold">
                This will permanently remove the generated design concept from your history. This action cannot be undone.
              </p>
              <div className="flex gap-3 select-none font-sans">
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 py-3 bg-[#1a211b] text-white font-bold text-xs uppercase rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => deleteDesign(showDeleteConfirm)}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Alert Dialog 1: Unsupported File Extension */}
      <AnimatePresence>
        {dialogState.type === 'unsupported_extension' && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-md p-6 sm:p-7 rounded-3xl border shadow-2xl ${
                isLight ? 'bg-white border-red-200 text-[#0f1811]' : 'bg-[#151c16] border-red-500/30 text-white'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={28} />
              </div>
              <h3 className="text-lg font-black text-center mb-2">
                {language === 'he' ? 'פורמט קובץ אינו נתמך' : language === 'ar' ? 'صيغة الملف غير مدعومة' : 'Unsupported File Extension'}
              </h3>
              <p className={`text-xs text-center leading-relaxed mb-4 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'he' 
                  ? `הקובץ "${dialogState.data?.fileName}" הוא בסיומת ${dialogState.data?.ext}. אנא העלה קובץ תוכנית קומה בפורמט נתמך.` 
                  : language === 'ar'
                  ? `الملف "${dialogState.data?.fileName}" بصيغة ${dialogState.data?.ext} غير المدعومة. يرجى رفع ملف مخطط طابق معماري بصيغة معتمدة.`
                  : `The file "${dialogState.data?.fileName}" has extension ${dialogState.data?.ext}, which is not supported. Please upload a valid architectural floor plan file.`}
              </p>
              <div className={`p-3.5 rounded-2xl mb-5 text-[11px] font-bold border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/10'}`}>
                <p className="font-black text-amber-500 mb-1.5 uppercase tracking-wider text-[10px]">
                  {language === 'he' ? 'פורמטים נתמכים:' : language === 'ar' ? 'الصيغ المدعومة:' : 'Supported Formats:'}
                </p>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  {['.PDF', '.CAD', '.DWG', '.SKP', '.OBJ', '.FBX', '.PNG', '.JPG', '.WEBP', '.SVG'].map(fmt => (
                    <span key={fmt} className={`px-2 py-0.5 rounded-md ${isLight ? 'bg-white border border-slate-200 text-slate-800' : 'bg-white/10 text-emerald-400'}`}>
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setDialogState({ type: 'none' })}
                className="w-full py-3.5 rounded-2xl bg-[#129c47] hover:bg-[#0f853c] text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-98 transition-all cursor-pointer"
              >
                {language === 'he' ? 'הבנתי' : language === 'ar' ? 'حسناً' : 'Got it'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Alert Dialog 2: File Size Exceeded 5MB */}
      <AnimatePresence>
        {dialogState.type === 'file_too_large' && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-md p-6 sm:p-7 rounded-3xl border shadow-2xl ${
                isLight ? 'bg-white border-amber-200 text-[#0f1811]' : 'bg-[#151c16] border-amber-500/30 text-white'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={28} />
              </div>
              <h3 className="text-lg font-black text-center mb-2">
                {language === 'he' ? 'גודל הקובץ עולה על 5MB' : language === 'ar' ? 'حجم الملف يتجاوز 5 ميجابايت' : 'File Exceeds 5MB Limit'}
              </h3>
              <p className={`text-xs text-center leading-relaxed mb-5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'he' 
                  ? `גודל הקובץ הוא ${dialogState.data?.sizeMb}MB. הגודל המקסימלי המותר להעלאה הוא 5MB. אנא בחר קובץ קטן או מכווץ יותר.` 
                  : language === 'ar'
                  ? `حجم الملف المرفوع هو ${dialogState.data?.sizeMb} ميجابايت. الحد الأقصى المسموح به هو 5 ميجابايت. يرجى اختيار ملف أصغر أو مضغوط.`
                  : `The uploaded file size is ${dialogState.data?.sizeMb}MB. The maximum allowed file size is 5MB. Please upload a smaller or compressed file.`}
              </p>
              <button
                onClick={() => setDialogState({ type: 'none' })}
                className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs uppercase tracking-wider shadow-lg active:scale-98 transition-all cursor-pointer"
              >
                {language === 'he' ? 'בחר קובץ אחר' : language === 'ar' ? 'اختيار ملف آخر' : 'Choose Another File'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Alert Dialog 3: File Not Recognized as Floor Plan */}
      <AnimatePresence>
        {dialogState.type === 'not_a_floor_plan' && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-md p-6 sm:p-7 rounded-3xl border shadow-2xl ${
                isLight ? 'bg-white border-amber-200 text-[#0f1811]' : 'bg-[#151c16] border-amber-500/30 text-white'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-4">
                <PencilRuler size={28} />
              </div>
              <h3 className="text-lg font-black text-center mb-2">
                {language === 'he' ? 'הקובץ לא זוהה כתוכנית קומה' : language === 'ar' ? 'لم يتم التعرف على الملف كمخطط طابق' : 'File Not Recognized as a Floor Plan'}
              </h3>
              <p className={`text-xs text-center leading-relaxed mb-4 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'he' 
                  ? 'ניתוח ה-AI של תוכן הקובץ מצא שאינו תוכנית קומה, שרטוט אדריכלי או פריסת חדרים. אנא העלה דיאגרמת תוכנית קומה ברורה כדי שה-AI יוכל לפלח ולעצב כל חדר.' 
                  : language === 'ar'
                  ? 'تحليل الذكاء الاصطناعي للملف أظهر أنه ليس مخطط طابق معماري أو رسم تفصيلي للغرف. يرجى رفع مخطط طابق واضح ليتمكن الذكاء الاصطناعي من تحليل الغرف وتصميمها.'
                  : 'The content of this file was not recognized as an architectural floor plan, blueprint, or room layout diagram. Please upload a clear floor plan diagram so the AI can analyze each room space.'}
              </p>
              {dialogState.data?.detectedContent && (
                <div className={`p-3 rounded-xl mb-5 text-[11px] font-medium border ${
                  isLight ? 'bg-amber-50/70 border-amber-200 text-amber-900' : 'bg-amber-950/20 border-amber-800/40 text-amber-300'
                }`}>
                  <span className="font-bold">{language === 'he' ? 'זוהה בתוכן: ' : language === 'ar' ? 'المحتوى الذي تم رصده: ' : 'Detected content: '}</span>
                  <span>{dialogState.data.detectedContent}</span>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setFloorPlanFile(null);
                    setFloorPlanAnalysis(null);
                    setDialogState({ type: 'none' });
                  }}
                  className="flex-1 py-3.5 rounded-2xl bg-[#129c47] hover:bg-[#0f853c] text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-98 transition-all cursor-pointer"
                >
                  {language === 'he' ? 'העלה תוכנית קומה תקינה' : language === 'ar' ? 'رفع مخطط طابق صالح' : 'Upload Valid Floor Plan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Alert Dialog 4: Style or Prompt Required */}
      <AnimatePresence>
        {dialogState.type === 'style_required' && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-lg p-6 sm:p-7 rounded-3xl border shadow-2xl ${
                isLight ? 'bg-white border-gray-200 text-[#0f1811]' : 'bg-[#151c16] border-[#2e3b2f] text-white'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4">
                <Palette size={28} />
              </div>
              <h3 className="text-lg font-black text-center mb-1.5">
                {language === 'he' ? 'בחר סגנון עיצוב פנים' : language === 'ar' ? 'اختر نمط التصميم الداخلي' : 'Select an Interior Design Style'}
              </h3>
              <p className={`text-xs text-center leading-relaxed mb-4 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'he' 
                  ? `תוכנית הקומה אומתה בהצלחה (${dialogState.data?.totalRooms || 4} חללים זוהו)! כדי ליצור את הדמיית השיפוץ, אנא בחר סגנון עיצוב מוביל או הגדר תיאור מבוקש.` 
                  : language === 'ar'
                  ? `تم التحقق من مخطط الطابق بنجاح (تم رصد ${dialogState.data?.totalRooms || 4} مساحات)! لإنشاء تصميم التجديد، يرجى اختيار نمط ديكور أو كتابة الوصف المطلوب.`
                  : `Your floor plan was verified with ${dialogState.data?.totalRooms || 4} spaces detected! To generate your renovation concept, please select a leading design style or describe your desired aesthetic.`}
              </p>

              {/* Quick Style Picker */}
              <div className="space-y-2 mb-4">
                <label className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {language === 'he' ? 'בחר סגנון מוביל:' : language === 'ar' ? 'اختر نمطاً أساسياً:' : 'Choose a leading style:'}
                </label>
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto no-scrollbar p-1">
                  {styles.map(st => (
                    <button
                      key={`modal-style-${st}`}
                      type="button"
                      onClick={() => setSelectedStyle(st)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        selectedStyle === st
                          ? 'bg-[#129c47] text-white border-[#129c47] shadow-md'
                          : (isLight ? 'bg-slate-100 border-slate-200 text-slate-700 hover:border-[#129c47]' : 'bg-white/5 border-white/10 text-slate-300 hover:border-emerald-400')
                      }`}
                    >
                      {getStyleTranslation(st)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 mb-5">
                <label className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {language === 'he' ? 'או תיאור מותאם אישית (אופציונלי):' : language === 'ar' ? 'أو وصف مخصص (اختياري):' : 'Or custom description (optional):'}
                </label>
                <input
                  type="text"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder={
                    language === 'he' 
                      ? 'לדוגמה: שיפוץ מקסיקני חם עם אריחי טלאוורה וקורות עץ...' 
                      : language === 'ar'
                      ? 'مثال: تجديد مكسيكي دافئ مع بلاط تيراكوتا وعوارض خشبية ريفية...'
                      : 'e.g., Warm Mexican renovation with terracotta tiles & rustic wood...'
                  }
                  className={`w-full p-3 rounded-xl border text-xs focus:outline-none ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#129c47]' : 'bg-black/30 border-white/10 text-white focus:border-emerald-400'
                  }`}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setDialogState({ type: 'none' })}
                  className={`flex-1 py-3.5 rounded-2xl border font-bold text-xs transition-colors cursor-pointer ${
                    isLight ? 'border-slate-200 text-slate-600 hover:bg-slate-100' : 'border-white/10 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  {language === 'he' ? 'ביטול' : language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={() => {
                    if (!selectedStyle && !customDescription) {
                      setSelectedStyle('Mexican'); // Default to Mexican like user prompt example
                    }
                    setDialogState({ type: 'none' });
                    setTimeout(() => {
                      handleGenerate();
                    }, 50);
                  }}
                  disabled={!selectedStyle && !customDescription}
                  className="flex-1 py-3.5 rounded-2xl bg-[#129c47] hover:bg-[#0f853c] disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Zap size={14} />
                  <span>{language === 'he' ? 'המשך וצור קונספט' : language === 'ar' ? 'إنشاء التصميم' : 'Generate Concept'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Upgrade Dialog */}
      <AnimatePresence>
        {showUpgradeDialog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none font-sans">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUpgradeDialog(false)}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border overflow-hidden ${
                isLight ? 'bg-white border-gray-200 text-[#0f1811]' : 'bg-[#111813] border-[#1e2720] text-[#dce5da]'
              }`}
            >
              {/* Background ambient glow */}
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-44 h-44 bg-[#129c47]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Close X */}
              <button
                onClick={() => setShowUpgradeDialog(false)}
                className={`absolute top-5 right-5 p-2 rounded-full transition-colors cursor-pointer ${
                  isLight ? 'text-gray-400 hover:text-gray-700 hover:bg-gray-100' : 'text-gray-500 hover:text-white hover:bg-[#1a211b]'
                }`}
                aria-label="Close"
              >
                <X size={20} />
              </button>

              {/* Icon & Plan Badge */}
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-black flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
                  <Crown size={24} />
                </div>
                <div>
                  <span className="inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    {inputMode === 'floorplan' 
                      ? (language === 'he' ? '5 קרדיטים לתוכניות קומה / חודש' : language === 'ar' ? '5 أرصدة لمخططات الطوابق / شهرياً' : '5 Floor Plan Credits / Month')
                      : dialogTexts.badge}
                  </span>
                  <h3 className={`text-lg sm:text-xl font-black mt-1 tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {dialogTexts.title}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className={`text-sm leading-relaxed mb-5 ${isLight ? 'text-[#3d4a3e]' : 'text-[#869486]'}`}>
                {inputMode === 'floorplan'
                  ? (isPro 
                      ? (language === 'he' 
                          ? `הגעת למכסה החודשית שלך כמשתמש PRO (5/5 קרדיטים לתוכניות קומה). הקרדיטים יתאפסו ב־${formatResetDate(cycleInfo.nextResetDate)}` 
                          : language === 'ar'
                          ? `لقد وصلت إلى حد باقة PRO الشهري (5/5 أرصدة لمخططات الطوابق). سيتم تجديد رصيدك في: ${formatResetDate(cycleInfo.nextResetDate)}`
                          : `You have reached your PRO monthly quota of 5 floor plan credits. Your credits will automatically reset on: ${formatResetDate(cycleInfo.nextResetDate)}`)
                      : (language === 'he' 
                          ? 'הגעת למכסה החודשית של קרדיט 1 חינמי לתוכנית קומה. שדרג עכשיו ל-PRO ותיהנה מ-5 קרדיטים חודשיים לעיצוב והדמיית תוכניות קומה ב-AI!' 
                          : language === 'ar'
                          ? 'لقد استهلكت رصيدك الشهري المجاني البالغ رصيداً واحداً لمخطط الطابق. قم بالترقية الآن إلى PRO للاستمتاع بـ 5 أرصدة شهرياً لتصميم وتجديد مخططات الطوابق بالذكاء الاصطناعي!'
                          : 'You have used your 1 free monthly floor plan credit. Upgrade to PRO to enjoy 5 AI floor plan renovation credits every month!'))
                  : (isPro 
                      ? `${dialogTexts.proNotice} ${formatResetDate(cycleInfo.nextResetDate)}` 
                      : dialogTexts.desc)}
              </p>

              {/* Features Checklist */}
              {!isPro && (
                <div className={`space-y-3 p-4 rounded-2xl mb-5 border ${
                  isLight ? 'bg-[#f6f8f5] border-gray-200' : 'bg-[#162019] border-[#1e2720]'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#129c47]/20 text-[#129c47] flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-xs font-bold leading-tight">
                      {inputMode === 'floorplan' 
                        ? (language === 'he' ? '5 הדמיות וקונספטים של תוכניות קומה מדי חודש (במקום 1)' : language === 'ar' ? '5 تصاميم وتجديدات لمخطط الطابق بالذكاء الاصطناعي شهرياً (بدلاً من 1)' : '5 AI floor plan renovation concepts each month (vs 1 on Free)')
                        : dialogTexts.bullet1}
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#129c47]/20 text-[#129c47] flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-xs font-bold leading-tight">{dialogTexts.bullet2}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#129c47]/20 text-[#129c47] flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-xs font-bold leading-tight">{dialogTexts.bullet3}</span>
                  </div>
                </div>
              )}

              {/* Reset Info */}
              <div className={`flex items-center justify-between text-xs mb-6 px-1 ${
                isLight ? 'text-[#5f6e60]' : 'text-[#869486]'
              }`}>
                <span>{dialogTexts.resetOn}</span>
                <span className="font-bold text-amber-500 font-mono">
                  {formatResetDate(cycleInfo.nextResetDate)}
                </span>
              </div>

              {/* Action Buttons: Maybe Later & UPGRADE */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowUpgradeDialog(false)}
                  className={`flex-1 py-3.5 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    isLight 
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-100 active:scale-98' 
                      : 'border-[#1e2720] text-[#869486] hover:text-white hover:bg-[#1a211b] active:scale-98'
                  }`}
                >
                  {dialogTexts.maybeLater}
                </button>

                <button
                  onClick={() => {
                    setShowUpgradeDialog(false);
                    onNavigate('billing', 'push');
                  }}
                  className="flex-1 py-3.5 px-4 rounded-2xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-[#129c47] to-[#2ecc71] hover:from-[#0f853c] hover:to-[#27ae60] text-white shadow-xl shadow-[#129c47]/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles size={14} />
                  <span>{isPro ? dialogTexts.gotIt : dialogTexts.upgrade}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}


export default DesignTipsScreen;
export { DesignTipsScreen };
