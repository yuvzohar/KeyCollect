import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';

export const DEFAULT_PROPERTY_IMAGES: Record<string, string> = {
  apartment: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
  house: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
  office: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
  store: 'https://images.unsplash.com/photo-1555541469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
  storage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  condo: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
  land: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'
};

export const CSV_CURRENCY_MAP: Record<string, string> = {
  usd: 'USD ($)',
  ils: 'ILS (₪)',
  eur: 'EUR (€)',
  gbp: 'GBP (£)',
  cad: 'CAD (C$)',
  aud: 'AUD (A$)',
  jpy: 'JPY (¥)',
  gel: 'GEL (₾)',
  chf: 'CHF (CHF)',
  cny: 'CNY (¥)',
  inr: 'INR (₹)',
  brl: 'BRL (R$)',
  mxn: 'MXN ($)',
  zar: 'ZAR (R)',
  aed: 'AED (د.إ)',
  sgd: 'SGD (S$)',
  '$': 'USD ($)',
  '₪': 'ILS (₪)',
  '€': 'EUR (€)',
  '£': 'GBP (£)'
};

export const CSV_STATUS_MAP: Record<string, string> = {
  plan: 'planning',
  planning: 'planning',
  work: 'work',
  ready: 'ready'
};

/**
 * Detect delimiter used in CSV (comma, semicolon, tab, pipe)
 */
export function detectDelimiter(firstLine: string): string {
  const semicolons = (firstLine.match(/;/g) || []).length;
  const commas = (firstLine.match(/,/g) || []).length;
  const tabs = (firstLine.match(/\t/g) || []).length;
  const pipes = (firstLine.match(/\|/g) || []).length;

  if (semicolons > commas && semicolons > tabs && semicolons > pipes) return ';';
  if (tabs > commas && tabs > semicolons) return '\t';
  if (pipes > commas && pipes > semicolons) return '|';
  return ',';
}

/**
 * Parse a single CSV row supporting quotes and custom delimiters
 */
export function parseCSVRow(text: string, delimiter: string = ','): string[] {
  const result: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      let cleaned = cell.trim();
      if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
        cleaned = cleaned.slice(1, -1);
      }
      result.push(cleaned);
      cell = '';
    } else {
      cell += char;
    }
  }
  let cleaned = cell.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  result.push(cleaned);
  return result;
}

export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  const clean = url.trim().toLowerCase();
  if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:image/')) return false;
  return true;
}

/**
 * Normalizes header names allowing flexible naming in English and Hebrew
 */
function normalizeHeaderKey(raw: string): string {
  const clean = raw
    .replace(/^\uFEFF/, '') // Strip UTF-8 BOM
    .replace(/^\xEF\xBB\xBF/, '')
    .trim()
    .toLowerCase()
    .replace(/["']/g, '')
    .replace(/[\s_-]+/g, '');

  if (clean === 'propertyname' || clean === 'name' || clean === 'title' || clean === 'property' || clean === 'assetname' || clean === 'שםנכס' || clean === 'שם') {
    return 'property_name';
  }
  if (clean === 'propertyaddress' || clean === 'address' || clean === 'location' || clean === 'street' || clean === 'כתובתנכס' || clean === 'כתובת' || clean === 'מיקום') {
    return 'property_address';
  }
  if (clean === 'propertytype' || clean === 'type' || clean === 'assettype' || clean === 'category' || clean === 'סוגנכס' || clean === 'סוג') {
    return 'property_type';
  }
  if (clean === 'propertycurrency' || clean === 'currency' || clean === 'cur' || clean === 'מטבע') {
    return 'property_currency';
  }
  if (clean === 'propertystatus' || clean === 'status' || clean === 'state' || clean === 'סטטוס' || clean === 'מצב') {
    return 'property_status';
  }
  if (clean === 'propertyimage' || clean === 'image' || clean === 'imageurl' || clean === 'photo' || clean === 'picture' || clean === 'תמונה' || clean === 'קישורלתמונה') {
    return 'property_image';
  }
  return clean;
}

/**
 * Maps property type with synonyms and Hebrew support
 */
function mapPropertyType(rawType: string): string {
  const clean = (rawType || '').trim().toLowerCase().replace(/["']/g, '');
  if (clean.includes('house') || clean.includes('villa') || clean.includes('cottage') || clean.includes('home') || clean.includes('townhouse') || clean.includes('בית') || clean.includes('וילה')) {
    return 'house';
  }
  if (clean.includes('condo') || clean.includes('קונדו')) {
    return 'condo';
  }
  if (clean.includes('office') || clean.includes('משרד')) {
    return 'office';
  }
  if (clean.includes('store') || clean.includes('shop') || clean.includes('retail') || clean.includes('חנות')) {
    return 'store';
  }
  if (clean.includes('storage') || clean.includes('warehouse') || clean.includes('מחסן')) {
    return 'storage';
  }
  if (clean.includes('land') || clean.includes('plot') || clean.includes('lot') || clean.includes('קרקע') || clean.includes('מגרש')) {
    return 'land';
  }
  if (clean.includes('apartment') || clean.includes('flat') || clean.includes('loft') || clean.includes('studio') || clean.includes('דירה') || clean.includes('פנטהאוז')) {
    return 'apartment';
  }
  // Default fallback if unspecified or general
  return 'house';
}

/**
 * Maps status with synonyms and Hebrew support
 */
function mapPropertyStatus(rawStatus: string): 'planning' | 'work' | 'ready' {
  const clean = (rawStatus || '').trim().toLowerCase().replace(/["']/g, '');
  if (clean.includes('ready') || clean.includes('rented') || clean.includes('מוכן') || clean.includes('מושכר') || clean.includes('active')) {
    return 'ready';
  }
  if (clean.includes('work') || clean.includes('renov') || clean.includes('שיפוץ') || clean.includes('בשיפוץ') || clean.includes('בביצוע')) {
    return 'work';
  }
  return 'planning';
}

/**
 * Parse CSV text into validated Property objects
 */
export function parsePropertiesFromCSV(
  csvText: string, 
  userId: string = 'user',
  language: string = 'en'
): { 
  validProperties: any[]; 
  errors: string[]; 
  missingHeaders: string[];
} {
  if (!csvText) {
    return { validProperties: [], errors: ['Empty file'], missingHeaders: [] };
  }

  // 1. Strip UTF-8 BOM
  let cleanText = csvText
    .replace(/^\uFEFF/, '')
    .replace(/^\xEF\xBB\xBF/, '')
    .trim();

  const lines = cleanText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) {
    return { validProperties: [], errors: ['No data rows found in CSV'], missingHeaders: [] };
  }

  const delimiter = detectDelimiter(lines[0]);
  const parsedRows = lines.map(line => parseCSVRow(line, delimiter));

  if (parsedRows.length === 0) {
    return { validProperties: [], errors: ['Empty CSV structure'], missingHeaders: [] };
  }

  // 2. Identify header row
  const rawHeaders = parsedRows[0];
  const normalizedHeaders = rawHeaders.map(h => normalizeHeaderKey(h));

  const nameIdx = normalizedHeaders.indexOf('property_name');
  const addressIdx = normalizedHeaders.indexOf('property_address');
  const typeIdx = normalizedHeaders.indexOf('property_type');
  const currencyIdx = normalizedHeaders.indexOf('property_currency');
  const statusIdx = normalizedHeaders.indexOf('property_status');
  const imageIdx = normalizedHeaders.indexOf('property_image');

  const missingHeaders: string[] = [];
  if (nameIdx === -1) missingHeaders.push('property_name');
  if (addressIdx === -1) missingHeaders.push('property_address');

  if (missingHeaders.length > 0) {
    return { validProperties: [], errors: [], missingHeaders };
  }

  const validProperties: any[] = [];
  const errors: string[] = [];

  for (let i = 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    const rowNum = i + 1;

    // Skip empty lines
    if (row.length === 0 || row.every(cell => !cell || cell.trim() === '')) {
      continue;
    }

    const rawName = row[nameIdx] || '';
    const rawAddress = row[addressIdx] || '';
    const rawType = typeIdx !== -1 ? (row[typeIdx] || '') : 'house';
    const rawCurrency = currencyIdx !== -1 ? (row[currencyIdx] || '') : '';
    const rawStatus = statusIdx !== -1 ? (row[statusIdx] || '') : '';
    const rawImage = imageIdx !== -1 ? (row[imageIdx] || '') : '';

    const nameVal = rawName.trim();
    const addressVal = rawAddress.trim();

    const rowErrors: string[] = [];
    if (!nameVal) {
      rowErrors.push(language === 'he' ? 'שם נכס חסר' : 'Property name is missing');
    }
    if (!addressVal) {
      rowErrors.push(language === 'he' ? 'כתובת נכס חסרה' : 'Property address is missing');
    }

    if (rowErrors.length > 0) {
      errors.push(`${language === 'he' ? 'שורה' : 'Row'} ${rowNum}: ${rowErrors.join(', ')}`);
      continue;
    }

    const typeVal = mapPropertyType(rawType);
    const statusVal = mapPropertyStatus(rawStatus);

    let currencyVal = 'USD ($)';
    if (rawCurrency.trim()) {
      const curLow = rawCurrency.trim().toLowerCase().replace(/["']/g, '');
      currencyVal = CSV_CURRENCY_MAP[curLow] || 'USD ($)';
    }

    let imageVal = DEFAULT_PROPERTY_IMAGES[typeVal] || DEFAULT_PROPERTY_IMAGES.apartment;
    if (rawImage.trim()) {
      const imgTrim = rawImage.trim().replace(/^["']|["']$/g, '');
      if (isValidImageUrl(imgTrim)) {
        if (imgTrim.startsWith('data:') && imgTrim.length > 50000) {
          imageVal = DEFAULT_PROPERTY_IMAGES[typeVal] || DEFAULT_PROPERTY_IMAGES.apartment;
        } else {
          imageVal = imgTrim;
        }
      }
    }

    const uniqueId = `prop-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;

    validProperties.push({
      id: uniqueId,
      name: nameVal,
      address: addressVal,
      type: typeVal,
      status: statusVal,
      currency: currencyVal,
      image: imageVal,
      ownerId: userId || 'local',
      isUserCreated: true,
      isGenuine: true,
      imported: true,
      createdAt: new Date().toISOString(),
      milestones: [],
      tasks: [],
      bills: [],
      contacts: []
    });
  }

  return { validProperties, errors, missingHeaders: [] };
}

/**
 * Get how many free CSV imports the user has used
 */
export function getFreeCsvImportsCount(userEmail?: string): number {
  try {
    const key = `property_genius_free_csv_import_used_${(userEmail || 'guest').toLowerCase().trim()}`;
    const val = safeLocalStorageGetItem(key);
    if (!val) return 0;
    const num = parseInt(val, 10);
    return isNaN(num) ? 0 : num;
  } catch {
    return 0;
  }
}

/**
 * Records that a free CSV import succeeded and actually added a property to the user's list.
 * Only call this when an import SUCCEEDED and properties were added!
 */
export function recordSuccessfulFreeCsvImport(userEmail?: string): number {
  try {
    const key = `property_genius_free_csv_import_used_${(userEmail || 'guest').toLowerCase().trim()}`;
    safeLocalStorageSetItem(key, '1');
    return 1;
  } catch {
    return 1;
  }
}

/**
 * Check if the user is allowed to perform a CSV import.
 * PRO users always have access (unlimited properties).
 * FREE users:
 * - Free users can manage up to 1 property.
 * - If the user ALREADY has 1 or more properties in their list (defined manually or previously imported):
 *   they are blocked from adding/importing more properties and presented with the upgrade dialog.
 * - If the user has 0 properties in their list:
 *   they ARE allowed to import their free property from CSV!
 */
export function canUserImportCsv(isPro: boolean, userEmail?: string, currentPropertiesCount: number = 0): boolean {
  if (isPro) return true;
  // If the user already has 1 or more properties in their list, block and present the upgrade dialog!
  if (currentPropertiesCount >= 1) {
    return false;
  }
  // If the user has 0 properties, they haven't used their 1 allowed property quota yet
  return true;
}
