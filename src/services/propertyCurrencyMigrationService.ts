import { Property, Tenant, Bill, Milestone, CalendarCustomItem } from '../types';
import {
  normalizeCurrencyCode,
  fetchLiveExchangeRates,
  BASE_CURRENCIES,
} from './currencyService';

export interface HistoricalRateEntry {
  rate: number;
  effectiveDate: string;
  source: string;
}

export interface PropertyCurrencyConversionResult {
  updatedProperty: Property;
  updatedTenants: Tenant[];
  fromCode: string;
  toCode: string;
  convertedCounts: {
    bills: number;
    milestoneExpenses: number;
    calendarItems: number;
    tenants: number;
    total: number;
  };
  datesFetched: number;
}

function getTodayUtcDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Normalizes any stored date value (ISO string, YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY,
 * Date instance, or Firestore Timestamp) into a clamped YYYY-MM-DD date string.
 */
export function normalizeItemDateToIsoDay(rawDate: unknown, fallbackDate?: unknown): string {
  const todayUtc = getTodayUtcDateStr();

  const tryParse = (val: unknown): string | null => {
    if (!val) return null;

    if (val instanceof Date) {
      if (!Number.isNaN(val.getTime())) {
        return val.toISOString().slice(0, 10);
      }
      return null;
    }

    // Firestore Timestamp-like object
    if (typeof val === 'object' && val !== null) {
      const obj = val as Record<string, unknown>;
      if (typeof obj.toDate === 'function') {
        try {
          const d = (obj.toDate as () => Date)();
          if (d instanceof Date && !Number.isNaN(d.getTime())) {
            return d.toISOString().slice(0, 10);
          }
        } catch {}
      }
      if (typeof obj.seconds === 'number') {
        const d = new Date(obj.seconds * 1000);
        if (!Number.isNaN(d.getTime())) {
          return d.toISOString().slice(0, 10);
        }
      }
      return null;
    }

    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    if (!trimmed) return null;

    // 1. ISO date prefix YYYY-MM-DD
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      const y = Number(isoMatch[1]);
      const m = Number(isoMatch[2]);
      const d = Number(isoMatch[3]);
      if (y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }

    // 2. Slash or dot separated date (DD/MM/YYYY or MM/DD/YYYY or DD.MM.YYYY)
    const slashMatch = trimmed.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    if (slashMatch) {
      const first = Number(slashMatch[1]);
      const second = Number(slashMatch[2]);
      const year = Number(slashMatch[3]);
      if (year >= 2000 && year <= 2100) {
        let day = first;
        let month = second;
        // If second > 12, it must be MM/DD/YYYY
        if (second > 12 && first <= 12) {
          month = first;
          day = second;
        }
        if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
          return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        }
      }
    }

    // 3. Standard JS Date parse fallback
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }

    return null;
  };

  let resolved = tryParse(rawDate) || tryParse(fallbackDate) || todayUtc;
  if (resolved > todayUtc) resolved = todayUtc;
  if (resolved < '2000-01-01') resolved = '2000-01-01';
  return resolved;
}

function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

function formatConvertedTenantAmount(value: number): string {
  const rounded = roundCurrency(value);
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return rounded.toFixed(2).replace(/\.?0+$/, '');
}

function parseNumericAmount(val: unknown): number | null {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/,/g, '').trim();
    if (!cleaned) return null;
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Fetches historical exchange rates for a list of dates via the backend API,
 * falling back cleanly to live/baseline FX rates if offline.
 */
export async function fetchHistoricalExchangeRates(
  fromCode: string,
  toCode: string,
  dates: string[]
): Promise<Record<string, HistoricalRateEntry>> {
  const normalizedFrom = normalizeCurrencyCode(fromCode);
  const normalizedTo = normalizeCurrencyCode(toCode);
  const todayUtc = getTodayUtcDateStr();
  const uniqueDates = Array.from(new Set(dates.length > 0 ? dates : [todayUtc]));

  if (normalizedFrom === normalizedTo) {
    const identityMap: Record<string, HistoricalRateEntry> = {};
    uniqueDates.forEach((d) => {
      identityMap[d] = { rate: 1, effectiveDate: d, source: 'identity' };
    });
    return identityMap;
  }

  try {
    const response = await fetch('/api/historical-exchange-rates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: normalizedFrom,
        to: normalizedTo,
        dates: uniqueDates,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data?.success && data.rates && typeof data.rates === 'object') {
        return data.rates as Record<string, HistoricalRateEntry>;
      }
    }
  } catch (err) {
    console.warn('[PropertyCurrencyMigration] Backend historical FX fetch failed, falling back to live rates:', err);
  }

  // Fallback to live/base conversion ratio
  let fallbackRate = 1;
  try {
    const live = await fetchLiveExchangeRates();
    const rateFrom =
      live.rates[normalizedFrom] ||
      BASE_CURRENCIES.find((c) => c.code === normalizedFrom)?.rate ||
      1;
    const rateTo =
      live.rates[normalizedTo] ||
      BASE_CURRENCIES.find((c) => c.code === normalizedTo)?.rate ||
      1;
    if (rateFrom > 0 && rateTo > 0) {
      fallbackRate = rateTo / rateFrom;
    }
  } catch {
    const rateFrom = BASE_CURRENCIES.find((c) => c.code === normalizedFrom)?.rate || 1;
    const rateTo = BASE_CURRENCIES.find((c) => c.code === normalizedTo)?.rate || 1;
    fallbackRate = rateTo / rateFrom;
  }

  const fallbackMap: Record<string, HistoricalRateEntry> = {};
  uniqueDates.forEach((d) => {
    fallbackMap[d] = { rate: fallbackRate, effectiveDate: d, source: 'client-fallback' };
  });
  return fallbackMap;
}

/**
 * Converts ALL financial items and deals belonging to a property (bills/expenses across all phases,
 * milestone expenses, calendar income/event items, and tenant rental deals) from oldCurrency
 * to newCurrency using the historical exchange rate on the date each item was created.
 */
export async function convertPropertyHistoricalFinancials(
  property: Property,
  allTenants: Tenant[],
  oldCurrency: string,
  newCurrency: string
): Promise<PropertyCurrencyConversionResult> {
  const fromCode = normalizeCurrencyCode(oldCurrency);
  const toCode = normalizeCurrencyCode(newCurrency);
  const safeTenants = Array.isArray(allTenants) ? allTenants.filter(Boolean) : [];
  const propTenants = safeTenants.filter((t) => t.propertyId === property.id);

  if (fromCode === toCode) {
    return {
      updatedProperty: { ...property, currency: newCurrency },
      updatedTenants: [],
      fromCode,
      toCode,
      convertedCounts: { bills: 0, milestoneExpenses: 0, calendarItems: 0, tenants: 0, total: 0 },
      datesFetched: 0,
    };
  }

  const datesNeeded = new Set<string>();
  const propFallbackDate = property.createdAt;

  // 1. Gather unique creation dates across all bills/expenses
  const bills = Array.isArray(property.bills) ? property.bills.filter(Boolean) : [];
  bills.forEach((bill) => {
    const amt = parseNumericAmount(bill.amount);
    const recAmt = parseNumericAmount(bill.recurringAmount);
    if ((amt !== null && amt !== 0) || (recAmt !== null && recAmt !== 0)) {
      const dateKey = normalizeItemDateToIsoDay(bill.createdAt || bill.date, propFallbackDate);
      datesNeeded.add(dateKey);
    }
  });

  // 2. Gather unique creation dates across all milestone expenses (all phases)
  const milestones = Array.isArray(property.milestones) ? property.milestones.filter(Boolean) : [];
  milestones.forEach((ms) => {
    const msExpenses = Array.isArray(ms.expenses) ? ms.expenses.filter(Boolean) : [];
    msExpenses.forEach((exp) => {
      const amt = parseNumericAmount(exp.amount);
      if (amt !== null && amt !== 0) {
        const dateKey = normalizeItemDateToIsoDay(
          exp.createdAt || exp.date || ms.date,
          propFallbackDate
        );
        datesNeeded.add(dateKey);
      }
    });
  });

  // 3. Gather unique creation dates across all calendar custom items (income/events with amounts)
  const calendarEvents = Array.isArray(property.calendarEvents) ? property.calendarEvents.filter(Boolean) : [];
  calendarEvents.forEach((ev) => {
    const amt = parseNumericAmount(ev.amount);
    if (amt !== null && amt !== 0) {
      const dateKey = normalizeItemDateToIsoDay(ev.createdAt || ev.date, propFallbackDate);
      datesNeeded.add(dateKey);
    }
  });

  // 4. Gather unique creation dates across all tenant deals for this property
  propTenants.forEach((tenant) => {
    const amt = parseNumericAmount(tenant.amount);
    if (amt !== null && amt !== 0) {
      const dateKey = normalizeItemDateToIsoDay(
        tenant.createdAt || tenant.startDate || (tenant as any).updatedAt,
        propFallbackDate
      );
      datesNeeded.add(dateKey);
    }
  });

  const dateList = Array.from(datesNeeded);
  const ratesByDate =
    dateList.length > 0
      ? await fetchHistoricalExchangeRates(fromCode, toCode, dateList)
      : {};

  const getRateForDate = (dateKey: string): number => {
    const entry = ratesByDate[dateKey];
    if (entry && typeof entry.rate === 'number' && Number.isFinite(entry.rate) && entry.rate > 0) {
      return entry.rate;
    }
    const anyEntry = Object.values(ratesByDate)[0];
    if (anyEntry && typeof anyEntry.rate === 'number' && anyEntry.rate > 0) {
      return anyEntry.rate;
    }
    return 1;
  };

  let billsConverted = 0;
  let milestoneExpensesConverted = 0;
  let calendarItemsConverted = 0;
  let tenantsConverted = 0;

  // Convert bills/expenses (all phases: planning, work, ready)
  const updatedBills: Bill[] = bills.map((bill) => {
    const amt = parseNumericAmount(bill.amount);
    const recAmt = parseNumericAmount(bill.recurringAmount);
    if ((amt === null || amt === 0) && (recAmt === null || recAmt === 0)) {
      return bill;
    }
    const dateKey = normalizeItemDateToIsoDay(bill.createdAt || bill.date, propFallbackDate);
    const rate = getRateForDate(dateKey);
    billsConverted += 1;

    return {
      ...bill,
      amount: amt !== null ? roundCurrency(amt * rate) : bill.amount,
      ...(recAmt !== null ? { recurringAmount: roundCurrency(recAmt * rate) } : {}),
    };
  });

  // Convert milestone expenses (all phases)
  const updatedMilestones: Milestone[] = milestones.map((ms) => {
    if (!Array.isArray(ms.expenses) || ms.expenses.length === 0) return ms;
    const nextExpenses = ms.expenses.map((exp) => {
      if (!exp) return exp;
      const amt = parseNumericAmount(exp.amount);
      if (amt === null || amt === 0) return exp;
      const dateKey = normalizeItemDateToIsoDay(
        exp.createdAt || exp.date || ms.date,
        propFallbackDate
      );
      const rate = getRateForDate(dateKey);
      milestoneExpensesConverted += 1;
      return {
        ...exp,
        amount: roundCurrency(amt * rate),
      };
    });
    return {
      ...ms,
      expenses: nextExpenses,
    };
  });

  // Convert calendar custom items (income/events with amounts)
  const updatedCalendarEvents: CalendarCustomItem[] = calendarEvents.map((ev) => {
    const amt = parseNumericAmount(ev.amount);
    if (amt === null || amt === 0) return ev;
    const dateKey = normalizeItemDateToIsoDay(ev.createdAt || ev.date, propFallbackDate);
    const rate = getRateForDate(dateKey);
    calendarItemsConverted += 1;
    return {
      ...ev,
      amount: roundCurrency(amt * rate),
    };
  });

  // Convert tenant rental income deals belonging to this property
  const updatedTenants: Tenant[] = propTenants
    .map((tenant) => {
      const amt = parseNumericAmount(tenant.amount);
      if (amt === null || amt === 0) return null;
      const dateKey = normalizeItemDateToIsoDay(
        tenant.createdAt || tenant.startDate || (tenant as any).updatedAt,
        propFallbackDate
      );
      const rate = getRateForDate(dateKey);
      tenantsConverted += 1;
      return {
        ...tenant,
        amount: formatConvertedTenantAmount(amt * rate),
      };
    })
    .filter((t): t is Tenant => t !== null);

  const updatedProperty: Property = {
    ...property,
    currency: newCurrency,
    bills: updatedBills,
    milestones: updatedMilestones,
    calendarEvents: updatedCalendarEvents,
  };

  return {
    updatedProperty,
    updatedTenants,
    fromCode,
    toCode,
    convertedCounts: {
      bills: billsConverted,
      milestoneExpenses: milestoneExpensesConverted,
      calendarItems: calendarItemsConverted,
      tenants: tenantsConverted,
      total:
        billsConverted +
        milestoneExpensesConverted +
        calendarItemsConverted +
        tenantsConverted,
    },
    datesFetched: dateList.length,
  };
}
