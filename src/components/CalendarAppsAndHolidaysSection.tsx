import React, { useState, useRef, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Upload,
  Link2,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  Check,
  X,
  Search,
  ChevronDown,
  Globe,
  Cpu,
  Key,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Power,
  Sparkles,
  FileText,
} from 'lucide-react';
import {
  ExternalCalendarConnectionMode,
  ExternalCalendarProvider,
  ExternalCalendarSource,
  HolidayCountryConfig,
} from '../types';
import { useLanguage } from '../lib/LanguageContext';
import { getCalendarStrings } from '../lib/calendarI18n';
import {
  fetchExternalICalFeed,
  HOLIDAY_COUNTRIES,
  MAX_EXTERNAL_CALENDARS,
  MAX_HOLIDAY_COUNTRIES,
  parseAndValidateICal,
  pickNextCalendarColor,
  verifyExternalAppConnection,
} from '../lib/externalCalendarService';

interface CalendarAppsAndHolidaysSectionProps {
  externalCalendars: ExternalCalendarSource[];
  holidayCountries: HolidayCountryConfig[];
  onUpdateExternalCalendars: (calendars: ExternalCalendarSource[]) => void;
  onUpdateHolidayCountries: (countries: HolidayCountryConfig[]) => void;
  compact?: boolean;
  highlightCalendarApps?: boolean;
}

interface AppProviderMeta {
  id: 'google_calendar' | 'microsoft_outlook' | 'apple_icloud' | 'notion_calendar';
  name: string;
  accent: string;
  badgeBg: string;
  supportsMcp: boolean;
  supportsApiKey: boolean;
  defaultMcpPlaceholder: string;
  defaultIcalPlaceholder: string;
}

const CALENDAR_APP_PROVIDERS: AppProviderMeta[] = [
  {
    id: 'google_calendar',
    name: 'Google Calendar',
    accent: '#4285f4',
    badgeBg: 'bg-[#4285f4]/12 border-[#4285f4]/30 text-[#4285f4]',
    supportsMcp: true,
    supportsApiKey: true,
    defaultMcpPlaceholder: 'https://mcp.google-calendar.example.com/sse',
    defaultIcalPlaceholder: 'https://calendar.google.com/calendar/ical/.../basic.ics',
  },
  {
    id: 'microsoft_outlook',
    name: 'Microsoft Outlook (Microsoft 365)',
    accent: '#0078d4',
    badgeBg: 'bg-[#0078d4]/12 border-[#0078d4]/30 text-[#0078d4]',
    supportsMcp: true,
    supportsApiKey: true,
    defaultMcpPlaceholder: 'https://mcp.microsoft365.example.com/calendar',
    defaultIcalPlaceholder: 'https://outlook.office365.com/owa/calendar/.../calendar.ics',
  },
  {
    id: 'apple_icloud',
    name: 'Apple Calendar (iCloud)',
    accent: '#ff3b30',
    badgeBg: 'bg-[#ff3b30]/12 border-[#ff3b30]/30 text-[#ff3b30]',
    supportsMcp: false,
    supportsApiKey: true,
    defaultMcpPlaceholder: '',
    defaultIcalPlaceholder: 'webcal://p01-caldav.icloud.com/published/2/...',
  },
  {
    id: 'notion_calendar',
    name: 'Notion Calendar',
    accent: '#a855f7',
    badgeBg: 'bg-[#a855f7]/12 border-[#a855f7]/30 text-[#a855f7]',
    supportsMcp: true,
    supportsApiKey: true,
    defaultMcpPlaceholder: 'https://mcp.notion.com/calendar',
    defaultIcalPlaceholder: 'https://calendar.notion.so/ical/.../feed.ics',
  },
];

export const CalendarAppsAndHolidaysSection: React.FC<CalendarAppsAndHolidaysSectionProps> = ({
  externalCalendars,
  holidayCountries,
  onUpdateExternalCalendars,
  onUpdateHolidayCountries,
  compact = false,
  highlightCalendarApps = false,
}) => {
  const { language, isRTL, theme } = useLanguage();
  const isLight = theme === 'light';
  const cs = useMemo(() => getCalendarStrings(language), [language]);
  const s = cs.sync;

  // Quick iCal URL & File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [quickIcalUrl, setQuickIcalUrl] = useState('');
  const [quickSyncing, setQuickSyncing] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  // App Connection Modal state
  const [modalProvider, setModalProvider] = useState<AppProviderMeta | null>(null);
  const [connMode, setConnMode] = useState<'mcp' | 'api_key' | 'ical_url'>('mcp');
  const [connName, setConnName] = useState('');
  const [connUrl, setConnUrl] = useState('');
  const [connApiKey, setConnApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Public Holidays & Observances state (draft selection until user clicks Apply)
  const [draftCountryCodes, setDraftCountryCodes] = useState<string[]>(() =>
    holidayCountries.map((c) => c.code)
  );
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [holidayFeedback, setHolidayFeedback] = useState<string | null>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftCountryCodes(holidayCountries.map((c) => c.code));
  }, [holidayCountries]);

  useEffect(() => {
    if (!countryDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target as Node)
      ) {
        setCountryDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCountryDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [countryDropdownOpen]);

  const isAtCalendarLimit = externalCalendars.length >= MAX_EXTERNAL_CALENDARS;

  const showTempFeedback = (type: 'success' | 'error', message: string) => {
    setStatusFeedback({ type, message });
    window.setTimeout(() => {
      setStatusFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  // ── Upload .ics file handler ───────────────────────────────────────────────

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (isAtCalendarLimit) {
      showTempFeedback('error', s.limitReachedWarning);
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      showTempFeedback('error', 'iCal file exceeds the 3MB size limit.');
      return;
    }

    try {
      const rawText = await file.text();
      const baseName = file.name.replace(/\.(ics|ical|ifb|icalendar)$/i, '') || 'Imported iCal';
      const parsed = parseAndValidateICal(rawText, baseName);
      if (!parsed.valid) {
        showTempFeedback('error', parsed.error || s.invalidIcalError);
        return;
      }

      const newCal: ExternalCalendarSource = {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: parsed.calendarName || baseName,
        provider: 'ical_file',
        connectionMode: 'ical_file',
        fileName: file.name,
        color: pickNextCalendarColor(externalCalendars),
        enabled: true,
        visible: true,
        lastSyncedAt: new Date().toISOString(),
        events: parsed.events,
      };

      onUpdateExternalCalendars([...externalCalendars, newCal]);
      showTempFeedback(
        'success',
        `${s.importSuccess} (${s.eventsCount.replace('{count}', String(parsed.events.length))})`
      );
    } catch {
      showTempFeedback('error', s.invalidIcalError);
    }
  };

  // ── Quick iCal URL sync handler ────────────────────────────────────────────

  const handleAddQuickIcalUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = quickIcalUrl.trim();
    if (!url) return;
    if (isAtCalendarLimit) {
      showTempFeedback('error', s.limitReachedWarning);
      return;
    }

    setQuickSyncing(true);
    setStatusFeedback(null);
    try {
      const result = await fetchExternalICalFeed(url);
      if (!result.valid) {
        showTempFeedback('error', result.error || s.invalidIcalError);
        return;
      }

      const newCal: ExternalCalendarSource = {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: result.calendarName || 'External iCal',
        provider: 'ical_url',
        connectionMode: 'ical_url',
        sourceUrl: url,
        color: pickNextCalendarColor(externalCalendars),
        enabled: true,
        visible: true,
        lastSyncedAt: new Date().toISOString(),
        events: result.events,
      };

      onUpdateExternalCalendars([...externalCalendars, newCal]);
      setQuickIcalUrl('');
      showTempFeedback(
        'success',
        `${s.importSuccess} (${s.eventsCount.replace('{count}', String(result.events.length))})`
      );
    } catch {
      showTempFeedback('error', s.invalidIcalError);
    } finally {
      setQuickSyncing(false);
    }
  };

  // ── Connected Calendar actions ─────────────────────────────────────────────

  const handleToggleEnabled = (id: string) => {
    onUpdateExternalCalendars(
      externalCalendars.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const handleToggleVisible = (id: string) => {
    onUpdateExternalCalendars(
      externalCalendars.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c))
    );
  };

  const handleDeleteCalendar = (id: string) => {
    onUpdateExternalCalendars(externalCalendars.filter((c) => c.id !== id));
  };

  const handleRefreshUrlCalendar = async (cal: ExternalCalendarSource) => {
    if (!cal.sourceUrl) return;
    setRefreshingId(cal.id);
    try {
      const result = await fetchExternalICalFeed(cal.sourceUrl);
      if (result.valid) {
        onUpdateExternalCalendars(
          externalCalendars.map((c) =>
            c.id === cal.id
              ? {
                  ...c,
                  events: result.events,
                  lastSyncedAt: new Date().toISOString(),
                }
              : c
          )
        );
        showTempFeedback(
          'success',
          `${cal.name}: ${s.eventsCount.replace('{count}', String(result.events.length))}`
        );
      } else {
        showTempFeedback('error', result.error || s.invalidIcalError);
      }
    } finally {
      setRefreshingId(null);
    }
  };

  // ── App Connection Modal handlers ──────────────────────────────────────────

  const openProviderModal = (provider: AppProviderMeta) => {
    if (isAtCalendarLimit) {
      showTempFeedback('error', s.limitReachedWarning);
      return;
    }
    setModalProvider(provider);
    setConnMode(provider.supportsMcp ? 'mcp' : 'ical_url');
    setConnName(provider.name);
    setConnUrl('');
    setConnApiKey('');
    setShowApiKey(false);
    setModalError(null);
  };

  const handleSubmitProviderModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalProvider) return;
    if (isAtCalendarLimit) {
      setModalError(s.limitReachedWarning);
      return;
    }

    setModalSubmitting(true);
    setModalError(null);
    try {
      const result = await verifyExternalAppConnection({
        provider: modalProvider.id,
        mode: connMode,
        url: connMode === 'mcp' || connMode === 'ical_url' ? connUrl : undefined,
        apiKey: connMode === 'api_key' || (connMode === 'mcp' && connApiKey.trim()) ? connApiKey : undefined,
      });

      if (!result.success) {
        setModalError(result.error || 'Connection verification failed.');
        return;
      }

      const newCal: ExternalCalendarSource = {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: connName.trim() || result.calendarName || modalProvider.name,
        provider: modalProvider.id,
        connectionMode: connMode,
        sourceUrl: connMode === 'ical_url' ? connUrl.trim() : undefined,
        mcpServerUrl: connMode === 'mcp' ? connUrl.trim() : undefined,
        hasApiKey: connMode === 'api_key' || Boolean(connApiKey.trim()),
        color: pickNextCalendarColor(externalCalendars),
        enabled: true,
        visible: true,
        lastSyncedAt: new Date().toISOString(),
        events: result.events || [],
      };

      onUpdateExternalCalendars([...externalCalendars, newCal]);
      setModalProvider(null);
      showTempFeedback('success', `${newCal.name} — ${s.importSuccess}`);
    } catch {
      setModalError('Connection verification failed.');
    } finally {
      setModalSubmitting(false);
    }
  };

  // ── Public Holidays handlers ───────────────────────────────────────────────

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return HOLIDAY_COUNTRIES;
    return HOLIDAY_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countryQuery]);

  const toggleDraftCountry = (code: string) => {
    setDraftCountryCodes((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= MAX_HOLIDAY_COUNTRIES) {
        return prev;
      }
      return [...prev, code];
    });
  };

  const handleRemoveAppliedCountry = (code: string) => {
    const nextCodes = draftCountryCodes.filter((c) => c !== code);
    setDraftCountryCodes(nextCodes);
    // Immediately sync removal if it was already applied so Calendar reflects deletion right away
    if (holidayCountries.some((c) => c.code === code)) {
      onUpdateHolidayCountries(holidayCountries.filter((c) => c.code !== code));
    }
  };

  const handleApplyHolidayCountries = () => {
    const existingMap = new Map<string, HolidayCountryConfig>();
    holidayCountries.forEach((hc) => existingMap.set(hc.code, hc));

    const nextConfigs: HolidayCountryConfig[] = draftCountryCodes
      .slice(0, MAX_HOLIDAY_COUNTRIES)
      .map((code) => {
        const prev = existingMap.get(code);
        if (prev) return { ...prev, enabled: true, visible: true };
        const meta = HOLIDAY_COUNTRIES.find((c) => c.code === code);
        return {
          code,
          name: meta?.name || code,
          flag: meta?.flag || '🏳️',
          enabled: true,
          visible: true,
        };
      });

    onUpdateHolidayCountries(nextConfigs);
    setCountryDropdownOpen(false);
    setHolidayFeedback(
      nextConfigs.length > 0 ? s.appliedSuccess : s.noCountriesSelected
    );
    window.setTimeout(() => setHolidayFeedback(null), 3500);
  };

  const hasDraftHolidayChanges = useMemo(() => {
    const appliedSorted = [...holidayCountries.map((c) => c.code)].sort().join(',');
    const draftSorted = [...draftCountryCodes].sort().join(',');
    return appliedSorted !== draftSorted;
  }, [holidayCountries, draftCountryCodes]);

  const getProviderDesc = (id: AppProviderMeta['id']) => {
    switch (id) {
      case 'google_calendar':
        return s.googleCalendarDesc;
      case 'microsoft_outlook':
        return s.outlookCalendarDesc;
      case 'apple_icloud':
        return s.appleCalendarDesc;
      case 'notion_calendar':
        return s.notionCalendarDesc;
    }
  };

  const getModeLabel = (mode: ExternalCalendarConnectionMode) => {
    switch (mode) {
      case 'mcp':
        return s.modeMcp;
      case 'api_key':
        return s.modeApiKey;
      case 'ical_url':
        return s.modeIcalUrl;
      case 'ical_file':
        return s.modeIcalFile;
    }
  };

  const getProviderCount = (providerId: ExternalCalendarProvider) =>
    externalCalendars.filter((c) => c.provider === providerId && c.enabled).length;

  // Theme helper classes
  const subCardBg = isLight
    ? 'bg-[#f8fbf8] border-[#d6e2d8]'
    : 'bg-[#111812] border-[#263529]';
  const inputBg = isLight
    ? 'bg-white border-[#cfdcd1] text-[#0f1811] placeholder-[#758777] focus:border-[#2ece72]'
    : 'bg-[#0b100c] border-[#263529] text-white placeholder-[#687a6b] focus:border-[#2ece72]';
  const mutedText = isLight ? 'text-[#556857]' : 'text-[#869486]';
  const headingText = isLight ? 'text-[#0f1811]' : 'text-white';
  const dividerClass = isLight ? 'border-[#e0e9e1]' : 'border-[#212f24]';

  return (
    <div className="space-y-8">
      {/* ── SUBSECTION 2: CALENDAR APPS ── */}
      <div
        id="calendar-apps-subsection"
        className={`pt-7 border-t ${dividerClass} space-y-5 rounded-2xl transition-all duration-500 ${
          highlightCalendarApps
            ? 'ring-2 ring-[#2ece72] ring-offset-4 ring-offset-transparent p-4 -mx-4'
            : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={`text-base sm:text-lg font-extrabold tracking-tight ${headingText}`}>
              {s.calendarAppsTitle}
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1 ${mutedText}`}>
              {s.calendarAppsSubtitle}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
              isAtCalendarLimit
                ? 'bg-amber-500/15 border-amber-500/35 text-amber-500'
                : 'bg-[#2ece72]/12 border-[#2ece72]/30 text-[#2ece72]'
            }`}
          >
            <Calendar size={13} />
            {s.calendarsLimitBadge
              .replace('{count}', String(externalCalendars.length))
              .replace('{max}', String(MAX_EXTERNAL_CALENDARS))}
          </span>
        </div>

        {/* Status Feedback Banner */}
        {statusFeedback && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold ${
              statusFeedback.type === 'success'
                ? isLight
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#2ece72]/12 border-[#2ece72]/30 text-[#8ff0b7]'
                : isLight
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-rose-500/12 border-rose-500/30 text-rose-300'
            }`}
          >
            {statusFeedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <AlertCircle size={16} className="shrink-0" />
            )}
            <span className="flex-1">{statusFeedback.message}</span>
          </div>
        )}

        {/* Limit Warning Banner */}
        {isAtCalendarLimit && (
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-semibold ${
              isLight
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            <AlertCircle size={15} className="shrink-0" />
            <span>{s.limitReachedWarning}</span>
          </div>
        )}

        {/* Quick iCal File Upload + iCal URL Sync Bar */}
        <div className={`p-4 sm:p-5 rounded-2xl border ${subCardBg} space-y-4`}>
          <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-3 items-end`}>
            {/* Upload .ics button */}
            <div className={compact ? '' : 'lg:col-span-4'}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".ics,.ical,text/calendar"
                onChange={handleFileSelected}
                className="hidden"
              />
              <button
                type="button"
                disabled={isAtCalendarLimit}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isLight
                    ? 'bg-white border-[#2ece72] text-[#117a3e] hover:bg-[#edf8f1]'
                    : 'bg-[#2ece72]/12 border-[#2ece72]/40 text-[#2ece72] hover:bg-[#2ece72]/20'
                }`}
              >
                <Upload size={16} />
                <span>{s.uploadIcalBtn}</span>
              </button>
            </div>

            {/* Add iCal URL form */}
            <form
              onSubmit={handleAddQuickIcalUrl}
              className={`${compact ? '' : 'lg:col-span-8'} flex flex-col sm:flex-row gap-2`}
            >
              <div className="relative flex-1 min-w-0">
                <Link2
                  size={15}
                  className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} ${mutedText}`}
                />
                <input
                  type="url"
                  value={quickIcalUrl}
                  disabled={isAtCalendarLimit || quickSyncing}
                  onChange={(e) => setQuickIcalUrl(e.target.value)}
                  placeholder={s.addIcalUrlPlaceholder}
                  className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 rounded-xl border text-xs sm:text-sm font-medium outline-none transition-colors disabled:opacity-50 ${inputBg}`}
                />
              </div>
              <button
                type="submit"
                disabled={isAtCalendarLimit || quickSyncing || !quickIcalUrl.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2ece72] text-[#0d140f] text-xs sm:text-sm font-black hover:brightness-105 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                {quickSyncing ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>{s.syncing}</span>
                  </>
                ) : (
                  <span>{s.syncUrlBtn}</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* 4 External Calendar App Provider Cards */}
        <div
          className={`grid grid-cols-1 ${
            compact ? 'gap-3' : 'sm:grid-cols-2 gap-4'
          }`}
        >
          {CALENDAR_APP_PROVIDERS.map((provider) => {
            const connectedCount = getProviderCount(provider.id);
            const isConnected = connectedCount > 0;
            return (
              <div
                key={provider.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${subCardBg} ${
                  isLight
                    ? 'hover:border-[#2ece72]/70'
                    : 'hover:border-[#2ece72]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-black text-sm ${provider.badgeBg}`}
                    >
                      <Calendar size={18} />
                    </div>
                    <div className="min-w-0">
                      <h4 className={`text-sm font-extrabold leading-snug ${headingText}`}>
                        {provider.name}
                      </h4>
                      <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                        {getProviderDesc(provider.id)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {provider.supportsMcp && (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          isLight
                            ? 'bg-white border-[#d6e2d8] text-[#35523b]'
                            : 'bg-white/5 border-white/10 text-[#b4c7b7]'
                        }`}
                      >
                        <Cpu size={10} />
                        MCP
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        isLight
                          ? 'bg-white border-[#d6e2d8] text-[#35523b]'
                          : 'bg-white/5 border-white/10 text-[#b4c7b7]'
                      }`}
                    >
                      <Key size={10} />
                      API
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        isLight
                          ? 'bg-white border-[#d6e2d8] text-[#35523b]'
                          : 'bg-white/5 border-white/10 text-[#b4c7b7]'
                      }`}
                    >
                      <Link2 size={10} />
                      iCal
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isAtCalendarLimit}
                    onClick={() => openProviderModal(provider)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isConnected
                        ? isLight
                          ? 'bg-[#e2f5e9] text-[#0f5c31] border border-[#129c47]/45 hover:bg-[#d1eedc]'
                          : 'bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/35 hover:bg-[#2ece72]/25'
                        : isLight
                        ? 'bg-[#eaf7ef] text-[#0f1811] border border-[#2ece72]/60 hover:bg-[#d7f0e0] hover:border-[#129c47]'
                        : 'bg-[#2ece72] text-[#0d140f] hover:brightness-105'
                    }`}
                  >
                    {isConnected ? `${s.connectedBadge} (${connectedCount})` : s.connectBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Synced External Calendars List */}
        <div className="space-y-2.5">
          <h4 className={`text-xs font-bold uppercase tracking-wider ${mutedText}`}>
            {s.connectedCalendarsHeading}
          </h4>

          {externalCalendars.length === 0 ? (
            <div
              className={`rounded-xl border border-dashed px-4 py-5 text-center text-xs font-medium ${
                isLight
                  ? 'border-[#d2ded4] text-[#617563] bg-[#fafcfa]'
                  : 'border-[#263529] text-[#7a8d7e] bg-[#0e140f]'
              }`}
            >
              {s.noExternalCalendars}
            </div>
          ) : (
            <div className="space-y-2">
              {externalCalendars.map((cal) => (
                <div
                  key={cal.id}
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all ${subCardBg} ${
                    !cal.enabled ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cal.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-bold truncate ${headingText}`}>
                          {cal.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            isLight
                              ? 'bg-white border-[#d6e2d8] text-[#455a48]'
                              : 'bg-white/5 border-white/10 text-[#9db0a0]'
                          }`}
                        >
                          {getModeLabel(cal.connectionMode)}
                        </span>
                        <span className={`text-[11px] font-semibold ${mutedText}`}>
                          {s.eventsCount.replace('{count}', String(cal.events?.length || 0))}
                        </span>
                      </div>
                      {(cal.fileName || cal.sourceUrl || cal.mcpServerUrl) && (
                        <p className={`text-[11px] truncate mt-0.5 max-w-md ${mutedText}`}>
                          {cal.fileName || cal.sourceUrl || cal.mcpServerUrl}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Controls: Enable/Disable, Visibility, Refresh (if URL), Delete */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(cal.id)}
                      title={cal.enabled ? s.enabledLabel : s.disabledLabel}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        cal.enabled
                          ? 'bg-[#2ece72]/15 border-[#2ece72]/35 text-[#2ece72]'
                          : isLight
                          ? 'bg-white border-[#d2ded4] text-[#6d7f6f]'
                          : 'bg-white/5 border-white/10 text-[#7a8b7d]'
                      }`}
                    >
                      <Power size={12} />
                      <span>{cal.enabled ? s.enabledLabel : s.disabledLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleVisible(cal.id)}
                      title={cal.visible ? s.hideLayer : s.showLayer}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-white border-[#d6e2d8] text-[#455a48] hover:border-[#2ece72]'
                          : 'bg-white/5 border-white/10 text-[#a5b8a8] hover:border-[#2ece72]/50'
                      }`}
                    >
                      {cal.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>

                    {cal.sourceUrl && (
                      <button
                        type="button"
                        disabled={refreshingId === cal.id}
                        onClick={() => handleRefreshUrlCalendar(cal)}
                        title={s.resyncBtn}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                          isLight
                            ? 'bg-white border-[#d6e2d8] text-[#455a48] hover:border-[#2ece72]'
                            : 'bg-white/5 border-white/10 text-[#a5b8a8] hover:border-[#2ece72]/50'
                        }`}
                      >
                        <RefreshCw
                          size={14}
                          className={refreshingId === cal.id ? 'animate-spin' : ''}
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteCalendar(cal.id)}
                      title={s.deleteCalendarBtn}
                      className="p-1.5 rounded-lg border border-rose-500/25 text-rose-500 hover:bg-rose-500/12 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── SUBSECTION 3: PUBLIC HOLIDAYS & OBSERVANCES ── */}
      <div className={`pt-7 border-t ${dividerClass} space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={`text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2 ${headingText}`}>
              <Globe size={18} className="text-amber-500 shrink-0" />
              <span>{s.publicHolidaysTitle}</span>
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed mt-1 ${mutedText}`}>
              {s.publicHolidaysSubtitle}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
              draftCountryCodes.length >= MAX_HOLIDAY_COUNTRIES
                ? 'bg-amber-500/15 border-amber-500/35 text-amber-500'
                : isLight
                ? 'bg-[#f1f6f2] border-[#d6e2d8] text-[#3a523e]'
                : 'bg-white/5 border-white/10 text-[#a6b9a9]'
            }`}
          >
            {s.countriesSelectedCount
              .replace('{count}', String(draftCountryCodes.length))
              .replace('{max}', String(MAX_HOLIDAY_COUNTRIES))}
          </span>
        </div>

        {/* Custom Searchable Country Dropdown + Apply Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3">
          <div ref={countryDropdownRef} className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setCountryDropdownOpen((o) => !o)}
              className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white border-[#cfdcd1] text-[#111912] hover:border-[#2ece72]'
                  : 'bg-[#0d130e] border-[#263529] text-[#eef5ef] hover:border-[#2ece72]/60'
              }`}
            >
              <span className="truncate">
                {draftCountryCodes.length === 0
                  ? s.selectCountriesPlaceholder
                  : draftCountryCodes
                      .map((code) => {
                        const c = HOLIDAY_COUNTRIES.find((x) => x.code === code);
                        return c ? `${c.flag} ${c.name}` : code;
                      })
                      .join(', ')}
              </span>
              <ChevronDown
                size={16}
                className={`shrink-0 transition-transform duration-150 ${
                  countryDropdownOpen ? 'rotate-180' : ''
                } ${mutedText}`}
              />
            </button>

            {countryDropdownOpen && (
              <div
                className={`absolute z-50 mt-2 w-full rounded-2xl border shadow-2xl overflow-hidden ${
                  isLight
                    ? 'bg-white border-[#d2ded4]'
                    : 'bg-[#131b14] border-[#29382c]'
                }`}
              >
                {/* Search Box */}
                <div className={`p-2.5 border-b ${dividerClass}`}>
                  <div
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
                      isLight
                        ? 'bg-[#f6f9f6] border-[#d6e2d8]'
                        : 'bg-[#0b100c] border-[#243227]'
                    }`}
                  >
                    <Search size={14} className={mutedText} />
                    <input
                      type="text"
                      value={countryQuery}
                      onChange={(e) => setCountryQuery(e.target.value)}
                      placeholder={s.searchCountriesPlaceholder}
                      className={`w-full bg-transparent text-xs sm:text-sm outline-none ${
                        isLight
                          ? 'text-[#0f1811] placeholder-[#788a7a]'
                          : 'text-white placeholder-[#687a6b]'
                      }`}
                    />
                    {countryQuery && (
                      <button
                        type="button"
                        onClick={() => setCountryQuery('')}
                        className={`${mutedText} hover:text-[#2ece72] cursor-pointer`}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  {draftCountryCodes.length >= MAX_HOLIDAY_COUNTRIES && (
                    <p className="mt-1.5 px-1 text-[11px] font-semibold text-amber-500">
                      {s.maxCountriesHint}
                    </p>
                  )}
                </div>

                {/* Country Options */}
                <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                  {filteredCountries.map((country) => {
                    const isSelected = draftCountryCodes.includes(country.code);
                    const disabled =
                      !isSelected && draftCountryCodes.length >= MAX_HOLIDAY_COUNTRIES;
                    return (
                      <button
                        key={country.code}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleDraftCountry(country.code)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                          disabled
                            ? 'opacity-40 cursor-not-allowed'
                            : 'cursor-pointer'
                        } ${
                          isSelected
                            ? isLight
                              ? 'bg-[#2ece72]/15 text-[#0f5c31]'
                              : 'bg-[#2ece72]/15 text-[#2ece72]'
                            : isLight
                            ? 'text-[#1c281e] hover:bg-[#f2f6f3]'
                            : 'text-[#d9e5db] hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base leading-none">{country.flag}</span>
                          <span className="truncate">{country.name}</span>
                          <span className={`text-[10px] font-bold uppercase ${mutedText}`}>
                            {country.code}
                          </span>
                        </span>
                        {isSelected && (
                          <Check size={15} className="text-[#2ece72] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Apply Button */}
          <button
            type="button"
            onClick={handleApplyHolidayCountries}
            className={`px-6 py-3 rounded-xl text-sm font-black transition-all cursor-pointer shrink-0 ${
              hasDraftHolidayChanges
                ? 'bg-[#2ece72] text-[#0d140f] hover:brightness-105 shadow-md shadow-[#2ece72]/20'
                : isLight
                ? 'bg-[#eaf7ef] text-[#0f1811] border border-[#2ece72]/60 hover:bg-[#d7f0e0] hover:border-[#129c47]'
                : 'bg-[#2ece72] text-[#0d140f] hover:brightness-105'
            }`}
          >
            {s.applyBtn}
          </button>
        </div>

        {/* Selected Country Chips */}
        {draftCountryCodes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {draftCountryCodes.map((code) => {
              const meta = HOLIDAY_COUNTRIES.find((c) => c.code === code);
              const isApplied = holidayCountries.some((c) => c.code === code);
              return (
                <span
                  key={code}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                    isApplied
                      ? isLight
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-amber-500/12 border-amber-400/30 text-amber-200'
                      : isLight
                      ? 'bg-[#f4f7f4] border-[#d2ded4] text-[#354837]'
                      : 'bg-white/5 border-white/15 text-[#cbd8cd]'
                  }`}
                >
                  <span>{meta?.flag || '🏳️'}</span>
                  <span>{meta?.name || code}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAppliedCountry(code)}
                    aria-label={`Remove ${meta?.name || code}`}
                    className="p-0.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {holidayFeedback && (
          <div
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
              isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-[#2ece72]/12 border-[#2ece72]/30 text-[#8ff0b7]'
            }`}
          >
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{holidayFeedback}</span>
          </div>
        )}
      </div>

      {/* ── CONNECT CALENDAR APP MODAL ── */}
      {modalProvider &&
        createPortal(
          <div
            className="fixed inset-0 z-[9990] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => !modalSubmitting && setModalProvider(null)}
          >
            <div
              dir={isRTL ? 'rtl' : 'ltr'}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
                isLight
                  ? 'bg-white border-[#d6e0d7] text-[#101811]'
                  : 'bg-[#121913] border-[#263529] text-white'
              }`}
            >
              {/* Modal Header */}
              <div
                className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${dividerClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${modalProvider.badgeBg}`}
                  >
                    <Calendar size={18} />
                  </div>
                  <h3 className="text-base font-extrabold truncate">
                    {s.connectAppTitle.replace('{app}', modalProvider.name)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalProvider(null)}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    isLight ? 'hover:bg-[#edf3ee]' : 'hover:bg-white/10'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmitProviderModal} className="p-6 space-y-4">
                {/* Connection Method Tabs */}
                <div>
                  <label className={`block text-xs font-bold mb-2 ${mutedText}`}>
                    {s.connectionMethodLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {modalProvider.supportsMcp && (
                      <button
                        type="button"
                        onClick={() => {
                          setConnMode('mcp');
                          setModalError(null);
                        }}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          connMode === 'mcp'
                            ? 'bg-[#2ece72] border-[#2ece72] text-[#0d140f]'
                            : isLight
                            ? 'bg-[#f8fbf8] border-[#d6e2d8] text-[#283a2b] hover:border-[#2ece72]'
                            : 'bg-[#0e140f] border-[#243227] text-[#b4c7b7] hover:border-[#2ece72]/60'
                        }`}
                      >
                        <Cpu size={14} />
                        <span>{s.modeMcp}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setConnMode('api_key');
                        setModalError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        connMode === 'api_key'
                          ? 'bg-[#2ece72] border-[#2ece72] text-[#0d140f]'
                          : isLight
                          ? 'bg-[#f8fbf8] border-[#d6e2d8] text-[#283a2b] hover:border-[#2ece72]'
                          : 'bg-[#0e140f] border-[#243227] text-[#b4c7b7] hover:border-[#2ece72]/60'
                      }`}
                    >
                      <Key size={14} />
                      <span>{s.modeApiKey}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConnMode('ical_url');
                        setModalError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        connMode === 'ical_url'
                          ? 'bg-[#2ece72] border-[#2ece72] text-[#0d140f]'
                          : isLight
                          ? 'bg-[#f8fbf8] border-[#d6e2d8] text-[#283a2b] hover:border-[#2ece72]'
                          : 'bg-[#0e140f] border-[#243227] text-[#b4c7b7] hover:border-[#2ece72]/60'
                      }`}
                    >
                      <Link2 size={14} />
                      <span>{s.modeIcalUrl}</span>
                    </button>
                  </div>
                </div>

                {/* Custom Calendar Name */}
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${mutedText}`}>
                    {s.calendarNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={connName}
                    onChange={(e) => setConnName(e.target.value)}
                    placeholder={s.calendarNamePlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium outline-none ${inputBg}`}
                  />
                </div>

                {/* Mode-Specific Inputs */}
                {connMode === 'mcp' && (
                  <>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${mutedText}`}>
                        {s.mcpUrlLabel}
                      </label>
                      <input
                        type="url"
                        required
                        value={connUrl}
                        onChange={(e) => setConnUrl(e.target.value)}
                        placeholder={modalProvider.defaultMcpPlaceholder || s.mcpUrlPlaceholder}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium outline-none ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${mutedText}`}>
                        {s.mcpTokenOptionalLabel}
                      </label>
                      <div className="relative">
                        <input
                          type={showApiKey ? 'text' : 'password'}
                          autoComplete="off"
                          value={connApiKey}
                          onChange={(e) => setConnApiKey(e.target.value)}
                          placeholder={s.apiKeyPlaceholder}
                          className={`w-full ${isRTL ? 'pl-10 pr-3.5' : 'pr-10 pl-3.5'} py-2.5 rounded-xl border text-sm font-medium outline-none ${inputBg}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowApiKey((v) => !v)}
                          className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-3' : 'right-3'} ${mutedText} cursor-pointer`}
                        >
                          {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                    <p className={`text-[11px] leading-relaxed flex items-start gap-1.5 ${mutedText}`}>
                      <Sparkles size={13} className="text-[#2ece72] shrink-0 mt-0.5" />
                      <span>{s.mcpHint}</span>
                    </p>
                  </>
                )}

                {connMode === 'api_key' && (
                  <>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${mutedText}`}>
                        {s.apiKeyLabel}
                      </label>
                      <div className="relative">
                        <input
                          type={showApiKey ? 'text' : 'password'}
                          required
                          autoComplete="off"
                          value={connApiKey}
                          onChange={(e) => setConnApiKey(e.target.value)}
                          placeholder={s.apiKeyPlaceholder}
                          className={`w-full ${isRTL ? 'pl-10 pr-3.5' : 'pr-10 pl-3.5'} py-2.5 rounded-xl border text-sm font-medium outline-none ${inputBg}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowApiKey((v) => !v)}
                          className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-3' : 'right-3'} ${mutedText} cursor-pointer`}
                        >
                          {showApiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                    <p className={`text-[11px] leading-relaxed flex items-start gap-1.5 ${mutedText}`}>
                      <Key size={13} className="text-[#2ece72] shrink-0 mt-0.5" />
                      <span>{s.apiKeyHint}</span>
                    </p>
                  </>
                )}

                {connMode === 'ical_url' && (
                  <>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${mutedText}`}>
                        {s.icalFeedUrlLabel}
                      </label>
                      <input
                        type="url"
                        required
                        value={connUrl}
                        onChange={(e) => setConnUrl(e.target.value)}
                        placeholder={modalProvider.defaultIcalPlaceholder || s.icalFeedUrlPlaceholder}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium outline-none ${inputBg}`}
                      />
                    </div>
                    <p className={`text-[11px] leading-relaxed flex items-start gap-1.5 ${mutedText}`}>
                      <FileText size={13} className="text-[#2ece72] shrink-0 mt-0.5" />
                      <span>{s.icalUrlHint}</span>
                    </p>
                  </>
                )}

                {modalError && (
                  <div
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
                      isLight
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-rose-500/12 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={modalSubmitting}
                    onClick={() => setModalProvider(null)}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer ${
                      isLight
                        ? 'border-[#d6e2d8] text-[#3a4d3c] hover:bg-[#eff5f0]'
                        : 'border-[#27362a] text-[#a5b8a8] hover:bg-white/5'
                    }`}
                  >
                    {cs.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={modalSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2ece72] text-[#0d140f] text-sm font-black hover:brightness-105 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {modalSubmitting && <RefreshCw size={14} className="animate-spin" />}
                    <span>{modalSubmitting ? s.syncing : s.connectAndSync}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
