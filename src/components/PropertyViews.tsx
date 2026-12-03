
import { 
  getPropertyCurrency, 
  getCountryFromString, 
  getPropertyCountry, 
  ExpenseStatisticsDrawer, 
  getItemCreationTime 
} from './PropertyScreens';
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
import { BlogArticle, PropertyPhaseTag } from '../data/blogData';
import { PhaseBlogCardsSection } from './PhaseBlogCardsSection';
import { formatToDDMMYYYY, getRecurringIntervalLabel, cleanAndParseAmount, parseCsvDate, parseCSVLine, getUniqueSuppliers, createNewSupplierFromCsv, validateAndParseCSV } from '../utils/csvHelpers';
import { getPredefinedCategoryLabel, PREDEFINED_PROFESSIONS_LIST, getPredefinedProfessionLabel, getProfessionIcon, getPredefinedCategories } from '../utils/categoryHelpers';
import { checkIsPremiumActive, getContactConnectedProperties, getTenantPayments, deduplicateTenants, getPropertyNetIncome, getBillOccurrences, getNextPaymentDate, parseFinancialDate, parseNumericAmount } from '../utils/tenantHelpers';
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
import { MobileAppNotificationBanner } from './MobileAppNotificationBanner';
import { OfflineNotificationBanner } from './OfflineNotificationBanner';
import { PLReportDrawer } from './PLReportDrawer';
import { Navigation, AIChatWidget, PropertyListItem, CurrencyFlag, YieldDrawer, CurrencyDrawer, CalculatorDrawer, GenericDrawer, InputGroup } from "./LegacyHelpers";
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from "../lib/avatar";
import { getContractTemplate } from '../services/contractTemplates';
import { getCachedContract, setCachedContract } from '../services/contractCache';
import { generateContractPDFBlob } from '../services/pdfService';
import { ContractPdfViewer } from './ContractPdfViewer';

function PropertyPhaseView({ property, viewPhase, onSetViewPhase, onNavigate, onDeleteMilestone, onEditMilestone, onAddMilestone, onViewMilestone, onUpdateProperty, onDeleteTask, onEditTask, onAddTask, onDeleteContact, onEditContact, globalContacts, onAddGlobalContact, onDeleteBill, onEditBill, onAddExpense, activeCategory, setActiveCategory, onAddContact, suppliers = [], setSuppliers, onDuplicateTask, onDuplicateBill, alertNavigationTarget, onClearAlertNavigationTarget, userProfile, onSelectBlogArticle }: { 
  property: Property, 
  viewPhase: 'planning' | 'work' | null,
  onSetViewPhase: (phase: 'planning' | 'work' | 'ready' | null) => void,
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onDeleteMilestone: (id: string) => void, 
  onEditMilestone: (m: Milestone) => void, 
  onAddMilestone: () => void,
  onViewMilestone: (m: Milestone) => void,
  onUpdateProperty: (p: Property, silent?: boolean) => void,
  onDeleteTask: (id: string) => void,
  onEditTask: (t: MilestoneTask) => void,
  onAddTask: () => void,
  onDeleteContact: (id: string) => void,
  onEditContact: (c: MilestoneContact) => void,
  globalContacts: MilestoneContact[],
  onAddGlobalContact: (c: MilestoneContact) => void,
  onDeleteBill: (id: string) => void,
  onEditBill: (b: Bill) => void,
  onAddExpense?: () => void,
  activeCategory: 'Milestones' | 'Tasks' | 'Expenses' | 'Contacts',
  setActiveCategory: (c: string) => void,
  onAddContact: () => void,
  suppliers?: SupplierService[],
  setSuppliers?: React.Dispatch<React.SetStateAction<SupplierService[]>>,
  onDuplicateTask?: (t: MilestoneTask) => void,
  onDuplicateBill?: (b: Bill) => void,
  alertNavigationTarget?: { type: string; id: string; timestamp: number } | null,
  onClearAlertNavigationTarget?: () => void,
  userProfile?: UserProfile,
  onSelectBlogArticle?: (article: BlogArticle) => void
}) {
  const { t, isRTL, language, theme, currencySymbol: globalCurrencySymbol } = useLanguage();
  const isLight = theme === 'light';
  const isPro = userProfile ? checkIsPremiumActive(userProfile) : false;
  const isAdVisible = !isPro && adService.isAdEligible();
  const currencySymbol = getPropertyCurrency(property, globalCurrencySymbol);
  const currentPhase = viewPhase || (property.status === 'work' ? 'work' : property.status === 'ready' ? 'work' : 'planning');
  const isPlanningPhase = currentPhase === 'planning';
  const isWorkPhase = currentPhase === 'work';
  const phaseTag: PropertyPhaseTag = isPlanningPhase ? 'PLAN' : 'WORK';
  
  // Tab/Category logic
  const [taskSortOrder, setTaskSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [expenseSortOrder, setExpenseSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  
  // CSV Import States
  const [csvResult, setCsvResult] = useState<CSVValidationResult | null>(null);
  const [isCsvReviewOpen, setIsCsvReviewOpen] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (message: string) => {
    setToastMessage(message);
  };
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const result = validateAndParseCSV(text, property.id, currentPhase, suppliers);
      if ('error' in result) {
        setCsvError(result.error);
        setCsvResult(null);
        setIsCsvReviewOpen(true);
      } else {
        setCsvResult(result);
        setCsvError(null);
        setIsCsvReviewOpen(true);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!csvResult || csvResult.validBills.length === 0) return;
    
    // Create new suppliers/services if not exist
    if (csvResult.newSuppliersToCreate && csvResult.newSuppliersToCreate.length > 0 && setSuppliers) {
      const newSeps = csvResult.newSuppliersToCreate.map(name => createNewSupplierFromCsv(name, property.id, language));
      setSuppliers(prev => [...prev, ...newSeps]);
    }

    const currentBills = property.bills || [];
    const updatedBills = [...currentBills, ...csvResult.validBills];
    onUpdateProperty({
      ...property,
      bills: updatedBills
    });
    setIsCsvReviewOpen(false);
    setCsvResult(null);
    setShowConfetti(true);
  };
  const [redirectDialog, setRedirectDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    buttonText: string;
    nextProperty: Property;
    nextPhase: 'work' | 'ready';
  } | null>(null);
  
  // Logic: 
  // 1. Planning screen: disabled if planningCompleted is true (except toggle)
  // 2. Work screen: blocked if planningCompleted is false. Disabled if workCompleted is true (except toggle)
  const isPlanningDisabled = isPlanningPhase && property.planningCompleted;
  const isWorkBlockedByPlanning = isWorkPhase && !property.planningCompleted;
  const isWorkDisabledByWorkCompleted = isWorkPhase && property.workCompleted;
  
  const isPhaseDisabled = isPlanningDisabled || isWorkBlockedByPlanning || isWorkDisabledByWorkCompleted;
  
  const phaseLabel = isPlanningPhase ? t.property.planningPhase : t.property.workPhase;

  // Filter milestones based on current phase being viewed
  const phaseMilestones = useMemo(() => {
    return (property.milestones || []).filter(m => m.phase === currentPhase);
  }, [property.milestones, currentPhase]);

  // Drag & drop states and handlers for Milestones
  const [draggedMilestoneId, setDraggedMilestoneId] = useState<string | null>(null);

  const handleMilestoneDragStart = (e: React.DragEvent, id: string) => {
    setDraggedMilestoneId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleMilestoneDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedMilestoneId === null || draggedMilestoneId === id) return;

    const milestones = property.milestones || [];
    const fromIndex = milestones.findIndex(m => m.id === draggedMilestoneId);
    const toIndex = milestones.findIndex(m => m.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(milestones);
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    onUpdateProperty({ ...property, milestones: reordered }, true);
  };

  const handleMilestoneDragEnd = () => {
    setDraggedMilestoneId(null);
  };

  const handleMilestoneMove = (id: string, direction: 'up' | 'down') => {
    const milestones = property.milestones || [];
    const index = milestones.findIndex(m => m.id === id);
    if (index === -1) return;

    const filteredIndex = phaseMilestones.findIndex(m => m.id === id);
    if (filteredIndex === -1) return;
    const nextFilteredIndex = direction === 'up' ? filteredIndex - 1 : filteredIndex + 1;
    if (nextFilteredIndex < 0 || nextFilteredIndex >= phaseMilestones.length) return;

    const nextId = phaseMilestones[nextFilteredIndex].id;
    const toIndex = milestones.findIndex(m => m.id === nextId);
    if (toIndex === -1) return;

    const reordered = Array.from(milestones);
    const [removed] = reordered.splice(index, 1);
    reordered.splice(toIndex, 0, removed);

    onUpdateProperty({ ...property, milestones: reordered }, true);
  };

  // Drag & drop states and handlers for Tasks
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const handleTaskDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleTaskDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedTaskId === null || draggedTaskId === id) return;

    const tasks = property.tasks || [];
    const fromIndex = tasks.findIndex(t => t.id === draggedTaskId);
    const toIndex = tasks.findIndex(t => t.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    onUpdateProperty({ ...property, tasks: reordered }, true);
  };

  const handleTaskDragEnd = () => {
    setDraggedTaskId(null);
  };

  const handleTaskMove = (id: string, direction: 'up' | 'down') => {
    const tasks = property.tasks || [];
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;

    const filtered = (property.tasks || []).filter(t => t.phase === currentPhase);
    const filteredIndex = filtered.findIndex(t => t.id === id);
    if (filteredIndex === -1) return;
    const nextFilteredIndex = direction === 'up' ? filteredIndex - 1 : filteredIndex + 1;
    if (nextFilteredIndex < 0 || nextFilteredIndex >= filtered.length) return;

    const nextId = filtered[nextFilteredIndex].id;
    const toIndex = tasks.findIndex(t => t.id === nextId);
    if (toIndex === -1) return;

    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(index, 1);
    reordered.splice(toIndex, 0, removed);

    onUpdateProperty({ ...property, tasks: reordered }, true);
  };

  const qMilestones = useMemo(() => {
    return {
      Q1: phaseMilestones.filter(m => { const mo = new Date(m.date).getMonth(); return mo >= 0 && mo <= 2; }),
      Q2: phaseMilestones.filter(m => { const mo = new Date(m.date).getMonth(); return mo >= 3 && mo <= 5; }),
      Q3: phaseMilestones.filter(m => { const mo = new Date(m.date).getMonth(); return mo >= 6 && mo <= 8; }),
      Q4: phaseMilestones.filter(m => { const mo = new Date(m.date).getMonth(); return mo >= 9 && mo <= 11; }),
    };
  }, [phaseMilestones]);

  const phaseTasks = useMemo(() => {
    return (property.tasks || []).filter(t => t.phase === currentPhase);
  }, [property.tasks, currentPhase]);

  const phaseBills = useMemo(() => {
    const directBills = (property.bills || []).filter(b => b.phase === currentPhase);
    const milestoneBills: Bill[] = [];
    (property.milestones || []).forEach(m => {
      const mPhase = m.phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning');
      if (mPhase === currentPhase && m.expenses && m.expenses.length > 0) {
        m.expenses.forEach(exp => {
          let formattedDate = exp.date;
          if (exp.date) {
            const parsed = parseFinancialDate(exp.date);
            if (parsed) {
              const yyyy = parsed.getFullYear();
              const mm = String(parsed.getMonth() + 1).padStart(2, '0');
              const dd = String(parsed.getDate()).padStart(2, '0');
              formattedDate = `${yyyy}-${mm}-${dd}`;
            }
          }
          milestoneBills.push({
            id: `ms-exp-${m.id}-${exp.id}`,
            propertyId: property.id,
            name: exp.name ? `${exp.name} (${m.name || 'Milestone'})` : (m.name || 'Milestone Expense'),
            amount: parseNumericAmount(exp.amount),
            date: formattedDate || new Date().toISOString().split('T')[0],
            status: 'Paid',
            category: 'Milestones',
            notes: exp.details || '',
            phase: currentPhase,
          });
        });
      }
    });
    return [...directBills, ...milestoneBills];
  }, [property.bills, property.milestones, property.status, currentPhase]);

  const sortedPhaseTasks = useMemo(() => {
    return [...phaseTasks].sort((a, b) => {
      const timeA = getItemCreationTime(a);
      const timeB = getItemCreationTime(b);
      return taskSortOrder === 'latest' ? timeB - timeA : timeA - timeB;
    });
  }, [phaseTasks, taskSortOrder]);

  const sortedPhaseBills = useMemo(() => {
    return [...phaseBills].sort((a, b) => {
      const timeA = getItemCreationTime(a);
      const timeB = getItemCreationTime(b);
      return expenseSortOrder === 'latest' ? timeB - timeA : timeA - timeB;
    });
  }, [phaseBills, expenseSortOrder]);

  const getRenderableBills = (bills: Bill[]) => {
    const counts: Record<string, number> = {};
    bills.forEach(b => {
      const key = b.name.trim().toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    });

    const result: ({ isGroup: true; name: string; items: Bill[] } | { isGroup: false; bill: Bill })[] = [];
    const processedGroups = new Set<string>();

    bills.forEach(b => {
      const key = b.name.trim().toLowerCase();
      if (counts[key] > 5) {
        if (!processedGroups.has(key)) {
          processedGroups.add(key);
          const groupItems = bills.filter(item => item.name.trim().toLowerCase() === key);
          result.push({
            isGroup: true,
            name: b.name,
            items: groupItems
          });
        }
      } else {
        result.push({
          isGroup: false,
          bill: b
        });
      }
    });

    return result;
  };

  const phaseContacts = useMemo(() => {
    return (property.contacts || []).filter(c => c.phase === currentPhase);
  }, [property.contacts, currentPhase]);

  const filteredContacts = phaseContacts.filter(c => 
    `${c.firstName || ''} ${c.lastName || ''}`.toLowerCase().includes(contactSearchQuery.toLowerCase()) ||
    (c.profession || '').toLowerCase().includes(contactSearchQuery.toLowerCase()) ||
    (c.company || '').toLowerCase().includes(contactSearchQuery.toLowerCase())
  );

  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<MilestoneTask | null>(null);
  const [contactToDelete, setContactToDelete] = useState<MilestoneContact | null>(null);
  const [billToDelete, setBillToDelete] = useState<Bill | null>(null);
  const [highlightedMilestoneId, setHighlightedMilestoneId] = useState<string | null>(null);
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);
  const [highlightedBillId, setHighlightedBillId] = useState<string | null>(null);
  const [selectedBillIds, setSelectedBillIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedBillIds([]);
  }, [currentPhase]);

  useEffect(() => {
    if (highlightedMilestoneId) {
      const timer = setTimeout(() => {
        setHighlightedMilestoneId(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightedMilestoneId]);

  useEffect(() => {
    if (highlightedTaskId) {
      const timer = setTimeout(() => {
        setHighlightedTaskId(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightedTaskId]);

  useEffect(() => {
    if (highlightedBillId) {
      const timer = setTimeout(() => {
        setHighlightedBillId(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [highlightedBillId]);

  useEffect(() => {
    if (alertNavigationTarget && alertNavigationTarget.id) {
      const { type, id } = alertNavigationTarget;
      
      if (type === 'task') {
        setActiveCategory('Tasks');
        setHighlightedTaskId(id);
      } else if (type === 'bill') {
        setActiveCategory('Expenses');
        setHighlightedBillId(id);
        
        // Auto-expand recurring/grouped bills so the highlighted bill is immediately visible
        const targetBill = (property.bills || []).find(b => b.id === id);
        if (targetBill && targetBill.name) {
          const key = targetBill.name.trim().toLowerCase();
          setExpandedGroups(prev => ({
            ...prev,
            [key]: true
          }));
        }
      } else if (type === 'milestone_reminder') {
        setActiveCategory('Milestones');
        setHighlightedMilestoneId(id);
      }

      const scrollToTarget = () => {
        let el: HTMLElement | null = null;
        if (type === 'milestone_reminder') {
          el = milestoneRefs.current[id];
        } else {
          const desktopEl = document.getElementById(`${type}-${id}`);
          const mobileEl = document.getElementById(`${type}-${id}-mob`);
          if (desktopEl && desktopEl.offsetParent !== null) {
            el = desktopEl;
          } else if (mobileEl && mobileEl.offsetParent !== null) {
            el = mobileEl;
          } else {
            el = desktopEl || mobileEl;
          }
        }
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };

      setTimeout(scrollToTarget, 220);
      setTimeout(scrollToTarget, 450);

      if (onClearAlertNavigationTarget) {
        onClearAlertNavigationTarget();
      }
    }
  }, [alertNavigationTarget, currentPhase, property.bills, onClearAlertNavigationTarget]);

  const milestoneRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const currentYear = new Date().getFullYear();
  const [displayYear, setDisplayYear] = useState(currentYear);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Dynamic range based on milestones created, default is [2024, 2041]
  const { startYear, endYear } = useMemo(() => {
    let minYear = 2024;
    let maxYear = 2041;
    const list = property.milestones || [];
    list.forEach(m => {
      if (m.date) {
        const d = new Date(m.date);
        if (!isNaN(d.getTime())) {
          const yr = d.getFullYear();
          if (yr < minYear) minYear = yr;
          if (yr > maxYear) maxYear = yr;
        }
      }
    });
    return { startYear: minYear, endYear: maxYear };
  }, [property.milestones]);

  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeftVal = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeftVal.current = scrollRef.current.scrollLeft;
  };

  const handleMouseLeave = () => {
    isDown.current = false;
  };

  const handleMouseUp = () => {
    isDown.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    scrollRef.current.scrollLeft = scrollLeftVal.current - walk;
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = Math.abs(e.currentTarget.scrollLeft);
    const clientWidth = e.currentTarget.clientWidth || 350;
    const index = Math.round(scrollLeft / clientWidth);
    const scrolledYear = startYear + index;
    if (scrolledYear >= startYear && scrolledYear <= endYear) {
      setDisplayYear(scrolledYear);
    }
  };

  useEffect(() => {
    if (activeCategory === 'Milestones' && scrollRef.current) {
      const yearIdx = Math.max(0, Math.min(currentYear - startYear, endYear - startYear));
      setTimeout(() => {
        if (scrollRef.current) {
          const clientWidth = scrollRef.current.clientWidth || 350;
          const targetScroll = yearIdx * clientWidth;
          scrollRef.current.scrollLeft = targetScroll;
          setDisplayYear(currentYear >= startYear && currentYear <= endYear ? currentYear : startYear);
        }
      }, 120);
    }
  }, [activeCategory, currentYear, startYear, endYear]);

  const handleDeviceImport = async () => {
    if (!('contacts' in navigator && 'ContactsManager' in window)) {
      alert("Contact Picker API is not supported in your browser/device.");
      setIsAddMenuOpen(false);
      return;
    }

    // Checking if we are in an iframe where this API is blocked by browser security
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch (e) {
      inIframe = true;
    }

    if (inIframe) {
      alert("Browser security prevents accessing contacts from within the preview frame. Please open the app in a new tab (using the button in the top right) to use this feature.");
      setIsAddMenuOpen(false);
      return;
    }

    try {
      const props = ['name', 'email', 'tel', 'icon'];
      // @ts-ignore
      const deviceContacts = await navigator.contacts.select(props, { multiple: false });
      
      if (deviceContacts && deviceContacts.length > 0) {
        const dc = deviceContacts[0];
        const nameParts = (dc.name && dc.name[0]) ? dc.name[0].split(' ') : ['Device', 'Contact'];
        const dcFirst = nameParts[0] || '';
        const dcLast = nameParts.slice(1).join(' ') || '';
        const dcFull = `${dcFirst} ${dcLast}`.replace(/\s+/g, ' ').trim().toLowerCase();
        const dcEmail = (dc.email && dc.email[0]) ? dc.email[0].trim().toLowerCase() : '';
        const dcPhone = (dc.tel && dc.tel[0]) ? dc.tel[0].replace(/[\s\-\(\)\+]/g, '') : '';

        const existingGlobal = (globalContacts || []).find(gc => {
          const gcFull = `${gc.firstName || ''} ${gc.lastName || ''}`.replace(/\s+/g, ' ').trim().toLowerCase();
          const gcEmail = (gc.email || '').trim().toLowerCase();
          const gcPhone = (gc.phone || '').replace(/[\s\-\(\)\+]/g, '');

          if (dcFull && gcFull && dcFull === gcFull) return true;
          if (dcEmail && gcEmail && dcEmail === gcEmail) return true;
          if (dcPhone && gcPhone && dcPhone.length >= 7 && dcPhone === gcPhone) return true;
          return false;
        });

        if (existingGlobal) {
          const linkedContact = {
            ...existingGlobal,
            phase: currentPhase as any
          };
          if (!(property.contacts || []).some(pc => pc.id === existingGlobal.id)) {
            onUpdateProperty({
              ...property,
              contacts: [...(property.contacts || []), linkedContact]
            });
          }
        } else {
          let contactImg: string | null = null;
          if (dc.icon && dc.icon[0]) {
            try {
              const reader = new FileReader();
              contactImg = await new Promise((resolve) => {
                reader.onloadend = async () => {
                  const res = reader.result as string;
                  const comp = await compressImage(res);
                  resolve(comp);
                };
                reader.onerror = () => resolve(null);
                reader.readAsDataURL(dc.icon[0]);
              });
            } catch {
              contactImg = null;
            }
          }

          const newContact: MilestoneContact = {
            id: `dc-${Date.now()}`,
            firstName: dcFirst,
            lastName: dcLast,
            company: 'Imported',
            profession: 'other',
            phone: (dc.tel && dc.tel[0]) ? dc.tel[0] : '',
            email: (dc.email && dc.email[0]) ? dc.email[0] : '',
            imageUrl: contactImg,
            notified: false,
            notes: '',
            phase: currentPhase as any
          };
          
          onUpdateProperty({
            ...property,
            contacts: [...(property.contacts || []), newContact]
          });
          onAddGlobalContact(newContact);
        }
        setIsAddMenuOpen(false);
      }
    } catch (err: any) {
      const errorMessage = err.message || "";
      const isSecurityError = err.name === 'SecurityError' || 
                             errorMessage.includes('top frame') || 
                             errorMessage.includes('Permissions Policy');

      if (isSecurityError) {
        alert("Browser security prevents accessing contacts from within the preview frame. Please open the app in a new tab to use this feature.");
      } else if (err.name !== 'AbortError') {
        console.error('Contact import failed:', err);
        alert(`Could not import contact: ${errorMessage || 'Feature not supported or blocked'}`);
      }
      setIsAddMenuOpen(false);
    }
  };

  const handleLinkExisting = (c: MilestoneContact) => {
    if ((property.contacts || []).some(pc => pc.id === c.id)) {
      setIsLinkModalOpen(false);
      return;
    }

    const linkedContact: MilestoneContact = {
      ...c,
      phase: currentPhase as any
    };

    onUpdateProperty({
      ...property,
      contacts: [...(property.contacts || []), linkedContact]
    });
    setIsLinkModalOpen(false);
  };

  const scrollToMilestone = (id: string) => {
    setHighlightedMilestoneId(id);
    const el = milestoneRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const togglePhaseCompletion = () => {
    let nextStatus = property.status;
    const updates: Partial<Property> = {};

    if (isPlanningPhase) {
      const nextCompleted = !property.planningCompleted;
      updates.planningCompleted = nextCompleted;
      if (nextCompleted) {
        if (property.status === 'planning') nextStatus = 'work';
        const nowIso = new Date().toISOString();
        const nextPhaseHistory = {
          ...(property.phaseHistory || {}),
          planningStart: property.phaseHistory?.planningStart || property.createdAt || nowIso,
          planningEnd: nowIso,
          workStart: property.phaseHistory?.workStart || nowIso,
        };
        
        // Switch OFF to ON: display confetti and show custom redirection dialog
        const updatedProp = {
          ...property,
          ...updates,
          planningCompleted: true,
          status: nextStatus,
          phaseHistory: nextPhaseHistory,
        };
        setShowConfetti(true);
        setRedirectDialog({
          isOpen: true,
          title: language === 'he' ? 'שלב התכנון הושלם!' : 'Planning Phase Complete!',
          message: language === 'he' 
            ? 'איזה יופי! שלב התכנון הושלם בהצלחה. כעת תועבר לשלב העבודה לניהול אבני הדרך והמשימות שלך.' 
            : 'Congratulations! The Planning Phase has successfully completed. You are now being redirected to the Working Phase to manage your active milestones and tasks.',
          buttonText: language === 'he' ? 'המשך לשלב העבודה' : 'Continue to Working Phase',
          nextProperty: updatedProp,
          nextPhase: 'work'
        });
        return;
      } else {
        nextStatus = 'planning';
        updates.workCompleted = false; // Reset work if planning is undone
        onSetViewPhase('planning');
      }
    } else if (isWorkPhase) {
      const nextCompleted = !property.workCompleted;
      updates.workCompleted = nextCompleted;
      if (nextCompleted) {
        nextStatus = 'ready';
        const nowIso = new Date().toISOString();
        const nextPhaseHistory = {
          ...(property.phaseHistory || {}),
          planningStart: property.phaseHistory?.planningStart || property.createdAt || nowIso,
          workStart: property.phaseHistory?.workStart || property.phaseHistory?.planningEnd || property.createdAt || nowIso,
          workEnd: nowIso,
          readyStart: nowIso,
        };
        
        // Switch OFF to ON: display confetti and show custom redirection dialog
        const updatedProp = {
          ...property,
          ...updates,
          workCompleted: true,
          status: nextStatus,
          phaseHistory: nextPhaseHistory,
        };
        setShowConfetti(true);
        setRedirectDialog({
          isOpen: true,
          title: language === 'he' ? 'שלב העבודה הושלם!' : 'Working Phase Complete!',
          message: language === 'he' 
            ? 'עבודה מצוינת! שלב השיפוץ והעבודה הסתיים. הנכס שלך מוכן כעת ותועבר למרכז ניהול הנכס.' 
            : 'Amazing job! The working phase has completed. Your property is now fully ready and you are being redirected to the Property Management hub.',
          buttonText: language === 'he' ? 'לעבור לניהול הנכס' : 'Go to Property Management',
          nextProperty: updatedProp,
          nextPhase: 'ready'
        });
        return;
      } else {
        nextStatus = 'work';
        onSetViewPhase('work');
      }
    }
    
    // Immediate update if toggling from ON to OFF
    onUpdateProperty({
      ...property,
      ...updates,
      status: nextStatus
    });
  };

  const isDisabledReason = isWorkBlockedByPlanning 
    ? "You must complete the Planning Phase before starting work."
    : isPlanningDisabled 
    ? "Planning is complete. Switch toggle off to edit."
    : isWorkDisabledByWorkCompleted
    ? "Work is complete. Switch toggle off to edit."
    : "";

  return (
    <div className={`h-full overflow-y-auto bg-[#0a110b] pb-32 no-scrollbar ${isPhaseDisabled ? 'selection:bg-transparent' : ''}`}>
      <ConfettiCanvas active={showConfetti} onClose={() => setShowConfetti(false)} />

      {/* Redirection/Information Dialog */}
      {redirectDialog && redirectDialog.isOpen && (
        <div className="fixed inset-0 bg-[#0a110b]/85 backdrop-blur-md z-[2000] flex items-center justify-center p-6">
          <div className="bg-[#121a14] border border-[#2ecc71]/40 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
            {/* Soft backdrop glow */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#2ecc71]/10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[#2ecc71]/5 rounded-full blur-2xl"></div>
            
            {/* Elegant visual indicator at the top */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#2ecc71] to-transparent"></div>
            
            {/* Hexagonal/rounded visual indicator for completion status */}
            <div className="w-16 h-16 bg-[#2ecc71]/10 text-[#2ecc71] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#2ecc71]/20">
              <CheckCircle2 size={32} />
            </div>
            
            <h3 className="text-xl font-black text-white mb-2 tracking-tight">{redirectDialog.title}</h3>
            <p className="text-sm text-[#869486] mb-6 leading-relaxed font-medium">{redirectDialog.message}</p>
            
            <button
              onClick={() => {
                onUpdateProperty(redirectDialog.nextProperty);
                onSetViewPhase(redirectDialog.nextPhase);
                setRedirectDialog(null);
              }}
              className="w-full bg-[#2ecc71] text-[#005027] font-black text-xs uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] hover:bg-[#2ecc71]/95 transition-all shadow-lg shadow-[#2ecc71]/25 border border-[#2ecc71]/20"
            >
              <span>{redirectDialog.buttonText}</span>
              <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
            </button>
          </div>
        </div>
      )}
      {/* Header */}
      <header className="bg-[#0a110b]/90 backdrop-blur-md sticky top-0 left-0 right-0 h-20 px-6 flex items-center justify-between z-[100] border-b border-[#1a211b]">
        <div className="flex items-center gap-3.5 min-w-0 flex-1 overflow-hidden">
          <button 
            onClick={() => onNavigate('manager', 'push_back')}
            className="text-[#2ecc71] hover:bg-[#1a211b] p-2 rounded-full transition-colors active:scale-90 shrink-0 cursor-pointer"
          >
            <ArrowLeft size={24} className={isRTL ? 'rotate-180' : ''} />
          </button>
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
          <div className="min-w-0 flex-1 overflow-hidden text-start">
            <h1 className="text-xl font-bold text-[#2ecc71] leading-tight truncate" title={property.name}>{property.name}</h1>
            <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest leading-none truncate">{t.property.propertyManagement}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0" />
      </header>

      {/* Phase Process Progress Component */}
      <div className="px-6 pt-5 max-w-lg lg:max-w-4xl xl:max-w-5xl mx-auto w-full">
        <div className="bg-[#121a14]/40 border border-[#2ece72]/30 p-0.5 rounded-xl flex items-center h-7 sm:h-8 w-full overflow-hidden">
          {[
            { id: 'planning', label: language === 'he' ? 'שלב התכנון' : 'PLAN', activeColor: 'bg-[#C65B6D]', textColor: 'text-[#0e1410]' },
            { id: 'work', label: language === 'he' ? 'שלב העבודה' : 'WORK', activeColor: 'bg-[#ffb961]', textColor: 'text-[#0e1410]' },
            { id: 'ready', label: language === 'he' ? 'שלב ניהול הנכס' : 'READY', activeColor: 'bg-[#2ecc71]', textColor: 'text-[#0e1410]' }
          ].map((phase, pIdx) => {
            const isActive = currentPhase === phase.id;
            return (
              <button
                key={`phase-btn-${phase.id}-${pIdx}`}
                onClick={() => onSetViewPhase(phase.id as any)}
                className={`flex-1 flex items-center justify-center text-[9px] sm:text-xs font-black tracking-widest uppercase transition-all duration-300 h-full cursor-pointer rounded-lg ${
                  isActive 
                    ? `${phase.activeColor} ${phase.textColor} font-black shadow-md` 
                    : 'text-[#869486]/30 hover:text-[#869486]/50'
                }`}
                style={isActive && phase.id === 'planning' ? { backgroundColor: '#C65B6D' } : undefined}
              >
                {phase.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className={`px-6 pb-6 pt-3 space-y-8 max-w-lg lg:max-w-4xl xl:max-w-5xl mx-auto relative`}>
        {/* Row container: Stacked on mobile/tablet, side-by-side grid on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4 flex">
            {/* Phase Completion Toggle */}
            <section className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl py-4 px-6 flex items-center justify-between shadow-xl relative z-10 w-full">
              <div className="flex flex-col">
                <p className="text-lg font-bold text-[#dce5da] leading-tight">
                  {isPlanningPhase ? t.property.planningComplete : t.property.workComplete}
                </p>
                <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest mt-1">
                  {isPlanningPhase ? t.property.unlocksWorkPhase : t.property.unlocksReadyPhase}
                </span>
              </div>
              <button 
                disabled={isWorkBlockedByPlanning}
                onClick={togglePhaseCompletion}
                className={`w-14 h-8 rounded-full p-1 transition-colors relative flex items-center ${((isPlanningPhase && property.planningCompleted) || (isWorkPhase && property.workCompleted)) ? 'bg-[#2ecc71]' : 'bg-[#1a211b]'}`}
              >
                <div className={`w-6 h-6 bg-white rounded-full transition-transform shadow-md ${((isPlanningPhase && property.planningCompleted) || (isWorkPhase && property.workCompleted)) ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`}></div>
              </button>
            </section>
          </div>

          <div className="lg:col-span-8 flex">
            {/* Navigation Tabs */}
            <div className="bg-[#121a14]/60 p-1 rounded-2xl flex gap-1 border border-[#2ece72]/30 w-full items-center">
              {['Milestones', 'Tasks', 'Expenses', 'Contacts'].map((tab, tIdx) => (
                <button
                  key={`plan-tab-btn-${tab}-${tIdx}`}
                  onClick={() => setActiveCategory(tab as any)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${activeCategory === tab ? 'bg-[#2ecc71] text-[#005027] shadow-lg shadow-[#2ecc71]/10' : 'text-[#869486] hover:text-[#dce5da]'}`}
                >
                  {(t.property as any)[tab.toLowerCase()]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`${isPhaseDisabled ? 'opacity-30 pointer-events-none grayscale-[0.6]' : ''} space-y-8 transition-all duration-300`}>
          {activeCategory === 'Milestones' ? (
            <>
              {/* Custom Multi-Year Horizontal Scrollable Calendar Widget */}
              <section className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden select-none">
                {/* Fixed Header of the Card */}
                <div className="flex items-center justify-between mb-5">
                  <div className={language === 'he' ? 'text-right' : 'text-left'}>
                    <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{displayYear}</h3>
                    <p className="text-[9px] sm:text-[10px] font-black text-[#869486] uppercase tracking-[0.2em] mt-0.5">{t.property.timelineView}</p>
                  </div>
                  
                  {/* Styled like the red pill button in screenshots - made smaller and tidy */}
                  <button 
                    onClick={onAddMilestone}
                    className="bg-[#ff5252] hover:bg-[#ff3b3b] text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border border-[#ff5252]/10 flex items-center gap-1.5 text-[9px] xs:text-[10px] sm:text-xs font-black uppercase active:scale-95 transition-all tracking-wider shadow-md shadow-[#ff5252]/15 cursor-pointer flex-shrink-0"
                  >
                    <Plus size={12} strokeWidth={3} className="sm:w-3.5 sm:h-3.5" />
                    <span>{t.property.addMilestone}</span>
                  </button>
                </div>

                {/* Horizontally scrollable container with custom drag-to-scroll */}
                <div 
                  ref={scrollRef}
                  dir="ltr"
                  onScroll={handleScroll}
                  onMouseDown={handleMouseDown}
                  onMouseLeave={handleMouseLeave}
                  onMouseUp={handleMouseUp}
                  onMouseMove={handleMouseMove}
                  className="overflow-x-auto no-scrollbar flex flex-row relative cursor-grab active:cursor-grabbing pb-2 snap-x snap-mandatory"
                  style={{ scrollBehavior: 'smooth', direction: 'ltr' }}
                >
                  <div className="flex flex-row w-full" dir="ltr" style={{ direction: 'ltr' }}> 
                    {Array.from({ length: endYear - startYear + 1 }).map((_, yIdx) => {
                      const year = startYear + yIdx;
                      const quarterColors = ['#ff5252', '#ff9f43', '#f3b13c', '#2ecc71'];

                      return (
                        <div 
                          key={`plan-yr-${year}-${yIdx}`} 
                          className="w-full flex-shrink-0 snap-center px-1 sm:px-4 flex flex-col justify-between"
                        >
                          {/* 1. Row: Lines and flags */}
                          <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5 h-36 relative mb-3">
                            {Array.from({ length: 12 }).map((_, monthIdx) => {
                              const quarterIdx = Math.floor(monthIdx / 3);
                              const color = quarterColors[quarterIdx];
                              const isFirstOfQuarter = monthIdx % 3 === 0;

                              const monthMilestones = phaseMilestones.filter(m => {
                                const d = new Date(m.date);
                                return d.getFullYear() === year && d.getMonth() === monthIdx;
                              });

                              return (
                                <div key={`plan-col-${year}-${monthIdx}`} className="col-span-1 flex flex-col justify-end items-center relative h-full">
                                  {/* Line */}
                                  <div 
                                    className="w-[2px] sm:w-[2.5px] absolute top-2 bottom-0 rounded-full"
                                    style={{ 
                                      backgroundColor: theme === 'light' ? '#3d4a3e' : '#ffffff',
                                      opacity: isFirstOfQuarter ? 0.95 : 0.45 
                                    }}
                                  />

                                  {/* Triangle Flags */}
                                  {monthMilestones.map((m, idx) => {
                                    const total = monthMilestones.length;
                                    const bottomPos = total === 1 
                                      ? '60px' 
                                      : `${24 + (idx / (total - 1)) * 90}px`;
                                    const isNearRightEdge = monthIdx >= 6;

                                    return (
                                      <button
                                        key={`ms-flag-${m.id || idx}-${idx}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          scrollToMilestone(m.id);
                                        }}
                                        style={{ 
                                          bottom: bottomPos,
                                          color: color,
                                          left: 'calc(50% + 2px)'
                                        }}
                                        className="absolute hover:scale-135 active:scale-95 transition-all z-30 cursor-pointer origin-center group"
                                      >
                                        <svg 
                                          viewBox="0 0 24 24" 
                                          className="w-4 h-4 overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
                                          style={{ color }}
                                        >
                                          <polygon points="6,4 20,12 6,20" fill={color} />
                                        </svg>

                                        {/* CSS-based Immediate Hover Tooltip (Zero delay) */}
                                        <span 
                                          dir={language === 'he' ? 'rtl' : 'ltr'}
                                          style={{
                                            backgroundColor: theme === 'light' ? '#ffffff' : '#1b120c',
                                            borderColor: color + '50',
                                            color: theme === 'light' ? '#0f1811' : '#ffffff'
                                          }}
                                          className={`absolute ${isNearRightEdge ? 'right-[18px] origin-right' : 'left-[18px] origin-left'} top-1/2 -translate-y-1/2 pointer-events-none border font-black text-xs py-1.5 px-3 rounded-lg shadow-2xl opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-75 whitespace-nowrap z-[100] flex items-center justify-center space-grotesk max-w-[160px] sm:max-w-[240px] truncate`}
                                        >
                                          {m.name}
                                          {/* Mini pointer arrow */}
                                          <span 
                                            style={{ 
                                              borderRightColor: !isNearRightEdge ? (theme === 'light' ? '#ffffff' : '#1b120c') : 'transparent',
                                              borderLeftColor: isNearRightEdge ? (theme === 'light' ? '#ffffff' : '#1b120c') : 'transparent'
                                            }}
                                            className={`absolute ${isNearRightEdge ? 'left-full border-l-4 border-r-0' : 'right-full border-r-4 border-l-0'} top-1/2 -translate-y-1/2 border-y-4 border-transparent`}
                                          />
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>

                          {/* 2. Row: Month pills */}
                          <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5 mb-2">
                            {Array.from({ length: 12 }).map((_, monthIdx) => {
                              const quarterIdx = Math.floor(monthIdx / 3);
                              const color = quarterColors[quarterIdx];
                              return (
                                <div 
                                  key={`plan-pill-${year}-${monthIdx}`}
                                  style={{ backgroundColor: color }}
                                  className="col-span-1 h-[24px] xs:h-[28px] sm:h-[32px] rounded-lg sm:rounded-xl flex items-center justify-center text-[10px] xs:text-xs sm:text-sm font-black text-white shadow-md select-none"
                                >
                                  {monthIdx + 1}
                                </div>
                              );
                            })}
                          </div>

                          {/* 3. Row: Quarter Capsules */}
                          <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5">
                            {['Q1', 'Q2', 'Q3', 'Q4'].map((q, qIdx) => {
                              const color = quarterColors[qIdx];
                              return (
                                <div 
                                  key={`quarter-q-${q}-${qIdx}`}
                                  style={{ backgroundColor: color }}
                                  className="col-span-3 h-7 xs:h-9 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center text-[10px] xs:text-xs sm:text-sm font-black text-white shadow-md select-none"
                                >
                                  {q}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Upcoming Milestones */}
              <section className="space-y-4 pb-12">
                <h3 className="text-2xl font-bold text-white tracking-tight">{t.property.upcomingMilestones}</h3>
                
                {phaseMilestones.length > 0 ? (
                  <div className="space-y-3">
                    {phaseMilestones.map((m, mIndex) => {
                      const isHighlighted = highlightedMilestoneId === m.id;
                      return (
                        <div 
                          key={`plan-ms-${m.id}-${mIndex}`}
                          ref={el => { milestoneRefs.current[m.id] = el; }}
                          onClick={() => onViewMilestone(m)}
                          draggable
                          onDragStart={(e) => handleMilestoneDragStart(e, m.id)}
                          onDragOver={(e) => handleMilestoneDragOver(e, m.id)}
                          onDragEnd={handleMilestoneDragEnd}
                          className={`rounded-2xl p-4 flex items-center justify-between gap-3 group cursor-pointer transition-all duration-500 lg:rounded-xl lg:py-3.5 lg:px-5 ${
                            isHighlighted 
                              ? (isLight 
                                  ? 'bg-[#e8f8ec] border-2 border-[#129c47] ring-4 ring-[#129c47]/30 shadow-xl shadow-[#129c47]/20 scale-[1.02]' 
                                  : 'bg-[#153a20] border border-[#2ecc71] ring-4 ring-[#2ecc71]/40 shadow-xl shadow-[#2ecc71]/20 scale-[1.02]')
                              : (isLight 
                                  ? 'bg-white border border-[#d1dbd2] hover:bg-[#f6fbf7] hover:border-[#129c47]/50 shadow-sm' 
                                  : 'bg-[#121a14] border border-[#2ece72]/30 hover:bg-[#1a211b] hover:border-[#2ece72]/50')
                          } ${draggedMilestoneId === m.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#2ecc71]' : ''}`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {/* Grip handle - hidden on mobile/tablet */}
                            <div className="hidden lg:block text-[#869486] cursor-grab active:cursor-grabbing hover:text-[#2ecc71] p-1 flex-shrink-0">
                              <GripVertical size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className={`font-bold tracking-tight text-sm sm:text-base leading-snug truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                {m.name || 'Untitled Milestone'}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-1">
                                <Calendar size={12} className="text-[#869486] shrink-0" />
                                <span className="text-[10px] font-bold text-[#869486] uppercase tracking-wider whitespace-nowrap">
                                  {(() => {
                                    const d = new Date(m.date);
                                    return isNaN(d.getTime()) ? 'No Date' : d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                                  })()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 pl-1">
                            {/* Up / Down reorder buttons */}
                            <div className="flex flex-col items-center justify-center gap-0.5">
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleMilestoneMove(m.id, 'up'); }}
                                disabled={mIndex === 0}
                                className="p-1 text-[#869486] hover:text-[#2ecc71] disabled:opacity-20 transition-all"
                                title="Move Up"
                              >
                                <ChevronUp size={15} />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleMilestoneMove(m.id, 'down'); }}
                                disabled={mIndex === phaseMilestones.length - 1}
                                className="p-1 text-[#869486] hover:text-[#2ecc71] disabled:opacity-20 transition-all"
                                title="Move Down"
                              >
                                <ChevronDown size={15} />
                              </button>
                            </div>
                            {/* Edit on top of Delete */}
                            <div className="flex flex-col items-center justify-center gap-1 border-l border-[#2ece72]/20 pl-2">
                              <button 
                                onClick={(e) => { e.stopPropagation(); onEditMilestone(m); }}
                                className="p-1 text-[#869486] hover:text-[#2ecc71] transition-colors"
                                title="Edit"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setMilestoneToDelete(m); }}
                                className="p-1 text-[#869486] hover:text-[#d86b77] transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="border border-dashed border-[#1a211b] rounded-2xl p-8 flex flex-col items-center text-center lg:py-20 lg:px-12 w-full">
                    <div className="w-16 h-16 bg-[#121a14] rounded-xl flex items-center justify-center text-[#2ecc71] mb-6 border border-[#1a211b] lg:w-20 lg:h-20 lg:rounded-2xl lg:shadow-xl">
                        <Flag size={28} className="lg:hidden" />
                        <Flag size={36} className="hidden lg:block" />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-2 max-w-sm lg:max-w-md leading-tight">
                      {t.property.noMilestonesYet}
                    </h4>
                    <p className="text-[#869486] text-sm leading-relaxed mb-6 max-w-sm lg:max-w-md">
                      {isPlanningPhase ? t.property.startMilestonesPlanning : t.property.startMilestonesRenovation}
                    </p>
                    <button 
                      onClick={onAddMilestone}
                      className="bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-bold py-3 px-6 rounded-full flex items-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#2ecc71]/10"
                    >
                      <Plus size={20} strokeWidth={3} />
                      <span>{t.property.addMilestone}</span>
                    </button>
                  </div>
                )}
              </section>

              {/* Phase-curated blogs for Milestones in PLAN/WORK */}
              <PhaseBlogCardsSection
                phase={phaseTag}
                language={language}
                isLight={isLight}
                onSelectArticle={onSelectBlogArticle}
                onNavigate={onNavigate}
              />
            </>
          ) : activeCategory === 'Tasks' ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {phaseTasks.length > 0 && (
                <button 
                  onClick={() => onNavigate('add-task', 'slide_up')}
                  className="w-full bg-[#3498db] text-white font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#3498db]/20 group mb-4"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Plus size={20} strokeWidth={4} />
                  </div>
                  <span className="text-xl">{t.property.addTask}</span>
                </button>
              )}

              <div className="flex items-center justify-between px-2 gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <h3 className={`text-xl font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{t.property.pendingTasks}</h3>
                  <span className="text-[#3498db] font-bold text-sm tracking-tight">({phaseTasks.length})</span>
                </div>
                {phaseTasks.length > 0 && (
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                      <ArrowUpDown size={14} className="shrink-0" />
                      <span>{language === 'he' ? 'מיון:' : 'Sort:'}</span>
                    </div>
                    <CustomDropdown
                      value={taskSortOrder}
                      onChange={(val) => setTaskSortOrder(val as 'latest' | 'oldest')}
                      options={[
                        { value: 'latest', label: language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest' },
                        { value: 'oldest', label: language === 'he' ? 'מהישן לחדש' : 'Oldest to Latest' }
                      ]}
                      placeholder={language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest'}
                      className="min-w-[145px]"
                      buttonClass="py-1.5 px-3 text-xs font-bold gap-2"
                      inputBg={isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/50'}
                      optionClass="py-2 text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-4 pb-20">
                {phaseTasks.length === 0 ? (
                  <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-2xl p-12 text-center space-y-6">
                    <div className="w-24 h-24 bg-[#3498db]/5 rounded-2xl flex items-center justify-center text-[#3498db] mx-auto border border-[#3498db]/10">
                        <ClipboardList size={48} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-2">{t.property.noTasksYet}</h4>
                      <p className="text-[#869486] text-sm font-semibold max-w-sm mx-auto leading-relaxed">
                        {t.property.stayOnTopTasks}
                      </p>
                    </div>
                    <button 
                      onClick={() => onNavigate('add-task', 'slide_up')}
                      className="bg-[#3498db] text-white font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#3498db]/20"
                    >
                      {t.property.addFirstTask}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedPhaseTasks.map((task, idx) => {
                      const isHighlighted = highlightedTaskId === task.id;
                      return (
                        <React.Fragment key={`plan-task-${task.id}-${idx}`}>
                          <div 
                            id={`task-${task.id}`}
                            onClick={() => onEditTask(task)}
                            draggable
                            onDragStart={(e) => handleTaskDragStart(e, task.id)}
                            onDragOver={(e) => handleTaskDragOver(e, task.id)}
                            onDragEnd={handleTaskDragEnd}
                            className={`p-4 sm:p-5 rounded-xl flex items-center justify-between group transition-all cursor-pointer shadow-lg active:scale-[0.99] relative border ${
                              isHighlighted 
                                ? (isLight 
                                    ? 'border-[#2980b9] ring-2 ring-[#2980b9]/40 shadow-[0_0_20px_rgba(41,128,185,0.25)] bg-[#ebf5fb] scale-[1.01]' 
                                    : 'border-[#3498db] ring-2 ring-[#3498db] shadow-[0_0_20px_rgba(52,152,219,0.35)] bg-[#11212f] scale-[1.01]')
                                : (isLight 
                                    ? 'bg-white border-[#d1dbd2] hover:border-[#2980b9]/50 shadow-sm' 
                                    : 'bg-[#121a14] border-[#2ece72]/30 hover:border-[#2ece72]/50')
                            } ${draggedTaskId === task.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#3498db]' : ''}`}
                          >
                          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                            {/* Grip handle - hidden on mobile/tablet */}
                            <div className="hidden lg:block text-[#869486] cursor-grab active:cursor-grabbing hover:text-[#3498db] p-1 flex-shrink-0">
                              <GripVertical size={16} />
                            </div>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const updatedTasks = (property.tasks || []).map(t => t.id === task.id ? { ...t, completed: !t.completed } : t);
                                onUpdateProperty({ ...property, tasks: updatedTasks });
                              }}
                              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                                task.completed ? 'bg-[#3498db] border-[#3498db]' : 'border-[#3d4a3e] group-hover:border-[#3498db]/50'
                              }`}
                            >
                              {task.completed && <Check size={16} className="text-white" strokeWidth={4} />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <h5 className={`text-base sm:text-[17px] font-bold tracking-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'} ${task.completed ? 'line-through opacity-40' : ''}`}>
                                {task.name}
                              </h5>
                              {(task.notes || task.dueDate || task.reminderDate) && (
                                <div className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-3 mt-1.5 font-sans">
                                  {task.notes && (
                                    <p className={`text-[11px] font-medium truncate max-w-[180px] sm:max-w-[240px] ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                      {task.notes}
                                    </p>
                                  )}
                                  {/* Task date (dueDate) on top of alert date */}
                                  {task.dueDate && (
                                    <span className="text-[10px] font-black text-[#2ecc71] uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                                      <Calendar size={11} className="shrink-0" />
                                      <span>{new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                    </span>
                                  )}
                                  {/* Alert date (reminderDate) below task date */}
                                  {task.reminderDate && (
                                    <span className="text-[10px] font-black text-[#3498db] uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                                      <Bell size={11} className="shrink-0" />
                                      <span>{new Date(task.reminderDate).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col lg:flex-row items-center gap-1.5 flex-shrink-0 z-10" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onDuplicateTask) {
                                  onDuplicateTask(task);
                                } else {
                                  const duplicated: MilestoneTask = {
                                    ...task,
                                    id: 'task_' + Math.random().toString(36).substr(2, 9),
                                    name: `${task.name} (Copy)`,
                                    completed: false
                                  };
                                  onUpdateProperty({ ...property, tasks: [...(property.tasks || []), duplicated] });
                                }
                              }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#2ecc71] hover:bg-[#2ecc71]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] hover:bg-[#2ecc71]/10'
                              }`}
                              title={language === 'he' ? 'שכפל משימה' : 'Duplicate task'}
                            >
                              <Copy size={16} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setTaskToDelete(task);
                              }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/10'
                              }`}
                              title={language === 'he' ? 'מחק משימה' : 'Delete task'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        {/* Native ad in tasks list */}
                        {idx === 0 && phaseTasks.length > 2 && isAdVisible && (
                          <div className="py-1">
                            <AdNative onNavigate={onNavigate} variant="task"/>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                  </div>
                )}

                {/* Phase-curated blogs for Tasks in PLAN/WORK */}
                <PhaseBlogCardsSection
                  phase={phaseTag}
                  language={language}
                  isLight={isLight}
                  onSelectArticle={onSelectBlogArticle}
                  onNavigate={onNavigate}
                />
              </div>
            </div>
          ) : activeCategory === 'Contacts' ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Add Contact Button - shown only when phase list is not empty */}
              {phaseContacts.length > 0 && (
                <button 
                  onClick={() => setIsAddMenuOpen(true)}
                  className="w-full bg-[#2ecc71] text-[#005027] font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 group mb-4 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-[#005027]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Plus size={20} strokeWidth={4} />
                  </div>
                  <span className="text-xl">Add Contact</span>
                </button>
              )}

              {/* Search Bar - hidden in zero state */}
              {phaseContacts.length > 0 && (
                <div className="relative group">
                  <div className={`absolute inset-y-0 ${isRTL ? 'right-5' : 'left-5'} flex items-center pointer-events-none text-[#869486]`}>
                    <Search size={22} className="group-focus-within:text-[#2ecc71] transition-colors" />
                  </div>
                  <input 
                    type="text"
                    value={contactSearchQuery}
                    onChange={(e) => setContactSearchQuery(e.target.value)}
                    placeholder={t.property.searchContacts}
                    dir={isRTL ? 'rtl' : 'ltr'}
                    className={`w-full bg-[#121a14] border border-[#2ece72]/30 rounded-2xl py-5 ${isRTL ? 'pr-14 pl-6 text-right' : 'pl-14 pr-6 text-left'} text-xl font-medium text-white placeholder:text-[#869486] focus:outline-none focus:border-[#2ecc71]/40 transition-all shadow-xl`}
                  />
                </div>
              )}

              {/* Contacts List / Zero State */}
              <div className="space-y-4">
                {filteredContacts.length === 0 ? (
                  phaseContacts.length === 0 ? (
                    <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-2xl p-12 text-center space-y-6">
                      <div className="w-24 h-24 bg-[#2ecc71]/5 rounded-2xl flex items-center justify-center text-[#2ecc71] mx-auto border border-[#2ecc71]/10">
                        <Users size={48} strokeWidth={1.5} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-white mb-2">
                          {language === 'he' ? 'אין אנשי קשר עדיין' : 'No Contacts Yet'}
                        </h4>
                        <p className="text-[#869486] text-sm font-semibold max-w-[240px] mx-auto leading-relaxed">
                          {viewPhase === 'planning' 
                            ? (language === 'he' ? 'הוסף אנשי קשר הקשורים לשלב התכנון' : 'Add Contacts related to your Plan phase')
                            : (language === 'he' ? 'הוסף אנשי קשר הקשורים לשלב העבודה' : 'Add Contacts related to your Work phase')}
                        </p>
                      </div>
                      <button 
                        onClick={() => setIsAddMenuOpen(true)}
                        className="bg-[#2ecc71] text-[#005027] font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20 cursor-pointer"
                      >
                        {language === 'he' ? 'הוסף איש קשר ראשון' : 'Add First Contact'}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-20 flex flex-col items-center justify-center">
                      <div className="w-24 h-24 bg-[#121a14] rounded-[2rem] flex items-center justify-center text-[#3d4a3e] mb-6 border border-[#1a211b] shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-[#2ecc71]/5 blur-2xl rounded-full" />
                        <Users size={40} className="relative z-10" />
                      </div>
                      <h3 className="text-2xl font-black text-white mb-2 italic">Nothing found</h3>
                      <p className="text-[#869486] text-sm max-w-[240px] leading-relaxed mx-auto">
                        Try adjusting your search criteria or clear filters.
                      </p>
                    </div>
                  )
                ) : (
                  <div className="space-y-4">
                    {filteredContacts.map((contact, idx) => (
                      <React.Fragment key={`plan-contact-${contact.id}-${idx}`}>
                        <div 
                          onClick={() => onEditContact(contact)}
                          className="bg-[#121a14] border border-[#2ece72]/30 p-5 rounded-xl flex items-center gap-5 group hover:border-[#2ece72]/50 transition-all shadow-xl active:scale-[0.99] cursor-pointer"
                        >
                          <div className="w-16 h-16 bg-[#1a211b] rounded-full overflow-hidden flex-shrink-0 border-2 border-[#3d4a3e]/30 group-hover:border-[#2ecc71]/50 transition-colors">
                            {contact.imageUrl ? (
                              <img 
                                src={contact.imageUrl} 
                                alt={`${contact.firstName} ${contact.lastName}`} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#2ecc71]">
                                <User size={32} />
                              </div>
                            )}
                          </div>
                          <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <h4 className="text-xl font-extrabold text-white truncate leading-tight tracking-tight">{contact.firstName} {contact.lastName}</h4>
                            <p className="text-[#869486] text-xs font-bold mt-1 truncate">
                              {getPredefinedProfessionLabel(contact.profession, language)} <span className="opacity-30 px-1.5">•</span> {contact.company}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1.5 justify-center">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditContact(contact);
                              }}
                              className="p-2 bg-[#2f372f]/40 hover:bg-[#2ecc71]/10 text-[#dce5da]/60 hover:text-[#2ecc71] rounded-xl transition-all active:scale-90"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setContactToDelete(contact);
                              }}
                              className="p-2 bg-[#2f372f]/40 hover:bg-[#ba1a1a]/10 text-[#dce5da]/60 hover:text-[#ba1a1a] rounded-xl transition-all active:scale-90"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        {/* Inject Native Ad in contact list for FREE plan users */}
                        {((idx === 2 && filteredContacts.length > 3) || (idx === filteredContacts.length - 1 && filteredContacts.length <= 3)) && isAdVisible && (
                          <div className="py-2">
                             <AdNative onNavigate={onNavigate} variant="contact" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>

              {/* Contact Deletion Confirmation Modal inside property detail workspace */}
              <AnimatePresence>
                {contactToDelete && (
                  <div key="propertyviews-div-l1473" className="fixed inset-0 z-[450] flex items-center justify-center p-6">
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setContactToDelete(null)}
                      className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    />
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      dir={isRTL ? "rtl" : "ltr"}
                      className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
                    >
                      <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                        <AlertCircle size={40} />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                        {language === 'he' ? 'למחוק איש קשר?' : 'Delete Contact?'}
                      </h3>
                      <p className="text-[#869486] text-sm leading-relaxed mb-8">
                        {language === 'he' ? (
                          <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{contactToDelete?.firstName || ''} {contactToDelete?.lastName || ''}</span>? פעולה זו אינה ניתנת לביטול.</>
                        ) : (
                          <>Are you sure you want to remove <span className="text-white font-bold">{contactToDelete?.firstName || ''} {contactToDelete?.lastName || ''}</span>? This action cannot be undone.</>
                        )}
                      </p>
                      <div className="flex flex-col gap-3">
                        <button 
                          onClick={() => {
                            if (contactToDelete) {
                              onDeleteContact(contactToDelete.id);
                            }
                            setContactToDelete(null);
                          }}
                          className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 cursor-pointer"
                        >
                          {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                        </button>
                        <button 
                          onClick={() => setContactToDelete(null)}
                          className="w-full bg-[#1a211b] hover:bg-[#252f26] text-[#869486] font-bold py-4 rounded-xl transition-all active:scale-[0.95] cursor-pointer hover:text-white"
                        >
                          {language === 'he' ? 'ביטול' : 'Cancel'}
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          ) : activeCategory === 'Expenses' ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
               {/* Statistics link/label on top of the cards */}
               <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-1 px-1 gap-3">
                 <span className="text-[#869486] text-xs font-bold uppercase tracking-wider">{language === 'he' ? 'סיכום הוצאות' : 'Expense Summary'}</span>
                 <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                   <input 
                     type="file" 
                     accept=".csv" 
                     id={`import-csv-input-${property.id}-${currentPhase}`}
                     className="hidden" 
                     onChange={handleCsvImport}
                   />
                   <div className="hidden relative group flex items-center justify-center h-8 w-8 cursor-help shrink-0">
                     <span className="text-[#869486] hover:text-[#2ecc71] transition-colors cursor-help bg-[#1a211b]/80 p-0.5 rounded-full inline-flex">
                       <Info size={11} strokeWidth={2.5} />
                     </span>
                     <div className="absolute right-0 top-full mt-2 w-80 p-3.5 bg-[#121c15]/95 backdrop-blur-md border border-[#2ecc71]/20 rounded-xl text-left text-xs text-[#dce5da] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.6)] z-50 pointer-events-none hidden group-hover:block transition-all">
                       {/* Tooltip pointer arrow */}
                       <div className="absolute right-[11px] top-[-6px] w-2.5 h-2.5 bg-[#121c15] border-t border-l border-[#2ecc71]/20 rotate-45 z-40" />
                       <p className="font-semibold text-white mb-1.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#2ecc71] relative z-50">
                         <Upload size={14} />
                         {language === 'he' ? 'הוראות ייבוא CSV' : 'CSV Import Instructions'}
                       </p>
                       <div className="font-medium leading-relaxed text-[#dce5da]">
                         {language === 'he' ? (
                           <>
                             ייבוא הוצאות בפורמט CSV. הקובץ חייב לכלול את העמודות הבאות:
                             <code className="text-[#2ecc71] font-mono text-[10px] block my-1.5 bg-black/40 p-2 rounded border border-[#2ecc71]/10 leading-normal">expense_type, amount, date, description, url, remind_date, is_paid</code>
                             כל שורה לאחר הכותרת מייצגת פריט הוצאה אחד.
                           </>
                         ) : (
                           <>
                             Import expenses in CSV format. The file must include the following headers:
                             <code className="text-[#2ecc71] font-mono text-[10px] block my-1.5 bg-black/40 p-2 rounded border border-[#2ecc71]/10 leading-normal">expense_type, amount, date, description, url, remind_date, is_paid</code>
                             Each row after the header represents one expense item.
                           </>
                         )}
                       </div>
                     </div>
                   </div>
                   <button 
                     onClick={() => document.getElementById(`import-csv-input-${property.id}-${currentPhase}`)?.click()}
                     className="flex-1 sm:flex-none text-[#2ecc71] hover:text-[#2ecc71]/80 transition-colors font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer bg-[#2ecc71]/10 px-3 py-2 rounded-lg border border-[#2ecc71]/20 active:scale-95 transition-all"
                   >
                     <Upload size={14} />
                     <span>{language === 'he' ? 'ייבוא CSV' : 'Import CSV'}</span>
                   </button>
                   <button 
                     onClick={() => setIsDrawerOpen(true)}
                     className="flex-1 sm:flex-none text-[#2ecc71] hover:text-[#2ecc71]/80 transition-colors font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer bg-[#2ecc71]/10 px-3 py-2 rounded-lg border border-[#2ecc71]/20 active:scale-95"
                   >
                     <BarChart3 size={14} />
                     <span>{t.navigation.stats}</span>
                   </button>
                 </div>
               </div>

               {/* Expenses Summary */}
               <div className="grid grid-cols-2 gap-4">
                 <div className="bg-[#121a14] border border-[#2ece72]/30 p-5 rounded-xl shadow-lg shadow-black/20">
                   <p className="text-[#869486] text-[10px] font-black uppercase tracking-[0.2em] mb-1.5">{t.property.totalExpenses}</p>
                   <p className="text-2xl font-black text-white tracking-tight">
                     {currencySymbol} {phaseBills.reduce((sum, b) => sum + (Number(b.amount) || 0), 0).toLocaleString()}
                   </p>
                 </div>
                 <div className="bg-[#121a14] border border-[#2ece72]/30 p-5 rounded-xl shadow-lg shadow-black/20">
                   <p className="text-[#869486] text-[10px] font-black uppercase tracking-[0.2em] mb-1.5">{t.property.pending}</p>
                   <p className="text-2xl font-black text-[#f1c40f] tracking-tight">
                     {currencySymbol} {phaseBills.filter(b => b.status === "Pending").reduce((sum, b) => sum + (Number(b.amount) || 0), 0).toLocaleString()}
                   </p>
                 </div>
               </div>

               {phaseBills.length > 0 && (
                 <button 
                   onClick={() => onAddExpense ? onAddExpense() : onNavigate('add-expense', 'slide_up')}
                   className="w-full bg-[#2ecc71] text-[#005027] font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 group mb-4 cursor-pointer"
                 >
                   <div className="w-8 h-8 rounded-full border-2 border-[#005027]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                     <Plus size={20} strokeWidth={4} />
                   </div>
                   <span className="text-xl">{t.property.addExpense}</span>
                 </button>
               )}

               <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-6 px-2">
                 <div className="flex items-center gap-3">
                   <h3 className={`text-xl font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{t.property.detailedExpenses}</h3>
                   {phaseBills.length > 0 && (
                     <button
                       type="button"
                       onClick={() => {
                         const allSelected = selectedBillIds.length === phaseBills.length;
                         if (allSelected) {
                           setSelectedBillIds([]);
                         } else {
                           setSelectedBillIds(phaseBills.map(b => b.id));
                         }
                       }}
                       className="text-xs bg-[#1a211b] hover:bg-[#252f26] text-[#2ecc71] font-bold px-3 py-1.5 rounded-lg border border-[#2ecc71]/20 active:scale-95 transition-all outline-none cursor-pointer"
                     >
                       {selectedBillIds.length === phaseBills.length
                         ? (language === 'he' ? 'בטל בחירת הכל' : 'Deselect All')
                         : (language === 'he' ? 'בחר הכל' : 'Select All')}
                     </button>
                   )}
                 </div>
                 <div className="flex items-center gap-3">
                   {phaseBills.length > 0 && (
                     <div className="flex items-center gap-2">
                       <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                         <ArrowUpDown size={14} className="shrink-0" />
                         <span>{language === 'he' ? 'מיון:' : 'Sort:'}</span>
                       </div>
                       <CustomDropdown
                         value={expenseSortOrder}
                         onChange={(val) => setExpenseSortOrder(val as 'latest' | 'oldest')}
                         options={[
                           { value: 'latest', label: language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest' },
                           { value: 'oldest', label: language === 'he' ? 'מהישן לחדש' : 'Oldest to Latest' }
                         ]}
                         placeholder={language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest'}
                         className="min-w-[145px]"
                         buttonClass="py-1.5 px-3 text-xs font-bold gap-2"
                         inputBg={isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/50'}
                         optionClass="py-2 text-xs"
                       />
                     </div>
                   )}
                   <span className="text-[#2ecc71] font-bold text-sm tracking-tight">
                     {selectedBillIds.length > 0 ? `${selectedBillIds.length}/${phaseBills.length}` : `${phaseBills.length}`} {t.property.total}
                   </span>
                 </div>
               </div>

               <div className="space-y-4 pb-20">
                 {phaseBills.length === 0 ? (
                   <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-xl p-12 text-center space-y-6">
                     <div className="w-20 h-20 bg-[#2ecc71]/5 rounded-xl flex items-center justify-center text-[#2ecc71] mx-auto border border-[#2ecc71]/10">
                         <ReceiptText size={40} strokeWidth={1.5} />
                     </div>
                     <div>
                       <h4 className="text-xl font-bold text-white mb-2">{t.property.noExpensesYet}</h4>
                       <p className="text-[#869486] text-sm font-semibold max-w-[240px] mx-auto leading-relaxed">
                         {language === 'he' ? 'עקוב אחר חשבוניות, קבלות ועלויות עבור הפרויקט שלך.' : 'Track invoices, receipts and costs for your project.'}
                       </p>
                     </div>
                     <button 
                        onClick={() => onAddExpense ? onAddExpense() : onNavigate('add-expense', 'slide_up')}
                        className="bg-[#2ecc71] text-[#005027] font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20 mt-4 mx-auto flex items-center gap-2 cursor-pointer"
                      >
                        <Plus size={20} strokeWidth={3} />
                        {t.property.addExpense}
                      </button>
                   </div>
                 ) : (
                   <div className="space-y-4">
                     {getRenderableBills(sortedPhaseBills).map((renderedItem, rIdx) => {
                       if (renderedItem.isGroup) {
                         const item = renderedItem;
                         const groupKey = item.name.trim().toLowerCase();
                         const isExpanded = !!expandedGroups[groupKey];
                         const totalAmount = item.items.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
                         const totalPending = item.items.filter(b => b.status === "Pending").length;
                         const totalPaid = item.items.filter(b => b.status === "Paid").length;
                         
                         const handleGroupToggleSelect = (e: React.MouseEvent) => {
                           e.stopPropagation();
                           const groupIds = item.items.map(b => b.id);
                           const allGroupSelected = item.items.every(b => selectedBillIds.includes(b.id));
                           if (allGroupSelected) {
                             setSelectedBillIds(prev => prev.filter(id => !groupIds.includes(id)));
                           } else {
                             setSelectedBillIds(prev => {
                               const newIds = [...prev];
                               groupIds.forEach(id => {
                                 if (!newIds.includes(id)) newIds.push(id);
                               });
                               return newIds;
                             });
                           }
                         };

                         const allGroupSelected = item.items.every(b => selectedBillIds.includes(b.id));
                         const someGroupSelected = item.items.some(b => selectedBillIds.includes(b.id)) && !allGroupSelected;

                         return (
                           <div key={`plan-group-${groupKey}-${rIdx}`} className={`border ${isLight ? 'border-[#d1dbd2] bg-white shadow-sm' : 'border-[#2ece72]/30 bg-[#0f1511]'} rounded-xl overflow-hidden transition-all duration-300 animate-in fade-in`}>
                             {/* Accordion Header Card */}
                             <div 
                               onClick={() => setExpandedGroups(prev => ({ ...prev, [groupKey]: !isExpanded }))}
                               className={`p-5 hidden sm:flex items-center justify-between cursor-pointer ${isLight ? 'hover:bg-[#f4f7f4]' : 'hover:bg-[#121a14]/60'} transition-all font-sans`}
                             >
                               <div className="flex items-center gap-4 font-sans min-w-0">
                                 <button
                                   type="button"
                                   onClick={handleGroupToggleSelect}
                                   className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                 >
                                   {allGroupSelected ? (
                                     <CheckSquare size={20} className="text-[#2ecc71]" />
                                   ) : someGroupSelected ? (
                                     <div className="w-5 h-5 border border-[#2ecc71] rounded flex items-center justify-center">
                                       <div className="w-2.5 h-0.5 bg-[#2ecc71]" />
                                     </div>
                                   ) : (
                                     <Square size={20} className="text-[#3d4a3e] hover:text-[#2ecc71]/50 transition-colors" />
                                   )}
                                 </button>
                                 <div className={`w-14 h-14 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b]/80 border-[#1a211b]'} rounded-xl flex items-center justify-center text-[#2ecc71] border flex-shrink-0 relative`}>
                                   <ReceiptText size={24} />
                                   <span className="absolute -top-1.5 -right-1.5 bg-[#2ecc71] text-[#005027] text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                                     {item.items.length}
                                   </span>
                                 </div>
                                 <div className="min-w-0 text-left">
                                   <h4 className={`text-lg font-bold tracking-tight leading-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                     {item.name}
                                   </h4>
                                   <p className={`text-xs font-semibold mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                     {item.items.length} {language === 'he' ? 'הוצאות' : 'Expenses'}
                                     <span className="opacity-30 px-1.5">•</span>
                                     <span className="text-[#f1c40f]">{totalPending} {language === 'he' ? 'ממתינים' : 'Pending'}</span>
                                     <span className="opacity-30 px-1.5">•</span>
                                     <span className="text-[#2ecc71]">{totalPaid} {language === 'he' ? 'שולמו' : 'Paid'}</span>
                                   </p>
                                 </div>
                               </div>
                               
                               <div className="flex items-center gap-4 flex-shrink-0">
                                 <div className="text-right">
                                   <p className={`text-lg font-extrabold tracking-tight font-sans ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                     {currencySymbol}{totalAmount.toLocaleString()}
                                   </p>
                                   <div className={`flex items-center justify-end gap-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-[10px] font-bold mt-1`}>
                                     <span>{isExpanded ? (language === 'he' ? 'סגור' : 'Collapse') : (language === 'he' ? 'פתח' : 'Expand')}</span>
                                     {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                   </div>
                                 </div>
                               </div>
                             </div>

                             {/* Mobile Accordion Header Card */}
                             <div 
                               onClick={() => setExpandedGroups(prev => ({ ...prev, [groupKey]: !isExpanded }))}
                               className={`p-5 flex sm:hidden items-center justify-between cursor-pointer ${isLight ? 'hover:bg-[#f4f7f4]' : 'hover:bg-[#121a14]/40'} transition-all font-sans relative`}
                             >
                               {/* Left: Amount & Collapse/Expand */}
                               <div className="flex flex-col items-start font-sans min-w-0">
                                 <span className="text-xl font-black text-[#2ecc71] tracking-tight">
                                   {currencySymbol}{totalAmount.toLocaleString()}
                                 </span>
                                 <span className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} flex items-center gap-1 mt-1.5`}>
                                   {isExpanded ? <ChevronUp size={12} className="text-[#2ecc71]" /> : <ChevronDown size={12} className="text-[#869486]" />}
                                   {isExpanded ? (language === 'he' ? 'צמצם' : 'COLLAPSE') : (language === 'he' ? 'פתח' : 'EXPAND')}
                                 </span>
                               </div>

                               {/* Right: Title, Count, Icon & Badge */}
                               <div className="flex items-center gap-3 font-sans min-w-0">
                                 <div className="min-w-0 text-right">
                                   <h4 className={`text-base font-black tracking-tight leading-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                     {item.name}
                                   </h4>
                                   <p className={`text-xs font-bold mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                     {item.items.length} {language === 'he' ? 'הוצאות' : 'Expenses'}
                                   </p>
                                 </div>
                                 
                                 <div className={`w-12 h-12 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b]/80 border-[#1a211b]'} rounded-2xl flex items-center justify-center text-[#2ecc71] border flex-shrink-0 relative`}>
                                   <ReceiptText size={20} />
                                   <span className="absolute -top-1 -right-1 bg-[#2ecc71] text-[#005027] text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md">
                                     {item.items.length}
                                   </span>
                                 </div>
                                </div>
                             </div>

                             {/* Mobile Sub-status bar */}
                             <div className={`flex sm:hidden items-center justify-between px-5 pb-4 text-[10px] font-black ${isLight ? 'text-[#4a5a4c] border-t border-[#d1dbd2] bg-[#f4f7f4]' : 'text-[#869486] border-t border-[#1a211b]/20 bg-[#0a110b]/20'} pt-3 w-full`}>
                               <div className="flex items-center gap-1.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71]" />
                                 <span>{language === 'he' ? 'שולמו' : 'Paid'}: {totalPaid}</span>
                                </div>
                               <div className="flex items-center gap-1.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-[#f1c40f]" />
                                 <span>{language === 'he' ? 'ממתינים' : 'Pending'}: {totalPending}</span>
                               </div>
                             </div>

                             {isExpanded && (
                               <div className={`border-t ${isLight ? 'border-[#d1dbd2] bg-[#f9fbf9]' : 'border-[#1a211b]/50 bg-black/20'} p-3 sm:p-4 space-y-3 pl-3 sm:pl-10 border-l-0 sm:border-l-2 sm:border-l-[#2ecc71]/20 animate-in slide-in-from-top-2 duration-200`}>
                                 {item.items.map((subBill, sIdx) => {
                                   const isSubSelected = selectedBillIds.includes(subBill.id);
                                   const isSubHighlighted = highlightedBillId === subBill.id;
                                   const handleSubToggleSelect = (e: React.MouseEvent) => {
                                     e.stopPropagation();
                                     if (isSubSelected) {
                                       setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                     } else {
                                       setSelectedBillIds(prev => [...prev, subBill.id]);
                                     }
                                   };
                                   return (
                                     <React.Fragment key={`subbill-plan-${subBill.id || sIdx}-${sIdx}`}>
                                       {/* Desktop Child Card */}
                                       <div 
                                         id={`bill-${subBill.id}`}
                                         onClick={() => {
                                           if (selectedBillIds.length > 0) {
                                             if (isSubSelected) {
                                               setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                             } else {
                                               setSelectedBillIds(prev => [...prev, subBill.id]);
                                             }
                                           } else {
                                             onEditBill(subBill);
                                             onNavigate('add-expense', 'slide_up');
                                           }
                                         }}
                                         className={`hidden sm:flex border p-3.5 sm:p-4 rounded-lg flex-row sm:items-center justify-between gap-2.5 sm:gap-3 group transition-all cursor-pointer shadow-md active:scale-[0.99] ${
                                           isSubHighlighted 
                                             ? (isLight ? 'border-[#e67e22] ring-2 ring-[#e67e22] bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_15px_rgba(230,126,34,0.25)]' : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]')
                                             : isSubSelected 
                                             ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121a14]/90 shadow-[#2ecc71]/5')
                                             : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#2ece72]/50' : 'border-[#2ece72]/30 bg-[#121a14]/40 hover:border-[#2ece72]/50')
                                         }`}
                                       >
                                         <div className="flex items-center gap-3 font-sans min-w-0 text-left w-full sm:w-auto">
                                           <button
                                             type="button"
                                             onClick={handleSubToggleSelect}
                                             className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                           >
                                             {isSubSelected ? (
                                               <CheckSquare size={18} className="text-[#2ecc71]" />
                                             ) : (
                                               <Square size={18} className="text-[#3d4a3e] group-hover:text-[#2ecc71]/50 transition-colors" />
                                             )}
                                           </button>
                                           <div className="w-10 h-10 bg-[#1a211b]/80 rounded-lg flex items-center justify-center text-[#2ecc71] border border-[#1a211b] group-hover:border-[#2ecc71]/20 transition-all flex-shrink-0">
                                             {subBill.status === "Paid" ? <CheckCircle2 size={18} /> : <Clock size={18} className="text-[#f1c40f]" />}
                                           </div>
                                           <div className="min-w-0">
                                             <h4 className={`text-sm font-bold tracking-tight leading-tight truncate flex items-center gap-1.5 flex-wrap ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                                <span>{subBill.name}</span>
                                                <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded flex items-center gap-1 font-sans shrink-0 ${
                                                  subBill.recurringInterval && subBill.recurringInterval !== 'one-time' 
                                                    ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                                    : 'bg-[#869486]/15 text-[#869486]'
                                                }`}>
                                                  {subBill.recurringInterval && subBill.recurringInterval !== 'one-time' ? (
                                                    <Repeat size={8} className="stroke-[3]" />
                                                  ) : (
                                                    <span className="w-1 h-1 rounded-full bg-[#869486] shrink-0" />
                                                  )}
                                                  {getRecurringIntervalLabel(subBill.recurringInterval, language)}
                                                </span>
                                              </h4>
                                             <p className={`text-[10px] font-semibold mt-0.5 line-clamp-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                               {formatToDDMMYYYY(subBill.date)} <span className="opacity-30 px-1">•</span> {subBill.category || 'General'}
                                             </p>
                                           </div>
                                         </div>
                                         
                                         <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto mt-2 sm:mt-0 pt-0 sm:pt-0 sm:border-0 flex-shrink-0">
                                           <div className="text-left sm:text-right font-sans">
                                             <p className={'text-sm font-extrabold ' + (subBill.status === "Paid" ? "text-[#2ecc71]" : (isLight ? "text-[#0f1811]" : "text-white")) + " tracking-tight"}>
                                               {currencySymbol}{(Number(subBill.amount) || 0).toLocaleString()}
                                             </p>
                                             <button onClick={(e) => { e.stopPropagation(); const updatedBills = (property.bills || []).map(b => b.id === subBill.id ? { ...b, status: b.status === "Paid" ? "Pending" : "Paid" as any } : b); onUpdateProperty({ ...property, bills: updatedBills }); }} className={'text-[8px] font-black uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border-0 outline-none cursor-pointer hover:opacity-80 transition-all ' + (subBill.status === "Paid" ? "bg-[#2ecc71]/10 text-[#2ecc71]" : "bg-[#f1c40f]/10 text-[#f1c40f]") + " mt-0.5 inline-block"}>
                                               {subBill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                                             </button>
                                           </div>
                                           
                                           <button 
                                             onClick={(e) => {
                                               e.stopPropagation();
                                               setBillToDelete(subBill);
                                             }}
                                             className={`p-2 rounded-lg transition-all active:scale-90 cursor-pointer ${isLight ? 'bg-[#e2e8e2] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#2f372f]/40 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757]'}`}
                                             title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                                           >
                                             <Trash2 size={16} />
                                           </button>
                                         </div>
                                       </div>

                                       {/* Mobile Child Card - Styled exactly as expandable expand items.png */}
                                       <div 
                                         onClick={() => {
                                           if (selectedBillIds.length > 0) {
                                             if (isSubSelected) {
                                               setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                             } else {
                                               setSelectedBillIds(prev => [...prev, subBill.id]);
                                             }
                                           } else {
                                             onEditBill(subBill);
                                             onNavigate('add-expense', 'slide_up');
                                           }
                                         }}
                                         id={`bill-${subBill.id}-mob`}
                                         className={`flex sm:hidden border p-3.5 rounded-2xl items-center justify-between gap-3 group transition-all cursor-pointer shadow-lg active:scale-[0.99] ${
                                           isSubHighlighted 
                                             ? (isLight ? 'border-[#e67e22] ring-2 ring-[#e67e22] bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_15px_rgba(230,126,34,0.25)]' : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]')
                                             : isSubSelected 
                                             ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121c15]')
                                             : (isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#2ece72]/30 bg-[#0c120d]')
                                         }`}
                                       >
                                         {/* Left side: Flag, Amount & Status Badge */}
                                         <div className="flex items-center gap-2.5">
                                           {/* Delete Button */}
                                           <button 
                                             onClick={(e) => {
                                               e.stopPropagation();
                                               setBillToDelete(subBill);
                                             }}
                                             className={`p-1.5 rounded-lg transition-all active:scale-90 cursor-pointer flex items-center justify-center ${isLight ? 'bg-[#e2e8e2] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#2f372f]/40 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757]'}`}
                                             title={language === 'he' ? 'מחק' : 'Delete'}
                                           >
                                             <Trash2 size={12} />
                                           </button>
                                           
                                           {/* Amount & Status Badge */}
                                           <div className="flex flex-col items-start font-sans">
                                             <span className={`text-sm font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                               {currencySymbol}{(Number(subBill.amount) || 0).toLocaleString()}
                                             </span>
                                             <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full mt-1 ${
                                               subBill.status === 'Paid' ? 'bg-[#2ecc71]/10 text-[#2ecc71]' : 'bg-[#f1c40f]/10 text-[#f1c40f]'
                                             }`}>
                                               {subBill.status === 'Paid' ? (language === 'he' ? 'שולם' : 'PAID') : (language === 'he' ? 'ממתין' : 'PENDING')}
                                             </span>
                                           </div>
                                         </div>

                                         {/* Right side: Checkbox, Status Icon, Title & Date */}
                                         <div className="flex items-center gap-2.5 min-w-0">
                                           {/* Title & Date */}
                                           <div className="text-right min-w-0">
                                             <div className="flex items-center gap-1.5 justify-end">
                                               {subBill.recurringInterval && subBill.recurringInterval !== 'one-time' && (
                                                 <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-[#2ecc71]/15 text-[#2ecc71] font-sans">
                                                   {getRecurringIntervalLabel(subBill.recurringInterval, language)}
                                                 </span>
                                               )}
                                               {(!subBill.recurringInterval || subBill.recurringInterval === 'one-time') && (
                                                 <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-[#869486]/15 text-[#869486] font-sans">
                                                   {language === 'he' ? 'חד פעמי' : 'ONE-TIME'}
                                                 </span>
                                               )}
                                               {subBill.reminderDate && (
                                                 <span className="inline-flex items-center" title={formatToDDMMYYYY(subBill.reminderDate)}>
                                                   {new Date(subBill.reminderDate).getTime() < Date.now() ? (
                                                     <BellOff size={11} className="text-[#ba1a1a] shrink-0" />
                                                   ) : (
                                                     <Bell size={11} className="text-[#f1c40f] shrink-0" />
                                                   )}
                                                 </span>
                                               )}
                                               <h4 className={`text-xs font-bold tracking-tight leading-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                                 {subBill.name}
                                               </h4>
                                             </div>
                                             <p className={`text-[9px] font-semibold mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                               {formatToDDMMYYYY(subBill.date)}
                                             </p>
                                           </div>

                                           {/* Checkbox */}
                                           <button
                                             type="button"
                                             onClick={handleSubToggleSelect}
                                             className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                           >
                                             {isSubSelected ? (
                                               <CheckSquare size={16} className="text-[#2ecc71]" />
                                             ) : (
                                               <Square size={16} className="text-[#3d4a3e] group-hover:text-[#2ecc71]/50 transition-colors" />
                                             )}
                                           </button>
                                         </div>
                                       </div>
                                     </React.Fragment>
                                   );
                                 })}
                               </div>
                             )}
                           </div>
                         );
                       }
                       const bill = (renderedItem as { isGroup: false; bill: Bill }).bill;
                        const isSelected = selectedBillIds.includes(bill.id);
                        const isHighlighted = highlightedBillId === bill.id;
                        const handleToggleSelect = (e: React.MouseEvent) => {
                          e.stopPropagation();
                          if (isSelected) {
                            setSelectedBillIds(prev => prev.filter(id => id !== bill.id));
                          } else {
                            setSelectedBillIds(prev => [...prev, bill.id]);
                          }
                        };
                        return (
                          <div 
                            id={`bill-${bill.id}`}
                            key={`plan-bill-${bill.id}-${rIdx}`}
                            onClick={() => {
                              if (selectedBillIds.length > 0) {
                                if (isSelected) {
                                  setSelectedBillIds(prev => prev.filter(id => id !== bill.id));
                                } else {
                                  setSelectedBillIds(prev => [...prev, bill.id]);
                                }
                              } else {
                                onEditBill(bill);
                                onNavigate('add-expense', 'slide_up');
                              }
                            }}
                            className={`border rounded-2xl p-3.5 sm:p-4 group flex flex-col gap-2 transition-all cursor-pointer active:scale-[0.99] shadow-lg ${
                              isHighlighted 
                                ? (isLight ? 'border-[#e67e22] ring-2 ring-[#e67e22] bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_20px_rgba(230,126,34,0.25)]' : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]') 
                                : isSelected 
                                ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121a14]/90 shadow-[#2ecc71]/5 hover:border-[#2ecc71]/30') 
                                : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#2ece72]/50 shadow-sm' : 'border-[#2ece72]/30 bg-[#121a14] hover:border-[#2ece72]/50')
                            }`}
                          >
                            {/* MOBILE / TABLET LAYOUT (< lg) */}
                            <div className="flex flex-col gap-2 w-full lg:hidden">
                              {/* 1st Line: Checkbox + Expense Name (start) ... Amount (end - right in LTR, left in RTL) */}
                              <div className="flex items-center justify-between gap-3 w-full">
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  {/* Checkbox aligned with the y-position of the title */}
                                  <button
                                    type="button"
                                    onClick={handleToggleSelect}
                                    className="p-0.5 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                  >
                                    {isSelected ? (
                                      <CheckSquare size={18} className="text-[#2ecc71]" />
                                    ) : (
                                      <Square size={18} className={`hover:text-[#2ecc71]/50 transition-colors ${isLight ? 'text-[#a1b0a3]' : 'text-[#3d4a3e]'}`} />
                                    )}
                                  </button>
                                  <h4 className={`text-base font-bold tracking-tight leading-tight truncate capitalize ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                    {getPredefinedCategories(language).find(c => c.code.toLowerCase() === bill.name.toLowerCase())?.label || bill.name}
                                  </h4>
                                </div>
                                <div className="text-right shrink-0 font-sans">
                                  <p className={`text-base sm:text-lg font-black tracking-tight ${
                                    bill.status === 'Paid' ? 'text-[#2ecc71]' : (isLight ? 'text-[#0f1811]' : 'text-white')
                                  }`}>
                                    {currencySymbol}{(Number(bill.amount) || 0).toFixed(2)}
                                  </p>
                                </div>
                              </div>

                              {/* 2nd Line: Ordered LTR (expense date, frequency, status, alert icon) on left, Edit button on right */}
                              <div className="flex items-center justify-between gap-2 w-full mt-0.5">
                                <div className="flex items-center gap-2 flex-wrap min-w-0 font-sans">
                                  {/* 1. Expense date */}
                                  <span className={`text-[11px] font-semibold shrink-0 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                    {formatToDDMMYYYY(bill.date)}
                                  </span>
                                  <span className="w-1 h-1 rounded-full bg-[#869486]/40 shrink-0" />

                                  {/* 2. Frequency */}
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 font-sans shrink-0 ${
                                    bill.recurringInterval && bill.recurringInterval !== 'one-time' 
                                      ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                      : (isLight ? 'bg-[#869486]/15 text-[#4a5a4c]' : 'bg-[#869486]/15 text-[#869486]')
                                  }`}>
                                    {bill.recurringInterval && bill.recurringInterval !== 'one-time' ? (
                                      <Repeat size={9} className="stroke-[3]" />
                                    ) : (
                                      <span className="w-1 h-1 rounded-full bg-[#869486] shrink-0" />
                                    )}
                                    {getRecurringIntervalLabel(bill.recurringInterval, language)}
                                  </span>

                                  {/* 3. Status (paid/pending) */}
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const updatedBills = (property.bills || []).map(b => 
                                        b.id === bill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                      );
                                      onUpdateProperty({ ...property, bills: updatedBills });
                                    }}
                                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-all border-0 outline-none inline-block shrink-0 ${
                                      bill.status === 'Paid' 
                                        ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                        : 'bg-[#ffb961]/15 text-[#ffb961]'
                                    }`}
                                  >
                                    {bill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                                  </button>

                                  {/* 4. Alert icon (if defined) */}
                                  {bill.reminderDate && (
                                    <span className="inline-flex items-center shrink-0" title={formatToDDMMYYYY(bill.reminderDate)}>
                                      {new Date(bill.reminderDate).getTime() < Date.now() ? (
                                        <BellOff size={12} className="text-[#ba1a1a] shrink-0" />
                                      ) : (
                                        <Bell size={12} className="text-[#f1c40f] shrink-0" />
                                      )}
                                    </span>
                                  )}
                                </div>

                                {/* Delete button aligned to the right (left in RTL), replacing edit button, reduced in size by 10% */}
                                <button 
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setBillToDelete(bill);
                                  }}
                                  className={`w-8 h-8 rounded-lg transition-all active:scale-90 cursor-pointer flex items-center justify-center shrink-0 ${
                                    isLight ? 'bg-[#f0f4f0] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#1a211b] hover:bg-[#ba1a1a]/15 text-[#869486] hover:text-[#ff4757]'
                                  }`}
                                  title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            {/* DESKTOP LAYOUT (lg:flex) */}
                            <div className="hidden lg:flex flex-col gap-2.5 w-full">
                              {/* Top Row: Checkbox, Title & Subtitle */}
                              <div className="flex items-start gap-3 w-full text-left justify-between">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  {/* Checkbox */}
                                  <button
                                    type="button"
                                    onClick={handleToggleSelect}
                                    className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0 mt-1"
                                  >
                                    {isSelected ? (
                                      <CheckSquare size={20} className="text-[#2ecc71]" />
                                    ) : (
                                      <Square size={20} className={`transition-colors ${isLight ? 'text-[#a1b0a3] hover:text-[#2ecc71]/50' : 'text-[#3d4a3e] hover:text-[#2ecc71]/50'}`} />
                                    )}
                                  </button>

                                  {/* Title block */}
                                  <div className="min-w-0 flex-1 text-left">
                                    <h4 className={`font-bold text-lg leading-tight capitalize flex items-center gap-1.5 flex-wrap ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                      <span>{getPredefinedCategories(language).find(c => c.code.toLowerCase() === bill.name.toLowerCase())?.label || bill.name}</span>
                                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 font-sans shrink-0 ${
                                        bill.recurringInterval && bill.recurringInterval !== 'one-time' 
                                          ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                          : (isLight ? 'bg-[#869486]/15 text-[#4a5a4c]' : 'bg-[#869486]/15 text-[#869486]')
                                      }`}>
                                        {bill.recurringInterval && bill.recurringInterval !== 'one-time' ? (
                                          <Repeat size={10} className="stroke-[3]" />
                                        ) : (
                                          <span className="w-1.5 h-1.5 rounded-full bg-[#869486] shrink-0" />
                                        )}
                                        {getRecurringIntervalLabel(bill.recurringInterval, language)}
                                      </span>
                                      {bill.reminderDate && (
                                        <span className="inline-flex items-center ml-1" title={formatToDDMMYYYY(bill.reminderDate)}>
                                          {new Date(bill.reminderDate).getTime() < Date.now() ? (
                                            <BellOff size={11} className="text-[#ba1a1a] shrink-0" />
                                          ) : (
                                            <Bell size={11} className="text-[#f1c40f] shrink-0" />
                                          )}
                                        </span>
                                      )}
                                    </h4>
                                    <div className={`flex items-center gap-2 mt-1 text-xs font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                      <button 
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const updatedBills = (property.bills || []).map(b => 
                                            b.id === bill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                          );
                                          onUpdateProperty({ ...property, bills: updatedBills });
                                        }}
                                        className={`text-[9px] font-black uppercase tracking-[0.1em] px-2.5 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-all border-0 outline-none inline-block ${
                                          bill.status === 'Paid' 
                                            ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                            : 'bg-[#ffb961]/15 text-[#ffb961]'
                                        }`}
                                      >
                                        {bill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                                      </button>
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#869486] shrink-0" />
                                      <span>{formatToDDMMYYYY(bill.date)}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Desktop-only Big Amount */}
                                <div className="flex flex-col items-end shrink-0 font-sans text-right">
                                  <p className={`text-2xl font-black tracking-tight ${
                                    bill.status === 'Paid' ? 'text-[#2ecc71]' : (isLight ? 'text-[#0f1811]' : 'text-white')
                                  }`}>
                                    {currencySymbol}{(Number(bill.amount) || 0).toFixed(2)}
                                  </p>
                                </div>
                              </div>

                              {/* Desktop Actions */}
                              <div className="flex items-center gap-2 lg:ml-auto">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const duplicated: Bill = {
                                      ...bill,
                                      id: 'bill_' + Math.random().toString(36).substr(2, 9),
                                      name: `${bill.name} (Copy)`
                                    };
                                    onUpdateProperty({ ...property, bills: [...(property.bills || []), duplicated] });
                                  }}
                                  className={`p-2.5 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center ${
                                    isLight ? 'bg-[#f0f4f0] border border-[#d1dbd2] hover:bg-[#2ecc71]/15 text-[#4a5a4c] hover:text-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/10 hover:bg-[#2ecc71]/15 text-[#dce5da]/60 hover:text-[#2ecc71]'
                                  }`}
                                  title={language === 'he' ? 'שכפל הוצאה' : 'Duplicate Expense'}
                                >
                                  <Copy size={18} />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setBillToDelete(bill);
                                  }}
                                  className={`p-2.5 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center ${
                                    isLight ? 'bg-[#f0f4f0] border border-[#d1dbd2] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#1a211b] border border-[#3d4a3e]/10 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757]'
                                  }`}
                                  title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}


                    </div>
                  )}

                  {/* Phase-curated blogs for Expenses in PLAN/WORK */}
                  <PhaseBlogCardsSection
                    phase={phaseTag}
                    language={language}
                    isLight={isLight}
                    onSelectArticle={onSelectBlogArticle}
                    onNavigate={onNavigate}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </main>

      {/* Floating Multi-Select Action Bar */}
      <AnimatePresence>
        {selectedBillIds.length > 0 && (
          <motion.div key="propertyviews-motion-div-l2179"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[400] w-full max-w-md px-4 font-sans"
          >
            <div className={`${isLight ? 'bg-white/95 border-[#2ecc71]/40 shadow-xl text-[#0f1811]' : 'bg-[#0b120c]/90 border-[#2ecc71]/40 shadow-2xl shadow-[#2ecc71]/10 text-white'} border rounded-2xl p-4 flex items-center justify-between gap-3 backdrop-blur-md`}>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-emerald-400 font-black tracking-wide">
                  {language === 'he' ? 'בחירה מרובה' : 'MULTI-SELECT'}
                </span>
                <span className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                  {language === 'he' ? `${selectedBillIds.length} הוצאות נבחרו` : `${selectedBillIds.length} items`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const updatedBills = (property.bills || []).map(b => 
                      selectedBillIds.includes(b.id) ? { ...b, status: 'Paid' as any } : b
                    );
                    onUpdateProperty({ ...property, bills: updatedBills });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'סומן כרווח שולם בהצלחה!' : 'Successfully marked as Paid!');
                  }}
                  className="bg-[#2ecc71]/10 border border-[#2ecc71]/20 hover:bg-[#2ecc71]/20 text-[#2ecc71] font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'שולם' : 'Paid'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updatedBills = (property.bills || []).map(b => 
                      selectedBillIds.includes(b.id) ? { ...b, status: 'Pending' as any } : b
                    );
                    onUpdateProperty({ ...property, bills: updatedBills });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'סומן כממתין בהצלחה!' : 'Successfully marked as Pending!');
                  }}
                  className="bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-400 font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ממתין' : 'Pending'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const milestoneExpIds = selectedBillIds.filter(id => id.startsWith('ms-exp-'));
                    let updatedMilestones = property.milestones;
                    if (milestoneExpIds.length > 0 && property.milestones) {
                      updatedMilestones = property.milestones.map(m => ({
                        ...m,
                        expenses: (m.expenses || []).filter(e => !milestoneExpIds.includes(`ms-exp-${m.id}-${e.id}`))
                      }));
                    }
                    const updatedBills = (property.bills || []).filter(b => 
                      !selectedBillIds.includes(b.id)
                    );
                    onUpdateProperty({ ...property, bills: updatedBills, milestones: updatedMilestones });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'ההוצאות שנבחרו נמחקו' : 'Deleted selected');
                  }}
                  className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'מחק' : 'Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBillIds([])}
                  className={`${isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'} font-bold text-xs px-2 cursor-pointer`}
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div key="propertyviews-motion-div-l2261"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[500] bg-[#1a211b] border border-[#2ecc71]/40 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 whitespace-nowrap font-sans"
          >
            <CheckCircle2 className="text-[#2ecc71]" size={18} />
            <span className="text-white font-bold text-sm">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

<div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="properties" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>

      {/* Confirmation Modals */}
      <AnimatePresence>
        {isAddMenuOpen && (
          <div key="propertyviews-div-l2280" className="fixed inset-0 z-[200] flex items-end justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg sm:max-w-xl bg-[#0a110b] rounded-t-[2.5rem] p-4 sm:p-6 shadow-2xl border-x border-t border-[#1a211b] space-y-3 pb-8"
            >
              <div className="w-12 h-1 bg-[#1a211b] rounded-full mx-auto mb-4" />
              
              <button 
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onAddContact();
                }}
                className="w-full bg-[#121a14] p-4 px-4 sm:px-5 rounded-2xl flex items-center gap-4 border border-[#1a211b] hover:border-[#2ecc71]/40 active:scale-98 transition-all text-left cursor-pointer"
              >
                <div className="w-12 h-12 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71] shrink-0">
                  <UserPlus size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">{t.property.addContact}</h4>
                  <p className="text-[#869486] text-xs">Create a new contact entry</p>
                </div>
              </button>

              <button 
                onClick={() => {
                  setIsAddMenuOpen(false);
                  setIsLinkModalOpen(true);
                }}
                className="w-full bg-[#121a14] p-4 px-4 sm:px-5 rounded-2xl flex items-center gap-4 border border-[#1a211b] hover:border-[#3498db]/40 active:scale-98 transition-all text-left cursor-pointer"
              >
                <div className="w-12 h-12 bg-[#3498db]/10 rounded-xl flex items-center justify-center text-[#3498db] shrink-0">
                  <Link size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">{t.property.linkContact}</h4>
                  <p className="text-[#869486] text-xs">Select from your existing contacts</p>
                </div>
              </button>

              <button 
                onClick={() => {
                  handleDeviceImport();
                }}
                className="w-full bg-[#121a14] p-4 px-4 sm:px-5 rounded-2xl flex items-center gap-4 border border-[#1a211b] hover:border-[#f1c40f]/40 active:scale-98 transition-all text-left cursor-pointer"
              >
                <div className="w-12 h-12 bg-[#f1c40f]/10 rounded-xl flex items-center justify-center text-[#f1c40f] shrink-0">
                  <Download size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">{t.property.importFromDevice}</h4>
                  <p className="text-[#869486] text-xs">Import via system contact picker</p>
                </div>
              </button>

              <button 
                onClick={() => setIsAddMenuOpen(false)}
                className="w-full py-4 rounded-xl text-[#869486] font-bold text-base mt-2 hover:text-white transition-colors cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </motion.div>
          </div>
        )}

        {isLinkModalOpen && (
          <div key="propertyviews-div-l2354" className="fixed inset-0 z-[210] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLinkModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#121a14] rounded-[3rem] p-8 shadow-2xl border border-[#1a211b] max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-3xl font-black text-white tracking-tight">{t.property.selectContact}</h3>
                <button 
                  onClick={() => setIsLinkModalOpen(false)}
                  className="w-12 h-12 bg-[#1a211b] rounded-2xl flex items-center justify-center text-[#869486] hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 no-scrollbar space-y-4">
                {globalContacts.filter(gc => !(property.contacts || []).some(pc => pc.id === gc.id)).length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-[#869486] font-medium text-lg">All existing contacts are already linked.</p>
                  </div>
                ) : (
                  globalContacts
                    .filter(gc => !(property.contacts || []).some(pc => pc.id === gc.id))
                    .map((gc, gIdx) => (
                      <button
                        key={`gc-${gc.id || gIdx}-${gIdx}`}
                        onClick={() => handleLinkExisting(gc)}
                        className="w-full bg-[#1a211b] p-5 rounded-[2rem] flex items-center gap-5 border border-transparent hover:border-[#2ecc71]/40 transition-all text-left active:scale-[0.98]"
                      >
                        <div className="w-16 h-16 bg-[#2ecc71]/5 rounded-2xl flex items-center justify-center text-[#2ecc71] border border-[#2ecc71]/10 overflow-hidden">
                          {gc.imageUrl ? (
                             <img src={gc.imageUrl} alt={gc.firstName} className="w-full h-full object-cover" />
                          ) : (
                             <User size={28} />
                          )}
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-white">{gc.firstName} {gc.lastName}</h4>
                          <p className="text-[#869486] text-sm">{gc.profession} • {gc.company}</p>
                        </div>
                      </button>
                    ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {milestoneToDelete && (
          <div key="propertyviews-div-l2412" className="fixed inset-0 z-[500] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMilestoneToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                <AlertCircle size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">Delete Milestone?</h3>
              <p className="text-[#869486] text-sm leading-relaxed mb-8">
                Are you sure you want to delete <span className="text-white font-bold">{milestoneToDelete.name}</span>? This action cannot be undone.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteMilestone(milestoneToDelete.id);
                    setMilestoneToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20"
                >
                  Delete Permanently
                </button>
                <button 
                  onClick={() => setMilestoneToDelete(null)}
                  className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95"
                >
                  Keep Milestone
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {taskToDelete && (
          <div key="propertyviews-div-l2455" className="fixed inset-0 z-[500] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTaskToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              dir={isRTL ? "rtl" : "ltr"}
              className="relative bg-[#121a14] border border-[#ba1a1a]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-[#ba1a1a]/10 rounded-xl flex items-center justify-center text-[#ba1a1a] mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                {language === 'he' ? 'למחוק משימה?' : 'Delete Task?'}
              </h3>
              <p className="text-[#869486] text-sm leading-relaxed mb-8">
                {language === 'he' ? (
                  <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{taskToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                ) : (
                  <>Are you sure you want to remove <span className="text-white font-bold">{taskToDelete.name}</span>? This action cannot be undone.</>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteTask(taskToDelete.id);
                    setTaskToDelete(null);
                  }}
                  className="w-full bg-[#ba1a1a] hover:bg-[#93000a] text-white font-bold py-4 rounded-xl active:scale-95 transition-all cursor-pointer shadow-lg shadow-[#ba1a1a]/20"
                >
                  {language === 'he' ? 'מחק משימה' : 'Delete Task'}
                </button>
                <button 
                  onClick={() => setTaskToDelete(null)}
                  className="w-full bg-[#1a211b] hover:bg-[#252f26] text-[#869486] hover:text-white font-bold py-4 rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {billToDelete && (
          <div key="propertyviews-div-l2498" className="fixed inset-0 z-[500] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBillToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              dir={isRTL ? "rtl" : "ltr"}
              className="relative bg-[#121a14] border border-[#ba1a1a]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-[#ba1a1a]/10 rounded-xl flex items-center justify-center text-[#ba1a1a] mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                {language === 'he' ? 'למחוק הוצאה?' : 'Delete Expense?'}
              </h3>
              <p className="text-[#869486] text-sm leading-relaxed mb-8">
                {language === 'he' ? (
                  <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{billToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                ) : (
                  <>Are you sure you want to remove <span className="text-white font-bold">{billToDelete.name}</span>? This action cannot be undone.</>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteBill(billToDelete.id);
                    setBillToDelete(null);
                  }}
                  className="w-full bg-[#ba1a1a] hover:bg-[#93000a] text-white font-bold py-4 rounded-xl active:scale-95 transition-all cursor-pointer shadow-lg shadow-[#ba1a1a]/20"
                >
                  {language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                </button>
                <button 
                  onClick={() => setBillToDelete(null)}
                  className="w-full bg-[#1a211b] hover:bg-[#252f26] text-[#869486] hover:text-white font-bold py-4 rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ExpenseStatisticsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        expenses={phaseBills}
        language={language}
        currencySymbol={currencySymbol}
        onNavigate={onNavigate}
      />

      {/* CSV Import Review Dialog */}
      {isCsvReviewOpen && (
        <div className="fixed inset-0 bg-[#0a110b]/85 backdrop-blur-md z-[2000] flex items-center justify-center p-6 text-[#dce5da]">
          <div className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-6 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in duration-200 text-left">
            <h3 className="text-xl font-black text-white tracking-tight mb-2">
              {language === 'he' ? 'ייבוא הוצאות מ-CSV' : 'CSV Import Review'}
            </h3>
            
            {csvError ? (
              <div className="space-y-4">
                <div className="p-4 bg-red-400/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-semibold">
                  {csvError}
                </div>
                <button
                  type="button"
                  onClick={() => setIsCsvReviewOpen(false)}
                  className="w-full bg-[#1a211b] hover:bg-[#252f26] text-[#869486] font-bold py-3.5 rounded-xl transition-all cursor-pointer active:scale-95 text-center"
                >
                  {language === 'he' ? 'סגור' : 'Close'}
                </button>
              </div>
            ) : csvResult && (
              <div className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-[#1a211b] border border-[#3d4a3e]/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'סה"כ שורות' : 'Total Rows'}
                    </span>
                    <span className="text-lg font-extrabold text-[#dce5da]">{csvResult.totalCount}</span>
                  </div>
                  <div className="bg-[#2ecc71]/10 border border-[#2ecc71]/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'תקין לייבוא' : 'Parsed Ready'}
                    </span>
                    <span className="text-lg font-black text-emerald-400">{csvResult.successCount}</span>
                  </div>
                  <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'שגיאות' : 'Failed'}
                    </span>
                    <span className="text-lg font-black text-rose-400">{csvResult.failedCount}</span>
                  </div>
                </div>

                {/* Warnings / Errors Log */}
                {csvResult.errors.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#869486] block">
                      {language === 'he' ? 'דוח שגיאות ואימות:' : 'Validation Warnings / Errors:'}
                    </span>
                    <div className="bg-[#0a110b] border border-[#1a211b] rounded-xl p-3.5 max-h-48 overflow-y-auto space-y-2">
                      {csvResult.errors.map((err, i) => (
                        <div key={`csv-err-${err.line}-${i}`} className="text-xs border-b border-[#1a211b]/85 pb-2 last:border-0 last:pb-0">
                          <span className="font-extrabold text-rose-400 block mb-0.5">
                            {language === 'he' ? `שורה ${err.line}:` : `Line ${err.line}:`}
                          </span>
                          <p className="text-[#869486] font-medium leading-relaxed mb-1">{err.error}</p>
                          <span className="font-mono text-[10px] text-[#5c6e5f] block truncate">
                            {language === 'he' ? 'תוכן שורה:' : 'Raw Row:'} {err.rawRow}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {csvResult.newSuppliersToCreate && csvResult.newSuppliersToCreate.length > 0 && (
                  <div className="space-y-2 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 animate-pulse animate-duration-1000">
                      <AlertCircle size={14} className="shrink-0" />
                      {language === 'he' ? 'שים לב: ייווצרו ספקים חדשים' : 'Attention: New Suppliers / Services Added'}
                    </span>
                    <p className="text-[11px] text-[#869486] leading-relaxed animate-in fade-in duration-300">
                      {language === 'he' 
                        ? 'השמות הבאים מהקובץ לא קיימים במערכת, ויוספו אוטומטית כספקים/שירותים חדשים:' 
                        : 'The following names do not exist in your services list, and will be automatically created as new suppliers:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto w-full">
                      {csvResult.newSuppliersToCreate.map((sup, i) => (
                        <span key={`csv-new-sup-${sup}-${i}`} className="text-[10px] font-mono bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded border border-amber-500/10">
                          {sup}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Success message */}
                {csvResult.successCount > 0 ? (
                  <p className="text-xs text-[#869486] font-medium leading-relaxed">
                    {language === 'he' 
                      ? `לחץ 'אשר וייבא' כדי להוסיף ${csvResult.successCount} פריטי הוצאות חדשים לנכס זה.` 
                      : `Click 'Approve & Import' to commit ${csvResult.successCount} valid expense items to this property.`}
                  </p>
                ) : (
                  <p className="text-xs text-rose-400 font-semibold leading-relaxed">
                    {language === 'he' 
                      ? 'לא נמצאו שורות תקינות לייבוא מתוך קובץ ה-CSV.' 
                      : 'No valid rows found to be imported from the CSV file.'}
                  </p>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCsvReviewOpen(false)}
                    className="flex-1 bg-[#1a211b] hover:bg-[#252f26] text-[#869486] font-bold py-3 px-4 rounded-xl transition-all cursor-pointer active:scale-95 text-center text-sm"
                  >
                    {language === 'he' ? 'ביטול' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={csvResult.successCount === 0}
                    onClick={handleConfirmImport}
                    className="flex-1 bg-[#2ecc71] hover:bg-[#27ae60] disabled:bg-[#3d4a3e]/30 disabled:text-[#869486] disabled:border-0 text-[#090f0a] font-black py-3 px-4 rounded-xl transition-all cursor-pointer active:scale-95 text-center text-sm"
                  >
                    {language === 'he' ? 'אשר וייבא' : 'Approve & Import'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PropertyReadyView({ 
  property, 
  onNavigate, 
  onSetViewPhase,
  tenants, 
  onDeleteTenant, 
  onEditTenant,
  onAddTenant,
  onDeleteTask,
  onEditTask,
  onUpdateProperty,
  onDeleteBill,
  onEditBill,
  onAddExpense,
  activeTab,
  setActiveTab,
  suppliers = [],
  setSuppliers,
  properties = [],
  userProfile,
  onShowUpgrade,
  onOpenCurrencyConverter,
  alertNavigationTarget,
  onClearAlertNavigationTarget,
  onSelectBlogArticle
}: { 
  property: Property, 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onSetViewPhase: (phase: 'planning' | 'work' | 'ready' | null) => void,
  tenants: Tenant[], 
  onDeleteTenant: (id: string) => void, 
  onEditTenant: (t: Tenant) => void,
  onAddTenant: () => void,
  onDeleteTask: (id: string) => void,
  onEditTask: (t: MilestoneTask) => void,
  onUpdateProperty: (p: Property, silent?: boolean) => void,
  onDeleteBill: (id: string) => void,
  onEditBill: (b: Bill) => void,
  onAddExpense?: () => void,
  activeTab: string,
  setActiveTab: (s: string) => void,
  suppliers?: SupplierService[],
  setSuppliers?: React.Dispatch<React.SetStateAction<SupplierService[]>>,
  properties?: Property[],
  userProfile?: UserProfile,
  onShowUpgrade?: (title: string, message: string) => void,
  onOpenCurrencyConverter?: () => void,
  alertNavigationTarget?: { type: string; id: string; timestamp: number } | null,
  onClearAlertNavigationTarget?: () => void,
  onSelectBlogArticle?: (article: BlogArticle) => void
}) {
  const { t, isRTL, language, currencySymbol: globalCurrencySymbol, theme } = useLanguage();
  const isLight = theme === 'light';
  const isPro = userProfile ? checkIsPremiumActive(userProfile) : false;
  const isAdVisible = !isPro && adService.isAdEligible();
  const currencySymbol = getPropertyCurrency(property, globalCurrencySymbol);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [isTenantsRadarOpen, setIsTenantsRadarOpen] = useState(false);
  const [isCalendarSyncClosed, setIsCalendarSyncClosed] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (
          window.localStorage.getItem('property_genius_hide_calendar_sync') === 'true' ||
          window.localStorage.getItem('hide_calendar_sync_banner') === 'true'
        ) {
          return true;
        }
      }
    } catch (e) {}
    return (
      safeLocalStorageGetItem('property_genius_hide_calendar_sync') === 'true' ||
      safeLocalStorageGetItem('hide_calendar_sync_banner') === 'true'
    );
  });
  const [isTenantsRadarClosed, setIsTenantsRadarClosed] = useState(() => {
    return safeLocalStorageGetItem('hide_tenants_radar_banner') === 'true';
  });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (
          window.localStorage.getItem('property_genius_hide_calendar_sync') === 'true' ||
          window.localStorage.getItem('hide_calendar_sync_banner') === 'true'
        ) {
          setIsCalendarSyncClosed(true);
          return;
        }
      }
    } catch (e) {}
    if (
      safeLocalStorageGetItem('property_genius_hide_calendar_sync') === 'true' ||
      safeLocalStorageGetItem('hide_calendar_sync_banner') === 'true'
    ) {
      setIsCalendarSyncClosed(true);
    }
  }, [property.id]);
  const [highlightedTenantId, setHighlightedTenantId] = useState<string | null>(null);
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);
  const [highlightedBillId, setHighlightedBillId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightedTenantId) {
      const timer = setTimeout(() => {
        setHighlightedTenantId(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [highlightedTenantId]);

  useEffect(() => {
    if (highlightedTaskId) {
      const timer = setTimeout(() => {
        setHighlightedTaskId(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [highlightedTaskId]);

  useEffect(() => {
    if (highlightedBillId) {
      const timer = setTimeout(() => {
        setHighlightedBillId(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [highlightedBillId]);

  useEffect(() => {
    if (alertNavigationTarget && alertNavigationTarget.id) {
      const { type, id } = alertNavigationTarget;
      
      if (type === 'task') {
        setActiveTab('Tasks');
        setHighlightedTaskId(id);
      } else if (type === 'bill') {
        setActiveTab('Expenses');
        setExpenseStatusFilter('all');
        setHighlightedBillId(id);
        
        // Auto-expand recurring/grouped bills so the highlighted bill is immediately visible
        const targetBill = (property.bills || []).find(b => b.id === id);
        if (targetBill && targetBill.name) {
          const key = targetBill.name.trim().toLowerCase();
          setExpandedGroups(prev => ({
            ...prev,
            [key]: true
          }));
        }
      } else if (type === 'tenant') {
        setActiveTab('Tenants');
        setHighlightedTenantId(id);
      }

      const scrollToTarget = () => {
        const desktopEl = document.getElementById(`${type}-${id}`);
        const mobileEl = document.getElementById(`${type}-${id}-mob`);
        let el: HTMLElement | null = null;
        if (desktopEl && desktopEl.offsetParent !== null) {
          el = desktopEl;
        } else if (mobileEl && mobileEl.offsetParent !== null) {
          el = mobileEl;
        } else {
          el = desktopEl || mobileEl;
        }
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };

      setTimeout(scrollToTarget, 220);
      setTimeout(scrollToTarget, 450);

      if (onClearAlertNavigationTarget) {
        onClearAlertNavigationTarget();
      }
    }
  }, [alertNavigationTarget, property.bills, onClearAlertNavigationTarget, setActiveTab]);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<MilestoneTask | null>(null);
  const [billToDelete, setBillToDelete] = useState<Bill | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRevenueExpanded, setIsRevenueExpanded] = useState(false);
  const [isExpensesExpanded, setIsExpensesExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [taskSortOrder, setTaskSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [expenseSortOrder, setExpenseSortOrder] = useState<'latest' | 'oldest'>('latest');

  // Drag & drop state for tenants
  const [draggedTenantId, setDraggedTenantId] = useState<string | null>(null);
  const [localTenants, setLocalTenants] = useState<Tenant[]>([]);

  useEffect(() => {
    const filtered = deduplicateTenants(tenants.filter(t => t.propertyId === property.id));
    const savedOrderStr = safeLocalStorageGetItem(`property_genius_tenants_order_${property.id}`);
    if (savedOrderStr) {
      try {
        const orderIds = JSON.parse(savedOrderStr) as string[];
        const sorted = [...filtered].sort((a, b) => {
          const idxA = orderIds.indexOf(a.id);
          const idxB = orderIds.indexOf(b.id);
          if (idxA === -1 && idxB === -1) return 0;
          if (idxA === -1) return 1;
          if (idxB === -1) return -1;
          return idxA - idxB;
        });
        setLocalTenants(deduplicateTenants(sorted));
      } catch (e) {
        setLocalTenants(filtered);
      }
    } else {
      setLocalTenants(filtered);
    }
  }, [tenants, property.id]);

  const persistTenantsOrder = (ordered: Tenant[]) => {
    setLocalTenants(ordered);
    const orderIds = ordered.map(t => t.id);
    safeLocalStorageSetItem(`property_genius_tenants_order_${property.id}`, JSON.stringify(orderIds));
  };

  const handleTenantDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTenantId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleTenantDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedTenantId === null || draggedTenantId === id) return;

    const fromIndex = localTenants.findIndex(t => t.id === draggedTenantId);
    const toIndex = localTenants.findIndex(t => t.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(localTenants) as Tenant[];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    persistTenantsOrder(reordered);
  };

  const handleTenantDragEnd = () => {
    setDraggedTenantId(null);
  };

  const handleTenantMove = (id: string, direction: 'up' | 'down') => {
    const index = localTenants.findIndex(t => t.id === id);
    if (index === -1) return;
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= localTenants.length) return;

    const reordered = Array.from(localTenants) as Tenant[];
    const [removed] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, removed);
    
    persistTenantsOrder(reordered);
  };

  // Drag & drop state for Ready Phase Tasks
  const [draggedReadyTaskId, setDraggedReadyTaskId] = useState<string | null>(null);

  const handleReadyTaskDragStart = (e: React.DragEvent, id: string) => {
    setDraggedReadyTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleReadyTaskDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedReadyTaskId === null || draggedReadyTaskId === id) return;

    const tasks = property.tasks || [];
    const fromIndex = tasks.findIndex(t => t.id === draggedReadyTaskId);
    const toIndex = tasks.findIndex(t => t.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    onUpdateProperty({ ...property, tasks: reordered }, true);
  };

  const handleReadyTaskDragEnd = () => {
    setDraggedReadyTaskId(null);
  };

  const handleReadyTaskMove = (id: string, direction: 'up' | 'down') => {
    const tasks = property.tasks || [];
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return;

    const readyTasksList = (property.tasks || []).filter(t => t.phase === 'ready');
    const filteredIndex = readyTasksList.findIndex(t => t.id === id);
    if (filteredIndex === -1) return;
    const nextFilteredIndex = direction === 'up' ? filteredIndex - 1 : filteredIndex + 1;
    if (nextFilteredIndex < 0 || nextFilteredIndex >= readyTasksList.length) return;

    const nextId = readyTasksList[nextFilteredIndex].id;
    const toIndex = tasks.findIndex(t => t.id === nextId);
    if (toIndex === -1) return;

    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(index, 1);
    reordered.splice(toIndex, 0, removed);

    onUpdateProperty({ ...property, tasks: reordered }, true);
  };
  
  // CSV Import States
  const [csvResult, setCsvResult] = useState<CSVValidationResult | null>(null);
  const [isCsvReviewOpen, setIsCsvReviewOpen] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedBillIds, setSelectedBillIds] = useState<string[]>([]);
  const [expenseStatusFilter, setExpenseStatusFilter] = useState<'all' | 'Pending' | 'Paid'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (message: string) => {
    setToastMessage(message);
  };
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  useEffect(() => {
    setSelectedBillIds([]);
  }, [activeTab]);

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const result = validateAndParseCSV(text, property.id, 'ready', suppliers);
      if ('error' in result) {
        setCsvError(result.error);
        setCsvResult(null);
        setIsCsvReviewOpen(true);
      } else {
        setCsvResult(result);
        setCsvError(null);
        setIsCsvReviewOpen(true);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!csvResult || csvResult.validBills.length === 0) return;

    // Create new suppliers/services if not exist
    if (csvResult.newSuppliersToCreate && csvResult.newSuppliersToCreate.length > 0 && setSuppliers) {
      const newSeps = csvResult.newSuppliersToCreate.map(name => createNewSupplierFromCsv(name, property.id, language));
      setSuppliers(prev => [...prev, ...newSeps]);
    }

    const currentBills = property.bills || [];
    const updatedBills = [...currentBills, ...csvResult.validBills];
    onUpdateProperty({
      ...property,
      bills: updatedBills
    });
    setIsCsvReviewOpen(false);
    setCsvResult(null);
    setShowConfetti(true);
  };
  const isBlocked = !property.workCompleted;
  const missingPhase = !property.planningCompleted 
    ? (language === 'he' ? 'שלב התכנון' : 'Planning Phase') 
    : (language === 'he' ? 'שלב העבודה' : 'Work Phase');
  
  const propertyTenants = deduplicateTenants(localTenants);

  const readyTasks = useMemo(() => {
    return (property.tasks || []).filter(t => t.phase === 'ready');
  }, [property.tasks]);

  const readyBills = useMemo(() => {
    const directBills = (property.bills || []).filter(b => b.phase === 'ready');
    const milestoneBills: Bill[] = [];
    (property.milestones || []).forEach(m => {
      const mPhase = m.phase || (property.status === 'ready' ? 'ready' : property.status === 'work' ? 'work' : 'planning');
      if (mPhase === 'ready' && m.expenses && m.expenses.length > 0) {
        m.expenses.forEach(exp => {
          let formattedDate = exp.date;
          if (exp.date) {
            const parsed = parseFinancialDate(exp.date);
            if (parsed) {
              const yyyy = parsed.getFullYear();
              const mm = String(parsed.getMonth() + 1).padStart(2, '0');
              const dd = String(parsed.getDate()).padStart(2, '0');
              formattedDate = `${yyyy}-${mm}-${dd}`;
            }
          }
          milestoneBills.push({
            id: `ms-exp-${m.id}-${exp.id}`,
            propertyId: property.id,
            name: exp.name ? `${exp.name} (${m.name || 'Milestone'})` : (m.name || 'Milestone Expense'),
            amount: parseNumericAmount(exp.amount),
            date: formattedDate || new Date().toISOString().split('T')[0],
            status: 'Paid',
            category: 'Milestones',
            notes: exp.details || '',
            phase: 'ready',
          });
        });
      }
    });
    return [...directBills, ...milestoneBills].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [property.bills, property.milestones, property.status]);

  const filteredReadyBills = useMemo(() => {
    if (expenseStatusFilter === 'all') return readyBills;
    return readyBills.filter(b => b.status === expenseStatusFilter);
  }, [readyBills, expenseStatusFilter]);

  const sortedReadyTasks = useMemo(() => {
    return [...readyTasks].sort((a, b) => {
      const timeA = getItemCreationTime(a);
      const timeB = getItemCreationTime(b);
      return taskSortOrder === 'latest' ? timeB - timeA : timeA - timeB;
    });
  }, [readyTasks, taskSortOrder]);

  const sortedReadyBills = useMemo(() => {
    return [...filteredReadyBills].sort((a, b) => {
      const timeA = getItemCreationTime(a);
      const timeB = getItemCreationTime(b);
      return expenseSortOrder === 'latest' ? timeB - timeA : timeA - timeB;
    });
  }, [filteredReadyBills, expenseSortOrder]);

  const handleToggleStatusFilter = (status: 'Pending' | 'Paid') => {
    setExpenseStatusFilter(prev => prev === status ? 'all' : status);
  };

  const getRenderableBills = (bills: Bill[]) => {
    const counts: Record<string, number> = {};
    bills.forEach(b => {
      const key = b.name.trim().toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    });

    const result: ({ isGroup: true; name: string; items: Bill[] } | { isGroup: false; bill: Bill })[] = [];
    const processedGroups = new Set<string>();

    bills.forEach(b => {
      const key = b.name.trim().toLowerCase();
      if (counts[key] > 5) {
        if (!processedGroups.has(key)) {
          processedGroups.add(key);
          const groupItems = bills.filter(item => item.name.trim().toLowerCase() === key);
          result.push({
            isGroup: true,
            name: b.name,
            items: groupItems
          });
        }
      } else {
        result.push({
          isGroup: false,
          bill: b
        });
      }
    });

    return result;
  };

  // High-level Actions Timeline calculations & states
  const timelineTasks = useMemo(() => {
    return readyTasks.map(task => {
      let d = task.dueDate ? new Date(task.dueDate) : (task.reminderDate ? new Date(task.reminderDate) : null);
      if (!d) {
        let seed = 0;
        for (let i = 0; i < task.id.length; i++) {
          seed += task.id.charCodeAt(i);
        }
        const fallbackMonth = (seed % 12);
        const fallbackDay = 1 + (seed % 28);
        d = new Date(2026, fallbackMonth, fallbackDay);
      }
      return {
        id: task.id,
        type: 'task' as const,
        name: task.name,
        date: d,
        color: '#3498db'
      };
    });
  }, [readyTasks]);

  const timelineExpenses = useMemo(() => {
    return readyBills.map(bill => {
      const d = bill.date ? new Date(bill.date) : new Date();
      return {
        id: bill.id,
        type: 'expense' as const,
        name: bill.name || (language === 'he' ? 'הוצאה' : 'Expense'),
        date: d,
        color: '#ff5252'
      };
    });
  }, [readyBills, language]);

  const timelineTenants = useMemo(() => {
    const list: any[] = [];
    propertyTenants.forEach(tenant => {
      const payments = getTenantPayments(tenant);
      if (payments.length > 0) {
        payments.forEach((payment, pIdx) => {
          list.push({
            id: tenant.id,
            type: 'tenant' as const,
            name: `${language === 'he' ? 'דמי שכירות:' : 'Rent payment:'} ${tenant.firstName} ${tenant.lastName} (${currencySymbol}${payment.amount})`,
            date: payment.date,
            color: '#2ecc71',
            amount: payment.amount
          });
        });
      } else {
        const amt = parseFloat(tenant.amount || '0');
        if (amt > 0) {
          let d: Date | null = null;
          if (tenant.startDate) {
            d = new Date(tenant.startDate);
          } else {
            let seed = 0;
            for (let i = 0; i < tenant.id.length; i++) {
              seed += tenant.id.charCodeAt(i);
            }
            const fallbackMonth = (seed % 12);
            d = new Date(2026, fallbackMonth, 10);
          }
          list.push({
            id: tenant.id,
            type: 'tenant' as const,
            name: `${language === 'he' ? 'דמי שכירות:' : 'Rent payment:'} ${tenant.firstName} ${tenant.lastName}`,
            date: d,
            color: '#2ecc71',
            amount: amt
          });
        }
      }
    });
    return list;
  }, [propertyTenants, language, currencySymbol]);

  const allTimelineEvents = useMemo(() => {
    return [...timelineTasks, ...timelineExpenses, ...timelineTenants];
  }, [timelineTasks, timelineExpenses, timelineTenants]);

  const { timelineStartYear, timelineEndYear } = useMemo(() => {
    let min = 2023;
    let max = 2029;
    allTimelineEvents.forEach(e => {
      const yr = e.date.getFullYear();
      if (yr < min) min = yr;
      if (yr > max) max = yr;
    });
    return { timelineStartYear: min, timelineEndYear: max };
  }, [allTimelineEvents]);

  const [showTimelineYearDropdown, setShowTimelineYearDropdown] = useState(false);
  const timelineYearDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showTimelineYearDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (timelineYearDropdownRef.current && !timelineYearDropdownRef.current.contains(e.target as Node)) {
        setShowTimelineYearDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTimelineYearDropdown]);

  const [timelineDisplayYear, setTimelineDisplayYear] = useState(2026);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const timelineIsDown = useRef(false);
  const timelineStartX = useRef(0);
  const timelineScrollLeftVal = useRef(0);

  const handleTimelineMouseDown = (e: React.MouseEvent) => {
    if (!timelineScrollRef.current) return;
    timelineIsDown.current = true;
    timelineStartX.current = e.pageX - timelineScrollRef.current.offsetLeft;
    timelineScrollLeftVal.current = timelineScrollRef.current.scrollLeft;
  };

  const handleTimelineMouseLeave = () => {
    timelineIsDown.current = false;
  };

  const handleTimelineMouseUp = () => {
    timelineIsDown.current = false;
  };

  const handleTimelineMouseMove = (e: React.MouseEvent) => {
    if (!timelineIsDown.current || !timelineScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - timelineScrollRef.current.offsetLeft;
    const walk = (x - timelineStartX.current) * 1.5;
    timelineScrollRef.current.scrollLeft = timelineScrollLeftVal.current - walk;
  };

  const handleTimelineScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const clientWidth = e.currentTarget.clientWidth || 350;
    const index = Math.round(scrollLeft / clientWidth);
    const scrolledYear = timelineStartYear + index;
    if (scrolledYear >= timelineStartYear && scrolledYear <= timelineEndYear) {
      setTimelineDisplayYear(scrolledYear);
    }
  };

  const handleSelectTimelineYear = (year: number) => {
    setTimelineDisplayYear(year);
    setShowTimelineYearDropdown(false);
    if (timelineScrollRef.current) {
      const yearIdx = Math.max(0, year - timelineStartYear);
      const clientWidth = timelineScrollRef.current.clientWidth || 350;
      timelineScrollRef.current.scrollLeft = yearIdx * clientWidth;
    }
  };

  const handleTimelinePrevYear = () => {
    const targetYr = timelineDisplayYear - 1;
    if (targetYr >= timelineStartYear) {
      handleSelectTimelineYear(targetYr);
    }
  };

  const handleTimelineNextYear = () => {
    const targetYr = timelineDisplayYear + 1;
    if (targetYr <= timelineEndYear) {
      handleSelectTimelineYear(targetYr);
    }
  };

  useEffect(() => {
    if (timelineScrollRef.current) {
      const yearIdx = Math.max(0, 2026 - timelineStartYear);
      setTimeout(() => {
        if (timelineScrollRef.current) {
          const clientWidth = timelineScrollRef.current.clientWidth || 350;
          const targetScroll = yearIdx * clientWidth;
          timelineScrollRef.current.scrollLeft = targetScroll;
          setTimelineDisplayYear(2026);
        }
      }, 150);
    }
  }, [timelineStartYear]);

  const handleTimelineFlagClick = (item: { id: string; type: 'task' | 'expense' | 'tenant' }) => {
    const ringOffsetColor = isLight ? 'ring-offset-[#f6f8f5]' : 'ring-offset-[#0a110b]';
    if (item.type === 'task') {
      if (typeof setActiveTab === 'function') {
        setActiveTab('Tasks');
      }
      setHighlightedTaskId(item.id);
      setTimeout(() => {
        setHighlightedTaskId(null);
      }, 4500);

      setTimeout(() => {
        const el = document.getElementById(`task-${item.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-[#3498db]', 'ring-offset-4', ringOffsetColor);
          setTimeout(() => el.classList.remove('ring-2', 'ring-[#3498db]', 'ring-offset-4', ringOffsetColor), 2500);
        }
      }, 150);
    } else if (item.type === 'expense') {
      const bObj = (property.bills || []).find(b => b.id === item.id);
      if (bObj) {
        const bName = bObj.name.trim().toLowerCase();
        setExpandedGroups(prev => ({
          ...prev,
          [bName]: true
        }));
      }

      if (typeof setActiveTab === 'function') {
        setActiveTab('Expenses');
      }
      setHighlightedBillId(item.id);
      setTimeout(() => {
        setHighlightedBillId(null);
      }, 4500);

      setTimeout(() => {
        const el = document.getElementById(`bill-${item.id}`) || document.getElementById(`bill-${item.id}-mob`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-[#ff5252]', 'ring-offset-4', ringOffsetColor);
          setTimeout(() => el.classList.remove('ring-2', 'ring-[#ff5252]', 'ring-offset-4', ringOffsetColor), 2500);
        }
      }, 200);
    } else if (item.type === 'tenant') {
      scrollToTenant(item.id);
    }
  };

  // Calendar Logic
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    return new Date(y, m - 1, d);
  };

  const [viewDate, setViewDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const activeYearRef = useRef<HTMLButtonElement>(null);
  const lastWheelTime = useRef(0);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 250) return;
    
    // Strictly ignore vertical wheel events (deltaY) to prevent interference with vertical page scrolling.
    // Instead, only handle horizontal wheel events (deltaX).
    if (Math.abs(e.deltaX) > 10) {
      if (e.deltaX > 0) {
        // Scroll right -> view future dates
        const nextDate = new Date(currentYear, currentMonth + 1, 1);
        if (nextDate.getFullYear() <= 2050) {
          setViewDate(nextDate);
          lastWheelTime.current = now;
        }
      } else {
        // Scroll left -> view past dates
        const prevDate = new Date(currentYear, currentMonth - 1, 1);
        if (prevDate.getFullYear() >= 2010) {
          setViewDate(prevDate);
          lastWheelTime.current = now;
        }
      }
    }
  };

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;
    
    // On mobile, only change months if there is a distinct horizontal swipe.
    // We ignore vertical swipes so that the user can still scroll the page vertically without active tab interference.
    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < 0) {
        // Swipe left -> view future dates
        const nextDate = new Date(currentYear, currentMonth + 1, 1);
        if (nextDate.getFullYear() <= 2050) setViewDate(nextDate);
      } else {
        // Swipe right -> view past dates
        const prevDate = new Date(currentYear, currentMonth - 1, 1);
        if (prevDate.getFullYear() >= 2010) setViewDate(prevDate);
      }
    }
  };

  useEffect(() => {
    if (!showMonthDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowMonthDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMonthDropdown]);

  useEffect(() => {
    if (showMonthDropdown) {
      setTimeout(() => {
        if (activeYearRef.current) {
          activeYearRef.current.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      }, 60);
    }
  }, [showMonthDropdown]);
  
  const tenantRanges = useMemo(() => {
    return propertyTenants.map(t => {
      const start = parseLocalDate(t.startDate);
      const end = parseLocalDate(t.endDate);
      if (!start || !end) return null;
      
      const s = new Date(start);
      s.setHours(0, 0, 0, 0);
      const e = new Date(end);
      e.setHours(23, 59, 59, 999);
      
      return { id: t.id, start: s, end: e, tenant: t };
    }).filter(r => r !== null) as { id: string, start: Date, end: Date, tenant: Tenant }[];
  }, [propertyTenants]);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Adjust to start Monday
  };

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonthDays = getDaysInMonth(currentYear, currentMonth - 1);
  const prevDays = Array.from({ length: firstDay }, (_, i) => prevMonthDays - firstDay + i + 1);
  const currentDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Synchronized platforms configuration and live calendar state trigger
  const [integrationsTrigger, setIntegrationsTrigger] = useState(0);

  useEffect(() => {
    const handleStorageChange = () => {
      setIntegrationsTrigger(prev => prev + 1);
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const externalBookings = useMemo(() => {
    let savedIntegrations: any = null;
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      if (saved) {
        savedIntegrations = JSON.parse(saved);
      }
    } catch (e) {}

    // Fallbacks if not configured yet matching standard integrations page layout
    if (!savedIntegrations) {
      savedIntegrations = {
        airbnb: { enabled: true, properties: { '1': { connected: true } } },
        booking: { enabled: true, properties: { '1': { connected: true } } },
        agoda: { enabled: false, properties: {} }
      };
    }

    const isAirbnb = savedIntegrations?.airbnb?.properties?.[property.id]?.connected;
    const isBooking = savedIntegrations?.booking?.properties?.[property.id]?.connected;
    const isAgoda = savedIntegrations?.agoda?.properties?.[property.id]?.connected;

    const list: { platform: string; start: Date; end: Date; color: string; bg: string; text: string }[] = [];

    if (isAirbnb) {
      list.push({
        platform: 'Airbnb',
        start: new Date(currentYear, currentMonth, 3, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 10, 23, 59, 59, 999),
        color: '#ff5a5f',
        bg: 'bg-[#ff5a5f]/10',
        text: 'text-[#ff5a5f]'
      });
      list.push({
        platform: 'Airbnb',
        start: new Date(currentYear, currentMonth, 18, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 23, 23, 59, 59, 999),
        color: '#ff5a5f',
        bg: 'bg-[#ff5a5f]/10',
        text: 'text-[#ff5a5f]'
      });
      list.push({
        platform: 'Airbnb',
        start: new Date(currentYear, currentMonth - 1, 25, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth - 1, 29, 23, 59, 59, 999),
        color: '#ff5a5f',
        bg: 'bg-[#ff5a5f]/10',
        text: 'text-[#ff5a5f]'
      });
    }

    if (isBooking) {
      list.push({
        platform: 'Booking.com',
        start: new Date(currentYear, currentMonth, 8, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 14, 23, 59, 59, 999),
        color: '#3498db',
        bg: 'bg-[#3498db]/10',
        text: 'text-[#3498db]'
      });
      list.push({
        platform: 'Booking.com',
        start: new Date(currentYear, currentMonth, 22, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 27, 23, 59, 59, 999),
        color: '#3498db',
        bg: 'bg-[#3498db]/10',
        text: 'text-[#3498db]'
      });
    }

    if (isAgoda) {
      list.push({
        platform: 'Agoda',
        start: new Date(currentYear, currentMonth, 12, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 20, 23, 59, 59, 999),
        color: '#9b59b6',
        bg: 'bg-[#9b59b6]/10',
        text: 'text-[#9b59b6]'
      });
      list.push({
        platform: 'Agoda',
        start: new Date(currentYear, currentMonth, 26, 0, 0, 0, 0),
        end: new Date(currentYear, currentMonth, 30, 23, 59, 59, 999),
        color: '#9b59b6',
        bg: 'bg-[#9b59b6]/10',
        text: 'text-[#9b59b6]'
      });
    }

    // Support custom calendar links parsing or simulation matching the URL contents
    try {
      ['airbnb', 'booking', 'agoda'].forEach(pKey => {
        const pData = savedIntegrations?.[pKey]?.properties?.[property.id];
        if (pData?.connected && pData?.otherCalendarUrl) {
          const urlStr = pData.otherCalendarUrl.toLowerCase();
          let seed = 0;
          for (let i = 0; i < urlStr.length; i++) {
            seed += urlStr.charCodeAt(i);
          }
          const offsetStart = 5 + (seed % 10);
          const offsetDuration = 4 + (seed % 4);
          const platformLabel = pKey === 'airbnb' ? 'Airbnb' : pKey === 'booking' ? 'Booking.com' : 'Agoda';
          const pColor = pKey === 'airbnb' ? '#ff5a5f' : pKey === 'booking' ? '#3498db' : '#9b59b6';
          const pBg = pKey === 'airbnb' ? 'bg-[#ff5a5f]/10' : pKey === 'booking' ? 'bg-[#3498db]/10' : 'bg-[#9b59b6]/10';
          const pText = pKey === 'airbnb' ? 'text-[#ff5a5f]' : pKey === 'booking' ? 'text-[#3498db]' : 'text-[#9b59b6]';
          
          list.push({
            platform: platformLabel,
            start: new Date(currentYear, currentMonth, offsetStart, 0, 0, 0, 0),
            end: new Date(currentYear, currentMonth, offsetStart + offsetDuration, 23, 59, 59, 999),
            color: pColor,
            bg: pBg,
            text: pText
          });
        }
      });
    } catch (e) {}

    return list;
  }, [property.id, currentYear, currentMonth, integrationsTrigger]);

  const handlePrevMonth = () => {
    const prevDate = new Date(currentYear, currentMonth - 1, 1);
    if (prevDate.getFullYear() >= 2010) {
      setViewDate(prevDate);
    }
  };
  const handleNextMonth = () => {
    const nextDate = new Date(currentYear, currentMonth + 1, 1);
    if (nextDate.getFullYear() <= 2050) {
      setViewDate(nextDate);
    }
  };

  const getTenantsForDay = (day: number) => {
    const date = new Date(currentYear, currentMonth, day);
    date.setHours(12, 0, 0, 0);
    return tenantRanges.filter(r => date >= r.start && date <= r.end);
  };

  const isToday = (day: number) => {
    const d = new Date(currentYear, currentMonth, day);
    d.setHours(0, 0, 0, 0);
    const t = new Date(today);
    t.setHours(0, 0, 0, 0);
    return d.getTime() === t.getTime();
  };

  const getTenantColor = (tenantId: string) => {
    const colors = [
      { 
        bg: isLight ? 'bg-blue-500/15' : 'bg-blue-500/20', 
        text: isLight ? 'text-blue-700' : 'text-blue-400', 
        border: isLight ? 'border-blue-500/35' : 'border-blue-500/30', 
        label: isLight ? 'text-blue-700' : 'text-blue-400' 
      },
      { 
        bg: isLight ? 'bg-purple-500/15' : 'bg-purple-500/20', 
        text: isLight ? 'text-purple-700' : 'text-purple-400', 
        border: isLight ? 'border-purple-500/35' : 'border-purple-500/30', 
        label: isLight ? 'text-purple-700' : 'text-purple-400' 
      },
      { 
        bg: isLight ? 'bg-amber-500/15' : 'bg-amber-500/20', 
        text: isLight ? 'text-amber-700' : 'text-amber-400', 
        border: isLight ? 'border-amber-500/35' : 'border-amber-500/30', 
        label: isLight ? 'text-amber-700' : 'text-amber-400' 
      },
      { 
        bg: isLight ? 'bg-pink-500/15' : 'bg-pink-500/20', 
        text: isLight ? 'text-pink-700' : 'text-pink-400', 
        border: isLight ? 'border-pink-500/35' : 'border-pink-500/30', 
        label: isLight ? 'text-pink-700' : 'text-pink-400' 
      },
      { 
        bg: isLight ? 'bg-emerald-500/15' : 'bg-emerald-500/20', 
        text: isLight ? 'text-emerald-700' : 'text-emerald-400', 
        border: isLight ? 'border-emerald-500/35' : 'border-emerald-500/30', 
        label: isLight ? 'text-emerald-700' : 'text-emerald-400' 
      },
      { 
        bg: isLight ? 'bg-orange-500/15' : 'bg-orange-500/20', 
        text: isLight ? 'text-orange-700' : 'text-orange-400', 
        border: isLight ? 'border-orange-500/35' : 'border-orange-500/30', 
        label: isLight ? 'text-orange-700' : 'text-orange-400' 
      },
    ];
    const index = propertyTenants.findIndex(t => t.id === tenantId);
    return index === -1 ? colors[0] : colors[index % colors.length];
  };

  const scrollToTenant = (tenantId: string) => {
    if (typeof setActiveTab === 'function') {
      setActiveTab('Tenants');
    }
    setHighlightedTenantId(tenantId);
    setTimeout(() => {
      setHighlightedTenantId(null);
    }, 4500);

    setTimeout(() => {
      const el = document.getElementById(`tenant-${tenantId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  };

  useEffect(() => {
    const validTabs = ['Tenants', 'Tasks', 'Expenses', 'Money'];
    if (!validTabs.includes(activeTab)) {
      setActiveTab('Tenants');
    }
  }, [activeTab, setActiveTab]);

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0a110b] text-white'} pb-32 no-scrollbar ${isBlocked ? 'selection:bg-transparent' : ''}`}>
      {/* Header */}
      <header className={`${isLight ? 'bg-white/90 border-[#d1dbd2]' : 'bg-[#0a110b]/90 border-[#1a211b]'} backdrop-blur-md sticky top-0 left-0 right-0 h-20 px-6 flex items-center justify-between z-[100] border-b`}>
        <div className="flex items-center gap-3.5 min-w-0 flex-1 overflow-hidden">
          <button 
            onClick={() => onNavigate('manager', 'push_back')}
            className={`${isLight ? 'text-[#16a34a] hover:bg-[#eaf3eb]' : 'text-[#2ecc71] hover:bg-[#1a211b]'} p-2 rounded-full transition-colors active:scale-90 shrink-0 cursor-pointer`}
          >
            <ArrowLeft size={24} className={isRTL ? 'rotate-180' : ''} />
          </button>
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
          <div className="min-w-0 flex-1 overflow-hidden text-start">
            <h1 className="text-xl font-bold text-[#2ecc71] leading-tight truncate" title={property.name}>{property.name}</h1>
            <p className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-widest leading-none truncate`}>{t.property.propertyManagement}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0" />
      </header>

      {/* Phase Process Progress Component */}
      <div className={`px-6 pt-5 max-w-lg lg:max-w-4xl xl:max-w-5xl mx-auto w-full ${isBlocked ? 'opacity-30 pointer-events-none grayscale-[0.8]' : ''}`}>
        <div className={`${isLight ? 'bg-[#e4ece5] border-[#c8d6ca]' : 'bg-[#121a14]/40 border-[#2ece72]/30'} border p-0.5 rounded-xl flex items-center h-7 sm:h-8 w-full overflow-hidden`}>
          {[
            { id: 'planning', label: language === 'he' ? 'שלב התכנון' : 'PLAN', activeColor: 'bg-[#C65B6D]', textColor: 'text-[#0e1410]' },
            { id: 'work', label: language === 'he' ? 'שלב העבודה' : 'WORK', activeColor: 'bg-[#ffb961]', textColor: 'text-[#0e1410]' },
            { id: 'ready', label: language === 'he' ? 'שלב ניהול הנכס' : 'READY', activeColor: 'bg-[#2ecc71]', textColor: 'text-[#0e1410]' }
          ].map((phase, pIdx) => {
            const isActive = phase.id === 'ready';
            return (
              <button
                key={`ready-phase-btn-${phase.id}-${pIdx}`}
                onClick={() => onSetViewPhase(phase.id as any)}
                className={`flex-1 flex items-center justify-center text-[9px] sm:text-xs font-black tracking-widest uppercase transition-all duration-300 h-full cursor-pointer rounded-lg ${
                  isActive 
                    ? `${phase.activeColor} ${phase.textColor} font-black shadow-md` 
                    : isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486]/30 hover:text-[#869486]/50'
                }`}
                style={isActive && phase.id === 'planning' ? { backgroundColor: '#C65B6D' } : undefined}
              >
                {phase.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className={`px-6 pb-6 pt-3 space-y-8 max-w-lg lg:max-w-4xl xl:max-w-5xl mx-auto relative ${isBlocked ? 'opacity-30 pointer-events-none grayscale-[0.8]' : ''}`}>
        {/* NEW HIGH-LEVEL EVENT TIMELINE CALENDAR WIDGET */}
        <section className={`${isLight ? 'bg-white border-[#d0dad1] shadow-md' : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl'} rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-visible select-none`}>
          {/* Header with year dropdown selector and horizontal scroll arrows */}
          <div className="flex items-center justify-between mb-5">
            <div className="relative z-40" ref={timelineYearDropdownRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTimelineYearDropdown(!showTimelineYearDropdown);
                }}
                className="flex items-center gap-1.5 cursor-pointer select-none outline-none group text-left"
                type="button"
              >
                <span className={`text-2xl sm:text-3xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{timelineDisplayYear}</span>
                <ChevronDown
                  size={18}
                  className={`text-[#819381] group-hover:text-[#2ecc71] transition-transform duration-200 ml-0.5 ${
                    showTimelineYearDropdown ? 'rotate-180 text-[#2ecc71]' : ''
                  }`}
                />
              </button>
              <p className={`text-[9px] sm:text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em] mt-0.5 ${language === 'he' ? 'text-right' : 'text-left'}`}>
                {t.property.timelineView}
              </p>

              {/* Compact Year Selector Dropdown Popout */}
              <AnimatePresence>
                {showTimelineYearDropdown && (
                  <motion.div key="propertyviews-motion-div-l3747"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute ${language === 'he' ? 'right-0' : 'left-0'} top-full mt-1 z-50 ${isLight ? 'bg-white border-[#d0dad1] shadow-xl' : 'bg-[#121c15] border-[#1e2e21] shadow-2xl'} rounded-xl p-2 select-none w-32`}
                  >
                    <span className={`text-[8px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#4d5a4d]'} uppercase tracking-wider mb-1 block ${language === 'he' ? 'text-right' : 'text-left'}`}>
                      {language === 'he' ? 'שנה' : 'Year'}
                    </span>
                    <div className="h-36 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin scrollbar-thumb-[#1e2e21]">
                      {Array.from({ length: timelineEndYear - timelineStartYear + 1 }, (_, i) => timelineStartYear + i).map((y, yIndex) => {
                        const isSel = y === timelineDisplayYear;
                        return (
                          <button
                            key={`tl-year-sel-${y}-${yIndex}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectTimelineYear(y);
                            }}
                            type="button"
                            className={`w-full ${language === 'he' ? 'text-right' : 'text-left'} px-2 py-1 rounded-md font-bold text-xs transition-colors cursor-pointer outline-none ${
                              isSel
                                ? 'bg-[#2ecc71] text-[#005027]'
                                : isLight ? 'text-[#4a5a4b] hover:bg-[#eaf2eb] hover:text-[#0f1811]' : 'text-[#869486] hover:bg-[#1a211b] hover:text-[#dce5da]'
                            }`}
                          >
                            {y}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick past / future year scroll arrow controls */}
            <div className="flex gap-1.5 items-center" dir="ltr">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleTimelinePrevYear();
                }}
                disabled={timelineDisplayYear <= timelineStartYear}
                className={`p-1.5 sm:p-2 rounded-lg ${isLight ? 'bg-[#e4ece5] text-[#4a5a4b] hover:text-[#0f1811] hover:bg-[#d5e2d7]' : 'bg-[#1a211b] text-[#869486] hover:text-white hover:bg-[#253026]'} disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer`}
                title={language === 'he' ? 'שנה קודמת' : 'Previous Year'}
                type="button"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleTimelineNextYear();
                }}
                disabled={timelineDisplayYear >= timelineEndYear}
                className={`p-1.5 sm:p-2 rounded-lg ${isLight ? 'bg-[#e4ece5] text-[#4a5a4b] hover:text-[#0f1811] hover:bg-[#d5e2d7]' : 'bg-[#1a211b] text-[#869486] hover:text-white hover:bg-[#253026]'} disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer`}
                title={language === 'he' ? 'שנה הבאה' : 'Next Year'}
                type="button"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Horizontally scrollable container with explicit coordinate system for robust cross-browser scrolling */}
          <div
            ref={timelineScrollRef}
            dir="ltr"
            onScroll={handleTimelineScroll}
            onMouseDown={handleTimelineMouseDown}
            onMouseLeave={handleTimelineMouseLeave}
            onMouseUp={handleTimelineMouseUp}
            onMouseMove={handleTimelineMouseMove}
            className="overflow-x-auto no-scrollbar flex flex-row relative cursor-grab active:cursor-grabbing pb-2 snap-x snap-mandatory"
            style={{ scrollBehavior: 'smooth', direction: 'ltr' }}
          >
            <div className="flex flex-row w-full animate-in fade-in duration-300" dir="ltr" style={{ direction: 'ltr' }}>
              {Array.from({ length: timelineEndYear - timelineStartYear + 1 }).map((_, yIdx) => {
                const year = timelineStartYear + yIdx;
                const quarterColors = ['#ff5252', '#ff9f43', '#f3b13c', '#2ecc71'];

                return (
                  <div
                    key={`timeline-yr-${year}-${yIdx}`}
                    className="w-full flex-shrink-0 snap-center px-1 sm:px-4 flex flex-col justify-between"
                  >
                    {/* 1. Row: Lines and flags */}
                    <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5 h-36 relative mb-3" dir="ltr">
                      {Array.from({ length: 12 }).map((_, monthIdx) => {
                        const quarterIdx = Math.floor(monthIdx / 3);
                        const isFirstOfQuarter = monthIdx % 3 === 0;

                        const monthEvents = allTimelineEvents.filter(e => {
                          return e.date.getFullYear() === year && e.date.getMonth() === monthIdx;
                        });

                        return (
                          <div key={`timeline-col-${year}-${monthIdx}`} className="col-span-1 flex flex-col justify-end items-center relative h-full">
                            {/* Vertical Line */}
                            <div
                              className="w-[2px] sm:w-[2.5px] absolute top-2 bottom-0 rounded-full pointer-events-none"
                              style={{
                                backgroundColor: isLight ? '#3d4a3e' : '#ffffff',
                                opacity: isFirstOfQuarter ? 0.95 : 0.45
                              }}
                            />

                            {/* Crisp SVG Flags for actions: clickable, interactive, with tooltips */}
                            {monthEvents.map((event, idx) => {
                              const total = monthEvents.length;
                              const bottomPos = total === 1
                                ? '60px'
                                : `${24 + (idx / (total - 1)) * 90}px`;
                              const isNearRightEdge = monthIdx >= 6;

                              return (
                                <button
                                  key={event.type + '-' + event.id + '-' + idx}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTimelineFlagClick(event);
                                  }}
                                  style={{
                                    bottom: bottomPos,
                                    left: 'calc(50% + 2px)',
                                    right: 'auto',
                                    color: event.color || '#2ecc71'
                                  }}
                                  className="absolute hover:scale-135 active:scale-95 transition-all z-30 hover:z-[99999] group-hover:z-[99999] cursor-pointer origin-center group"
                                  type="button"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="w-4 h-4 overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
                                    style={{ color: event.color || '#2ecc71' }}
                                  >
                                    <polygon points="6,4 20,12 6,20" fill={event.color || '#2ecc71'} />
                                  </svg>

                                  {/* Immediate Hover Tooltip - Solid Opaque Background & Top z-index */}
                                  <span
                                    dir={language === 'he' ? 'rtl' : 'ltr'}
                                    style={{
                                      backgroundColor: isLight ? '#ffffff' : '#0e1610',
                                      borderColor: event.color || '#2ecc71',
                                      color: isLight ? '#0f1811' : '#ffffff'
                                    }}
                                    className={`absolute ${isNearRightEdge ? 'right-full mr-2 origin-right' : 'left-full ml-2 origin-left'} top-1/2 -translate-y-1/2 pointer-events-none border-2 font-bold text-xs py-1.5 px-3 rounded-xl shadow-2xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 whitespace-nowrap z-[99999] flex items-center gap-1.5 select-none max-w-[200px] sm:max-w-[280px] truncate ${
                                      language === 'he' ? 'text-right' : 'text-left'
                                    } ${
                                      isLight ? 'bg-white text-[#0f1811] shadow-black/25' : 'bg-[#0e1610] text-white shadow-black/90'
                                    }`}
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: event.color || '#2ecc71' }} />
                                    <span className="truncate">{event.name}</span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>

                    {/* 2. Row: Month pills */}
                    <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5 mb-2" dir="ltr">
                      {Array.from({ length: 12 }).map((_, monthIdx) => {
                        const quarterIdx = Math.floor(monthIdx / 3);
                        const color = quarterColors[quarterIdx];
                        return (
                          <div
                            key={`timeline-pill-${year}-${monthIdx}`}
                            style={{ backgroundColor: color }}
                            className="col-span-1 h-[24px] xs:h-[28px] sm:h-[32px] rounded-lg sm:rounded-xl flex items-center justify-center text-[10px] xs:text-xs sm:text-sm font-black text-white shadow-md select-none"
                          >
                            {monthIdx + 1}
                          </div>
                        );
                      })}
                    </div>

                    {/* 3. Row: Quarter Capsules */}
                    <div className="grid grid-cols-12 gap-x-1 sm:gap-x-1.5" dir="ltr">
                      {['Q1', 'Q2', 'Q3', 'Q4'].map((q, qIdx) => {
                        const color = quarterColors[qIdx];
                        return (
                          <div
                            key={`timeline-quarter-${year}-${q}-${qIdx}`}
                            style={{ backgroundColor: color }}
                            className="col-span-3 h-7 xs:h-9 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center text-[10px] xs:text-xs sm:text-sm font-black text-white shadow-md select-none"
                          >
                            {q}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className={`${isLight ? 'bg-[#e4ece5] border-[#c8d6ca]' : 'bg-[#121a14]/60 border-[#1a211b]'} p-1 rounded-2xl flex gap-1 border`}>
          {['Tenants', 'Tasks', 'Expenses', 'Money'].map((tab, tIdx) => (
            <button
              key={`ready-tab-btn-${tab}-${tIdx}`}
              onClick={() => typeof setActiveTab === 'function' && setActiveTab(tab)}
              className={`flex-1 py-2.5 sm:py-3 px-1 sm:px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center text-center ${
                activeTab === tab 
                  ? 'bg-[#2ecc71] text-[#005027] shadow-lg shadow-[#2ecc71]/10' 
                  : isLight ? 'text-[#4a5a4b] hover:text-[#0f1811]' : 'text-[#869486] hover:text-[#dce5da]'
              }`}
            >
              {(t.property as any)[tab.toLowerCase()]}
            </button>
          ))}
        </div>

        {/* Calendar Widget */}
        {activeTab === 'Tenants' && (
          <div className={`flex flex-col gap-3.5 ${isCalendarSyncClosed && isTenantsRadarClosed ? '!mt-3.5' : ''}`}>
            {!isCalendarSyncClosed && (
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3 rounded-xl relative border transition-colors ${
                isLight 
                  ? 'bg-[#f4f9f5] border-[#d1dbd2] shadow-sm' 
                  : 'bg-[#132016]/40 border-[#1e2d21]/60'
              }`}>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2ecc71] shrink-0 animate-pulse"></div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    isLight ? 'text-[#1d4329]' : 'text-[#869486]'
                  }`}>
                    {language === 'he' ? 'שילוב יומנים חיצוניים פעיל' : 'External Calendar Sync Active'}
                  </span>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                  <button
                    onClick={() => onNavigate('integrations', 'push')}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 text-xs font-black px-3.5 py-2 rounded-lg transition-all duration-200 cursor-pointer active:scale-95 border ${
                      isLight
                        ? 'bg-[#e8f6ed] hover:bg-[#d8eedf] text-[#0f5c2e] hover:text-[#0b4824] border-[#2ecc71]/40 shadow-sm'
                        : 'bg-[#183520] hover:bg-[#1e4428] text-[#2ecc71] hover:text-[#40ff8d] border-[#23502f]/80 shadow-lg'
                    }`}
                  >
                    <Link size={14} className={isLight ? 'text-[#0f5c2e]' : 'text-[#2ecc71]'} />
                    <span>{language === 'he' ? 'לחץ לסנכרון יומנים (Airbnb, Booking)' : 'Sync Calendar Links (Airbnb, Booking)'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsCalendarSyncClosed(true);
                      safeLocalStorageSetItem('property_genius_hide_calendar_sync', 'true');
                      safeLocalStorageSetItem('hide_calendar_sync_banner', 'true');
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 flex items-center justify-center ${
                      isLight 
                        ? 'text-[#5f6e60] hover:text-[#0f1811] hover:bg-[#e4ece5]' 
                        : 'text-[#869486] hover:text-white hover:bg-white/5'
                    }`}
                    title={language === 'he' ? 'סגירה' : 'Close'}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            <section 
              onWheel={handleWheel}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl'} border rounded-xl p-3 select-none`}
            >
            <div className="flex items-center justify-between mb-3 px-2 relative">
              <div className="flex items-center gap-3">
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setShowMonthDropdown(!showMonthDropdown)}
                    type="button"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#dce5da] hover:text-[#2ecc71] transition-colors tracking-tight uppercase tracking-[0.1em] cursor-pointer outline-none focus:outline-none select-none"
                  >
                    <span>{monthName}</span>
                    <span 
                      className="text-[9px] text-[#4d5a4d] transition-transform duration-200 display-inline-block" 
                      style={{ 
                        transform: showMonthDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                        display: 'inline-block'
                      }}
                    >
                      ▼
                    </span>
                  </button>

                  <AnimatePresence>
                    {showMonthDropdown && (
                      <motion.div key="propertyviews-motion-div-l4013" 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full mt-2 z-50 bg-[#121c15] border border-[#1e2e21] rounded-xl shadow-2xl p-3 flex gap-4 text-xs select-none w-72"
                      >
                        {/* Years list */}
                        <div className="w-1/3 flex flex-col">
                          <span className="text-[9px] font-black text-[#4d5a4d] uppercase tracking-wider mb-2">
                            {language === 'he' ? 'שנה' : 'Year'}
                          </span>
                          <div className="h-44 overflow-y-auto pr-1 space-y-1 scrollbar-thin scrollbar-thumb-[#1e2e21]">
                            {Array.from({ length: 2050 - 2010 + 1 }, (_, i) => 2010 + i).map((y, yIdx) => {
                              const isSel = y === currentYear;
                              return (
                                <button
                                  key={`cal-yr-sel-${y}-${yIdx}`}
                                  ref={isSel ? activeYearRef : undefined}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewDate(new Date(y, currentMonth, 1));
                                  }}
                                  type="button"
                                  className={`w-full text-center px-2 py-1 rounded-md font-bold text-[10px] transition-colors cursor-pointer outline-none
                                    ${isSel 
                                      ? 'bg-[#2ecc71] text-[#005027]' 
                                      : 'text-[#869486] hover:bg-[#1a211b] hover:text-[#dce5da]'}`}
                                >
                                  {y}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Months Grid */}
                        <div className="w-2/3 flex flex-col">
                          <span className="text-[9px] font-black text-[#4d5a4d] uppercase tracking-wider mb-2">
                            {language === 'he' ? 'חודש' : 'Month'}
                          </span>
                          <div className="grid grid-cols-3 gap-1 h-44 items-center">
                            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, idx) => {
                              const isSel = idx === currentMonth;
                              const heMonths = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
                              return (
                                <button
                                  key={`cal-m-${m}-${idx}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewDate(new Date(currentYear, idx, 1));
                                    setShowMonthDropdown(false);
                                  }}
                                  type="button"
                                  className={`h-9 flex items-center justify-center rounded-md font-bold text-[10px] transition-colors cursor-pointer outline-none
                                    ${isSel 
                                      ? 'bg-[#2ecc71] text-[#005027]' 
                                      : 'text-[#869486] hover:bg-[#1a211b] hover:text-[#dce5da]'}`}
                                >
                                  {language === 'he' ? heMonths[idx] : m}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={() => setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))}
                  className="text-[9px] font-black text-[#2ecc71] bg-[#2ecc71]/10 px-2 py-0.5 rounded-full uppercase tracking-tighter hover:bg-[#2ecc71]/20 transition-colors cursor-pointer"
                >
                  {language === 'he' ? 'היום' : 'Today'}
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={handlePrevMonth}
                  className="text-[#2ecc71] hover:bg-[#2ecc71]/10 p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={handleNextMonth}
                  className="text-[#2ecc71] hover:bg-[#2ecc71]/10 p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-y-2 gap-x-1.5 text-center">
              {(language === 'he' ? ['ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳', 'א׳'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((day, i) => (
                <span key={`cal-dow-${day}-${i}`} className="text-[8px] font-black text-[#4d5a4d] uppercase tracking-widest mb-1">{day}</span>
              ))}
              
              {prevDays.map((d, idx) => (
                <div key={`cal-prev-${d}-${idx}`} className="min-h-[4.75rem] sm:min-h-[5.25rem] md:min-h-[4.75rem] flex flex-col items-center justify-start py-1 opacity-20">
                  <span className="text-[10px] font-bold text-[#4d5a4d]">{d}</span>
                </div>
              ))}

              {currentDays.map((d, dIdx) => {
                const dayTenants = getTenantsForDay(d);
                const todayMark = isToday(d);
                const primaryTenant = dayTenants[0]?.tenant;
                const tenantColor = primaryTenant ? getTenantColor(primaryTenant.id) : null;
                const cellDateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

                const cellDate = new Date(currentYear, currentMonth, d);
                const activeExternalBookings = externalBookings.filter(b => {
                  const s = new Date(b.start);
                  s.setHours(0, 0, 0, 0);
                  const e = new Date(b.end);
                  e.setHours(23, 59, 59, 999);
                  return cellDate >= s && cellDate <= e;
                });

                const hasExternal = activeExternalBookings.length > 0;
                let bgClass = 'border-transparent hover:bg-[#1a211b]/20';
                if (hasExternal) {
                  if (activeExternalBookings.length === 1) {
                    const platform = activeExternalBookings[0].platform;
                    if (platform === 'Airbnb') bgClass = 'bg-[#ff5a5f]/10 border-[#ff5a5f]/20';
                    else if (platform === 'Booking.com') bgClass = 'bg-[#3498db]/10 border-[#3498db]/20';
                    else bgClass = 'bg-[#9b59b6]/10 border-[#9b59b6]/20';
                  } else if (activeExternalBookings.length === 2) {
                    const p1 = activeExternalBookings[0].platform;
                    const p2 = activeExternalBookings[1].platform;
                    if (p1 === 'Airbnb' && p2 === 'Booking.com') {
                      bgClass = 'bg-gradient-to-br from-[#ff5a5f]/10 to-[#3498db]/10 border-[#ff5a5f]/25';
                    } else if (p1 === 'Airbnb' && p2 === 'Agoda') {
                      bgClass = 'bg-gradient-to-br from-[#ff5a5f]/10 to-[#9b59b6]/10 border-[#ff5a5f]/25';
                    } else {
                      bgClass = 'bg-gradient-to-br from-[#3498db]/10 to-[#9b59b6]/10 border-[#3498db]/25';
                    }
                  } else {
                    bgClass = 'bg-gradient-to-br from-[#ff5a5f]/10 via-[#3498db]/10 to-[#9b59b6]/10 border-[#ff5a5f]/25';
                  }
                }
                
                const tooltipBookings: { 
                  id?: string; 
                  name: string; 
                  isExternal: boolean; 
                  platform?: string; 
                  period: string;
                  startDate?: string;
                  endDate?: string;
                  isCheckout?: boolean;
                  isCheckin?: boolean;
                }[] = [];
                const seenTooltipKeys = new Set<string>();
                
                dayTenants.forEach(r => {
                  const t = r.tenant;
                  const source = t.bookingSource?.toLowerCase() || '';
                  const isPlatform = ['airbnb', 'booking.com', 'agoda'].includes(source);
                  
                  let displayName = `${t.firstName || ''} ${t.lastName || ''}`.trim();
                  if (!displayName || (isPlatform && (displayName.toLowerCase() === 'guest' || displayName.toLowerCase() === source))) {
                    displayName = isPlatform ? `${t.bookingSource} Guest` : 'Guest';
                  }
                  
                  let periodFormatted = 'N/A';
                  if (t.startDate && t.endDate) {
                    try {
                      const sd = parseLocalDate(t.startDate) || new Date(t.startDate);
                      const ed = parseLocalDate(t.endDate) || new Date(t.endDate);
                      if (sd && ed) {
                        if (sd.getFullYear() !== ed.getFullYear()) {
                          periodFormatted = `${sd.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                        } else {
                          periodFormatted = `${sd.toLocaleDateString([], { month: 'short', day: '2-digit' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                        }
                      }
                    } catch (e) {
                      periodFormatted = `${t.startDate} - ${t.endDate}`;
                    }
                  }
                  
                  const dedupKey = t.id ? `id_${t.id}` : `name_${displayName.toLowerCase()}_${periodFormatted}`;
                  const namePeriodKey = `name_${displayName.toLowerCase()}_${periodFormatted}`;

                  if (!seenTooltipKeys.has(dedupKey) && !seenTooltipKeys.has(namePeriodKey)) {
                    seenTooltipKeys.add(dedupKey);
                    seenTooltipKeys.add(namePeriodKey);
                    tooltipBookings.push({
                      id: t.id,
                      name: displayName,
                      isExternal: isPlatform,
                      platform: t.bookingSource,
                      period: periodFormatted,
                      startDate: t.startDate,
                      endDate: t.endDate,
                      isCheckout: t.endDate === cellDateStr,
                      isCheckin: t.startDate === cellDateStr
                    });
                  }
                });

                activeExternalBookings.forEach(eb => {
                  let periodFormatted = 'N/A';
                  let startStr = '';
                  let endStr = '';
                  try {
                    const sd = new Date(eb.start);
                    const ed = new Date(eb.end);
                    startStr = sd.toISOString().split('T')[0];
                    endStr = ed.toISOString().split('T')[0];
                    if (sd.getFullYear() !== ed.getFullYear()) {
                      periodFormatted = `${sd.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                    } else {
                      periodFormatted = `${sd.toLocaleDateString([], { month: 'short', day: '2-digit' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                    }
                  } catch (e) {}
                  
                  const extName = `${eb.platform} Guest`;
                  const extKey = `ext_${eb.platform.toLowerCase()}_${periodFormatted}`;
                  const namePeriodKey = `name_${extName.toLowerCase()}_${periodFormatted}`;
                  const alreadyCovered = tooltipBookings.some(b => b.isExternal && b.platform?.toLowerCase() === eb.platform.toLowerCase() && b.period === periodFormatted);

                  if (!seenTooltipKeys.has(extKey) && !seenTooltipKeys.has(namePeriodKey) && !alreadyCovered) {
                    seenTooltipKeys.add(extKey);
                    seenTooltipKeys.add(namePeriodKey);
                    tooltipBookings.push({
                      name: extName,
                      isExternal: true,
                      platform: eb.platform,
                      period: periodFormatted,
                      startDate: startStr,
                      endDate: endStr,
                      isCheckout: endStr === cellDateStr,
                      isCheckin: startStr === cellDateStr
                    });
                  }
                });

                // Order tooltip items: Checkout tenant on top, Checkin tenant on bottom
                tooltipBookings.sort((a, b) => {
                  if (a.isCheckout && !b.isCheckout) return -1;
                  if (!a.isCheckout && b.isCheckout) return 1;
                  if (a.isCheckin && !b.isCheckin) return 1;
                  if (!a.isCheckin && b.isCheckin) return -1;
                  const aStart = a.startDate || '';
                  const bStart = b.startDate || '';
                  return aStart.localeCompare(bStart);
                });

                // Identify if day has overlapping tenants (check-out and check-in)
                const isOverlapDay = dayTenants.length >= 2;
                const checkoutTenantRecord = dayTenants.find(r => r.tenant.endDate === cellDateStr) || dayTenants[0];
                const checkinTenantRecord = dayTenants.find(r => r.tenant.startDate === cellDateStr) || dayTenants.find(r => r !== checkoutTenantRecord) || dayTenants[1];

                return (
                  <div 
                    key={`cal-curr-${d}-${dIdx}`} 
                    onMouseEnter={() => setHoveredDay(d)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() => {
                      const matchingTenant = propertyTenants.find(t => {
                        if (!t.startDate || !t.endDate) return false;
                        return cellDateStr >= t.startDate && cellDateStr <= t.endDate;
                      });
                      if (matchingTenant) {
                        scrollToTenant(matchingTenant.id);
                      } else if (primaryTenant) {
                        scrollToTenant(primaryTenant.id);
                      }
                    }}
                    className={`relative min-h-[4.75rem] sm:min-h-[5.25rem] md:min-h-[4.75rem] flex flex-col items-center justify-between p-1 rounded-xl transition-all border cursor-pointer hover:scale-[1.01] hover:border-[#2ecc71]/45 ${bgClass} ${todayMark ? 'ring-1 ring-[#2ecc71]/40' : ''} ${hoveredDay === d ? 'z-50' : 'z-0'}`}
                  >
                    {/* Single Tenant or Empty Day */}
                    {!isOverlapDay && dayTenants.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center w-full">
                        <span 
                          className={`w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-black transition-all relative z-10
                            ${todayMark ? 'bg-[#2ecc71] text-[#005027] shadow-[0_0_12px_rgba(46,204,113,0.3)]' : ''}
                            ${!todayMark ? (isLight ? 'text-[#4a5a4c] hover:text-[#0f1811]' : 'text-[#869486] hover:text-[#dce5da]') : ''}
                          `}
                        >
                          {d}
                        </span>
                      </div>
                    )}

                    {!isOverlapDay && dayTenants.length === 1 && (
                      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 w-full">
                        <div 
                          className={`text-[5.5px] md:text-[6px] font-black truncate max-w-[28px] md:max-w-[34px] px-0.5 ${isLight ? 'bg-transparent' : 'bg-[#0a110b]/90'} rounded uppercase tracking-tighter leading-tight text-center ${tenantColor?.label || ''}`}
                        >
                          {primaryTenant?.firstName}
                        </div>
                        <span 
                          className={`w-5.5 h-5.5 md:w-6 md:h-6 flex items-center justify-center rounded-full text-[9px] md:text-[10px] font-black transition-all relative z-10
                            ${todayMark ? 'bg-[#2ecc71] text-[#005027] shadow-[0_0_12px_rgba(46,204,113,0.3)]' : ''}
                            ${!todayMark && tenantColor ? `${tenantColor.bg} ${tenantColor.text} border ${tenantColor.border}` : ''}
                          `}
                        >
                          {d}
                        </span>
                      </div>
                    )}

                    {/* Overlapping Tenants on Same Day: 2 tenant circles with names */}
                    {isOverlapDay && checkoutTenantRecord && checkinTenantRecord && (
                      <div className="flex-1 w-full flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 p-0.5">
                        {/* Check-in Tenant: Order 2 on Mobile (below), Order 1 on Desktop (to the left of Checkout Tenant) */}
                        {(() => {
                          const cColor = getTenantColor(checkinTenantRecord.tenant.id);
                          return (
                            <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                scrollToTenant(checkinTenantRecord.tenant.id);
                              }}
                              className="flex flex-col items-center justify-center gap-0.5 order-2 md:order-1 transition-transform hover:scale-110"
                            >
                              <div 
                                className={`text-[5px] md:text-[5.5px] font-black truncate max-w-[24px] md:max-w-[28px] px-0.5 ${isLight ? 'bg-transparent' : 'bg-[#0a110b]/90'} rounded uppercase tracking-tighter leading-tight text-center ${cColor.label}`}
                              >
                                {checkinTenantRecord.tenant.firstName}
                              </div>
                              <span 
                                className={`w-5 h-5 md:w-5.5 md:h-5.5 flex items-center justify-center rounded-full text-[8.5px] md:text-[9.5px] font-black transition-all relative z-10
                                  ${todayMark ? 'bg-[#2ecc71] text-[#005027] shadow-[0_0_12px_rgba(46,204,113,0.3)]' : `${cColor.bg} ${cColor.text} border ${cColor.border}`}
                                `}
                              >
                                {d}
                              </span>
                            </div>
                          );
                        })()}

                        {/* Check-out Tenant: Order 1 on Mobile (on top), Order 2 on Desktop (to the right) */}
                        {(() => {
                          const oColor = getTenantColor(checkoutTenantRecord.tenant.id);
                          return (
                            <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                scrollToTenant(checkoutTenantRecord.tenant.id);
                              }}
                              className="flex flex-col items-center justify-center gap-0.5 order-1 md:order-2 transition-transform hover:scale-110"
                            >
                              <div 
                                className={`text-[5px] md:text-[5.5px] font-black truncate max-w-[24px] md:max-w-[28px] px-0.5 ${isLight ? 'bg-transparent' : 'bg-[#0a110b]/90'} rounded uppercase tracking-tighter leading-tight text-center ${oColor.label}`}
                              >
                                {checkoutTenantRecord.tenant.firstName}
                              </div>
                              <span 
                                className={`w-5 h-5 md:w-5.5 md:h-5.5 flex items-center justify-center rounded-full text-[8.5px] md:text-[9.5px] font-black transition-all relative z-10
                                  ${todayMark ? 'bg-[#2ecc71] text-[#005027] shadow-[0_0_12px_rgba(46,204,113,0.3)]' : `${oColor.bg} ${oColor.text} border ${oColor.border}`}
                                `}
                              >
                                {d}
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                    
                    {/* Platform Booking labels & indicators stacked below the number */}
                    {activeExternalBookings.length > 0 && (
                      <div className="w-full space-y-0.5 mt-0.5 flex flex-col justify-end flex-grow">
                        {activeExternalBookings.map((eb, ebIdx) => (
                          <div 
                            key={`cal-eb-${eb.platform}-${eb.start || ''}-${ebIdx}`}
                            className={`w-full text-[7px] py-[1px] px-1 font-extrabold rounded truncate text-center leading-none select-none border tracking-tight
                              ${eb.platform === 'Airbnb' ? 'bg-[#ff5a5f]/15 text-[#ff5a5f] border-[#ff5a5f]/20' : ''}
                              ${eb.platform === 'Booking.com' ? 'bg-[#3498db]/15 text-[#3498db] border-[#3498db]/20' : ''}
                              ${eb.platform === 'Agoda' ? 'bg-[#9b59b6]/15 text-[#9b59b6] border-[#9b59b6]/20' : ''}
                            `}
                          >
                            {eb.platform}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Hover Tooltip (Instant display) */}
                    {hoveredDay === d && tooltipBookings.length > 0 && (() => {
                      const colIndex = (firstDay + d - 1) % 7;
                      let tooltipPosClass = 'left-1/2 -translate-x-1/2 origin-bottom';
                      if (colIndex <= 1) {
                        tooltipPosClass = 'left-0 translate-x-0 origin-bottom-left';
                      } else if (colIndex >= 5) {
                        tooltipPosClass = 'right-0 left-auto translate-x-0 origin-bottom-right';
                      } else if (colIndex === 2) {
                        tooltipPosClass = 'left-0 sm:left-1/2 sm:-translate-x-1/2 origin-bottom-left sm:origin-bottom';
                      } else if (colIndex === 4) {
                        tooltipPosClass = 'right-0 left-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2 origin-bottom-right sm:origin-bottom';
                      }

                      return (
                        <div 
                          className={`absolute bottom-full ${tooltipPosClass} mb-2 w-48 sm:w-56 max-w-[calc(100vw-2.5rem)] ${isLight ? 'bg-white border-[#d1dbd2] shadow-2xl text-[#0f1811]' : 'bg-[#0c140e] border-[#2ecc71]/40 shadow-[0_16px_36px_rgba(0,0,0,0.98)] text-white'} border rounded-xl p-3 z-[100] text-left pointer-events-none animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-1.5`}
                          style={{ direction: isRTL ? 'rtl' : 'ltr' }}
                        >
                          {tooltipBookings.map((tb, tbIdx) => {
                            const lowerPlatform = tb.platform?.toLowerCase() || '';
                            const isAirbnb = lowerPlatform === 'airbnb';
                            const isBooking = lowerPlatform === 'booking.com' || lowerPlatform === 'booking';
                            const isAgoda = lowerPlatform === 'agoda';
                            const platformLabel = isAirbnb ? 'airbnb guest' : isBooking ? 'booking.com guest' : isAgoda ? 'agoda guest' : '';

                            return (
                              <div key={`cal-tb-${tb.name}-${tb.period}-${tbIdx}`} className={`border-b ${isLight ? 'border-gray-200' : 'border-[#3d4a3e]/10'} last:border-b-0 pb-1.5 last:pb-0`}>
                                <div className={`font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} text-xs leading-snug`}>
                                  {tb.name}
                                </div>
                                <div className={`text-[10px] ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} font-semibold mt-0.5 leading-tight`}>
                                  {tb.isExternal && platformLabel ? (
                                    <div className="flex flex-col">
                                      <span className={`font-bold ${
                                        isAirbnb ? 'text-[#ff5a5f]' : isBooking ? 'text-[#3498db]' : 'text-[#9b59b6]'
                                      }`}>
                                        {platformLabel}
                                      </span>
                                      <span className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} text-[9px] font-medium mt-0.5`}>{tb.period}</span>
                                    </div>
                                  ) : (
                                    <span className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} text-[9px] font-medium`}>{tb.period}</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        )}

        {/* Main Content Area */}
        <div className={activeTab !== 'Tenants' && activeTab !== 'Tasks' && activeTab !== 'Expenses' && activeTab !== 'Money' ? 'opacity-50 pointer-events-none' : ''}>
          {activeTab === 'Tenants' && (
            <div className="space-y-6">
              {propertyTenants.length > 0 && (
                <button 
                  onClick={onAddTenant}
                  className="w-full bg-[#2ecc71] text-[#005027] font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 group mb-4 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-[#005027]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Plus size={20} strokeWidth={4} />
                  </div>
                  <span className="text-xl">{language === 'he' ? 'הוסף דייר' : 'Add Tenant'}</span>
                </button>
              )}

              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-extrabold text-[#dce5da] tracking-tight">{language === 'he' ? 'דיירים פעילים' : 'Active Tenants'}</h3>
                <span className="text-[#2ecc71] font-bold text-sm tracking-tight">{language === 'he' ? `סה״כ ${propertyTenants.length}` : `${propertyTenants.length} Total`}</span>
              </div>

              <div className="space-y-4 pb-20">
                {propertyTenants.length === 0 ? (
                  <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-2xl p-12 text-center space-y-6">
                    <div className="w-24 h-24 bg-[#2ecc71]/5 rounded-full flex items-center justify-center text-[#2ecc71] mx-auto border border-[#2ecc71]/10">
                        <Users size={48} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-2">{language === 'he' ? 'אין דיירים עדיין' : 'No Tenants Yet'}</h4>
                      <p className="text-[#869486] text-sm font-semibold max-w-[200px] mx-auto leading-relaxed">
                        {language === 'he' ? 'הוסף את הדייר או האורח הראשון שלך כדי להתחיל לנהל את הנכס.' : 'Add your first guest or tenant to start managing your building.'}
                      </p>
                    </div>
                    <button 
                      onClick={onAddTenant}
                      className="bg-[#2ecc71] text-[#005027] font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20"
                    >
                      {language === 'he' ? 'הוסף דייר' : 'Add Tenant'}
                    </button>
                  </div>
                ) : (
                  propertyTenants.map((tenant, idx) => {
                    const isHighlighted = highlightedTenantId === tenant.id;
                    const isExternal = ['airbnb', 'booking.com', 'agoda'].includes(tenant.bookingSource?.toLowerCase());
                    const showPlatformTag = isExternal && ![
                      'airbnb',
                      'booking.com',
                      'agoda'
                    ].includes(tenant.bookingSource?.toLowerCase());
                    return (
                      <React.Fragment key={`tenant-frag-${tenant.id}-${idx}`}>
                        <div 
                          id={`tenant-${tenant.id}`}
                          onClick={() => onEditTenant(tenant)}
                          draggable
                          onDragStart={(e) => handleTenantDragStart(e, tenant.id)}
                          onDragOver={(e) => handleTenantDragOver(e, tenant.id)}
                          onDragEnd={handleTenantDragEnd}
                          className={`p-3.5 rounded-xl flex items-center gap-4 group transition-all shadow-xl active:scale-[0.99] cursor-pointer relative overflow-hidden border ${
                            isHighlighted 
                              ? (isLight 
                                  ? 'border-[#129c47] ring-2 ring-[#129c47]/40 shadow-[0_0_20px_rgba(18,156,71,0.25)] bg-[#e8f8ec] scale-[1.01]' 
                                  : 'border-[#2ecc71] ring-2 ring-[#2ecc71] shadow-[0_0_20px_rgba(46,204,113,0.35)] bg-[#142318] scale-[1.01]')
                              : (isLight 
                                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/50 shadow-sm' 
                                  : 'bg-[#121a14] border-[#2ece72]/30 hover:border-[#2ecc71]/50')
                          } ${draggedTenantId === tenant.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#2ecc71]' : ''}`}
                        >
                          <div className="w-12 h-12 bg-[#1a211b] rounded-full overflow-hidden flex-shrink-0 border-2 border-[#3d4a3e]/30 group-hover:border-[#2ecc71]/50 transition-colors">
                            {tenant.image ? (
                              <img src={tenant.image} alt={tenant.firstName} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#2ecc71]">
                                <User size={24} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h4 className={`text-lg font-extrabold truncate leading-tight tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tenant.firstName} {tenant.lastName}</h4>
                              {showPlatformTag && (
                                <span className={`text-[8px] font-black tracking-wider px-2 py-0.5 rounded-full uppercase border select-none ${
                                  tenant.bookingSource.toLowerCase() === 'airbnb' 
                                    ? 'bg-[#ff5a5f]/15 border-[#ff5a5f]/30 text-[#ff5a5f]' 
                                    : tenant.bookingSource.toLowerCase() === 'booking.com' 
                                      ? 'bg-[#3498db]/15 border-[#3498db]/30 text-[#3498db]' 
                                      : 'bg-[#9b59b6]/15 border-[#9b59b6]/30 text-[#9b59b6]'
                                }`}>
                                  {tenant.bookingSource}
                                </span>
                              )}
                            </div>
                            <p className="text-[#869486] text-xs font-bold mt-1">
                              {tenant.startDate && tenant.endDate ? (() => {
                                const sd = new Date(tenant.startDate);
                                const ed = new Date(tenant.endDate);
                                if (sd.getFullYear() !== ed.getFullYear()) {
                                  return `${sd.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                                } else {
                                  return `${sd.toLocaleDateString([], { month: 'short', day: '2-digit' })} - ${ed.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}`;
                                }
                              })() : (language === 'he' ? 'חוזה מתחדש' : 'Rolling contract')}
                            </p>
                          </div>
                          <div className="flex flex-col lg:flex-row items-center gap-1.5 flex-shrink-0 z-10" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onEditTenant(tenant); }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#2ecc71] hover:bg-[#2ecc71]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] hover:bg-[#2ecc71]/10'
                              }`}
                              title={language === 'he' ? 'ערוך דייר' : 'Edit Tenant'}
                            >
                              <Pencil size={16} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setTenantToDelete(tenant); }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/10'
                              }`}
                              title={language === 'he' ? 'מחק דייר' : 'Delete Tenant'}
                            >
                              <Trash2 size={16} />
                            </button>
                            <div 
                              draggable
                              onDragStart={(e) => handleTenantDragStart(e, tenant.id)}
                              onDragEnd={handleTenantDragEnd}
                              className={`hidden lg:flex w-9 h-9 lg:w-10 lg:h-10 rounded-xl items-center justify-center transition-all cursor-grab active:cursor-grabbing ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#2ecc71] hover:bg-[#2ecc71]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] hover:bg-[#2ecc71]/10'
                              }`}
                              title={language === 'he' ? 'גרור לשינוי סדר' : 'Drag to Reorder'}
                            >
                              <GripVertical size={16} />
                            </div>
                          </div>
                        </div>
                        {/* Random native ad in tenant list */}
                        {idx === 0 && propertyTenants.length > 2 && isAdVisible && <AdNative onNavigate={onNavigate} variant="tenant" />}
                      </React.Fragment>
                    );
                  })
                )}

                {/* READY phase blogs for Tenants tab */}
                <PhaseBlogCardsSection
                  phase="READY"
                  language={language}
                  isLight={isLight}
                  onSelectArticle={onSelectBlogArticle}
                  onNavigate={onNavigate}
                />
              </div>
            </div>
          )}

          {activeTab === 'Tasks' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Add Task Button - shown only when tasks exist */}
              {readyTasks.length > 0 && (
                <button 
                  onClick={() => onNavigate('add-task', 'slide_up')}
                  className="w-full bg-[#3498db] text-white font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#3498db]/20 group mb-4 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Plus size={20} strokeWidth={4} />
                  </div>
                  <span className="text-xl">Add Task</span>
                </button>
              )}

              <div className="flex items-center justify-between px-2 gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <h3 className={`text-xl font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{t.property.pendingTasks}</h3>
                  <span className="text-[#3498db] font-bold text-sm tracking-tight">({readyTasks.length})</span>
                </div>
                {readyTasks.length > 0 && (
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                      <ArrowUpDown size={14} className="shrink-0" />
                      <span>{language === 'he' ? 'מיון:' : 'Sort:'}</span>
                    </div>
                    <CustomDropdown
                      value={taskSortOrder}
                      onChange={(val) => setTaskSortOrder(val as 'latest' | 'oldest')}
                      options={[
                        { value: 'latest', label: language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest' },
                        { value: 'oldest', label: language === 'he' ? 'מהישן לחדש' : 'Oldest to Latest' }
                      ]}
                      placeholder={language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest'}
                      className="min-w-[145px]"
                      buttonClass="py-1.5 px-3 text-xs font-bold gap-2"
                      inputBg={isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/50'}
                      optionClass="py-2 text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-4 pb-20">
                {readyTasks.length === 0 ? (
                  <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-2xl p-12 text-center space-y-6">
                    <div className="w-24 h-24 bg-[#3498db]/5 rounded-2xl flex items-center justify-center text-[#3498db] mx-auto border border-[#3498db]/10">
                        <ClipboardList size={48} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-2">{t.property.noTasksYet}</h4>
                      <p className="text-[#869486] text-sm font-semibold max-w-sm mx-auto leading-relaxed">
                        {t.property.stayOnTopTasks}
                      </p>
                    </div>
                    <button 
                      onClick={() => onNavigate('add-task', 'slide_up')}
                      className="bg-[#3498db] text-white font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#3498db]/20"
                    >
                      {t.property.addFirstTask}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedReadyTasks.map((task, idx) => {
                      const isHighlighted = highlightedTaskId === task.id;
                      return (
                        <React.Fragment key={`ready-task-${task.id}-${idx}`}>
                          <div 
                            id={`task-${task.id}`}
                            onClick={() => onEditTask(task)}
                            draggable
                            onDragStart={(e) => handleReadyTaskDragStart(e, task.id)}
                            onDragOver={(e) => handleReadyTaskDragOver(e, task.id)}
                            onDragEnd={handleReadyTaskDragEnd}
                            className={`p-4 sm:p-5 rounded-xl flex items-center justify-between group transition-all cursor-pointer shadow-lg active:scale-[0.99] relative border ${
                              isHighlighted 
                                ? (isLight 
                                    ? 'border-[#2980b9] ring-2 ring-[#2980b9]/40 shadow-[0_0_20px_rgba(41,128,185,0.25)] bg-[#ebf5fb] scale-[1.01]' 
                                    : 'border-[#3498db] ring-2 ring-[#3498db] shadow-[0_0_20px_rgba(52,152,219,0.35)] bg-[#11212f] scale-[1.01]')
                                : (isLight 
                                    ? 'bg-white border-[#d1dbd2] hover:border-[#2980b9]/50 shadow-sm' 
                                    : 'bg-[#121a14] border-[#2ece72]/30 hover:border-[#2ecc71]/50')
                            } ${draggedReadyTaskId === task.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#3498db]' : ''}`}
                          >
                          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                            {/* Grip handle - hidden on mobile/tablet */}
                            <div className="hidden lg:block text-[#869486] cursor-grab active:cursor-grabbing hover:text-[#3498db] p-1 flex-shrink-0">
                              <GripVertical size={16} />
                            </div>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const updatedTasks = (property.tasks || []).map(t => t.id === task.id ? { ...t, completed: !t.completed } : t);
                                onUpdateProperty({ ...property, tasks: updatedTasks });
                              }}
                              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                                task.completed ? 'bg-[#3498db] border-[#3498db]' : 'border-[#3d4a3e] group-hover:border-[#3498db]/50'
                              }`}
                            >
                              {task.completed && <Check size={16} className="text-white" strokeWidth={4} />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <h5 className={`text-base sm:text-[17px] font-bold tracking-tight truncate ${isLight ? 'text-[#0f1811]' : 'text-white'} ${task.completed ? 'line-through opacity-40' : ''}`}>
                                {task.name}
                              </h5>
                              {(task.notes || task.dueDate || task.reminderDate) && (
                                <div className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-3 mt-1.5 font-sans">
                                  {task.notes && (
                                    <p className={`text-[11px] font-medium truncate max-w-[180px] sm:max-w-[240px] ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                      {task.notes}
                                    </p>
                                  )}
                                  {/* Task date (dueDate) on top of alert date */}
                                  {task.dueDate && (
                                    <span className="text-[10px] font-black text-[#2ecc71] uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                                      <Calendar size={11} className="shrink-0" />
                                      <span>{new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                    </span>
                                  )}
                                  {/* Alert date (reminderDate) below task date */}
                                  {task.reminderDate && (
                                    <span className="text-[10px] font-black text-[#3498db] uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                                      <Bell size={11} className="shrink-0" />
                                      <span>{new Date(task.reminderDate).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col lg:flex-row items-center gap-1.5 flex-shrink-0 z-10" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const duplicated: MilestoneTask = {
                                  ...task,
                                  id: 'task_' + Math.random().toString(36).substr(2, 9),
                                  name: `${task.name} (Copy)`,
                                  completed: false
                                };
                                onUpdateProperty({ ...property, tasks: [...(property.tasks || []), duplicated] });
                              }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#2ecc71] hover:bg-[#2ecc71]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#2ecc71] hover:bg-[#2ecc71]/10'
                              }`}
                              title={language === 'he' ? 'שכפל משימה' : 'Duplicate task'}
                            >
                              <Copy size={16} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setTaskToDelete(task);
                              }}
                              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                                isLight 
                                  ? 'bg-[#f0f4f0] text-[#4a5a4c] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/15' 
                                  : 'bg-[#1a211b] text-[#869486] hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/10'
                              }`}
                              title={language === 'he' ? 'מחק משימה' : 'Delete task'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        {/* Native ad in tasks list */}
                        {idx === 0 && readyTasks.length > 2 && isAdVisible && (
                          <div className="py-1">
                            <AdNative onNavigate={onNavigate} variant="task" />
                          </div>
                        )}
                      </React.Fragment>
                    )})}
                  </div>
                )}

                {/* READY phase blogs for Tasks tab */}
                <PhaseBlogCardsSection
                  phase="READY"
                  language={language}
                  isLight={isLight}
                  onSelectArticle={onSelectBlogArticle}
                  onNavigate={onNavigate}
                />
              </div>
            </div>
          )}

          {activeTab === 'Expenses' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Statistics link/label on top of PENDING and PAID buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 px-1">
                <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
                  <span className="text-[#869486] text-xs font-bold uppercase tracking-wider">{language === 'he' ? 'סיכום הוצאות' : 'Expense Summary'}</span>
                  <div className="flex items-center gap-2">
                    {filteredReadyBills.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const allSelected = selectedBillIds.length === filteredReadyBills.length;
                          if (allSelected) {
                            setSelectedBillIds([]);
                          } else {
                            setSelectedBillIds(filteredReadyBills.map(b => b.id));
                          }
                        }}
                        className="text-[10px] bg-[#1a211b] hover:bg-[#252f26] text-[#2ecc71] font-bold px-2.5 py-1 rounded-md border border-[#2ecc71]/20 active:scale-95 transition-all outline-none cursor-pointer"
                      >
                        {selectedBillIds.length === filteredReadyBills.length
                          ? (language === 'he' ? 'בטל הכל' : 'Deselect')
                          : (language === 'he' ? 'בחר הכל' : 'Select All')}
                      </button>
                    )}
                    {expenseStatusFilter !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setExpenseStatusFilter('all')}
                        className="text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold px-2.5 py-1 rounded-md border border-amber-500/30 active:scale-95 transition-all outline-none cursor-pointer flex items-center gap-1"
                      >
                        <X size={10} />
                        <span>{language === 'he' ? 'ניקוי סינון' : 'Clear Filter'}</span>
                      </button>
                    )}
                    <div className="hidden relative group flex items-center justify-center h-8 w-8 cursor-help shrink-0">
                      <span className="text-[#869486] hover:text-[#2ecc71] transition-all cursor-help bg-[#1a211b]/80 p-0.5 rounded-full inline-flex">
                        <Info size={11} strokeWidth={2.5} />
                      </span>
                      <div className="absolute right-0 top-full mt-2 w-72 p-3.5 bg-[#121c15]/95 backdrop-blur-md border border-[#2ecc71]/20 rounded-xl text-left text-xs text-[#dce5da] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.6)] z-50 pointer-events-none hidden group-hover:block transition-all">
                        <div className="absolute right-[11px] top-[-6px] w-2.5 h-2.5 bg-[#121c15] border-t border-l border-[#2ecc71]/20 rotate-45 z-40" />
                        <p className="font-semibold text-white mb-1.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#2ecc71] relative z-50">
                          <Upload size={14} />
                          {language === 'he' ? 'הוראות ייבוא CSV' : 'CSV Import Instructions'}
                        </p>
                        <div className="font-medium leading-relaxed text-[#dce5da] text-[11px]">
                          {language === 'he' ? (
                            <>
                              ייבוא הוצאות בפורמט CSV. הקובץ חייב לכלול את העמודות הבאות:
                              <code className="text-[#2ecc71] font-mono text-[9px] block my-1.5 bg-black/40 p-1.5 rounded border border-[#2ecc71]/10 leading-normal">expense_type, amount, date, description, url, remind_date, is_paid</code>
                              כל שורה לאחר הכותרת מייצגת פריט הוצאה אחד.
                            </>
                          ) : (
                            <>
                              Import expenses in CSV format. The file must include the following headers:
                              <code className="text-[#2ecc71] font-mono text-[9px] block my-1.5 bg-black/40 p-1.5 rounded border border-[#2ecc71]/10 leading-normal">expense_type, amount, date, description, url, remind_date, is_paid</code>
                              Each row after the header represents one expense item.
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <input 
                    type="file" 
                    accept=".csv" 
                    id={`import-csv-input-${property.id}-ready`}
                    className="hidden" 
                    onChange={handleCsvImport}
                  />
                  <ExpenseCSVGuideTooltip language={language} />
                  <button 
                    onClick={() => document.getElementById(`import-csv-input-${property.id}-ready`)?.click()}
                    className="flex-1 sm:flex-none text-[#2ecc71] hover:text-[#2ecc71]/80 transition-colors font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer bg-[#2ecc71]/10 px-3 py-2 rounded-lg border border-[#2ecc71]/20 active:scale-95 transition-all"
                  >
                    <Upload size={14} />
                    <span>{language === 'he' ? 'ייבוא CSV' : 'Import CSV'}</span>
                  </button>
                  <button 
                    onClick={() => setIsDrawerOpen(true)}
                    className="flex-1 sm:flex-none text-[#2ecc71] hover:text-[#2ecc71]/80 transition-colors font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer bg-[#2ecc71]/10 px-3 py-2 rounded-lg border border-[#2ecc71]/20 active:scale-95"
                  >
                    <BarChart3 size={14} />
                    <span>{t.navigation.stats}</span>
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleToggleStatusFilter('Pending')}
                  className={`relative text-left border rounded-xl p-6 transition-all duration-200 cursor-pointer active:scale-[0.98] outline-none ${
                    expenseStatusFilter === 'Pending'
                      ? isLight
                        ? 'bg-[#fff8ed] border-[#ffb961] ring-2 ring-[#ffb961]/50 shadow-md'
                        : 'bg-[#ffb961]/10 border-[#ffb961] ring-2 ring-[#ffb961]/40 shadow-[0_0_20px_rgba(255,185,97,0.25)]'
                      : isLight
                        ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#ffb961]/60'
                        : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl hover:border-[#ffb961]/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                      expenseStatusFilter === 'Pending' ? 'text-[#ffb961]' : isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
                    }`}>
                      {language === 'he' ? 'בהמתנה' : 'PENDING'}
                    </p>
                    {expenseStatusFilter === 'Pending' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ffb961]/20 text-[#ffb961] flex items-center gap-1">
                        <Filter size={10} />
                        <span>{language === 'he' ? 'סינון' : 'Filter'}</span>
                      </span>
                    )}
                  </div>
                  <p className={`text-4xl font-bold text-[#ffb961] transition-transform ${
                    expenseStatusFilter === 'Pending' ? 'scale-105' : ''
                  }`}>
                    {readyBills.filter(b => b.status === 'Pending').length}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleStatusFilter('Paid')}
                  className={`relative text-left border rounded-xl p-6 transition-all duration-200 cursor-pointer active:scale-[0.98] outline-none ${
                    expenseStatusFilter === 'Paid'
                      ? isLight
                        ? 'bg-[#f0fbf4] border-[#2ecc71] ring-2 ring-[#2ecc71]/50 shadow-md'
                        : 'bg-[#2ecc71]/10 border-[#2ecc71] ring-2 ring-[#2ecc71]/40 shadow-[0_0_20px_rgba(46,204,113,0.25)]'
                      : isLight
                        ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#2ecc71]/60'
                        : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl hover:border-[#2ecc71]/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                      expenseStatusFilter === 'Paid' ? 'text-[#2ecc71]' : isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
                    }`}>
                      {language === 'he' ? 'שולם' : 'PAID'}
                    </p>
                    {expenseStatusFilter === 'Paid' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2ecc71]/20 text-[#2ecc71] flex items-center gap-1">
                        <Filter size={10} />
                        <span>{language === 'he' ? 'סינון' : 'Filter'}</span>
                      </span>
                    )}
                  </div>
                  <p className={`text-4xl font-bold text-[#2ecc71] transition-transform ${
                    expenseStatusFilter === 'Paid' ? 'scale-105' : ''
                  }`}>
                    {readyBills.filter(b => b.status === 'Paid').length}
                  </p>
                </button>
              </div>

              {/* Add Bill Button - shown only when bills exist */}
              {readyBills.length > 0 && (
                <>
                  <button 
                    onClick={() => onAddExpense ? onAddExpense() : onNavigate('add-expense', 'slide_up')}
                    className="w-full bg-[#2ecc71] h-16 rounded-xl flex items-center justify-center gap-3 text-[#005027] font-bold text-xl active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full border-2 border-[#005027]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Plus size={20} strokeWidth={4} />
                    </div>
                    <span>Add Expense</span>
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-6 px-2 my-2">
                    <div className="flex items-center gap-3">
                      <h3 className={`text-xl font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{t.property.detailedExpenses}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                          <ArrowUpDown size={14} className="shrink-0" />
                          <span>{language === 'he' ? 'מיון:' : 'Sort:'}</span>
                        </div>
                        <CustomDropdown
                          value={expenseSortOrder}
                          onChange={(val) => setExpenseSortOrder(val as 'latest' | 'oldest')}
                          options={[
                            { value: 'latest', label: language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest' },
                            { value: 'oldest', label: language === 'he' ? 'מהישן לחדש' : 'Oldest to Latest' }
                          ]}
                          placeholder={language === 'he' ? 'מהחדש לישן' : 'Latest to Oldest'}
                          className="min-w-[145px]"
                          buttonClass="py-1.5 px-3 text-xs font-bold gap-2"
                          inputBg={isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#3d4a3e]/50'}
                          optionClass="py-2 text-xs"
                        />
                      </div>
                      <span className="text-[#2ecc71] font-bold text-sm tracking-tight">
                        {filteredReadyBills.length} {t.property.total}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {readyBills.length === 0 ? (
                /* Empty State Illustration */
                <div className="py-12 flex flex-col items-center text-center">
                  <div className="relative mb-12">
                    <div className={`w-32 h-32 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/20'} rounded-full flex items-center justify-center border`}>
                        <div className="w-20 h-20 bg-[#2ecc71]/10 rounded-full flex items-center justify-center text-[#2ecc71]">
                          <ReceiptText size={48} strokeWidth={1.5} />
                        </div>
                    </div>
                  </div>
                  
                  <h3 className={`text-2xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} mb-3 tracking-tight`}>{language === 'he' ? 'אין הוצאות עדיין' : 'No Expenses Logged'}</h3>
                  <p className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-sm font-semibold max-w-xs mx-auto leading-relaxed mb-6`}>
                    {language === 'he' ? 'עקוב אחר חשבוניות, קבלות ועלויות עבור הנכס שלך בשלב מוכן.' : 'Track invoices, receipts and costs for your property in the Ready phase.'}
                  </p>

                  <button 
                    onClick={() => onAddExpense ? onAddExpense() : onNavigate('add-expense', 'slide_up')}
                    className="bg-[#2ecc71] text-[#005027] font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20 mx-auto flex items-center gap-2 cursor-pointer mb-6"
                  >
                    <Plus size={20} strokeWidth={3} />
                    <span>{language === 'he' ? 'הוסף הוצאה ראשונה' : 'Add First Expense'}</span>
                  </button>
                  
                  <button 
                    onClick={() => (window as any).openVideoTutorial?.()}
                    className={`w-full max-w-[280px] flex items-center justify-center gap-3 py-4 border ${isLight ? 'border-[#d1dbd2] text-[#0f1811] hover:bg-[#f4f7f4]' : 'border-[#1a211b] text-[#dce5da] hover:bg-[#1a211b]'} rounded-xl font-bold text-sm bg-transparent transition-all active:scale-[0.98] cursor-pointer`}
                  >
                      <Play size={20} fill="#2ecc71" className="text-[#2ecc71]" />
                      <span>Watch Tutorial</span>
                  </button>
                </div>
              ) : filteredReadyBills.length === 0 ? (
                <div className={`py-12 flex flex-col items-center text-center space-y-4 rounded-xl border p-8 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/20'}`}>
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2] text-[#4a5a4c]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486]'}`}>
                    <Filter size={24} />
                  </div>
                  <div>
                    <p className={`font-extrabold text-base mb-1 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {language === 'he' 
                        ? `לא נמצאו הוצאות בסטטוס ${expenseStatusFilter === 'Pending' ? 'ממתין' : 'שולם'}` 
                        : `No ${expenseStatusFilter.toLowerCase()} expenses found`}
                    </p>
                    <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                      {language === 'he' ? 'לחץ על הכרטיס שוב כדי לבטל את הסינון' : 'Click the card again to remove the filter'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpenseStatusFilter('all')}
                    className="text-xs bg-[#2ecc71]/10 hover:bg-[#2ecc71]/20 text-[#2ecc71] font-extrabold px-4 py-2 rounded-xl border border-[#2ecc71]/30 active:scale-95 transition-all cursor-pointer"
                  >
                    {language === 'he' ? 'הצג את כל ההוצאות' : 'Show All Expenses'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pb-20">
                  {getRenderableBills(sortedReadyBills).map((renderedItem, idx) => {
                    if (renderedItem.isGroup) {
                      const item = renderedItem;
                      const groupKey = item.name.trim().toLowerCase();
                      const isExpanded = !!expandedGroups[groupKey];
                      const totalAmount = item.items.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
                      const totalPending = item.items.filter(b => b.status === "Pending").length;
                      const totalPaid = item.items.filter(b => b.status === "Paid").length;
                      
                      const handleGroupToggleSelect = (e: React.MouseEvent) => {
                        e.stopPropagation();
                        const groupIds = item.items.map(b => b.id);
                        const allGroupSelected = item.items.every(b => selectedBillIds.includes(b.id));
                        if (allGroupSelected) {
                          setSelectedBillIds(prev => prev.filter(id => !groupIds.includes(id)));
                        } else {
                          setSelectedBillIds(prev => {
                            const newIds = [...prev];
                            groupIds.forEach(id => {
                              if (!newIds.includes(id)) newIds.push(id);
                            });
                            return newIds;
                          });
                        }
                      };

                      const allGroupSelected = item.items.every(b => selectedBillIds.includes(b.id));
                      const someGroupSelected = item.items.some(b => selectedBillIds.includes(b.id)) && !allGroupSelected;
                      const translatedName = getPredefinedCategories(language).find(c => c.code.toLowerCase() === item.name.toLowerCase())?.label || item.name;

                      return (
                        <React.Fragment key={`ready-group-${groupKey}-${idx}`}>
                          {/* Native ad in bills list */}
                          {idx === 0 && readyBills.length > 2 && isAdVisible && (
                            <div className="py-1">
                              <AdNative onNavigate={onNavigate} variant="bill" />
                            </div>
                          )}
                          <div className={`border ${isLight ? 'border-[#d1dbd2] bg-white shadow-sm' : 'border-[#2ece72]/30 bg-[#0f1511]'} rounded-xl overflow-hidden transition-all duration-300 animate-in fade-in`}>
                            {/* Accordion Header Card */}
                            <div 
                              onClick={() => setExpandedGroups(prev => ({ ...prev, [groupKey]: !isExpanded }))}
                              className={`p-5 hidden sm:flex items-center justify-between cursor-pointer ${isLight ? 'hover:bg-[#f4f7f4]' : 'hover:bg-[#121a14]/60'} transition-all font-sans`}
                            >
                              <div className="flex items-center gap-4 font-sans min-w-0">
                                <button
                                  type="button"
                                  onClick={handleGroupToggleSelect}
                                  className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                >
                                  {allGroupSelected ? (
                                    <CheckSquare size={20} className="text-[#2ecc71]" />
                                  ) : someGroupSelected ? (
                                    <div className="w-5 h-5 border border-[#2ecc71] rounded flex items-center justify-center">
                                      <div className="w-2.5 h-0.5 bg-[#2ecc71]" />
                                    </div>
                                  ) : (
                                    <Square size={20} className="text-[#3d4a3e] hover:text-[#2ecc71]/50 transition-colors" />
                                  )}
                                </button>
                                <div className={`w-14 h-14 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b]/80 border-[#1a211b]'} rounded-xl flex items-center justify-center text-[#2ecc71] border flex-shrink-0 relative`}>
                                  <ReceiptText size={24} />
                                  <span className="absolute -top-1.5 -right-1.5 bg-[#2ecc71] text-[#005027] text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                                    {item.items.length}
                                  </span>
                                </div>
                                <div className="min-w-0 text-left">
                                  <h4 className={`text-lg font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight leading-tight truncate`}>
                                    {translatedName}
                                  </h4>
                                  <p className={`text-xs font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} mt-1`}>
                                    {item.items.length} {language === 'he' ? 'הוצאות' : 'Expenses'}
                                    <span className="opacity-30 px-1.5">•</span>
                                    <span className="text-[#f1c40f]">{totalPending} {language === 'he' ? 'ממתינים' : 'Pending'}</span>
                                    <span className="opacity-30 px-1.5">•</span>
                                    <span className="text-[#2ecc71]">{totalPaid} {language === 'he' ? 'שולמו' : 'Paid'}</span>
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4 flex-shrink-0">
                                <div className="text-right">
                                  <p className={`text-lg font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight font-sans`}>
                                    {currencySymbol}{(Number(totalAmount) || 0).toFixed(2)}
                                  </p>
                                  <div className={`flex items-center justify-end gap-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-[10px] font-bold mt-1`}>
                                    <span>{isExpanded ? (language === 'he' ? 'סגור' : 'Collapse') : (language === 'he' ? 'פתח' : 'Expand')}</span>
                                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Mobile Accordion Header Card */}
                            <div 
                              onClick={() => setExpandedGroups(prev => ({ ...prev, [groupKey]: !isExpanded }))}
                              className={`p-5 flex sm:hidden items-center justify-between cursor-pointer ${isLight ? 'hover:bg-[#f4f7f4]' : 'hover:bg-[#121a14]/40'} transition-all font-sans relative`}
                            >
                              {/* Left: Amount & Collapse/Expand */}
                              <div className="flex flex-col items-start font-sans min-w-0">
                                <span className="text-xl font-black text-[#2ecc71] tracking-tight">
                                  {currencySymbol}{(Number(totalAmount) || 0).toFixed(2)}
                                </span>
                                <span className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} flex items-center gap-1 mt-1.5`}>
                                  {isExpanded ? <ChevronUp size={12} className="text-[#2ecc71]" /> : <ChevronDown size={12} className={isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} />}
                                  {isExpanded ? (language === 'he' ? 'צמצם' : 'COLLAPSE') : (language === 'he' ? 'פתח' : 'EXPAND')}
                                </span>
                              </div>

                              {/* Right: Title, Count, Icon & Badge */}
                              <div className="flex items-center gap-3 font-sans min-w-0">
                                <div className="min-w-0 text-right">
                                  <h4 className={`text-base font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight leading-tight truncate`}>
                                    {translatedName}
                                  </h4>
                                  <p className={`text-xs font-bold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} mt-1`}>
                                    {item.items.length} {language === 'he' ? 'הוצאות' : 'Expenses'}
                                  </p>
                                </div>
                                
                                <div className={`w-12 h-12 ${isLight ? 'bg-[#f0f4f0] border-[#d1dbd2]' : 'bg-[#1a211b]/80 border-[#1a211b]'} rounded-2xl flex items-center justify-center text-[#2ecc71] border flex-shrink-0 relative`}>
                                  <ReceiptText size={20} />
                                  <span className="absolute -top-1 -right-1 bg-[#2ecc71] text-[#005027] text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md">
                                    {item.items.length}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Mobile Sub-status bar */}
                            <div className={`flex sm:hidden items-center justify-between px-5 pb-4 text-[10px] font-black ${isLight ? 'text-[#4a5a4c] border-t border-[#d1dbd2]/60 bg-[#f8faf8]' : 'text-[#869486] border-t border-[#1a211b]/20 bg-[#0a110b]/20'} pt-3 w-full`}>
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71]" />
                                <span>{language === 'he' ? 'שולמו' : 'Paid'}: {totalPaid}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#f1c40f]" />
                                <span>{language === 'he' ? 'ממתינים' : 'Pending'}: {totalPending}</span>
                              </div>
                            </div>

                            {/* Accordion Body */}
                            {isExpanded && (
                              <div className={`${isLight ? 'border-t border-[#d1dbd2] bg-[#f4f7f4]' : 'border-t border-[#1a211b]/50 bg-black/20'} p-3 sm:p-4 space-y-3 pl-3 sm:pl-10 border-l-0 sm:border-l-2 sm:border-l-[#2ecc71]/20 animate-in slide-in-from-top-2 duration-200`}>
                                {item.items.map((subBill, sIdx) => {
                                  const isSubSelected = selectedBillIds.includes(subBill.id);
                                  const isSubHighlighted = highlightedBillId === subBill.id;
                                  const handleSubToggleSelect = (e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    if (isSubSelected) {
                                      setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                    } else {
                                      setSelectedBillIds(prev => [...prev, subBill.id]);
                                    }
                                  };
                                  return (
                                     <React.Fragment key={`subbill-ready-${subBill.id || sIdx}-${sIdx}`}>
                                       {/* Desktop Child Card */}
                                       <div 
                                         id={`bill-${subBill.id}`}
                                         onClick={() => {
                                           if (selectedBillIds.length > 0) {
                                             if (isSubSelected) {
                                               setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                             } else {
                                               setSelectedBillIds(prev => [...prev, subBill.id]);
                                             }
                                           } else {
                                             onEditBill(subBill);
                                           }
                                         }}
                                         className={`hidden sm:flex border p-4 rounded-lg flex-row sm:items-center justify-between gap-3 group transition-all cursor-pointer shadow-md active:scale-[0.99] ${
                                           isSubHighlighted 
                                             ? (isLight ? 'border-[#e67e22] ring-2 ring-[#e67e22] bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_15px_rgba(230,126,34,0.25)]' : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]')
                                             : isSubSelected 
                                             ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121a14]/90 shadow-[#2ecc71]/5')
                                             : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#2ece72]/50' : 'border-[#2ece72]/30 bg-[#121a14]/40 hover:border-[#2ece72]/50')
                                         }`}
                                       >
                                         <div className="flex items-center gap-3 font-sans min-w-0 text-left w-full sm:w-auto">
                                           <button
                                             type="button"
                                             onClick={handleSubToggleSelect}
                                             className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                           >
                                             {isSubSelected ? (
                                               <CheckSquare size={18} className="text-[#2ecc71]" />
                                             ) : (
                                               <Square size={18} className="text-[#3d4a3e] group-hover:text-[#2ecc71]/50 transition-colors" />
                                             )}
                                           </button>
                                           <div className="w-10 h-10 bg-[#1a211b]/80 rounded-lg flex items-center justify-center text-[#2ecc71] border border-[#1a211b] group-hover:border-[#2ecc71]/20 transition-all flex-shrink-0">
                                             {subBill.status === "Paid" ? <CheckCircle2 size={18} /> : <Clock size={18} className="text-[#f1c40f]" />}
                                           </div>
                                           <div className="min-w-0 font-sans">
                                             <h4 className="text-sm font-bold text-white tracking-tight leading-tight truncate flex items-center gap-1.5 flex-wrap">
                                               <span>{getPredefinedCategories(language).find(c => c.code.toLowerCase() === subBill.name.toLowerCase())?.label || subBill.name}</span>
                                               <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded flex items-center gap-1 font-sans shrink-0 ${
                                                 subBill.recurringInterval && subBill.recurringInterval !== 'one-time' 
                                                   ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                                   : 'bg-[#869486]/15 text-[#869486]'
                                               }`}>
                                                 {subBill.recurringInterval && subBill.recurringInterval !== 'one-time' ? (
                                                   <Repeat size={8} className="stroke-[3]" />
                                                 ) : (
                                                   <span className="w-1 h-1 rounded-full bg-[#869486] shrink-0" />
                                                 )}
                                                 {getRecurringIntervalLabel(subBill.recurringInterval, language)}
                                               </span>
                                             </h4>
                                             <p className="text-[10px] font-semibold text-[#869486] mt-0.5 line-clamp-1">
                                               {currencySymbol}{(Number(subBill.amount) || 0).toFixed(2)} <span className="opacity-30 px-1">•</span> {formatToDDMMYYYY(subBill.date)}
                                             </p>
                                           </div>
                                         </div>
                                         
                                         <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto mt-2 sm:mt-0 pt-0 sm:pt-0 sm:border-0 flex-shrink-0">
                                           <div className="text-left sm:text-right">
                                             <p className={'text-sm font-extrabold ' + (subBill.status === "Paid" ? "text-[#2ecc71]" : "text-white") + " tracking-tight font-sans"}>
                                               {currencySymbol}{(Number(subBill.amount) || 0).toFixed(2)}
                                             </p>
                                             <button 
                                               onClick={(e) => {
                                                 e.stopPropagation();
                                                 const updatedBills = (property.bills || []).map(b => 
                                                   b.id === subBill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                                 );
                                                 onUpdateProperty({ ...property, bills: updatedBills });
                                               }}
                                               className={`text-[8px] font-black uppercase tracking-[0.15em] px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-all border-0 outline-none ${
                                                 subBill.status === 'Paid' ? 'bg-[#2ecc71]/10 text-[#2ecc71]' : 'bg-[#ffb961]/10 text-[#ffb961]'
                                               } mt-0.5 inline-block`}
                                             >
                                               {subBill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                                             </button>
                                           </div>
                                           
                                           <button 
                                             onClick={(e) => {
                                               e.stopPropagation();
                                               setBillToDelete(subBill);
                                             }}
                                             className="p-2 bg-[#2f372f]/40 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757] rounded-lg transition-all active:scale-90 cursor-pointer"
                                             title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                                           >
                                             <Trash2 size={16} />
                                           </button>
                                         </div>
                                       </div>

                                       {/* Mobile Child Card - Styled exactly as expandable expand items.png */}
                                       <div 
                                         onClick={() => {
                                           if (selectedBillIds.length > 0) {
                                             if (isSubSelected) {
                                               setSelectedBillIds(prev => prev.filter(id => id !== subBill.id));
                                             } else {
                                               setSelectedBillIds(prev => [...prev, subBill.id]);
                                             }
                                           } else {
                                             onEditBill(subBill);
                                           }
                                         }}
                                         id={`bill-${subBill.id}-mob`}
                                         className={`flex sm:hidden border p-3.5 rounded-2xl items-center justify-between gap-3 group transition-all cursor-pointer shadow-lg active:scale-[0.99] ${
                                           isSubHighlighted 
                                             ? (isLight ? 'border-[#e67e22] ring-2 ring-[#e67e22] bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_15px_rgba(230,126,34,0.25)]' : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]')
                                             : isSubSelected 
                                             ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121c15]')
                                             : (isLight ? 'border-[#d1dbd2] bg-white' : 'border-[#2ece72]/30 bg-[#0c120d]')
                                         }`}
                                       >
                                         {/* Left side: Flag/Trash, Amount & Status Badge */}
                                         <div className="flex items-center gap-2.5">
                                           {/* Delete Button */}
                                           <button 
                                             onClick={(e) => {
                                               e.stopPropagation();
                                               setBillToDelete(subBill);
                                             }}
                                             className="p-1.5 bg-[#2f372f]/40 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757] rounded-lg transition-all active:scale-90 cursor-pointer flex items-center justify-center"
                                             title={language === 'he' ? 'מחק' : 'Delete'}
                                           >
                                             <Trash2 size={12} />
                                           </button>
                                           
                                           {/* Amount & Status Badge */}
                                           <div className="flex flex-col items-start font-sans">
                                             <span className="text-sm font-black text-white tracking-tight">
                                               {currencySymbol}{(Number(subBill.amount) || 0).toFixed(2)}
                                             </span>
                                             <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full mt-1 ${
                                               subBill.status === 'Paid' ? 'bg-[#2ecc71]/10 text-[#2ecc71]' : 'bg-[#ffb961]/10 text-[#ffb961]'
                                             }`}>
                                               {subBill.status === 'Paid' ? (language === 'he' ? 'שולם' : 'PAID') : (language === 'he' ? 'ממתין' : 'PENDING')}
                                             </span>
                                           </div>
                                         </div>

                                          {/* Right side: Checkbox, Status Icon, Title & Date */}
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            {/* Title & Date */}
                                            <div className="text-right min-w-0">
                                              <div className="flex items-center gap-1.5 justify-end">
                                                {subBill.recurringInterval && subBill.recurringInterval !== 'one-time' && (
                                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-[#2ecc71]/15 text-[#2ecc71] font-sans">
                                                    {getRecurringIntervalLabel(subBill.recurringInterval, language)}
                                                  </span>
                                                )}
                                                {(!subBill.recurringInterval || subBill.recurringInterval === 'one-time') && (
                                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-[#869486]/15 text-[#869486] font-sans">
                                                    {language === 'he' ? 'חד פעמי' : 'ONE-TIME'}
                                                  </span>
                                                )}
                                                <h4 className="text-xs font-bold text-white tracking-tight leading-tight truncate">
                                                  {getPredefinedCategories(language).find(c => c.code.toLowerCase() === subBill.name.toLowerCase())?.label || subBill.name}
                                                </h4>
                                              </div>
                                              <p className="text-[9px] font-semibold text-[#869486] mt-1">
                                                {formatToDDMMYYYY(subBill.date)}
                                              </p>
                                            </div>

                                            {/* Status Icon Toggle */}
                                            <div 
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                const updatedBills = (property.bills || []).map(b => 
                                                  b.id === subBill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                                );
                                                onUpdateProperty({ ...property, bills: updatedBills });
                                              }}
                                              className="w-7 h-7 bg-[#1a211b]/80 rounded-lg flex items-center justify-center text-[#2ecc71] border border-[#1a211b] hover:border-[#2ecc71]/20 transition-all cursor-pointer shrink-0"
                                            >
                                              {subBill.status === "Paid" ? (
                                                <CheckCircle2 size={13} className="text-[#2ecc71]" />
                                              ) : (
                                                <Clock size={13} className="text-[#f1c40f]" />
                                              )}
                                            </div>

                                            {/* Checkbox */}
                                            <button
                                              type="button"
                                              onClick={handleSubToggleSelect}
                                              className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                                            >
                                              {isSubSelected ? (
                                                <CheckSquare size={16} className="text-[#2ecc71]" />
                                              ) : (
                                                <Square size={16} className="text-[#3d4a3e] group-hover:text-[#2ecc71]/50 transition-colors" />
                                              )}
                                            </button>
                                          </div>
                                        </div>
                                      </React.Fragment>
                                   );
                                 })}
                               </div>
                             )}
                           </div>
                         </React.Fragment>
                      );
                    }
                    const bill = (renderedItem as { isGroup: false; bill: Bill }).bill;
                    const isSelected = selectedBillIds.includes(bill.id);
                    const isHighlighted = highlightedBillId === bill.id;
                    const handleToggleSelect = (e: React.MouseEvent) => {
                      e.stopPropagation();
                      if (isSelected) {
                        setSelectedBillIds(prev => prev.filter(id => id !== bill.id));
                      } else {
                        setSelectedBillIds(prev => [...prev, bill.id]);
                      }
                    };

                    return (
                    <React.Fragment key={`ready-bill-${bill.id}-${idx}`}>
                      <div 
                        id={`bill-${bill.id}`}
                        onClick={() => {
                          if (selectedBillIds.length > 0) {
                            if (isSelected) {
                              setSelectedBillIds(prev => prev.filter(id => id !== bill.id));
                            } else {
                              setSelectedBillIds(prev => [...prev, bill.id]);
                            }
                          } else {
                            onEditBill(bill);
                          }
                        }}
                        className={`border rounded-2xl p-3.5 sm:p-5 group flex flex-col gap-2 transition-all cursor-pointer active:scale-[0.99] shadow-lg ${
                          isHighlighted 
                            ? (isLight
                                ? 'border-[#e67e22] ring-2 ring-[#e67e22]/50 bg-[#fff5eb] text-[#0f1811] scale-[1.01] shadow-[0_0_20px_rgba(230,126,34,0.25)]'
                                : 'border-[#e67e22] ring-2 ring-[#e67e22] shadow-[0_0_20px_rgba(230,126,34,0.35)] bg-[#2b1b11] scale-[1.01]')
                            : isSelected 
                            ? (isLight ? 'border-[#2ecc71]/40 bg-[#eaf8ee]' : 'border-[#2ecc71]/40 bg-[#121a14]/90 shadow-[#2ecc71]/5 hover:border-[#2ecc71]/30') 
                            : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#2ece72]/50 shadow-sm' : 'border-[#2ece72]/30 bg-[#121a14] hover:border-[#2ece72]/50')
                        }`}
                      >
                        {/* MOBILE / TABLET LAYOUT (< lg) */}
                        <div className="flex flex-col gap-2 w-full lg:hidden">
                          {/* 1st Line: Checkbox + Expense Name (start) ... Amount (end - right in LTR, left in RTL) */}
                          <div className="flex items-center justify-between gap-3 w-full">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={handleToggleSelect}
                                className="p-0.5 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0"
                              >
                                {isSelected ? (
                                  <CheckSquare size={18} className="text-[#2ecc71]" />
                                ) : (
                                  <Square size={18} className={`hover:text-[#2ecc71]/50 transition-colors ${isLight ? 'text-[#a1b0a3]' : 'text-[#3d4a3e]'}`} />
                                )}
                              </button>
                              <h4 className={`text-base font-bold tracking-tight leading-tight truncate capitalize ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                {getPredefinedCategories(language).find(c => c.code.toLowerCase() === bill.name.toLowerCase())?.label || bill.name}
                              </h4>
                            </div>
                            <div className="text-right shrink-0 font-sans">
                              <p className={`text-base sm:text-lg font-black tracking-tight ${
                                bill.status === 'Paid' ? 'text-[#2ecc71]' : (isLight ? 'text-[#0f1811]' : 'text-white')
                              }`}>
                                {currencySymbol}{(Number(bill.amount) || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* 2nd Line: Ordered LTR (expense date, frequency, status, alert icon) on left, Edit button on right */}
                          <div className="flex items-center justify-between gap-2 w-full mt-0.5">
                            <div className="flex items-center gap-2 flex-wrap min-w-0 font-sans">
                              {/* 1. Expense date */}
                              <span className={`text-[11px] font-semibold shrink-0 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                {formatToDDMMYYYY(bill.date)}
                              </span>
                              <span className="w-1 h-1 rounded-full bg-[#869486]/40 shrink-0" />

                              {/* 2. Frequency */}
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 font-sans shrink-0 ${
                                bill.recurringInterval && bill.recurringInterval !== 'one-time' 
                                  ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                  : (isLight ? 'bg-[#869486]/15 text-[#4a5a4c]' : 'bg-[#869486]/15 text-[#869486]')
                              }`}>
                                {bill.recurringInterval && bill.recurringInterval !== 'one-time' ? (
                                  <Repeat size={9} className="stroke-[3]" />
                                ) : (
                                  <span className="w-1 h-1 rounded-full bg-[#869486] shrink-0" />
                                )}
                                {getRecurringIntervalLabel(bill.recurringInterval, language)}
                              </span>

                              {/* 3. Status (paid/pending) */}
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updatedBills = (property.bills || []).map(b => 
                                    b.id === bill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                  );
                                  onUpdateProperty({ ...property, bills: updatedBills });
                                }}
                                className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-all border-0 outline-none inline-block shrink-0 ${
                                  bill.status === 'Paid' 
                                    ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                    : 'bg-[#ffb961]/15 text-[#ffb961]'
                                }`}
                              >
                                {bill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                              </button>

                              {/* 4. Alert icon (if defined) */}
                              {bill.reminderDate && (
                                <span className="inline-flex items-center shrink-0" title={formatToDDMMYYYY(bill.reminderDate)}>
                                  {new Date(bill.reminderDate).getTime() < Date.now() ? (
                                    <BellOff size={12} className="text-[#ba1a1a] shrink-0" />
                                  ) : (
                                    <Bell size={12} className="text-[#f1c40f] shrink-0" />
                                  )}
                                </span>
                              )}
                            </div>

                            {/* Delete button aligned to the right (left in RTL), replacing edit button, reduced in size by 10% */}
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setBillToDelete(bill);
                              }}
                              className={`w-8 h-8 rounded-lg transition-all active:scale-90 cursor-pointer flex items-center justify-center shrink-0 ${
                                isLight ? 'bg-[#f0f4f0] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#1a211b] hover:bg-[#ba1a1a]/15 text-[#869486] hover:text-[#ff4757]'
                              }`}
                              title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* DESKTOP LAYOUT (lg:flex) */}
                        <div className="hidden lg:flex flex-col gap-2.5 w-full">
                          {/* Top Row: Checkbox, Status Icon, Title & Subtitle */}
                          <div className="flex items-start gap-3 w-full text-left justify-between">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {/* Checkbox */}
                              <button
                                type="button"
                                onClick={handleToggleSelect}
                                className="p-1 text-[#2ecc71] hover:scale-110 active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none flex items-center justify-center shrink-0 mt-1"
                              >
                                {isSelected ? (
                                  <CheckSquare size={20} className="text-[#2ecc71]" />
                                ) : (
                                  <Square size={20} className={`transition-colors ${isLight ? 'text-[#a1b0a3] hover:text-[#2ecc71]/50' : 'text-[#3d4a3e] hover:text-[#2ecc71]/50'}`} />
                                )}
                              </button>

                              {/* Title block */}
                              <div className="min-w-0 flex-1 text-left">
                                <h4 className={`font-bold text-lg leading-tight capitalize flex items-center gap-1.5 flex-wrap ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                  <span>{getPredefinedCategories(language).find(c => c.code.toLowerCase() === bill.name.toLowerCase())?.label || bill.name}</span>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 font-sans shrink-0 ${
                                    bill.recurringInterval && bill.recurringInterval !== 'one-time' 
                                      ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                      : (isLight ? 'bg-[#869486]/15 text-[#4a5a4c]' : 'bg-[#869486]/15 text-[#869486]')
                                  }`}>
                                    {bill.recurringInterval && bill.recurringInterval !== 'one-time' ? (
                                      <Repeat size={10} className="stroke-[3]" />
                                    ) : (
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#869486] shrink-0" />
                                    )}
                                    {getRecurringIntervalLabel(bill.recurringInterval, language)}
                                  </span>
                                  {bill.reminderDate && (
                                    <span className="inline-flex items-center ml-1" title={formatToDDMMYYYY(bill.reminderDate)}>
                                      {new Date(bill.reminderDate).getTime() < Date.now() ? (
                                        <BellOff size={11} className="text-[#ba1a1a] shrink-0" />
                                      ) : (
                                        <Bell size={11} className="text-[#f1c40f] shrink-0" />
                                      )}
                                    </span>
                                  )}
                                </h4>
                                <div className={`flex items-center gap-2 mt-1 text-xs font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const updatedBills = (property.bills || []).map(b => 
                                        b.id === bill.id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' as any } : b
                                      );
                                      onUpdateProperty({ ...property, bills: updatedBills });
                                    }}
                                    className={`text-[9px] font-black uppercase tracking-[0.1em] px-2.5 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-all border-0 outline-none inline-block ${
                                      bill.status === 'Paid' 
                                        ? 'bg-[#2ecc71]/15 text-[#2ecc71]' 
                                        : 'bg-[#ffb961]/15 text-[#ffb961]'
                                    }`}
                                  >
                                    {bill.status === 'Paid' ? (isRTL ? 'שולם' : 'Paid') : (isRTL ? 'ממתין' : 'Pending')}
                                  </button>
                                  <span className="w-1 h-1 bg-[#3d4a3e] rounded-full"></span>
                                  <span>{formatToDDMMYYYY(bill.date)}</span>
                                </div>
                              </div>
                            </div>

                            {/* Desktop-only Big Amount */}
                            <div className="flex flex-col items-end shrink-0 font-sans text-right">
                              <p className={`text-2xl font-black tracking-tight ${
                                bill.status === 'Paid' ? 'text-[#2ecc71]' : (isLight ? 'text-[#0f1811]' : 'text-white')
                              }`}>
                                {currencySymbol}{(Number(bill.amount) || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* Desktop Actions */}
                          <div className="flex items-center gap-2 lg:ml-auto">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const duplicated: Bill = {
                                  ...bill,
                                  id: 'bill_' + Math.random().toString(36).substr(2, 9),
                                  name: `${bill.name} (Copy)`
                                };
                                onUpdateProperty({ ...property, bills: [...(property.bills || []), duplicated] });
                              }}
                              className={`p-2.5 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center ${
                                isLight ? 'bg-[#f0f4f0] border border-[#d1dbd2] hover:bg-[#2ecc71]/15 text-[#4a5a4c] hover:text-[#2ecc71]' : 'bg-[#1a211b] border border-[#3d4a3e]/10 hover:bg-[#2ecc71]/15 text-[#dce5da]/60 hover:text-[#2ecc71]'
                              }`}
                              title={language === 'he' ? 'שכפל הוצאה' : 'Duplicate Expense'}
                            >
                              <Copy size={18} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setBillToDelete(bill);
                              }}
                              className={`p-2.5 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center ${
                                isLight ? 'bg-[#f0f4f0] border border-[#d1dbd2] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ff4757]' : 'bg-[#1a211b] border border-[#3d4a3e]/10 hover:bg-[#ba1a1a]/15 text-[#dce5da]/60 hover:text-[#ff4757]'
                              }`}
                              title={language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Native ad in bills list */}
                      {idx === 0 && readyBills.length > 2 && isAdVisible && (
                        <div className="py-1">
                          <AdNative onNavigate={onNavigate} variant="bill" />
                        </div>
                      )}
                    </React.Fragment>
                  )})}

                </div>
              )}

              {/* Connected Suppliers & Services Section (SaaS Bidirectional Relationship) */}
              <div className="mt-8 pt-6 border-t border-[#3d4a3e]/15 space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} className="text-[#2ecc71]" />
                    <span className="text-[#869486] text-xs font-bold uppercase tracking-wider">
                      {language === 'he' ? 'ספקים ושירותים קשורים' : 'Linked Suppliers & Services'}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('suppliers-services', 'push')}
                    className="text-[#2ecc71] hover:underline text-xs font-black"
                  >
                    {language === 'he' ? 'נהל ספקים' : 'Manage All'}
                  </button>
                </div>

                {(() => {
                  const linkedSuppliers = (suppliers || []).filter(s => {
                    const isExplicit = s.propertyId === property.id || (property.serviceIds || []).includes(s.id);
                    
                    // Already used in this property's expense items (bills)
                    const isUsedInBills = (property.bills || []).some(b => {
                      const nameMatch = b.name.toLowerCase().includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(b.name.toLowerCase());
                      const catMatch = b.category && b.category.toLowerCase() === s.category.toLowerCase();
                      return nameMatch || (catMatch && s.name.toLowerCase().includes(b.name.toLowerCase()));
                    });
                    
                    // From the same country
                    const propCountry = getCountryFromString(property.address || '') || getCountryFromString(property.name || '');
                    const sCountry = getCountryFromString(s.address || '') || getCountryFromString(s.name || '');
                    const isSameCountry = propCountry && sCountry && propCountry.toLowerCase() === sCountry.toLowerCase();
                    
                    return isSameCountry || isUsedInBills || isExplicit;
                  });
                  if (linkedSuppliers.length === 0) {
                    return (
                      <div className="bg-[#121a14]/65 border border-[#3d4a3e]/10 rounded-xl p-4 text-center">
                        <p className="text-xs text-[#869486] font-medium leading-relaxed">
                          {language === 'he' 
                            ? 'אין ספקים או שירותים המשויכים לנכס זה. באפשרותך לקשר ספק דרך תפריט "ספקים ושירותים".' 
                            : 'No suppliers or services are associated with this property yet. You can link services in the "Suppliers & Services" screen.'}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-3">
                      {linkedSuppliers.map((supplier, sIdx) => {
                        return (
                          <div
                            key={`supplier-${supplier.id}-${sIdx}`}
                            onClick={() => onNavigate('suppliers-services', 'push')}
                            className="bg-[#121a14] border border-[#1a211b] hover:border-[#2ecc71]/20 rounded-xl p-4 flex items-center justify-between transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-[#2ecc71]/10 text-[#2ecc71] rounded-lg flex items-center justify-center font-bold">
                                {supplier.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-white leading-tight">{supplier.name}</h4>
                                <span className="text-[10px] uppercase font-mono text-[#869486] font-bold mt-0.5 block">
                                  {supplier.category}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              {supplier.phone && (
                                <span className="text-xs font-mono text-[#869486] block">{supplier.phone}</span>
                              )}
                              {supplier.email && (
                                <span className="text-[10px] text-[#869486] block truncate max-w-[120px]">{supplier.email}</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* READY phase blogs for Expenses tab */}
                <PhaseBlogCardsSection
                  phase="READY"
                  language={language}
                  isLight={isLight}
                  onSelectArticle={onSelectBlogArticle}
                  onNavigate={onNavigate}
                />
              </div>

            </div>
          )}

          {activeTab === 'Money' && (() => {
            const allPayments = propertyTenants.flatMap(tenant => {
              const pms = getTenantPayments(tenant);
              if (pms.length > 0) {
                return pms.map((p, index) => ({
                  id: `${tenant.id}-payment-${index}`,
                  tenant,
                  date: p.date,
                  amount: p.amount,
                }));
              }
              const rentAmount = parseFloat(tenant.amount) || 0;
              return [{
                id: `${tenant.id}-payment-single`,
                tenant,
                date: tenant.startDate ? new Date(tenant.startDate) : new Date(),
                amount: rentAmount,
              }];
            }).sort((a, b) => b.date.getTime() - a.date.getTime());

            const tenantRentSum = allPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
            const calendarIncomeSum = (property.calendarEvents || []).reduce((sum, ev) => {
              if (ev.type === 'income' && ev.status !== 'cancelled') {
                const amt = Number(ev.amount) || 0;
                if (amt > 0) return sum + amt;
              }
              return sum;
            }, 0);
            const rentSum = tenantRentSum + calendarIncomeSum;

            const allPropBills = property.bills || [];
            const billsSum = allPropBills.reduce((sum, bill) => {
              return sum + (Number(bill.amount) || 0);
            }, 0);

            const netAmount = rentSum - billsSum;
            const hasData = rentSum > 0 || billsSum > 0;
            const pieData = hasData ? [
              { name: language === 'he' ? 'רווח נקי' : 'Net Income', value: netAmount > 0 ? netAmount : 0, color: '#2ecc71' },
              { name: language === 'he' ? 'הוצאות' : 'Expenses', value: billsSum, color: '#e74c3c' }
            ] : [
              { name: language === 'he' ? 'אין נתונים' : 'No Data', value: 1, color: '#1a211b' }
            ];

            return (
              <div className="space-y-6 animate-fade-in text-left">
                {/* Top Section with Metrics & Pie Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left Column: Metric Cards */}
                  <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                    {/* Revenue Card */}
                    <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#2ece72]/30 shadow-lg'} border rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden flex-1 min-h-[110px]`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest block ${isLight ? 'text-[#4a5a4c]' : 'text-[#5a6a5a]'}`}>
                          {language === 'he' ? 'שכירות (הכנסות)' : 'Total Revenue'}
                        </span>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isLight ? 'bg-[#2ece72]/15 text-[#0d532b]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                          <TrendingUp size={16} />
                        </div>
                      </div>
                      <div>
                        <span className={`text-2xl font-black block ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {currencySymbol}{rentSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className={`text-[9px] font-bold tracking-wider uppercase block mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {propertyTenants.length} {language === 'he' ? 'שוקרנים פעילים' : 'active streams'}
                        </span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#2ecc71]/40" />
                    </div>

                    {/* Expenses Card */}
                    <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#2ece72]/30 shadow-lg'} border rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden flex-1 min-h-[110px]`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest block ${isLight ? 'text-[#4a5a4c]' : 'text-[#5a6a5a]'}`}>
                          {language === 'he' ? 'חשבונות (הוצאות)' : 'Total Expenses'}
                        </span>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isLight ? 'bg-[#e74c3c]/15 text-[#991b1b]' : 'bg-[#e74c3c]/10 text-[#e74c3c]'}`}>
                          <TrendingDown size={16} />
                        </div>
                      </div>
                      <div>
                        <span className={`text-2xl font-black block ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {currencySymbol}{billsSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className={`text-[9px] font-bold tracking-wider uppercase block mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {allPropBills.length} {language === 'he' ? 'הוצאות רשומות' : 'total recorded bills'}
                        </span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#e74c3c]/30" />
                    </div>

                    {/* Net Income Card */}
                    <div className={`border rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden flex-1 min-h-[110px] ${
                      isLight 
                        ? (netAmount >= 0 ? 'bg-[#eaf8ee] border-[#2ece72]/40 shadow-sm' : 'bg-[#fdf2f2] border-[#e74c3c]/30 shadow-sm')
                        : (netAmount >= 0 ? 'bg-[#121a14] border-[#2ecc71]/30 bg-gradient-to-br from-[#121a14] to-[#1b2f1f] shadow-2xl' : 'bg-[#121a14] border-[#e74c3c]/20 bg-gradient-to-br from-[#121a14] to-[#2f1b1b] shadow-2xl')
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest block ${
                          isLight ? (netAmount >= 0 ? 'text-[#0d532b]' : 'text-[#991b1b]') : 'text-[#5a6a5a]'
                        }`}>
                          {language === 'he' ? 'רווח נקי כולל' : 'Net Income'}
                        </span>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isLight 
                            ? (netAmount >= 0 ? 'bg-[#2ece72]/20 text-[#0d532b]' : 'bg-[#e74c3c]/20 text-[#991b1b]')
                            : (netAmount >= 0 ? 'bg-[#2ecc71]/10 text-[#2ecc71]' : 'bg-[#e74c3c]/10 text-[#e74c3c]')
                        }`}>
                          <Wallet size={16} />
                        </div>
                      </div>
                      <div>
                        <span className={`text-2xl font-black block ${
                          isLight 
                            ? (netAmount >= 0 ? 'text-[#0d532b]' : 'text-[#991b1b]')
                            : (netAmount >= 0 ? 'text-[#2ecc71]' : 'text-[#e74c3c]')
                        }`}>
                          {netAmount >= 0 ? '+' : ''}{currencySymbol}{netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className={`text-[9px] font-bold tracking-wider uppercase block mt-1 ${
                          isLight ? (netAmount >= 0 ? 'text-[#0d532b]/80' : 'text-[#991b1b]/80') : 'text-[#869486]'
                        }`}>
                          {language === 'he' ? 'רווחיות הנכס' : 'overall yield balance'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Beautiful Donut/Pie Chart */}
                  <div className={`col-span-1 lg:col-span-5 ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl'} border rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden min-h-[360px] min-w-0 w-full`}>
                    <div>
                      <h4 className={`${isLight ? 'text-[#0f1811]' : 'text-[#869486]'} uppercase tracking-widest text-[10px] font-black`}>
                        {language === 'he' ? `ניתוח תקציבי (${timelineDisplayYear})` : `Budget Allocation (${timelineDisplayYear})`}
                      </h4>
                      <p className={`text-[9px] ${isLight ? 'text-[#4a5a4c]' : 'text-[#5a6a5a]'} mt-1 font-bold`}>
                        {language === 'he' ? 'השוואה בין רווחים להוצאות בנכס' : 'Comparison of property yields against ready expenses'}
                      </p>
                    </div>

                    <div className="relative w-full h-[180px] flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <RePieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={hasData ? 4 : 0}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`prop-pie-cell-${entry.name || 'entry'}-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ 
                              background: isLight ? '#ffffff' : '#0e150f', 
                              border: isLight ? '1px solid #d1dbd2' : '1px solid #1a211b', 
                              borderRadius: '12px',
                              color: isLight ? '#0f1811' : '#ffffff',
                              fontFamily: 'monospace',
                              fontSize: '11px'
                            }} 
                            formatter={(value: any) => [`${currencySymbol}${Number(value).toLocaleString()}`, '']}
                          />
                        </RePieChart>
                      </ResponsiveContainer>

                      {/* Floating percentage text inside donut hole */}
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none">
                        <span className={`text-[9px] font-black uppercase tracking-widest leading-none mb-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {language === 'he' ? 'נתח רווח' : 'MARGIN'}
                        </span>
                        <span className={`text-xl font-mono font-black tracking-tight leading-none ${
                          netAmount > 0 
                            ? (isLight ? 'text-[#0d532b]' : 'text-[#2ecc71]') 
                            : (isLight ? 'text-[#4a5a4c]' : 'text-[#869486]')
                        }`}>
                          {rentSum > 0 ? Math.round((Math.max(0, netAmount) / rentSum) * 100) : 0}%
                        </span>
                      </div>
                    </div>

                    {/* Highly polished custom legend layout with detailed rows */}
                    <div className="space-y-2 mt-2">
                      <div className={`flex items-center justify-between text-xs py-1 border-b ${isLight ? 'border-[#d1dbd2]' : 'border-[#1a211b]/40'}`}>
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-[#2ecc71]" />
                          <span className={`font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{language === 'he' ? 'רווח נקי' : 'Net Income'}</span>
                        </div>
                        <span className={`font-mono font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {currencySymbol}{Math.max(0, netAmount).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs py-1">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-[#e74c3c]" />
                          <span className={`font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{language === 'he' ? 'הוצאות' : 'Expenses'}</span>
                        </div>
                        <span className={`font-mono font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {currencySymbol}{billsSum.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Grouped Accordions Section */}
                <div className="space-y-4 pt-4">

                  {/* Revenue / Tenant Payouts Accordion */}
                  <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14]/60 border-[#2ece72]/30 shadow-md'} border rounded-2xl overflow-hidden`}>
                    <button 
                      onClick={() => setIsRevenueExpanded(!isRevenueExpanded)}
                      className={`w-full px-5 py-4.5 flex items-center justify-between text-left focus:outline-none cursor-pointer border-b ${
                        isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#2ecc71]/10 text-[#2ecc71] flex items-center justify-center">
                          <Coins size={16} />
                        </div>
                        <div>
                          <span className={`text-sm font-black uppercase block tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                            {language === 'he' ? 'קבולי שכר דירה (הכנסות)' : 'Revenue / Payouts'}
                          </span>
                          <span className={`text-[10px] font-bold block ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                            {allPayments.length} {language === 'he' ? 'תקבולים רשומים' : 'received payments'}
                          </span>
                        </div>
                      </div>
                      <ChevronDown size={18} className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} transition-transform duration-300 ${isRevenueExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence initial={false}>
                      {isRevenueExpanded && (
                        <motion.div key="propertyviews-motion-div-l5872"
                          initial={{ height: 0 }}
                          animate={{ height: 'auto' }}
                          exit={{ height: 0 }}
                          className={`overflow-hidden ${isLight ? 'bg-[#f8faf8] divide-y divide-[#d1dbd2]' : 'bg-[#0d130e]/40 divide-y divide-[#1a211b]/50'}`}
                        >
                          {allPayments.length === 0 ? (
                            <div className="p-6 text-center">
                              <p className={`text-xs font-medium leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                {language === 'he' ? 'אין דיירים פעילים בנכס זה כרגע.' : 'No active tenants in this property yet.'}
                              </p>
                              <button 
                                onClick={() => setActiveTab('Tenants')}
                                className="mt-2.5 text-xs font-black text-[#2ecc71] hover:underline"
                              >
                                {language === 'he' ? 'הוסף דייר ראשון' : 'Add your first tenant'}
                              </button>
                            </div>
                          ) : (
                            <div className="p-2 space-y-2 max-h-[420px] overflow-y-auto">
                              {allPayments.map((p, pIdx) => {
                                const rentAmount = Number(p.amount) || 0;
                                const tenant = p.tenant;
                                return (
                                  <div
                                    key={`pay-${p.id}-${pIdx}`}
                                    onClick={() => setActiveTab('Tenants')}
                                    className={`p-4 rounded-xl border border-transparent ${
                                      isLight 
                                        ? 'hover:border-[#2ece72]/30 hover:bg-[#eaf4eb] bg-white shadow-xs' 
                                        : 'hover:border-[#2ecc71]/15 hover:bg-[#1a211b]/40'
                                    } flex items-center justify-between transition-all cursor-pointer`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        isLight ? 'bg-[#2ece72]/15 border border-[#2ece72]/30 text-[#0d532b]' : 'bg-[#2ecc71]/10 border border-[#2ecc71]/20 text-[#2ecc71]'
                                      }`}>
                                        <span className="text-xs font-black">{(tenant.firstName || '').charAt(0)}{(tenant.lastName || '').charAt(0)}</span>
                                      </div>
                                      <div>
                                        <h4 className={`text-sm font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tenant.firstName} {tenant.lastName}</h4>
                                        <span className={`text-[10px] font-mono uppercase tracking-wider font-semibold block mt-0.5 flex flex-wrap gap-x-1.5 items-center ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                          <span className={`${isLight ? 'text-[#0d532b]' : 'text-[#2ecc71]'} font-bold`}>{formatToDDMMYYYY(p.date)}</span>
                                          <span className="opacity-40">•</span>
                                          <span>{tenant.paymentFrequency}</span>
                                          <span className="opacity-40">•</span>
                                          <span>{tenant.paymentMethod}</span>
                                        </span>
                                      </div>
                                    </div>
                                    <div className="text-right flex items-center gap-3.5">
                                      <div className="text-right">
                                        <span className={`text-sm font-black block font-mono ${isLight ? 'text-[#0d532b]' : 'text-[#2ecc71]'}`}>
                                          +{currencySymbol}{(Number(rentAmount) || 0).toFixed(2)}
                                        </span>
                                        <span className={`text-[8px] font-mono uppercase font-bold tracking-widest block mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                          {language === 'he' ? 'זרימת מזומנים' : 'CASH FLOW'}
                                        </span>
                                      </div>
                                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider block ${
                                        isLight ? 'bg-[#2ece72]/20 text-[#0d532b]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                                      }`}>
                                        {language === 'he' ? 'שולם' : 'Paid'}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Bills / Expenses Accordion */}
                  <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14]/60 border-[#2ece72]/30 shadow-md'} border rounded-2xl overflow-hidden`}>
                    <button 
                      onClick={() => setIsExpensesExpanded(!isExpensesExpanded)}
                      className={`w-full px-5 py-4.5 flex items-center justify-between text-left focus:outline-none cursor-pointer border-b ${
                        isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isLight ? 'bg-[#e74c3c]/15 text-[#991b1b]' : 'bg-[#e74c3c]/10 text-[#e74c3c]'}`}>
                          <TrendingDown size={16} />
                        </div>
                        <div>
                          <span className={`text-sm font-black uppercase block tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                            {language === 'he' ? 'חשבונות והוצאות נכס' : 'Bills / Expenses'}
                          </span>
                          <span className={`text-[10px] font-bold block ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                            {allPropBills.length} {language === 'he' ? 'הוצאות רשומות' : 'expense entries'}
                          </span>
                        </div>
                      </div>
                      <ChevronDown size={18} className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} transition-transform duration-300 ${isExpensesExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpensesExpanded && (
                        <motion.div key="propertyviews-motion-div-l5973"
                          initial={{ height: 0 }}
                          animate={{ height: 'auto' }}
                          exit={{ height: 0 }}
                          className={`overflow-hidden ${isLight ? 'bg-[#f8faf8] divide-y divide-[#d1dbd2]' : 'bg-[#0d130e]/40 divide-y divide-[#1a211b]/50'}`}
                        >
                          {allPropBills.length === 0 ? (
                            <div className="p-6 text-center">
                              <p className={`text-xs font-medium leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                {language === 'he' ? 'אין הוצאות רשומות לנכס זה כרגע.' : 'No expenses or bills recorded for this property yet.'}
                              </p>
                              <button 
                                onClick={() => onNavigate('add-expense', 'push')}
                                className="mt-2.5 text-xs font-black text-[#2ecc71] hover:underline"
                              >
                                {language === 'he' ? 'הוסף הוצאה ראשונה' : 'Add your first expense'}
                              </button>
                            </div>
                          ) : (
                            <div className="p-2 space-y-2">
                              {allPropBills.map((bill, bIdx) => {
                                return (
                                  <div
                                    key={`propbill-${bill.id}-${bIdx}`}
                                    onClick={() => onEditBill(bill)}
                                    className={`p-4 rounded-xl border border-transparent ${
                                      isLight 
                                        ? 'hover:border-[#e74c3c]/30 hover:bg-[#fdf2f2] bg-white shadow-xs' 
                                        : 'hover:border-[#ff4757]/15 hover:bg-[#1a211b]/40'
                                    } flex items-center justify-between transition-all cursor-pointer`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        isLight ? 'bg-[#e74c3c]/15 border border-[#e74c3c]/30 text-[#991b1b]' : 'bg-[#e74c3c]/10 border border-[#e74c3c]/20 text-[#e74c3c]'
                                      }`}>
                                        <ReceiptText size={18} />
                                      </div>
                                      <div>
                                        <h4 className={`text-sm font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{bill.name}</h4>
                                        <span className={`text-[10px] font-mono uppercase tracking-wider font-semibold block mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                          {formatToDDMMYYYY(bill.date)} {bill.category ? `• ${bill.category}` : ''}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="text-right flex items-center gap-3.5">
                                      <div className="text-right">
                                        <span className={`text-sm font-black block ${isLight ? 'text-[#991b1b]' : 'text-[#e74c3c]'}`}>
                                          -{currencySymbol}{(Number(bill.amount) || 0).toFixed(2)}
                                        </span>
                                        <span className={`text-[8px] font-mono uppercase font-bold tracking-widest block mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                                          {language === 'he' ? 'ניכוי תשלום' : 'DEBIT OUT'}
                                        </span>
                                      </div>
                                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider block ${
                                        bill.status === 'Paid' 
                                          ? (isLight ? 'bg-[#2ece72]/20 text-[#0d532b]' : 'bg-[#2ecc71]/10 text-[#2ecc71]')
                                          : (isLight ? 'bg-[#f1c40f]/20 text-[#b48300]' : 'bg-[#ff9f43]/10 text-[#ff9f43]')
                                      }`}>
                                        {bill.status === 'Paid' ? (language === 'he' ? 'שולם' : 'Paid') : (language === 'he' ? 'ממתין' : 'Pending')}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                </div>

                {/* 3. High-Value Interactive AdSense Unit */}
                <div className="mt-6">
                  <AdNative onNavigate={onNavigate} variant="property" />
                </div>

                {/* 4. Link to Statistics Screen */}
                <div className="pt-8 text-center flex justify-center">
                  <button 
                    onClick={() => {
                      try {
                        onNavigate('stats', 'slide_up');
                      } catch (e) {
                        console.warn('[Navigation Safe] Error navigating to stats:', e);
                      }
                    }}
                    className="group flex items-center gap-2 bg-[#1a211b] border border-[#3d4a3e]/30 px-6 py-4 rounded-2xl hover:border-[#2ecc71]/40 transition-all text-xs font-black uppercase tracking-widest text-[#2ecc71] cursor-pointer"
                  >
                    <span>{language === 'he' ? 'למידע נוסף, עבור לדוח הפיננסים...' : language === 'ru' ? 'Подробнее в разделе Финансы...' : language === 'fr' ? 'Pour en savoir plus, consultez Finances...' : language === 'zh' ? '了解更多，请查看财务...' : language === 'ar' ? 'لمعرفة المزيد، راجع قسم المالية...' : 'To learn more, check out Financials...'}</span>
                    <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>

              </div>
            );
          })()}
        </div>
      </main>

      {/* Blocked Overlay */}
      {isBlocked && (
        <div className="fixed inset-0 top-20 z-40 flex flex-col items-center justify-center p-6 bg-[#0a110b]/60 backdrop-blur-md pointer-events-none">
          <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-10 flex flex-col items-center text-center shadow-2xl pointer-events-auto max-w-sm">
            <div className="w-24 h-24 bg-[#ffb961]/10 rounded-2xl flex items-center justify-center text-[#ffb961] mb-8 border border-[#ffb961]/20">
               <AlertCircle size={48} />
            </div>
            <h4 className="text-3xl font-black text-white mb-4 leading-tight">Management Locked</h4>
            <p className="text-[#869486] text-base leading-relaxed mb-10 font-medium animate-pulse">
              {language === 'he' ? (
                <>
                  עליך להשלים את{' '}
                  <span 
                    onClick={() => {
                      if (!property.planningCompleted) {
                        onSetViewPhase('planning');
                      } else {
                        onSetViewPhase('work');
                      }
                    }}
                    className="text-[#2ece72] font-black underline hover:text-[#3ce583] transition-colors cursor-pointer"
                  >
                    {missingPhase}
                  </span>{' '}
                  לפני שתוכל לנהל דיירים עבור נכס זה.
                </>
              ) : (
                <>
                  You must complete the{' '}
                  <span 
                    onClick={() => {
                      if (!property.planningCompleted) {
                        onSetViewPhase('planning');
                      } else {
                        onSetViewPhase('work');
                      }
                    }}
                    className="text-[#2ece72] font-black underline hover:text-[#3ce583] transition-colors cursor-pointer"
                  >
                    {missingPhase}
                  </span>{' '}
                  before managing tenants for this property.
                </>
              )}
            </p>
            <button 
              onClick={() => onNavigate('manager', 'push_back')}
              className="w-full bg-[#1a211b] text-white font-bold py-5 rounded-2xl border border-[#3d4a3e] active:scale-95 transition-all text-lg"
            >
              Back to Overview
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modals */}
      <AnimatePresence>
        {billToDelete && (
          <div key="bill-delete-overlay" className="fixed inset-0 z-[100] flex items-center justify-center p-6 px-10">
            <motion.div 
              key="bill-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBillToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              key="bill-delete-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              dir={isRTL ? "rtl" : "ltr"}
              className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                {language === 'he' ? 'למחוק הוצאה?' : 'Delete Expense?'}
              </h3>
              <p className="text-[#869486] text-sm leading-relaxed mb-8">
                {language === 'he' ? (
                  <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold capitalize">{billToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                ) : (
                  <>Are you sure you want to remove <span className="text-white font-bold capitalize">{billToDelete.name}</span>? This action cannot be undone.</>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteBill(billToDelete.id);
                    setBillToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 cursor-pointer"
                >
                  {language === 'he' ? 'מחק הוצאה' : 'Delete Expense'}
                </button>
                <button 
                  onClick={() => setBillToDelete(null)}
                  className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {tenantToDelete && (
          <div key="tenant-delete-overlay" className="fixed inset-0 z-[100] flex items-center justify-center p-6 px-10">
            <motion.div 
              key="tenant-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTenantToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              key="tenant-delete-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <button 
                onClick={() => setTenantToDelete(null)}
                className="absolute top-4 right-4 text-[#869486] hover:text-white transition-colors cursor-pointer p-1 rounded-full hover:bg-[#d86b77]/10"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
              <div className="w-16 h-16 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 tracking-tight">
                {language === 'he' ? 'הסרת דייר/ת?' : 'Remove Tenant?'}
              </h3>
              <p className="text-[#869486] text-xs leading-relaxed mb-6">
                {language === 'he' ? (
                  <>
                    האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{tenantToDelete.firstName} {tenantToDelete.lastName}</span>?
                    <br /><br />
                    שים לב: מחיקת דייר/ת זה תסיר לצמיתות את <strong>כל נתוני החוזה, התשלומים והקבצים שלו</strong>, דבר שישפיע באופן ישיר על <strong>הנתונים הפיננסיים, התפוסה וההכנסות</strong> של הנכס. פעולה זו סופית ולא ניתנת לביטול.
                  </>
                ) : (
                  <>
                    Are you sure you want to remove <span className="text-white font-bold">{tenantToDelete.firstName} {tenantToDelete.lastName}</span>?
                    <br /><br />
                    Please note: Deleting this tenant will permanently remove <strong>all associated lease records, files, and documents</strong>. This will also immediately impact your <strong>property financials, occupancy rate, and historical revenue displays</strong>. This action is final and cannot be undone.
                  </>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteTenant(tenantToDelete.id);
                    setTenantToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-3.5 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 cursor-pointer text-sm"
                >
                  {language === 'he' ? 'מחיקה לצמיתות' : 'Delete Permanently'}
                </button>
                <button 
                  onClick={() => setTenantToDelete(null)}
                  className="w-full bg-[#1a211b] text-[#869486] font-bold py-3.5 rounded-xl hover:text-white transition-all active:scale-95 cursor-pointer text-sm"
                >
                  {language === 'he' ? 'ביטול - שמור דייר' : 'Keep Tenant'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {taskToDelete && (
          <div key="task-delete-overlay" className="fixed inset-0 z-[100] flex items-center justify-center p-6 px-10">
            <motion.div 
              key="task-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTaskToDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              key="task-delete-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              dir={isRTL ? "rtl" : "ltr"}
              className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                {language === 'he' ? 'למחוק משימה?' : 'Delete Task?'}
              </h3>
              <p className="text-[#869486] text-sm leading-relaxed mb-8">
                {language === 'he' ? (
                  <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{taskToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                ) : (
                  <>Are you sure you want to remove <span className="text-white font-bold">{taskToDelete.name}</span>? This action cannot be undone.</>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteTask(taskToDelete.id);
                    setTaskToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 cursor-pointer"
                >
                  {language === 'he' ? 'מחק משימה' : 'Delete Task'}
                </button>
                <button 
                  onClick={() => setTaskToDelete(null)}
                  className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CSV Import Review Dialog */}
      {isCsvReviewOpen && (
        <div className="fixed inset-0 bg-[#0a110b]/85 backdrop-blur-md z-[2000] flex items-center justify-center p-6 text-[#dce5da]">
          <div className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-6 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in duration-200 text-left">
            <h3 className="text-xl font-black text-white tracking-tight mb-2">
              {language === 'he' ? 'ייבוא הוצאות מ-CSV' : 'CSV Import Review'}
            </h3>
            
            {csvError ? (
              <div className="space-y-4">
                <div className="p-4 bg-red-400/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-semibold">
                  {csvError}
                </div>
                <button
                  type="button"
                  onClick={() => setIsCsvReviewOpen(false)}
                  className="w-full bg-[#1a211b] hover:bg-[#252f26] text-[#869486] font-bold py-3.5 rounded-xl transition-all cursor-pointer active:scale-95 text-center"
                >
                  {language === 'he' ? 'סגור' : 'Close'}
                </button>
              </div>
            ) : csvResult && (
              <div className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-[#1a211b] border border-[#3d4a3e]/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-[#869486] uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'סה"כ שורות' : 'Total Rows'}
                    </span>
                    <span className="text-lg font-extrabold text-[#dce5da]">{csvResult.totalCount}</span>
                  </div>
                  <div className="bg-[#2ecc71]/10 border border-[#2ecc71]/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'תקין לייבוא' : 'Parsed Ready'}
                    </span>
                    <span className="text-lg font-black text-emerald-400">{csvResult.successCount}</span>
                  </div>
                  <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl">
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-wider block mb-1">
                      {language === 'he' ? 'שגיאות' : 'Failed'}
                    </span>
                    <span className="text-lg font-black text-rose-400">{csvResult.failedCount}</span>
                  </div>
                </div>

                {/* Warnings / Errors Log */}
                {csvResult.errors.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#869486] block">
                      {language === 'he' ? 'דוח שגיאות ואימות:' : 'Validation Warnings / Errors:'}
                    </span>
                    <div className="bg-[#0a110b] border border-[#1a211b] rounded-xl p-3.5 max-h-48 overflow-y-auto space-y-2">
                      {csvResult.errors.map((err, i) => (
                        <div key={`csv2-err-${err.line}-${i}`} className="text-xs border-b border-[#1a211b]/85 pb-2 last:border-0 last:pb-0">
                          <span className="font-extrabold text-rose-400 block mb-0.5">
                            {language === 'he' ? `שורה ${err.line}:` : `Line ${err.line}:`}
                          </span>
                          <p className="text-[#869486] font-medium leading-relaxed mb-1">{err.error}</p>
                          <span className="font-mono text-[10px] text-[#5c6e5f] block truncate">
                            {language === 'he' ? 'תוכן שורה:' : 'Raw Row:'} {err.rawRow}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {csvResult.newSuppliersToCreate && csvResult.newSuppliersToCreate.length > 0 && (
                  <div className="space-y-2 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl animate-in fade-in duration-300">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 animate-pulse animate-duration-1000">
                      <AlertCircle size={14} className="shrink-0" />
                      {language === 'he' ? 'שים לב: ייווצרו ספקים חדשים' : 'Attention: New Suppliers / Services Added'}
                    </span>
                    <p className="text-[11px] text-[#869486] leading-relaxed">
                      {language === 'he' 
                        ? 'השמות הבאים מהקובץ לא קיימים במערכת, ויוספו אוטומטית כספקים/שירותים חדשים:' 
                        : 'The following names do not exist in your services list, and will be automatically created as new suppliers:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto w-full">
                      {csvResult.newSuppliersToCreate.map((sup, i) => (
                        <span key={`csv2-new-sup-${sup}-${i}`} className="text-[10px] font-mono bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded border border-amber-500/10">
                          {sup}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Success message */}
                {csvResult.successCount > 0 ? (
                  <p className="text-xs text-[#869486] font-medium leading-relaxed">
                    {language === 'he' 
                      ? `לחץ 'אשר וייבא' כדי להוסיף ${csvResult.successCount} פריטי הוצאות חדשים לנכס זה.` 
                      : `Click 'Approve & Import' to commit ${csvResult.successCount} valid expense items to this property.`}
                  </p>
                ) : (
                  <p className="text-xs text-rose-400 font-semibold leading-relaxed">
                    {language === 'he' 
                      ? 'לא נמצאו שורות תקינות לייבוא מתוך קובץ ה-CSV.' 
                      : 'No valid rows found to be imported from the CSV file.'}
                  </p>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCsvReviewOpen(false)}
                    className="flex-1 bg-[#1a211b] hover:bg-[#252f26] text-[#869486] font-bold py-3 px-4 rounded-xl transition-all cursor-pointer active:scale-95 text-center text-sm"
                  >
                    {language === 'he' ? 'ביטול' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={csvResult.successCount === 0}
                    onClick={handleConfirmImport}
                    className="flex-1 bg-[#2ecc71] hover:bg-[#27ae60] disabled:bg-[#3d4a3e]/30 disabled:text-[#869486] disabled:border-0 text-[#090f0a] font-black py-3 px-4 rounded-xl transition-all cursor-pointer active:scale-95 text-center text-sm"
                  >
                    {language === 'he' ? 'אשר וייבא' : 'Approve & Import'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ExpenseStatisticsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        expenses={readyBills}
        language={language}
        currencySymbol={currencySymbol}
        onNavigate={onNavigate}
      />

      {/* Floating Multi-Select Action Bar */}
      <AnimatePresence>
        {selectedBillIds.length > 0 && (
          <motion.div key="propertyviews-motion-div-l6423"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[400] w-full max-w-md px-4 font-sans"
          >
            <div className={`${isLight ? 'bg-white/95 border-[#2ecc71]/40 shadow-xl text-[#0f1811]' : 'bg-[#0b120c]/90 border-[#2ecc71]/40 shadow-2xl shadow-[#2ecc71]/10 text-white'} border rounded-2xl p-4 flex items-center justify-between gap-3 backdrop-blur-md`}>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-emerald-400 font-black tracking-wide">
                  {language === 'he' ? 'בחירה מרובה' : 'MULTI-SELECT'}
                </span>
                <span className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                  {language === 'he' ? `${selectedBillIds.length} הוצאות נבחרו` : `${selectedBillIds.length} items`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const updatedBills = (property.bills || []).map(b => 
                      selectedBillIds.includes(b.id) ? { ...b, status: 'Paid' as any } : b
                    );
                    onUpdateProperty({ ...property, bills: updatedBills });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'סומן כרווח שולם בהצלחה!' : 'Successfully marked as Paid!');
                  }}
                  className="bg-[#2ecc71]/10 border border-[#2ecc71]/20 hover:bg-[#2ecc71]/20 text-[#2ecc71] font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'שולם' : 'Paid'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updatedBills = (property.bills || []).map(b => 
                      selectedBillIds.includes(b.id) ? { ...b, status: 'Pending' as any } : b
                    );
                    onUpdateProperty({ ...property, bills: updatedBills });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'סומן כממתין בהצלחה!' : 'Successfully marked as Pending!');
                  }}
                  className="bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-400 font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ממתין' : 'Pending'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updatedBills = (property.bills || []).filter(b => 
                      !selectedBillIds.includes(b.id)
                    );
                    onUpdateProperty({ ...property, bills: updatedBills });
                    setSelectedBillIds([]);
                    showToast(language === 'he' ? 'ההוצאות שנבחרו נמחקו' : 'Deleted selected');
                  }}
                  className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'מחק' : 'Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBillIds([])}
                  className={`${isLight ? 'text-[#5f6e60] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'} font-bold text-xs px-2 cursor-pointer`}
                >
                  {language === 'he' ? 'ביטול' : 'Cancel'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

            {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div key="propertyviews-motion-div-l6497"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[500] bg-[#1a211b] border border-[#2ecc71]/40 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 whitespace-nowrap font-sans"
          >
            <CheckCircle2 className="text-[#2ecc71]" size={18} />
            <span className="text-white font-bold text-sm">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

<div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="properties" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>

      <TenantsRadarDrawer 
        isOpen={isTenantsRadarOpen} 
        onClose={() => setIsTenantsRadarOpen(false)} 
        properties={properties}
        initialCountry={getPropertyCountry(property)}
        userProfile={userProfile}
        onNavigate={onNavigate}
        onShowUpgrade={onShowUpgrade}
      />
    </div>
  );
}

function ManagementTab({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-bold transition-all whitespace-nowrap active:scale-95 ${
        active 
        ? 'bg-[#2ecc71] text-[#005027] shadow-lg shadow-[#2ecc71]/10' 
        : 'bg-[#121a14] text-[#869486] border border-[#1a211b] hover:border-[#3d4a3e]'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function DetailCategoryBtn({ active, label, icon, color, onClick }: { active?: boolean, label: string, icon: React.ReactNode, color: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      style={active ? { backgroundColor: color } : { backgroundColor: '#121a14' }}
      className={`h-28 rounded-xl flex flex-col items-center justify-center gap-2 active:scale-[0.95] transition-all shadow-lg ${
        active ? 'text-[#005027]' : 'text-[#869486] border border-[#1a211b]'
      }`}
    >
      <div className="mb-2">
        {icon}
      </div>
      <span className="text-xs font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}


export { PropertyPhaseView, PropertyReadyView, ManagementTab, DetailCategoryBtn };
