/**
 * Real-time Currency Exchange Rates Service
 * Fetches accurate live foreign exchange rates with robust multi-source caching.
 */

export interface CurrencyRateInfo {
  code: string;
  symbol: string;
  name: string;
  nameHe?: string;
  rate: number; // relative to USD (1 USD = rate units of currency)
}

export const BASE_CURRENCIES: CurrencyRateInfo[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', nameHe: 'דולר ארה"ב', rate: 1.0 },
  { code: 'ILS', symbol: '₪', name: 'Israeli New Shekel', nameHe: 'שקל ישראלי חדש', rate: 3.12 },
  { code: 'EUR', symbol: '€', name: 'Euro', nameHe: 'אירו', rate: 0.92 },
  { code: 'GBP', symbol: '£', name: 'British Pound', nameHe: 'לירה שטרלינג', rate: 0.79 },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', nameHe: 'דולר קנדי', rate: 1.36 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', nameHe: 'דולר אוסטרלי', rate: 1.52 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', nameHe: 'ין יפני', rate: 154.5 },
  { code: 'GEL', symbol: '₾', name: 'Georgian Lari', nameHe: 'לארי גאורגי', rate: 2.76 },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', nameHe: 'פרנק שוויצרי', rate: 0.90 },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', nameHe: 'יואן סיני', rate: 7.24 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', nameHe: 'רופי הודי', rate: 83.5 },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', nameHe: 'ריאל ברזילאי', rate: 5.42 },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso', nameHe: 'פזו מקסיקני', rate: 18.25 },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', nameHe: 'ראנד דרום אפריקאי', rate: 18.15 },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', nameHe: 'דירהם של איחוד האמירויות', rate: 3.6725 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', nameHe: 'דולר סינגפורי', rate: 1.35 }
];

let cachedRates: Record<string, number> | null = null;
let lastFetchedTime: number = 0;
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

export type CurrencyRates = { rates: Record<string, number>; lastUpdated: Date; isLive: boolean };

export function getCachedRates(): CurrencyRates {
  const fallbackRates: Record<string, number> = {};
  BASE_CURRENCIES.forEach(c => {
    fallbackRates[c.code] = c.rate;
  });
  return {
    rates: cachedRates || fallbackRates,
    lastUpdated: lastFetchedTime ? new Date(lastFetchedTime) : new Date(),
    isLive: !!cachedRates
  };
}

export async function fetchLiveExchangeRates(): Promise<CurrencyRates> {
  const now = Date.now();
  if (cachedRates && now - lastFetchedTime < CACHE_DURATION_MS) {
    return { rates: cachedRates, lastUpdated: new Date(lastFetchedTime), isLive: true };
  }

  // Try fetching from public live exchange rate endpoints
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates && typeof data.rates === 'object') {
        cachedRates = data.rates;
        lastFetchedTime = now;
        return { rates: cachedRates, lastUpdated: new Date(now), isLive: true };
      }
    }
  } catch (err) {
    console.warn('[CurrencyService] Primary FX fetch error, trying backend proxy:', err);
  }

  // Try backend proxy if available
  try {
    const res = await fetch('/api/exchange-rates');
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        cachedRates = data.rates;
        lastFetchedTime = now;
        return { rates: cachedRates, lastUpdated: new Date(now), isLive: true };
      }
    }
  } catch (err) {
    console.warn('[CurrencyService] Server exchange rates fallback:', err);
  }

  // Use base rates
  const fallbackRates: Record<string, number> = {};
  BASE_CURRENCIES.forEach(c => {
    fallbackRates[c.code] = c.rate;
  });

  return { rates: fallbackRates, lastUpdated: new Date(), isLive: false };
}

/**
 * Normalizes any currency symbol, text, code, or name to a standard ISO 4217 code
 * Supports English, Hebrew, Georgian, Russian, and common symbols/abbreviations
 */
export function normalizeCurrencyCode(curr?: string): string {
  if (!curr) return 'USD';
  const raw = curr.trim();
  const c = raw.toUpperCase();

  // Hebrew Shekel variations
  if (
    c === '₪' || 
    c.includes('ILS') || 
    c.includes('NIS') || 
    raw.includes('ש"ח') || 
    raw.includes('ש״ח') || 
    raw.includes('ש”ח') || 
    raw.includes('ש\'ח') || 
    raw.includes('שח') || 
    raw.includes('שקל') || 
    raw.includes('שקלים')
  ) {
    return 'ILS';
  }

  // Euro variations
  if (
    c === '€' || 
    c.includes('EUR') || 
    raw.includes('אירו') || 
    raw.includes('יורו') || 
    c.includes('EURO')
  ) {
    return 'EUR';
  }

  // Georgian Lari variations
  if (
    c === '₾' || 
    c.includes('GEL') || 
    raw.includes('ლარი') || 
    raw.includes('לארי') || 
    c.includes('LARI')
  ) {
    return 'GEL';
  }

  // British Pound variations
  if (
    c === '£' || 
    c.includes('GBP') || 
    raw.includes('לירה שטרלינג') || 
    raw.includes('פאונד') || 
    c.includes('POUND')
  ) {
    return 'GBP';
  }

  // Canadian Dollar
  if (c.includes('CAD') || c.includes('C$')) {
    return 'CAD';
  }

  // Australian Dollar
  if (c.includes('AUD') || c.includes('A$')) {
    return 'AUD';
  }

  // Japanese Yen
  if (c.includes('JPY') || c === '¥' || raw.includes('יין') || raw.includes('ין')) {
    return 'JPY';
  }

  // Swiss Franc
  if (c.includes('CHF') || raw.includes('פרנק')) {
    return 'CHF';
  }

  // Chinese Yuan
  if (c.includes('CNY') || raw.includes('יואן')) {
    return 'CNY';
  }

  // Indian Rupee
  if (c.includes('INR') || c.includes('₹')) {
    return 'INR';
  }

  // Brazilian Real
  if (c.includes('BRL') || c.includes('R$')) {
    return 'BRL';
  }

  // Mexican Peso
  if (c.includes('MXN')) {
    return 'MXN';
  }

  // South African Rand
  if (c.includes('ZAR')) {
    return 'ZAR';
  }

  // UAE Dirham
  if (c.includes('AED') || raw.includes('د.إ')) {
    return 'AED';
  }

  // Singapore Dollar
  if (c.includes('SGD') || c.includes('S$')) {
    return 'SGD';
  }

  // US Dollar variations
  if (
    c === '$' || 
    c.includes('USD') || 
    raw.includes('דולר') || 
    c.includes('DOLLAR') || 
    c.includes('BUCKS')
  ) {
    return 'USD';
  }

  // Extract from parenthesized string e.g. "EUR (€)" or "USD ($)"
  const parenMatch = raw.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1]) {
    const inside = parenMatch[1].trim();
    if (inside === '€') return 'EUR';
    if (inside === '₪') return 'ILS';
    if (inside === '₾') return 'GEL';
    if (inside === '£') return 'GBP';
    if (inside === '₹') return 'INR';
    if (inside === '$') return 'USD';
  }

  // Extract leading 3-letter ISO currency code e.g. "GBP (£)"
  const isoPrefixMatch = c.match(/^([A-Z]{3})\b/);
  if (isoPrefixMatch && isoPrefixMatch[1]) {
    return isoPrefixMatch[1];
  }

  return c;
}

/**
 * Gets standard UI display symbol for any currency code or string
 */
export function getCurrencySymbolFromCode(codeOrSymbol?: string): string {
  if (!codeOrSymbol) return '$';
  const code = normalizeCurrencyCode(codeOrSymbol);
  const found = BASE_CURRENCIES.find(b => b.code === code);
  if (found) return found.symbol;
  if (codeOrSymbol.length <= 3 && !/^[A-Z]{3}$/.test(codeOrSymbol)) return codeOrSymbol;
  return code;
}

export interface CurrencyConversionResult {
  convertedAmount: number;
  fromCode: string;
  toCode: string;
  fromSymbol: string;
  toSymbol: string;
  rate: number;
  isSame: boolean;
}

/**
 * Real-time currency conversion function
 * Calculates converted value according to live / cached exchange rates
 */
export function convertCurrencyAmount(
  amount: number,
  fromCurr: string,
  toCurr: string,
  customRates?: Record<string, number>
): CurrencyConversionResult {
  const fromCode = normalizeCurrencyCode(fromCurr);
  const toCode = normalizeCurrencyCode(toCurr);
  const fromSymbol = getCurrencySymbolFromCode(fromCode);
  const toSymbol = getCurrencySymbolFromCode(toCode);

  if (fromCode === toCode || isNaN(amount) || amount === 0) {
    return {
      convertedAmount: amount,
      fromCode,
      toCode,
      fromSymbol,
      toSymbol,
      rate: 1,
      isSame: true
    };
  }

  const rates = customRates || getCachedRates().rates;
  // Rates in table are relative to USD (1 USD = rate units of currency)
  const rateFrom = rates[fromCode] || BASE_CURRENCIES.find(c => c.code === fromCode)?.rate || 1;
  const rateTo = rates[toCode] || BASE_CURRENCIES.find(c => c.code === toCode)?.rate || 1;

  // 1 USD = rateFrom units of fromCode -> 1 fromCode = (1 / rateFrom) USD
  // 1 USD = rateTo units of toCode -> 1 fromCode = (rateTo / rateFrom) units of toCode
  const conversionRate = rateTo / rateFrom;
  const rawConverted = amount * conversionRate;
  // Round to 2 decimal places
  const convertedAmount = Math.round(rawConverted * 100) / 100;

  return {
    convertedAmount,
    fromCode,
    toCode,
    fromSymbol,
    toSymbol,
    rate: conversionRate,
    isSame: false
  };
}
