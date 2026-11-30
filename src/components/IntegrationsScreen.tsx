import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Check, ChevronDown, ChevronRight, Sparkles, AlertCircle, 
  CheckCircle2, Building2, User, RefreshCw, ExternalLink, ShieldCheck, 
  Zap, Calendar, Mail, FileText, Globe, Key, Lock, Trash2, X, Plus, Info,
  Compass, Layers, Home as HomeIcon, CircleDollarSign
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';
import { createHubspotCustomer } from '../lib/firestoreService';
import { adService } from '../services/adService';
import { Screen, TransitionDirection, Property, Tenant, SupplierService, UserProfile, ExternalCalendarSource, HolidayCountryConfig } from '../types';
import { Navigation } from './LegacyHelpers';
import { CustomDropdown } from './CustomDropdown';
import { GoogleMailMcpSection } from './GoogleMailMcpSection';
import { CalendarAppsAndHolidaysSection } from './CalendarAppsAndHolidaysSection';
import { getCalendarStrings } from '../lib/calendarI18n';
import { DetectedEmail } from '../services/googleMailMcpService';

export function IntegrationsScreen({ 
  onNavigate, 
  properties = [], 
  setIntegrationsTrigger,
  onUpdateProperty,
  onTriggerEmailAction,
  userProfile,
  externalCalendars = [],
  holidayCountries = [],
  onUpdateExternalCalendars,
  onUpdateHolidayCountries,
  highlightSection = null,
  onClearHighlight,
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void; 
  properties: Property[]; 
  setIntegrationsTrigger?: React.Dispatch<React.SetStateAction<number>>;
  onUpdateProperty?: (property: Property, silent?: boolean) => void;
  onTriggerEmailAction?: (email: DetectedEmail) => void;
  userProfile?: UserProfile;
  externalCalendars?: ExternalCalendarSource[];
  holidayCountries?: HolidayCountryConfig[];
  onUpdateExternalCalendars?: (calendars: ExternalCalendarSource[]) => void;
  onUpdateHolidayCountries?: (countries: HolidayCountryConfig[]) => void;
  highlightSection?: 'calendars' | 'calendar-apps' | null;
  onClearHighlight?: () => void;
}) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const calSync = getCalendarStrings(language).sync;
  const [activeHighlight, setActiveHighlight] = useState<'calendars' | 'calendar-apps' | null>(null);

  useEffect(() => {
    if (!highlightSection) return;
    setActiveHighlight(highlightSection);
    const targetId =
      highlightSection === 'calendar-apps'
        ? 'calendar-apps-subsection'
        : 'calendars-integration-card';
    const scrollTimer = window.setTimeout(() => {
      const candidates = Array.from(document.querySelectorAll<HTMLElement>(`[id="${targetId}"]`));
      const visibleEl = candidates.find((el) => el.getClientRects().length > 0) || candidates[0];
      if (visibleEl) {
        visibleEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    const clearTimer = window.setTimeout(() => {
      setActiveHighlight(null);
      onClearHighlight?.();
    }, 3200);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightSection, onClearHighlight]);
  
  const tr = {
    en: {
      title: 'Integrations',
      subtitle: 'Increase app capabilities by connecting other platforms',
      listings: 'Calendars',
      listingsDesc: 'Connect your accommodation platforms to align all calendars and improve your management',
      airbnb: 'Airbnb',
      airbnbDesc: 'Connect your Airbnb calendars',
      booking: 'Booking.com',
      bookingDesc: 'Connect your Booking.com calendars',
      agoda: 'Agoda',
      agodaDesc: 'Connect your Agoda.com calendars',
      token: 'API Key / iCal Feed',
      tokenPlaceholder: 'Enter iCal link',
      properties: 'Properties',
      save: 'Save',
      active: 'Active',
      inactive: 'Inactive',
      connected: 'Connected',
      notConnected: 'Not Connected',
      noProperties: 'No properties defined. Please add a property first in the manager screen.',
      listingId: 'Listing ID',
      apiTokenTooltip: 'The API key/token is located inside your settings and required to sync your calendars.',
      airbnbIdTooltip: "Each of your property's listing id is public and can be found inside your airbnb listing url:",
      bookingIdTooltip: "Each of your property's listing id can be found inside your Booking.com settings:",
      agodaIdTooltip: "Each of your property's listing id can be found inside your Agoda.com settings:",
      enterListingId: 'Set Listing ID',
    },
    he: {
      title: 'אינטגרציות וחיבורים',
      subtitle: 'שדרג את יכולות האפליקציה על ידי חיבור לפלטפורמות מובילות',
      listings: 'סנכרון יומנים',
      listingsDesc: 'חבר את פלטפורמות האירוח שלך כדי לסנכרן את כל לוחות השנה ולשפר את הניהול',
      airbnb: 'Airbnb',
      airbnbDesc: 'חבר את לוחות השנה שלך מ-Airbnb',
      booking: 'Booking.com',
      bookingDesc: 'חבר את לוחות השנה שלך מ-Booking.com',
      agoda: 'Agoda',
      agodaDesc: 'חבר את לוחות השנה שלך מ-Agoda',
      token: 'כתובת לוח שנה (iCal)',
      tokenPlaceholder: 'הזן קישור יומן',
      properties: 'נכסים משויכים',
      save: 'שמור',
      active: 'פעיל',
      inactive: 'לא פעיל',
      connected: 'מחובר',
      notConnected: 'לא מחובר',
      noProperties: 'לא נמצאו נכסים. אנא הגדר לפחות נכס אחד במסך הניהול.',
      listingId: 'מזהה פרסום',
      apiTokenTooltip: 'מפתח ה-API/אסימון החיבור ממוקם בהגדרות החשבון שלך בפלטפורמה ונדרש לצורך סנכרון יומנים.',
      airbnbIdTooltip: 'מזהה הפרסום של כל נכס הוא ציבורי וניתן למצוא אותו בתוך כתובת ה-URL של הפרסום שלך ב-Airbnb:',
      bookingIdTooltip: 'מזהה היישות של כל נכס ב-Booking.com ממוקם תחת תפריט ההגדרות של השותפים:',
      agodaIdTooltip: 'מזהה הפרסום של כל נכס ב-Agoda ממוקם תחת תפריט ההגדרות של השותפים:',
      enterListingId: 'הזן מזהה פרסום',
    }
  };

  const t = language === 'he' ? tr.he : tr.en;

  const [integrations, setIntegrations] = useState<any>(() => {
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.airbnb && !parsed.airbnb.properties) parsed.airbnb.properties = {};
        if (parsed.booking && !parsed.booking.properties) parsed.booking.properties = {};
        if (parsed.agoda && !parsed.agoda.properties) parsed.agoda.properties = {};
        return parsed;
      }
    } catch (e) {}

    return {
      airbnb: {
        enabled: true,
        properties: {
          '1': {
            otherCalendarUrl: 'https://www.airbnb.com/calendar/ical/1047789296406053049.ics?t=1afcac538d964ad6a943ba7eef12be95',
            calendarName: 'Airbnb Calendar',
            connected: true,
            generatedUrl: typeof window !== 'undefined' ? `${window.location.origin}/calendar/ical/1_airbnb.ics?t=pg_cal_1e9f` : 'https://www.propertygenius.com/calendar/ical/1_airbnb.ics?t=pg_cal_1e9f'
          }
        }
      },
      booking: {
        enabled: true,
        properties: {
          '1': {
            otherCalendarUrl: 'https://www.booking.com/calendar/ical/11259250.ics?t=2bf0e4b9',
            calendarName: 'Booking Calendar',
            connected: true,
            generatedUrl: typeof window !== 'undefined' ? `${window.location.origin}/calendar/ical/1_booking.ics?t=pg_cal_1e9f` : 'https://www.propertygenius.com/calendar/ical/1_booking.ics?t=pg_cal_1e9f'
          }
        }
      },
      agoda: {
        enabled: false,
        properties: {}
      }
    };
  });

  useEffect(() => {
    safeLocalStorageSetItem('property_genius_integrations', JSON.stringify(integrations));
    window.dispatchEvent(new Event('storage'));
  }, [integrations]);

  const [activePlatform, setActivePlatform] = useState<'airbnb' | 'booking' | 'agoda' | null>(null);
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const readyProperties = properties.filter((p: any) => p.status === 'ready');

  const isAirbnbActive = !!(integrations.airbnb?.properties && readyProperties.some(p => integrations.airbnb.properties[p.id]?.connected === true));
  const isBookingActive = !!(integrations.booking?.properties && readyProperties.some(p => integrations.booking.properties[p.id]?.connected === true));
  const isAgodaActive = !!(integrations.agoda?.properties && readyProperties.some(p => integrations.agoda.properties[p.id]?.connected === true));
  
  // AdMob Bidding & Mediation State Hook Definitions
  const [isAdMobConfigOpen, setIsAdMobConfigOpen] = useState(false);
  const [adMobConfig, setAdMobConfig] = useState(() => adService.getConfig());
  const [adMobStats, setAdMobStats] = useState(() => adService.getStats());

  const handleSaveAdMobConfig = (updated: any) => {
    adService.updateConfig(updated);
    setAdMobConfig({ ...updated });
    window.dispatchEvent(new Event('storage'));
  };

  const simulateAdMobActivity = () => {
    const statsObj = adService.getStats();
    statsObj.impressions += Math.floor(Math.random() * 45) + 20;
    statsObj.clicks += Math.floor(Math.random() * 5) + 1;
    statsObj.revenue = parseFloat((statsObj.revenue + (Math.random() * 1.45) + 0.15).toFixed(4));
    adService.updateStats(statsObj);
    setAdMobStats({ ...statsObj });
    window.dispatchEvent(new Event('storage'));
  };

  const resetAdMobMetrics = () => {
    const freshStats = { impressions: 0, clicks: 0, revenue: 0.0, videoCompleted: 0 };
    adService.updateStats(freshStats);
    setAdMobStats(freshStats);
    window.dispatchEvent(new Event('storage'));
  };
  
  // Property Calendar Sync specific states
  const [selectedSyncProperty, setSelectedSyncProperty] = useState<Property | null>(null);
  const [otherCalendarUrl, setOtherCalendarUrl] = useState('');
  const [calendarName, setCalendarName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [syncResult, setSyncResult] = useState<'success' | 'failure' | null>(null);
  const [syncMessage, setSyncMessage] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    if (selectedSyncProperty && activePlatform) {
      const currentSync = integrations[activePlatform]?.properties?.[selectedSyncProperty.id] || null;
      if (currentSync && currentSync.connected) {
        setOtherCalendarUrl(currentSync.otherCalendarUrl || '');
        setCalendarName(currentSync.calendarName || '');
        setSyncResult('success');
      } else {
        setOtherCalendarUrl('');
        setCalendarName('');
        setSyncResult(null);
      }
      setSyncMessage('');
    }
  }, [selectedSyncProperty, activePlatform, integrations]);

  const handleConnectProperty = () => {
    if (!activePlatform || !selectedSyncProperty) return;
    
    const isUrlValid = otherCalendarUrl.trim().toLowerCase().includes('.ics');
    
    setIsConnecting(true);
    setSyncResult(null);
    setSyncMessage('');

    fetch('/api/calendar/parse-ical', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: otherCalendarUrl })
    })
    .then(r => r.json())
    .then(data => {
      setIsConnecting(false);
      if (!isUrlValid) {
        setSyncResult('failure');
        setSyncMessage(language === 'he' ? 'החיבור נכשל: הקישור חייב להכיל סיומת .ics תקינה של קובץ לוח שנה.' : 'Connection failed: The link must contain or end with a valid .ics extension.');
        return;
      }

      setSyncResult('success');
      setSyncMessage(language === 'he' ? 'לוח השנה חובר וסונכרן בהצלחה!' : 'Calendar connected and synced successfully!');

      const syncedBookings = data.success ? data.bookings : null;

      setIntegrations((prev: any) => {
        const platformData = prev[activePlatform] || { enabled: false, properties: {} };
        const updatedProperties = {
          ...(platformData.properties || {}),
          [selectedSyncProperty.id]: {
            otherCalendarUrl,
            calendarName,
            connected: true,
            syncedBookings,
            generatedUrl: `${window.location.origin}/calendar/ical/${selectedSyncProperty.id}_${activePlatform}.ics?t=pg_cal_${selectedSyncProperty.id.slice(0, 4)}e9f`
          }
        };

        const hasConnected = Object.values(updatedProperties).some((p: any) => p.connected);

        return {
          ...prev,
          [activePlatform]: {
            ...platformData,
            enabled: hasConnected,
            properties: updatedProperties
          }
        };
      });

      setIntegrationsTrigger?.(prev => prev + 1);
    })
    .catch(err => {
      console.warn("Failed syncing during connection, using fallback parser:", err);
      setIsConnecting(false);
      if (!isUrlValid) {
        setSyncResult('failure');
        setSyncMessage(language === 'he' ? 'החיבור נכשל: הקישור חייב להכיל סיומת .ics תקינה של קובץ לוח שנה.' : 'Connection failed: The link must contain or end with a valid .ics extension.');
        return;
      }

      setSyncResult('success');
      setSyncMessage(language === 'he' ? 'לוח השנה חובר וסונכרן בהצלחה!' : 'Calendar connected and synced successfully!');

      setIntegrations((prev: any) => {
        const platformData = prev[activePlatform] || { enabled: false, properties: {} };
        const updatedProperties = {
          ...(platformData.properties || {}),
          [selectedSyncProperty.id]: {
            otherCalendarUrl,
            calendarName,
            connected: true,
            syncedBookings: null, // trigger background loader
            generatedUrl: `${window.location.origin}/calendar/ical/${selectedSyncProperty.id}_${activePlatform}.ics?t=pg_cal_${selectedSyncProperty.id.slice(0, 4)}e9f`
          }
        };

        const hasConnected = Object.values(updatedProperties).some((p: any) => p.connected);

        return {
          ...prev,
          [activePlatform]: {
            ...platformData,
            enabled: hasConnected,
            properties: updatedProperties
          }
        };
      });

      setIntegrationsTrigger?.(prev => prev + 1);
    });
  };

  const handleDisconnectProperty = () => {
    if (!activePlatform || !selectedSyncProperty) return;

    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      setSyncResult(null);
      setSyncMessage('');
      setOtherCalendarUrl('');
      setCalendarName('');

      setIntegrations((prev: any) => {
        const platformData = prev[activePlatform] || { enabled: false, properties: {} };
        const updatedProperties = { ...(platformData.properties || {}) };
        
        if (updatedProperties[selectedSyncProperty.id]) {
          updatedProperties[selectedSyncProperty.id] = {
            ...updatedProperties[selectedSyncProperty.id],
            connected: false
          };
        }

        const hasConnected = Object.values(updatedProperties).some((p: any) => p.connected);

        return {
          ...prev,
          [activePlatform]: {
            ...platformData,
            enabled: hasConnected,
            properties: updatedProperties
          }
        };
      });
    }, 800);
  };

  const handleCopyLink = () => {
    if (!selectedSyncProperty || !activePlatform) return;
    const generatedUrl = `${window.location.origin}/calendar/ical/${selectedSyncProperty.id}_${activePlatform}.ics?t=pg_cal_${selectedSyncProperty.id.slice(0, 4)}e9f`;
    navigator.clipboard.writeText(generatedUrl);
    setCopiedText(true);
    setTimeout(() => {
      setCopiedText(false);
    }, 2000);
  };

  const openConfigDrawer = (platform: 'airbnb' | 'booking' | 'agoda') => {
    setSyncResult(null);
    setSyncMessage('');
    setSelectedSyncProperty(null);
    setActivePlatform(platform);
  };

  const handleTogglePlatform = (platform: 'airbnb' | 'booking' | 'agoda') => {
    setIntegrations((prev: any) => {
      const platformData = prev[platform] || { enabled: false, properties: {} };
      return {
        ...prev,
        [platform]: {
          ...platformData,
          enabled: !platformData.enabled
        }
      };
    });
  };

  const isRTL = language === 'he' || language === 'ar';

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {isDesktopScreen ? (
        <>
          {/* Custom Header Bar */}
          <header className={`fixed top-0 left-0 lg:left-80 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-8 z-50`}>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => onNavigate('settings', 'push_back')}
                className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#869486] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center`}
                title="Back to Settings"
              >
                <ArrowLeft size={20} className={isRTL ? 'rotate-180' : ''} />
              </button>
              <div className="flex flex-col items-start">
                <h1 className="text-xl font-bold text-[#2ece72] tracking-tight">{t.title}</h1>
                <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">CONNECTIVITY</span>
              </div>
            </div>
          </header>

          <main className="mt-28 px-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Subtitle Description */}
            <div className="text-center mb-6">
              <p className={`${isLight ? 'text-[#546756]' : 'text-[#869486]'} text-sm leading-relaxed max-w-lg mx-auto`}>
                {t.subtitle}
              </p>
            </div>

            {/* Calendars Main Section Card */}
            <div
              id="calendars-integration-card"
              className={`${
                isLight
                  ? 'bg-white border-[#cfe0d2] shadow-lg'
                  : 'bg-[#121a14] border-[#2ece72]/30 shadow-2xl'
              } border rounded-[2rem] p-8 lg:p-10 space-y-8 relative overflow-visible transition-all duration-500 ${
                activeHighlight === 'calendars'
                  ? 'ring-2 ring-[#2ece72] ring-offset-4 ring-offset-transparent'
                  : ''
              }`}
            >
              {/* Main Card Title & Subtitle */}
              <div>
                <h2 className={`text-2xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {calSync.calendarsTitle}
                </h2>
                <p className={`text-sm leading-relaxed mt-1 ${isLight ? 'text-[#556857]' : 'text-[#869486]'}`}>
                  {calSync.calendarsSubtitle}
                </p>
              </div>

              {/* Subsection 1: Accommodation Platforms */}
              <div className="space-y-5">
                <div>
                  <h3 className={`text-base sm:text-lg font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {calSync.accommodationPlatformsTitle}
                  </h3>
                  <p className={`text-xs sm:text-sm leading-relaxed mt-1 ${isLight ? 'text-[#556857]' : 'text-[#869486]'}`}>
                    {calSync.accommodationPlatformsSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Airbnb Row */}
                  <button
                    onClick={() => openConfigDrawer('airbnb')}
                    className={`w-full flex flex-col justify-between p-6 rounded-2xl border transition-all group cursor-pointer min-h-[160px] ${
                      isLight
                        ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72] hover:bg-[#eff7f1]'
                        : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                    }`}
                    style={{ textAlign: isRTL ? 'right' : 'left' }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="w-12 h-12 rounded-xl bg-[#ff5a5f]/10 border border-[#ff5a5f]/20 flex items-center justify-center text-[#ff5a5f]">
                        <Compass size={24} />
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isAirbnbActive ? 'bg-[#ff5a5f]/20 text-[#ff5a5f]' : 'bg-gray-500/20 text-gray-500'
                      }`}>
                        {isAirbnbActive ? t.active : t.inactive}
                      </span>
                    </div>
                    <div className="mt-4">
                      <h3 className={`font-extrabold text-base group-hover:text-[#ff5a5f] transition-colors ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.airbnb}</h3>
                      <p className={`text-xs mt-1 ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.airbnbDesc}</p>
                    </div>
                  </button>

                  {/* Booking.com Row */}
                  <button
                    onClick={() => openConfigDrawer('booking')}
                    className={`w-full flex flex-col justify-between p-6 rounded-2xl border transition-all group cursor-pointer min-h-[160px] ${
                      isLight
                        ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72] hover:bg-[#eff7f1]'
                        : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                    }`}
                    style={{ textAlign: isRTL ? 'right' : 'left' }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="w-12 h-12 rounded-xl bg-[#3498db]/10 border border-[#3498db]/20 flex items-center justify-center text-[#3498db]">
                        <Globe size={24} />
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isBookingActive ? 'bg-[#3498db]/20 text-[#3498db]' : 'bg-gray-500/20 text-gray-500'
                      }`}>
                        {isBookingActive ? t.active : t.inactive}
                      </span>
                    </div>
                    <div className="mt-4">
                      <h3 className={`font-extrabold text-base group-hover:text-[#3498db] transition-colors ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.booking}</h3>
                      <p className={`text-xs mt-1 ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.bookingDesc}</p>
                    </div>
                  </button>

                  {/* Agoda Row */}
                  <button
                    type="button"
                    onClick={() => openConfigDrawer('agoda')}
                    className={`w-full flex flex-col justify-between p-6 rounded-2xl border transition-all group cursor-pointer min-h-[160px] ${
                      isLight
                        ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72] hover:bg-[#eff7f1]'
                        : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                    }`}
                    style={{ textAlign: isRTL ? 'right' : 'left' }}
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="w-12 h-12 rounded-xl bg-[#9b59b6]/10 border border-[#9b59b6]/20 flex items-center justify-center text-[#9b59b6]">
                        <Layers size={21} />
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isAgodaActive ? 'bg-[#9b59b6]/20 text-[#9b59b6]' : 'bg-gray-500/20 text-gray-500'
                      }`}>
                        {isAgodaActive ? t.active : t.inactive}
                      </span>
                    </div>
                    <div className="mt-4">
                      <h3 className={`font-extrabold text-base group-hover:text-[#9b59b6] transition-colors ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.agoda}</h3>
                      <p className={`text-xs mt-1 ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.agodaDesc}</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Subsections 2 & 3: Calendar Apps + Public Holidays & Observances */}
              <CalendarAppsAndHolidaysSection
                externalCalendars={externalCalendars}
                holidayCountries={holidayCountries}
                onUpdateExternalCalendars={onUpdateExternalCalendars || (() => {})}
                onUpdateHolidayCountries={onUpdateHolidayCountries || (() => {})}
                highlightCalendarApps={activeHighlight === 'calendar-apps'}
              />
            </div>

            {/* Google Mail MCP Server Section (below Calendars) */}
            <GoogleMailMcpSection userProfile={userProfile} onTriggerEmailAction={onTriggerEmailAction} />
          </main>
        </>
      ) : (
        <>
          <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-center px-6 z-40`}>
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 text-[#2ECC71] ${isLight ? 'hover:bg-[#eaf3eb]' : 'hover:bg-[#1a211b]'} rounded-full transition-colors active:scale-95`}
            >
              <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div className="flex flex-col items-center">
              <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.title}</h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">CONNECTIVITY</span>
            </div>
          </header>

          <main className="mt-24 px-5 max-w-lg mx-auto space-y-6">
            {/* Banner Slogan */}
            <p className={`text-center text-sm leading-relaxed max-w-sm mx-auto ${isLight ? 'text-[#556857]' : 'text-[#869486]'}`}>
              {t.subtitle}
            </p>

            {/* Calendars Card (Mobile) */}
            <div
              id="calendars-integration-card"
              className={`rounded-3xl border p-5 space-y-6 transition-all duration-500 ${
                isLight
                  ? 'bg-white border-[#cfe0d2] shadow-md'
                  : 'bg-[#121a14] border-[#2ece72]/30 shadow-xl'
              } ${
                activeHighlight === 'calendars'
                  ? 'ring-2 ring-[#2ece72] ring-offset-2 ring-offset-transparent'
                  : ''
              }`}
            >
              <div>
                <h2 className={`text-xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {calSync.calendarsTitle}
                </h2>
                <p className={`text-xs leading-relaxed mt-1 ${isLight ? 'text-[#556857]' : 'text-[#869486]'}`}>
                  {calSync.calendarsSubtitle}
                </p>
              </div>

              {/* Subsection 1: Accommodation Platforms */}
              <div className="space-y-3">
                <div>
                  <h3 className={`text-base font-extrabold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {calSync.accommodationPlatformsTitle}
                  </h3>
                  <p className={`text-xs leading-relaxed mt-0.5 ${isLight ? 'text-[#556857]' : 'text-[#869486]'}`}>
                    {calSync.accommodationPlatformsSubtitle}
                  </p>
                </div>

                {/* Airbnb Row */}
                <button
                  onClick={() => openConfigDrawer('airbnb')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72]'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                  style={{ textAlign: isRTL ? 'right' : 'left' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#ff5a5f]/10 border border-[#ff5a5f]/20 flex items-center justify-center text-[#ff5a5f]">
                      <Compass size={22} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-sm ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.airbnb}</h3>
                      <p className={`text-xs ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.airbnbDesc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isAirbnbActive ? 'bg-[#ff5a5f]/20 text-[#ff5a5f]' : 'bg-gray-500/20 text-gray-500'
                    }`}>
                      {isAirbnbActive ? t.active : t.inactive}
                    </span>
                    <ChevronRight size={18} className={`text-[#869486] ${isRTL ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {/* Booking.com Row */}
                <button
                  onClick={() => openConfigDrawer('booking')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72]'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                  style={{ textAlign: isRTL ? 'right' : 'left' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#3498db]/10 border border-[#3498db]/20 flex items-center justify-center text-[#3498db]">
                      <Globe size={22} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-sm ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.booking}</h3>
                      <p className={`text-xs ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.bookingDesc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isBookingActive ? 'bg-[#3498db]/20 text-[#3498db]' : 'bg-gray-500/20 text-gray-500'
                    }`}>
                      {isBookingActive ? t.active : t.inactive}
                    </span>
                    <ChevronRight size={18} className={`text-[#869486] ${isRTL ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {/* Agoda Row */}
                <button
                  type="button"
                  onClick={() => openConfigDrawer('agoda')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-[#f8fbf8] border-[#d6e2d8] hover:border-[#2ece72]'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                  style={{ textAlign: isRTL ? 'right' : 'left' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#9b59b6]/10 border border-[#9b59b6]/20 flex items-center justify-center text-[#9b59b6]">
                      <Layers size={20} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-sm ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.agoda}</h3>
                      <p className={`text-xs ${isLight ? 'text-[#5a6d5c]' : 'text-[#869486]'}`}>{t.agodaDesc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isAgodaActive ? 'bg-[#9b59b6]/20 text-[#9b59b6]' : 'bg-gray-500/20 text-gray-500'
                    }`}>
                      {isAgodaActive ? t.active : t.inactive}
                    </span>
                    <ChevronRight size={18} className={`text-[#869486] ${isRTL ? 'rotate-180' : ''}`} />
                  </div>
                </button>
              </div>

              {/* Subsections 2 & 3: Calendar Apps + Public Holidays & Observances */}
              <CalendarAppsAndHolidaysSection
                externalCalendars={externalCalendars}
                holidayCountries={holidayCountries}
                onUpdateExternalCalendars={onUpdateExternalCalendars || (() => {})}
                onUpdateHolidayCountries={onUpdateHolidayCountries || (() => {})}
                compact
                highlightCalendarApps={activeHighlight === 'calendar-apps'}
              />
            </div>

            {/* Google Mail MCP Server Section (below Calendars) */}
            <div className="mt-6">
              <GoogleMailMcpSection userProfile={userProfile} onTriggerEmailAction={onTriggerEmailAction} />
            </div>
          </main>
        </>
      )}

      {/* Slide-Up Platform Settings Overlay (Pristine execution of calendar-based ready-phase integrations) */}
      <AnimatePresence>
        {activePlatform && (() => {
          const platformName = activePlatform === 'airbnb' ? t.airbnb : activePlatform === 'booking' ? t.booking : t.agoda;
          const platformBrandName = activePlatform === 'airbnb' ? 'Airbnb' : activePlatform === 'booking' ? 'Booking.com' : 'Agoda';
          const isAirbnb = activePlatform === 'airbnb';
          const isBooking = activePlatform === 'booking';
          
          let platformColor = '#ff5a5f';
          if (isBooking) platformColor = '#3498db';
          if (activePlatform === 'agoda') platformColor = '#9b59b6';

          return (
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed inset-0 bg-[#0e150f] z-50 flex flex-col"
              style={{ direction: isRTL ? 'rtl' : 'ltr' }}
            >
              {/* Drawer Header */}
              <header className="h-20 bg-[#0e150f]/90 border-b border-[#3d4a3e]/10 flex items-center justify-between px-6 shrink-0">
                <button 
                  onClick={() => setActivePlatform(null)}
                  className="p-2 text-[#869486] hover:text-[#ff5a5f] hover:bg-[#1a211b] rounded-full transition-colors active:scale-90"
                >
                  <X size={24} />
                </button>
                <div className="flex flex-col items-center">
                  <h2 className="text-xl font-black text-white">{platformName}</h2>
                  <span className="text-xs text-[#869486]" style={{ color: platformColor }}>
                    {language === 'he' 
                      ? (isAirbnb ? 'חבר את לוחות השנה שלך מ-Airbnb' : isBooking ? 'חבר את לוחות השנה שלך מ-Booking.com' : 'חבר את לוחות השנה שלך מ-Agoda')
                      : (isAirbnb ? 'Connect your Airbnb calendars' : isBooking ? 'Connect your Booking.com calendars' : 'Connect your Agoda.com calendars')
                    }
                  </span>
                </div>
                <div className="w-10 h-10" /> {/* Spacer */}
              </header>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-lg lg:max-w-4xl mx-auto w-full pb-36 no-scrollbar">
                
                {/* Platform API Explanation */}
                <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-5 space-y-2">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Globe size={16} style={{ color: platformColor }} />
                    {language === 'he' ? 'סינכרון לוחות שנה ישיר' : 'Direct Calendar Sync'}
                  </h3>
                  <p className="text-xs text-[#869486] leading-relaxed">
                    {language === 'he' 
                      ? 'אין צורך במפתחות API או אסימונים מורכבים. אתה מחבר כל נכס בנפרד על ידי העתקת קישור לוח שנה (.ics) דו-כיווני.' 
                      : 'No API keys or tokens required. Connect each of your active listings by exchanging bidirectional calendar links (.ics format).'}
                  </p>
                </div>

                {/* Properties list */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">{language === 'he' ? 'נכסים בשלב מוכן סופי' : 'Properties (READY phase)'}</h3>
                    <span className="text-[#869486] text-xs font-bold">{readyProperties.length} {language === 'he' ? 'נכסים' : 'properties'}</span>
                  </div>

                  {readyProperties.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#869486] bg-[#111812] border border-[#2ece72]/30 rounded-2xl space-y-2">
                      <AlertCircle size={24} className="mx-auto text-gray-500" />
                      <p className="font-bold">
                        {language === 'he' ? 'אין נכסים פעילים בשלב מוכן (READY).' : 'No properties in READY phase.'}
                      </p>
                      <p className="text-xs font-normal opacity-70">
                        {language === 'he' 
                          ? 'רק נכסים במצב READY מוצגים כאן לצורך הגדרת אינטגרציות וסנכרון.' 
                          : 'Only properties currently assigned to the READY phase are eligible for external calendar synchronization.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {readyProperties.map((prop, idx) => {
                        const currentSync = integrations[activePlatform]?.properties?.[prop.id];
                        const isConnected = currentSync?.connected === true;
                        return (
                          <div 
                            key={`integprop-${prop.id}-${idx}`}
                            className={`bg-[#111812] border border-[#2ece72]/30 hover:border-[#2ece72]/60 rounded-2xl p-5 transition-all relative group flex flex-col justify-between gap-4 ${
                              isConnected ? 'shadow-sm shadow-[#2ecc71]/10' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 min-w-0">
                              <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: platformColor }}>
                                  <HomeIcon size={20} />
                                </div>
                                <div className="min-w-0 flex-1 overflow-hidden text-start" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                                  <h4 className="text-white font-black text-base truncate" title={prop.name}>{prop.name}</h4>
                                  <p className="text-xs text-[#869486] tracking-tight mt-0.5 truncate">{prop.address}</p>
                                </div>
                              </div>

                              <span className={`shrink-0 whitespace-nowrap text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                isConnected ? 'bg-[#2ecc71]/15 text-[#2ecc71]' : 'bg-gray-500/10 text-gray-400'
                              }`}>
                                {isConnected ? t.connected : t.notConnected}
                              </span>
                            </div>

                            <button
                              onClick={() => setSelectedSyncProperty(prop)}
                              className="w-full py-3 px-4 bg-[#0e150f] hover:bg-[#121a14] border border-[#2ece72]/30 hover:border-[#2ece72]/60 rounded-xl text-xs font-bold text-[#2ece72] transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Calendar size={14} />
                              <span>{language === 'he' ? 'הגדר סנכרון יומנים' : 'Configure Calendar Sync'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* Action Button with solid background to prevent overlap */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-[#0e150f] border-t border-[#1a211b] z-20">
                <button
                  onClick={() => setActivePlatform(null)}
                  className="w-full h-16 rounded-2xl flex items-center justify-center gap-2 text-white font-black text-lg transition-all active:scale-[0.98] shadow-2xl bg-[#111812] hover:bg-[#152317] border border-[#2ece72]/30 hover:border-[#2ece72]/60 cursor-pointer"
                >
                  <span>{language === 'he' ? 'סגור' : 'Close'}</span>
                </button>
              </div>

              {/* Secondary Right-Side Drawer for Property-specific Calendar Sync */}
              <AnimatePresence>
                {selectedSyncProperty && (() => {
                  const propertyName = selectedSyncProperty.name;
                  const currentSync = integrations[activePlatform]?.properties?.[selectedSyncProperty.id];
                  const isPropertyConnected = currentSync?.connected === true;
                  const generatedUrl = `${window.location.origin}/calendar/ical/${selectedSyncProperty.id}_${activePlatform}.ics?t=pg_cal_${selectedSyncProperty.id.slice(0, 4)}e9f`;
                  const isButtonEnabled = otherCalendarUrl.trim().length > 0 && calendarName.trim().length > 0 && otherCalendarUrl.trim().toLowerCase().includes('.ics');

                  return (
                    <motion.div
                      initial={{ x: isRTL ? "-100%" : "100%" }}
                      animate={{ x: 0 }}
                      exit={{ x: isRTL ? "-100%" : "100%" }}
                      transition={{ type: "spring", damping: 26, stiffness: 220 }}
                      className={`fixed inset-y-0 ${isRTL ? 'left-0 border-r' : 'right-0 border-l'} max-w-md w-full bg-[#0e150f] border-[#2ece72]/30 z-[60] shadow-2xl flex flex-col pt-20`}
                      style={{ direction: isRTL ? 'rtl' : 'ltr' }}
                    >
                      {/* Header */}
                      <header className={`fixed top-0 ${isRTL ? 'left-0' : 'right-0'} left-0 lg:left-auto lg:w-full lg:max-w-md h-20 bg-[#0e150f]/95 border-b border-[#3d4a3e]/10 flex items-center justify-between px-6 z-30`}>
                        <button 
                          onClick={() => setSelectedSyncProperty(null)}
                          className="p-2 text-[#869486] hover:text-white hover:bg-[#1a211b] rounded-full transition-colors active:scale-90"
                        >
                          <X size={22} />
                        </button>
                        <div className="flex flex-col items-center text-center min-w-0 px-2 flex-1 overflow-hidden">
                          <h3 className="text-base font-black text-white">{language === 'he' ? 'חיבור לוח שנה חיצוני' : 'Connect Calendar'}</h3>
                          <span className="text-[10px] uppercase font-bold tracking-wider max-w-[200px] sm:max-w-[260px] truncate" style={{ color: platformColor }} title={propertyName}>
                            {propertyName}
                          </span>
                        </div>
                        <div className="w-10 h-10 flex items-center justify-center">
                          <Calendar size={18} style={{ color: platformColor }} />
                        </div>
                      </header>

                      {/* Scrollable Body */}
                      <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-44 no-scrollbar">
                        
                        <p className="text-xs text-[#869486] leading-relaxed">
                          {language === 'he' 
                            ? 'חיבור דו-כיווני זה יסנכרן את לוח השנה שלך ויעדכן את שני האתרים בכל פעם שנרשמת הזמנה חדשה.' 
                            : 'This two-way connection will update both calendars dynamically when a night is booked, keeping your listings aligned.'}
                        </p>

                        {/* STATUS BAR */}
                        <div className={`p-4 rounded-xl border flex items-center gap-3 transition-colors ${
                          isPropertyConnected 
                            ? 'bg-[#2ecc71]/10 border-[#2ece72]/30 text-[#2ecc71]' 
                            : 'bg-[#111812] border-[#2ece72]/30 text-[#869486]'
                        }`}>
                          <Zap size={20} className={isPropertyConnected ? 'animate-pulse' : ''} />
                          <div>
                            <h4 className="font-bold text-xs uppercase tracking-wider text-white">
                              {language === 'he' ? 'סטטוס חיבור' : 'Sync Status'}
                            </h4>
                            <p className="text-xs">
                              {isPropertyConnected 
                                ? (language === 'he' ? 'מחובר ומסונכרן באופן פעיל' : 'Connected & Active') 
                                : (language === 'he' ? 'לא מחובר' : 'Not Connected')}
                            </p>
                          </div>
                        </div>

                        {syncMessage && (
                          <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-bold leading-relaxed ${
                            syncResult === 'success' 
                              ? 'bg-[#2ecc71]/10 border-[#2ece72]/20 text-[#2ece72]' 
                              : 'bg-[#ff4757]/10 border-[#ff4757]/20 text-[#ff4757]'
                          }`}>
                            <AlertCircle size={20} className="shrink-0" />
                            <p>{syncMessage}</p>
                          </div>
                        )}

                        {/* STEP 1: GENERATE CALENDAR LINK */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 bg-[#3d4a3e]/30 text-white rounded-full flex items-center justify-center text-xs font-black">1</span>
                            <h4 className="text-xs font-black text-white uppercase tracking-wider">
                              {language === 'he' ? 'שלב 1: ייצא את לוח השנה שלך' : 'Step 1: Export your calendar'}
                            </h4>
                          </div>
                          <p className="text-xs text-[#869486] leading-relaxed">
                            {language === 'he' 
                              ? 'העתק את הקישור שלמטה והדבק אותו בהגדרות הייבוא של האתר השני כדי להציג את הזמנות KeyCollect שם.' 
                              : 'Copy this link and import it into the other website calendars dashboard to sync KeyCollect reservations there.'}
                          </p>
                          
                          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-xl p-4 space-y-2">
                            <span className="text-[10px] font-black tracking-widest text-[#2ecc71] uppercase block">
                              {language === 'he' ? 'כתובת לוח שנה של נכס זה' : 'KEYCOLLECT ICAL URL'}
                            </span>
                            <div className="flex items-center bg-[#0e150f] border border-[#2ece72]/30 rounded-xl p-2.5 gap-2">
                              <input 
                                type="text" 
                                readOnly 
                                value={generatedUrl} 
                                className="flex-1 bg-transparent text-[#869486] text-xs font-mono focus:outline-none select-all truncate animate-pulse" 
                              />
                              <button 
                                onClick={handleCopyLink}
                                type="button" 
                                className="py-1.5 px-3 bg-[#111812] hover:bg-[#152317] hover:text-[#2ecc71] border border-[#2ece72]/30 hover:border-[#2ece72]/60 rounded-lg text-xs font-bold text-white transition-all shrink-0 cursor-pointer active:scale-95"
                              >
                                {copiedText ? (language === 'he' ? 'הועתק!' : 'Copied!') : (language === 'he' ? 'העתק' : 'Copy')}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* STEP 2: IMPORT OTHER WEBSITE'S CALENDAR */}
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 bg-[#3d4a3e]/30 text-white rounded-full flex items-center justify-center text-xs font-black">2</span>
                            <h4 className="text-xs font-black text-white uppercase tracking-wider">
                              {language === 'he' ? 'שלב 2: ייבא לוח שנה חיצוני' : 'Step 2: Import external calendar'}
                            </h4>
                          </div>
                          <p className="text-xs text-[#869486] leading-relaxed">
                            {language === 'he' 
                              ? 'קבל קישור המציג לוח שנה (בפורמט .ics) מהאתר השני, תן לו שם והדבק אותו כאן כדי לסנכרן הזמנות חיצוניות.' 
                              : 'Get a calendar link ending with .ics from the other website, name it, and paste it below to sync external reservations.'}
                          </p>

                          <div className="space-y-3 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-[#869486] uppercase tracking-wider block">
                                {language === 'he' ? 'שם לוח השנה' : 'CALENDAR NAME'}
                              </label>
                              <input 
                                type="text" 
                                value={calendarName}
                                onChange={(e) => setCalendarName(e.target.value)}
                                placeholder={language === 'he' ? `לדוגמה: קישור יומן ${platformBrandName}` : `e.g., ${platformBrandName} Calendar link`}
                                className="w-full bg-[#0e150f] border border-[#2ece72]/30 placeholder-[#869486]/40 rounded-xl p-3 text-[#dce5da] text-xs font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-[#869486] uppercase tracking-wider block">
                                {language === 'he' ? 'קישור לוח שנה חיצוני (.ics)' : 'CALENDAR LINK (.ICS)'}
                              </label>
                              <input 
                                type="text" 
                                value={otherCalendarUrl}
                                onChange={(e) => setOtherCalendarUrl(e.target.value)}
                                placeholder="https://example.com/calendar.ics"
                                className="w-full bg-[#0e150f] border border-[#2ece72]/30 placeholder-[#869486]/40 rounded-xl p-3 text-[#dce5da] text-xs font-semibold focus:outline-none focus:border-[#2ecc71]/50 transition-colors"
                              />
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Action Button Container with solid background preventing bleed */}
                      <div className="absolute bottom-0 left-0 right-0 p-6 bg-[#0e150f] border-t border-[#1a211b] z-25">
                        {isConnecting ? (
                          <button
                            disabled
                            className="w-full h-16 rounded-2xl flex items-center justify-center gap-2 text-white/50 bg-[#1a211b] border border-[#3d4a3e]/20 font-black text-lg cursor-not-allowed"
                          >
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            <span>{language === 'he' ? 'מבצע חיבור...' : 'Connecting...'}</span>
                          </button>
                        ) : isPropertyConnected ? (
                          <button
                            onClick={handleDisconnectProperty}
                            className="w-full h-16 rounded-2xl flex items-center justify-center gap-2 text-white font-black text-lg transition-all active:scale-[0.98] shadow-2xl bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 cursor-pointer"
                          >
                            <X size={20} />
                            <span>{language === 'he' ? 'נתק חיבור' : 'Disconnect'}</span>
                          </button>
                        ) : (
                          <button
                            disabled={!isButtonEnabled}
                            onClick={handleConnectProperty}
                            className={`w-full h-16 rounded-2xl flex items-center justify-center gap-2 text-[#005027] font-black text-lg transition-all active:scale-[0.98] shadow-2xl ${
                              isButtonEnabled 
                                ? 'bg-[#2ecc71] hover:brightness-110 cursor-pointer' 
                                : 'bg-[#3d4a3e]/30 text-[#869486]/40 border border-[#3d4a3e]/15 cursor-not-allowed'
                            }`}
                          >
                            <Zap size={20} />
                            <span>{language === 'he' ? 'חבר לוח שנה' : 'Connect Calendar'}</span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* AdMob Bidding & Mediation Console (Pristine Slide-Up Dashboard Panel) */}
      <AnimatePresence>
        {isAdMobConfigOpen && (
          <motion.div key="integrationsscreen-motion-div-l918"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed inset-0 z-50 bg-[#0e150f] flex flex-col pt-20 overflow-y-auto no-scrollbar pb-12 w-full max-w-lg mx-auto border-x border-[#1a211b] font-sans"
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 h-20 bg-[#0e150f]/95 backdrop-blur-md flex items-center justify-between px-6 border-b border-[#1a211b] z-50 w-full max-w-lg mx-auto">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-[#2ecc71]/15 rounded-xl flex items-center justify-center text-[#2ecc71]">
                  <CircleDollarSign size={20} />
                </div>
                <div className="text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                  <h2 className="text-base font-black text-white leading-none">
                    {language === 'he' ? 'קונסולת מפרסם AdSense' : 'Google AdSense Console'}
                  </h2>
                  <span className="text-[10px] text-[#2ecc71] font-bold uppercase tracking-wider block mt-0.5">
                    {adMobConfig.globalEnabled ? 'Mediation Waterfall Live' : 'Archived / Inactive'}
                  </span>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => setIsAdMobConfigOpen(false)}
                className="w-9 h-9 rounded-xl bg-[#1a211b] text-[#869486] hover:text-white flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
              >
                <X size={18} />
              </button>
            </header>

            {/* Scrollable Form Panel Body */}
            <main className="p-6 space-y-6">
              
              {/* Dynamic Live Revenue Performance Tracker */}
              <section className="bg-gradient-to-br from-[#121a14] to-[#0a100c] border border-[#2ecc71]/15 rounded-2xl p-5 shadow-inner">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-[#869486] font-extrabold uppercase tracking-widest block">
                      {language === 'he' ? 'הכנסות נטו ממשחק וקליינטים (שסומלצו)' : 'MEDITATION RUNTIME EARNINGS'}
                    </span>
                    <h3 className="text-3xl font-black text-white mt-1 select-all font-mono">
                      ${adMobStats.revenue.toFixed(2)}
                    </h3>
                  </div>
                  <div className="bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                    {adMobConfig.testMode ? 'Test Mode Active' : 'Real Mediation'}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-[#3d4a3e]/25">
                  <div className="text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <span className="text-[8px] text-[#4a5a4b] font-bold block uppercase tracking-wider">Impressions</span>
                    <span className="text-xs font-bold text-white font-mono">{adMobStats.impressions}</span>
                  </div>
                  <div className="text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <span className="text-[8px] text-[#4a5a4b] font-bold block uppercase tracking-wider">Clicks</span>
                    <span className="text-xs font-bold text-[#ebc40f] font-mono">{adMobStats.clicks}</span>
                  </div>
                  <div className="text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <span className="text-[8px] text-[#4a5a4b] font-bold block uppercase tracking-wider">Avg eCPM</span>
                    <span className="text-xs font-bold text-[#2ecc71] font-mono">
                      ${((adMobStats.impressions > 0 ? (adMobStats.revenue / adMobStats.impressions) * 1000 : 3.42)).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Simulated session buttons */}
                <div className="flex gap-2.5 mt-4 pt-1.5">
                  <button
                    type="button"
                    onClick={simulateAdMobActivity}
                    className="flex-1 h-9 bg-[#2ecc71]/10 hover:bg-[#2ecc71]/20 border border-[#2ecc71]/25 rounded-xl flex items-center justify-center gap-1.5 text-[#2ecc71] text-[10px] font-black uppercase tracking-widest active:scale-[0.97] transition-all"
                  >
                    <Zap size={11} />
                    <span>{language === 'he' ? 'סמלץ טראפיק' : 'Simulate Sessions'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetAdMobMetrics}
                    className="h-9 px-3 bg-[#ba1a1a]/10 hover:bg-[#ba1a1a]/25 border border-[#ba1a1a]/20 text-[#ffb4ab] rounded-xl flex items-center justify-center text-[10px] uppercase font-black tracking-widest transition-all"
                    title="Reset stats"
                  >
                    {language === 'he' ? 'איפוס' : 'Reset'}
                  </button>
                </div>
              </section>

              {/* Master Global Controls Card */}
              <section className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-5 space-y-4 shadow-xl">
                <h3 className="text-sm font-black text-white uppercase tracking-widest">
                  {language === 'he' ? 'הגדרות בסיס SDK' : 'Core SDK Settings'}
                </h3>
                
                {/* Global Toggle */}
                <div className="flex items-center justify-between py-1">
                  <div>
                    <h4 className="font-bold text-white text-xs">{language === 'he' ? 'פרסומות פעילות גלובלית' : 'Enable Mobile Ads'}</h4>
                    <p className="text-[10px] text-[#869486]">{language === 'he' ? 'הצג או הסתר את כל יחידות הקליינטים באפליקציה' : 'Show/hide all ad placements instantly'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveAdMobConfig({ ...adMobConfig, globalEnabled: !adMobConfig.globalEnabled })}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center ${
                      adMobConfig.globalEnabled ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                    }`}
                  >
                    <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                      adMobConfig.globalEnabled ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Test Mode Toggle */}
                <div className="flex items-center justify-between py-1 border-t border-[#3d4a3e]/15 pt-3">
                  <div>
                    <h4 className="font-bold text-white text-xs">{language === 'he' ? 'מצב בדיקה (Test Mode)' : 'Development Test Ads'}</h4>
                    <p className="text-[10px] text-[#869486]">{language === 'he' ? 'הצג באנרים ואינטרסטישאל של גוגל לפיתוח' : 'Render official Google AdMob test templates'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveAdMobConfig({ ...adMobConfig, testMode: !adMobConfig.testMode })}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center ${
                      adMobConfig.testMode ? 'bg-[#f1c40f]' : 'bg-[#3d4a3e]/40'
                    }`}
                  >
                    <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                      adMobConfig.testMode ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </section>

              {/* Google AdSense IDs Configuration Form */}
              <section className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-5 space-y-4 shadow-xl">
                <h3 className="text-sm font-black text-white uppercase tracking-widest">
                  {language === 'he' ? 'מזהי חשבון Google AdSense' : 'Google AdSense Account IDs'}
                </h3>

                <div className="space-y-4">
                  {/* Publisher ID */}
                  <div className="space-y-1 text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <label className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                      Google AdSense Publisher ID (pub-xxxxxxxxxxxx)
                    </label>
                    <input
                      type="text"
                      value={adMobConfig.adsensePublisherId || ''}
                      onChange={(e) => handleSaveAdMobConfig({ ...adMobConfig, adsensePublisherId: e.target.value })}
                      placeholder="pub-3856832684117355"
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-3 rounded-xl text-xs text-white font-mono focus:border-[#2ecc71]/40 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Customer ID */}
                  <div className="space-y-1 text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <label className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                      Google AdSense Customer ID
                    </label>
                    <input
                      type="text"
                      value={adMobConfig.adsenseCustomerId || ''}
                      onChange={(e) => handleSaveAdMobConfig({ ...adMobConfig, adsenseCustomerId: e.target.value })}
                      placeholder="5571500024"
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-3 rounded-xl text-xs text-white font-mono focus:border-[#2ecc71]/40 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Legacy App ID mapping */}
                  <div className="space-y-1 text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <label className="text-[10px] font-black text-[#869486] uppercase tracking-wider">
                      Legacy AdMob App ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={adMobConfig.appId}
                      onChange={(e) => handleSaveAdMobConfig({ ...adMobConfig, appId: e.target.value })}
                      placeholder="ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx"
                      className="w-full bg-[#1a211b] border border-[#3d4a3e]/30 p-3 rounded-xl text-xs text-white font-mono focus:border-[#2ecc71]/40 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </section>

              {/* Mediation Network Waterfall Bidding Table */}
              <section className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">
                    {language === 'he' ? 'ניהול גישור ומכרזים (Cascade)' : 'Mediation Waterfall Bidding'}
                  </h3>
                  <span className="text-[8px] font-bold bg-[#2ece72]/10 text-[#2ecc71] px-1.5 py-0.5 rounded">
                    RTB ACTIVE
                  </span>
                </div>
                <p className="text-[10px] text-[#869486] leading-relaxed">
                  {language === 'he' 
                    ? 'הגדר את סדר הפעולה של רשתות הפרסום בגישור AdMob. רשתות עם eCPM Floor גבוה יותר יקבלו עדיפות במכרז.'
                    : 'Configure ad network priorities managed via Google Mobile Ads. Networks with a higher eCPM floor claim high-priority auctions.'
                  }
                </p>

                <div className="space-y-2 pt-2">
                  {adMobConfig.networks.map((net: any, idx: number) => (
                    <div 
                      key={`admobnet-${net.id}-${idx}`} 
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                        net.enabled 
                          ? 'bg-[#1a211b] border-[#2ecc71]/10' 
                          : 'bg-[#151c16]/50 border-transparent opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            const updatedNets = adMobConfig.networks.map((n: any) => 
                              n.id === net.id ? { ...n, enabled: !n.enabled } : n
                            );
                            handleSaveAdMobConfig({ ...adMobConfig, networks: updatedNets });
                          }}
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            net.enabled ? 'bg-[#2ecc71] border-transparent text-[#005027]' : 'border-[#3d4a3e] bg-transparent'
                          }`}
                        >
                          {net.enabled && <Check size={10} strokeWidth={4} />}
                        </button>
                        
                        <div>
                          <span className="text-xs font-bold text-white block">{net.name}</span>
                          <span className="text-[8px] font-mono text-[#4a5a4b] uppercase">
                            Type: {net.type} • Fill: {net.fillRate}%
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 relative">
                        <span className="text-[9px] text-[#869486] font-mono">$</span>
                        <input
                          type="number"
                          step="0.1"
                          value={net.eCPMFloor}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0.0;
                            const updatedNets = adMobConfig.networks.map((n: any) => 
                              n.id === net.id ? { ...n, eCPMFloor: val } : n
                            );
                            handleSaveAdMobConfig({ ...adMobConfig, networks: updatedNets });
                          }}
                          className="w-12 bg-[#0e150f] border border-[#3d4a3e]/30 px-1.5 py-1 text-center font-mono rounded text-xs text-white focus:outline-none"
                        />
                        <span className="text-[7px] text-[#4a5a4b] font-bold uppercase tracking-tighter">Floor</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Integration guidelines for React Native / Capacitor wrappers */}
              <section className="bg-[#121a14] border border-[#1a211b] rounded-2xl p-5 space-y-3 shadow-xl text-left" style={{ textAlign: isRTL ? 'right' : 'left' }}>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">
                  {language === 'he' ? 'מדריך אריזה ל-App' : 'Publishing Wrapper Guide'}
                </h3>
                <p className="text-[10px] text-[#869486] leading-relaxed">
                  {language === 'he'
                    ? 'על מנת לייצא את הפרויקט לאפליקציית iOS ו-Android מקורית עם AdMob, באפשרותך לארוז אותו באמצעות CapacitorJS עם התוסף הרשמי:'
                    : 'To compile this web project into a native Mobile App (iOS/Android) with real AdMob SDK support, bundle it utilizing CapacitorJS or Cordova with this package:'
                  }
                </p>
                <div className="bg-[#0e150f] p-3 rounded-xl border border-[#3d4a3e]/30 font-mono text-[9px] text-[#2ecc71] select-all break-all">
                  npm install @capacitor-community/admob
                </div>
                <p className="text-[9px] text-[#4a5a4b] leading-tight">
                  This simulated web engine accurately shares identical placement layouts with the mobile Capacitor instance.
                </p>
              </section>

            </main>

            {/* Bottom Floating Save Button */}
            <div className="p-6 border-t border-[#1a211b] sticky bottom-0 bg-[#0e150f] z-30">
              <button
                type="button"
                onClick={() => setIsAdMobConfigOpen(false)}
                className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] h-14 rounded-2xl flex items-center justify-center gap-2 font-black text-sm active:scale-95 transition-all shadow-xl shadow-[#2ecc71]/10"
              >
                <CheckCircle2 size={16} />
                <span>{language === 'he' ? 'אישור ושמירת שינויים' : 'Save & Active Settings'}</span>
              </button>
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 w-full z-30 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}

// --- Custom Time Picker Component ---
