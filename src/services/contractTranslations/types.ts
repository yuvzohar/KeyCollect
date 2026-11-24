export interface ContractDetails {
  contractType: 'Rent' | 'Sale' | string;
  country: string;
  language: string; // 'en', 'he', 'fr', 'es', 'de', 'ru', 'zh', 'ar'
  secondaryLanguage?: string;
  propertyName?: string;
  propertyAddress?: string;
  unitNumber?: string;
  floorNumber?: string;
  buildingName?: string;
  surfaceArea?: string;
  priceOrRent?: string;
  currency?: string;
  depositAmount?: string;
  sellerOrLandlordName?: string;
  sellerOrLandlordId?: string;
  buyerOrTenantName?: string;
  buyerOrTenantId?: string;
  startDate?: string;
  endDate?: string;
  leaseStartDate?: string;
  leaseEndDate?: string;
  closingDate?: string;
}

export function getCurrencySymbol(lang: string, customCurrency?: string): string {
  if (customCurrency && customCurrency.trim()) return customCurrency;
  switch (lang) {
    case 'he': return '₪';
    case 'fr':
    case 'de':
    case 'es': return '€';
    case 'ru': return '₽';
    case 'zh': return '¥';
    case 'ar': return 'د.إ';
    default: return '$';
  }
}

export function getCountryName(country: string, lang: string): string {
  if (country && country !== 'United States' && country !== 'Israel' && country !== 'France' && country !== 'Spain' && country !== 'Germany' && country !== 'Russia' && country !== 'China' && country !== 'UAE') {
    return country;
  }
  switch (lang) {
    case 'he': return country === 'Israel' ? 'ישראל' : country;
    case 'fr': return country === 'France' ? 'France' : country;
    case 'es': return country === 'Spain' ? 'España' : country;
    case 'de': return country === 'Germany' ? 'Deutschland' : country;
    case 'ru': return country === 'Russia' ? 'Россия' : country;
    case 'zh': return country === 'China' ? '中国' : country;
    case 'ar': return country === 'UAE' ? 'الإمارات العربية المتحدة' : country;
    default: return country || 'United States';
  }
}
