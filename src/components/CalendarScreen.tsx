import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  Check,
  X,
  Building2,
  Flag,
  CheckSquare,
  ReceiptText,
  TrendingUp,
  UserCheck,
  CalendarDays,
  Sparkles,
  Trash2,
  ArrowUpRight,
  Clock,
  Info,
  Filter,
  ArrowLeft,
  Settings,
  Upload,
  Link2,
  Eye,
  EyeOff,
  Globe,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  Property,
  Tenant,
  Screen,
  TransitionDirection,
  CalendarItemCategory,
  CalendarCustomItem,
  Bill,
  Milestone,
  MilestoneTask,
  UserProfile,
  ExternalCalendarSource,
  HolidayCountryConfig,
} from '../types';
import { useLanguage } from '../lib/LanguageContext';
import { getCalendarStrings } from '../lib/calendarI18n';
import { logAnalyticsEvent } from '../lib/firebase';
import { useSevenDaysTrial } from '../lib/remoteConfig';
import { checkIsPaidPremiumActive, getTrialStatus } from '../utils/tenantHelpers';
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from '../lib/avatar';
import { getPropertyCurrency } from '../utils/propertyHelpers';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';
import {
  fetchPublicHolidays,
  MAX_EXTERNAL_CALENDARS,
  parseAndValidateICal,
  pickNextCalendarColor,
  PublicHolidayItem,
} from '../lib/externalCalendarService';

export type CalendarViewMode = 'month' | 'week' | 'day';

export interface CalendarNavigateTarget {
  propertyId: string;
  phase: 'planning' | 'work' | 'ready';
  type: 'milestone_reminder' | 'task' | 'bill' | 'tenant';
  id: string;
}

interface CalendarScreenProps {
  properties: Property[];
  tenants: Tenant[];
  userProfile?: UserProfile | null;
  onNavigate: (screen: Screen, direction?: TransitionDirection) => void;
  onUpdateProperty: (updatedProp: Property) => void;
  onSaveTenantSilent: (tenant: Tenant) => void;
  onNavigateToItem: (target: CalendarNavigateTarget) => void;
  onCalendarViewModeChange?: (mode: CalendarViewMode) => void;
  currencySymbol?: string;
  externalCalendars?: ExternalCalendarSource[];
  holidayCountries?: HolidayCountryConfig[];
  onUpdateExternalCalendars?: (calendars: ExternalCalendarSource[]) => void;
  onUpdateHolidayCountries?: (countries: HolidayCountryConfig[]) => void;
  onOpenCalendarIntegrations?: () => void;
}

type CalendarStatusKey =
  | 'completed'
  | 'pending'
  | 'paid'
  | 'overdue'
  | 'scheduled'
  | 'active'
  | 'upcoming'
  | 'past'
  | 'cancelled';

interface CalendarEntry {
  id: string;
  sourceId: string;
  propertyId: string;
  propertyName: string;
  propertyImage: string | null;
  currencySymbol: string;
  category: CalendarItemCategory;
  title: string;
  dateKey: string; // YYYY-MM-DD
  endDateKey?: string;
  status: CalendarStatusKey;
  phase: 'planning' | 'work' | 'ready';
  amount?: number;
  notes?: string;
  navigable: boolean;
  navTarget?: CalendarNavigateTarget;
  customEventId?: string; // present for property.calendarEvents items
  entrySource?: 'native' | 'external' | 'holiday';
  externalCalendarId?: string;
  externalCalendarName?: string;
  externalColor?: string;
  holidayFlag?: string;
  holidayCountryName?: string;
  location?: string;
}

type ViewMode = CalendarViewMode;

const CALENDAR_VIEW_STORAGE_KEY = 'keycollect_calendar_view_mode';

function isValidViewMode(v: unknown): v is CalendarViewMode {
  return v === 'month' || v === 'week' || v === 'day';
}

// ── Date Helpers (timezone-safe YYYY-MM-DD keys) ─────────────────────────────

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function dateFromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

function parseFlexibleDateKey(raw: unknown): string | null {
  if (!raw) return null;
  if (raw instanceof Date) {
    return isNaN(raw.getTime()) ? null : toDateKey(raw);
  }
  if (typeof raw === 'object' && raw !== null) {
    const anyRaw = raw as { toDate?: () => Date; seconds?: number };
    if (typeof anyRaw.toDate === 'function') {
      const dt = anyRaw.toDate();
      return isNaN(dt.getTime()) ? null : toDateKey(dt);
    }
    if (typeof anyRaw.seconds === 'number') {
      const dt = new Date(anyRaw.seconds * 1000);
      return isNaN(dt.getTime()) ? null : toDateKey(dt);
    }
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    // ISO / YYYY-MM-DD prefix
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      return `${isoMatch[1]}-${pad2(Number(isoMatch[2]))}-${pad2(Number(isoMatch[3]))}`;
    }
    // DD/MM/YYYY or MM/DD/YYYY
    const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
      const a = Number(slashMatch[1]);
      const b = Number(slashMatch[2]);
      const y = Number(slashMatch[3]);
      // If first part > 12 it must be DD/MM/YYYY
      if (a > 12) {
        return `${y}-${pad2(b)}-${pad2(a)}`;
      }
      return `${y}-${pad2(a)}-${pad2(b)}`;
    }
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return toDateKey(parsed);
    }
  }
  return null;
}

function formatDisplayDate(dateKey: string, locale: string): string {
  try {
    return dateFromKey(dateKey).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateKey;
  }
}

function addDaysToKey(dateKey: string, days: number): string {
  const dt = dateFromKey(dateKey);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
}

function getPropertyCurrentPhase(prop: Property): 'planning' | 'work' | 'ready' {
  if (prop.status === 'ready') return 'ready';
  if (prop.status === 'work') return 'work';
  return 'planning';
}

interface MilestoneAvailability {
  allowed: boolean;
  targetPhase: 'planning' | 'work';
  reason?: 'no_history' | 'outside_window' | 'within_window';
  windowStart?: string;
  windowEnd?: string;
}

function getMilestoneAvailability(
  prop: Property | undefined,
  chosenDateKey: string
): MilestoneAvailability {
  if (!prop) {
    return { allowed: false, targetPhase: 'planning', reason: 'no_history' };
  }
  const currentPhase = getPropertyCurrentPhase(prop);
  if (currentPhase === 'planning' || currentPhase === 'work') {
    return { allowed: true, targetPhase: currentPhase };
  }

  // Property is currently in 'ready' phase — check if it has prior PLAN / WORK history
  const hist = prop.phaseHistory;
  const planStart = parseFlexibleDateKey(hist?.planningStart);
  const planEnd = parseFlexibleDateKey(hist?.planningEnd);
  const workStart = parseFlexibleDateKey(hist?.workStart);
  const workEnd = parseFlexibleDateKey(hist?.workEnd);
  const readyStart = parseFlexibleDateKey(hist?.readyStart);
  const createdKey = parseFlexibleDateKey(prop.createdAt);

  const planDates: string[] = [];
  const workDates: string[] = [];

  if (planStart) planDates.push(planStart);
  if (planEnd) planDates.push(planEnd);
  if (workStart) workDates.push(workStart);
  if (workEnd) workDates.push(workEnd);

  (prop.milestones || []).forEach((m) => {
    const dk = parseFlexibleDateKey(m.date);
    if (!dk) return;
    if (m.phase === 'work') workDates.push(dk);
    else if (m.phase === 'planning' || !m.phase) planDates.push(dk);
  });

  (prop.tasks || []).forEach((t) => {
    const dk = parseFlexibleDateKey(t.dueDate || t.reminderDate);
    if (!dk) return;
    if (t.phase === 'planning') planDates.push(dk);
    else if (t.phase === 'work') workDates.push(dk);
  });

  (prop.bills || []).forEach((b) => {
    const dk = parseFlexibleDateKey(b.date);
    if (!dk) return;
    if (b.phase === 'planning') planDates.push(dk);
    else if (b.phase === 'work') workDates.push(dk);
  });

  const allPriorDates = [...planDates, ...workDates];
  if (allPriorDates.length === 0) {
    return { allowed: false, targetPhase: 'planning', reason: 'no_history' };
  }

  // Build inclusive [windowStart, windowEnd] range for the prior PLAN/WORK period
  const startCandidates = [...allPriorDates];
  if (createdKey && allPriorDates.some((d) => createdKey <= d)) {
    startCandidates.push(createdKey);
  }
  const endCandidates = [...allPriorDates];
  if (readyStart) {
    endCandidates.push(readyStart);
  }

  startCandidates.sort();
  endCandidates.sort();

  const windowStart = startCandidates[0];
  const windowEnd = endCandidates[endCandidates.length - 1];

  if (chosenDateKey >= windowStart && chosenDateKey <= windowEnd) {
    // Decide whether the chosen date belongs to 'planning' or 'work'
    let targetPhase: 'planning' | 'work' = workDates.length > 0 ? 'work' : 'planning';
    if (planEnd && chosenDateKey <= planEnd) {
      targetPhase = 'planning';
    } else if (workStart && chosenDateKey < workStart) {
      targetPhase = 'planning';
    } else if (workStart && chosenDateKey >= workStart) {
      targetPhase = 'work';
    } else if (planDates.length > 0 && workDates.length === 0) {
      targetPhase = 'planning';
    }
    return {
      allowed: true,
      targetPhase,
      reason: 'within_window',
      windowStart,
      windowEnd,
    };
  }

  return {
    allowed: false,
    targetPhase: workDates.length > 0 ? 'work' : 'planning',
    reason: 'outside_window',
    windowStart,
    windowEnd,
  };
}

// ── Category Visual Styles ───────────────────────────────────────────────────

interface CategoryStyle {
  dot: string;
  chipDark: string;
  chipLight: string;
  textDark: string;
  textLight: string;
  icon: React.FC<{ size?: number; className?: string }>;
}

const CATEGORY_STYLES: Record<CalendarItemCategory, CategoryStyle> = {
  milestone: {
    dot: 'bg-amber-400',
    chipDark: 'bg-amber-500/15 border-amber-400/30 text-amber-200 hover:bg-amber-500/25',
    chipLight: 'bg-amber-50 border-amber-300/80 text-amber-900 hover:bg-amber-100/90',
    textDark: 'text-amber-300',
    textLight: 'text-amber-700',
    icon: Flag,
  },
  task: {
    dot: 'bg-sky-400',
    chipDark: 'bg-sky-500/15 border-sky-400/30 text-sky-200 hover:bg-sky-500/25',
    chipLight: 'bg-sky-50 border-sky-300/80 text-sky-900 hover:bg-sky-100/90',
    textDark: 'text-sky-300',
    textLight: 'text-sky-700',
    icon: CheckSquare,
  },
  expense: {
    dot: 'bg-rose-400',
    chipDark: 'bg-rose-500/15 border-rose-400/30 text-rose-200 hover:bg-rose-500/25',
    chipLight: 'bg-rose-50 border-rose-300/80 text-rose-900 hover:bg-rose-100/90',
    textDark: 'text-rose-300',
    textLight: 'text-rose-700',
    icon: ReceiptText,
  },
  income: {
    dot: 'bg-[#2ece72]',
    chipDark: 'bg-[#2ece72]/15 border-[#2ece72]/35 text-[#8ff0b7] hover:bg-[#2ece72]/25',
    chipLight: 'bg-emerald-50 border-emerald-300/80 text-emerald-900 hover:bg-emerald-100/90',
    textDark: 'text-[#2ece72]',
    textLight: 'text-emerald-700',
    icon: TrendingUp,
  },
  tenant_arrival: {
    dot: 'bg-violet-400',
    chipDark: 'bg-violet-500/15 border-violet-400/30 text-violet-200 hover:bg-violet-500/25',
    chipLight: 'bg-violet-50 border-violet-300/80 text-violet-900 hover:bg-violet-100/90',
    textDark: 'text-violet-300',
    textLight: 'text-violet-700',
    icon: UserCheck,
  },
  event: {
    dot: 'bg-teal-400',
    chipDark: 'bg-teal-500/15 border-teal-400/30 text-teal-200 hover:bg-teal-500/25',
    chipLight: 'bg-teal-50 border-teal-300/80 text-teal-900 hover:bg-teal-100/90',
    textDark: 'text-teal-300',
    textLight: 'text-teal-700',
    icon: CalendarDays,
  },
  other: {
    dot: 'bg-slate-400',
    chipDark: 'bg-slate-500/20 border-slate-400/30 text-slate-200 hover:bg-slate-500/30',
    chipLight: 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200/80',
    textDark: 'text-slate-300',
    textLight: 'text-slate-600',
    icon: Sparkles,
  },
};

function getStatusDotColor(status: CalendarStatusKey): string {
  switch (status) {
    case 'completed':
    case 'paid':
    case 'active':
      return 'bg-[#2ece72]';
    case 'overdue':
    case 'cancelled':
      return 'bg-rose-500';
    case 'pending':
    case 'upcoming':
      return 'bg-amber-400';
    case 'scheduled':
      return 'bg-sky-400';
    default:
      return 'bg-slate-400';
  }
}

// ── Custom Property Dropdown Component ───────────────────────────────────────

interface PropertyDropdownProps {
  properties: Property[];
  value: string; // 'all' or property.id
  onChange: (val: string) => void;
  includeAllOption?: boolean;
  allLabel: string;
  searchPlaceholder: string;
  selectPlaceholder: string;
  phasesLabels: { planning: string; work: string; ready: string };
  isLight: boolean;
  isRTL: boolean;
  className?: string;
}

const PropertyDropdown: React.FC<PropertyDropdownProps> = ({
  properties,
  value,
  onChange,
  includeAllOption = false,
  allLabel,
  searchPlaceholder,
  selectPlaceholder,
  phasesLabels,
  isLight,
  isRTL,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const selectedProp = useMemo(
    () => (value === 'all' ? null : properties.find((p) => p.id === value) || null),
    [properties, value]
  );

  const filteredProps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.address || '').toLowerCase().includes(q)
    );
  }, [properties, query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
          isLight
            ? 'bg-white border-[#d6e0d7] text-[#111912] hover:border-[#2ece72]'
            : 'bg-[#151c16] border-[#263228] text-[#eef5ef] hover:border-[#2ece72]/60'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selectedProp?.image ? (
            <img
              src={selectedProp.image}
              alt={selectedProp.name}
              className="w-5 h-5 rounded-md object-cover shrink-0"
            />
          ) : (
            <Building2
              size={16}
              className={
                value === 'all'
                  ? 'text-[#2ece72] shrink-0'
                  : isLight
                  ? 'text-[#4e6150] shrink-0'
                  : 'text-[#8ea190] shrink-0'
              }
            />
          )}
          <span className="truncate">
            {value === 'all'
              ? allLabel
              : selectedProp
              ? selectedProp.name
              : selectPlaceholder}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isLight ? 'text-[#5b6d5d]' : 'text-[#869486]'}`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 w-full min-w-[240px] rounded-xl border shadow-xl overflow-hidden ${
            isRTL ? 'right-0' : 'left-0'
          } ${
            isLight
              ? 'bg-white border-[#d6e0d7]'
              : 'bg-[#141b15] border-[#29362b]'
          }`}
        >
          {properties.length > 4 && (
            <div
              className={`p-2 border-b ${
                isLight ? 'border-[#e6ede7]' : 'border-[#232f25]'
              }`}
            >
              <div
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${
                  isLight
                    ? 'bg-[#f6f9f6] border-[#dce6dd]'
                    : 'bg-[#0e1410] border-[#232f25]'
                }`}
              >
                <Search
                  size={14}
                  className={isLight ? 'text-[#5b6d5d]' : 'text-[#869486]'}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className={`w-full bg-transparent text-xs outline-none ${
                    isLight
                      ? 'text-[#111912] placeholder-[#768778]'
                      : 'text-[#eef5ef] placeholder-[#6e7e70]'
                  }`}
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {includeAllOption && (
              <button
                type="button"
                onClick={() => {
                  onChange('all');
                  setOpen(false);
                  setQuery('');
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  value === 'all'
                    ? isLight
                      ? 'bg-[#2ece72]/15 text-[#0f5c31]'
                      : 'bg-[#2ece72]/15 text-[#2ece72]'
                    : isLight
                    ? 'text-[#1c281e] hover:bg-[#f2f6f3]'
                    : 'text-[#d9e5db] hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Building2 size={15} className="text-[#2ece72] shrink-0" />
                  <span className="truncate">{allLabel}</span>
                </span>
                {value === 'all' && <Check size={15} className="text-[#2ece72] shrink-0" />}
              </button>
            )}

            {filteredProps.map((prop) => {
              const phase = getPropertyCurrentPhase(prop);
              const isSelected = value === prop.id;
              return (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => {
                    onChange(prop.id);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-start transition-colors cursor-pointer ${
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
                    {prop.image ? (
                      <img
                        src={prop.image}
                        alt={prop.name}
                        className="w-6 h-6 rounded-md object-cover shrink-0"
                      />
                    ) : (
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                          isLight ? 'bg-[#e8f0e9]' : 'bg-[#1f2b21]'
                        }`}
                      >
                        <Building2
                          size={13}
                          className={isLight ? 'text-[#4e6150]' : 'text-[#8ea190]'}
                        />
                      </span>
                    )}
                    <span className="min-w-0 flex flex-col">
                      <span className="text-sm font-semibold truncate leading-tight">
                        {prop.name}
                      </span>
                      <span
                        className={`text-[11px] font-medium truncate ${
                          isLight ? 'text-[#617363]' : 'text-[#819384]'
                        }`}
                      >
                        {phasesLabels[phase]}
                        {prop.address ? ` · ${prop.address}` : ''}
                      </span>
                    </span>
                  </span>
                  {isSelected && <Check size={15} className="text-[#2ece72] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main CalendarScreen Component ────────────────────────────────────────────

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  properties,
  tenants,
  userProfile,
  onNavigate,
  onUpdateProperty,
  onSaveTenantSilent,
  onNavigateToItem,
  onCalendarViewModeChange,
  currencySymbol = '$',
  externalCalendars = [],
  holidayCountries = [],
  onUpdateExternalCalendars,
  onUpdateHolidayCountries,
  onOpenCalendarIntegrations,
}) => {
  const { t, language, isRTL, theme } = useLanguage();
  const isLight = theme === 'light';
  const cs = useMemo(() => getCalendarStrings(language), [language]);
  const syncStrings = cs.sync;
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  const isPaidPro = checkIsPaidPremiumActive(userProfile);
  const trialStatus = getTrialStatus(userProfile, sevenDaysTrialEnabled);
  const trialDaysText =
    trialStatus.daysRemaining === 1
      ? t.dashboard.trialLastDay || 'Last day'
      : (t.dashboard.trialDaysLeft || '{days}d left').replace(
          '{days}',
          String(trialStatus.daysRemaining)
        );

  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const [cursorDate, setCursorDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0);
  });
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    if (isValidViewMode(userProfile?.calendarViewMode)) {
      return userProfile.calendarViewMode;
    }
    const userScopedKey = userProfile?.email
      ? `${CALENDAR_VIEW_STORAGE_KEY}_${userProfile.email.toLowerCase()}`
      : CALENDAR_VIEW_STORAGE_KEY;
    const saved =
      safeLocalStorageGetItem(userScopedKey) ||
      safeLocalStorageGetItem(CALENDAR_VIEW_STORAGE_KEY);
    return isValidViewMode(saved) ? saved : 'month';
  });

  // Sync persisted calendarViewMode once userProfile hydrates after sign-in
  useEffect(() => {
    if (isValidViewMode(userProfile?.calendarViewMode)) {
      setViewModeState(userProfile.calendarViewMode);
      const userScopedKey = userProfile?.email
        ? `${CALENDAR_VIEW_STORAGE_KEY}_${userProfile.email.toLowerCase()}`
        : CALENDAR_VIEW_STORAGE_KEY;
      safeLocalStorageSetItem(userScopedKey, userProfile.calendarViewMode);
      safeLocalStorageSetItem(CALENDAR_VIEW_STORAGE_KEY, userProfile.calendarViewMode);
    }
  }, [userProfile?.calendarViewMode, userProfile?.email]);

  const handleSetViewMode = useCallback(
    (nextMode: ViewMode) => {
      setViewModeState(nextMode);
      const userScopedKey = userProfile?.email
        ? `${CALENDAR_VIEW_STORAGE_KEY}_${userProfile.email.toLowerCase()}`
        : CALENDAR_VIEW_STORAGE_KEY;
      safeLocalStorageSetItem(userScopedKey, nextMode);
      safeLocalStorageSetItem(CALENDAR_VIEW_STORAGE_KEY, nextMode);
      onCalendarViewModeChange?.(nextMode);
    },
    [userProfile?.email, onCalendarViewModeChange]
  );

  // Filter states
  const [selectedPropertyFilter, setSelectedPropertyFilter] = useState<string>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<CalendarItemCategory | 'all'>('all');
  const [isTypeFilterOpen, setIsTypeFilterOpen] = useState(false);
  const typeFilterRef = useRef<HTMLDivElement>(null);

  // Sync & External Calendars Popover state
  const [isSyncPopoverOpen, setIsSyncPopoverOpen] = useState(false);
  const syncPopoverRef = useRef<HTMLDivElement>(null);
  const icalFileInputRef = useRef<HTMLInputElement>(null);
  const [syncNotice, setSyncNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loadedHolidays, setLoadedHolidays] = useState<PublicHolidayItem[]>([]);

  // Day overflow popover state ("+N more")
  const [overflowDayKey, setOverflowDayKey] = useState<string | null>(null);

  // Hover & Pinned Tooltip state
  const [tooltipState, setTooltipState] = useState<{
    entry: CalendarEntry;
    rect: { top: number; bottom: number; left: number; right: number; width: number; height: number };
    pinned: boolean;
  } | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  // Create New Item Drawer state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formPropertyId, setFormPropertyId] = useState<string>('');
  const [formType, setFormType] = useState<CalendarItemCategory>('task');
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState(todayKey);
  const [formEndDate, setFormEndDate] = useState(addDaysToKey(todayKey, 3));
  const [formAmount, setFormAmount] = useState('');
  const [formStatus, setFormStatus] = useState<'pending' | 'completed' | 'paid' | 'scheduled' | 'cancelled'>('pending');
  const [formCategory, setFormCategory] = useState('General');
  const [formNotes, setFormNotes] = useState('');
  const [formTenantFirst, setFormTenantFirst] = useState('');
  const [formTenantLast, setFormTenantLast] = useState('');
  const [formTenantEmail, setFormTenantEmail] = useState('');
  const [formTenantPhone, setFormTenantPhone] = useState('');
  const [formBookingSource, setFormBookingSource] = useState('Direct');

  // Fetch official public holidays for active enabled+visible holiday countries
  const activeCursorYear = cursorDate.getFullYear();
  useEffect(() => {
    const activeCountries = holidayCountries.filter((c) => c.enabled && c.visible);
    if (activeCountries.length === 0) {
      setLoadedHolidays([]);
      return;
    }
    let cancelled = false;
    const yearsToLoad = [activeCursorYear - 1, activeCursorYear, activeCursorYear + 1].filter(
      (y) => y >= 2020 && y <= 2035
    );
    Promise.all(
      activeCountries.flatMap((country) =>
        yearsToLoad.map((yr) => fetchPublicHolidays(country, yr))
      )
    )
      .then((chunks) => {
        if (cancelled) return;
        const merged = chunks.flat();
        setLoadedHolidays(merged);
      })
      .catch(() => {
        if (!cancelled) setLoadedHolidays([]);
      });
    return () => {
      cancelled = true;
    };
  }, [holidayCountries, activeCursorYear]);

  // Direct .ics upload inside Calendar page
  const handleQuickIcalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (externalCalendars.length >= MAX_EXTERNAL_CALENDARS) {
      setSyncNotice({ type: 'error', message: syncStrings.limitReachedWarning });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setSyncNotice({ type: 'error', message: 'iCal file exceeds the 3MB size limit.' });
      return;
    }

    try {
      const rawText = await file.text();
      const baseName = file.name.replace(/\.(ics|ical|ifb|icalendar)$/i, '') || 'Imported iCal';
      const parsed = parseAndValidateICal(rawText, baseName);
      if (!parsed.valid) {
        setSyncNotice({ type: 'error', message: parsed.error || syncStrings.invalidIcalError });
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

      onUpdateExternalCalendars?.([...externalCalendars, newCal]);
      setSyncNotice({
        type: 'success',
        message: `${syncStrings.importSuccess} (${syncStrings.eventsCount.replace(
          '{count}',
          String(parsed.events.length)
        )})`,
      });
      window.setTimeout(() => setSyncNotice(null), 4500);
    } catch {
      setSyncNotice({ type: 'error', message: syncStrings.invalidIcalError });
    }
  };

  // Close type filter & sync popovers on outside click
  useEffect(() => {
    if (!isTypeFilterOpen && !isSyncPopoverOpen) return;
    const handler = (e: MouseEvent) => {
      if (isTypeFilterOpen && typeFilterRef.current && !typeFilterRef.current.contains(e.target as Node)) {
        setIsTypeFilterOpen(false);
      }
      if (isSyncPopoverOpen && syncPopoverRef.current && !syncPopoverRef.current.contains(e.target as Node)) {
        setIsSyncPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isTypeFilterOpen, isSyncPopoverOpen]);

  // Dismiss pinned tooltip on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTooltipState(null);
        setOverflowDayKey(null);
        setIsCreateOpen(false);
        setIsSyncPopoverOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Ensure selectedPropertyFilter resets if that property was deleted
  useEffect(() => {
    if (
      selectedPropertyFilter !== 'all' &&
      !properties.some((p) => p.id === selectedPropertyFilter)
    ) {
      setSelectedPropertyFilter('all');
    }
  }, [properties, selectedPropertyFilter]);

  // ── Aggregate Unified Calendar Data from All Properties & Phases ───────────
  const allEntries = useMemo<CalendarEntry[]>(() => {
    const items: CalendarEntry[] = [];
    const propMap = new Map<string, Property>();
    properties.forEach((p) => propMap.set(p.id, p));

    properties.forEach((prop) => {
      const fallbackPhase = getPropertyCurrentPhase(prop);
      const propCurrency = getPropertyCurrency(prop, currencySymbol);

      // 1. Milestones (+ nested reminders/tasks/expenses if dated)
      (prop.milestones || []).forEach((m) => {
        const mPhase: 'planning' | 'work' | 'ready' = m.phase || 'planning';
        const mDateKey = parseFlexibleDateKey(m.date);
        if (mDateKey) {
          const allTasksDone =
            (m.tasks?.length || 0) > 0 && m.tasks.every((tk) => tk.completed);
          const status: CalendarStatusKey = allTasksDone
            ? 'completed'
            : mDateKey < todayKey
            ? 'past'
            : 'scheduled';
          items.push({
            id: `milestone-${prop.id}-${m.id}`,
            sourceId: m.id,
            propertyId: prop.id,
            propertyName: prop.name,
            propertyImage: prop.image || null,
            currencySymbol: propCurrency,
            category: 'milestone',
            title: m.name || cs.types.milestone,
            dateKey: mDateKey,
            status,
            phase: mPhase,
            notes: m.notes || undefined,
            navigable: true,
            navTarget: {
              propertyId: prop.id,
              phase: mPhase,
              type: 'milestone_reminder',
              id: m.id,
            },
          });
        }

        // Nested milestone reminders
        (m.reminders || []).forEach((rem) => {
          const rKey = parseFlexibleDateKey(rem.date);
          if (!rKey) return;
          items.push({
            id: `mrem-${prop.id}-${m.id}-${rem.id}`,
            sourceId: m.id,
            propertyId: prop.id,
            propertyName: prop.name,
            propertyImage: prop.image || null,
            currencySymbol: propCurrency,
            category: 'event',
            title: rem.name || m.name,
            dateKey: rKey,
            status: rKey < todayKey ? 'past' : 'scheduled',
            phase: mPhase,
            notes: rem.description || undefined,
            navigable: true,
            navTarget: {
              propertyId: prop.id,
              phase: mPhase,
              type: 'milestone_reminder',
              id: m.id,
            },
          });
        });

        // Nested milestone expenses
        (m.expenses || []).forEach((exp) => {
          const eKey = parseFlexibleDateKey(exp.date);
          if (!eKey) return;
          items.push({
            id: `mexp-${prop.id}-${m.id}-${exp.id}`,
            sourceId: m.id,
            propertyId: prop.id,
            propertyName: prop.name,
            propertyImage: prop.image || null,
            currencySymbol: propCurrency,
            category: 'expense',
            title: exp.name || m.name,
            dateKey: eKey,
            status: eKey < todayKey ? 'paid' : 'pending',
            phase: mPhase,
            amount: Number(exp.amount) || undefined,
            notes: exp.details || undefined,
            navigable: true,
            navTarget: {
              propertyId: prop.id,
              phase: mPhase,
              type: 'milestone_reminder',
              id: m.id,
            },
          });
        });

        // Nested milestone tasks
        (m.tasks || []).forEach((tk) => {
          const tKey = parseFlexibleDateKey(tk.dueDate || tk.reminderDate);
          if (!tKey) return;
          const status: CalendarStatusKey = tk.completed
            ? 'completed'
            : tKey < todayKey
            ? 'overdue'
            : 'pending';
          items.push({
            id: `mtask-${prop.id}-${m.id}-${tk.id}`,
            sourceId: m.id,
            propertyId: prop.id,
            propertyName: prop.name,
            propertyImage: prop.image || null,
            currencySymbol: propCurrency,
            category: 'task',
            title: tk.name || cs.types.task,
            dateKey: tKey,
            status,
            phase: mPhase,
            notes: tk.notes || undefined,
            navigable: true,
            navTarget: {
              propertyId: prop.id,
              phase: mPhase,
              type: 'milestone_reminder',
              id: m.id,
            },
          });
        });
      });

      // 2. Tasks
      (prop.tasks || []).forEach((tk) => {
        const tKey = parseFlexibleDateKey(tk.dueDate || tk.reminderDate);
        if (!tKey) return;
        const tPhase: 'planning' | 'work' | 'ready' = tk.phase || fallbackPhase;
        const status: CalendarStatusKey = tk.completed
          ? 'completed'
          : tKey < todayKey
          ? 'overdue'
          : 'pending';
        items.push({
          id: `task-${prop.id}-${tk.id}`,
          sourceId: tk.id,
          propertyId: prop.id,
          propertyName: prop.name,
          propertyImage: prop.image || null,
          currencySymbol: propCurrency,
          category: 'task',
          title: tk.name || cs.types.task,
          dateKey: tKey,
          status,
          phase: tPhase,
          notes: tk.notes || undefined,
          navigable: true,
          navTarget: {
            propertyId: prop.id,
            phase: tPhase,
            type: 'task',
            id: tk.id,
          },
        });
      });

      // 3. Bills / Expenses
      (prop.bills || []).forEach((bill) => {
        const bKey = parseFlexibleDateKey(bill.date);
        if (!bKey) return;
        const bPhase: 'planning' | 'work' | 'ready' = bill.phase || fallbackPhase;
        const isPaid = String(bill.status || '').toLowerCase() === 'paid';
        const status: CalendarStatusKey = isPaid
          ? 'paid'
          : bKey < todayKey
          ? 'overdue'
          : 'pending';
        items.push({
          id: `bill-${prop.id}-${bill.id}`,
          sourceId: bill.id,
          propertyId: prop.id,
          propertyName: prop.name,
          propertyImage: prop.image || null,
          currencySymbol: propCurrency,
          category: 'expense',
          title: bill.name || cs.types.expense,
          dateKey: bKey,
          status,
          phase: bPhase,
          amount: Number(bill.amount) || undefined,
          notes: bill.notes || undefined,
          navigable: true,
          navTarget: {
            propertyId: prop.id,
            phase: bPhase,
            type: 'bill',
            id: bill.id,
          },
        });
      });

      // 4. Custom Calendar Items (Event, Income, Other)
      (prop.calendarEvents || []).forEach((ev) => {
        const eKey = parseFlexibleDateKey(ev.date);
        if (!eKey) return;
        const ePhase: 'planning' | 'work' | 'ready' = ev.phase || fallbackPhase;
        items.push({
          id: `custom-${prop.id}-${ev.id}`,
          sourceId: ev.id,
          propertyId: prop.id,
          propertyName: prop.name,
          propertyImage: prop.image || null,
          currencySymbol: propCurrency,
          category: ev.type,
          title: ev.title,
          dateKey: eKey,
          endDateKey: parseFlexibleDateKey(ev.endDate) || undefined,
          status: ev.status || 'scheduled',
          phase: ePhase,
          amount: typeof ev.amount === 'number' && !isNaN(ev.amount) ? ev.amount : undefined,
          notes: ev.notes || undefined,
          navigable: false,
          customEventId: ev.id,
        });
      });
    });

    // 5. Tenant Arrivals
    tenants.forEach((tenant) => {
      const prop = propMap.get(tenant.propertyId);
      if (!prop) return;
      const propCurrency = getPropertyCurrency(prop, currencySymbol);
      const startKey = parseFlexibleDateKey(tenant.startDate);
      if (!startKey) return;
      const endKey = parseFlexibleDateKey(tenant.endDate) || undefined;
      const fullName = `${tenant.firstName || ''} ${tenant.lastName || ''}`.trim() || tenant.title || cs.types.tenant_arrival;
      const parsedAmount = Number(String(tenant.amount || '').replace(/[^0-9.-]/g, ''));
      const status: CalendarStatusKey =
        startKey > todayKey
          ? 'upcoming'
          : endKey && endKey < todayKey
          ? 'past'
          : 'active';

      items.push({
        id: `tenant-${prop.id}-${tenant.id}`,
        sourceId: tenant.id,
        propertyId: prop.id,
        propertyName: prop.name,
        propertyImage: prop.image || null,
        currencySymbol: propCurrency,
        category: 'tenant_arrival',
        title: fullName,
        dateKey: startKey,
        endDateKey: endKey,
        status,
        phase: 'ready',
        amount: !isNaN(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined,
        notes: tenant.notes || undefined,
        navigable: true,
        navTarget: {
          propertyId: prop.id,
          phase: 'ready',
          type: 'tenant',
          id: tenant.id,
        },
      });
    });

    // 6. Synced External Calendars (iCal files, iCal URLs, Calendar Apps)
    externalCalendars
      .filter((cal) => cal.enabled && cal.visible)
      .forEach((cal) => {
        (cal.events || []).forEach((ev, idx) => {
          const dKey = parseFlexibleDateKey(ev.date);
          if (!dKey) return;
          const endKey = parseFlexibleDateKey(ev.endDate) || undefined;
          items.push({
            id: `ext-${cal.id}-${ev.id || idx}-${dKey}`,
            sourceId: ev.id || `${idx}`,
            propertyId: '__external__',
            propertyName: cal.name,
            propertyImage: null,
            currencySymbol,
            category: 'event',
            title: ev.title || syncStrings.externalCalendarType,
            dateKey: dKey,
            endDateKey: endKey,
            status: ev.status === 'cancelled' ? 'cancelled' : dKey < todayKey ? 'past' : 'scheduled',
            phase: 'ready',
            notes: ev.description || undefined,
            location: ev.location || undefined,
            navigable: false,
            entrySource: 'external',
            externalCalendarId: cal.id,
            externalCalendarName: cal.name,
            externalColor: cal.color || '#6366f1',
          });
        });
      });

    // 7. Public Holidays & Observances
    loadedHolidays.forEach((hol) => {
      const dKey = parseFlexibleDateKey(hol.date);
      if (!dKey) return;
      items.push({
        id: `hol-${hol.countryCode}-${hol.id}-${dKey}`,
        sourceId: hol.id,
        propertyId: '__holiday__',
        propertyName: `${hol.flag} ${hol.countryName}`,
        propertyImage: null,
        currencySymbol,
        category: 'event',
        title: hol.name,
        dateKey: dKey,
        status: dKey < todayKey ? 'past' : 'scheduled',
        phase: 'ready',
        notes: hol.localName && hol.localName !== hol.name ? hol.localName : undefined,
        navigable: false,
        entrySource: 'holiday',
        holidayFlag: hol.flag,
        holidayCountryName: hol.countryName,
      });
    });

    // Sort deterministically: holidays first on day, then native/external by title
    items.sort((a, b) => {
      if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
      const aRank = a.entrySource === 'holiday' ? 0 : a.entrySource === 'external' ? 2 : 1;
      const bRank = b.entrySource === 'holiday' ? 0 : b.entrySource === 'external' ? 2 : 1;
      if (aRank !== bRank) return aRank - bRank;
      return a.title.localeCompare(b.title);
    });

    return items;
  }, [
    properties,
    tenants,
    externalCalendars,
    loadedHolidays,
    todayKey,
    currencySymbol,
    cs.types.milestone,
    cs.types.task,
    cs.types.expense,
    cs.types.tenant_arrival,
    syncStrings.externalCalendarType,
  ]);

  // Apply type filter (Note: Property filter does NOT remove other properties — it renders them semi-shown!)
  const visibleEntries = useMemo(() => {
    const list =
      selectedTypeFilter === 'all'
        ? allEntries
        : allEntries.filter((e) => e.category === selectedTypeFilter);

    if (selectedPropertyFilter === 'all') return list;

    // Sort selected property's entries first on each day so they are always prominent above semi-shown items
    return [...list].sort((a, b) => {
      if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
      const aMatch = a.propertyId === selectedPropertyFilter ? 0 : 1;
      const bMatch = b.propertyId === selectedPropertyFilter ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.title.localeCompare(b.title);
    });
  }, [allEntries, selectedTypeFilter, selectedPropertyFilter]);

  const entriesByDate = useMemo(() => {
    const map = new Map<string, CalendarEntry[]>();
    visibleEntries.forEach((entry) => {
      const existing = map.get(entry.dateKey);
      if (existing) existing.push(entry);
      else map.set(entry.dateKey, [entry]);
    });
    return map;
  }, [visibleEntries]);

  // ── Calendar Grid Builders ─────────────────────────────────────────────────

  const monthGridDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1, 12, 0, 0);
    const startOffset = firstOfMonth.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

    const cells: { date: Date; key: string; inCurrentMonth: boolean }[] = [];
    for (let i = 0; i < totalCells; i++) {
      const dt = new Date(year, month, 1 - startOffset + i, 12, 0, 0);
      cells.push({
        date: dt,
        key: toDateKey(dt),
        inCurrentMonth: dt.getMonth() === month,
      });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const base = dateFromKey(selectedDayKey);
    const startOfWeek = new Date(base);
    startOfWeek.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(startOfWeek);
      dt.setDate(startOfWeek.getDate() + i);
      return {
        date: dt,
        key: toDateKey(dt),
        inCurrentMonth: dt.getMonth() === cursorDate.getMonth(),
      };
    });
  }, [selectedDayKey, cursorDate]);

  // ── Navigation Controls ────────────────────────────────────────────────────

  const headerDateLabel = useMemo(() => {
    try {
      if (viewMode === 'day') {
        return dateFromKey(selectedDayKey).toLocaleDateString(cs.locale, {
          weekday: 'short',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
      }
      if (viewMode === 'week') {
        const first = weekDays[0].date;
        const last = weekDays[6].date;
        const fStr = first.toLocaleDateString(cs.locale, { month: 'short', day: 'numeric' });
        const lStr = last.toLocaleDateString(cs.locale, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        return `${fStr} – ${lStr}`;
      }
      return cursorDate.toLocaleDateString(cs.locale, {
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return `${cursorDate.getFullYear()}-${pad2(cursorDate.getMonth() + 1)}`;
    }
  }, [cursorDate, viewMode, weekDays, selectedDayKey, cs.locale]);

  const handleStep = (delta: -1 | 1) => {
    if (viewMode === 'day') {
      const nextKey = addDaysToKey(selectedDayKey, delta);
      setSelectedDayKey(nextKey);
      const nextDt = dateFromKey(nextKey);
      setCursorDate(new Date(nextDt.getFullYear(), nextDt.getMonth(), 1, 12, 0, 0));
    } else if (viewMode === 'week') {
      const nextKey = addDaysToKey(selectedDayKey, delta * 7);
      setSelectedDayKey(nextKey);
      const nextDt = dateFromKey(nextKey);
      setCursorDate(new Date(nextDt.getFullYear(), nextDt.getMonth(), 1, 12, 0, 0));
    } else {
      const next = new Date(
        cursorDate.getFullYear(),
        cursorDate.getMonth() + delta,
        1,
        12,
        0,
        0
      );
      setCursorDate(next);
    }
  };

  const handleGoToday = () => {
    const now = new Date();
    setCursorDate(new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0));
    setSelectedDayKey(todayKey);
  };

  // ── Tooltip & Click Handlers ───────────────────────────────────────────────

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const handleEntryMouseEnter = useCallback(
    (entry: CalendarEntry, el: HTMLElement) => {
      clearHoverTimer();
      setTooltipState((prev) => {
        if (prev?.pinned) return prev; // don't override a pinned popover while hovered elsewhere
        const r = el.getBoundingClientRect();
        return {
          entry,
          rect: {
            top: r.top,
            bottom: r.bottom,
            left: r.left,
            right: r.right,
            width: r.width,
            height: r.height,
          },
          pinned: false,
        };
      });
    },
    []
  );

  const handleEntryMouseLeave = useCallback(() => {
    clearHoverTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setTooltipState((prev) => (prev?.pinned ? prev : null));
    }, 220);
  }, []);

  const handleEntryClick = useCallback(
    (entry: CalendarEntry, el: HTMLElement, e: React.MouseEvent) => {
      e.stopPropagation();
      if (entry.navigable && entry.navTarget) {
        setTooltipState(null);
        setOverflowDayKey(null);
        onNavigateToItem(entry.navTarget);
        return;
      }
      // Non-navigable item (Event, Income, Other) -> show/pin tooltip window
      clearHoverTimer();
      const r = el.getBoundingClientRect();
      setTooltipState({
        entry,
        rect: {
          top: r.top,
          bottom: r.bottom,
          left: r.left,
          right: r.right,
          width: r.width,
          height: r.height,
        },
        pinned: true,
      });
    },
    [onNavigateToItem]
  );

  const handleDeleteCustomEvent = useCallback(
    (entry: CalendarEntry) => {
      if (!entry.customEventId) return;
      const prop = properties.find((p) => p.id === entry.propertyId);
      if (!prop) return;
      const updatedEvents = (prop.calendarEvents || []).filter(
        (ev) => ev.id !== entry.customEventId
      );
      onUpdateProperty({
        ...prop,
        calendarEvents: updatedEvents,
      });
      setTooltipState(null);
    },
    [properties, onUpdateProperty]
  );

  // ── Create New Calendar Item Drawer Logic ──────────────────────────────────

  const openCreateDrawer = useCallback(
    (prefillDate?: string) => {
      const targetPropId =
        selectedPropertyFilter !== 'all'
          ? selectedPropertyFilter
          : properties[0]?.id || '';
      const dateToUse = prefillDate || selectedDayKey || todayKey;
      setFormPropertyId(targetPropId);
      setFormDate(dateToUse);
      setFormEndDate(addDaysToKey(dateToUse, 3));
      setFormType('task');
      setFormTitle('');
      setFormAmount('');
      setFormStatus('pending');
      setFormCategory('General');
      setFormNotes('');
      setFormTenantFirst('');
      setFormTenantLast('');
      setFormTenantEmail('');
      setFormTenantPhone('');
      setFormBookingSource('Direct');
      setOverflowDayKey(null);
      setTooltipState(null);
      setIsCreateOpen(true);
    },
    [selectedPropertyFilter, properties, selectedDayKey, todayKey]
  );

  const formProperty = useMemo(
    () => properties.find((p) => p.id === formPropertyId),
    [properties, formPropertyId]
  );

  const milestoneAvail = useMemo(
    () => getMilestoneAvailability(formProperty, formDate),
    [formProperty, formDate]
  );

  // If Milestone becomes unavailable while selected (due to property or date change), switch cleanly to 'task'
  useEffect(() => {
    if (formType === 'milestone' && !milestoneAvail.allowed) {
      setFormType('task');
    }
  }, [formType, milestoneAvail.allowed]);

  // Adjust default status when switching item type
  const handleSelectFormType = (nextType: CalendarItemCategory) => {
    if (nextType === 'milestone' && !milestoneAvail.allowed) return;
    setFormType(nextType);
    if (nextType === 'expense') setFormStatus('pending');
    else if (nextType === 'income') setFormStatus('paid');
    else if (nextType === 'event' || nextType === 'other') setFormStatus('scheduled');
    else if (nextType === 'task') setFormStatus('pending');
  };

  const canSubmitForm = useMemo(() => {
    if (!formProperty || !formDate) return false;
    if (formType === 'milestone' && !milestoneAvail.allowed) return false;
    if (formType === 'tenant_arrival') {
      return Boolean(formTenantFirst.trim() || formTenantLast.trim());
    }
    return Boolean(formTitle.trim());
  }, [
    formProperty,
    formDate,
    formType,
    milestoneAvail.allowed,
    formTenantFirst,
    formTenantLast,
    formTitle,
  ]);

  const handleSaveNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitForm || !formProperty) return;

    const currentPhase = getPropertyCurrentPhase(formProperty);
    const idSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (formType === 'milestone') {
      if (!milestoneAvail.allowed) return;
      const newMilestone: Milestone = {
        id: `ms-${idSuffix}`,
        name: formTitle.trim(),
        notes: formNotes.trim(),
        date: dateFromKey(formDate),
        documents: [],
        images: [],
        tasks: [],
        expenses: [],
        contacts: [],
        reminders: [],
        selectedContactIds: [],
        phase: milestoneAvail.targetPhase,
      };
      onUpdateProperty({
        ...formProperty,
        milestones: [...(formProperty.milestones || []), newMilestone],
      });
    } else if (formType === 'task') {
      const targetDate = dateFromKey(formDate);
      const newTask: MilestoneTask = {
        id: `task-${idSuffix}`,
        name: formTitle.trim(),
        notes: formNotes.trim(),
        dueDate: targetDate,
        reminderDate: targetDate,
        completed: formStatus === 'completed',
        phase: currentPhase,
      };
      onUpdateProperty({
        ...formProperty,
        tasks: [...(formProperty.tasks || []), newTask],
      });
    } else if (formType === 'expense') {
      const newBill: Bill = {
        id: `bill-${idSuffix}`,
        propertyId: formProperty.id,
        name: formTitle.trim(),
        amount: Math.max(0, Number(formAmount) || 0),
        date: formDate,
        status: formStatus === 'paid' ? 'Paid' : 'Pending',
        category: formCategory.trim() || 'General',
        notes: formNotes.trim(),
        phase: currentPhase,
        recurringInterval: 'one-time',
      };
      onUpdateProperty({
        ...formProperty,
        bills: [...(formProperty.bills || []), newBill],
      });
    } else if (formType === 'tenant_arrival') {
      const fullName = `${formTenantFirst.trim()} ${formTenantLast.trim()}`.trim();
      const newTenant: Tenant = {
        id: `tenant-${idSuffix}`,
        propertyId: formProperty.id,
        firstName: formTenantFirst.trim(),
        lastName: formTenantLast.trim(),
        email: formTenantEmail.trim(),
        phone: formTenantPhone.trim(),
        address: formProperty.address || '',
        notes: formNotes.trim(),
        title: fullName,
        startDate: formDate,
        endDate: formEndDate && formEndDate >= formDate ? formEndDate : addDaysToKey(formDate, 3),
        bookingSource: formBookingSource.trim() || 'Direct',
        paymentFrequency: 'Monthly',
        recurringDate: formDate,
        amount: formAmount.trim() || '0',
        paymentMethod: 'Bank',
        image: null,
        addToContacts: false,
      };
      onSaveTenantSilent(newTenant);
    } else {
      // 'event' | 'income' | 'other'
      const customItem: CalendarCustomItem = {
        id: `cal-${idSuffix}`,
        propertyId: formProperty.id,
        type: formType,
        title: formTitle.trim(),
        date: formDate,
        amount:
          formType === 'income' && formAmount.trim() !== ''
            ? Math.max(0, Number(formAmount) || 0)
            : undefined,
        status: formStatus,
        notes: formNotes.trim() || undefined,
        phase: currentPhase,
        createdAt: new Date().toISOString(),
      };
      onUpdateProperty({
        ...formProperty,
        calendarEvents: [...(formProperty.calendarEvents || []), customItem],
      });
    }

    logAnalyticsEvent('create_calendar_item', {
      item_type: formType,
      property_phase: currentPhase,
    });

    // Jump calendar view to created item's month so user sees it immediately
    const createdDt = dateFromKey(formDate);
    setCursorDate(new Date(createdDt.getFullYear(), createdDt.getMonth(), 1, 12, 0, 0));
    setSelectedDayKey(formDate);
    setIsCreateOpen(false);
  };

  // ── Helper to Render a Single Calendar Item Chip ───────────────────────────

  const isEntryInactive = useCallback(
    (entry: CalendarEntry) =>
      selectedPropertyFilter !== 'all' &&
      entry.entrySource !== 'external' &&
      entry.entrySource !== 'holiday' &&
      entry.propertyId !== selectedPropertyFilter,
    [selectedPropertyFilter]
  );

  const renderEntryChip = (entry: CalendarEntry, compact = true) => {
    const isExternal = entry.entrySource === 'external';
    const isHoliday = entry.entrySource === 'holiday';
    const style = CATEGORY_STYLES[entry.category];
    const Icon = isExternal ? Link2 : isHoliday ? Globe : style.icon;
    const inactive = isEntryInactive(entry);
    const chipTheme = isHoliday
      ? isLight
        ? 'bg-amber-50/95 border-amber-400/75 text-amber-950 hover:bg-amber-100'
        : 'bg-amber-500/15 border-amber-400/45 text-amber-200 hover:bg-amber-500/25'
      : isExternal
      ? isLight
        ? 'bg-indigo-50/80 border-dashed text-indigo-950 hover:bg-indigo-100/80'
        : 'bg-indigo-500/12 border-dashed text-indigo-100 hover:bg-indigo-500/22'
      : isLight
      ? style.chipLight
      : style.chipDark;

    const externalAccentStyle: React.CSSProperties | undefined = isExternal
      ? {
          borderColor: `${entry.externalColor || '#6366f1'}88`,
          borderInlineStartWidth: '3px',
          borderInlineStartStyle: 'solid',
          borderInlineStartColor: entry.externalColor || '#6366f1',
        }
      : undefined;

    return (
      <div
        key={entry.id}
        role="button"
        tabIndex={0}
        style={externalAccentStyle}
        onMouseEnter={(e) => handleEntryMouseEnter(entry, e.currentTarget)}
        onMouseLeave={handleEntryMouseLeave}
        onClick={(e) => handleEntryClick(entry, e.currentTarget, e)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleEntryClick(entry, e.currentTarget, e as unknown as React.MouseEvent);
          }
        }}
        className={`group/chip w-full text-start border rounded-lg transition-all duration-150 cursor-pointer flex items-center gap-1.5 min-w-0 ${chipTheme} ${
          compact ? 'px-1.5 py-1 text-[11px] leading-tight' : 'px-2.5 py-2 text-xs'
        } ${
          inactive
            ? 'opacity-35 saturate-50 hover:opacity-65'
            : 'opacity-100'
        }`}
      >
        {isHoliday && entry.holidayFlag ? (
          <span className="shrink-0 text-[11px] leading-none">{entry.holidayFlag}</span>
        ) : (
          <Icon
            size={compact ? 11 : 13}
            className="shrink-0 opacity-90"
            style={isExternal ? { color: entry.externalColor || '#6366f1' } : undefined}
          />
        )}
        <span className="truncate font-semibold flex-1">{entry.title}</span>
        {!compact && isExternal && entry.externalCalendarName && (
          <span
            className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-md opacity-90"
            style={{
              backgroundColor: `${entry.externalColor || '#6366f1'}22`,
              color: entry.externalColor || '#6366f1',
            }}
          >
            {entry.externalCalendarName}
          </span>
        )}
        {!compact && entry.amount !== undefined && (
          <span className="shrink-0 font-bold tabular-nums opacity-90">
            {entry.currencySymbol}
            {entry.amount.toLocaleString()}
          </span>
        )}
        {!compact && entry.customEventId && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteCustomEvent(entry);
            }}
            title={cs.deleteItem}
            aria-label={cs.deleteItem}
            className="shrink-0 p-1 rounded-md text-rose-500 hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    );
  };

  // ── Tooltip Portal Positioning ─────────────────────────────────────────────

  const renderTooltipPortal = () => {
    if (!tooltipState) return null;
    const { entry, rect, pinned } = tooltipState;
    const isExternal = entry.entrySource === 'external';
    const isHoliday = entry.entrySource === 'holiday';
    const style = CATEGORY_STYLES[entry.category];
    const Icon = isExternal ? Link2 : isHoliday ? Globe : style.icon;
    const inactive = isEntryInactive(entry);
    const canDeleteCustom = Boolean(entry.customEventId);

    const tooltipWidth = 288;
    const estimatedHeight = canDeleteCustom || isExternal || isHoliday ? 250 : 206;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    let left = rect.left + rect.width / 2 - tooltipWidth / 2;
    left = Math.max(12, Math.min(vw - tooltipWidth - 12, left));

    const spaceBelow = vh - rect.bottom;
    const top =
      spaceBelow >= estimatedHeight + 12
        ? rect.bottom + 8
        : Math.max(12, rect.top - estimatedHeight - 8);

    return createPortal(
      <>
        {pinned && (
          <div
            className="fixed inset-0 z-[9990]"
            onClick={() => setTooltipState(null)}
          />
        )}
        <div
          style={{ top, left, width: tooltipWidth }}
          onMouseEnter={clearHoverTimer}
          onMouseLeave={() => {
            if (!pinned) handleEntryMouseLeave();
          }}
          className={`fixed z-[9995] rounded-2xl border shadow-2xl p-3.5 transition-opacity duration-150 ${
            pinned || canDeleteCustom ? 'pointer-events-auto' : 'pointer-events-none'
          } ${
            isLight
              ? 'bg-white border-[#d2ded3] text-[#101811]'
              : 'bg-[#121913] border-[#29372c] text-[#eef5ef]'
          }`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div className="flex items-start gap-2 min-w-0">
              <span
                className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                  isHoliday
                    ? isLight
                      ? 'bg-amber-50 border-amber-300 text-amber-700'
                      : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                    : isExternal
                    ? isLight
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                      : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300'
                    : isLight
                    ? style.chipLight
                    : style.chipDark
                }`}
              >
                {isHoliday && entry.holidayFlag ? (
                  <span className="text-xs leading-none">{entry.holidayFlag}</span>
                ) : (
                  <Icon size={13} />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug break-words">
                  {entry.title}
                </p>
                {inactive && (
                  <p
                    className={`text-[11px] font-medium mt-0.5 ${
                      isLight ? 'text-[#6c7d6e]' : 'text-[#849587]'
                    }`}
                  >
                    {cs.inactivePropertyHint}
                  </p>
                )}
              </div>
            </div>
            {pinned && (
              <button
                type="button"
                onClick={() => setTooltipState(null)}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  isLight
                    ? 'text-[#5b6d5d] hover:bg-[#edf2ee]'
                    : 'text-[#869486] hover:bg-white/10'
                }`}
                aria-label={cs.close}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Structured Key-Value Fields */}
          <div
            className={`space-y-1.5 text-xs border-t pt-2.5 ${
              isLight ? 'border-[#e8efe9]' : 'border-[#222e24]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                {isHoliday
                  ? syncStrings.countryLabel
                  : isExternal
                  ? syncStrings.sourceLabel
                  : cs.tooltip.property}
              </span>
              <span className="font-semibold truncate max-w-[165px] text-end">
                {entry.propertyName}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                {cs.tooltip.type}
              </span>
              <span
                className={`font-semibold ${
                  isHoliday
                    ? isLight
                      ? 'text-amber-700'
                      : 'text-amber-300'
                    : isExternal
                    ? isLight
                      ? 'text-indigo-700'
                      : 'text-indigo-300'
                    : isLight
                    ? style.textLight
                    : style.textDark
                }`}
              >
                {isHoliday
                  ? syncStrings.publicHolidayType
                  : isExternal
                  ? syncStrings.externalCalendarType
                  : cs.types[entry.category]}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                {cs.tooltip.date}
              </span>
              <span className="font-semibold tabular-nums">
                {formatDisplayDate(entry.dateKey, cs.locale)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                {cs.tooltip.status}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className={`w-2 h-2 rounded-full ${getStatusDotColor(entry.status)}`}
                />
                {cs.statuses[entry.status]}
              </span>
            </div>

            {entry.amount !== undefined && (
              <div className="flex items-center justify-between gap-3">
                <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                  {cs.tooltip.amount}
                </span>
                <span className="font-bold tabular-nums">
                  {entry.currencySymbol}
                  {entry.amount.toLocaleString()}
                </span>
              </div>
            )}

            {entry.location && (
              <div className="flex items-center justify-between gap-3">
                <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                  {syncStrings.locationLabel}
                </span>
                <span className="font-medium truncate max-w-[165px] text-end">
                  {entry.location}
                </span>
              </div>
            )}

            {!isExternal && !isHoliday && (
              <div className="flex items-center justify-between gap-3">
                <span className={isLight ? 'text-[#5f7261]' : 'text-[#859688]'}>
                  {cs.tooltip.phase}
                </span>
                <span className="font-medium">{cs.phases[entry.phase]}</span>
              </div>
            )}

            {entry.notes && (
              <div
                className={`pt-1.5 mt-1 border-t ${
                  isLight ? 'border-[#edf3ee]' : 'border-[#1e2920]'
                }`}
              >
                <p
                  className={`text-[11px] leading-relaxed line-clamp-3 ${
                    isLight ? 'text-[#4e6050]' : 'text-[#9ab09e]'
                  }`}
                >
                  {entry.notes}
                </p>
              </div>
            )}
          </div>

          {/* Footer Action / Hint */}
          {entry.navigable ? (
            <div
              className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[11px] font-semibold ${
                isLight
                  ? 'border-[#e8efe9] text-[#188647]'
                  : 'border-[#222e24] text-[#2ece72]'
              }`}
            >
              <span>{cs.clickToOpen}</span>
              <ArrowUpRight size={13} />
            </div>
          ) : canDeleteCustom ? (
            <div
              className={`mt-2.5 pt-2 border-t flex items-center justify-end ${
                isLight ? 'border-[#e8efe9]' : 'border-[#222e24]'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteCustomEvent(entry);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
                {cs.deleteItem}
              </button>
            </div>
          ) : (isExternal || isHoliday) && pinned && onOpenCalendarIntegrations ? (
            <div
              className={`mt-2.5 pt-2 border-t flex items-center justify-end ${
                isLight ? 'border-[#e8efe9]' : 'border-[#222e24]'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTooltipState(null);
                  onOpenCalendarIntegrations();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#2ece72] hover:bg-[#2ece72]/10 transition-colors cursor-pointer"
              >
                <span>{syncStrings.manageInIntegrations}</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          ) : null}
        </div>
      </>,
      document.body
    );
  };

  // ── Day Overflow Modal ("+N more") ─────────────────────────────────────────

  const renderOverflowModal = () => {
    if (!overflowDayKey) return null;
    const dayItems = entriesByDate.get(overflowDayKey) || [];
    return createPortal(
      <div
        className="fixed inset-0 z-[9980] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        onClick={() => setOverflowDayKey(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
            isLight
              ? 'bg-white border-[#d6e0d7] text-[#111912]'
              : 'bg-[#121913] border-[#29372c] text-[#eef5ef]'
          }`}
        >
          <div
            className={`px-4 py-3.5 border-b flex items-center justify-between ${
              isLight ? 'border-[#e7eee8]' : 'border-[#222e24]'
            }`}
          >
            <div>
              <h3 className="text-base font-extrabold tabular-nums">
                {formatDisplayDate(overflowDayKey, cs.locale)}
              </h3>
              <p
                className={`text-xs ${
                  isLight ? 'text-[#5b6d5d]' : 'text-[#869486]'
                }`}
              >
                {dayItems.length} {cs.title.toLowerCase()}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openCreateDrawer(overflowDayKey)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2ece72] text-[#0e1410] text-xs font-bold hover:brightness-105 cursor-pointer"
              >
                <Plus size={14} />
                {cs.addForThisDay}
              </button>
              <button
                type="button"
                onClick={() => setOverflowDayKey(null)}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  isLight ? 'hover:bg-[#edf2ee]' : 'hover:bg-white/10'
                }`}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="p-3.5 max-h-[60vh] overflow-y-auto space-y-2">
            {dayItems.map((entry) => renderEntryChip(entry, false))}
          </div>
        </div>
      </div>,
      document.body
    );
  };

  // ── Create New Calendar Item Slide-Over Drawer ─────────────────────────────

  const renderCreateDrawer = () => {
    if (!isCreateOpen) return null;

    const allTypes: CalendarItemCategory[] = [
      'milestone',
      'task',
      'expense',
      'income',
      'tenant_arrival',
      'event',
      'other',
    ];

    const selectedPhase = formProperty ? getPropertyCurrentPhase(formProperty) : 'planning';
    const formCurrencySymbol = getPropertyCurrency(formProperty || null, currencySymbol);

    const inputClasses = `w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium outline-none transition-colors ${
      isLight
        ? 'bg-[#f8fbf8] border-[#d6e0d7] text-[#111912] placeholder-[#7c8e7f] focus:border-[#2ece72] focus:bg-white'
        : 'bg-[#0f1510] border-[#263329] text-[#eef5ef] placeholder-[#637365] focus:border-[#2ece72]'
    }`;

    const labelClasses = `block text-xs font-bold mb-1.5 ${
      isLight ? 'text-[#394b3b]' : 'text-[#a5b7a8]'
    }`;

    return createPortal(
      <div
        className="fixed inset-0 z-[9985] bg-black/55 backdrop-blur-[2px] flex justify-end"
        onClick={() => setIsCreateOpen(false)}
      >
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-lg h-full flex flex-col border-s shadow-2xl ${
            isLight
              ? 'bg-white border-[#d6e0d7] text-[#101811]'
              : 'bg-[#121913] border-[#253328] text-[#eef5ef]'
          }`}
        >
          {/* Drawer Header */}
          <div
            className={`px-6 py-4 border-b flex items-start justify-between gap-3 shrink-0 ${
              isLight ? 'border-[#e6eee7]' : 'border-[#212d23]'
            }`}
          >
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">
                {cs.createTitle}
              </h2>
              <p
                className={`text-xs mt-0.5 ${
                  isLight ? 'text-[#5b6e5d]' : 'text-[#899b8c]'
                }`}
              >
                {cs.createSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isLight
                  ? 'text-[#5b6e5d] hover:bg-[#edf3ee]'
                  : 'text-[#869486] hover:bg-white/10'
              }`}
              aria-label={cs.close}
            >
              <X size={18} />
            </button>
          </div>

          {/* Drawer Body */}
          {properties.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <Building2
                size={36}
                className={isLight ? 'text-[#8fa391] mb-3' : 'text-[#4e6151] mb-3'}
              />
              <p className="text-sm font-semibold">{cs.noPropertiesHint}</p>
            </div>
          ) : (
            <form
              onSubmit={handleSaveNewItem}
              className="flex-1 flex flex-col min-h-0"
            >
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {/* 1. Property Selector */}
                <div>
                  <label className={labelClasses}>{cs.propertyLabel}</label>
                  <PropertyDropdown
                    properties={properties}
                    value={formPropertyId}
                    onChange={setFormPropertyId}
                    includeAllOption={false}
                    allLabel={cs.allProperties}
                    searchPlaceholder={cs.searchProperties}
                    selectPlaceholder={cs.selectProperty}
                    phasesLabels={cs.phases}
                    isLight={isLight}
                    isRTL={isRTL}
                  />
                  {formProperty && (
                    <p
                      className={`mt-1.5 text-[11px] font-medium flex items-center gap-1.5 ${
                        isLight ? 'text-[#4d6250]' : 'text-[#8ea190]'
                      }`}
                    >
                      <Info size={12} className="text-[#2ece72] shrink-0" />
                      <span>
                        {cs.milestoneRules.syncPhaseHint.replace(
                          '{phase}',
                          cs.phases[
                            formType === 'milestone'
                              ? milestoneAvail.targetPhase
                              : formType === 'tenant_arrival'
                              ? 'ready'
                              : selectedPhase
                          ]
                        )}
                      </span>
                    </p>
                  )}
                </div>

                {/* 2. Date (placed early so Milestone eligibility updates transparently with date!) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClasses}>{cs.dateLabel}</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => {
                        setFormDate(e.target.value);
                        if (formEndDate < e.target.value) {
                          setFormEndDate(addDaysToKey(e.target.value, 3));
                        }
                      }}
                      className={`${inputClasses} tabular-nums`}
                    />
                  </div>
                  {formType === 'tenant_arrival' && (
                    <div>
                      <label className={labelClasses}>{cs.endDateLabel}</label>
                      <input
                        type="date"
                        value={formEndDate}
                        min={formDate}
                        onChange={(e) => setFormEndDate(e.target.value)}
                        className={`${inputClasses} tabular-nums`}
                      />
                    </div>
                  )}
                </div>

                {/* 3. Item Type Selector */}
                <div>
                  <label className={labelClasses}>{cs.typeLabel}</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {allTypes.map((cat) => {
                      const style = CATEGORY_STYLES[cat];
                      const Icon = style.icon;
                      const isDisabled = cat === 'milestone' && !milestoneAvail.allowed;
                      const isActive = formType === cat;

                      return (
                        <button
                          key={cat}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => handleSelectFormType(cat)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all text-start ${
                            isDisabled
                              ? isLight
                                ? 'bg-[#f4f6f4] border-[#e2e8e3] text-[#8d9d8f] opacity-40 cursor-not-allowed'
                                : 'bg-[#141a15] border-[#212b22] text-[#6d7c6f] opacity-40 cursor-not-allowed'
                              : isActive
                              ? 'bg-[#2ece72] border-[#2ece72] text-[#0d140f] cursor-pointer shadow-sm'
                              : isLight
                              ? 'bg-white border-[#d6e0d7] text-[#1c281e] hover:border-[#2ece72] cursor-pointer'
                              : 'bg-[#151d17] border-[#263429] text-[#d6e2d8] hover:border-[#2ece72]/60 cursor-pointer'
                          }`}
                        >
                          <Icon
                            size={14}
                            className={
                              isActive
                                ? 'text-[#0d140f] shrink-0'
                                : isLight
                                ? `${style.textLight} shrink-0`
                                : `${style.textDark} shrink-0`
                            }
                          />
                          <span className="truncate">{cs.types[cat]}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Milestone Rule Notice when Property is in Ready Phase */}
                  {formProperty && selectedPhase === 'ready' && (
                    <div
                      className={`mt-2.5 px-3 py-2 rounded-xl border text-[11px] leading-relaxed flex items-start gap-2 ${
                        milestoneAvail.allowed
                          ? isLight
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                          : isLight
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-amber-500/10 border-amber-500/25 text-amber-200'
                      }`}
                    >
                      <Info size={14} className="shrink-0 mt-0.5" />
                      <span>
                        {milestoneAvail.reason === 'no_history'
                          ? cs.milestoneRules.disabledReadyNoHistory
                          : milestoneAvail.reason === 'outside_window'
                          ? cs.milestoneRules.disabledOutsideWindow
                              .replace(
                                '{start}',
                                formatDisplayDate(milestoneAvail.windowStart || '', cs.locale)
                              )
                              .replace(
                                '{end}',
                                formatDisplayDate(milestoneAvail.windowEnd || '', cs.locale)
                              )
                          : cs.milestoneRules.allowedWindowInfo
                              .replace(
                                '{start}',
                                formatDisplayDate(milestoneAvail.windowStart || '', cs.locale)
                              )
                              .replace(
                                '{end}',
                                formatDisplayDate(milestoneAvail.windowEnd || '', cs.locale)
                              )}
                      </span>
                    </div>
                  )}
                </div>

                {/* 4. Dynamic Fields per Type */}
                {formType === 'tenant_arrival' ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelClasses}>{cs.tenantFirstName}</label>
                        <input
                          type="text"
                          required
                          value={formTenantFirst}
                          onChange={(e) => setFormTenantFirst(e.target.value)}
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className={labelClasses}>{cs.tenantLastName}</label>
                        <input
                          type="text"
                          value={formTenantLast}
                          onChange={(e) => setFormTenantLast(e.target.value)}
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelClasses}>
                          {cs.amountLabel} ({formCurrencySymbol})
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={formAmount}
                          onChange={(e) => setFormAmount(e.target.value)}
                          placeholder="0"
                          className={`${inputClasses} tabular-nums`}
                        />
                      </div>
                      <div>
                        <label className={labelClasses}>{cs.bookingSource}</label>
                        <input
                          type="text"
                          value={formBookingSource}
                          onChange={(e) => setFormBookingSource(e.target.value)}
                          placeholder="Direct, Airbnb, Booking..."
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelClasses}>{cs.tenantEmail}</label>
                        <input
                          type="email"
                          value={formTenantEmail}
                          onChange={(e) => setFormTenantEmail(e.target.value)}
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className={labelClasses}>{cs.tenantPhone}</label>
                        <input
                          type="tel"
                          value={formTenantPhone}
                          onChange={(e) => setFormTenantPhone(e.target.value)}
                          className={inputClasses}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className={labelClasses}>{cs.titleLabel}</label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder={cs.titlePlaceholder}
                        className={inputClasses}
                      />
                    </div>

                    {(formType === 'expense' || formType === 'income') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className={labelClasses}>
                            {cs.amountLabel} ({formCurrencySymbol})
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={formAmount}
                            onChange={(e) => setFormAmount(e.target.value)}
                            placeholder="0.00"
                            className={`${inputClasses} tabular-nums`}
                          />
                        </div>
                        {formType === 'expense' && (
                          <div>
                            <label className={labelClasses}>{cs.categoryLabel}</label>
                            <input
                              type="text"
                              value={formCategory}
                              onChange={(e) => setFormCategory(e.target.value)}
                              className={inputClasses}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Status Selector */}
                    {formType !== 'milestone' && (
                      <div>
                        <label className={labelClasses}>{cs.statusLabel}</label>
                        <div className="flex flex-wrap gap-2">
                          {(formType === 'task'
                            ? (['pending', 'completed'] as const)
                            : formType === 'expense' || formType === 'income'
                            ? (['pending', 'paid'] as const)
                            : (['scheduled', 'completed', 'cancelled'] as const)
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setFormStatus(st)}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                formStatus === st
                                  ? 'bg-[#2ece72]/20 border-[#2ece72] text-[#2ece72]'
                                  : isLight
                                  ? 'bg-white border-[#d6e0d7] text-[#4c5e4e] hover:border-[#2ece72]'
                                  : 'bg-[#151d17] border-[#263429] text-[#9eb0a1] hover:border-[#2ece72]/60'
                              }`}
                            >
                              {cs.statuses[st]}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Notes */}
                <div>
                  <label className={labelClasses}>{cs.notesLabel}</label>
                  <textarea
                    rows={3}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder={cs.notesPlaceholder}
                    className={`${inputClasses} resize-none`}
                  />
                </div>
              </div>

              {/* Drawer Footer */}
              <div
                className={`px-6 py-4 border-t flex items-center justify-end gap-2.5 shrink-0 ${
                  isLight
                    ? 'border-[#e6eee7] bg-[#f9fbf9]'
                    : 'border-[#212d23] bg-[#0f1510]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    isLight
                      ? 'border-[#d6e0d7] text-[#3f5241] hover:bg-[#eef4ef]'
                      : 'border-[#29372c] text-[#a5b7a8] hover:bg-white/5'
                  }`}
                >
                  {cs.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitForm}
                  className="px-5 py-2.5 rounded-xl bg-[#2ece72] text-[#0d140f] text-sm font-black transition-all hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {cs.saveItem}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>,
      document.body
    );
  };

  // ── Main Render ────────────────────────────────────────────────────────────

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const rowCount = monthGridDays.length === 42 ? 'grid-rows-6' : 'grid-rows-5';
  const selectedDayEntries = entriesByDate.get(selectedDayKey) || [];

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`w-full h-full flex flex-col overflow-hidden ${
        isLight ? 'bg-[#f4f7f4] text-[#0f1811]' : 'bg-[#0b100c] text-[#eef5ef]'
      }`}
    >
      {/* Top Toolbar */}
      {/* Top Application Header with User Profile */}
      <div
        className={`shrink-0 px-4 sm:px-6 lg:px-8 py-3.5 border-b flex items-center justify-between gap-4 select-none ${
          isLight
            ? 'bg-[#f8fbf8] border-[#e2ebe3]'
            : 'bg-[#0e1410] border-[#18221a]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard', 'push_back')}
            className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isLight
                ? 'bg-white border-[#d6e0d7] text-[#28382a] hover:bg-[#f0f5f1]'
                : 'bg-[#151d17] border-[#263329] text-[#c7d6c9] hover:bg-white/5'
            }`}
            aria-label="Back"
          >
            <ArrowLeft size={18} className={isRTL ? 'rotate-180' : ''} />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black tracking-tight leading-tight truncate">
              {cs.title}
            </h1>
            <p
              className={`hidden sm:block text-xs font-medium truncate mt-0.5 ${
                isLight ? 'text-[#5b6e5d]' : 'text-[#849687]'
              }`}
            >
              {cs.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Pro/Trial badge + Bell + Settings + User Profile Avatar */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2">
            {isPaidPro ? (
              <span className="bg-[#2ece72]/15 text-[#2ece72] font-black text-[10px] tracking-widest uppercase px-2.5 py-1.5 rounded-lg border border-[#2ece72]/20 select-none">
                ♛ PRO
              </span>
            ) : trialStatus.isActive ? (
              <button
                type="button"
                onClick={() => onNavigate('billing', 'push')}
                className={`font-black text-[10px] tracking-wider uppercase px-2.5 py-1.5 rounded-lg border transition-all active:scale-95 cursor-pointer ${
                  isLight
                    ? 'bg-[#eef6f0] hover:bg-[#dff0e3] border-[#129c47]/30'
                    : 'bg-[#2ece72]/15 hover:bg-[#2ece72]/25 border-[#2ece72]/25'
                }`}
              >
                <span className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}>
                  ♛ {t.dashboard.proTrialBadge || 'PRO Trial'} · {trialDaysText}
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                if (onOpenCalendarIntegrations) {
                  onOpenCalendarIntegrations();
                } else {
                  onNavigate('integrations', 'push');
                }
              }}
              aria-label={t.navigation.settings}
              title={syncStrings.calendarAppsTitle}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                isLight
                  ? 'bg-[#eef3ef] text-[#1a251c] hover:text-[#129c47] hover:bg-[#e3ece5]'
                  : 'bg-white/5 text-[#869486] hover:text-[#2ece72] hover:bg-white/10'
              }`}
            >
              <Settings size={18} />
            </button>
          </div>

          <span
            className={`hidden sm:inline-block w-px h-7 ${
              isLight ? 'bg-[#dce5dd]' : 'bg-[#1d261f]/80'
            }`}
          />

          <button
            type="button"
            onClick={() => onNavigate('account-settings', 'push')}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-[#2f372f] border-2 border-[#2ece72] shadow-md cursor-pointer active:scale-95 transition-all hover:opacity-85 select-none shrink-0"
            title={(userProfile as any)?.fullName || userProfile?.name || 'User Profile'}
            aria-label={t.settings.account}
          >
            <img
              alt="Profile"
              src={getDefaultAvatarIcon(userProfile?.name || '', userProfile?.image)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON;
              }}
            />
          </button>
        </div>
      </div>

      {/* Calendar Controls Toolbar */}
      <header
        className={`shrink-0 px-4 sm:px-6 lg:px-8 py-3 border-b flex flex-col gap-3 ${
          isLight
            ? 'bg-white border-[#dde7de]'
            : 'bg-[#101611] border-[#1f2b21]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Date Navigation + Active Month/Range */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleGoToday}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white border-[#d6e0d7] text-[#172318] hover:border-[#2ece72]'
                    : 'bg-[#151d17] border-[#27352a] text-[#eef5ef] hover:border-[#2ece72]/60'
                }`}
              >
                {cs.today}
              </button>

              <div
                className={`inline-flex items-center rounded-xl border overflow-hidden ${
                  isLight
                    ? 'bg-white border-[#d6e0d7]'
                    : 'bg-[#151d17] border-[#27352a]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className={`p-1.5 sm:p-2 transition-colors cursor-pointer ${
                    isLight ? 'hover:bg-[#f1f6f2]' : 'hover:bg-white/10'
                  }`}
                  aria-label="Previous"
                >
                  <PrevIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className={`p-1.5 sm:p-2 transition-colors cursor-pointer ${
                    isLight ? 'hover:bg-[#f1f6f2]' : 'hover:bg-white/10'
                  }`}
                  aria-label="Next"
                >
                  <NextIcon size={16} />
                </button>
              </div>
            </div>

            <h1 className="text-base sm:text-xl font-extrabold tracking-tight truncate tabular-nums">
              {headerDateLabel}
            </h1>
          </div>

          {/* Right: Property Filter + Type Filter + View Mode + New Item */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto justify-between lg:justify-end">
            {/* Custom Property Filter Dropdown */}
            <PropertyDropdown
              properties={properties}
              value={selectedPropertyFilter}
              onChange={setSelectedPropertyFilter}
              includeAllOption
              allLabel={cs.allProperties}
              searchPlaceholder={cs.searchProperties}
              selectPlaceholder={cs.selectProperty}
              phasesLabels={cs.phases}
              isLight={isLight}
              isRTL={isRTL}
              className="flex-1 sm:flex-initial sm:w-56"
            />

            {/* Type Filter Dropdown */}
            <div ref={typeFilterRef} className="relative">
              <button
                type="button"
                onClick={() => setIsTypeFilterOpen((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  selectedTypeFilter !== 'all'
                    ? 'border-[#2ece72] text-[#2ece72] bg-[#2ece72]/10'
                    : isLight
                    ? 'bg-white border-[#d6e0d7] text-[#2c3d2e] hover:border-[#2ece72]'
                    : 'bg-[#151c16] border-[#263228] text-[#d3e0d5] hover:border-[#2ece72]/60'
                }`}
              >
                <Filter size={14} />
                <span className="hidden sm:inline">{cs.types[selectedTypeFilter]}</span>
                <ChevronDown size={14} />
              </button>

              {isTypeFilterOpen && (
                <div
                  className={`absolute z-50 mt-1.5 w-48 rounded-xl border shadow-xl p-1.5 space-y-0.5 ${
                    isRTL ? 'left-0' : 'right-0'
                  } ${
                    isLight
                      ? 'bg-white border-[#d6e0d7]'
                      : 'bg-[#141b15] border-[#29362b]'
                  }`}
                >
                  {(
                    [
                      'all',
                      'milestone',
                      'task',
                      'expense',
                      'income',
                      'tenant_arrival',
                      'event',
                      'other',
                    ] as const
                  ).map((cat) => {
                    const isSelected = selectedTypeFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedTypeFilter(cat);
                          setIsTypeFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2ece72]/15 text-[#2ece72]'
                            : isLight
                            ? 'text-[#1c281e] hover:bg-[#f2f6f3]'
                            : 'text-[#d9e5db] hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {cat !== 'all' && (
                            <span
                              className={`w-2 h-2 rounded-full ${CATEGORY_STYLES[cat].dot}`}
                            />
                          )}
                          <span>{cs.types[cat]}</span>
                        </span>
                        {isSelected && <Check size={14} className="text-[#2ece72]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sync & External Calendars Popover Button */}
            <div ref={syncPopoverRef} className="relative">
              <input
                ref={icalFileInputRef}
                type="file"
                accept=".ics,.ical,text/calendar"
                onChange={handleQuickIcalUpload}
                className="hidden"
              />
              {(() => {
                const activeLayerCount =
                  externalCalendars.filter((c) => c.enabled && c.visible).length +
                  holidayCountries.filter((c) => c.enabled && c.visible).length;
                return (
                  <button
                    type="button"
                    onClick={() => setIsSyncPopoverOpen((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      activeLayerCount > 0
                        ? 'border-[#2ece72] text-[#2ece72] bg-[#2ece72]/10'
                        : isLight
                        ? 'bg-white border-[#d6e0d7] text-[#2c3d2e] hover:border-[#2ece72]'
                        : 'bg-[#151c16] border-[#263228] text-[#d3e0d5] hover:border-[#2ece72]/60'
                    }`}
                  >
                    <RefreshCw size={14} />
                    <span className="hidden sm:inline">{syncStrings.syncCalendarsBtn}</span>
                    {activeLayerCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#2ece72] text-[#0d140f] text-[10px] font-black">
                        {activeLayerCount}
                      </span>
                    )}
                  </button>
                );
              })()}

              {isSyncPopoverOpen && (
                <div
                  className={`absolute z-50 mt-2 w-80 sm:w-96 rounded-2xl border shadow-2xl overflow-hidden ${
                    isRTL ? 'left-0' : 'right-0'
                  } ${
                    isLight
                      ? 'bg-white border-[#d2ded4] text-[#0f1811]'
                      : 'bg-[#131b14] border-[#29382c] text-[#eef5ef]'
                  }`}
                >
                  {/* Popover Header */}
                  <div
                    className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                      isLight ? 'border-[#e6eee7]' : 'border-[#212d23]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold truncate">{syncStrings.syncPopoverTitle}</p>
                      <p className={`text-[11px] truncate ${isLight ? 'text-[#5b6e5d]' : 'text-[#849687]'}`}>
                        {syncStrings.syncPopoverSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSyncPopoverOpen(false)}
                      className={`p-1 rounded-lg cursor-pointer ${
                        isLight ? 'hover:bg-[#edf3ee]' : 'hover:bg-white/10'
                      }`}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-3.5 space-y-3.5 max-h-[65vh] overflow-y-auto">
                    {/* Quick Import .ics Button */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-[#556857]' : 'text-[#849687]'}`}>
                          {syncStrings.externalLayersHeading}
                        </span>
                        <span className={`text-[11px] font-bold ${isLight ? 'text-[#556857]' : 'text-[#849687]'}`}>
                          {syncStrings.calendarsLimitBadge
                            .replace('{count}', String(externalCalendars.length))
                            .replace('{max}', String(MAX_EXTERNAL_CALENDARS))}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={externalCalendars.length >= MAX_EXTERNAL_CALENDARS}
                        onClick={() => icalFileInputRef.current?.click()}
                        className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isLight
                            ? 'bg-[#f4fbf6] border-[#2ece72] text-[#117a3e] hover:bg-[#e7f7ec]'
                            : 'bg-[#2ece72]/12 border-[#2ece72]/40 text-[#2ece72] hover:bg-[#2ece72]/20'
                        }`}
                      >
                        <Upload size={14} />
                        <span>{syncStrings.uploadIcalBtn}</span>
                      </button>

                      {syncNotice && (
                        <div
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                            syncNotice.type === 'success'
                              ? isLight
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-[#2ece72]/12 border-[#2ece72]/30 text-[#8ff0b7]'
                              : isLight
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-rose-500/12 border-rose-500/30 text-rose-300'
                          }`}
                        >
                          {syncNotice.type === 'success' ? (
                            <CheckCircle2 size={14} className="shrink-0" />
                          ) : (
                            <AlertCircle size={14} className="shrink-0" />
                          )}
                          <span>{syncNotice.message}</span>
                        </div>
                      )}

                      {/* Connected / Uploaded External Calendars List */}
                      {externalCalendars.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {externalCalendars.map((cal) => (
                            <div
                              key={cal.id}
                              className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border ${
                                isLight
                                  ? 'bg-[#f8fbf8] border-[#dce7dd]'
                                  : 'bg-[#0e140f] border-[#223025]'
                              } ${!cal.enabled || !cal.visible ? 'opacity-60' : ''}`}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: cal.color }}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold truncate">{cal.name}</p>
                                  <p className={`text-[10px] ${isLight ? 'text-[#5f7261]' : 'text-[#7f9283]'}`}>
                                    {syncStrings.eventsCount.replace('{count}', String(cal.events?.length || 0))}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  title={cal.visible ? syncStrings.hideLayer : syncStrings.showLayer}
                                  onClick={() =>
                                    onUpdateExternalCalendars?.(
                                      externalCalendars.map((c) =>
                                        c.id === cal.id ? { ...c, visible: !c.visible } : c
                                      )
                                    )
                                  }
                                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                    isLight ? 'hover:bg-[#e8f0e9]' : 'hover:bg-white/10'
                                  }`}
                                >
                                  {cal.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                                </button>
                                <button
                                  type="button"
                                  title={syncStrings.deleteCalendarBtn}
                                  onClick={() =>
                                    onUpdateExternalCalendars?.(
                                      externalCalendars.filter((c) => c.id !== cal.id)
                                    )
                                  }
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/12 transition-colors cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Public Holidays Layers */}
                    {holidayCountries.length > 0 && (
                      <div
                        className={`pt-3 border-t space-y-1.5 ${
                          isLight ? 'border-[#e6eee7]' : 'border-[#212d23]'
                        }`}
                      >
                        <span className={`block text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-[#556857]' : 'text-[#849687]'}`}>
                          {syncStrings.holidaysLayersHeading}
                        </span>
                        {holidayCountries.map((hc) => (
                          <div
                            key={hc.code}
                            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border ${
                              isLight
                                ? 'bg-amber-50/60 border-amber-200/80'
                                : 'bg-amber-500/8 border-amber-400/20'
                            } ${!hc.visible ? 'opacity-60' : ''}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm leading-none">{hc.flag}</span>
                              <span className="text-xs font-bold truncate">{hc.name}</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                title={hc.visible ? syncStrings.hideLayer : syncStrings.showLayer}
                                onClick={() =>
                                  onUpdateHolidayCountries?.(
                                    holidayCountries.map((c) =>
                                      c.code === hc.code ? { ...c, visible: !c.visible } : c
                                    )
                                  )
                                }
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  isLight ? 'hover:bg-amber-100' : 'hover:bg-white/10'
                                }`}
                              >
                                {hc.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                              </button>
                              <button
                                type="button"
                                title={syncStrings.deleteCalendarBtn}
                                onClick={() =>
                                  onUpdateHolidayCountries?.(
                                    holidayCountries.filter((c) => c.code !== hc.code)
                                  )
                                }
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/12 transition-colors cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Link: Settings -> Integrations -> Calendars */}
                  <div
                    className={`px-3.5 py-2.5 border-t ${
                      isLight ? 'border-[#e6eee7] bg-[#f8fbf8]' : 'border-[#212d23] bg-[#0f1510]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsSyncPopoverOpen(false);
                        if (onOpenCalendarIntegrations) {
                          onOpenCalendarIntegrations();
                        } else {
                          onNavigate('integrations', 'push');
                        }
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#2ece72]/15 text-[#2ece72] hover:bg-[#2ece72]/25 text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      <span>{syncStrings.manageInIntegrations}</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* View Switcher (Month, Week, Day — default Month, persisted per user) */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border ${
                isLight
                  ? 'bg-[#f1f6f2] border-[#dce6dd]'
                  : 'bg-[#0c120d] border-[#222f24]'
              }`}
            >
              {(
                [
                  { id: 'month', label: cs.monthView },
                  { id: 'week', label: cs.weekView },
                  { id: 'day', label: cs.dayView },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSetViewMode(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    viewMode === tab.id
                      ? 'bg-[#2ece72] text-[#0d140f]'
                      : isLight
                      ? 'text-[#4c5e4e] hover:text-[#111912]'
                      : 'text-[#87998a] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Primary CTA: New Calendar Item */}
            <button
              type="button"
              onClick={() => openCreateDrawer()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2ece72] text-[#0d140f] text-xs sm:text-sm font-black hover:brightness-105 transition-all cursor-pointer shrink-0"
            >
              <Plus size={16} strokeWidth={2.8} />
              <span>{cs.newItem}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Calendar Canvas (fills remaining 100% height) */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* ── MONTH VIEW ── */}
        {viewMode === 'month' && (
          <>
            {/* Desktop / Tablet Full-Page Month Grid */}
            <div className="hidden md:flex flex-1 min-h-0 flex-col">
              {/* Weekday Headers */}
              <div
                className={`grid grid-cols-7 border-b shrink-0 ${
                  isLight
                    ? 'bg-[#f8fbf8] border-[#dde7de]'
                    : 'bg-[#0e140f] border-[#1f2b21]'
                }`}
              >
                {cs.weekdaysShort.map((day, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-center ${
                      isLight ? 'text-[#556857]' : 'text-[#819484]'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Full-Height 7-Column Grid */}
              <div
                className={`flex-1 min-h-0 grid grid-cols-7 ${rowCount} ${
                  isLight ? 'bg-[#dde7de]' : 'bg-[#1c271e]'
                } gap-px`}
              >
                {monthGridDays.map((cell) => {
                  const dayItems = entriesByDate.get(cell.key) || [];
                  const isToday = cell.key === todayKey;
                  const maxVisible = monthGridDays.length === 42 ? 3 : 4;
                  const visibleChips = dayItems.slice(0, maxVisible);
                  const hiddenCount = dayItems.length - visibleChips.length;

                  return (
                    <div
                      key={cell.key}
                      onClick={() => setSelectedDayKey(cell.key)}
                      className={`group relative flex flex-col min-h-0 p-1.5 overflow-hidden transition-colors ${
                        cell.inCurrentMonth
                          ? isLight
                            ? 'bg-white'
                            : 'bg-[#101611]'
                          : isLight
                          ? 'bg-[#f6f9f6]'
                          : 'bg-[#0c110d]'
                      }`}
                    >
                      {/* Cell Header: Date Number + Hover Quick Add */}
                      <div className="flex items-center justify-between mb-1 shrink-0 px-0.5">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold tabular-nums ${
                            isToday
                              ? 'bg-[#2ece72] text-[#0d140f] font-black'
                              : cell.inCurrentMonth
                              ? isLight
                                ? 'text-[#162217]'
                                : 'text-[#dce7de]'
                              : isLight
                              ? 'text-[#9aac9c]'
                              : 'text-[#556458]'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCreateDrawer(cell.key);
                          }}
                          title={cs.addForThisDay}
                          className={`opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-md transition-all cursor-pointer ${
                            isLight
                              ? 'text-[#4e6150] hover:bg-[#e8f2ea] hover:text-[#158044]'
                              : 'text-[#869789] hover:bg-white/10 hover:text-[#2ece72]'
                          }`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Event Chips */}
                      <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-hidden">
                        {visibleChips.map((entry) => renderEntryChip(entry, true))}
                        {hiddenCount > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOverflowDayKey(cell.key);
                            }}
                            className={`text-start px-1.5 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                              isLight
                                ? 'text-[#39503b] hover:bg-[#edf4ee]'
                                : 'text-[#96ab9a] hover:bg-white/10'
                            }`}
                          >
                            {cs.moreItems.replace('{count}', String(hiddenCount))}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Responsive Month View (Compact Grid + Selected Day List) */}
            <div className="flex md:hidden flex-1 min-h-0 flex-col overflow-hidden">
              <div
                className={`shrink-0 border-b px-2 pt-2 pb-2.5 ${
                  isLight
                    ? 'bg-white border-[#dde7de]'
                    : 'bg-[#101611] border-[#1f2b21]'
                }`}
              >
                <div className="grid grid-cols-7 mb-1">
                  {cs.weekdaysShort.map((d, i) => (
                    <div
                      key={i}
                      className={`text-center text-[10px] font-bold uppercase ${
                        isLight ? 'text-[#617363]' : 'text-[#7e9181]'
                      }`}
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-y-1">
                  {monthGridDays.map((cell) => {
                    const dayItems = entriesByDate.get(cell.key) || [];
                    const isToday = cell.key === todayKey;
                    const isSelected = cell.key === selectedDayKey;
                    const uniqueCats: CalendarItemCategory[] = Array.from<CalendarItemCategory>(
                      new Set<CalendarItemCategory>(dayItems.map((it) => it.category))
                    ).slice(0, 3);

                    return (
                      <button
                        key={cell.key}
                        type="button"
                        onClick={() => setSelectedDayKey(cell.key)}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2ece72] text-[#0d140f]'
                            : isToday
                            ? isLight
                              ? 'bg-[#2ece72]/15 text-[#13743c]'
                              : 'bg-[#2ece72]/15 text-[#2ece72]'
                            : cell.inCurrentMonth
                            ? ''
                            : 'opacity-40'
                        }`}
                      >
                        <span className="text-xs font-bold tabular-nums leading-none">
                          {cell.date.getDate()}
                        </span>
                        <span className="flex items-center gap-0.5 mt-1 h-1.5">
                          {uniqueCats.map((cat) => (
                            <span
                              key={cat}
                              className={`w-1.5 h-1.5 rounded-full ${
                                isSelected ? 'bg-[#0d140f]' : CATEGORY_STYLES[cat].dot
                              }`}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Day Scrollable Items */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-extrabold tabular-nums">
                    {formatDisplayDate(selectedDayKey, cs.locale)}
                  </h2>
                  <button
                    type="button"
                    onClick={() => openCreateDrawer(selectedDayKey)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2ece72] cursor-pointer"
                  >
                    <Plus size={14} />
                    {cs.addForThisDay}
                  </button>
                </div>

                {selectedDayEntries.length === 0 ? (
                  <div
                    className={`rounded-2xl border border-dashed p-6 text-center text-xs font-semibold ${
                      isLight
                        ? 'border-[#d3dfd4] text-[#607262] bg-white'
                        : 'border-[#253328] text-[#809283] bg-[#101611]'
                    }`}
                  >
                    {cs.noItemsOnDay}
                  </div>
                ) : (
                  selectedDayEntries.map((entry) => renderEntryChip(entry, false))
                )}
              </div>
            </div>
          </>
        )}

        {/* ── WEEK VIEW ── */}
        {viewMode === 'week' && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div
              className={`grid grid-cols-7 border-b shrink-0 ${
                isLight
                  ? 'bg-[#f8fbf8] border-[#dde7de]'
                  : 'bg-[#0e140f] border-[#1f2b21]'
              }`}
            >
              {weekDays.map((day, idx) => {
                const isToday = day.key === todayKey;
                return (
                  <div
                    key={day.key}
                    className="px-2 py-2.5 text-center flex flex-col items-center gap-1"
                  >
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        isLight ? 'text-[#556857]' : 'text-[#819484]'
                      }`}
                    >
                      {cs.weekdaysShort[idx]}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-extrabold tabular-nums ${
                        isToday
                          ? 'bg-[#2ece72] text-[#0d140f]'
                          : isLight
                          ? 'text-[#121c13]'
                          : 'text-[#eef5ef]'
                      }`}
                    >
                      {day.date.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className={`flex-1 min-h-0 grid grid-cols-7 gap-px ${
                isLight ? 'bg-[#dde7de]' : 'bg-[#1c271e]'
              }`}
            >
              {weekDays.map((day) => {
                const items = entriesByDate.get(day.key) || [];
                return (
                  <div
                    key={day.key}
                    className={`flex flex-col min-h-0 p-2 overflow-y-auto gap-1.5 ${
                      isLight ? 'bg-white' : 'bg-[#101611]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openCreateDrawer(day.key)}
                      className={`w-full py-1 rounded-lg border border-dashed text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0 ${
                        isLight
                          ? 'border-[#d8e3d9] text-[#5e7160] hover:border-[#2ece72] hover:text-[#168545]'
                          : 'border-[#243227] text-[#7a8d7e] hover:border-[#2ece72]/60 hover:text-[#2ece72]'
                      }`}
                    >
                      <Plus size={12} />
                      <span>{cs.addForThisDay}</span>
                    </button>
                    {items.map((entry) => renderEntryChip(entry, false))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── DAY VIEW ── */}
        {viewMode === 'day' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Day Banner Strip */}
            <div
              className={`shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-b flex flex-wrap items-center justify-between gap-3 ${
                isLight
                  ? 'bg-[#f8fbf8] border-[#dde7de]'
                  : 'bg-[#0e140f] border-[#1f2b21]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 tabular-nums ${
                    selectedDayKey === todayKey
                      ? 'bg-[#2ece72] text-[#0d140f]'
                      : isLight
                      ? 'bg-white border border-[#d6e0d7] text-[#111912]'
                      : 'bg-[#151d17] border border-[#27352a] text-[#eef5ef]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase leading-none opacity-80">
                    {cs.weekdaysShort[dateFromKey(selectedDayKey).getDay()]}
                  </span>
                  <span className="text-lg font-black leading-tight">
                    {dateFromKey(selectedDayKey).getDate()}
                  </span>
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold tabular-nums">
                    {formatDisplayDate(selectedDayKey, cs.locale)}
                    {selectedDayKey === todayKey ? ` · ${cs.today}` : ''}
                  </h2>
                  <p
                    className={`text-xs font-medium ${
                      isLight ? 'text-[#5b6e5d]' : 'text-[#899b8c]'
                    }`}
                  >
                    {selectedDayEntries.length}{' '}
                    {selectedDayEntries.length === 1
                      ? cs.types.event.toLowerCase()
                      : cs.title.toLowerCase()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCreateDrawer(selectedDayKey)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white border-[#d6e0d7] text-[#167e42] hover:border-[#2ece72]'
                    : 'bg-[#151d17] border-[#27352a] text-[#2ece72] hover:border-[#2ece72]/60'
                }`}
              >
                <Plus size={14} />
                <span>{cs.addForThisDay}</span>
              </button>
            </div>

            {/* Day Items List */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5">
              {selectedDayEntries.length === 0 ? (
                <div
                  className={`max-w-lg mx-auto mt-10 rounded-2xl border border-dashed p-10 text-center ${
                    isLight
                      ? 'bg-white border-[#d4e0d5] text-[#5c6f5e]'
                      : 'bg-[#101611] border-[#253328] text-[#859788]'
                  }`}
                >
                  <Clock size={28} className="mx-auto mb-3 opacity-60" />
                  <p className="text-sm font-semibold mb-4">{cs.noItemsOnDay}</p>
                  <button
                    type="button"
                    onClick={() => openCreateDrawer(selectedDayKey)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2ece72] text-[#0d140f] text-xs font-black hover:brightness-105 cursor-pointer"
                  >
                    <Plus size={14} />
                    {cs.addForThisDay}
                  </button>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto space-y-2.5">
                  {selectedDayEntries.map((entry) => {
                    const isExternal = entry.entrySource === 'external';
                    const isHoliday = entry.entrySource === 'holiday';
                    const style = CATEGORY_STYLES[entry.category];
                    const Icon = isExternal ? Link2 : isHoliday ? Globe : style.icon;
                    const inactive = isEntryInactive(entry);
                    return (
                      <div
                        key={entry.id}
                        role="button"
                        tabIndex={0}
                        style={
                          isExternal
                            ? {
                                borderInlineStartWidth: '4px',
                                borderInlineStartColor: entry.externalColor || '#6366f1',
                              }
                            : undefined
                        }
                        onMouseEnter={(e) =>
                          handleEntryMouseEnter(entry, e.currentTarget)
                        }
                        onMouseLeave={handleEntryMouseLeave}
                        onClick={(e) =>
                          handleEntryClick(entry, e.currentTarget, e)
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleEntryClick(
                              entry,
                              e.currentTarget,
                              e as unknown as React.MouseEvent
                            );
                          }
                        }}
                        className={`w-full text-start px-4 py-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                          isHoliday
                            ? isLight
                              ? 'bg-amber-50/70 border-amber-300 hover:border-amber-400'
                              : 'bg-amber-500/10 border-amber-400/35 hover:border-amber-400/60'
                            : isExternal
                            ? isLight
                              ? 'bg-indigo-50/40 border-dashed border-indigo-300 hover:border-indigo-400'
                              : 'bg-indigo-500/8 border-dashed border-indigo-400/35 hover:border-indigo-400/60'
                            : isLight
                            ? 'bg-white border-[#dce6dd] hover:border-[#2ece72]'
                            : 'bg-[#111812] border-[#222f24] hover:border-[#2ece72]/60'
                        } ${
                          inactive
                            ? 'opacity-35 saturate-50 hover:opacity-65'
                            : 'opacity-100'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                              isHoliday
                                ? isLight
                                  ? 'bg-amber-100 border-amber-300 text-amber-800'
                                  : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                                : isExternal
                                ? isLight
                                  ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                                  : 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'
                                : isLight
                                ? style.chipLight
                                : style.chipDark
                            }`}
                          >
                            {isHoliday && entry.holidayFlag ? (
                              <span className="text-lg leading-none">{entry.holidayFlag}</span>
                            ) : (
                              <Icon size={18} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">
                              {entry.title}
                            </p>
                            <p
                              className={`text-xs font-medium truncate mt-0.5 ${
                                isLight ? 'text-[#5b6e5d]' : 'text-[#899b8c]'
                              }`}
                            >
                              {isHoliday
                                ? `${entry.propertyName} · ${syncStrings.publicHolidayType}`
                                : isExternal
                                ? `${entry.propertyName} · ${syncStrings.externalCalendarType}${entry.location ? ` · ${entry.location}` : ''}`
                                : `${entry.propertyName} · ${cs.types[entry.category]} · ${cs.phases[entry.phase]}`}
                            </p>
                            {entry.notes && (
                              <p
                                className={`text-[11px] truncate mt-1 ${
                                  isLight ? 'text-[#6c7f6e]' : 'text-[#758879]'
                                }`}
                              >
                                {entry.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {entry.amount !== undefined && (
                            <span className="text-sm font-extrabold tabular-nums">
                              {entry.currencySymbol}
                              {entry.amount.toLocaleString()}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                            <span
                              className={`w-2 h-2 rounded-full ${getStatusDotColor(
                                entry.status
                              )}`}
                            />
                            {cs.statuses[entry.status]}
                          </span>
                          {entry.customEventId && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCustomEvent(entry);
                              }}
                              title={cs.deleteItem}
                              aria-label={cs.deleteItem}
                              className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Portaled Overlays */}
      {renderTooltipPortal()}
      {renderOverflowModal()}
      {renderCreateDrawer()}
    </div>
  );
};
