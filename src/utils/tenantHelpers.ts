import { Property, Tenant, Bill, UserProfile, MilestoneContact } from '../types';
import { getSevenDaysTrial } from '../lib/remoteConfig';
import { auth } from '../lib/firebase';
import { safeLocalStorageGetItem } from '../lib/storage';

export const WEEKDAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const WEEKDAYS_HE = ['יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'יום שבת', 'יום ראשון'];

export const getDayBefore = (day: string) => {
  const idx = WEEKDAYS_EN.indexOf(day);
  if (idx === -1) return 'Sunday';
  const prevIdx = (idx - 1 + 7) % 7;
  return WEEKDAYS_EN[prevIdx];
};

export const getOrdinal = (n: number, language: string = 'en') => {
  if (language === 'he') return `${n} לחודש`;
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export const normalizeProperties = (props: Property[]): Property[] => {
  return props.map(p => ({
    ...p,
    status: p.status === 'plan' ? 'planning' : p.status,
    bills: (p.bills || []).map(b => ({
      ...b,
      amount: typeof b.amount === 'number' && !isNaN(b.amount) ? b.amount : (parseFloat(String(b.amount || '0')) || 0)
    })),
    planningCompleted: p.planningCompleted !== undefined ? p.planningCompleted : (p.status === 'work' || p.status === 'ready'),
    workCompleted: p.workCompleted !== undefined ? p.workCompleted : (p.status === 'ready')
  }));
};

export const SEVEN_DAYS_TRIAL_MS = 7 * 24 * 60 * 60 * 1000;

export interface TrialStatus {
  enabled: boolean;
  isActive: boolean;
  isExpired: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  startDate: Date | null;
  endDate: Date | null;
}

export type SubscriptionProfileLike = {
  email?: string;
  subscriptionTier?: string;
  subscriptionCancelled?: boolean;
  subscriptionRenewalDate?: string;
  subscriptionStartDate?: string;
  hasEverBeenPro?: boolean;
  trialStartDate?: string;
};

/**
 * Checks whether the user has EVER been a paid PRO subscriber (currently active, cancelled, or previously downgraded).
 * Former paid PRO users are never eligible for the 7-day free trial.
 */
export function hasUserEverBeenPaidPro(profile?: SubscriptionProfileLike | null): boolean {
  if (!profile) return false;
  if (profile.hasEverBeenPro) return true;
  if (profile.subscriptionTier === 'premium') return true;
  if (profile.subscriptionCancelled) return true;
  if (profile.subscriptionStartDate && profile.subscriptionStartDate.trim() !== '') return true;
  if (profile.subscriptionRenewalDate && profile.subscriptionRenewalDate.trim() !== '') return true;
  try {
    const uid = auth?.currentUser?.uid;
    if (uid && safeLocalStorageGetItem(`pg_had_pro_${uid}`) === 'true') {
      return true;
    }
  } catch {}
  return false;
}

/**
 * Checks whether the user has an active PAID PRO subscription (excludes 7-day free trial).
 */
export function checkIsPaidPremiumActive(profile?: SubscriptionProfileLike | null): boolean {
  if (!profile) return false;
  if (profile.subscriptionTier !== 'premium') return false;
  if (!profile.subscriptionCancelled) return true;
  if (!profile.subscriptionRenewalDate) return false;
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    const dateStr = profile.subscriptionRenewalDate.trim();
    let parsedTime = Date.parse(dateStr);
    if (isNaN(parsedTime)) {
      const parts = dateStr.split(/[\/\-\.]/);
      if (parts.length === 3) {
        let day = parseInt(parts[0], 10);
        let month = parseInt(parts[1], 10);
        let year = parseInt(parts[2], 10);
        if (parts[0].length === 4) {
          year = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
          day = parseInt(parts[2], 10);
        }
        if (month > 12) {
          const temp = day;
          day = month;
          month = temp;
        }
        const candidate = new Date(year, month - 1, day);
        parsedTime = candidate.getTime();
      }
    }
    if (isNaN(parsedTime)) {
      return true;
    }
    const expiryDate = new Date(parsedTime);
    const expiryTime = new Date(expiryDate.getFullYear(), expiryDate.getMonth(), expiryDate.getDate(), 23, 59, 59).getTime();
    return today <= expiryTime;
  } catch (e) {
    console.error("Error parsing subscription renewal date:", e);
    return true;
  }
}

/**
 * Resolves the user's 7-day PRO trial status controlled by Firebase Remote Config 'seven_days_trial'.
 * Only relevant for NEW users who have never upgraded to a paid PRO plan.
 * Former paid PRO users who cancelled/downgraded back to FREE are never eligible.
 */
export function getTrialStatus(profile?: SubscriptionProfileLike | null, remoteConfigEnabled?: boolean): TrialStatus {
  const enabled = remoteConfigEnabled !== undefined ? remoteConfigEnabled : getSevenDaysTrial();

  if (!profile || checkIsPaidPremiumActive(profile) || hasUserEverBeenPaidPro(profile)) {
    return {
      enabled,
      isActive: false,
      isExpired: false,
      daysRemaining: 0,
      hoursRemaining: 0,
      startDate: null,
      endDate: null,
    };
  }

  let startMs: number | null = null;
  if (profile.trialStartDate) {
    const parsed = Date.parse(profile.trialStartDate);
    if (!isNaN(parsed)) startMs = parsed;
  }

  if (startMs === null) {
    try {
      const uid = auth?.currentUser?.uid;
      if (uid) {
        const stored = safeLocalStorageGetItem(`pg_trial_start_${uid}`);
        if (stored) {
          const parsed = Date.parse(stored);
          if (!isNaN(parsed)) startMs = parsed;
        }
      }
    } catch {}
  }

  // Fallback for brand-new accounts before Firestore hydration writes trialStartDate:
  // only treat as eligible if the Firebase Auth account was created within the last 7 days.
  if (startMs === null && enabled) {
    try {
      const creationTime = auth?.currentUser?.metadata?.creationTime;
      if (creationTime) {
        const createdMs = Date.parse(creationTime);
        if (!isNaN(createdMs) && Date.now() - createdMs < SEVEN_DAYS_TRIAL_MS) {
          startMs = createdMs;
        }
      }
    } catch {}
  }

  if (startMs === null) {
    return {
      enabled,
      isActive: false,
      isExpired: false,
      daysRemaining: 0,
      hoursRemaining: 0,
      startDate: null,
      endDate: null,
    };
  }

  const endMs = startMs + SEVEN_DAYS_TRIAL_MS;
  const remainingMs = endMs - Date.now();
  const isWithinWindow = remainingMs > 0;

  return {
    enabled,
    isActive: enabled && isWithinWindow,
    isExpired: !isWithinWindow,
    daysRemaining: isWithinWindow ? Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000))) : 0,
    hoursRemaining: isWithinWindow ? Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000))) : 0,
    startDate: new Date(startMs),
    endDate: new Date(endMs),
  };
}

/**
 * Checks whether the user currently has PRO access — either via a paid PRO subscription
 * OR an active 7-day PRO trial for eligible new users when Firebase Remote Config 'seven_days_trial' is true.
 */
export function checkIsPremiumActive(profile?: SubscriptionProfileLike | null, remoteConfigEnabled?: boolean): boolean {
  if (!profile) return false;
  if (checkIsPaidPremiumActive(profile)) return true;
  return getTrialStatus(profile, remoteConfigEnabled).isActive;
}

export function getContactConnectedProperties(cId: string, properties: Property[]) {
  return (properties || []).map(p => {
    const matching = (p.contacts || []).filter(pc => pc.id === cId);
    if (matching.length === 0) return null;
    const phases = Array.from(new Set(matching.map(pc => pc.phase).filter(Boolean))) as string[];
    return {
      property: p,
      matching,
      phases
    };
  }).filter(Boolean) as { property: Property; matching: MilestoneContact[]; phases: ('planning' | 'work' | 'ready')[] }[];
}

export function parseNumericAmount(val: any): number {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (val === null || val === undefined) return 0;
  const cleaned = String(val).replace(/[^0-9.\-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Safely parses ISO (YYYY-MM-DD), DD/MM/YYYY, MM/DD/YYYY, timestamps, or Date objects
 * into a local-noon Date (avoiding UTC midnight timezone shift or Invalid Date on DD/MM/YYYY).
 */
export function parseFinancialDate(dateInput?: string | number | Date | null): Date | null {
  if (dateInput === null || dateInput === undefined || dateInput === '') return null;
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput;
  }
  if (typeof dateInput === 'number') {
    const d = new Date(dateInput);
    return isNaN(d.getTime()) ? null : d;
  }

  const trimmed = String(dateInput).trim();
  if (!trimmed) return null;

  // 1. ISO prefix YYYY-MM-DD (optionally followed by T...)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10);
    const d = parseInt(isoMatch[3], 10);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return new Date(y, m - 1, d, 12, 0, 0);
    }
  }

  // 2. DD/MM/YYYY, DD.MM.YYYY, DD-MM-YYYY (or MM/DD/YYYY when second part > 12)
  const dmyMatch = trimmed.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (dmyMatch) {
    const p1 = parseInt(dmyMatch[1], 10);
    const p2 = parseInt(dmyMatch[2], 10);
    const y = parseInt(dmyMatch[3], 10);
    let day = p1;
    let month = p2;
    if (p1 > 12 && p2 <= 12) {
      day = p1;
      month = p2;
    } else if (p2 > 12 && p1 <= 12) {
      month = p1;
      day = p2;
    }
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(y, month - 1, day, 12, 0, 0);
    }
  }

  // 3. Fallback to native Date parser
  const parsed = new Date(trimmed);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function getTenantPayments(tenant: Tenant): { date: Date; amount: number }[] {
  const amount = parseNumericAmount(tenant.amount);
  if (amount <= 0 || !tenant.startDate) return [];

  const start = parseFinancialDate(tenant.startDate);
  if (!start) return [];

  const payments: { date: Date; amount: number }[] = [];

  if (tenant.paymentFrequency === 'Once') {
    payments.push({ date: start, amount });
    return payments;
  }

  const end = tenant.endDate
    ? parseFinancialDate(tenant.endDate)
    : new Date(new Date().getFullYear() + 2, 11, 31, 12, 0, 0);
  if (!end) {
    payments.push({ date: start, amount });
    return payments;
  }

  if (start > end) {
    return [];
  }

  const freq = (tenant.paymentFrequency || 'Monthly').toLowerCase();

  if (freq === 'weekly') {
    let current = new Date(start);
    let safetyCounter = 0;
    while (current <= end && safetyCounter < 1000) {
      safetyCounter++;
      payments.push({ date: new Date(current), amount });
      current.setDate(current.getDate() + 7);
    }
  } else if (freq === 'annual') {
    let current = new Date(start);
    let safetyCounter = 0;
    while (current <= end && safetyCounter < 1000) {
      safetyCounter++;
      payments.push({ date: new Date(current), amount });
      current.setFullYear(current.getFullYear() + 1);
    }
  } else {
    // Default or Monthly
    let current = new Date(start);
    let safetyCounter = 0;
    while (current <= end && safetyCounter < 1000) {
      safetyCounter++;
      payments.push({ date: new Date(current), amount });

      const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, start.getDate(), 12, 0, 0);
      if (nextMonth.getDate() !== start.getDate()) {
        const lastDayOfNextMonth = new Date(current.getFullYear(), current.getMonth() + 2, 0, 12, 0, 0);
        if (nextMonth > lastDayOfNextMonth) {
          nextMonth.setTime(lastDayOfNextMonth.getTime());
        }
      }
      current = nextMonth;
    }
  }

  return payments;
}

export function getTenantPaymentOccurrences(tenant: Tenant): { date: Date; amount: number }[] {
  const pms = getTenantPayments(tenant);
  if (pms.length > 0) return pms;
  const amount = parseNumericAmount(tenant.amount);
  if (amount <= 0) return [];
  const fallbackDate =
    parseFinancialDate(tenant.startDate) ||
    parseFinancialDate((tenant as any).createdAt) ||
    new Date();
  return [{ date: fallbackDate, amount }];
}

// Helper to deduplicate contacts
export function deduplicateContacts<T extends {
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  profession?: string;
  company?: string;
  notes?: string;
  imageUrl?: string | null;
  phase?: string;
  ownerId?: string;
  updatedAt?: string;
}>(contactsList: T[]): T[] {
  if (!Array.isArray(contactsList)) return [];

  const uniqueList: T[] = [];

  for (const c of contactsList) {
    if (!c) continue;
    const fn = (c.firstName || '').trim();
    const ln = (c.lastName || '').trim();
    const fullName = `${fn} ${ln}`.replace(/\s+/g, ' ').trim().toLowerCase();
    const email = (c.email || '').trim().toLowerCase();
    const cleanPhone = (c.phone || '').replace(/[\s\-\(\)\+]/g, '');

    // Check if an existing contact represents the same person
    const existingIndex = uniqueList.findIndex((item) => {
      const iFn = (item.firstName || '').trim();
      const iLn = (item.lastName || '').trim();
      const iFullName = `${iFn} ${iLn}`.replace(/\s+/g, ' ').trim().toLowerCase();
      const iEmail = (item.email || '').trim().toLowerCase();
      const iCleanPhone = (item.phone || '').replace(/[\s\-\(\)\+]/g, '');

      // 1. Same exact ID or known aliased IDs
      if (c.id && item.id && c.id === item.id) return true;
      if ((item as any)._allIds && c.id && (item as any)._allIds.includes(c.id)) return true;

      // 2. Strict Unique Email Constraint: A logged user cannot have 2 contacts with the same email!
      if (email && iEmail && email === iEmail) return true;

      // 3. Exact fullName match: check compatibility
      if (fullName && iFullName && fullName === iFullName) {
        const emailOk = !email || !iEmail || email === iEmail;
        const phoneOk = !cleanPhone || !iCleanPhone || cleanPhone === iCleanPhone;
        if (emailOk && phoneOk) return true;
      }

      // 4. Exact non-empty phone match (>= 7 digits)
      if (cleanPhone && iCleanPhone && cleanPhone === iCleanPhone && cleanPhone.length >= 7) {
        const emailOk = !email || !iEmail || email === iEmail;
        if (emailOk) return true;
      }

      return false;
    });

    if (existingIndex !== -1) {
      // Merge richer data into existing entry
      const existing = uniqueList[existingIndex];
      const merged: T = { ...existing };

      // Keep track of all IDs associated with this unique contact
      const allIds = new Set<string>((existing as any)._allIds || [existing.id]);
      if (c.id) allIds.add(c.id);
      (merged as any)._allIds = Array.from(allIds);

      // Prefer fuller / non-empty names
      if ((!existing.firstName || existing.firstName.trim().length === 0) && c.firstName) {
        merged.firstName = c.firstName;
      }
      if ((!existing.lastName || existing.lastName.trim().length === 0) && c.lastName) {
        merged.lastName = c.lastName;
      }
      // If incoming has both first & last name and existing was single word
      if (c.firstName && c.lastName && (!existing.lastName || existing.lastName.trim().length === 0)) {
        merged.firstName = c.firstName;
        merged.lastName = c.lastName;
      }

      // Prefer more specific profession over generic 'guest' / 'other'
      if ((!existing.profession || existing.profession === 'guest' || existing.profession === 'other') && 
          c.profession && c.profession !== 'guest' && c.profession !== 'other') {
        merged.profession = c.profession;
      }
      // Prefer specific company over generic 'Tenant'
      if ((!existing.company || existing.company === 'Tenant') && c.company && c.company !== 'Tenant') {
        merged.company = c.company;
      }
      if (!existing.phone && c.phone) merged.phone = c.phone;
      if (!existing.email && c.email) merged.email = c.email;
      if (!existing.imageUrl && c.imageUrl) merged.imageUrl = c.imageUrl;
      if ((!existing.notes || existing.notes.startsWith('Added from tenant:')) && c.notes && !c.notes.startsWith('Added from tenant:')) {
        merged.notes = c.notes;
      }
      if (c.updatedAt && (!existing.updatedAt || c.updatedAt > existing.updatedAt)) {
        merged.updatedAt = c.updatedAt;
      }

      uniqueList[existingIndex] = merged;
    } else {
      uniqueList.push({
        ...c,
        _allIds: c.id ? [c.id] : []
      } as any);
    }
  }

  return uniqueList;
}

// Helper to deduplicate tenants
export function deduplicateTenants<T = Tenant>(tenantsList: any[]): T[] {
  if (!Array.isArray(tenantsList)) return [];
  const seenIds = new Set<string>();
  const seenCompositeKeys = new Set<string>();
  const uniqueTenants: T[] = [];

  for (const tItem of tenantsList) {
    if (!tItem) continue;
    const t = tItem as any;
    const idKey = t.id ? String(t.id).trim() : null;
    if (idKey && seenIds.has(idKey)) {
      continue;
    }
    const propId = (t.propertyId || '').trim();
    const fn = (t.firstName || '').trim().toLowerCase();
    const ln = (t.lastName || '').trim().toLowerCase();
    const email = (t.email || '').trim().toLowerCase();
    const phone = (t.phone || '').trim().toLowerCase();
    const start = (t.startDate || '').trim();
    const end = (t.endDate || '').trim();

    const fullName = `${fn} ${ln}`.trim();
    const identityKey = fullName || email || phone || 'guest';
    const compositeKey = `${propId}::${identityKey}::${start}::${end}`;

    if (seenCompositeKeys.has(compositeKey)) {
      continue;
    }

    if (idKey) {
      seenIds.add(idKey);
    }
    seenCompositeKeys.add(compositeKey);
    uniqueTenants.push(t);
  }
  return uniqueTenants;
}

// Helper to calculate total calendar income items for a property
export function getPropertyCalendarIncomeSum(prop: Property): number {
  const events = prop.calendarEvents || [];
  return events.reduce((sum, ev) => {
    if (ev.type === 'income' && ev.status !== 'cancelled') {
      const amt = parseNumericAmount(ev.amount);
      if (amt > 0) return sum + amt;
    }
    return sum;
  }, 0);
}

/**
 * Returns a unified list of ALL expense bills for a property across ALL phases
 * ('planning', 'work', 'ready', and untagged), combining:
 * 1. Direct bills in `property.bills`
 * 2. Milestone expenses in `property.milestones[].expenses` (matching PropertyViews)
 */
export function getPropertyAllExpenseBills(prop: Property): Bill[] {
  const directBills: Bill[] = (prop.bills || []).map((b) => ({
    ...b,
    propertyId: b.propertyId || prop.id,
    amount: parseNumericAmount(b.amount),
    recurringAmount:
      b.recurringAmount !== undefined && b.recurringAmount !== null
        ? parseNumericAmount(b.recurringAmount)
        : undefined,
  }));

  const milestoneBills: Bill[] = [];
  (prop.milestones || []).forEach((m: any) => {
    const mPhase =
      m.phase ||
      (prop.status === 'ready'
        ? 'ready'
        : prop.status === 'work'
        ? 'work'
        : 'planning');
    if (Array.isArray(m.expenses) && m.expenses.length > 0) {
      m.expenses.forEach((exp: any) => {
        const rawDate = exp.date || m.date || exp.createdAt || '';
        let formattedDate = rawDate;
        const parsed = parseFinancialDate(rawDate);
        if (parsed) {
          const yyyy = parsed.getFullYear();
          const mm = String(parsed.getMonth() + 1).padStart(2, '0');
          const dd = String(parsed.getDate()).padStart(2, '0');
          formattedDate = `${yyyy}-${mm}-${dd}`;
        }
        milestoneBills.push({
          id: `ms-exp-${m.id}-${exp.id}`,
          propertyId: prop.id,
          name: exp.name
            ? `${exp.name} (${m.name || 'Milestone'})`
            : m.name || 'Milestone Expense',
          amount: parseNumericAmount(exp.amount),
          date: formattedDate || new Date().toISOString().split('T')[0],
          status: 'Paid',
          category: 'Milestones',
          notes: exp.details || '',
          phase: mPhase,
          recurringInterval: 'one-time',
          ...(exp.createdAt ? { createdAt: exp.createdAt } : {}),
        } as Bill);
      });
    }
  });

  return [...directBills, ...milestoneBills];
}

// Helper to calculate property net income (aligned 1-to-1 with Financials 'All' timeframe)
export function getPropertyNetIncome(prop: Property, tenantsList: Tenant[], upToDate: Date = new Date()): number {
  const propertyTenants = deduplicateTenants(tenantsList).filter(t => t.propertyId === prop.id);
  const allPayments = propertyTenants.flatMap(tenant => getTenantPaymentOccurrences(tenant));

  const rentSum = allPayments.reduce((sum, p) => sum + p.amount, 0);
  const calendarIncomeSum = getPropertyCalendarIncomeSum(prop);

  const allExpenseBills = getPropertyAllExpenseBills(prop);
  const totalExpensesSum = allExpenseBills.reduce((sum, bill) => {
    const occurrences = getBillOccurrences(bill, upToDate);
    return sum + occurrences.reduce((acc, occ) => acc + occ.amount, 0);
  }, 0);

  return (rentSum + calendarIncomeSum) - totalExpensesSum;
}

// Utility function to generate all instances of recurring bills/expenses
export function getBillOccurrences(bill: Bill, upToDate: Date = new Date()): { date: Date; amount: number; status: 'Paid' | 'Pending' }[] {
  const occurrences: { date: Date; amount: number; status: 'Paid' | 'Pending' }[] = [];
  const interval = bill.recurringInterval;
  const isRecurring = !!interval && interval !== 'one-time';
  const rawAmt =
    isRecurring && bill.recurringAmount !== undefined && bill.recurringAmount !== null && parseNumericAmount(bill.recurringAmount) > 0
      ? bill.recurringAmount
      : bill.amount !== undefined && bill.amount !== null
      ? bill.amount
      : bill.recurringAmount;
  const amount = parseNumericAmount(rawAmt);
  const status: 'Paid' | 'Pending' = bill.status === 'Pending' ? 'Pending' : 'Paid';

  const start =
    parseFinancialDate(bill.date) ||
    parseFinancialDate((bill as any).createdAt);

  if (!start) {
    if (amount > 0) {
      occurrences.push({ date: new Date(upToDate), amount, status });
    }
    return occurrences;
  }

  if (!isRecurring) {
    occurrences.push({ date: start, amount, status });
    return occurrences;
  }

  let current = new Date(start);
  let safety = 0;

  const targetEnd = new Date(upToDate);
  targetEnd.setHours(23, 59, 59, 999);

  // If a recurring bill starts in the future, include its scheduled first occurrence so it isn't silently dropped
  if (current > targetEnd) {
    occurrences.push({ date: new Date(current), amount, status });
    return occurrences;
  }

  while (current <= targetEnd && safety < 1000) {
    safety++;
    occurrences.push({
      date: new Date(current),
      amount,
      status
    });

    const next = new Date(current);
    if (interval === 'weekly') {
      next.setDate(current.getDate() + 7);
    } else if (interval === 'monthly') {
      next.setMonth(current.getMonth() + 1);
    } else if (interval === '3-months') {
      next.setMonth(current.getMonth() + 3);
    } else if (interval === '6-months') {
      next.setMonth(current.getMonth() + 6);
    } else if (interval === 'yearly') {
      next.setFullYear(current.getFullYear() + 1);
    } else {
      break;
    }

    if (next.getTime() <= current.getTime()) {
      break;
    }
    current = next;
  }

  return occurrences;
}

// Utility function to compute the next payment date of a recurring bill/expense
export function getNextPaymentDate(startDateStr: string, interval: string): Date | null {
  const start = parseFinancialDate(startDateStr);
  if (!start) return null;
  if (!interval || interval === 'one-time') return null;

  const now = new Date();
  let current = new Date(start);
  let safety = 0;

  while (safety < 1000) {
    safety++;

    if (current >= now) {
      return current;
    }

    const next = new Date(current);
    if (interval === 'weekly') {
      next.setDate(current.getDate() + 7);
    } else if (interval === 'monthly') {
      next.setMonth(current.getMonth() + 1);
    } else if (interval === '3-months') {
      next.setMonth(current.getMonth() + 3);
    } else if (interval === '6-months') {
      next.setMonth(current.getMonth() + 6);
    } else if (interval === 'yearly') {
      next.setFullYear(current.getFullYear() + 1);
    } else {
      break;
    }

    if (next.getTime() <= current.getTime()) {
      break;
    }
    current = next;
  }

  return null;
}
