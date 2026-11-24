
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, translations, Translations } from './translations';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from './storage';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRTL: boolean;
  currency: string;
  setCurrency: (curr: string) => void;
  currencySymbol: string;
  units: string;
  setUnits: (u: string) => void;
  unitArea: string;
  unitTemp: string;
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const SUPPORTED_LANGUAGES: Language[] = ['en', 'ru', 'fr', 'zh', 'he', 'ar'];

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = safeLocalStorageGetItem('app_language') as Language | null;
    return saved && SUPPORTED_LANGUAGES.includes(saved) ? saved : 'en';
  });

  const [currency, setCurrencyState] = useState(() => {
    return safeLocalStorageGetItem('property_genius_pref_currency') || 'USD ($)';
  });

  const [units, setUnitsState] = useState(() => {
    return safeLocalStorageGetItem('property_genius_pref_units') || 'Metric (sqm, °C)';
  });

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    return (safeLocalStorageGetItem('property_genius_pref_theme') as 'dark' | 'light') || 'light';
  });

  const setLanguage = (lang: Language) => {
    const validLang: Language = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'en';
    setLanguageState(validLang);
    safeLocalStorageSetItem('app_language', validLang);
  };

  const setCurrency = (curr: string) => {
    if (!curr || typeof curr !== 'string') return;
    setCurrencyState(curr);
    safeLocalStorageSetItem('property_genius_pref_currency', curr);
  };

  const setUnits = (u: string) => {
    if (!u || typeof u !== 'string') return;
    setUnitsState(u);
    safeLocalStorageSetItem('property_genius_pref_units', u);
  };

  const setTheme = (t: 'dark' | 'light') => {
    setThemeState(t);
    safeLocalStorageSetItem('property_genius_pref_theme', t);
  };

  const isRTL = language === 'he' || language === 'ar';

  const currencySymbol = (() => {
    if (!currency || typeof currency !== 'string') return '$';
    try {
      const match = currency.match(/\(([^)]+)\)/);
      if (match && match[1]) return match[1];
      const c = currency.toUpperCase();
      if (c.includes('EUR') || c.includes('€')) return '€';
      if (c.includes('ILS') || c.includes('₪')) return '₪';
      if (c.includes('GBP') || c.includes('£')) return '£';
      if (c.includes('GEL') || c.includes('₾')) return '₾';
      if (c.includes('JPY') || c.includes('¥')) return '¥';
      if (c.includes('CAD') || c.includes('C$')) return 'C$';
      if (c.includes('AUD') || c.includes('A$')) return 'A$';
      if (c.includes('CHF')) return 'CHF';
      if (c.includes('CNY')) return '¥';
      if (c.includes('INR') || c.includes('₹')) return '₹';
      if (c.includes('BRL') || c.includes('R$')) return 'R$';
      if (c.includes('MXN')) return '$';
      if (c.includes('ZAR')) return 'R';
      if (c.includes('AED')) return 'د.إ';
      if (c.includes('SGD') || c.includes('S$')) return 'S$';
      return '$';
    } catch (e) {
      return '$';
    }
  })();

  const isImperial = (typeof units === 'string' ? units : '').toLowerCase().includes('imperial');
  const unitArea = isImperial ? 'sqft' : 'sqm';
  const unitTemp = isImperial ? '°F' : '°C';

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isRTL]);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('theme-light');
      document.documentElement.classList.remove('theme-dark');
    } else {
      document.documentElement.classList.add('theme-dark');
      document.documentElement.classList.remove('theme-light');
    }
  }, [theme]);

  const value = {
    language,
    setLanguage,
    t: translations[language] || translations.en,
    isRTL,
    currency,
    setCurrency,
    currencySymbol,
    units,
    setUnits,
    unitArea,
    unitTemp,
    theme,
    setTheme,
  };

  return (
    <LanguageContext.Provider value={value}>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="h-full">
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
