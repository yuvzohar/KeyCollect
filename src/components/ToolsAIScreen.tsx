
import { BentoTile } from './SettingsScreen';
import { 
  MortgageDrawer, 
  InvestmentDrawer, 
  PredictionsDrawer, 
  AutoTaxDrawer, 
  PortfolioAssistantDrawer, 
  ContractGeneratorDrawer 
} from './AiDrawers';
import { logAnalyticsEvent } from '../lib/firebase';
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
  Radio, Hourglass, FileSpreadsheet, FileSignature, Home, Ruler, FolderOpen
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
import { StreetExplorerDrawer } from './StreetExplorerDrawer';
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

function ToolsAIScreen({ 
  onNavigate, 
  properties, 
  tenants, 
  contacts, 
  userProfile, 
  onOpenPLReport,
  onCheckToolUsage,
  onShowUpgrade,
  onSaveProperty,
  onSelectProperty,
  onSaveTenant,
  auth,
  onOpenFilesManager
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  properties: Property[], 
  tenants: Tenant[], 
  contacts: MilestoneContact[], 
  userProfile?: UserProfile, 
  onOpenPLReport?: () => void,
  onOpenFilesManager?: () => void,
  onCheckToolUsage?: (toolName: 'AI Chatbot' | 'AI Portfolio Assistant' | 'Service Radar') => boolean,
  onShowUpgrade?: (title: string, message: string) => void,
  onSaveProperty?: (prop: Property, bypassNavigation?: boolean, silent?: boolean) => void,
  onSelectProperty?: (prop: Property, phase?: 'planning' | 'work' | 'ready', tab?: string) => void,
  onSaveTenant?: (tenant: Tenant) => void,
  auth?: any
}) {
  const { t, language, theme, isRTL } = useLanguage();
  const isPro = checkIsPremiumActive(userProfile);
  const activeAlertsCount = (window as any).__activeAlertsCount || 0;
  const [isCalculatorOpen, _setIsCalculatorOpen] = useState(false);
  const setIsCalculatorOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsCalculatorOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_calculator' : 'close_calculator');
      return next;
    });
  };

  const [isCurrencyOpen, _setIsCurrencyOpen] = useState(false);
  const setIsCurrencyOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsCurrencyOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_currency_converter' : 'close_currency_converter');
      return next;
    });
  };

  const [isYieldOpen, _setIsYieldOpen] = useState(false);
  const setIsYieldOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsYieldOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_yield_calculator' : 'close_yield_calculator');
      return next;
    });
  };

  const [isMortgageOpen, _setIsMortgageOpen] = useState(false);
  const setIsMortgageOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsMortgageOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_mortgage_estimator' : 'close_mortgage_estimator');
      return next;
    });
  };

  const [isInvestmentOpen, _setIsInvestmentOpen] = useState(false);
  const setIsInvestmentOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsInvestmentOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_investment_roi_prediction' : 'close_investment_roi_prediction');
      return next;
    });
  };

  const [isSmartDocsOpen, _setIsSmartDocsOpen] = useState(false);
  const setIsSmartDocsOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsSmartDocsOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_smart_docs' : 'close_smart_docs');
      return next;
    });
  };

  const [isContractGeneratorOpen, _setIsContractGeneratorOpen] = useState(false);
  const setIsContractGeneratorOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsContractGeneratorOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_contract_generator' : 'close_contract_generator');
      return next;
    });
  };

  const [isPredictionsOpen, _setIsPredictionsOpen] = useState(false);
  const setIsPredictionsOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsPredictionsOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_predictions' : 'close_predictions');
      return next;
    });
  };

  const [isAutoTaxOpen, _setIsAutoTaxOpen] = useState(false);
  const setIsAutoTaxOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsAutoTaxOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_auto_tax' : 'close_auto_tax');
      return next;
    });
  };

  const [isServicesSearchOpen, _setIsServicesSearchOpen] = useState(false);
  const setIsServicesSearchOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsServicesSearchOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_services_search' : 'close_services_search');
      return next;
    });
  };

  const [isPortfolioAssistantOpen, _setIsPortfolioAssistantOpen] = useState(false);
  const setIsPortfolioAssistantOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsPortfolioAssistantOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_portfolio_assistant' : 'close_portfolio_assistant');
      return next;
    });
  };

  const [isTenantsRadarOpen, _setIsTenantsRadarOpen] = useState(false);
  const setIsTenantsRadarOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsTenantsRadarOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_tenants_radar' : 'close_tenants_radar');
      return next;
    });
  };

  const [isStreetExplorerOpen, _setIsStreetExplorerOpen] = useState(false);
  const setIsStreetExplorerOpen = (val: boolean | ((p: boolean) => boolean)) => {
    _setIsStreetExplorerOpen(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      logAnalyticsEvent(next ? 'open_street_explorer' : 'close_street_explorer');
      return next;
    });
  };

  const handleOpenPortfolioAssistant = () => {
    if (onCheckToolUsage && !onCheckToolUsage('AI Portfolio Assistant')) {
      return;
    }
    setIsPortfolioAssistantOpen(true);
  };

  // Desktop interactive states
  const [desktopSearch, setDesktopSearch] = useState('');
  const [servicesQuery, setServicesQuery] = useState('');
  const [smartRoutingEnabled, setSmartRoutingEnabled] = useState(true);
  const [tenantSentimentEnabled, setTenantSentimentEnabled] = useState(false);

  // Desktop active chat support states
  const getWelcomeMessage = (lang: string) => {
    const l = (lang === 'he' || lang === 'en' || lang === 'ru' || lang === 'fr' || lang === 'zh' || lang === 'ar') ? lang : 'en';
    const welcomeMap: Record<string, string> = {
      en: "Hello! I'm your PropertyGenius AI Assistant. Ask me about your properties, tenants, tasks, expenses, or workflows- or ask me to create anything you need.",
      he: 'שלום! אני עוזר ה-AI שלך. שאל אותי שאלות על הנכסים, הדיירים או התהליכים שלך באפליקציה!',
      ru: 'Здравствуйте! Я ваш ИИ-помощник PropertyGenius. Задайте мне вопросы о вашей недвижимости, арендаторах или рабочих процессах!',
      fr: 'Bonjour ! Je suis votre assistant IA PropertyGenius. Posez-moi des questions sur vos propriétés, locataires ou flux de travail !',
      zh: "您好！我是您的 PropertyGenius AI 助手。向我提问关于您的资产、租户或工作流程的问题！",
      ar: "مرحباً! أنا مساعد الذكاء الاصطناعي في PropertyGenius. اسألني عن عقاراتك أو مستأجريك أو مهامك أو مصاريفك أو اطلب مني إنشاء أي شيء تحتاجه."
    };
    return welcomeMap[l] || welcomeMap.en;
  };

  const getConnectionErrorMessage = (lang: string) => {
    const l = (lang === 'he' || lang === 'en' || lang === 'ru' || lang === 'fr' || lang === 'zh' || lang === 'ar') ? lang : 'en';
    const errMap: Record<string, string> = {
      en: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
      he: 'מצטער, נתקלתי בבעיית חיבור. אנא נסה שוב מאוחר יותר.',
      ru: 'Извините, сейчас у меня проблемы с подключением. Пожалуйста, попробуйте позже.',
      fr: 'Désolé, je rencontre des difficultés de connexion pour le moment. Veuillez réessayer plus tard.',
      zh: "抱歉，我现在遇到了连接问题。请稍后重试。",
      ar: "عذراً، أواجه صعوبة في الاتصال حالياً. يرجى المحاولة مرة أخرى لاحقاً."
    };
    return errMap[l] || errMap.en;
  };

  const [desktopChatMessages, setDesktopChatMessages] = useState<{ role: 'user' | 'assistant', text: string, actionGenerated?: any }[]>([]);

  useEffect(() => {
    if (desktopChatMessages.length === 0) {
      setDesktopChatMessages([
        { role: 'assistant', text: getWelcomeMessage(language) }
      ]);
    }
  }, [language]);

  const [desktopChatInput, setDesktopChatInput] = useState('');
  const [isDesktopChatLoading, setIsDesktopChatLoading] = useState(false);
  const desktopChatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (desktopChatScrollRef.current) {
      desktopChatScrollRef.current.scrollTop = desktopChatScrollRef.current.scrollHeight;
    }
  }, [desktopChatMessages]);

  const handleSendDesktopChat = async () => {
    if (!desktopChatInput.trim() || isDesktopChatLoading) return;

    if (onCheckToolUsage && !onCheckToolUsage('AI Chatbot')) {
      return;
    }

    const userMessage = desktopChatInput.trim();
    setDesktopChatInput('');
    setDesktopChatMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    logAnalyticsEvent('ai_chat_send', { messageLength: userMessage.length });
    setIsDesktopChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMessage,
          history: desktopChatMessages.slice(-10).map(m => ({ role: m.role, text: m.text })),
          context: {
            propertiesCount: properties.length,
            tenantsCount: tenants.length,
            contactsCount: contacts.length,
            properties: properties.map(p => ({
              id: p.id,
              name: p.name,
              status: p.status,
              type: p.type,
              address: p.address,
              tasksCount: p.tasks?.length || 0,
              billsCount: p.bills?.length || 0,
              contactsCount: p.contacts?.length || 0
            }))
          }
        })
      });

      const data = await response.json();
      
      let finalMessageText = data.text || '';
      let generatedAction = data.action || null;

      // If there is an action such as create_property, execute it!
      if (generatedAction && generatedAction.type === 'create_property') {
        const d = generatedAction.data || {};
        console.log("[Client] Desktop Chat: Processing create_property action data:", d);
        
        const cleanString = (val?: any): string => {
          if (!val) return '';
          return String(val).replace(/^['"\s]+|['"\s]+$/g, '').trim();
        };

        const cleanAddress = (addr: string): string => {
          if (!addr) return '';
          return cleanString(addr);
        };

        const cleanImageUrl = (url?: any): string | null => {
          if (!url) return null;
          let cleaned = cleanString(url);
          if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://') && !cleaned.startsWith('data:image/')) {
            if (cleaned.includes('.')) {
              if (cleaned.startsWith('//')) {
                cleaned = 'https:' + cleaned;
              } else {
                cleaned = 'https://' + cleaned;
              }
            } else {
              return null;
            }
          }
          return cleaned;
        };

        const cleanKeyboxPin = (pin?: any): string => {
          if (!pin) return '';
          const match = String(pin).match(/\d{4}/);
          if (match) return match[0];
          return '';
        };

        const normalizeType = (t?: string): string => {
          if (!t) return 'apartment';
          const lower = cleanString(t).toLowerCase();
          if (lower === 'condo' || lower === 'condominium') return 'condo';
          if (lower === 'apartment' || lower === 'flat' || lower === 'unit') return 'apartment';
          if (lower === 'house' || lower === 'villa' || lower === 'home') return 'house';
          if (lower === 'office') return 'office';
          if (lower === 'store' || lower === 'shop') return 'store';
          if (lower === 'storage') return 'storage';
          if (lower === 'land') return 'land';
          
          const validTypes = ['apartment', 'house', 'office', 'store', 'storage', 'condo', 'land'];
          for (const vt of validTypes) {
            if (lower.includes(vt)) return vt;
          }
          return 'apartment';
        };

        const normalizeStatus = (s?: string): string => {
          if (!s) return 'planning';
          const lower = cleanString(s).toLowerCase();
          if (lower.includes('planning') || lower.includes('plan')) return 'planning';
          if (lower.includes('work') || lower.includes('renov') || lower.includes('progress') || lower.includes('maintenance')) return 'work';
          if (lower.includes('ready') || lower.includes('leas') || lower.includes('available') || lower.includes('done') || lower.includes('complete')) return 'ready';
          return 'planning';
        };

        const normalizeCurrency = (c?: string): string => {
          if (!c) return 'USD ($)';
          const upper = cleanString(c).toUpperCase();
          if (upper.includes('USD') || upper === '$') return 'USD ($)';
          if (upper.includes('EUR') || upper === '€') return 'EUR (€)';
          if (upper.includes('GBP') || upper === '£') return 'GBP (£)';
          if (upper.includes('ILS') || upper === '₪' || upper.includes('SHEKEL')) return 'ILS (₪)';
          if (upper.includes('JPY') || upper === '¥') return 'JPY (¥)';
          if (upper.includes('GEL') || upper === '₾') return 'GEL (₾)';
          return cleanString(c);
        };

        const nameVal = cleanString(d.name || d.propertyName || d.property_name || d.title || '');
        const addressVal = cleanAddress(d.address || d.location || d.locationDetails || d.location_details || d.location_details_field || '');
        const typeVal = d.type || d.propertyType || d.property_type || d.property_type_field || '';
        const statusVal = d.status || d.propertyStatus || d.property_status || d.current_status || '';
        const currencyVal = d.currency || d.propertyCurrency || d.property_currency || d.currency_field || '';
        const imageVal = cleanImageUrl(d.image || d.image_url || d.imageUrl || d.propertyProfile || d.property_profile || d.property_profile_field || d.profile_image || d.profileImage);
        const keyboxPinVal = cleanKeyboxPin(d.keyboxPin || d.keybox_pin || d.pin || d.pinCode || d.pin_code || d.keybox_4_digits_pin);

        const newProperty: Property = {
          id: 'prop-' + Date.now(),
          name: nameVal,
          address: addressVal,
          type: normalizeType(typeVal),
          status: normalizeStatus(statusVal),
          currency: normalizeCurrency(currencyVal),
          image: imageVal,
          keyboxPin: keyboxPinVal || undefined,
          ownerId: auth?.currentUser?.uid || '',
          milestones: [],
          tasks: [],
          bills: [],
          contacts: []
        };
        
        // Save the new property locally and firestore-wise with navigation bypass
        onSaveProperty?.(newProperty, true);
        
        // Highlight action in the assist message payload
        generatedAction.createdProperty = newProperty;
      }

      // Execute update_property action
      if (generatedAction && generatedAction.type === 'update_property') {
        const d = generatedAction.data || {};
        console.log("[Client] Desktop Chat: Processing update_property action data:", d);
        
        const cleanString = (val?: any): string => {
          if (!val) return '';
          return String(val).replace(/^['"\s]+|['"\s]+$/g, '').trim();
        };

        const cleanAddress = (addr: string): string => {
          if (!addr) return '';
          return cleanString(addr);
        };

        const cleanImageUrl = (url?: any): string | null => {
          if (!url) return null;
          const str = String(url).trim();
          const urlMatch = str.match(/(https?:\/\/[^\s'")\])]+|data:image\/[^\s'")\])]+)/i);
          if (urlMatch) {
            return urlMatch[0];
          }
          let cleaned = str.replace(/^['"\s]+|['"\s]+$/g, '').trim();
          if (cleaned.includes('.')) {
            if (cleaned.startsWith('//')) {
              return 'https:' + cleaned;
            }
            return 'https://' + cleaned;
          }
          return null;
        };

        const cleanKeyboxPin = (pin?: any): string => {
          if (!pin) return '';
          const match = String(pin).match(/\d{4}/);
          if (match) return match[0];
          return '';
        };

        const normalizeType = (t?: string): string => {
          if (!t) return 'apartment';
          const lower = cleanString(t).toLowerCase();
          if (lower === 'condo' || lower === 'condominium') return 'condo';
          if (lower === 'apartment' || lower === 'flat' || lower === 'unit') return 'apartment';
          if (lower === 'house' || lower === 'villa' || lower === 'home') return 'house';
          if (lower === 'office') return 'office';
          if (lower === 'store' || lower === 'shop') return 'store';
          if (lower === 'storage') return 'storage';
          if (lower === 'land') return 'land';
          
          const validTypes = ['apartment', 'house', 'office', 'store', 'storage', 'condo', 'land'];
          for (const vt of validTypes) {
            if (lower.includes(vt)) return vt;
          }
          return 'apartment';
        };

        const normalizeStatus = (s?: string): string => {
          if (!s) return 'planning';
          const lower = cleanString(s).toLowerCase();
          if (lower.includes('planning') || lower.includes('plan')) return 'planning';
          if (lower.includes('work') || lower.includes('renov') || lower.includes('progress') || lower.includes('maintenance')) return 'work';
          if (lower.includes('ready') || lower.includes('leas') || lower.includes('rent') || lower.includes('active') || lower.includes('available') || lower.includes('done') || lower.includes('complete')) return 'ready';
          return 'planning';
        };

        const normalizeCurrency = (c?: string): string => {
          if (!c) return 'USD ($)';
          const upper = cleanString(c).toUpperCase();
          if (upper.includes('USD') || upper === '$') return 'USD ($)';
          if (upper.includes('EUR') || upper === '€') return 'EUR (€)';
          if (upper.includes('GBP') || upper === '£') return 'GBP (£)';
          if (upper.includes('ILS') || upper === '₪' || upper.includes('SHEKEL')) return 'ILS (₪)';
          if (upper.includes('JPY') || upper === '¥') return 'JPY (¥)';
          if (upper.includes('GEL') || upper === '₾') return 'GEL (₾)';
          return cleanString(c);
        };

        const getAliasedValue = (obj: any, keys: string[]) => {
          for (const key of keys) {
            if (obj[key] !== undefined) {
              return obj[key];
            }
          }
          return undefined;
        };

        const propertyId = d.propertyId || d.id || '';
        
        const rawName = getAliasedValue(d, ['name', 'propertyName', 'property_name', 'title']);
        const nameVal = rawName !== undefined ? cleanString(rawName) : undefined;

        const rawAddress = getAliasedValue(d, ['address', 'location', 'locationDetails', 'location_details', 'location_details_field']);
        const addressVal = rawAddress !== undefined ? cleanAddress(rawAddress) : undefined;

        const rawType = getAliasedValue(d, ['type', 'propertyType', 'property_type', 'property_type_field']);
        const typeVal = rawType !== undefined ? normalizeType(rawType) : undefined;

        const rawStatus = getAliasedValue(d, ['status', 'propertyStatus', 'property_status', 'current_status']);
        const statusVal = rawStatus !== undefined ? normalizeStatus(rawStatus) : undefined;

        const rawCurrency = getAliasedValue(d, ['currency', 'propertyCurrency', 'property_currency', 'currency_field']);
        const currencyVal = rawCurrency !== undefined ? normalizeCurrency(rawCurrency) : undefined;

        const rawImage = getAliasedValue(d, ['image', 'image_url', 'imageUrl', 'propertyProfile', 'property_profile', 'property_profile_field', 'profile_image', 'profileImage']);
        const imageVal = rawImage !== undefined ? cleanImageUrl(rawImage) : undefined;

        const rawKeyboxPin = getAliasedValue(d, ['keyboxPin', 'keybox_pin', 'pin', 'pinCode', 'pin_code', 'keybox_4_digits_pin']);
        const keyboxPinVal = rawKeyboxPin !== undefined ? cleanKeyboxPin(rawKeyboxPin) : undefined;

        const findProperty = (idOrName: string) => {
          const target = String(idOrName || '').toLowerCase().trim();
          if (!target) return null;
          let found = properties.find(p => p.id === idOrName);
          if (found) return found;
          found = properties.find(p => p.name.toLowerCase().trim() === target);
          if (found) return found;
          found = properties.find(p => p.name.toLowerCase().includes(target) || target.includes(p.name.toLowerCase()));
          if (found) return found;
          const targetWords = target.split(/[\s,.-]+/).filter(w => w.length > 2);
          if (targetWords.length > 0) {
            found = properties.find(p => {
              const pNameLower = p.name.toLowerCase();
              return targetWords.every(word => pNameLower.includes(word));
            });
            if (found) return found;
          }
          return null;
        };

        const property = findProperty(propertyId);
        if (property) {
          const updatedProperty: Property = {
            ...property,
            name: nameVal !== undefined ? nameVal : property.name,
            address: addressVal !== undefined ? addressVal : property.address,
            type: typeVal !== undefined ? typeVal : property.type,
            status: statusVal !== undefined ? statusVal : property.status,
            currency: currencyVal !== undefined ? currencyVal : (property.currency || 'USD ($)'),
            image: imageVal !== undefined ? imageVal : property.image,
            keyboxPin: keyboxPinVal !== undefined ? (keyboxPinVal || undefined) : property.keyboxPin,
          };

          onSaveProperty?.(updatedProperty, true);
          generatedAction.updatedProperty = updatedProperty;
        }
      }

      // Execute create_task action
      if (generatedAction && generatedAction.type === 'create_task') {
        const { propertyId, title, priority, dueDate, phase } = generatedAction.data;
        
        const property = properties.find(p => p.id === propertyId || p.name.toLowerCase().includes(String(propertyId).toLowerCase()));
        if (property) {
          const newTask: MilestoneTask = {
            id: 'task-' + Date.now(),
            name: title,
            notes: priority ? `Priority: ${priority}` : '',
            reminderDate: null,
            dueDate: dueDate ? new Date(dueDate) : null,
            completed: false,
            phase: phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning')
          };
          
          const updatedTasks = [...(property.tasks || []), newTask];
          const updatedProperty = { ...property, tasks: updatedTasks };
          
          onSaveProperty?.(updatedProperty, true);
          generatedAction.createdTask = newTask;
          generatedAction.targetProperty = property;
        }
      }

      // Execute create_milestone action
      if (generatedAction && generatedAction.type === 'create_milestone') {
        const { propertyId, title, dueDate, phase, amount, category } = generatedAction.data;
        
        const property = properties.find(p => p.id === propertyId || p.name.toLowerCase().includes(String(propertyId).toLowerCase()));
        if (property) {
          const newMilestone: Milestone = {
            id: 'ms-' + Date.now(),
            name: title,
            notes: category ? `Category: ${category}. Estimated cost: ${amount || 0}` : '',
            date: dueDate ? new Date(dueDate) : new Date(),
            documents: [],
            images: [],
            tasks: [],
            expenses: amount ? [{
              id: 'exp-' + Date.now(),
              name: 'Estimated Budget',
              amount: Number(amount),
              details: category || 'General',
              date: dueDate || new Date().toISOString().split('T')[0]
            }] : [],
            contacts: [],
            reminders: [],
            selectedContactIds: [],
            phase: phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning')
          };
          
          const updatedMilestones = [...(property.milestones || []), newMilestone];
          const updatedProperty = { ...property, milestones: updatedMilestones };
          
          onSaveProperty?.(updatedProperty, true);
          generatedAction.createdMilestone = newMilestone;
          generatedAction.targetProperty = property;
        }
      }

      // Execute create_bill action
      if (generatedAction && generatedAction.type === 'create_bill') {
        const { propertyId, name, amount, date, status, category, phase } = generatedAction.data;
        
        const property = properties.find(p => p.id === propertyId || p.name.toLowerCase().includes(String(propertyId).toLowerCase()));
        if (property) {
          const newBill: Bill = {
            id: 'bill-' + Date.now(),
            propertyId: property.id,
            name: name,
            amount: Number(amount) || 0,
            date: date || new Date().toISOString().split('T')[0],
            status: (status === 'Paid' || status === 'paid') ? 'Paid' : 'Pending',
            category: category || 'Utility',
            phase: phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning'),
            attachments: []
          };
          
          const updatedBills = [...(property.bills || []), newBill];
          const updatedProperty = { ...property, bills: updatedBills };
          
          onSaveProperty?.(updatedProperty, true);
          generatedAction.createdBill = newBill;
          generatedAction.targetProperty = property;
        }
      }

      // Execute create_tenant action
      if (generatedAction && generatedAction.type === 'create_tenant') {
        const { propertyId, firstName, lastName, email, phone, rentAmount, leaseStart, leaseEnd } = generatedAction.data;
        
        const property = properties.find(p => p.id === propertyId || p.name.toLowerCase().includes(String(propertyId).toLowerCase()));
        if (property && onSaveTenant) {
          const newTenant: Tenant = {
            id: 'tenant-' + Date.now(),
            propertyId: property.id,
            firstName: firstName,
            lastName: lastName,
            email: email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
            phone: phone || '+1 (555) 0199',
            address: property.address,
            notes: 'Added via AI Chat',
            title: `${firstName} ${lastName}`,
            startDate: leaseStart || new Date().toISOString().split('T')[0],
            endDate: leaseEnd || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            bookingSource: 'AI Assistant',
            paymentFrequency: 'Monthly',
            recurringDate: '1',
            amount: String(rentAmount || 1200),
            paymentMethod: 'Bank',
            image: null,
            addToContacts: true,
            files: []
          };
          
          onSaveTenant?.(newTenant);
          generatedAction.createdTenant = newTenant;
          generatedAction.targetProperty = property;
        }
      }

      setDesktopChatMessages(prev => [...prev, { 
        role: 'assistant', 
        text: finalMessageText, 
        actionGenerated: generatedAction 
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setDesktopChatMessages(prev => [...prev, { role: 'assistant', text: getConnectionErrorMessage(language) }]);
    } finally {
      setIsDesktopChatLoading(false);
    }
  };

  return (
    <>
      {/* MOBILE & TABLET LAYOUT (<lg) — Unaltered, highly polished */}
      <div className={`lg:hidden h-full overflow-y-auto ${theme === 'light' ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#dce5da]'} pb-32 no-scrollbar`}>
        <header className={`fixed top-0 left-0 right-0 ${theme === 'light' ? 'bg-white/90 border-[#d1dbd2]' : 'bg-[#0e150f]/80 border-[#3d4a3e]/30'} backdrop-blur-md border-b h-16 flex items-center justify-center px-6 z-50`}>
          <button 
            onClick={() => onNavigate('dashboard', 'push_back')}
            className={`absolute left-6 ${theme === 'light' ? 'text-[#129c47] hover:bg-[#f0f4f0]' : 'text-[#2ECC71] hover:bg-[#1a211b]'} p-2 rounded-full transition-colors active:scale-95`}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-2">
            <Wrench size={20} className={theme === 'light' ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
            <h1 className={`text-xl font-bold ${theme === 'light' ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{t.tools.title}</h1>
          </div>
        </header>
    
        <main className="mt-20 px-6 max-w-5xl mx-auto space-y-6">
          {/* Main Card */}
          <section 
            onClick={() => handleOpenPortfolioAssistant()}
            className={`relative ${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-gradient-to-br from-[#1a211b] to-[#0e150f] border-[#2ecc71]/30'} border rounded-[32px] p-8 overflow-hidden group cursor-pointer active:scale-[0.98] transition-all`}
          >
            <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
              <Sparkles size={120} className={theme === 'light' ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
            </div>
            
            <div className="relative z-10 space-y-4">
              <div className={`inline-flex items-center gap-2 ${theme === 'light' ? 'bg-[#129c47]/10 border-[#129c47]/20 text-[#129c47]' : 'bg-[#2ecc71]/10 border-[#2ecc71]/20 text-[#2ecc71]'} px-3 py-1 rounded-full border`}>
                <div className={`w-1.5 h-1.5 rounded-full ${theme === 'light' ? 'bg-[#129c47]' : 'bg-[#2ecc71]'} animate-pulse`} />
                <span className="text-[10px] font-black tracking-widest uppercase">
                  {language === 'he' ? 'סוכן מבוסס AI' : language === 'ar' ? 'وكيل ذكاء اصطناعي' : 'AI Powered Agent'}
                </span>
              </div>
              
              <div>
                <h2 className={`text-3xl font-black ${theme === 'light' ? 'text-[#0f1811]' : 'text-white'} leading-tight`}>{t.tools.aiAssistantTitle}</h2>
                <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-sm mt-2 max-w-[200px]`}>{t.tools.aiAssistantSubtitle}</p>
              </div>
              
              <button className={`flex items-center gap-2 font-bold text-sm ${theme === 'light' ? 'bg-[#129c47] text-white shadow-md shadow-[#129c47]/20' : 'bg-[#2ecc71] text-white shadow-lg shadow-[#2ecc71]/20'} px-6 py-3 rounded-2xl mt-4`}>
                {t.tools.getInsights} <ArrowRight size={18} className="rtl:rotate-180" />
              </button>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-4">
             {/* 0. Files Manager (First Item before Calculator) */}
             <BentoTile 
               color="#2ecc71" 
               title={t.filesManager?.title || (language === 'he' ? "ניהול קבצים" : language === 'ar' ? "مدير الملفات" : "Files Manager")} 
               subtitle={language === 'he' ? "כל המסמכים והתמונות" : language === 'ar' ? "مستودع موحد للمستندات والصور" : "Unified documents repository"} 
               icon={<FolderOpen size={24} />} 
               onClick={() => onOpenFilesManager?.()}
             />
             {/* 1. Calculator */}
             <BentoTile 
               color="#ba1a1a" 
               title={t.tools.standardCalc || (language === 'he' ? "מחשבון" : language === 'ar' ? "آلة حاسبة" : "Calculator")} 
               subtitle={language === 'he' ? "חישובים מהירים" : language === 'ar' ? "حسابات مالية سريعة" : "Quick calculations"} 
               icon={<Calculator size={24} />} 
               onClick={() => setIsCalculatorOpen(true)}
             />
             {/* 2. Converters */}
             <BentoTile 
               color="#32c8a7" 
               title={language === 'he' ? "ממירים" : language === 'ar' ? "أدوات التحويل" : "Converters"} 
               subtitle={language === 'he' ? "ממירי מטבע ויחידות מידה" : language === 'ar' ? "محول العملات والوحدات" : "Currency & Units"} 
               icon={<Coins size={24} />} 
               onClick={() => setIsCurrencyOpen(true)}
             />
             {/* 3. Mortgage Estimator */}
             <BentoTile 
               color="#32c8a7" 
               title={t.tools.mortgageCalc || (language === 'he' ? "אומדן משכנתא" : language === 'ar' ? "تقدير الرهن العقاري" : "Mortgage Estimator")} 
               subtitle={language === 'he' ? "הערכות החזר משכנתא" : language === 'ar' ? "تقديرات القروض والأقساط" : "Loan estimates"} 
               icon={<HomeIcon size={24} />} 
               onClick={() => setIsMortgageOpen(true)}
             />
             {/* 4. ROI Prediction */}
             <BentoTile 
               color="#32c8a7" 
               title={t.tools.investmentROI || (language === 'he' ? "תחזית תשואה ROI" : language === 'ar' ? "توقعات العائد على الاستثمار" : "ROI Prediction")} 
               subtitle={language === 'he' ? "תחזית ביצועי נכסים" : language === 'ar' ? "توقعات أداء الأصول" : "ROI Prediction"} 
               icon={<TrendingUp size={24} />} 
               onClick={() => setIsInvestmentOpen(true)}
             />
             {/* 5. Yield Calculator */}
             <BentoTile 
               color="#ba1a1a" 
               title={t.tools.yieldCalc || (language === 'he' ? "מחשבון תשואה" : language === 'ar' ? "حاسبة العائد" : "Yield Calculator")} 
               subtitle={language === 'he' ? "מחשבון רווחים" : language === 'ar' ? "حساب الأرباح والعوائد" : "Profit calculator"} 
               icon={<Percent size={24} />} 
               onClick={() => setIsYieldOpen(true)}
             />
             {/* 6. Smart Docs */}
             <BentoTile 
               color="#ffb961" 
               title={t.tools.smartDocs || (language === 'he' ? "מסמכים חכמים" : language === 'ar' ? "المستندات الذكية" : "Smart Docs")} 
               subtitle={language === 'he' ? "ניתוח חוזים מבוסס AI" : language === 'ar' ? "تحليل العقود بالذكاء الاصطناعي" : "AI Contract Analysis"} 
               icon={<ClipboardList size={24} />} 
               badge={language === 'ar' ? "دقة 99%" : "99%"}
               onClick={() => setIsSmartDocsOpen(true)}
             />
             {/* 7. Contract Generator */}
             <BentoTile 
               color="#1abc9c" 
               title={language === 'he' ? 'מחולל חוזים' : language === 'ar' ? 'منشئ العقود' : 'Contract Generator'} 
               subtitle={language === 'he' ? 'הסכמים משפטיים חכמים' : language === 'ar' ? 'عقود قانونية ذكية' : 'Smart Legal Contracts'} 
               icon={<FileSignature size={24} />} 
               badge={language === 'he' ? 'מהיר' : language === 'ar' ? 'سريع' : 'FAST'}
               onClick={() => setIsContractGeneratorOpen(true)}
             />
             {/* 8. Profit & Loss Report */}
             <BentoTile 
               color="#2ecc71" 
               title={language === 'he' ? 'דוח רווח והפסד (P&L)' : language === 'ar' ? 'تقرير الأرباح والخسائر' : 'Profit & Loss Report'} 
               subtitle={language === 'he' ? 'הפקת דוח מס' : language === 'ar' ? 'تقرير محاسبي معتمد' : 'CPA Report'} 
               icon={<FileSpreadsheet size={24} />} 
               onClick={onOpenPLReport}
             />
             {/* 9. Services Search */}
             <BentoTile 
               color="#3498db" 
               title={t.tools.servicesSearch || (language === 'he' ? "חיפוש שירותים" : language === 'ar' ? "رادار الخدمات" : "Services Search")} 
               subtitle={language === 'he' ? "בעלי מקצוע ושירותים בסביבתך" : language === 'ar' ? "محترفون וخدمات في منطقتك" : "Services around you"} 
               icon={<Search size={24} />} 
               onClick={() => setIsServicesSearchOpen(true)}
             />
             {/* 10. Tenants Radar */}
             <BentoTile 
               color="#e056fd" 
               title={language === 'he' ? 'רדאר שוכרים' : language === 'ar' ? 'رادار المستأجرين' : 'Tenants Radar'} 
               subtitle={language === 'he' ? 'איתור פלטפורמות פרסום' : language === 'ar' ? 'منصات تأجير العقارات' : 'Property Marketplaces Radar'} 
               icon={<Radar size={24} className="animate-pulse" />} 
               onClick={() => setIsTenantsRadarOpen(true)}
             />
             {/* 11. Street Explorer */}
             <BentoTile 
               color="#00c0ef" 
               title={language === 'he' ? 'סייר רחובות' : language === 'ar' ? 'مستكشف الشوارع' : 'Street Explorer'} 
               subtitle={language === 'he' ? 'סיור פנורמי וירטואלי 360°' : language === 'ar' ? 'استكشاف بانورامي تفاعلي 360°' : 'Interactive 360° View'} 
               icon={<Compass size={24} />} 
               badge="360°"
               onClick={() => setIsStreetExplorerOpen(true)}
             />
          </section>
        </main>

        <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
          <Navigation active="tools" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* DESKTOP SUITE LAYOUT (lg:block) — Pixel perfect match to design reference */}
      <div className={`hidden lg:block h-full w-full overflow-y-auto ${theme === 'light' ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0d120e] text-[#dce5da]'} px-12 py-8 pb-48 font-sans`}>
        {/* Header Actions & Profile line (Search removed) */}
        <div className="flex items-center justify-end gap-6 mb-8 select-none">
          <div className="flex items-center gap-4">
             <button 
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open_reminders_drawer'));
              }}
              data-desktop-bell="true"
              className={`w-11 h-11 ${theme === 'light' ? 'bg-white border-[#d1dbd2] text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#f0f4f0] shadow-sm' : 'bg-[#111813] border-[#1e2720]/80 text-[#869486] hover:text-[#2ece72] shadow-md'} border rounded-2xl flex items-center justify-center relative transition-all active:scale-95 cursor-pointer`}
            >
              <Bell size={18} />
              {activeAlertsCount > 0 && (
                <span className={`absolute bottom-1 right-1 ${theme === 'light' ? 'bg-[#129c47] text-white border-white' : 'bg-[#2ece72] text-[#0e1410] border-[#111813]'} text-[9.5px] font-black w-4 h-4 rounded-full flex items-center justify-center border shadow-sm select-none`}>
                  {activeAlertsCount}
                </span>
              )}
            </button>
            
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

        {/* Hero Card for AI Portfolio Assistant */}
        <section 
          onClick={() => handleOpenPortfolioAssistant()}
          className={`relative ${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#111813] border-[#2ece72]/30 shadow-2xl'} border rounded-[32px] p-10 overflow-hidden group cursor-pointer active:scale-[0.99] transition-all duration-300 mb-8 flex justify-between items-center`}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-[#2ece72]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

          <div className={`relative z-10 space-y-4 max-w-2xl ${isRTL ? 'text-right' : 'text-left'}`}>
            <span className={`inline-block ${theme === 'light' ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#1a2d1d] text-[#2ece72]'} text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase`}>
              {language === 'he' ? 'סוכן מבוסס AI' : language === 'ar' ? 'وكيل مدعوم بالذكاء الاصطناعي' : 'AI Powered Agent'}
            </span>
            <h2 className={`text-2xl font-extrabold ${theme === 'light' ? 'text-[#0f1811]' : 'text-white'} tracking-tight leading-tight select-none`}>
              {language === 'he' ? 'AI עוזר פורטפוליו' : language === 'ar' ? 'مساعد المحفظة الذكي' : 'AI Portfolio Assistant'}
            </h2>
            <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-sm font-medium leading-relaxed max-w-[620px] select-none mt-2`}>
              {language === 'he' 
                ? 'תובנות אסטרטגיות ואופטימיזציה בזמן אמת עבור כל תיק הנכסים שלך, באמצעות מודלים מתקדמים לחיזוי.' 
                : language === 'ar' 
                ? 'رؤى استراتيجية وتحسين فوري لمحفظتك العقارية بالكامل باستخدام نماذج تنبؤية متقدمة.' 
                : 'Strategic insights and real-time optimization for your entire property portfolio using advanced predictive modeling.'}
            </p>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                logAnalyticsEvent('click_cta_get_insights', { tool: 'portfolio_assistant' });
                handleOpenPortfolioAssistant();
              }}
              className={`flex items-center gap-2 ${theme === 'light' ? 'bg-[#129c47] text-white shadow-[#129c47]/20' : 'bg-[#2ece72] text-[#0e1410] shadow-[#2ece72]/10'} font-black text-xs uppercase tracking-widest hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all px-6 py-3.5 rounded-2xl shadow-xl mt-4 select-none`}
            >
              {language === 'he' ? 'קבל תובנות' : language === 'ar' ? 'الحصول على الرؤى' : 'Get Insights'} <ArrowRight size={16} className="rtl:rotate-180" />
            </button>
          </div>

          {/* SVG 4-Point Stars Matching Reference Image */}
          <div className="relative w-48 h-48 flex items-center justify-center select-none shrink-0 pointer-events-none mr-4">
            {/* Main Big Star */}
            <svg viewBox="0 0 200 200" className={`w-28 h-28 ${theme === 'light' ? 'text-[#129c47]' : 'text-[#2ece72]'} drop-shadow-[0_0_20px_rgba(46,204,113,0.3)] absolute left-0 animate-pulse duration-[3000ms]`} fill="currentColor">
              <path d="M 100 0 C 100 60 140 100 200 100 C 140 100 100 140 100 200 C 100 140 60 100 0 100 C 60 100 100 60 100 0 Z" />
            </svg>
            {/* Top Small Star */}
            <svg viewBox="0 0 200 200" className={`w-10 h-10 ${theme === 'light' ? 'text-[#129c47]' : 'text-[#2ece72]'} drop-shadow-[0_0_10px_rgba(46,204,113,0.3)] absolute top-2 right-4`} fill="currentColor">
              <path d="M 100 0 C 100 60 140 100 200 100 C 140 100 100 140 100 200 C 100 140 60 100 0 100 C 60 100 100 60 100 0 Z" />
            </svg>
            {/* Bottom Small Star */}
            <svg viewBox="0 0 200 200" className={`w-10 h-10 ${theme === 'light' ? 'text-[#129c47]' : 'text-[#2ece72]'} drop-shadow-[0_0_10px_rgba(46,204,113,0.3)] absolute bottom-4 right-2`} fill="currentColor">
              <path d="M 100 0 C 100 60 140 100 200 100 C 140 100 100 140 100 200 C 100 140 60 100 0 100 C 60 100 100 60 100 0 Z" />
            </svg>
          </div>
        </section>

        {/* Premium Bento Grid - Row 1 (4 Columns) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Files Manager Card (Before Calculator) */}
          <div 
            onClick={() => onOpenFilesManager?.()}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#2ecc71]/10 text-[#2ecc71] rounded-xl flex items-center justify-center group-hover:bg-[#2ecc71]/20 transition-colors">
              <FolderOpen size={22} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {t.filesManager?.title || (language === 'he' ? "ניהול קבצים" : language === 'ar' ? "مدير الملفات" : "Files Manager")}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "מאגר מסמכים ותמונות מאוחד" : language === 'ar' ? "مستودع موحد للمستندات والصور" : "All documents & images repository"}
              </p>
            </div>
          </div>

          {/* Calculator Card */}
          <div 
            onClick={() => setIsCalculatorOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#ba1a1a]/10 text-[#ba1a1a] rounded-xl flex items-center justify-center group-hover:bg-[#ba1a1a]/20 transition-colors">
              <Calculator size={22} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "מחשבון" : language === 'ar' ? "آلة حاسبة" : "Calculator"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "חישובים פיננסיים מהירים" : language === 'ar' ? "حسابات مالية سريعة" : "Quick financial calculations"}
              </p>
            </div>
          </div>

          {/* Currency Converter Card */}
          <div 
            onClick={() => setIsCurrencyOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#32c8a7]/10 text-[#32c8a7] rounded-xl flex items-center justify-center group-hover:bg-[#32c8a7]/20 transition-colors">
              <Coins size={22} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "כלי המרה" : language === 'ar' ? "أدوات التحويل" : "Converter Tools"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "ממירי מטבע ויחידות מידה" : language === 'ar' ? "محول العملات والوحدات" : "Currency & Units"}
              </p>
            </div>
          </div>

          {/* ROI Prediction Card */}
          <div 
            onClick={() => setIsInvestmentOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group animate-[fadeIn_0.5s]`}
          >
            <div className="w-11 h-11 bg-[#5cdbba]/10 text-[#5cdbba] rounded-xl flex items-center justify-center group-hover:bg-[#5cdbba]/20 transition-colors">
              <LineChart size={22} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "תחזית תשואה ROI" : language === 'ar' ? "توقعات العائد على الاستثمار" : "ROI Prediction"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "תחזית ביצועי נכסים" : language === 'ar' ? "توقعات أداء الأصول" : "Forecast asset performance"}
              </p>
            </div>
          </div>

          {/* Mortgage Estimator Card */}
          <div 
            onClick={() => setIsMortgageOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#b06cf5]/10 text-[#b06cf5] rounded-xl flex items-center justify-center group-hover:bg-[#b06cf5]/20 transition-colors">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "אומדן משכנתא" : language === 'ar' ? "تقدير الرهن العقاري" : "Mortgage Estimator"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1 font-sans`}>
                {language === 'he' ? "הערכות החזר משכנתא" : language === 'ar' ? "تقديرات القروض والأقساط" : "Loan estimates"}
              </p>
            </div>
          </div>

          {/* Yield Calculator */}
          <div 
            onClick={() => setIsYieldOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#f39c12]/10 text-[#f39c12] rounded-xl flex items-center justify-center group-hover:bg-[#f39c12]/20 transition-colors">
              <Percent size={20} className="scale-90" />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "מחשבון תשואה" : language === 'ar' ? "حاسبة العائد" : "Yield Calculator"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1 font-sans`}>
                {language === 'he' ? "מחשבון רווחים והחזר" : language === 'ar' ? "حساب الأرباح والعوائد" : "Profit calculator"}
              </p>
            </div>
          </div>

          {/* Smart Docs */}
          <div 
            onClick={() => setIsSmartDocsOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none relative overflow-hidden ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 bg-[#e67e22]/10 text-[#e67e22] rounded-xl flex items-center justify-center group-hover:bg-[#e67e22]/20 transition-colors">
                <ClipboardList size={20} />
              </div>
              <span className="bg-[#e67e22]/10 text-[#e67e22] border border-[#e67e22]/20 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest leading-none">
                {language === 'ar' ? 'دقة 99%' : language === 'he' ? '99% דיוק' : '99% ACCURACY'}
              </span>
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "מסמכים חכמים" : language === 'ar' ? "المستندات الذكية" : "Smart Docs"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "ניתוח חוזים מבוסס AI" : language === 'ar' ? "تحليل العقود بالذكاء الاصطناعي" : "AI Contract Analysis"}
              </p>
            </div>
          </div>

          {/* Contract Generator */}
          <div 
            onClick={() => setIsContractGeneratorOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none relative overflow-hidden ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 bg-[#1abc9c]/10 text-[#1abc9c] rounded-xl flex items-center justify-center group-hover:bg-[#1abc9c]/20 transition-colors">
                <FileSignature size={20} />
              </div>
              <span className="bg-[#1abc9c]/10 text-[#1abc9c] border border-[#1abc9c]/20 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest leading-none">
                {language === 'he' ? 'מהיר ומאובטח' : language === 'ar' ? 'سريع وآمن' : 'FAST & SECURE'}
              </span>
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? 'מחולל חוזים' : language === 'ar' ? 'منشئ العقود' : 'Contract Generator'}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? 'הפקת הסכמים חוקיים' : language === 'ar' ? 'عقود قانونية ذكية' : 'Smart Legal Contracts'}
              </p>
            </div>
          </div>

          {/* Profit & Loss Tax Report */}
          <div 
            onClick={() => {
              logAnalyticsEvent('open_pl_report', { tool: 'pl_report' });
              onOpenPLReport?.();
            }}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#2ece72]/10 text-[#2ece72] rounded-xl flex items-center justify-center group-hover:bg-[#2ece72]/20 transition-colors">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "דוח רווח והפסד" : language === 'ar' ? "تقرير الأرباح والخسائر" : "P&L Report"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1 font-sans`}>
                {language === 'he' ? "ייצוא דוח CPA תקני" : language === 'ar' ? "تقرير محاسبي معتمد" : "CPA Report"}
              </p>
            </div>
          </div>

          {/* Services Search Card */}
          <div 
            onClick={() => setIsServicesSearchOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#3498db]/10 text-[#3498db] rounded-xl flex items-center justify-center group-hover:bg-[#3498db]/20 transition-colors">
              <Search size={20} />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "חיפוש שירותים" : language === 'ar' ? "رادار الخدمات" : "Services Search"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "בעלי מקצוע ושירותים בסביבתך" : language === 'ar' ? "محترفون وخدمات في منطقتك" : "Services around you"}
              </p>
            </div>
          </div>

          {/* Tenants Radar Card */}
          <div 
            onClick={() => setIsTenantsRadarOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#129c47]' : 'bg-[#111813] border-[#2ece72]/30'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="w-11 h-11 bg-[#e056fd]/10 text-[#e056fd] rounded-xl flex items-center justify-center group-hover:bg-[#e056fd]/20 transition-colors">
              <Radar size={20} className="animate-pulse" />
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#129c47]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "רדאר שוכרים" : language === 'ar' ? "رادار المستأجرين" : "Tenants Radar"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "איתור פלטפורמות פרסום" : language === 'ar' ? "منصات تأجير العقارات" : "Property Marketplaces Radar"}
              </p>
            </div>
          </div>

          {/* Street Explorer Card */}
          <div 
            onClick={() => setIsStreetExplorerOpen(true)}
            className={`${theme === 'light' ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#00c0ef]' : 'bg-[#111813] border-[#2ece72]/30 hover:border-[#00c0ef]/60'} border p-6 rounded-[32px] h-[190px] flex flex-col justify-between hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none ${isRTL ? 'text-right' : 'text-left'} group`}
          >
            <div className="flex justify-between items-start">
              <div className="w-11 h-11 bg-[#00c0ef]/10 text-[#00c0ef] rounded-xl flex items-center justify-center group-hover:bg-[#00c0ef]/20 transition-colors">
                <Compass size={22} className="group-hover:rotate-45 transition-transform duration-300" />
              </div>
              <span className="bg-[#00c0ef]/10 text-[#00c0ef] border border-[#00c0ef]/20 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest leading-none">
                {language === 'ar' ? 'عرض 360°' : '360° VIEW'}
              </span>
            </div>
            <div>
              <h3 className={`${theme === 'light' ? 'text-[#0f1811] group-hover:text-[#00c0ef]' : 'text-white'} text-base font-extrabold font-sans transition-colors`}>
                {language === 'he' ? "סייר רחובות" : language === 'ar' ? "مستكشف الشوارع" : "Street Explorer"}
              </h3>
              <p className={`${theme === 'light' ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-xs font-semibold mt-1`}>
                {language === 'he' ? "סיור פנורמי וירטואלי 360°" : language === 'ar' ? "استكشاف بانورامي تفاعلي 360°" : "Interactive 360° Panoramic View"}
              </p>
            </div>
          </div>
        </section>


      </div>

      <CalculatorDrawer isOpen={isCalculatorOpen} onClose={() => setIsCalculatorOpen(false)} />
      <CurrencyDrawer isOpen={isCurrencyOpen} onClose={() => setIsCurrencyOpen(false)} />
      <YieldDrawer 
        isOpen={isYieldOpen} 
        onClose={() => setIsYieldOpen(false)} 
        onOpenCurrency={() => { setIsYieldOpen(false); setIsCurrencyOpen(true); }}
      />
      <MortgageDrawer isOpen={isMortgageOpen} onClose={() => setIsMortgageOpen(false)} />
      <InvestmentDrawer isOpen={isInvestmentOpen} onClose={() => setIsInvestmentOpen(false)} properties={properties} />
      <SmartDocsDrawer isOpen={isSmartDocsOpen} onClose={() => setIsSmartDocsOpen(false)} language={language} theme={theme} />
      <PredictionsDrawer isOpen={isPredictionsOpen} onClose={() => setIsPredictionsOpen(false)} properties={properties} />
      <AutoTaxDrawer isOpen={isAutoTaxOpen} onClose={() => setIsAutoTaxOpen(false)} />
      <ServicesSearchDrawer 
        isOpen={isServicesSearchOpen} 
        onClose={() => setIsServicesSearchOpen(false)} 
        initialSearchQuery={servicesQuery}
        defaultLocation={properties?.[0]?.address}
        isFromTools={true}
        onCheckToolUsage={onCheckToolUsage}
        userProfile={userProfile}
        isPro={isPro}
        onShowUpgrade={onShowUpgrade}
        onNavigate={onNavigate}
      />
      <PortfolioAssistantDrawer 
        isOpen={isPortfolioAssistantOpen} 
        onClose={() => setIsPortfolioAssistantOpen(false)} 
        properties={properties} 
        tenants={tenants} 
        onSaveProperty={onSaveProperty}
        onSelectProperty={onSelectProperty}
        onNavigate={onNavigate}
      />
      <ContractGeneratorDrawer isOpen={isContractGeneratorOpen} onClose={() => setIsContractGeneratorOpen(false)} />
      <TenantsRadarDrawer 
        isOpen={isTenantsRadarOpen} 
        onClose={() => setIsTenantsRadarOpen(false)} 
        properties={properties}
        userProfile={userProfile}
        onNavigate={onNavigate}
        onShowUpgrade={onShowUpgrade}
      />
      <StreetExplorerDrawer 
        isOpen={isStreetExplorerOpen} 
        onClose={() => setIsStreetExplorerOpen(false)} 
        properties={properties}
        userProfile={userProfile}
      />
    </>
  );
}


export default ToolsAIScreen;
export { ToolsAIScreen };
