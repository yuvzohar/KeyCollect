
import { getPropertyCurrency } from './PropertyScreens';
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
import { auth } from '../lib/firebase';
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

function AddMilestoneScreen({ onNavigate, onSave, initialMilestone, globalContacts, setGlobalContacts, userProfile, property, currentPhase, onUpdateProperty }: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  onSave: (m: Milestone) => void, 
  initialMilestone?: Milestone | null,
  globalContacts: MilestoneContact[],
  setGlobalContacts: React.Dispatch<React.SetStateAction<MilestoneContact[]>>,
  userProfile: UserProfile,
  property?: Property | null,
  currentPhase?: 'planning' | 'work' | 'ready' | null,
  onUpdateProperty?: (p: Property) => void
}) {
  const { currencySymbol, language, theme, isRTL, t } = useLanguage();
  const isLight = theme === 'light';
  const activeCurrencySymbol = property ? getPropertyCurrency(property, currencySymbol) : currencySymbol;
  const onOpenCurrencyConverter = (window as any).openCurrencyConverter;
  const [name, setName] = useState(initialMilestone?.name || '');
  const [notes, setNotes] = useState(initialMilestone?.notes || '');
  
  // Date Picker State
  const [selectedDate, setSelectedDate] = useState(() => {
    if (initialMilestone?.date) {
      const d = new Date(initialMilestone.date);
      return isNaN(d.getTime()) ? new Date() : d;
    }
    return new Date();
  });
  const [viewDate, setViewDate] = useState(() => {
    if (initialMilestone?.date) {
      const d = new Date(initialMilestone.date);
      return isNaN(d.getTime()) ? new Date() : d;
    }
    return new Date();
  }); // For month navigation

  // Attachment States
  const [documents, setDocuments] = useState<AppDocument[]>(initialMilestone?.documents || []);
  const [isDocsDrawerOpen, setIsDocsDrawerOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<AppDocument | null>(null);
  const [resolvedDocUrl, setResolvedDocUrl] = useState<string | null>(null);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (previewDoc) {
      resolveFileBlobUrl(previewDoc).then(res => {
        if (active && res.blobUrl) {
          setResolvedDocUrl(res.blobUrl);
        }
      });
    } else {
      setResolvedDocUrl(null);
    }
    return () => { active = false; };
  }, [previewDoc]);

  useEffect(() => {
    if (initialMilestone?.documents && initialMilestone.documents.length > 0) {
      initialMilestone.documents.forEach(async (doc) => {
        if (!doc.url && (doc.id || doc.name)) {
          try {
            const dataUrl = await getFileDataUrl(doc.id || doc.name);
            if (dataUrl) {
              setDocuments(prev => prev.map(d => (d.id === doc.id || d.name === doc.name) && !d.url ? { ...d, url: dataUrl } : d));
            }
          } catch {}
        }
      });
    }
  }, [initialMilestone]);

  const handleDownloadDoc = async (doc: AppDocument) => {
    try {
      const ok = await downloadFile(doc);
      if (ok) {
        setDownloadSuccessMessage(language === 'he' ? `הקובץ "${doc.name}" הורד בהצלחה.` : `"${doc.name}" downloaded successfully.`);
      } else {
        setDownloadSuccessMessage(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
      }
    } catch {
      setDownloadSuccessMessage(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
    }
    setTimeout(() => {
      setDownloadSuccessMessage(null);
    }, 4000);
  };
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [docToDelete, setDocToDelete] = useState<AppDocument | null>(null);
  
  const [images, setImages] = useState<AppImage[]>(initialMilestone?.images || []);
  const [isImagesDrawerOpen, setIsImagesDrawerOpen] = useState(false);
  const [previewImg, setPreviewImg] = useState<AppImage | null>(null);
  const [imgSortOrder, setImgSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [imgToDelete, setImgToDelete] = useState<AppImage | null>(null);

  const [milestoneId] = useState(() => initialMilestone?.id || Math.random().toString(36).substr(2, 9));

  const [tasks, setTasks] = useState<MilestoneTask[]>(initialMilestone?.tasks || []);
  const [taskToDelete, setTaskToDelete] = useState<MilestoneTask | null>(null);
  const [isTasksDrawerOpen, setIsTasksDrawerOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [newTaskReminder, setNewTaskReminder] = useState<Date | null>(null);
  const [isReminderPickerOpen, setIsReminderPickerOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<MilestoneExpense[]>(initialMilestone?.expenses || []);
  const [expenseToDelete, setExpenseToDelete] = useState<MilestoneExpense | null>(null);
  const [isExpensesDrawerOpen, setIsExpensesDrawerOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseDetails, setNewExpenseDetails] = useState('');
  const [newExpenseDate, setNewExpenseDate] = useState(new Date());
  const [isExpenseDatePickerOpen, setIsExpenseDatePickerOpen] = useState(false);
  const [reminders, setReminders] = useState<MilestoneReminder[]>(initialMilestone?.reminders || []);
  const [isRemindersDrawerOpen, setIsRemindersDrawerOpen] = useState(false);
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [newReminderName, setNewReminderName] = useState('');
  const [newReminderDescription, setNewReminderDescription] = useState('');
  const [newMilestoneReminderDate, setNewMilestoneReminderDate] = useState(new Date());
  const [isMilestoneReminderDatePickerOpen, setIsMilestoneReminderDatePickerOpen] = useState(false);
  
  const [counts, setCounts] = useState({ costs: 0 });

  const contacts = globalContacts;
  const setContacts = setGlobalContacts;
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(initialMilestone?.selectedContactIds || []);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [newContact, setNewContact] = useState<Partial<MilestoneContact>>({
    profession: 'other'
  });
  const [isProfessionDropdownOpenModal, setIsProfessionDropdownOpenModal] = useState(false);
  const [isCustomProfessionActiveModal, setIsCustomProfessionActiveModal] = useState(false);
  const [customProfessionValModal, setCustomProfessionValModal] = useState('');
  const [contactImagePreview, setContactImagePreview] = useState<string | null>(null);

  const [contactToDelete, setContactToDelete] = useState<MilestoneContact | null>(null);


  // Notification effect
  useEffect(() => {
    if (typeof window !== 'undefined' && "Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // Monitor tasks for reminders
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      tasks.forEach(task => {
        if (task.reminderDate && !task.notified && !task.completed) {
          if (new Date(task.reminderDate) <= now) {
            // Mark as notified immediately to prevent loops
            setTasks(prev => prev.map(t => t.id === task.id ? { ...t, notified: true } : t));

            const imageUrl = `https://images.unsplash.com/photo-1541888941259-7734f47cc0fe?auto=format&fit=crop&q=80&w=800&q=task+${encodeURIComponent(task.name)}`;

            // Local Notification
            if (typeof window !== 'undefined' && "Notification" in window && Notification.permission === "granted") {
              new Notification(task.name, {
                body: task.notes,
                icon: 'https://em-content.zobj.net/source/apple/391/house-with-garden_1f3e1.png',
                image: imageUrl,
                tag: task.id
              } as any);
            }

            // Email Notification
            const recipientEmail = userProfile?.email || auth.currentUser?.email;
            if (recipientEmail) {
              fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  taskName: task.name,
                  taskNotes: task.notes,
                  email: recipientEmail,
                  imageUrl: imageUrl,
                  propertyId: property?.id,
                  tab: 'Milestones'
                })
              }).catch(err => console.error('Email failed:', err));
            }
          }
        }
      });

      reminders.forEach(reminder => {
        if (!reminder.notified) {
          if (new Date(reminder.date) <= now) {
            // Mark as notified immediately
            setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, notified: true } : r));

            const imageUrl = `https://images.unsplash.com/photo-1541888941259-7734f47cc0fe?auto=format&fit=crop&q=80&w=800&q=milestone+reminder`;

            // Audio Voice & Bip Sound
            if (typeof window !== 'undefined' && (window as any).playReminderVoice) {
              (window as any).playReminderVoice('milestone', { title: reminder.name, message: reminder.description });
            }
            if (typeof window !== 'undefined' && (window as any).playBipSound) {
              (window as any).playBipSound();
            }

            // In-app alert banner
            if (typeof window !== 'undefined' && (window as any).triggerGlobalAlert) {
              (window as any).triggerGlobalAlert({
                id: reminder.id,
                title: `Milestone Reminder: ${reminder.name}`,
                message: reminder.description || `Milestone alert for ${property?.name || 'Property'}`,
                propertyName: property?.name || 'Property',
                propertyId: property?.id || '',
                itemType: 'milestone_reminder',
                phase: currentPhase || 'planning'
              });
            }

            // Local Notification
            if (typeof window !== 'undefined' && "Notification" in window && Notification.permission === "granted") {
              new Notification(`Milestone Reminder: ${reminder.name}`, {
                body: reminder.description || `Milestone alert for ${property?.name || 'Property'}`,
                icon: 'https://em-content.zobj.net/source/apple/391/house-with-garden_1f3e1.png',
                image: imageUrl,
                tag: reminder.id
              } as any);
            }

            // Email Notification
            const recipientEmail = userProfile?.email || auth.currentUser?.email;
            if (recipientEmail) {
              fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  taskName: reminder.name,
                  taskNotes: reminder.description || `Milestone reminder for ${name || 'Milestone'}`,
                  email: recipientEmail,
                  imageUrl: imageUrl,
                  propertyId: property?.id,
                  tab: 'Milestones'
                })
              }).catch(err => console.error('Email failed:', err));
            }
          }
        }
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(timer);
  }, [tasks, reminders]);

  // File Input Refs
  const docInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const contactImageInputRef = useRef<HTMLInputElement>(null);

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSaveMilestone = () => {
    if (!name) return;
    const milestone: Milestone = {
      id: milestoneId,
      name,
      notes,
      date: selectedDate,
      documents,
      images,
      tasks: tasks.map(t => ({ ...t, milestoneId })), // Ensure all tasks have milestoneId set!
      expenses,
      contacts: contacts.filter(c => selectedContactIds.includes(c.id)),
      reminders,
      selectedContactIds
    };
    onSave(milestone);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'docs' | 'images') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const sizeStr = formatByteSize(file.size);

      if (type === 'docs') {
        const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
        const docId = Math.random().toString(36).substr(2, 9);
        const newDoc: AppDocument = {
          id: docId,
          name: file.name,
          type: isPdf ? 'application/pdf' : (file.type || 'application/octet-stream'),
          size: sizeStr,
          date: new Date().toLocaleDateString(),
          url: base64String
        };
        await saveFileToStorage(docId, file.name, newDoc.type, base64String, sizeStr);
        setDocuments(prev => [...prev, newDoc]);
      } else {
        const imgId = Math.random().toString(36).substr(2, 9);
        const newImg: AppImage = {
          id: imgId,
          name: file.name,
          type: file.type || 'image/jpeg',
          size: sizeStr,
          date: new Date().toLocaleDateString(),
          url: base64String
        };
        await saveFileToStorage(imgId, file.name, newImg.type, base64String, sizeStr);
        setImages(prev => [...prev, newImg]);
      }
    };
    
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const deleteDoc = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const shareAsset = async (name: string, url: string, type: string) => {
    if (navigator.share) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const file = new File([blob], name, { type });

        const shareData: ShareData = {
          title: name,
          files: [file],
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
          await navigator.share(shareData);
        } else {
          await navigator.share({
            title: name,
            text: `Sharing KeyCollect asset: ${name}`,
          });
        }
      } catch (error: any) {
        const msg = String(error?.message || error || '').toLowerCase();
        const nameErr = error?.name || '';
        if (nameErr === 'AbortError' || nameErr === 'NotAllowedError' || msg.includes('abort') || msg.includes('cancel')) {
          return;
        }
        console.error('Error sharing:', error);
        // Fallback to text only if file fails
        try {
          await navigator.share({
            title: name,
            text: `KeyCollect asset: ${name}`,
          });
        } catch (e: any) {
          const innerMsg = String(e?.message || e || '').toLowerCase();
          const innerName = e?.name || '';
          if (innerName === 'AbortError' || innerName === 'NotAllowedError' || innerMsg.includes('abort') || innerMsg.includes('cancel')) {
            return;
          }
          // Final fallback to download
          const link = document.createElement('a');
          link.href = url;
          link.download = name;
          link.click();
        }
      }
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
    }
  };

  const sortedDocuments = [...documents].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const sortedImages = [...images].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return imgSortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
    const firstDay = getFirstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth());
    const days = [];

    // Padding for previous month days
    const prevMonthDays = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth() - 1);
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, current: false });
    }

    // Days in current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, current: true });
    }

    return days;
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0a110b] pb-32 no-scrollbar px-2 xs:px-4 lg:px-0">
      <input 
        type="file" 
        ref={docInputRef} 
        className="hidden" 
        accept=".pdf,.txt,.doc,.docx"
        onChange={(e) => handleFileUpload(e, 'docs')}
      />
      <input 
        type="file" 
        ref={imgInputRef} 
        className="hidden" 
        accept=".png,.jpg,.jpeg"
        onChange={(e) => handleFileUpload(e, 'images')}
      />

      {/* Header (Aligned with Task and Expense pages) */}
      <header className="fixed top-0 left-0 right-0 bg-[#0a110b]/80 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b border-[#1a211b]">
        <button 
          onClick={() => {
            if (name) {
              handleSaveMilestone();
            } else {
              onNavigate('detail', 'push_back');
            }
          }}
          className="absolute left-6 text-[#2ecc71] hover:bg-[#1a211b] p-2 rounded-full transition-colors active:scale-95 z-50"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
            <MilestoneIcon size={20} />
          </div>
          <h1 className="text-xl font-bold text-[#2ecc71]">{initialMilestone ? t.property.editMilestone : t.property.addMilestone}</h1>
        </div>
      </header>

      <main className="px-2 xs:px-4 pt-24 space-y-5 max-w-lg mx-auto lg:hidden">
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
        {/* Name Input */}
        <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-xl p-6 space-y-3 shadow-xl">
          <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
            {language === 'he' ? 'שם' : 'Name'}
          </label>
          <input 
            type="text" 
            placeholder={language === 'he' ? 'לדוגמה: בדיקה הנדסית מקיפה' : 'e.g. complete technical eng. check'} 
            className="w-full bg-[#1a211b] border border-[#1a211b] rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Notes Input */}
        <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-xl p-6 space-y-3 shadow-xl">
          <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
            {language === 'he' ? 'הערות' : 'Notes'}
          </label>
          <textarea 
            placeholder={language === 'he' ? 'ציין הערות מפתח לגבי אבן הדרך שלך' : 'Provide key notes regarding your milestone'} 
            className="w-full bg-[#1a211b] border border-[#1a211b] rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors min-h-[120px] resize-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          ></textarea>
        </div>

        {/* Milestone Date / Calendar Widget */}
        <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-xl p-6 space-y-4 shadow-xl">
          <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block">
            {language === 'he' ? 'תאריך אבן הדרך' : "Milestone's date"}
          </label>
          <div className="bg-[#0a110b] rounded-xl border border-[#2ecc71]/20 p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-white tracking-tight">
                {months[viewDate.getMonth()]} {viewDate.getFullYear()}
              </h4>
              <div className="flex items-center gap-3 text-[#869486]">
                <ChevronLeft size={18} className="cursor-pointer hover:text-white transition-colors" onClick={prevMonth} />
                <ChevronRight size={18} className="cursor-pointer hover:text-white transition-colors" onClick={nextMonth} />
              </div>
            </div>
            
            <div className="grid grid-cols-7 text-center mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <span key={`ms-cal1-dow-${d}-${idx}`} className="text-[10px] font-black text-[#3d4a3e] uppercase">{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 text-center gap-y-2">
               {renderCalendar().map((item, i) => {
                 const isSelected = item.current && 
                                   selectedDate.getDate() === item.day && 
                                   selectedDate.getMonth() === viewDate.getMonth() && 
                                   selectedDate.getFullYear() === viewDate.getFullYear();
                 return (
                   <div key={`ms-cal1-day-${viewDate.getFullYear()}-${viewDate.getMonth()}-${item.day || 0}-${i}`} className="flex items-center justify-center">
                     <button 
                       type="button"
                       onClick={() => {
                         if (item.current) {
                           setSelectedDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), item.day));
                         }
                       }}
                       className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                         isSelected ? 'bg-[#2ecc71] text-[#005027] shadow-lg shadow-[#2ecc71]/20 scale-110' : 
                         !item.current ? 'text-transparent cursor-default' : 'text-[#869486] hover:bg-[#2f372f]/50 cursor-pointer'
                       }`}
                     >
                       {item.day}
                     </button>
                   </div>
                 );
               })}
            </div>
          </div>
        </div>

        {/* Quick Attachments */}
        <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1a211b] pb-3">
            <span className="text-[#e67e22] flex items-center justify-center">
              <Upload size={16} className="stroke-[2.5]" />
            </span>
            <span className="text-xs font-black text-orange-500 tracking-widest uppercase">
              {language === 'he' ? 'קבצים מצורפים מהירים' : 'Quick Attachments'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <AttachmentBtn 
              icon={<FileText size={20} />} 
              label={language === 'he' ? 'מסמכים' : 'Docs'} 
              count={documents.length} 
              color="#d86b77" 
              onClick={() => setIsDocsDrawerOpen(true)}
            />
            <AttachmentBtn 
              icon={<ImageIcon size={20} />} 
              label={language === 'he' ? 'תמונות' : 'Images'} 
              count={images.length} 
              color="#ffb961" 
              onClick={() => setIsImagesDrawerOpen(true)}
            />
            <AttachmentBtn 
              icon={<ClipboardList size={20} />} 
              label={language === 'he' ? 'משימות' : 'Tasks'} 
              count={tasks.length} 
              color="#3498db" 
              onClick={() => setIsTasksDrawerOpen(true)}
            />
            <AttachmentBtn 
              icon={<CircleDollarSign size={20} />} 
              label={language === 'he' ? 'עלויות' : 'Costs'} 
              count={expenses.length} 
              color="#2ecc71" 
              onClick={() => setIsExpensesDrawerOpen(true)}
            />
          </div>
        </div>

        {/* Assign Contacts */}
        <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#1a211b] pb-3">
            <div className="flex items-center gap-2">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <Users size={16} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">
                {language === 'he' ? 'שייך אנשי קשר לאבן דרך' : 'Assign Milestone Contacts'}
              </span>
            </div>
            <button 
              type="button"
              onClick={() => {
                setEditingContactId(null);
                setNewContact({ profession: 'other' });
                setContactImagePreview(null);
                setIsCustomProfessionActiveModal(false);
                setCustomProfessionValModal('');
                setIsProfessionDropdownOpenModal(false);
                setIsAddingContact(true);
              }}
              className="text-[#2ecc71] p-1.5 bg-[#1a211b] rounded-lg border border-[#1a211b] active:scale-95 transition-all cursor-pointer"
            >
              <UserPlus size={16} />
            </button>
          </div>
          
          <div className="space-y-3 pt-2 max-h-48 overflow-y-auto pr-1 no-scrollbar">
            {contacts.map((contact, idx) => {
              const colors = ['#ffb961', '#32c8a7', '#2ecc71', '#3498db', '#9b59b6'];
              const isSelected = selectedContactIds.includes(contact.id);
              return (
                <ContactRow 
                  key={`mob-contact-${contact.id}-${idx}`}
                  name={`${contact.firstName || ''} ${contact.lastName || ''}`}
                  role={`${(contact.profession || 'other').charAt(0).toUpperCase() + (contact.profession || 'other').slice(1)} • ${contact.company || ''}`}
                  initial={`${(contact.firstName || '?').charAt(0)}${(contact.lastName || '').charAt(0)}`}
                  color={colors[idx % colors.length]}
                  imageUrl={contact.imageUrl}
                  selected={isSelected}
                  onClick={() => {
                    setSelectedContactIds(prev => 
                      prev.includes(contact.id) 
                        ? prev.filter(id => id !== contact.id)
                        : [...prev, contact.id]
                    );
                  }}
                  onEdit={() => {
                    setEditingContactId(contact.id);
                    setNewContact(contact);
                    setContactImagePreview(contact.imageUrl || null);
                    const isPredefined = PREDEFINED_PROFESSIONS_LIST.includes((contact.profession || 'other').toLowerCase().trim());
                    setIsCustomProfessionActiveModal(!isPredefined && contact.profession !== 'other');
                    setCustomProfessionValModal(isPredefined ? '' : (contact.profession || ''));
                    setIsProfessionDropdownOpenModal(false);
                    setIsAddingContact(true);
                  }}
                  onDelete={() => {
                    setContactToDelete(contact);
                  }}
                />
              );
            })}
            {contacts.length === 0 && (
              <div className="text-center py-6 text-xs text-[#869486] font-medium italic">
                {language === 'he' ? 'אין אנשי קשר זמינים.' : 'No contacts available.'}
              </div>
            )}
          </div>
        </div>

        {/* Set Reminder */}
        <div 
          onClick={() => setIsRemindersDrawerOpen(true)}
          className="bg-[#121a14] border border-[#2ecc71]/30 hover:border-[#2ecc71]/50 rounded-xl p-5 flex items-center justify-between group cursor-pointer hover:bg-[#1a211b]/80 transition-colors shadow-xl"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
              <Bell size={20} />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">
                {language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}
              </span>
              <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">
                {reminders.length} {language === 'he' ? 'התראות פעילות' : 'Active alerts'}
              </p>
            </div>
          </div>
          {isRTL ? (
            <ChevronLeft size={18} className="text-[#3d4a3e] group-hover:text-[#2ecc71] transition-colors" />
          ) : (
            <ChevronRight size={18} className="text-[#3d4a3e] group-hover:text-[#2ecc71] transition-colors" />
          )}
        </div>

        {/* Mobile Action Buttons */}
        <div className="flex gap-4 pt-4 pb-12">
          <button 
            type="button"
            onClick={() => onNavigate('detail', 'push_back')}
            className="px-6 bg-[#1a211b] hover:bg-[#252f26] border border-[#3d4a3e]/30 text-white font-bold py-4 rounded-xl active:scale-95 transition-all text-sm cursor-pointer"
          >
            {language === 'he' ? 'ביטול' : 'Cancel'}
          </button>
          <button 
            type="button"
            onClick={handleSaveMilestone}
            disabled={!name}
            className={`flex-1 ${name ? 'bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] shadow-[#2ecc71]/20' : 'bg-[#1a211b] text-[#3d4a3e] opacity-50 cursor-not-allowed'} font-black py-4 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg text-sm cursor-pointer`}
          >
            <Check size={18} strokeWidth={3} />
            <span>{initialMilestone ? (language === 'he' ? 'עדכן אבן דרך' : 'Update Milestone') : (language === 'he' ? 'שמור אבן דרך' : 'Save Milestone')}</span>
          </button>
        </div>
      </main>

      {/* Smart Docs Drawer */}
      <AnimatePresence>
        {isDocsDrawerOpen && (
          <div key="milestonescreens-div-l745" className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDocsDrawerOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg bg-[#0e150f] rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#1a211b] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
            >
              <div className="flex justify-center p-3 sm:hidden">
                <div className="w-12 h-1.5 bg-[#1a211b] rounded-full" />
              </div>

              <div className="px-6 py-4 flex items-center justify-between border-b border-[#1a211b]">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'מסמכים' : 'Documents'}</h3>
                  <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'נהל מסמכי אבן דרך' : 'MANAGE MILESTONE DOCS'}</p>
                </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        sortOrder === 'oldest' ? 'bg-[#2ecc71]/20 text-[#2ecc71]' : 'bg-[#1a211b] text-[#869486]'
                      } active:scale-90`}
                      title={language === 'he' ? `מיין לפי ${sortOrder === 'newest' ? 'ישן ביותר' : 'חדש ביותר'}` : `Sort by ${sortOrder === 'newest' ? 'Oldest' : 'Newest'}`}
                    >
                      <ArrowUpDown size={18} />
                    </button>
                    <button 
                      onClick={() => setIsDocsDrawerOpen(false)}
                      className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] active:scale-90 transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
                  {/* Upload Section */}
                  <section>
                    <button 
                      onClick={() => docInputRef.current?.click()}
                      className="w-full bg-[#121a14] border-2 border-dashed border-[#2ecc71]/30 rounded-2xl p-8 flex flex-col items-center gap-4 group active:scale-[0.98] transition-all hover:bg-[#1a211b]"
                    >
                      <div className="w-16 h-16 bg-[#2ecc71]/10 rounded-2xl flex items-center justify-center text-[#2ecc71] group-hover:scale-110 transition-transform">
                        <Upload size={32} />
                      </div>
                      <div className="text-center">
                        <h4 className="text-white font-bold text-lg leading-tight">{language === 'he' ? 'העלה מסמך חדש' : 'Upload New Document'}</h4>
                        <p className="text-[#869486] text-xs font-medium mt-1">{language === 'he' ? 'PDF, TXT, DOC עד 10MB' : 'PDF, TXT, DOC up to 10MB'}</p>
                      </div>
                    </button>
                  </section>

                  {/* List Section */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'רשימת מסמכים' : 'Document List'} ({documents.length})</h4>
                      <span className="text-[10px] font-bold text-[#3d4a3e] uppercase">
                        {language === 'he' ? `ממוין לפי: ${sortOrder === 'newest' ? 'החדש ביותר' : 'הישן ביותר'}` : `Sorted by: ${sortOrder === 'newest' ? 'Newest' : 'Oldest'} first`}
                      </span>
                    </div>
                    
                    {documents.length === 0 ? (
                      <div className="text-center py-12 border border-[#1a211b] rounded-2xl bg-[#0a110b]/50">
                        <div className="w-12 h-12 bg-[#1a211b] rounded-full flex items-center justify-center text-[#3d4a3e] mx-auto mb-4">
                          <FileIcon size={24} />
                        </div>
                        <p className="text-[#869486] text-sm font-medium">{language === 'he' ? 'טרם הועלו מסמכים' : 'No documents uploaded yet'}</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {sortedDocuments.map((doc, idx) => (
                          <div 
                            key={`sorteddoc-${doc.id}-${idx}`}
                            className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-4 flex items-center justify-between group hover:border-[#2ecc71]/30 transition-all"
                          >
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <div className="w-12 h-12 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77]">
                                <FileText size={24} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="text-white font-bold text-sm truncate">{doc.name}</h5>
                                <p className="text-[10px] font-bold text-[#869486] uppercase tracking-widest">{doc.size} • {doc.date}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => shareAsset(doc.name, doc.url, doc.type)}
                                className="w-10 h-10 bg-[#1a211b] rounded-xl flex items-center justify-center text-[#869486] hover:text-[#54e98a] transition-colors"
                                title="Share"
                              >
                                <Share2 size={18} />
                              </button>
                              <button 
                                onClick={() => setPreviewDoc(doc)}
                                className="w-10 h-10 bg-[#1a211b] rounded-xl flex items-center justify-center text-[#869486] hover:text-[#2ecc71] transition-colors"
                              >
                                <Eye size={18} />
                              </button>
                              <button 
                                onClick={() => setDocToDelete(doc)}
                                className="w-10 h-10 bg-[#1a211b] rounded-xl flex items-center justify-center text-[#869486] hover:text-[#d86b77] transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                <div className="p-6 border-t border-[#1a211b] bg-[#0a110b]">
                   <button 
                    onClick={() => setIsDocsDrawerOpen(false)}
                    className="w-full bg-[#1a211b] text-white font-bold py-4 rounded-xl active:scale-95 transition-all"
                   >
                     {language === 'he' ? 'סיום' : 'Done'}
                   </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Images Drawer */}
        <AnimatePresence>
          {isImagesDrawerOpen && (
            <div key="milestonescreens-div-l881" className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsImagesDrawerOpen(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg bg-[#0a110b] rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#1a211b] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
              >
                {/* Drawer Handle */}
                <div className="flex justify-center p-3 sm:hidden">
                  <div className="w-12 h-1.5 bg-[#1a211b] rounded-full" />
                </div>

                <div className="px-6 py-4 flex items-center justify-between border-b border-[#1a211b]">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'תמונות' : 'Images'}</h3>
                    <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{language === 'he' ? 'נהל תמונות אבן דרך' : 'MANAGE MILESTONE PHOTOS'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setImgSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        imgSortOrder === 'oldest' ? 'bg-[#ffb961]/20 text-[#ffb961]' : 'bg-[#1a211b] text-[#869486]'
                      } active:scale-90`}
                      title={language === 'he' ? `מיין לפי ${imgSortOrder === 'newest' ? 'ישן ביותר' : 'חדש ביותר'}` : `Sort by ${imgSortOrder === 'newest' ? 'Oldest' : 'Newest'}`}
                    >
                      <ArrowUpDown size={18} />
                    </button>
                    <button 
                      onClick={() => setIsImagesDrawerOpen(false)}
                      className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] active:scale-90 transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
                  {/* Upload Section */}
                  <section>
                    <button 
                      onClick={() => imgInputRef.current?.click()}
                      className="w-full bg-[#121a14] border-2 border-dashed border-[#ffb961]/30 rounded-2xl p-8 flex flex-col items-center gap-4 group active:scale-[0.98] transition-all hover:bg-[#1a211b]"
                    >
                      <div className="w-16 h-16 bg-[#ffb961]/10 rounded-2xl flex items-center justify-center text-[#ffb961] group-hover:scale-110 transition-transform">
                        <ImageIcon size={32} />
                      </div>
                      <div className="text-center">
                        <h4 className="text-white font-bold text-lg leading-tight">{language === 'he' ? 'העלה תמונה חדשה' : 'Upload New Photo'}</h4>
                        <p className="text-[#869486] text-xs font-medium mt-1">{language === 'he' ? 'PNG, JPG עד 10MB' : 'PNG, JPG up to 10MB'}</p>
                      </div>
                    </button>
                  </section>

                  {/* List Section */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black text-[#ffb961] uppercase tracking-widest">{language === 'he' ? 'גלריית תמונות' : 'Photo Gallery'} ({images.length})</h4>
                      <span className="text-[10px] font-bold text-[#3d4a3e] uppercase">
                        {language === 'he' ? `ממוין לפי: ${imgSortOrder === 'newest' ? 'החדש ביותר' : 'הישן ביותר'}` : `Sorted by: ${imgSortOrder === 'newest' ? 'Newest' : 'Oldest'} first`}
                      </span>
                    </div>
                    
                    {images.length === 0 ? (
                      <div className="text-center py-12 border border-[#1a211b] rounded-2xl bg-[#0a110b]/50">
                        <div className="w-12 h-12 bg-[#1a211b] rounded-full flex items-center justify-center text-[#3d4a3e] mx-auto mb-4">
                          <ImageIcon size={24} />
                        </div>
                        <p className="text-[#869486] text-sm font-medium">{language === 'he' ? 'טרם הועלו תמונות' : 'No photos uploaded yet'}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        {sortedImages.map((img, idx) => (
                          <div 
                            key={`sortedimg-${img.id}-${idx}`}
                            className="bg-[#121a14] border border-[#1a211b] rounded-2xl overflow-hidden group hover:border-[#ffb961]/30 transition-all flex flex-col shadow-lg"
                          >
                            <div className="aspect-square relative overflow-hidden bg-black flex items-center justify-center">
                               <img 
                                 src={img.url} 
                                 alt={img.name} 
                                 className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                 referrerPolicy="no-referrer"
                               />
                               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                  <button 
                                    onClick={() => setPreviewImg(img)}
                                    className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all"
                                  >
                                    <Eye size={20} />
                                  </button>
                                  <button 
                                    onClick={() => shareAsset(img.name, img.url, img.type)}
                                    className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all"
                                  >
                                    <Share2 size={20} />
                                  </button>
                               </div>
                            </div>
                            <div className="p-3 flex items-center justify-between">
                              <div className="min-w-0 pr-2">
                                <h5 className="text-white font-bold text-[10px] truncate">{img.name}</h5>
                                <p className="text-[10px] text-[#869486] uppercase font-bold">{img.size}</p>
                              </div>
                              <button 
                                onClick={() => setImgToDelete(img)}
                                className="text-[#869486] hover:text-[#d86b77] transition-colors p-1"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                <div className="p-6 border-t border-[#1a211b] bg-[#0a110b]">
                   <button 
                    onClick={() => setIsImagesDrawerOpen(false)}
                    className="w-full bg-[#1a211b] text-white font-bold py-4 rounded-xl active:scale-95 transition-all"
                   >
                     {language === 'he' ? 'סיום' : 'Done'}
                   </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* High-Fidelity Document & PDF Viewer Modal */}
        <DocumentPreviewModal
          isOpen={!!previewDoc}
          file={previewDoc}
          onClose={() => setPreviewDoc(null)}
          language={language}
        />

        {/* Image Preview */}
        <AnimatePresence>
          {previewImg && (
            <motion.div key="milestonescreens-motion-div-l1104" 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-[200] bg-[#0a110b] flex flex-col"
            >
              <header className="h-20 flex items-center justify-between px-6 border-b border-[#1a211b]">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <button 
                    onClick={() => setPreviewImg(null)}
                    className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#ffb961] active:scale-90 transition-all"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate leading-tight">{previewImg.name}</h3>
                    <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{previewImg.size} • {language === 'he' ? 'תצוגה מקדימה של תמונה' : 'photo gallery preview'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <button 
                     onClick={() => {
                        const link = document.createElement('a');
                        link.href = previewImg.url;
                        link.download = previewImg.name;
                        link.click();
                     }}
                     className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] active:scale-90 transition-all"
                  >
                    <Download size={20} />
                  </button>
                  <button 
                    onClick={() => setPreviewImg(null)}
                    className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#d86b77] active:scale-90 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>
              </header>
              <div className="flex-1 p-4 flex items-center justify-center overflow-hidden">
                 <img 
                   src={previewImg.url} 
                   alt={previewImg.name} 
                   className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                   referrerPolicy="no-referrer"
                 />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tasks Drawer */}
        <AnimatePresence>
          {isTasksDrawerOpen && (
            <div key="milestonescreens-div-l1158" className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsTasksDrawerOpen(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg bg-[#0a110b] rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#1a211b] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
              >
                <div className="flex justify-center p-3 sm:hidden">
                  <div className="w-12 h-1.5 bg-[#1a211b] rounded-full" />
                </div>

                <div className="px-6 py-4 flex items-center justify-between border-b border-[#1a211b]">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'משימות אבן דרך' : 'Milestone Tasks'}</h3>
                    <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{language === 'he' ? 'ארגן את תהליך העבודה שלך' : 'ORGANIZE YOUR WORKFLOW'}</p>
                  </div>
                  <button 
                    onClick={() => setIsTasksDrawerOpen(false)}
                    className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] active:scale-90 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                  <button 
                    onClick={() => setIsAddingTask(true)}
                    className="w-full bg-[#121a14] border-2 border-dashed border-[#3498db]/30 rounded-2xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all hover:bg-[#1a211b]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#3498db]/10 rounded-xl flex items-center justify-center text-[#3498db]">
                        <Plus size={24} />
                      </div>
                      <span className="text-white font-bold text-lg">{language === 'he' ? 'הוסף משימה חדשה' : 'Add New Task'}</span>
                    </div>
                  </button>

                  <div className="space-y-3">
                    {tasks.length === 0 ? (
                      <div className="text-center py-12 border border-[#1a211b] rounded-2xl bg-[#0a110b]/50">
                        <p className="text-[#869486] text-sm font-medium">{language === 'he' ? 'טרם נוספו משימות' : 'No tasks added yet'}</p>
                      </div>
                    ) : (
                      tasks.map((task, idx) => (
                        <div 
                          key={`mtask-${task.id}-${idx}`}
                          className="bg-[#121a14] border border-[#1a211b] rounded-xl p-4 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))}
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                task.completed ? 'bg-[#3498db] border-[#3498db]' : 'border-[#3d4a3e]/30'
                              }`}
                            >
                              {task.completed && <Check size={14} className="text-white" strokeWidth={4} />}
                            </button>
                            <div>
                              <h5 className={`font-bold text-white tracking-tight ${task.completed ? 'line-through opacity-50' : ''}`}>
                                {task.name}
                              </h5>
                              <div className="flex items-center gap-3 mt-1">
                                {task.reminderDate && (
                                  <span className="text-[10px] font-bold text-[#3498db] uppercase tracking-widest flex items-center gap-1">
                                    <Bell size={10} />
                                    {task.reminderDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => setTaskToDelete(task)}
                            className="text-[#3d4a3e] hover:text-[#d86b77] transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-6 border-t border-[#1a211b] bg-[#0a110b]">
                   <button 
                    onClick={() => setIsTasksDrawerOpen(false)}
                    className="w-full bg-[#1a211b] text-white font-bold py-4 rounded-xl active:scale-95 transition-all"
                   >
                     {language === 'he' ? 'סיום' : 'Done'}
                   </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Task Overlay */}
        <AnimatePresence>
          {isAddingTask && (
            <div key="milestonescreens-div-l1265" className="fixed inset-0 z-[150] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddingTask(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative bg-[#121a14] border border-[#1a211b] rounded-2xl p-8 w-full max-w-sm shadow-2xl"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'משימה חדשה' : 'New Task'}</h3>
                  <button onClick={() => setIsAddingTask(false)} className="text-[#869486]"><X size={20} /></button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-[#3498db] uppercase tracking-widest block mb-2">{language === 'he' ? 'שם המשימה' : 'Task Name'}</label>
                    <input 
                      type="text" 
                      placeholder={language === 'he' ? 'לדוגמה: תיאום בדיקה' : 'e.g. Schedule inspection'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm focus:outline-none focus:border-[#3498db]/50"
                      value={newTaskName}
                      onChange={(e) => setNewTaskName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-[#3498db] uppercase tracking-widest block mb-2">{language === 'he' ? 'הערות' : 'Notes'}</label>
                    <textarea 
                      placeholder={language === 'he' ? 'פרטים על המשימה...' : 'Details about this task...'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm h-24 resize-none focus:outline-none focus:border-[#3498db]/50"
                      value={newTaskNotes}
                      onChange={(e) => setNewTaskNotes(e.target.value)}
                    />
                  </div>

                  <div 
                    onClick={() => setIsReminderPickerOpen(true)}
                    className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      newTaskReminder ? 'bg-[#3498db]/10 border-[#3498db]/30 text-[#3498db]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Bell size={18} />
                      <span className="font-bold text-sm">{newTaskReminder ? newTaskReminder.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : (language === 'he' ? 'הוסף תזכורת' : 'Add Reminder')}</span>
                    </div>
                    {newTaskReminder && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); setNewTaskReminder(null); }}
                        className="p-1 hover:bg-black/20 rounded-lg transition-colors"
                      >
                        <X size={14}/>
                      </button>
                    )}
                  </div>

                  <button 
                    onClick={() => {
                      if (!newTaskName) return;
                      const task: MilestoneTask = {
                        id: Math.random().toString(36).substr(2, 9),
                        name: newTaskName,
                        notes: newTaskNotes,
                        reminderDate: newTaskReminder,
                        dueDate: null,
                        completed: false,
                        notified: false,
                        milestoneId // Tag it on creation!
                      };
                      setTasks(prev => [...prev, task]);
                      setNewTaskName('');
                      setNewTaskNotes('');
                      setNewTaskReminder(null);
                      setIsAddingTask(false);
                    }}
                    className="w-full bg-[#3498db] text-white font-bold py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#3498db]/20"
                  >
                    {language === 'he' ? 'שמור משימה' : 'Save Task'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Task Reminder Picker */}
        <UnifiedDatePickerModal
          isOpen={isReminderPickerOpen}
          onClose={() => setIsReminderPickerOpen(false)}
          selectedDate={newTaskReminder}
          onChange={(newDate) => setNewTaskReminder(newDate)}
          language={language}
          showTimePicker={true}
          title={language === 'he' ? 'בחר מועד תזכורת' : 'Set Reminder'}
        />

        {/* Expenses Drawer */}
        <AnimatePresence>
          {isExpensesDrawerOpen && (
            <div key="milestonescreens-div-l1369" className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsExpensesDrawerOpen(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg bg-[#0a110b] rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#1a211b] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
              >
                <div className="flex justify-center p-3 sm:hidden">
                  <div className="w-12 h-1.5 bg-[#1a211b] rounded-full" />
                </div>

                <div className="px-6 py-4 flex items-center justify-between border-b border-[#1a211b]">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'הוצאות אבן דרך' : 'Milestone Expenses'}</h3>
                    <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'עקוב אחר התקציב שלך' : 'TRACK YOUR BUDGET'}</p>
                  </div>
                  <button 
                    onClick={() => setIsExpensesDrawerOpen(false)}
                    className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486] active:scale-90 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                  <button 
                    onClick={() => setIsAddingExpense(true)}
                    className="w-full bg-[#121a14] border-2 border-dashed border-[#2ecc71]/30 rounded-2xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all hover:bg-[#1a211b]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                        <Plus size={24} />
                      </div>
                      <span className="text-white font-bold text-lg">{language === 'he' ? 'הוסף הוצאה חדשה' : 'Add New Expense'}</span>
                    </div>
                  </button>

                  <div className="space-y-3">
                    {expenses.length === 0 ? (
                      <div className="text-center py-12 border border-[#1a211b] rounded-2xl bg-[#0a110b]/50">
                        <p className="text-[#869486] text-sm font-medium">{language === 'he' ? 'טרם נוספו הוצאות' : 'No expenses added yet'}</p>
                      </div>
                    ) : (
                      expenses.map((expense, idx) => (
                        <div 
                          key={`mexp-${expense.id}-${idx}`}
                          className="bg-[#121a14] border border-[#1a211b] rounded-xl p-4 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
                              <CircleDollarSign size={20} />
                            </div>
                            <div>
                              <h5 className="font-bold text-white tracking-tight">
                                {expense.name}
                              </h5>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-xs font-black text-[#2ecc71] tracking-tight">
                                  {activeCurrencySymbol}{expense.amount.toLocaleString()}
                                </span>
                                <span className="text-[10px] font-bold text-[#869486] uppercase tracking-widest">
                                  {expense.date}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => setExpenseToDelete(expense)}
                            className="text-[#3d4a3e] hover:text-[#d86b77] transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-6 border-t border-[#1a211b] bg-[#0a110b]">
                   <button 
                    onClick={() => setIsExpensesDrawerOpen(false)}
                    className="w-full bg-[#1a211b] text-white font-bold py-4 rounded-xl active:scale-95 transition-all"
                   >
                     {language === 'he' ? 'סיום' : 'Done'}
                   </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Expense Overlay */}
        <AnimatePresence>
          {isAddingExpense && (
            <div key="milestonescreens-div-l1471" className="fixed inset-0 z-[150] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddingExpense(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative bg-[#121a14] border border-[#1a211b] rounded-2xl p-8 w-full max-w-sm shadow-2xl"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'הוצאה חדשה' : 'New Expense'}</h3>
                  <button onClick={() => setIsAddingExpense(false)} className="text-[#869486]"><X size={20} /></button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-2">{language === 'he' ? 'שם ההוצאה' : 'Expense Name'}</label>
                    <input 
                      type="text" 
                      placeholder={language === 'he' ? 'לדוגמה: רכישת חומרים' : 'e.g. Materials purchase'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm focus:outline-none focus:border-[#2ecc71]/50"
                      value={newExpenseName}
                      onChange={(e) => setNewExpenseName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block">{language === 'he' ? 'סכום' : 'Amount'} ({activeCurrencySymbol})</label>
                        {onOpenCurrencyConverter && (
                          <button
                            type="button"
                            onClick={onOpenCurrencyConverter}
                            className="text-[9px] font-bold text-[#2ecc71] hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <Coins size={10} />
                            <span>{language === 'he' ? 'המר' : 'Convert'}</span>
                          </button>
                        )}
                      </div>
                      <input 
                        type="number" 
                        placeholder="0.00"
                        className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm focus:outline-none focus:border-[#2ecc71]/50"
                        value={newExpenseAmount}
                        onChange={(e) => setNewExpenseAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-2">{language === 'he' ? 'תאריך' : 'Date'}</label>
                      <div 
                        onClick={() => setIsExpenseDatePickerOpen(true)}
                        className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white text-sm cursor-pointer flex items-center justify-between"
                      >
                        {newExpenseDate.toLocaleDateString()}
                        <Flag size={14} className="text-[#2ecc71]" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-2">{language === 'he' ? 'פרטים' : 'Details'}</label>
                    <textarea 
                      placeholder={language === 'he' ? 'פרטים נוספים...' : 'Additional details...'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm h-24 resize-none focus:outline-none focus:border-[#2ecc71]/50"
                      value={newExpenseDetails}
                      onChange={(e) => setNewExpenseDetails(e.target.value)}
                    />
                  </div>

                  <button 
                    onClick={() => {
                      if (!newExpenseName || !newExpenseAmount) return;
                      const expense: MilestoneExpense = {
                        id: Math.random().toString(36).substr(2, 9),
                        name: newExpenseName,
                        amount: parseFloat(newExpenseAmount),
                        details: newExpenseDetails,
                        date: newExpenseDate.toLocaleDateString(),
                        createdAt: new Date().toISOString()
                      };
                      setExpenses(prev => [...prev, expense]);
                      setNewExpenseName('');
                      setNewExpenseAmount('');
                      setNewExpenseDetails('');
                      setNewExpenseDate(new Date());
                      setIsAddingExpense(false);
                    }}
                    className="w-full bg-[#2ecc71] text-white font-bold py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20"
                  >
                    {language === 'he' ? 'שמור הוצאה' : 'Save Expense'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Expense Date Picker Overlay */}
        <UnifiedDatePickerModal
          isOpen={isExpenseDatePickerOpen}
          onClose={() => setIsExpenseDatePickerOpen(false)}
          selectedDate={newExpenseDate}
          onChange={(newDate) => setNewExpenseDate(newDate)}
          language={language}
          title={language === 'he' ? 'בחר תאריך הוצאה' : 'Select Expense Date'}
        />

        {/* Milestone Reminders Drawer */}
        <AnimatePresence>
          {isRemindersDrawerOpen && (
            <div key="milestonescreens-div-l1587" className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsRemindersDrawerOpen(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="relative w-full max-w-lg bg-[#0e150f] rounded-t-2xl sm:rounded-2xl border-t sm:border border-[#1a211b] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl"
              >
                <div className="flex justify-center p-3 sm:hidden">
                  <div className="w-12 h-1.5 bg-[#1a211b] rounded-full" />
                </div>

                <div className="px-6 py-4 flex items-center justify-between border-b border-[#1a211b]">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'תזכורות לאבן דרך' : 'Milestone Reminders'}</h3>
                    <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">{language === 'he' ? 'לעולם אל תפספס דבר' : 'NEVER MISS A BEAT'}</p>
                  </div>
                  <button onClick={() => setIsRemindersDrawerOpen(false)} className="w-10 h-10 bg-[#1a211b] rounded-full flex items-center justify-center text-[#869486]"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                  <button 
                    onClick={() => setIsAddingReminder(true)}
                    className="w-full bg-[#121a14] border-2 border-dashed border-[#2ecc71]/30 rounded-2xl p-6 flex items-center justify-between group active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                        <Plus size={24} />
                      </div>
                      <span className="text-white font-bold text-lg">{language === 'he' ? 'הוסף תזכורת חדשה' : 'Add New Reminder'}</span>
                    </div>
                  </button>

                  <div className="space-y-3">
                    {reminders.length === 0 ? (
                      <div className="text-center py-12 border border-[#1a211b] rounded-2xl bg-[#0a110b]/50">
                        <p className="text-[#869486] text-sm font-medium">{language === 'he' ? 'טרם נוספו תזכורות' : 'No reminders added yet'}</p>
                      </div>
                    ) : (
                      reminders.map((reminder, idx) => (
                        <div key={`mrem-${reminder.id}-${idx}`} className="bg-[#121a14] border border-[#1a211b] rounded-xl p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
                              <Bell size={20} />
                            </div>
                            <div>
                              <h5 className="font-bold text-white truncate max-w-[200px]">{reminder.name}</h5>
                              <p className="text-[10px] font-bold text-[#869486] uppercase tracking-widest">
                                {reminder.date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setReminders(prev => prev.filter(r => r.id !== reminder.id))}
                            className="text-[#3d4a3e] hover:text-[#d86b77] transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-6 border-t border-[#1a211b] bg-[#0e150f]">
                  <button onClick={() => setIsRemindersDrawerOpen(false)} className="w-full bg-[#1a211b] text-white font-bold py-4 rounded-xl active:scale-95 transition-all">{language === 'he' ? 'סיום' : 'Done'}</button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Reminder Overlay */}
        <AnimatePresence>
          {isAddingReminder && (
            <div key="milestonescreens-div-l1668" className="fixed inset-0 z-[150] flex items-center justify-center p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddingReminder(false)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-[#121a14] border border-[#1a211b] rounded-2xl p-8 w-full max-w-sm shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-white tracking-tight">{language === 'he' ? 'תזכורת חדשה' : 'New Reminder'}</h3>
                  <button onClick={() => setIsAddingReminder(false)} className="text-[#869486]"><X size={20}/></button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-2">{language === 'he' ? 'שם התזכורת' : 'Reminder Name'}</label>
                    <input 
                      type="text" 
                      placeholder={language === 'he' ? 'לדוגמה: להתקשר לקבלן' : 'e.g. Call Contractor'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm focus:outline-none"
                      value={newReminderName}
                      onChange={e => setNewReminderName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-2">{language === 'he' ? 'תיאור' : 'Description'}</label>
                    <textarea 
                      placeholder={language === 'he' ? 'פרטים על התזכורת...' : 'Details about the reminder...'}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white placeholder:text-[#3d4a3e] text-sm h-24 resize-none focus:outline-none"
                      value={newReminderDescription}
                      onChange={e => setNewReminderDescription(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block">{language === 'he' ? 'מועד התראה' : 'Alert Time'}</label>
                    <div 
                      onClick={() => setIsMilestoneReminderDatePickerOpen(true)}
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 rounded-xl py-4 px-4 text-white flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-sm font-bold">{newMilestoneReminderDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      <Calendar size={18} className="text-[#2ecc71]" />
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (!newReminderName) return;
                      const reminder: MilestoneReminder = {
                        id: Math.random().toString(36).substr(2, 9),
                        name: newReminderName,
                        description: newReminderDescription,
                        date: newMilestoneReminderDate,
                        notified: false
                      };
                      setReminders(prev => [...prev, reminder]);
                      setNewReminderName('');
                      setNewReminderDescription('');
                      setNewMilestoneReminderDate(new Date());
                      setIsAddingReminder(false);
                    }}
                    className="w-full bg-[#2ecc71] text-white font-bold py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20"
                  >
                    {language === 'he' ? 'שמור תזכורת' : 'Save Reminder'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Milestone Reminder Date Picker */}
        <UnifiedDatePickerModal
          isOpen={isMilestoneReminderDatePickerOpen}
          onClose={() => setIsMilestoneReminderDatePickerOpen(false)}
          selectedDate={newMilestoneReminderDate}
          onChange={(newDate) => setNewMilestoneReminderDate(newDate)}
          language={language}
          showTimePicker={true}
          title={language === 'he' ? 'בחר מועד התראה' : 'Select Alert Time'}
        />

        {/* Confirmation Dialogs */}
        <AnimatePresence>
          {docToDelete && (
            <div key="milestonescreens-div-l1749" className="fixed inset-0 z-[300] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDocToDelete(null)}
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
                    {language === 'he' ? 'למחוק מסמך?' : 'Delete Document?'}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {language === 'he' 
                      ? <>האם אתה בטוח שברצונך למחוק את <span className="text-gray-900 font-bold">{docToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                      : <>Are you sure you want to delete <span className="text-gray-900 font-bold">{docToDelete.name}</span>? This action cannot be undone.</>}
                  </p>
                </div>
                <div className="flex flex-col gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      deleteDoc(docToDelete.id);
                      setDocToDelete(null);
                    }}
                    className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 text-sm cursor-pointer"
                  >
                    {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDocToDelete(null)}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-4 rounded-2xl transition-all active:scale-95 text-sm cursor-pointer"
                  >
                    {language === 'he' ? 'השאר מסמך' : 'Keep Document'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {imgToDelete && (
            <div key="milestonescreens-div-l1796" className="fixed inset-0 z-[300] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setImgToDelete(null)}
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
                    {language === 'he' ? 'למחוק תמונה?' : 'Delete Photo?'}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {language === 'he' 
                      ? <>האם אתה בטוח שברצונך למחוק את <span className="text-gray-900 font-bold">{imgToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                      : <>Are you sure you want to delete <span className="text-gray-900 font-bold">{imgToDelete.name}</span>? This action cannot be undone.</>}
                  </p>
                </div>
                <div className="flex flex-col gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setImages(prev => prev.filter(i => i.id !== imgToDelete.id));
                      setImgToDelete(null);
                    }}
                    className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 text-sm cursor-pointer"
                  >
                    {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setImgToDelete(null)}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-4 rounded-2xl transition-all active:scale-95 text-sm cursor-pointer"
                  >
                    {language === 'he' ? 'השאר תמונה' : 'Keep Photo'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {expenseToDelete && (
            <div key="milestonescreens-div-l1843" className="fixed inset-0 z-[300] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExpenseToDelete(null)}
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
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                  {language === 'he' ? 'למחוק הוצאה?' : 'Delete Expense?'}
                </h3>
                <p className="text-[#869486] text-sm leading-relaxed mb-8">
                  {language === 'he' 
                    ? <>האם אתה בטוח שברצונך למחוק את ההוצאה <span className="text-white font-bold">{expenseToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                    : <>Are you sure you want to delete the expense <span className="text-white font-bold">{expenseToDelete.name}</span>? This action cannot be undone.</>}
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      const updatedExpenses = expenses.filter(e => e.id !== expenseToDelete.id);
                      setExpenses(updatedExpenses);
                      setExpenseToDelete(null);

                      if (property && initialMilestone) {
                        const updatedMilestone: Milestone = {
                          id: milestoneId,
                          name: name || initialMilestone.name || 'Untitled Milestone',
                          notes,
                          date: selectedDate,
                          documents,
                          images,
                          tasks: tasks.map(t => ({ ...t, milestoneId })),
                          expenses: updatedExpenses,
                          contacts: contacts.filter(c => selectedContactIds.includes(c.id)),
                          reminders,
                          selectedContactIds
                        };
                        const updatedMilestones = (property.milestones || []).map(m => m.id === milestoneId ? updatedMilestone : m);
                        if (onUpdateProperty) {
                          onUpdateProperty({ ...property, milestones: updatedMilestones });
                        }
                      }
                    }}
                    className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20"
                  >
                    {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                  </button>
                  <button 
                    onClick={() => setExpenseToDelete(null)}
                    className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95"
                  >
                    {language === 'he' ? 'השאר הוצאה' : 'Keep Expense'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {taskToDelete && (
            <div key="milestonescreens-div-l1911" className="fixed inset-0 z-[300] flex items-center justify-center p-6">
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
                className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
              >
                <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                  <AlertCircle size={40} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                  {language === 'he' ? 'למחוק משימה?' : 'Delete Task?'}
                </h3>
                <p className="text-[#869486] text-sm leading-relaxed mb-8">
                  {language === 'he' 
                    ? <>האם אתה בטוח שברצונך למחוק את <span className="text-white font-bold">{taskToDelete.name}</span>? פעולה זו אינה ניתנת לביטול.</>
                    : <>Are you sure you want to delete <span className="text-white font-bold">{taskToDelete.name}</span>? This action cannot be undone.</>}
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      setTasks(prev => prev.filter(t => t.id !== taskToDelete.id));
                      setTaskToDelete(null);
                    }}
                    className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20"
                  >
                    {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                  </button>
                  <button 
                    onClick={() => setTaskToDelete(null)}
                    className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95"
                  >
                    {language === 'he' ? 'השאר משימה' : 'Keep Task'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {isAddingContact && (
            <div key="milestonescreens-div-l1958" className="fixed inset-0 z-[400] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddingContact(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-md"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className={`relative w-full max-w-lg ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e150f] border-[#1a211b]'} rounded-t-[40px] sm:rounded-[40px] border overflow-hidden flex flex-col max-h-[90vh] shadow-2xl`}
              >
                <div className="p-8 overflow-y-auto no-scrollbar space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-2xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                        {editingContactId 
                          ? (language === 'he' ? 'ערוך איש קשר' : 'Edit Contact') 
                          : (language === 'he' ? 'איש קשר חדש' : 'New Contact')}
                      </h3>
                      <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest mt-1">
                        {editingContactId 
                          ? (language === 'he' ? 'שנה פרטים' : 'MODIFY DETAILS') 
                          : (language === 'he' ? 'הרחב את הרשת שלך' : 'EXPAND YOUR NETWORK')}
                      </p>
                    </div>
                    <button 
                      onClick={() => setIsAddingContact(false)}
                      className={`w-12 h-12 ${isLight ? 'bg-[#f0f4f0] text-[#5f6e60]' : 'bg-[#1a211b] text-[#869486]'} rounded-full flex items-center justify-center`}
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Image Upload */}
                  <div className="flex flex-col items-center gap-4">
                    <div 
                      onClick={() => contactImageInputRef.current?.click()}
                      className={`w-32 h-32 rounded-2xl ${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/30'} border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:border-[#2ecc71]/50 transition-all overflow-hidden relative group`}
                    >
                      {contactImagePreview ? (
                        <>
                          <img src={contactImagePreview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera size={24} className="text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera size={32} className={`${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'} mb-2`} />
                          <span className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-widest`}>
                            {language === 'he' ? 'העלה תמונה' : 'Upload Photo'}
                          </span>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={contactImageInputRef}
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = async () => {
                            const rawUrl = reader.result as string;
                            const compressedUrl = await compressImage(rawUrl);
                            setContactImagePreview(compressedUrl);
                            setNewContact(prev => ({ ...prev, imageUrl: compressedUrl }));
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                        {language === 'he' ? 'שם פרטי' : 'First Name'}
                      </label>
                      <input 
                        className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50`}
                        placeholder={language === 'he' ? 'לדוגמה: ישראל' : 'e.g. John'}
                        value={newContact.firstName || ''}
                        onChange={e => setNewContact(prev => ({ ...prev, firstName: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                        {language === 'he' ? 'שם משפחה' : 'Last Name'}
                       </label>
                      <input 
                        className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50`}
                        placeholder={language === 'he' ? 'לדוגמה: ישראלי' : 'e.g. Doe'}
                        value={newContact.lastName || ''}
                        onChange={e => setNewContact(prev => ({ ...prev, lastName: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                      {language === 'he' ? 'מקצוע' : 'Profession'}
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsProfessionDropdownOpenModal(!isProfessionDropdownOpenModal)}
                        className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white'} border rounded-2xl py-4 px-5 flex items-center justify-between focus:outline-none focus:border-[#2ecc71]/50 cursor-pointer`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-[#2ecc71]">
                            {getProfessionIcon(newContact.profession || 'other')}
                          </span>
                          <span className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} uppercase tracking-wider`}>
                            {getPredefinedProfessionLabel(newContact.profession || 'other', language)}
                          </span>
                        </div>
                        <ChevronDown size={18} className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} transition-transform duration-200 ${isProfessionDropdownOpenModal ? 'rotate-180' : ''}`} />
                      </button>

                      {isProfessionDropdownOpenModal && (
                        <div className={`absolute left-0 right-0 mt-2 ${isLight ? 'bg-white border-[#d1dbd2] shadow-2xl' : 'bg-[#121913] border-[#3d4a3e]/40 shadow-xl'} border rounded-2xl z-50 max-h-64 overflow-y-auto no-scrollbar py-2`}>
                          {PREDEFINED_PROFESSIONS_LIST.map((p, pIdx) => {
                            const isSelected = p === 'other' ? (isCustomProfessionActiveModal || (newContact.profession === 'other')) : (newContact.profession === p && !isCustomProfessionActiveModal);
                            return (
                              <button
                                key={`prof-${p}-${pIdx}`}
                                type="button"
                                onClick={() => {
                                  if (p === 'other') {
                                    setIsCustomProfessionActiveModal(true);
                                    setNewContact(prev => ({ ...prev, profession: 'other' }));
                                    setCustomProfessionValModal('');
                                  } else {
                                    setIsCustomProfessionActiveModal(false);
                                    setNewContact(prev => ({ ...prev, profession: p }));
                                  }
                                  setIsProfessionDropdownOpenModal(false);
                                }}
                                className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0]' : 'hover:bg-[#1c291d]'} transition-colors text-left ${
                                  isSelected ? (isLight ? 'bg-[#e8f8ec] text-[#005027]' : 'bg-[#1a2e1d] text-[#2ecc71]') : (isLight ? 'text-[#4a5a4c]' : 'text-[#869486]')
                                }`}
                              >
                                <div className="w-6 flex justify-center text-[#2ecc71]">
                                  {getProfessionIcon(p)}
                                </div>
                                <span className="text-sm font-bold capitalize">
                                  {getPredefinedProfessionLabel(p, language)}
                                </span>
                                {isSelected && (
                                  <Check size={16} className={`${isRTL ? 'mr-auto' : 'ml-auto'} text-[#2ecc71]`} />
                                )}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => {
                              setIsCustomProfessionActiveModal(true);
                              setNewContact(prev => ({ ...prev, profession: 'other' }));
                              setCustomProfessionValModal('');
                              setIsProfessionDropdownOpenModal(false);
                            }}
                            className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0] border-[#e2ece3] text-amber-600' : 'hover:bg-[#1c291d] border-[#1a211b] text-amber-500'} transition-colors border-t font-bold`}
                          >
                            <div className={`w-6 flex justify-center ${isLight ? 'text-amber-600' : 'text-amber-500'}`}>
                              <Plus size={18} />
                            </div>
                            <span className="text-sm">
                              {language === 'he' ? 'הוסף מקצוע מותאם אישית...' : 'Add Custom Profession...'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    {isCustomProfessionActiveModal && (
                      <div className="mt-3.5">
                        <input
                          type="text"
                          value={customProfessionValModal}
                          onChange={(e) => {
                            setCustomProfessionValModal(e.target.value);
                            setNewContact(prev => ({ ...prev, profession: e.target.value }));
                          }}
                          placeholder={language === 'he' ? 'הקלד מקצוע / תפקיד מותאם אישית' : 'Enter custom profession / role...'}
                          className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ecc71]/40 text-white placeholder:text-[#3d4a3e]'} border rounded-xl py-3 px-4 text-sm font-bold focus:outline-none focus:border-[#2ecc71]`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                      {language === 'he' ? 'חברה' : 'Company'}
                    </label>
                    <input 
                      className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50`}
                      placeholder={language === 'he' ? 'שם החברה...' : 'Company name...'}
                      value={newContact.company || ''}
                      onChange={e => setNewContact(prev => ({ ...prev, company: e.target.value }))}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                        {language === 'he' ? 'טלפון' : 'Phone'}
                      </label>
                      <input 
                        className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50`}
                        placeholder="000-000-0000"
                        value={newContact.phone || ''}
                        onChange={e => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                        {language === 'he' ? 'אימייל' : 'Email'}
                       </label>
                      <input 
                        className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50`}
                        placeholder="email@example.com"
                        value={newContact.email || ''}
                        onChange={e => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest pl-1">
                      {language === 'he' ? 'הערות' : 'Notes'}
                    </label>
                    <textarea 
                      className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50 h-32 resize-none`}
                      placeholder={language === 'he' ? 'פרטים נוספים אודות איש קשר זה...' : 'Additional details about this contact...'}
                      value={newContact.notes || ''}
                      onChange={e => setNewContact(prev => ({ ...prev, notes: e.target.value }))}
                    />
                  </div>

                  <button 
                    onClick={() => {
                      if (!newContact.firstName || !newContact.lastName) return;
                      const resolvedProfession = isCustomProfessionActiveModal ? (customProfessionValModal.trim() || 'other') : (newContact.profession || 'other');
                      if (editingContactId) {
                        setGlobalContacts(prev => prev.map(c => c.id === editingContactId ? {
                          ...c,
                          firstName: newContact.firstName!,
                          lastName: newContact.lastName!,
                          profession: resolvedProfession,
                          company: newContact.company || '',
                          phone: newContact.phone || '',
                          email: newContact.email || '',
                          notes: newContact.notes || '',
                          imageUrl: newContact.imageUrl
                        } : c));
                      } else {
                        const contact: MilestoneContact = {
                          id: Math.random().toString(36).substr(2, 9),
                          firstName: newContact.firstName,
                          lastName: newContact.lastName,
                          profession: resolvedProfession,
                          company: newContact.company || '',
                          phone: newContact.phone || '',
                          email: newContact.email || '',
                          notes: newContact.notes || '',
                          imageUrl: newContact.imageUrl,
                          notified: false
                        };
                        setGlobalContacts(prev => [...prev, contact]);
                        setSelectedContactIds(prev => [...prev, contact.id]);
                      }
                      setEditingContactId(null);
                      setNewContact({ profession: 'other' });
                      setContactImagePreview(null);
                      setIsCustomProfessionActiveModal(false);
                      setCustomProfessionValModal('');
                      setIsProfessionDropdownOpenModal(false);
                      setIsAddingContact(false);
                    }}
                    className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-black text-xl py-6 rounded-3xl active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 mt-4"
                  >
                    {editingContactId ? (language === 'he' ? 'עדכן איש קשר' : 'Update Contact') : (language === 'he' ? 'שמור איש קשר' : 'Save Contact')}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Contact Deletion Confirmation */}
        <AnimatePresence>
          {contactToDelete && (
            <div key="milestonescreens-div-l2257" className="fixed inset-0 z-[450] flex items-center justify-center p-6">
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
                  className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
                >
                  <div className="w-20 h-20 bg-[#d86b77]/10 rounded-xl flex items-center justify-center text-[#d86b77] mx-auto mb-6">
                    <AlertCircle size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                    {language === 'he' ? 'למחוק איש קשר?' : 'Delete Contact?'}
                  </h3>
                <p className="text-[#869486] text-sm leading-relaxed mb-8">
                  {language === 'he' 
                    ? <>האם אתה בטוח שברצונך להסיר את <span className="text-white font-bold">{contactToDelete?.firstName || ''} {contactToDelete?.lastName || ''}</span>? פעולה זו גם תסיר את שיוכו מאבן דרך זו.</>
                    : <>Are you sure you want to remove <span className="text-white font-bold">{contactToDelete?.firstName || ''} {contactToDelete?.lastName || ''}</span>? This will also unassign them from this milestone.</>}
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      if (contactToDelete) {
                        setGlobalContacts(prev => prev.filter(c => c.id !== contactToDelete.id));
                        setSelectedContactIds(prev => prev.filter(id => id !== contactToDelete.id));
                      }
                      setContactToDelete(null);
                    }}
                    className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20"
                  >
                    {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                  </button>
                  <button 
                    onClick={() => setContactToDelete(null)}
                    className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95"
                  >
                    {language === 'he' ? 'השאר איש קשר' : 'Keep Contact'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      {/* Desktop Layout (hidden lg:grid) - aligns with AddExpenseScreen's max-w-6xl structure */}
      <main className="hidden lg:grid grid-cols-12 gap-8 px-10 py-8 pt-24 max-w-6xl mx-auto items-stretch text-left">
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
                  {initialMilestone ? t.property.editMilestone : t.property.addMilestone}
                </h2>
                {property && (
                  <span className="px-2.5 py-1 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-full text-[10px] font-black tracking-wider text-[#2ecc71] uppercase font-sans">
                    {property.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#869486] font-semibold mt-1.5 flex items-center gap-1.5">
                <span>
                  {initialMilestone 
                    ? (language === 'he' ? 'עדכון פרטי אבן דרך' : 'UPDATE MILESTONE DETAILS') 
                    : (language === 'he' ? 'יצירת אבן דרך לפרויקט' : 'CREATE A PROJECT MILESTONE')}
                </span>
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

        {/* Left Column: Input fields & Calendar (col-span-7) */}
        <div className="col-span-7 space-y-6 flex flex-col">
          {/* Card 1: Milestone Information */}
          <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <MilestoneIcon size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">
                {language === 'he' ? 'יעד ופרטי אבן הדרך' : 'Milestone Goal & Details'}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block font-sans">
                  {language === 'he' ? 'שם' : 'Name'}
                </label>
                <input 
                  type="text" 
                  placeholder={language === 'he' ? 'לדוגמה: בדיקה הנדסית מקיפה' : 'e.g. complete technical eng. check'} 
                  className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl py-3.5 px-4 text-white placeholder:text-[#3d4a3e] text-sm font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block font-sans">
                  {language === 'he' ? 'הערות' : 'Notes'}
                </label>
                <textarea 
                  placeholder={language === 'he' ? 'הזן הערות חשובות לגבי אבן הדרך שלך...' : 'Provide key notes regarding your milestone...'} 
                  className="w-full bg-[#0a110b] border border-[#1a211b] rounded-xl py-3.5 px-4 text-white placeholder:text-[#3d4a3e] text-sm font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors min-h-[100px] resize-none"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Date selection */}
          <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#2ecc71] flex items-center justify-center">
                <Calendar size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase font-mono">
                {language === 'he' ? 'תאריך אבן הדרך' : "Milestone's Date"}
              </span>
            </div>

            <div className="bg-[#0a110b] rounded-2xl border border-[#2ecc71]/20 p-5">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-bold text-white tracking-tight font-sans">
                  {months[viewDate.getMonth()]} {viewDate.getFullYear()}
                </h4>
                <div className="flex items-center gap-4 text-[#869486]">
                  <ChevronLeft size={18} className="cursor-pointer hover:text-white transition-colors" onClick={prevMonth} />
                  <ChevronRight size={18} className="cursor-pointer hover:text-white transition-colors" onClick={nextMonth} />
                </div>
              </div>
              
              <div className="grid grid-cols-7 text-center mb-4">
                {(language === 'he' ? ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((d, idx) => (
                  <span key={`ms-cal2-dow-${d}-${idx}`} className="text-[10px] font-black text-[#3d4a3e] uppercase">{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 text-center gap-y-3">
                 {renderCalendar().map((item, i) => {
                   const isSelected = item.current && 
                                    selectedDate.getDate() === item.day && 
                                    selectedDate.getMonth() === viewDate.getMonth() && 
                                    selectedDate.getFullYear() === viewDate.getFullYear();
                   return (
                     <div key={`ms-cal2-day-${viewDate.getFullYear()}-${viewDate.getMonth()}-${item.day || 0}-${i}`} className="flex items-center justify-center">
                       <button 
                         type="button"
                         onClick={() => {
                           if (item.current) {
                             setSelectedDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), item.day));
                           }
                         }}
                         className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                           isSelected ? 'bg-[#2ecc71] text-[#005027] shadow-lg shadow-[#2ecc71]/20 scale-110' : 
                           !item.current ? 'text-transparent cursor-default' : 'text-[#869486] hover:bg-[#2f372f]/50 cursor-pointer animate-none'
                         }`}
                       >
                         {item.day}
                       </button>
                     </div>
                   );
                 })}
              </div>
            </div>
          </div>

          {/* Card 3: Set Reminder (Desktop) */}
          <div 
            onClick={() => setIsRemindersDrawerOpen(true)}
            className="bg-[#121a14] border border-[#2ecc71]/30 hover:border-[#2ecc71]/50 rounded-2xl p-6 flex items-center justify-between group cursor-pointer hover:bg-[#1a211b]/80 transition-colors shadow-2xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#2ecc71]/10 rounded-2xl flex items-center justify-center text-[#2ecc71]">
                <Bell size={24} />
              </div>
              <div>
                <span className="text-lg font-bold text-white tracking-tight">
                  {language === 'he' ? 'הגדר תזכורת' : 'Set Reminder'}
                </span>
                <p className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest">
                  {reminders.length} {language === 'he' ? 'התראות פעילות' : 'Active alerts'}
                </p>
              </div>
            </div>
            {isRTL ? (
              <ChevronLeft size={20} className="text-[#3d4a3e] group-hover:text-[#2ecc71] transition-colors" />
            ) : (
              <ChevronRight size={20} className="text-[#3d4a3e] group-hover:text-[#2ecc71] transition-colors" />
            )}
          </div>
        </div>

        {/* Right Column: Quick Attachments & Save button (col-span-5) */}
        <div className="col-span-5 space-y-6 flex flex-col justify-between">
          {/* Quick Attachments Card */}
          <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-2xl p-6 shadow-2xl space-y-6 flex-1 text-left">
            <div className="flex items-center gap-2 border-b border-[#1a211b] pb-4">
              <span className="text-[#e67e22] flex items-center justify-center">
                <Upload size={18} className="stroke-[2.5]" />
              </span>
              <span className="text-xs font-black text-orange-500 tracking-widest uppercase">
                {language === 'he' ? 'קבצים מצורפים מהירים' : 'Quick Attachments'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <AttachmentBtn 
                icon={<FileText size={20} />} 
                label={language === 'he' ? 'מסמכים' : 'Docs'} 
                count={documents.length} 
                color="#d86b77" 
                onClick={() => setIsDocsDrawerOpen(true)}
              />
              <AttachmentBtn 
                icon={<ImageIcon size={20} />} 
                label={language === 'he' ? 'תמונות' : 'Images'} 
                count={images.length} 
                color="#ffb961" 
                onClick={() => setIsImagesDrawerOpen(true)}
              />
              <AttachmentBtn 
                icon={<ClipboardList size={20} />} 
                label={language === 'he' ? 'משימות' : 'Tasks'} 
                count={tasks.length} 
                color="#3498db" 
                onClick={() => setIsTasksDrawerOpen(true)}
              />
              <AttachmentBtn 
                icon={<CircleDollarSign size={20} />} 
                label={language === 'he' ? 'הוצאות' : 'Costs'} 
                count={expenses.length} 
                color="#2ecc71" 
                onClick={() => setIsExpensesDrawerOpen(true)}
              />
            </div>

            <div className="bg-[#0a110b] border border-[#1a211b] rounded-xl p-4 space-y-2 mt-4 text-left">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest block font-mono">
                {language === 'he' ? 'קישורים פעילים' : 'Active Links'}
              </span>
              <p className="text-xs text-[#869486] leading-relaxed">
                {language === 'he' 
                  ? 'צרף משאבים דיגיטליים רלוונטיים, תיעוד תכנוני, תוכניות בנייה או קישורים ייעודיים לקבלנים.' 
                  : 'Provide associated digital resources, design documentation, site blueprints or custom contractor links.'}
              </p>
            </div>
          </div>

          {/* Desktop Assign Contacts Card */}
          <div className="bg-[#121a14] border border-[#2ecc71]/30 rounded-2xl p-6 shadow-2xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#1a211b] pb-4">
              <div className="flex items-center gap-2">
                <span className="text-[#2ecc71] flex items-center justify-center">
                  <Users size={18} className="stroke-[2.5]" />
                </span>
                <span className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">
                  {language === 'he' ? 'שיוך אנשי קשר לאבן הדרך' : 'Assign Milestone Contacts'}
                </span>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setEditingContactId(null);
                  setNewContact({ profession: 'other' });
                  setContactImagePreview(null);
                  setIsCustomProfessionActiveModal(false);
                  setCustomProfessionValModal('');
                  setIsProfessionDropdownOpenModal(false);
                  setIsAddingContact(true);
                }}
                className="text-[#2ecc71] p-1.5 bg-[#1a211b] rounded-lg border border-[#1a211b] active:scale-95 transition-all cursor-pointer"
              >
                <UserPlus size={18} />
              </button>
            </div>
            
            <div className="space-y-3 pt-2 max-h-48 overflow-y-auto pr-1 no-scrollbar">
              {contacts.map((contact, idx) => {
                const colors = ['#ffb961', '#32c8a7', '#2ecc71', '#3498db', '#9b59b6'];
                const isSelected = selectedContactIds.includes(contact.id);
                return (
                  <ContactRow 
                    key={`mob-contact-${contact.id}-${idx}`}
                    name={`${contact.firstName || ''} ${contact.lastName || ''}`}
                    role={`${(contact.profession || 'other').charAt(0).toUpperCase() + (contact.profession || 'other').slice(1)} • ${contact.company || ''}`}
                    initial={`${(contact.firstName || '?').charAt(0)}${(contact.lastName || '').charAt(0)}`}
                    color={colors[idx % colors.length]}
                    imageUrl={contact.imageUrl}
                    selected={isSelected}
                    onClick={() => {
                      setSelectedContactIds(prev => 
                        prev.includes(contact.id) 
                          ? prev.filter(id => id !== contact.id)
                          : [...prev, contact.id]
                      );
                    }}
                    onEdit={() => {
                      setEditingContactId(contact.id);
                      setNewContact(contact);
                      setContactImagePreview(contact.imageUrl || null);
                      const isPredefined = PREDEFINED_PROFESSIONS_LIST.includes((contact.profession || 'other').toLowerCase().trim());
                      setIsCustomProfessionActiveModal(!isPredefined && contact.profession !== 'other');
                      setCustomProfessionValModal(isPredefined ? '' : (contact.profession || ''));
                      setIsProfessionDropdownOpenModal(false);
                      setIsAddingContact(true);
                    }}
                    onDelete={() => {
                      setContactToDelete(contact);
                    }}
                  />
                );
              })}
              {contacts.length === 0 && (
                <div className="text-center py-6 text-xs text-[#869486] font-medium italic">
                  {language === 'he' ? 'אין אנשי קשר זמינים.' : 'No contacts available.'}
                </div>
              )}
            </div>
          </div>

          {/* Save/Cancel Action Bar */}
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
              onClick={handleSaveMilestone}
              disabled={!name}
              className={`flex-1 ${name ? 'bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] shadow-[#2ecc71]/20' : 'bg-[#1a211b] text-[#3d4a3e] opacity-50 cursor-not-allowed'} font-black py-4 rounded-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg text-sm cursor-pointer`}
            >
              <Check size={18} strokeWidth={3} />
              <span>{initialMilestone ? (language === 'he' ? 'עדכן אבן דרך' : 'Update Milestone') : (language === 'he' ? 'שמור אבן דרך' : 'Save Milestone')}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function AttachmentBtn({ icon, label, count, color, onClick }: { icon: React.ReactNode, label: string, count: number, color: string, onClick?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <button 
          onClick={onClick}
          className="w-16 h-16 rounded-full bg-[#1a211b] border border-[#1a211b] flex items-center justify-center text-[#869486] transition-all hover:border-[#2ecc71]/50 active:scale-95"
        >
          {icon}
        </button>
        {count > 0 && (
          <div 
            style={{ backgroundColor: color }}
            className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-[#005027] border-4 border-[#121a14]`}
          >
            {count}
          </div>
        )}
      </div>
      <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{label}</span>
    </div>
  );
}

interface ContactRowProps {
  key?: string;
  name: string;
  role: string;
  initial: string;
  color?: string;
  selected?: boolean;
  imageUrl?: string;
  onClick?: () => void;
}

function ContactRow({ name, role, initial, color, selected, imageUrl, onClick, email, phone, onEdit, onDelete }: ContactRowProps & { email?: string, phone?: string, onEdit?: () => void, onDelete?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`relative flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${selected ? 'bg-[#1a211b] border-[#2ecc71]/30' : 'bg-[#1a211b]/50 border-[#1a211b] hover:bg-[#1a211b]'}`}
    >
      <div className="flex items-center gap-4">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-12 h-12 rounded-2xl object-cover shadow-lg" />
        ) : (
          <div style={{ backgroundColor: color }} className="w-12 h-12 rounded-2xl flex items-center justify-center text-[#005027] font-bold shadow-lg">
            {initial}
          </div>
        )}
        <div>
          <h5 className="font-bold text-white tracking-tight">{name}</h5>
          <p className="text-[10px] font-bold text-[#869486] uppercase tracking-widest">{role}</p>
          {(email || phone) && (
            <div className="flex flex-wrap gap-2 mt-1">
              {email && <span className="text-[8px] font-black text-[#2ecc71] bg-[#2ecc71]/10 px-1.5 py-0.5 rounded uppercase tracking-widest">{email}</span>}
              {phone && <span className="text-[8px] font-black text-[#3498db] bg-[#3498db]/10 px-1.5 py-0.5 rounded uppercase tracking-widest">{phone}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-1 mr-2 opacity-40 hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit?.(); }}
            className="p-1 hover:text-[#2ecc71] text-[#869486]"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
            className="p-1 hover:text-[#d86b77] text-[#869486]"
          >
            <Trash2 size={14} />
          </button>
        </div>
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selected ? 'border-[#2ecc71] bg-[#2ecc71]' : 'border-[#3d4a3e]/30 bg-transparent'}`}>
          {selected && <Check size={14} className="text-[#005027]" strokeWidth={4} />}
        </div>
      </div>
    </div>
  );
}

function MilestoneDetailScreen({ 
  onNavigate, 
  milestone, 
  onEdit, 
  onDelete, 
  onSave,
  property
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  milestone: Milestone; 
  onEdit: (m: Milestone) => void;
  onDelete: (id: string) => void;
  onSave: (m: Milestone) => void;
  property?: Property | null;
}) {
  const { t, language, currencySymbol: globalCurrencySymbol } = useLanguage();
  const currencySymbol = property ? getPropertyCurrency(property, globalCurrencySymbol) : globalCurrencySymbol;
  const [localMilestone, setLocalMilestone] = useState<Milestone>(milestone);
  const [previewDoc, setPreviewDoc] = useState<AppDocument | null>(null);
  const [resolvedDocUrl, setResolvedDocUrl] = useState<string | null>(null);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (previewDoc) {
      resolveFileBlobUrl(previewDoc).then(res => {
        if (active && res.blobUrl) {
          setResolvedDocUrl(res.blobUrl);
        }
      });
    } else {
      setResolvedDocUrl(null);
    }
    return () => { active = false; };
  }, [previewDoc]);

  useEffect(() => {
    if (milestone?.documents && milestone.documents.length > 0) {
      milestone.documents.forEach(async (doc) => {
        if (!doc.url && doc.id) {
          try {
            const { blobUrl } = await resolveFileBlobUrl(doc);
            if (blobUrl) {
              setLocalMilestone(prev => ({
                ...prev,
                documents: prev.documents?.map(d => d.id === doc.id && !d.url ? { ...d, url: blobUrl } : d)
              }));
            }
          } catch {}
        }
      });
    }
  }, [milestone]);

  const handleDownloadDoc = async (doc: AppDocument) => {
    try {
      const ok = await downloadFile(doc);
      if (ok) {
        setDownloadSuccessMessage(language === 'he' ? `הקובץ "${doc.name}" הורד בהצלחה.` : `"${doc.name}" downloaded successfully.`);
      } else {
        setDownloadSuccessMessage(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
      }
    } catch {
      setDownloadSuccessMessage(language === 'he' ? 'שגיאה בהורדת הקובץ' : 'Download failed');
    }
    setTimeout(() => {
      setDownloadSuccessMessage(null);
    }, 4000);
  };

  useEffect(() => {
    setLocalMilestone(milestone);
  }, [milestone]);

  const handleToggleTask = (taskId: string) => {
    const updatedTasks = (localMilestone.tasks || []).map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    const updatedMilestone = { ...localMilestone, tasks: updatedTasks };
    setLocalMilestone(updatedMilestone);
    onSave(updatedMilestone);
  };

  const formattedDate = useMemo(() => {
    const d = new Date(localMilestone.date);
    return isNaN(d.getTime()) ? 'No Date' : d.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
  }, [localMilestone.date]);


  return (
    <div className="absolute inset-0 w-full h-full bg-[#0a110b] text-white flex flex-col overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 left-0 right-0 bg-[#0a110b]/90 backdrop-blur-md h-20 flex items-center justify-between z-[100] border-b border-[#1a211b] px-6">
        <button 
          onClick={() => onNavigate('detail', 'push_back')}
          className="text-[#2ecc71] p-2 hover:bg-[#1a211b] rounded-full transition-colors active:scale-90"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Flag size={18} className="text-[#2ecc71]" />
            <h1 className="text-xl font-bold text-[#2ecc71] leading-none">
              {language === 'he' ? 'פרטי אבן דרך' : 'Milestone Details'}
            </h1>
          </div>
          <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest mt-1">
            {localMilestone.phase === 'planning' 
              ? (language === 'he' ? 'שלב התכנון' : 'PLANNING STAGE') 
              : (localMilestone.phase === 'ready' || property?.status === 'ready') 
              ? (language === 'he' ? 'שלב מוכנים' : 'READY STAGE') 
              : (language === 'he' ? 'שלב העבודה' : 'WORKING STAGE')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => {
              onEdit(localMilestone);
              onNavigate('add-milestone', 'push');
            }}
            className="p-2 text-[#869486] hover:text-[#2ecc71] transition-all hover:bg-[#1a211b] rounded-full"
            title="Edit"
          >
            <Edit2 size={20} />
          </button>
          <button 
            onClick={() => {
              if (confirm('Delete this milestone?')) {
                onDelete(localMilestone.id);
                onNavigate('detail', 'push_back');
              }
            }}
            className="p-2 text-[#869486] hover:text-[#d86b77] transition-all hover:bg-[#1a211b] rounded-full"
            title="Delete"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </header>

      <main className="py-6 px-6 space-y-6 max-w-lg mx-auto w-full">
        {/* Basic Info Card */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#2ecc71]/5 blur-3xl rounded-full"></div>
          <div>
            <span className="text-[10px] font-black text-[#2ecc71] uppercase tracking-widest block mb-1">
              Milestone Name
            </span>
            <h2 className="text-2xl font-black text-white tracking-tight">{localMilestone.name}</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#1a211b]">
            <div>
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-1">
                Scheduled Date
              </span>
              <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                <Calendar size={14} className="text-[#2ecc71]" />
                <span>{formattedDate}</span>
              </div>
            </div>
            <div>
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-1">
                Completed Tasks
              </span>
              <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                <CheckSquare size={14} className="text-[#2ecc71]" />
                <span>
                  {localMilestone.tasks?.filter(t => t.completed).length || 0} / {localMilestone.tasks?.length || 0}
                </span>
              </div>
            </div>
          </div>
          {localMilestone.notes && (
            <div className="pt-4 border-t border-[#1a211b]">
              <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-1">Notes / Descriptions</span>
              <p className="text-sm text-[#869486] leading-relaxed whitespace-pre-line">{localMilestone.notes}</p>
            </div>
          )}
        </div>

        {/* Milestone Tasks */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#1a211b] pb-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <CheckSquare size={16} className="text-[#2ecc71]" />
              Checklist
            </h3>
            <span className="text-xs font-black text-[#2ecc71] bg-[#2ecc71]/10 px-2.5 py-1 rounded-full">{localMilestone.tasks?.length || 0}</span>
          </div>
          
          {localMilestone.tasks && localMilestone.tasks.length > 0 ? (
            <div className="space-y-2">
              {localMilestone.tasks.map((task, idx) => (
                <div 
                  key={`local-task-${task.id}-${idx}`}
                  onClick={() => handleToggleTask(task.id)}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${task.completed ? 'bg-[#1a211b]/40 border-[#2ecc71]/10 opacity-60' : 'bg-[#1a211b] border-transparent hover:border-[#2ecc71]/30'}`}
                >
                  <div className="flex items-center gap-3">
                    {task.completed ? (
                      <CheckSquare size={20} className="text-[#2ecc71]" />
                    ) : (
                      <Square size={20} className="text-[#869486] hover:text-[#2ecc71] transition-colors" />
                    )}
                    <span className={`text-sm font-bold tracking-tight ${task.completed ? 'line-through text-[#869486]' : 'text-white'}`}>
                      {task.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#869486] text-center py-4 bg-[#1a211b]/20 rounded-2xl border border-dashed border-[#1a211b]">
              No tasks assigned. Tap edit to coordinate milestones checklists.
            </p>
          )}
        </div>

        {/* Expenses */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#1a211b] pb-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <CircleDollarSign size={16} className="text-[#2ecc71]" />
              Financials
            </h3>
            <span className="text-xs font-black text-[#2ecc71] bg-[#2ecc71]/10 px-2.5 py-1 rounded-full">
              {currencySymbol}{localMilestone.expenses?.reduce((acc, exp) => acc + (Number(exp.amount) || 0), 0).toLocaleString()}
            </span>
          </div>

          {localMilestone.expenses && localMilestone.expenses.length > 0 ? (
            <div className="space-y-2">
              {localMilestone.expenses.map((exp, idx) => (
                <div key={`local-exp-${exp.id}-${idx}`} className="flex items-center justify-between p-4 rounded-xl bg-[#1a211b] border border-[#1a211b]/50">
                  <div>
                    <span className="text-xs font-bold text-white">{exp.name}</span>
                    <span className="text-[8px] font-black uppercase text-[#869486] tracking-widest block mt-0.5">{exp.details}</span>
                  </div>
                  <span className="text-sm font-black text-[#2ecc71]">
                    {currencySymbol}{Number(exp.amount).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#869486] text-center py-4 bg-[#1a211b]/20 rounded-2xl border border-dashed border-[#1a211b]">
              No expense records synced yet.
            </p>
          )}
        </div>

        {/* Contacts */}
        <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#1a211b] pb-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <User size={16} className="text-[#2ecc71]" />
              Stakeholders
            </h3>
            <span className="text-xs font-black text-[#2ecc71] bg-[#2ecc71]/10 px-2.5 py-1 rounded-full">{localMilestone.contacts?.length || 0}</span>
          </div>

          {localMilestone.contacts && localMilestone.contacts.length > 0 ? (
            <div className="space-y-2">
              {localMilestone.contacts.map((c, idx) => (
                <div key={`local-c-${c.id}-${idx}`} className="flex items-center justify-between p-4 rounded-xl bg-[#1a211b] border border-[#1a211b]/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#2ecc71]/10 text-[#2ecc71] flex items-center justify-center font-bold text-xs uppercase">
                      {c.firstName?.[0] || ''}{c.lastName?.[0] || ''}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{c.firstName} {c.lastName}</span>
                      <span className="text-[8px] font-black uppercase text-[#869486] tracking-widest">{getPredefinedProfessionLabel(c.profession, language)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#869486] text-center py-4 bg-[#1a211b]/20 rounded-2xl border border-dashed border-[#1a211b]">
              No active contacts linked yet.
            </p>
          )}
        </div>

        {/* Attached Documents & Files */}
        {localMilestone.documents && localMilestone.documents.length > 0 && (
          <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2 border-b border-[#1a211b] pb-3">
              <FileText size={16} className="text-[#2ecc71]" />
              Secured Documents
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {localMilestone.documents.map((doc, idx) => (
                <button 
                  key={`local-doc-${doc.id}-${idx}`}
                  onClick={() => setPreviewDoc(doc)}
                  className="p-3 bg-[#1a211b] border border-[#3d4a3e]/20 rounded-xl hover:border-[#2ecc71]/40 flex items-center gap-2 transition-all overflow-hidden w-full text-left"
                >
                  <FileText size={16} className="text-[#2ecc71] shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-white truncate">
                    {doc.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Images / Blueprints Preview */}
        {localMilestone.images && localMilestone.images.length > 0 && (
          <div className="bg-[#121a14] border border-[#1a211b] rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2 border-b border-[#1a211b] pb-3">
              <ImageIcon size={16} className="text-[#2ecc71]" />
              Blueprints & Photos
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {localMilestone.images.map((img, idx) => (
                <div key={`local-img-${img.id}-${idx}`} className="aspect-square rounded-xl overflow-hidden border border-[#3d4a3e]/20 relative group">
                  <img src={img.url} className="w-full h-full object-cover" alt="attachment" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Document & PDF Viewer Modal */}
      <DocumentPreviewModal
        isOpen={!!previewDoc}
        file={previewDoc}
        onClose={() => setPreviewDoc(null)}
        language={language}
      />
    </div>
  );
}




export { AddMilestoneScreen, MilestoneDetailScreen, AttachmentBtn, ContactRow };
