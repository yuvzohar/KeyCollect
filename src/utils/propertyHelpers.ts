import { Property, Bill, UserProfile } from '../types';
import { getPredefinedCategories } from './categoryHelpers';
import { checkIsPremiumActive } from './tenantHelpers';

export function getPropertyCurrency(property: Property | null, fallbackSymbol: string): string {
  if (!property || !property.currency || typeof property.currency !== 'string') return fallbackSymbol || '$';
  try {
    const match = property.currency.match(/\(([^)]+)\)/);
    if (match && match[1]) return match[1];
    const c = property.currency.toUpperCase();
    if (c.includes('EUR') || c.includes('€')) return '€';
    if (c.includes('ILS') || c.includes('₪')) return '₪';
    if (c.includes('GBP') || c.includes('£')) return '£';
    if (c.includes('GEL') || c.includes('₾')) return '₾';
    if (c.includes('USD') || c.includes('$')) return '$';
  } catch (e) {
    console.error("Error in getPropertyCurrency:", e);
  }
  return fallbackSymbol || '$';
}

export function getCountryFromString(str: string): string {
  if (!str) return '';
  const s = str.toLowerCase();
  if (s.includes('greece') || s.includes('grec') || s.includes('athens') || s.includes('יוון') || s.includes('אתונה')) return 'Greece';
  if (s.includes('israel') || s.includes('ישראל') || s.includes('tel aviv') || s.includes('תל אביב') || s.includes('jerusalem') || s.includes('ירושלים') || s.includes('סופר גז') || s.includes('חשמל לישראל')) return 'Israel';
  if (s.includes('georgia') || s.includes('גאורגיה') || s.includes('גרוזיה') || s.includes('batumi') || s.includes('batummi') || s.includes('בטומי') || s.includes('tbilisi') || s.includes('טביליסי') || s.includes('lari')) return 'Georgia';
  if (s.includes('usa') || s.includes('united states') || s.includes('america') || s.includes('ארה"ב') || s.includes('ארצות הברית')) return 'USA';
  if (s.includes('uk') || s.includes('united kingdom') || s.includes('london') || s.includes('בריטניה') || s.includes('לונדון')) return 'UK';
  if (s.includes('cyprus') || s.includes('קפריסין') || s.includes('larnaca') || s.includes('לרנקה')) return 'Cyprus';
  if (s.includes('spain') || s.includes('ספרד') || s.includes('madrid') || s.includes('barcelona')) return 'Spain';
  if (s.includes('germany') || s.includes('גרמניה') || s.includes('berlin')) return 'Germany';
  if (s.includes('france') || s.includes('צרפת') || s.includes('paris')) return 'France';
  if (s.includes('italy') || s.includes('איטליה') || s.includes('rome')) return 'Italy';
  
  const parts = str.split(',');
  const lastPart = parts[parts.length - 1].trim();
  if (lastPart) {
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1).toLowerCase();
  }
  return '';
}

export function getPropertyCountry(property: Property | null): string {
  if (!property) return '';
  const fromAddr = getCountryFromString(property.address || '');
  if (fromAddr) return fromAddr;
  return getCountryFromString(property.name || '');
}

export function getBillingCycleKey(profile: any, proMode: boolean): string {
  if (!proMode) return 'free_cycle';
  const renewalStr = profile?.subscriptionRenewalDate || profile?.subscriptionStartDate;
  if (!renewalStr) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const renewalDate = new Date(renewalStr);
  if (isNaN(renewalDate.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const today = new Date();
  let resetDate = new Date(today.getFullYear(), today.getMonth(), renewalDate.getDate());
  if (today < resetDate) {
    const prevMonth = today.getMonth() === 0 ? 11 : today.getMonth() - 1;
    const prevYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    resetDate = new Date(prevYear, prevMonth, renewalDate.getDate());
  }
  return resetDate.toISOString().slice(0, 10);
}

export function getNextResetDate(profile: any): Date {
  const startDateStr = profile?.subscriptionStartDate || profile?.subscriptionRenewalDate;
  const today = new Date();
  let dayOfReset = 1;
  if (startDateStr) {
    const d = new Date(startDateStr);
    if (!isNaN(d.getTime())) {
      dayOfReset = d.getDate();
    }
  }
  let nextReset = new Date(today.getFullYear(), today.getMonth(), dayOfReset);
  if (today.getTime() >= nextReset.getTime()) {
    nextReset = new Date(today.getFullYear(), today.getMonth() + 1, dayOfReset);
  }
  return nextReset;
}

export function checkTenantsRadarAccess(userProfile: any) {
  const isPro = checkIsPremiumActive(userProfile);
  const limit = isPro ? 10 : 1;
  const cycleKey = getBillingCycleKey(userProfile, isPro);
  const storageKey = `pg_usage_${userProfile?.email || 'guest'}_tenants_radar_${cycleKey}`;
  
  const currentUsageStr = localStorage.getItem(storageKey);
  const currentUsage = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
  
  return {
    allowed: currentUsage < limit,
    currentUsage,
    limit,
    isPro,
    storageKey,
    cycleKey
  };
}

export function getBillCategoryGroup(bill: Bill, language: string): string {
  if (bill.name && bill.name.trim() !== '') {
    return bill.name.trim();
  }
  const predefined = getPredefinedCategories(language);
  if (bill.category) {
    const found = predefined.find(
      c => c.code.toLowerCase() === bill.category!.toLowerCase() || c.label.toLowerCase() === bill.category!.toLowerCase()
    );
    if (found) return found.label;
    return bill.category;
  }
  return 'General';
}

export function getBillCategoryLabel(bill: Bill, language: string): string {
  const predefined = getPredefinedCategories(language);
  if (bill.category) {
    const found = predefined.find(
      c => c.code.toLowerCase() === bill.category!.toLowerCase() || c.label.toLowerCase() === bill.category!.toLowerCase()
    );
    if (found) return found.label;
    return bill.category;
  }
  const foundByName = predefined.find(
    c => c.code.toLowerCase() === bill.name.toLowerCase() || c.label.toLowerCase() === bill.name.toLowerCase()
  );
  if (foundByName) return foundByName.label;
  return 'General';
}
