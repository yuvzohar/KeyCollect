import {
  ExternalCalendarEvent,
  ExternalCalendarProvider,
  ExternalCalendarSource,
  HolidayCountryConfig,
} from '../types';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from './storage';

export const MAX_EXTERNAL_CALENDARS = 3;
export const MAX_HOLIDAY_COUNTRIES = 3;

export const EXTERNAL_CALENDAR_PALETTE = [
  '#6366f1', // Indigo
  '#ec4899', // Rose/Pink
  '#06b6d4', // Cyan
] as const;

export function pickNextCalendarColor(existing: ExternalCalendarSource[]): string {
  const used = new Set(existing.map((c) => c.color));
  for (const color of EXTERNAL_CALENDAR_PALETTE) {
    if (!used.has(color)) return color;
  }
  return EXTERNAL_CALENDAR_PALETTE[existing.length % EXTERNAL_CALENDAR_PALETTE.length];
}

// ── Local Storage Persistence (backup alongside Firestore UserProfile) ────────

const EXT_CALENDARS_STORAGE_KEY = 'keycollect_external_calendars_v1';
const HOLIDAY_COUNTRIES_STORAGE_KEY = 'keycollect_holiday_countries_v1';

function scopedKey(base: string, email?: string): string {
  const clean = (email || '').trim().toLowerCase();
  return clean ? `${base}_${clean}` : base;
}

export function loadLocalExternalCalendars(email?: string): ExternalCalendarSource[] {
  try {
    const raw =
      safeLocalStorageGetItem(scopedKey(EXT_CALENDARS_STORAGE_KEY, email)) ||
      safeLocalStorageGetItem(EXT_CALENDARS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_EXTERNAL_CALENDARS) : [];
  } catch {
    return [];
  }
}

export function saveLocalExternalCalendars(
  calendars: ExternalCalendarSource[],
  email?: string
): void {
  const capped = calendars.slice(0, MAX_EXTERNAL_CALENDARS);
  const serialized = JSON.stringify(capped);
  safeLocalStorageSetItem(scopedKey(EXT_CALENDARS_STORAGE_KEY, email), serialized);
  safeLocalStorageSetItem(EXT_CALENDARS_STORAGE_KEY, serialized);
}

export function loadLocalHolidayCountries(email?: string): HolidayCountryConfig[] {
  try {
    const raw =
      safeLocalStorageGetItem(scopedKey(HOLIDAY_COUNTRIES_STORAGE_KEY, email)) ||
      safeLocalStorageGetItem(HOLIDAY_COUNTRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HOLIDAY_COUNTRIES) : [];
  } catch {
    return [];
  }
}

export function saveLocalHolidayCountries(
  countries: HolidayCountryConfig[],
  email?: string
): void {
  const capped = countries.slice(0, MAX_HOLIDAY_COUNTRIES);
  const serialized = JSON.stringify(capped);
  safeLocalStorageSetItem(scopedKey(HOLIDAY_COUNTRIES_STORAGE_KEY, email), serialized);
  safeLocalStorageSetItem(HOLIDAY_COUNTRIES_STORAGE_KEY, serialized);
}

// ── Client-Side RFC-5545 iCal Parser & Validator ─────────────────────────────

export interface ParsedICalResult {
  valid: boolean;
  error?: string;
  calendarName: string;
  events: ExternalCalendarEvent[];
}

function unescapeICalText(val: string): string {
  return val
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function parseICalDateValue(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const compact = trimmed.match(/^(\d{4})(\d{2})(\d{2})/);
  if (compact) {
    const y = Number(compact[1]);
    const m = Number(compact[2]);
    const d = Number(compact[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 1970 && y <= 2100) {
      return `${compact[1]}-${compact[2]}-${compact[3]}`;
    }
  }
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }
  return '';
}

export function parseAndValidateICal(
  rawText: string,
  fallbackName = 'Imported iCal'
): ParsedICalResult {
  if (!rawText || typeof rawText !== 'string') {
    return {
      valid: false,
      error: 'The file is empty.',
      calendarName: fallbackName,
      events: [],
    };
  }

  const trimmed = rawText.trim();
  if (!trimmed.includes('BEGIN:VCALENDAR') || !trimmed.includes('END:VCALENDAR')) {
    return {
      valid: false,
      error: 'Invalid iCal (.ics) file. Missing BEGIN:VCALENDAR / END:VCALENDAR structure.',
      calendarName: fallbackName,
      events: [],
    };
  }

  const lines = trimmed.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const unfolded: string[] = [];
  for (const line of lines) {
    if (line.startsWith(' ') || line.startsWith('\t')) {
      if (unfolded.length > 0) {
        unfolded[unfolded.length - 1] += line.substring(1);
      }
    } else {
      unfolded.push(line);
    }
  }

  let calendarName = '';
  const rawEvents: Record<string, string>[] = [];
  let current: Record<string, string> | null = null;
  let subDepth = 0;

  for (const rawLine of unfolded) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line === 'BEGIN:VEVENT') {
      current = {};
      subDepth = 0;
      continue;
    }
    if (line === 'END:VEVENT') {
      if (current) {
        rawEvents.push(current);
        current = null;
      }
      subDepth = 0;
      continue;
    }
    if (current) {
      if (line.startsWith('BEGIN:')) {
        subDepth++;
        continue;
      }
      if (line.startsWith('END:')) {
        subDepth = Math.max(0, subDepth - 1);
        continue;
      }
      if (subDepth > 0) continue;
    }

    const colonIdx = rawLine.indexOf(':');
    if (colonIdx === -1) continue;
    const key = rawLine.substring(0, colonIdx).split(';')[0].trim().toUpperCase();
    const val = rawLine.substring(colonIdx + 1);

    if (!current) {
      if (key === 'X-WR-CALNAME' && !calendarName) {
        calendarName = unescapeICalText(val);
      }
    } else {
      current[key] = val;
    }
  }

  const events: ExternalCalendarEvent[] = [];
  for (let i = 0; i < rawEvents.length && events.length < 500; i++) {
    const ev = rawEvents[i];
    const date = parseICalDateValue(ev.DTSTART);
    if (!date) continue;
    const endDate = parseICalDateValue(ev.DTEND) || undefined;
    const title = unescapeICalText(ev.SUMMARY || 'External Event').slice(0, 180);
    const description = ev.DESCRIPTION
      ? unescapeICalText(ev.DESCRIPTION).slice(0, 400)
      : undefined;
    const location = ev.LOCATION ? unescapeICalText(ev.LOCATION).slice(0, 180) : undefined;
    const status = (ev.STATUS || '').toLowerCase() === 'cancelled' ? 'cancelled' : 'scheduled';
    const uid = (ev.UID || `ics-${i}-${date}`).trim().slice(0, 120);

    events.push({
      id: uid,
      title,
      date,
      endDate: endDate && endDate >= date ? endDate : undefined,
      description,
      location,
      status,
    });
  }

  return {
    valid: true,
    calendarName: (calendarName || fallbackName).slice(0, 80),
    events,
  };
}

// ── Backend Proxy Callers ────────────────────────────────────────────────────

export async function fetchExternalICalFeed(url: string): Promise<ParsedICalResult> {
  const res = await fetch('/api/calendar/fetch-ical', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: url.trim() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success) {
    return {
      valid: false,
      error: data?.error || 'Could not load iCal feed from this URL.',
      calendarName: '',
      events: [],
    };
  }
  return {
    valid: true,
    calendarName: data.calendarName || 'External Calendar',
    events: Array.isArray(data.events) ? data.events : [],
  };
}

export async function verifyExternalAppConnection(params: {
  provider: ExternalCalendarProvider;
  mode: 'mcp' | 'api_key' | 'ical_url';
  url?: string;
  apiKey?: string;
}): Promise<{
  success: boolean;
  error?: string;
  calendarName?: string;
  events: ExternalCalendarEvent[];
}> {
  const res = await fetch('/api/calendar/verify-connection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: params.provider,
      mode: params.mode,
      url: params.url?.trim() || undefined,
      apiKey: params.apiKey?.trim() || undefined,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success) {
    return {
      success: false,
      error: data?.error || 'Failed to verify connection.',
      events: [],
    };
  }
  return {
    success: true,
    calendarName: data.calendarName,
    events: Array.isArray(data.events) ? data.events : [],
  };
}

// ── Public Holidays & Observances ────────────────────────────────────────────

export interface HolidayCountryOption {
  code: string;
  name: string;
  flag: string;
}

export interface PublicHolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  localName: string;
  countryCode: string;
  countryName: string;
  flag: string;
}

export const HOLIDAY_COUNTRIES: HolidayCountryOption[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'IL', name: 'Israel', flag: '🇮🇱' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
  { code: 'CY', name: 'Cyprus', flag: '🇨🇾' },
  { code: 'GE', name: 'Georgia', flag: '🇬🇪' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'MA', name: 'Morocco', flag: '🇲🇦' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱' },
  { code: 'CZ', name: 'Czechia', flag: '🇨🇿' },
  { code: 'HU', name: 'Hungary', flag: '🇭🇺' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴' },
  { code: 'BG', name: 'Bulgaria', flag: '🇧🇬' },
  { code: 'HR', name: 'Croatia', flag: '🇭🇷' },
  { code: 'SI', name: 'Slovenia', flag: '🇸🇮' },
  { code: 'SK', name: 'Slovakia', flag: '🇸🇰' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮' },
  { code: 'IS', name: 'Iceland', flag: '🇮🇸' },
  { code: 'EE', name: 'Estonia', flag: '🇪🇪' },
  { code: 'LV', name: 'Latvia', flag: '🇱🇻' },
  { code: 'LT', name: 'Lithuania', flag: '🇱🇹' },
  { code: 'MT', name: 'Malta', flag: '🇲🇹' },
  { code: 'LU', name: 'Luxembourg', flag: '🇱🇺' },
  { code: 'MC', name: 'Monaco', flag: '🇲🇨' },
  { code: 'AD', name: 'Andorra', flag: '🇦🇩' },
  { code: 'AL', name: 'Albania', flag: '🇦🇱' },
  { code: 'ME', name: 'Montenegro', flag: '🇲🇪' },
  { code: 'RS', name: 'Serbia', flag: '🇷🇸' },
  { code: 'BA', name: 'Bosnia and Herzegovina', flag: '🇧🇦' },
  { code: 'MK', name: 'North Macedonia', flag: '🇲🇰' },
  { code: 'MD', name: 'Moldova', flag: '🇲🇩' },
  { code: 'AM', name: 'Armenia', flag: '🇦🇲' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪' },
  { code: 'CR', name: 'Costa Rica', flag: '🇨🇷' },
  { code: 'PA', name: 'Panama', flag: '🇵🇦' },
  { code: 'DO', name: 'Dominican Republic', flag: '🇩🇴' },
  { code: 'UY', name: 'Uruguay', flag: '🇺🇾' },
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰' },
  { code: 'TW', name: 'Taiwan', flag: '🇹🇼' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿' },
];

// Built-in fallback official fixed-date holidays if external API is temporarily unreachable
const FALLBACK_FIXED_HOLIDAYS: Record<string, Array<{ mmdd: string; name: string }>> = {
  US: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '06-19', name: 'Juneteenth National Independence Day' },
    { mmdd: '07-04', name: 'Independence Day' },
    { mmdd: '11-11', name: 'Veterans Day' },
    { mmdd: '12-25', name: 'Christmas Day' },
  ],
  GB: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '12-25', name: 'Christmas Day' },
    { mmdd: '12-26', name: 'Boxing Day' },
  ],
  IL: [
    { mmdd: '04-22', name: 'Yom HaAtzmaut (Independence Day)' },
    { mmdd: '05-01', name: 'Lag BaOmer' },
    { mmdd: '09-12', name: 'Rosh Hashanah' },
    { mmdd: '09-21', name: 'Yom Kippur' },
    { mmdd: '09-26', name: 'Sukkot' },
    { mmdd: '12-05', name: 'Hanukkah' },
  ],
  GR: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-06', name: 'Epiphany' },
    { mmdd: '03-25', name: 'Greek Independence Day' },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '08-15', name: 'Assumption of Mary' },
    { mmdd: '10-28', name: 'Ochi Day' },
    { mmdd: '12-25', name: 'Christmas Day' },
    { mmdd: '12-26', name: 'Glorifying Mother of God' },
  ],
  FR: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '05-08', name: 'Victory in Europe Day' },
    { mmdd: '07-14', name: 'Bastille Day' },
    { mmdd: '08-15', name: 'Assumption Day' },
    { mmdd: '11-01', name: "All Saints' Day" },
    { mmdd: '11-11', name: 'Armistice Day' },
    { mmdd: '12-25', name: 'Christmas Day' },
  ],
  DE: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '10-03', name: 'German Unity Day' },
    { mmdd: '12-25', name: 'Christmas Day' },
    { mmdd: '12-26', name: "St. Stephen's Day" },
  ],
  ES: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-06', name: 'Epiphany' },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '08-15', name: 'Assumption Day' },
    { mmdd: '10-12', name: 'National Day of Spain' },
    { mmdd: '11-01', name: "All Saints' Day" },
    { mmdd: '12-06', name: 'Constitution Day' },
    { mmdd: '12-08', name: 'Immaculate Conception' },
    { mmdd: '12-25', name: 'Christmas Day' },
  ],
  IT: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-06', name: 'Epiphany' },
    { mmdd: '04-25', name: 'Liberation Day' },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '06-02', name: 'Republic Day' },
    { mmdd: '08-15', name: 'Ferragosto' },
    { mmdd: '11-01', name: "All Saints' Day" },
    { mmdd: '12-08', name: 'Immaculate Conception' },
    { mmdd: '12-25', name: 'Christmas Day' },
    { mmdd: '12-26', name: "St. Stephen's Day" },
  ],
  GE: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-07', name: 'Orthodox Christmas' },
    { mmdd: '03-03', name: "Mother's Day" },
    { mmdd: '03-08', name: "International Women's Day" },
    { mmdd: '04-09', name: 'National Unity Day' },
    { mmdd: '05-09', name: 'Day of Victory over Fascism' },
    { mmdd: '05-26', name: 'Independence Day' },
    { mmdd: '08-28', name: "St. Mary's Day" },
    { mmdd: '10-14', name: 'Svetitskhovloba' },
    { mmdd: '11-23', name: "St. George's Day" },
  ],
  CY: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-06', name: 'Epiphany' },
    { mmdd: '03-25', name: 'Greek Independence Day' },
    { mmdd: '04-01', name: 'Cyprus National Day' },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '08-15', name: 'Assumption Day' },
    { mmdd: '10-01', name: 'Cyprus Independence Day' },
    { mmdd: '10-28', name: 'Ochi Day' },
    { mmdd: '12-25', name: 'Christmas Day' },
  ],
  AE: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '12-02', name: 'UAE National Day' },
    { mmdd: '12-03', name: 'UAE National Day Holiday' },
  ],
  RU: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '01-07', name: 'Orthodox Christmas' },
    { mmdd: '02-23', name: 'Defender of the Fatherland Day' },
    { mmdd: '03-08', name: "International Women's Day" },
    { mmdd: '05-01', name: 'Spring and Labour Day' },
    { mmdd: '05-09', name: 'Victory Day' },
    { mmdd: '06-12', name: 'Russia Day' },
    { mmdd: '11-04', name: 'Unity Day' },
  ],
  CN: [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '05-01', name: 'Labour Day' },
    { mmdd: '10-01', name: 'National Day' },
  ],
};

const clientHolidayCache = new Map<string, PublicHolidayItem[]>();

export async function fetchPublicHolidays(
  country: HolidayCountryConfig,
  year: number
): Promise<PublicHolidayItem[]> {
  const code = country.code.toUpperCase();
  const cacheKey = `${year}-${code}`;
  const cached = clientHolidayCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/calendar/holidays/${year}/${code}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.holidays) && data.holidays.length > 0) {
        const mapped: PublicHolidayItem[] = data.holidays.map((h: any, idx: number) => ({
          id: h.id || `hol-${code}-${h.date}-${idx}`,
          date: String(h.date).slice(0, 10),
          name: String(h.name || h.localName || 'Public Holiday'),
          localName: String(h.localName || h.name || 'Public Holiday'),
          countryCode: code,
          countryName: country.name,
          flag: country.flag,
        }));
        clientHolidayCache.set(cacheKey, mapped);
        return mapped;
      }
    }
  } catch {
    // fall through to curated fallback
  }

  const fallbackTemplates = FALLBACK_FIXED_HOLIDAYS[code] || [
    { mmdd: '01-01', name: "New Year's Day" },
    { mmdd: '05-01', name: 'International Workers Day' },
  ];
  const fallbackItems: PublicHolidayItem[] = fallbackTemplates.map((tpl, idx) => ({
    id: `hol-fb-${code}-${year}-${idx}`,
    date: `${year}-${tpl.mmdd}`,
    name: tpl.name,
    localName: tpl.name,
    countryCode: code,
    countryName: country.name,
    flag: country.flag,
  }));
  clientHolidayCache.set(cacheKey, fallbackItems);
  return fallbackItems;
}
