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
import { checkIsPremiumActive, getContactConnectedProperties, getTenantPayments, deduplicateTenants, deduplicateContacts, getPropertyNetIncome, getBillOccurrences, getNextPaymentDate } from '../utils/tenantHelpers';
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

function ContactsScreen({ 
  onNavigate,
  contacts, 
  onDelete, 
  onEdit, 
  onAdd, 
  userProfile,
  properties = [],
  onSelectProperty,
  setContacts
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void, 
  contacts: MilestoneContact[], 
  onDelete: (c: MilestoneContact) => void, 
  onEdit: (c: MilestoneContact) => void, 
  onAdd: () => void, 
  userProfile?: UserProfile,
  properties?: Property[],
  onSelectProperty?: (p: Property, phase?: 'planning' | 'work' | 'ready') => void,
  setContacts?: React.Dispatch<React.SetStateAction<MilestoneContact[]>>
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';
  const { t, isRTL, language } = useLanguage();
  const isPro = userProfile ? checkIsPremiumActive(userProfile) : false;
  const isAdVisible = !isPro && adService.isAdEligible();
  const activeAlertsCount = (window as any).__activeAlertsCount || 0;
  const [searchQuery, setSearchQuery] = useState('');
  const [contactToDelete, setContactToDelete] = useState<MilestoneContact | null>(null);
  const [filterPropertyId, setFilterPropertyId] = useState<string>('all');
  const [filterPhase, setFilterPhase] = useState<string>('all');

  // Drag and drop state for global contacts
  const [draggedContactId, setDraggedContactId] = useState<string | null>(null);

  const handleContactDragStart = (e: React.DragEvent, id: string) => {
    setDraggedContactId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleContactDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedContactId === null || draggedContactId === id) return;

    const fromIndex = contacts.findIndex(c => c.id === draggedContactId);
    const toIndex = contacts.findIndex(c => c.id === id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = Array.from(contacts);
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    
    if (setContacts) {
      setContacts(reordered);
    }
    const orderIds = reordered.map(c => c.id);
    safeLocalStorageSetItem('property_genius_contacts_order', JSON.stringify(orderIds));
  };

  const handleContactDragEnd = () => {
    setDraggedContactId(null);
  };

  const handleContactMove = (id: string, direction: 'up' | 'down') => {
    const index = contacts.findIndex(c => c.id === id);
    if (index === -1) return;
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= contacts.length) return;

    const reordered = Array.from(contacts);
    const [removed] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, removed);
    
    if (setContacts) {
      setContacts(reordered);
    }
    const orderIds = reordered.map(c => c.id);
    safeLocalStorageSetItem('property_genius_contacts_order', JSON.stringify(orderIds));
  };

  const propertyOptions = useMemo(() => {
    return [
      { value: 'all', label: language === 'he' ? 'כל הנכסים' : 'All Properties' },
      ...properties.map(p => ({ value: p.id, label: p.name }))
    ];
  }, [properties, language]);

  const phaseOptions = useMemo(() => [
    { value: 'all', label: language === 'he' ? 'כל השלבים' : 'All Phases' },
    { value: 'planning', label: 'PLAN' },
    { value: 'work', label: 'WORK' },
    { value: 'ready', label: 'READY' }
  ], [language]);

  function getConnectedPropertiesInfo(cId: string) {
    return getContactConnectedProperties(cId, properties);
  }

  const handlePropertyImageClick = (p: Property, matchingContactsForProp: MilestoneContact[]) => {
    if (!onSelectProperty) return;
    
    // Find unique phases among these matching contacts
    const phases = Array.from(new Set(
      matchingContactsForProp.map(pc => pc.phase).filter(Boolean)
    )) as string[];
    
    if (phases.length > 1) {
      // Navigated to the active phase of that property
      const activePhase = (p.status === 'ready' || p.status === 'work' || p.status === 'planning') 
        ? p.status as 'planning' | 'work' | 'ready' 
        : 'planning';
      onSelectProperty(p, activePhase);
    } else if (phases.length === 1) {
      // Navigated to the Contacts tab (or Tenants screen) of that single phase of that property
      onSelectProperty(p, phases[0] as 'planning' | 'work' | 'ready');
    } else {
      // Fallback if no phase is specified, navigate to active phase
      const activePhase = (p.status === 'ready' || p.status === 'work' || p.status === 'planning') 
        ? p.status as 'planning' | 'work' | 'ready' 
        : 'planning';
      onSelectProperty(p, activePhase);
    }
  };

  const renderPhaseTextLabel = (phase?: 'planning' | 'work' | 'ready') => {
    if (!phase) return null;
    
    let label = '';
    let badgeClass = '';
    let icon = null;

    if (phase === 'planning') {
      label = 'PLAN';
      badgeClass = 'bg-[#3498db]/15 text-[#3498db] border-[#3498db]/30';
      icon = <Compass size={11} className="flex-shrink-0" />;
    } else if (phase === 'work') {
      label = 'WORK';
      badgeClass = 'bg-[#f1c40f]/15 text-[#f1c40f] border-[#f1c40f]/30';
      icon = <Wrench size={11} className="flex-shrink-0" />;
    } else if (phase === 'ready') {
      label = 'READY';
      badgeClass = 'bg-[#2ecc71]/15 text-[#2ecc71] border-[#2ecc71]/30';
      icon = <HomeIcon size={11} className="flex-shrink-0" />;
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider select-none border ${badgeClass}`}>
        {icon}
        <span className="leading-none">{label}</span>
      </span>
    );
  };

  const handleImportContact = async () => {
    if (!('contacts' in navigator) || !('select' in (navigator as any).contacts)) {
      alert("Contact Picker API is not supported in this browser. Please try on a mobile browser.");
      return;
    }

    // Checking if we are in an iframe where this API is often blocked
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch (e) {
      inIframe = true;
    }

    if (inIframe) {
      alert("Browser security blocks device contact access within the preview frame. Please open the app in a new tab to use this feature.");
      return;
    }

    try {
      const props = ['name', 'email', 'tel'];
      const opts = { multiple: false };
      const selectedContacts = await (navigator as any).contacts.select(props, opts);

      if (selectedContacts && selectedContacts.length > 0) {
        const c = selectedContacts[0];
        const name = c.name?.[0] || '';
        const email = c.email?.[0] || '';
        const tel = c.tel?.[0] || '';
        
        const nameParts = name.trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';

        onEdit({
          id: '', // Empty ID tells AddContactScreen it's a new entry but with initial values
          firstName,
          lastName,
          email,
          phone: tel,
          profession: 'other',
          company: '',
          notes: 'Imported from device',
          notified: false
        });
      }
    } catch (err: any) {
      const errorMessage = err.message || "";
      const isSecurityError = err.name === 'SecurityError' || 
                             errorMessage.includes('top frame') || 
                             errorMessage.includes('Permissions Policy');

      if (isSecurityError) {
        alert("Browser security prevents accessing contacts from within the preview frame. Please click 'Open in new tab' to use this feature.");
      } else if (err.name !== 'AbortError') {
        console.error('Contact selection failed:', err);
        alert(`Could not import contact: ${errorMessage || 'Feature not supported or blocked'}`);
      }
    }
  };

  const uniqueContacts = useMemo(() => deduplicateContacts(contacts || []), [contacts]);

  const filteredContacts = uniqueContacts.filter(c => {
    // Search query match
    const matchesSearch = `${c.firstName || ''} ${c.lastName || ''}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.profession || '').toLowerCase().includes(searchQuery.toLowerCase());
      
    if (!matchesSearch) return false;
    
    // Property match
    if (filterPropertyId !== 'all') {
      const propObj = properties.find(p => p.id === filterPropertyId);
      if (!propObj || !(propObj.contacts || []).some(pc => pc.id === c.id)) {
        return false;
      }
    }
    
    // Phase match
    if (filterPhase !== 'all') {
      if (filterPropertyId !== 'all') {
        const propObj = properties.find(p => p.id === filterPropertyId);
        const matchingContactEntries = propObj ? (propObj.contacts || []).filter(pc => pc.id === c.id) : [];
        const hasMatchingPhase = matchingContactEntries.some(pc => pc.phase === filterPhase);
        if (!hasMatchingPhase) return false;
      } else {
        const connectedPhases = properties.flatMap(p => 
          (p.contacts || []).filter(pc => pc.id === c.id).map(pc => pc.phase)
        );
        const hasPhase = (c.phase === filterPhase) || connectedPhases.includes(filterPhase as any);
        if (!hasPhase) return false;
      }
    }
    
    return true;
  });

  const getProfessionColor = (profession: string) => {
    switch (profession.toLowerCase().trim()) {
      case 'lawyer': return '#3498db'; // sky blue
      case 'notary': return '#a5b1c2'; // steel blue/gray
      case 'engineer': return '#2ece72'; // emerald green
      case 'partner': return '#1abc9c'; // turquoise
      case 'guest': return '#ffb961'; // warm orange
      case 'accountant': return '#9b59b6'; // purple
      case 'financial': return '#e67e22'; // orange
      case 'investor': return '#f1c40f'; // yellow
      case 'mortgage advisor': return '#e74c3c'; // red
      case 'cleaning': return '#3dc1d3'; // light blue
      case 'renovation': return '#e15f41'; // terracotta
      case 'interior design': return '#cf6a87'; // pinkish red
      case 'architect': return '#2c3e50'; // slate blue
      default: return '#869486'; // neutral gray
    }
  };

  return (
    <>
      {/* MOBILE & TABLET LAYOUT (<lg) — Unaltered, highly polished */}
      <div className={`lg:hidden h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        <header className="fixed top-0 left-0 right-0 bg-[#0e150f]/80 backdrop-blur-md h-16 flex items-center justify-center px-6 z-50 border-b border-[#3d4a3e]/30">
          <button 
            onClick={() => onNavigate('dashboard', 'push_back')}
            className="absolute left-6 text-[#2ECC71] p-2 hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-2">
            <Users size={20} className="text-[#2ecc71]" />
            <h1 className="text-xl font-bold text-[#dce5da]">{t.navigation.contacts}</h1>
          </div>
        </header>

        <main className="mt-20 px-6 max-w-lg mx-auto space-y-6">
          {/* Add Contact Button - shown only when list is not empty */}
          {uniqueContacts.length > 0 && (
            <button 
              onClick={onAdd}
              className="w-full bg-[#2ecc71] text-[#005027] font-extrabold py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-[#2ecc71]/20 group mb-4 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full border-2 border-[#005027]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus size={20} strokeWidth={4} />
              </div>
              <span className="text-xl">Add Contact</span>
            </button>
          )}

          {/* Search Bar - hidden in zero state */}
          {uniqueContacts.length > 0 && (
            <div className="relative group">
              <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-[#869486]">
                <Search size={22} className="group-focus-within:text-[#2ecc71] transition-colors" />
              </div>
              <input 
                type="text" 
                placeholder={t.property.searchContacts}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#121a14] border border-[#1a211b] rounded-2xl py-5 pl-14 pr-6 text-xl font-medium text-white placeholder:text-[#869486] focus:outline-none focus:border-[#2ecc71]/40 transition-all shadow-xl"
              />
            </div>
          )}

          {/* Filters Bar - hidden in zero state */}
          {uniqueContacts.length > 0 && (
            <div className="grid grid-cols-2 gap-3 z-30 relative">
              {/* Property Filter */}
              <CustomDropdown
                value={filterPropertyId}
                onChange={setFilterPropertyId}
                options={propertyOptions}
                placeholder={language === 'he' ? 'בחר נכס' : 'Select Property'}
                className="w-full"
                inputBg="bg-[#121a14] border-[#1a211b]"
              />

              {/* Phase Filter */}
              <CustomDropdown
                value={filterPhase}
                onChange={setFilterPhase}
                options={phaseOptions}
                placeholder={language === 'he' ? 'בחר שלב' : 'Select Phase'}
                className="w-full"
                inputBg="bg-[#121a14] border-[#1a211b]"
              />
            </div>
          )}

          {/* Contacts List */}
          <div className="space-y-4">
            {filteredContacts.length > 0 ? (
              filteredContacts.map((contact, idx) => {
                const connectedProperties = getConnectedPropertiesInfo(contact.id);
                const allPhases = Array.from(new Set([
                  ...(contact.phase ? [contact.phase] : []),
                  ...connectedProperties.flatMap(pInfo => pInfo.phases || [])
                ].filter(Boolean) as string[]));
                return (
                  <React.Fragment key={`dt-fcontact-${contact.id}-${idx}`}>
                    <div 
                      id={`contact-${contact.id}`}
                      onClick={() => onEdit(contact)}
                      draggable
                      onDragStart={(e) => handleContactDragStart(e, contact.id)}
                      onDragOver={(e) => handleContactDragOver(e, contact.id)}
                      onDragEnd={handleContactDragEnd}
                      className={`bg-[#121a14] border border-[#2ece72]/30 p-3.5 rounded-xl flex items-center gap-4 group hover:border-[#2ece72]/50 transition-all shadow-xl active:scale-[0.99] cursor-pointer relative overflow-hidden ${draggedContactId === contact.id ? 'opacity-40 scale-95 border-2 border-dashed border-[#2ece72]' : ''}`}
                    >
                      <div className="w-12 h-12 bg-[#1a211b] rounded-full overflow-hidden flex-shrink-0 border-2 border-[#3d4a3e]/30 group-hover:border-[#2ecc71]/50 transition-colors">
                        {contact.imageUrl ? (
                          <img 
                            src={contact.imageUrl} 
                            alt={`${contact.firstName} ${contact.lastName}`} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#2ecc71]">
                            <User size={24} />
                          </div>
                        )}
                      </div>
                      <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-lg font-extrabold text-white truncate leading-tight tracking-tight">{contact.firstName} {contact.lastName}</h4>
                        </div>
                        <p className="text-[#869486] text-xs font-bold mt-1 truncate">
                          {getPredefinedProfessionLabel(contact.profession, language)} <span className="opacity-30 px-1.5">•</span> {contact.company}
                        </p>
                        
                        {/* 3rd Line: Phase labels */}
                        {allPhases.length > 0 && (
                          <div className={`mt-2 flex items-center gap-2 flex-wrap ${isRTL ? 'justify-end' : 'justify-start'}`}>
                            {allPhases.map((ph, phIdx) => (
                              <React.Fragment key={`c-ph-${contact.id}-${ph}-${phIdx}`}>
                                {renderPhaseTextLabel(ph as 'planning' | 'work' | 'ready')}
                              </React.Fragment>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col lg:flex-row items-center gap-1.5 flex-shrink-0 z-10" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(contact);
                          }}
                          className={`p-2 rounded-xl transition-all active:scale-90 flex items-center justify-center ${
                            isLight ? 'bg-[#f0f4f0] hover:bg-[#2ecc71]/15 text-[#4a5a4c] hover:text-[#2ecc71]' : 'bg-[#2f372f]/40 hover:bg-[#2ecc71]/10 text-[#dce5da]/60 hover:text-[#2ecc71]'
                          }`}
                          title={language === 'he' ? 'ערוך איש קשר' : 'Edit Contact'}
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setContactToDelete(contact);
                          }}
                          className={`p-2 rounded-xl transition-all active:scale-90 flex items-center justify-center ${
                            isLight ? 'bg-[#f0f4f0] hover:bg-[#ba1a1a]/15 text-[#4a5a4c] hover:text-[#ba1a1a]' : 'bg-[#2f372f]/40 hover:bg-[#ba1a1a]/10 text-[#dce5da]/60 hover:text-[#ba1a1a]'
                          }`}
                          title={language === 'he' ? 'מחק איש קשר' : 'Delete Contact'}
                        >
                          <Trash2 size={16} />
                        </button>
                        <div 
                          draggable
                          onDragStart={(e) => handleContactDragStart(e, contact.id)}
                          onDragEnd={handleContactDragEnd}
                          className="hidden lg:flex p-2 bg-[#2f372f]/40 hover:bg-[#2ecc71]/10 text-[#dce5da]/60 hover:text-[#2ecc71] rounded-xl transition-all cursor-grab active:cursor-grabbing items-center justify-center"
                          title="Drag to Reorder"
                        >
                          <GripVertical size={16} />
                        </div>
                      </div>
                    </div>
                    {/* Inject Native Ad in contact list for FREE plan users */}
                    {((idx === 2 && filteredContacts.length > 3) || (idx === filteredContacts.length - 1 && filteredContacts.length <= 3)) && isAdVisible && (
                      <div className="py-2">
                         <AdNative onNavigate={onNavigate} variant="contact" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })
            ) : (
              (contacts || []).length === 0 ? (
                <div className="bg-[#121a14] border border-dashed border-[#1a211b] rounded-2xl p-12 text-center space-y-6">
                  <div className="w-24 h-24 bg-[#2ecc71]/5 rounded-2xl flex items-center justify-center text-[#2ecc71] mx-auto border border-[#2ecc71]/10">
                    <Users size={48} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">
                      {language === 'he' ? 'אין אנשי קשר עדיין' : 'No Contacts Yet'}
                    </h4>
                    <p className="text-[#869486] text-sm font-semibold max-w-[260px] mx-auto leading-relaxed">
                      {language === 'he' ? 'הוסף אנשי קשר הקשורים למחזור החיים של הנכס שלך' : 'Add Contacts related to your property life-cycle'}
                    </p>
                  </div>
                  <button 
                    onClick={onAdd}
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
            )}
          </div>
        </main>

        <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
          <Navigation active="contacts" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* DESKTOP SUITE LAYOUT (lg:block) — Matching visual screenshots 100% */}
      <div className={`hidden lg:block h-screen w-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0a0f0b] text-[#dce5da]'} pb-20 no-scrollbar font-sans px-12 py-8`}>
        
        {/* HEADER ROW WITH INTEGRATED USER INFO (REMOVED DUP SEARCH INPUT) */}
        <div className="flex justify-between items-center mb-10 select-none">
          {/* Top global search bar spacer */}
          <div />

          {/* User Profile Identifier bar */}
          <div className="flex items-center gap-6">
            <button 
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('open_reminders_drawer'));
              }}
              data-desktop-bell="true"
              className={`relative ${isLight ? 'text-[#0f1811] hover:text-[#129c47] hover:bg-gray-200' : 'text-[#dce5da] hover:text-[#2ece72] hover:bg-[#111812]'} p-2 rounded-xl transition-all cursor-pointer`}
            >
              <Bell size={22} />
              {activeAlertsCount > 0 && (
                <span className="absolute bottom-1 right-1 bg-[#2ece72] text-[#0e1410] text-[9.5px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-[#111812] shadow-sm select-none">
                  {activeAlertsCount}
                </span>
              )}
            </button>
            <div className={`w-[1px] h-8 ${isLight ? 'bg-[#d1dbd2]' : 'bg-[#1a231c]'}`} />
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

        {/* PAGE TITLE ROW WITH DIRECTORY TYPE ACTION HEADER */}
        <div className="flex justify-between items-center mb-6 select-none">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2ece72]/10 flex items-center justify-center text-[#2ece72]">
                <Users size={22} />
              </div>
              <h1 className={`text-3xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight leading-none`}>
                {language === 'he' ? 'אנשי קשר' : (uniqueContacts.length === 0 ? 'Contacts Directory' : 'Contacts Manager')}
              </h1>
            </div>
            <p className={`text-sm font-semibold ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} tracking-tight mt-2 pl-1`}>
              {language === 'he' 
                ? (uniqueContacts.length === 0 
                  ? 'אנשי מקצוע, דיירים ושירותים' 
                  : `ניהול ${uniqueContacts.length} אנשי קשר פעילים ברשת הנכסים שלך.`)
                : (uniqueContacts.length === 0 
                  ? 'Manage tenants, owners, and professional services.' 
                  : `Managing ${uniqueContacts.length} active contacts across your property network.`)}
            </p>
          </div>
          {uniqueContacts.length > 0 && (
            <button 
              onClick={onAdd}
              className="bg-[#2ece72] hover:bg-[#3ce583] text-[#0e1410] font-black px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-[#2ece72]/10 transition-all hover:scale-[1.02] active:scale-95 text-sm cursor-pointer"
            >
              <Plus size={18} strokeWidth={3} />
              <span>{language === 'he' ? 'הוסף איש קשר' : 'Add Contact'}</span>
            </button>
          )}
        </div>

        {/* CONDITIONAL DESKTOP EMPTY / FILLED STATES */}
        {uniqueContacts.length === 0 ? (
          /* Empty State View */
          <div className={`${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#1a211b]'} border border-dashed rounded-2xl p-16 flex flex-col items-center justify-center text-center select-none mt-8 max-w-4xl mx-auto space-y-6`}>
            <div className="w-24 h-24 bg-[#2ecc71]/5 rounded-2xl flex items-center justify-center text-[#2ecc71] mx-auto border border-[#2ecc71]/10">
              <Users size={48} strokeWidth={1.5} />
            </div>
            <div>
              <h4 className={`text-2xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} mb-2`}>
                {language === 'he' ? 'אין אנשי קשר עדיין' : 'No Contacts Yet'}
              </h4>
              <p className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} text-sm font-semibold max-w-md mx-auto leading-relaxed`}>
                {language === 'he' ? 'הוסף אנשי קשר הקשורים למחזור החיים של הנכס שלך' : 'Add Contacts related to your property life-cycle'}
              </p>
            </div>
            <button 
              onClick={onAdd}
              className="bg-[#2ecc71] text-[#005027] font-extrabold px-8 py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/20 cursor-pointer"
            >
              {language === 'he' ? 'הוסף איש קשר ראשון' : 'Add First Contact'}
            </button>
          </div>
        ) : (
          /* Contacts Manager Grid View */
          <div className="mt-8 space-y-6">
            {/* Wide Screen Integrated Contextual Search & Filters Row */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {/* Search input */}
              <div className="relative group">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#5c6e5f]'} w-5 h-5 group-focus-within:text-[#2ece72] transition-colors`} />
                <input 
                  type="text" 
                  placeholder="Search contacts by name, role, or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486] focus:border-[#129c47]' : 'bg-[#0d120e] border-[#1d2620] text-white placeholder-[#5c6e5f] focus:border-[#2ece72]/50'} border rounded-xl pl-12 pr-6 py-4 text-sm transition-all duration-200`}
                />
              </div>

              {/* Property Filter select */}
              <CustomDropdown
                value={filterPropertyId}
                onChange={setFilterPropertyId}
                options={propertyOptions}
                placeholder={language === 'he' ? 'בחר נכס' : 'Select Property'}
                className="w-full relative z-30"
                inputBg="bg-[#0d120e] border-[#1d2620]"
              />

              {/* Phase Filter select */}
              <CustomDropdown
                value={filterPhase}
                onChange={setFilterPhase}
                options={phaseOptions}
                placeholder={language === 'he' ? 'בחר שלב' : 'Select Phase'}
                className="w-full relative z-30"
                inputBg="bg-[#0d120e] border-[#1d2620]"
              />
            </div>

            {/* Grid of Contact Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-4">
              {filteredContacts.map((contact, idx) => {
                const connectedProperties = getConnectedPropertiesInfo(contact.id);
                const allPhases = Array.from(new Set([
                  ...(contact.phase ? [contact.phase] : []),
                  ...connectedProperties.flatMap(pInfo => pInfo.phases || [])
                ].filter(Boolean) as string[]));
                return (
                  <div 
                    key={`mob-fcontact-${contact.id}-${idx}`}
                    className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#111812] border-[#2ece72]/30 shadow-lg'} border p-6 rounded-xl flex items-center gap-5 relative group hover:border-[#2ece72]/50 transition-all duration-200 cursor-pointer active:scale-[0.99]`}
                    onClick={() => onEdit(contact)}
                  >
                     {/* Photo with no status dot indicator */}
                    <div className="w-20 h-20 bg-[#162018] rounded-full overflow-hidden flex-shrink-0 border-2 border-[#2c3d32] relative group-hover:border-[#2ece72] transition-colors duration-200">
                      {contact.imageUrl ? (
                        <img 
                          src={contact.imageUrl} 
                          alt={`${contact.firstName} ${contact.lastName}`} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#2ece72]">
                          <User size={36} />
                        </div>
                      )}
                    </div>

                    {/* Informational columns */}
                    <div className="flex-1 min-w-0 pr-12 text-left">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className={`text-base font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} truncate leading-snug tracking-tight group-hover:text-[#2ece72] transition-colors select-none`}>
                          {contact.firstName} {contact.lastName}
                        </h4>
                      </div>
                      <p className="text-xs font-bold text-[#869486] mt-1.5 truncate">
                        <span className="capitalize">{getPredefinedProfessionLabel(contact.profession, language)}</span> 
                        {contact.company && (
                          <>
                            <span className="opacity-40 px-1.5">•</span>
                            <span className="text-[#a4b2a4]">{contact.company}</span>
                          </>
                        )}
                      </p>
                      
                      {/* 3rd Line: Phase labels */}
                      {allPhases.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-2 flex-wrap text-left">
                          {allPhases.map((ph, phIdx) => (
                            <React.Fragment key={`c2-ph-${contact.id}-${ph}-${phIdx}`}>
                              {renderPhaseTextLabel(ph as 'planning' | 'work' | 'ready')}
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>

                  {/* Operations floating tools: pen on top right, bin on bottom right */}
                  <div className="absolute top-4 right-4 opacity-70 hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(contact);
                      }}
                      className="p-2 hover:bg-[#2ece72]/10 text-[#869486] hover:text-[#2ece72] rounded-lg transition-colors active:scale-95"
                      title="Edit Entry"
                    >
                      <Pencil size={15} />
                    </button>
                  </div>

                  <div className="absolute bottom-4 right-4 opacity-70 hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setContactToDelete(contact);
                      }}
                      className="p-2 hover:bg-[#ba1a1a]/10 text-[#869486] hover:text-[#ff4757] rounded-lg transition-colors active:scale-95"
                      title="Delete Entry"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
              })}

              {/* Dotted ADD NEW CONTACT Card at final column grid space */}
              <div 
                onClick={onAdd}
                className="border border-dashed border-[#1e2720] rounded-2xl p-6 bg-[#111812]/40 hover:bg-[#111812]/80 hover:border-[#2ece72]/40 flex flex-col items-center justify-center cursor-pointer min-h-[148px] h-full transition-all duration-200 group select-none active:scale-[0.98]"
              >
                <div className="w-12 h-12 rounded-full border border-dashed border-[#2f3a31] group-hover:border-[#2ece72] flex items-center justify-center text-[#869486] group-hover:text-[#2ece72] transition-colors mb-2.5">
                  <Plus size={24} />
                </div>
                <span className="text-sm font-bold text-[#869486] group-hover:text-white transition-colors">Add New Contact</span>
              </div>
            </div>

            {/* Empty filter message if search returns nothing */}
            {filteredContacts.length === 0 && (
              <div className="text-center py-16 bg-[#111812]/30 border border-dashed border-[#1d2620] rounded-2xl mt-4">
                <Search size={32} className="text-[#3d4a3e] mx-auto mb-3" />
                <p className="text-sm text-[#869486]">No contacts match your filter criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Global Contact Deletion Confirmation Modal Overlay */}
      <AnimatePresence>
        {contactToDelete && (
          <div key="contactsscreen-div-l798" className="fixed inset-0 z-[500] flex items-center justify-center p-6">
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
              className="relative bg-[#121a14] border border-[#d86b77]/30 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center z-10"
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
                      onDelete(contactToDelete);
                    }
                    setContactToDelete(null);
                  }}
                  className="w-full bg-[#d86b77] hover:bg-[#c0392b] text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-[#d86b77]/20 cursor-pointer"
                >
                  {language === 'he' ? 'מחק לצמיתות' : 'Delete Permanently'}
                </button>
                <button 
                  onClick={() => setContactToDelete(null)}
                  className="w-full bg-[#1a211b] text-[#869486] font-bold py-4 rounded-xl hover:text-white transition-all active:scale-95 cursor-pointer"
                >
                  {language === 'he' ? 'ביטול' : 'Keep Contact'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}


export default ContactsScreen;
export { ContactsScreen };
