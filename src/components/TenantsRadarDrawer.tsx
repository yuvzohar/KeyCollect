import React, { useState, useEffect, useMemo } from 'react';
import { Radar, Crown, Lock, ChevronDown, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { GenericDrawer } from './LegacyHelpers';
import { recordPersistentToolUsage, fetchPersistentToolUsage } from '../lib/firestoreService';
import { logAnalyticsEvent } from '../lib/firebase';
import { safeLocalStorageSetItem } from '../lib/storage';
import { checkIsPremiumActive } from '../utils/tenantHelpers';

interface Property {
  id?: string;
  address?: string;
  [key: string]: any;
}

interface UserProfile {
  email?: string;
  subscriptionTier?: string;
  subscriptionCancelled?: boolean;
  subscriptionRenewalDate?: string;
  subscriptionStartDate?: string;
  trialStartDate?: string;
  [key: string]: any;
}

type Screen = string;
type TransitionDirection = 'left' | 'right' | 'up' | 'down' | 'push' | 'pop' | 'none';

function getBillingCycleKey(profile: any, proMode: boolean): string {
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
  const resetDay = renewalDate.getDate();
  let cycleMonth = today.getMonth();
  let cycleYear = today.getFullYear();
  if (today.getDate() < resetDay) {
    cycleMonth -= 1;
    if (cycleMonth < 0) {
      cycleMonth = 11;
      cycleYear -= 1;
    }
  }
  return `${cycleYear}-${String(cycleMonth + 1).padStart(2, '0')}-reset${resetDay}`;
}

function getNextResetDate(profile: any): Date {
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
  if (nextReset <= today) {
    nextReset.setMonth(nextReset.getMonth() + 1);
  }
  return nextReset;
}

function checkTenantsRadarAccess(userProfile: any) {
  const isPro = checkIsPremiumActive(userProfile);
  const limit = isPro ? 10 : 1;
  const cycleKey = getBillingCycleKey(userProfile, isPro);
  const storageKey = `pg_usage_${userProfile?.email || 'guest'}_tenants_radar_${cycleKey}`;
  const currentUsageStr = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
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

interface TenantsRadarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties?: Property[];
  initialCountry?: string;
  userProfile?: UserProfile | null;
  onNavigate: (s: any, d?: any) => void;
  onShowUpgrade?: (title: string, message: string) => void;
}

export function TenantsRadarDrawer({
  isOpen,
  onClose,
  properties = [],
  initialCountry,
  userProfile,
  onNavigate,
  onShowUpgrade
}: TenantsRadarDrawerProps) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const [selectedCountry, setSelectedCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [usageCount, setUsageCount] = useState(0);
  const [limit, setLimit] = useState(1);
  const [isLocked, setIsLocked] = useState(false);
  const [resetDateStr, setResetDateStr] = useState('');
  const isPro = checkIsPremiumActive(userProfile);

  const countryFlags: Record<string, string> = {
    'Israel': '🇮🇱',
    'United States': '🇺🇸',
    'United Kingdom': '🇬🇧',
    'Germany': '🇩🇪',
    'Greece': '🇬🇷',
    'Georgia': '🇬🇪',
    'France': '🇫🇷',
    'Spain': '🇪🇸',
    'Italy': '🇮🇹',
    'Cyprus': '🇨🇾',
    'Portugal': '🇵🇹',
    'Netherlands': '🇳🇱',
    'Canada': '🇨🇦',
    'Australia': '🇦🇺',
    'United Arab Emirates': '🇦🇪',
    'Turkey': '🇹🇷',
    'Poland': '🇵🇱',
    'Romania': '🇷🇴'
  };

  const countries = useMemo(() => {
    const list = new Set<string>([
      'Israel',
      'United States',
      'United Kingdom',
      'Germany',
      'Greece',
      'Georgia',
      'France',
      'Spain',
      'Italy',
      'Cyprus',
      'Portugal',
      'Netherlands',
      'Canada',
      'Australia',
      'United Arab Emirates',
      'Turkey',
      'Poland',
      'Romania'
    ]);

    const cityToCountryMap: Record<string, string> = {
      'athens': 'Greece',
      'batumi': 'Georgia',
      'tbilisi': 'Georgia',
      'tel aviv': 'Israel',
      'jerusalem': 'Israel',
      'hadera': 'Israel',
      'haifa': 'Israel',
      'london': 'United Kingdom',
      'new york': 'United States',
      'dubai': 'United Arab Emirates',
      'berlin': 'Germany',
      'paris': 'France',
      'madrid': 'Spain'
    };

    properties.forEach((p) => {
      if (p.address && p.address.trim()) {
        const parts = p.address.split(',');
        const lastPart = parts[parts.length - 1].trim();
        if (lastPart) {
          const lower = lastPart.toLowerCase();
          if (cityToCountryMap[lower]) {
            list.add(cityToCountryMap[lower]);
          } else {
            const capitalized = lastPart.charAt(0).toUpperCase() + lastPart.slice(1).toLowerCase();
            list.add(capitalized);
          }
        }
      }
    });

    return Array.from(list);
  }, [properties]);

  useEffect(() => {
    if (isOpen) {
      const access = checkTenantsRadarAccess(userProfile);
      setUsageCount(access.currentUsage);
      setLimit(access.limit);
      setIsLocked(!access.allowed);
      const resetStr = getNextResetDate(userProfile).toLocaleDateString();
      setResetDateStr(resetStr);

      // Dynamically sync latest persistent credit status from Firestore
      fetchPersistentToolUsage(access.storageKey).then((cloudCount) => {
        if (typeof cloudCount === 'number') {
          const localVal = typeof window !== 'undefined' ? localStorage.getItem(access.storageKey) : null;
          const localNum = localVal ? parseInt(localVal, 10) : 0;
          const maxCount = Math.max(cloudCount, localNum);
          safeLocalStorageSetItem(access.storageKey, String(maxCount));
          setUsageCount(maxCount);
          if (maxCount >= access.limit) {
            setIsLocked(true);
          }
        }
      }).catch((e) => console.warn("Error fetching persistent credit usage:", e));

      if (!access.allowed && onShowUpgrade) {
        const title = isPro 
          ? (language === 'he' ? 'שדרג ל-PRO או המתן לאיפוס' : language === 'ar' ? 'تم الوصول إلى الحد الشهري لـ PRO' : 'PRO Limit Reached')
          : (language === 'he' ? 'שדרג ל-PRO עכשיו' : language === 'ar' ? 'الترقية إلى PRO الآن' : 'Upgrade to PRO');
        const message = isPro
          ? (language === 'he' 
            ? `הגעת למגבלת השימוש החודשית של 10 חיפושים עבור רדאר שוכרים. השימושים יתאפסו ב-${resetStr}.` 
            : language === 'ar'
              ? `لقد وصلت إلى حد الاستخدام الشهري البالغ 10 عمليات بحث لرادار المستأجرين في باقة PRO. سيتم تجديد الرصيد في ${resetStr}.`
              : `You have reached your limit of 10 monthly searches for Tenants Radar on PRO. Your limit will reset on ${resetStr}.`)
          : (language === 'he'
            ? 'רדאר שוכרים מוגבל לחיפוש אחד בלבד בחשבון החינמי. שדרג כעת למנוי PRO כדי ליהנות מ-10 חיפושים בחודש, דוחות מותאמים אישית וכלים מתקדמים נוספים!'
            : language === 'ar'
              ? 'رادار المستأجرين يتيح بحثاً واحداً فقط في الخطة المجانية. قم بالترقية إلى PropertyGenius PRO للحصول على 10 عمليات بحث شهرياً وتقارير مخصصة وأدوات احترافية!'
              : 'Tenants Radar is limited to 1 search on the free plan. Upgrade to PropertyGenius PRO now to unlock 10 searches per month, export custom reports, and remove ads!');
        onShowUpgrade(title, message);
        onClose();
      }

      if (initialCountry) {
        const matching = countries.find((c) => c.toLowerCase() === initialCountry.toLowerCase());
        setSelectedCountry(matching || initialCountry);
      } else if (countries.length > 0) {
        setSelectedCountry(countries[0]);
      }
    } else {
      setResults([]);
      setError('');
    }
  }, [isOpen, initialCountry, countries, userProfile, onShowUpgrade, onClose, isPro, language]);

  const handleSearch = async () => {
    if (!selectedCountry) {
      setError(language === 'he' ? 'אנא בחר מדינה תחילה.' : language === 'ar' ? 'يرجى اختيار دولة أولاً.' : 'Please select a country first.');
      return;
    }

    const access = checkTenantsRadarAccess(userProfile);
    if (!access.allowed) {
      setIsLocked(true);
      if (onShowUpgrade) {
        const title = isPro 
          ? (language === 'he' ? 'שדרג ל-PRO או המתן לאיפוס' : language === 'ar' ? 'تم الوصول إلى الحد الشهري لـ PRO' : 'PRO Limit Reached')
          : (language === 'he' ? 'שדרג ל-PRO עכשיו' : language === 'ar' ? 'الترقية إلى PRO الآن' : 'Upgrade to PRO');
        const message = isPro
          ? (language === 'he' 
            ? `הגעת למגבלת השימוש החודשית של 10 חיפושים עבור רדאר שוכרים. השימושים יתאפסו ב-${resetDateStr}.` 
            : language === 'ar'
              ? `لقد وصلت إلى حد الاستخدام الشهري البالغ 10 عمليات بحث لرادار المستأجرين في باقة PRO. سيتم تجديد الرصيد في ${resetDateStr}.`
              : `You have reached your limit of 10 monthly searches for Tenants Radar on PRO. Your limit will reset on ${resetDateStr}.`)
          : (language === 'he'
            ? 'רדאר שוכרים מוגבל לחיפוש אחד בלבד בחשבון החינמי. שדרג כעת למנוי PRO כדי ליהנות מ-10 חיפושים בחודש, דוחות מותאמים אישית וכלים מתקדמים נוספים!'
            : language === 'ar'
              ? 'رادار المستأجرين يتيح بحثاً واحداً فقط في الخطة المجانية. قم بالترقية إلى PropertyGenius PRO للحصول على 10 عمليات بحث شهرياً وتقارير مخصصة وأدوات احترافية!'
              : 'Tenants Radar is limited to 1 search on the free plan. Upgrade to PropertyGenius PRO now to unlock 10 searches per month, export custom reports, and remove ads!');
        onShowUpgrade(title, message);
      }
      return;
    }

    setLoading(true);
    setError('');
    logAnalyticsEvent('use_tenants_radar', { country: selectedCountry });

    try {
      const res = await fetch('/api/tenants-radar/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: selectedCountry })
      });

      if (!res.ok) {
        throw new Error('Search failed');
      }

      const data = await res.json();
      const items = data.results || [];
      if (!items || items.length === 0) {
        throw new Error('No results');
      }

      setResults(items);

      // Increment usage / deduct credit ONLY after search succeeded and results are shown to the user
      const latestAccess = checkTenantsRadarAccess(userProfile);
      const nextUsage = latestAccess.currentUsage + 1;
      try {
        safeLocalStorageSetItem(latestAccess.storageKey, String(nextUsage));
        setUsageCount(nextUsage);
        // Persist deduction directly to Firestore
        recordPersistentToolUsage(latestAccess.storageKey, nextUsage);
      } catch (e) {
        console.error('Storage error', e);
      }
    } catch (err: any) {
      console.error(err);
      setError(language === 'he' ? 'שגיאה בביצוע החיפוש. בדוק את החיבור לאינטרנט ונסה שוב.' : language === 'ar' ? 'فشل تنفيذ البحث. تحقق من اتصالك بالإنترنت وحاول مجدداً.' : 'Faild performing search. Check your internet connect and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GenericDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={language === 'he' ? 'רדאר שוכרים' : language === 'ar' ? 'رادار المستأجرين' : 'Tenants Radar'}
      icon={<Radar size={24} />}
      color="indigo"
    >
      <div className="space-y-6">
        <div className={`p-4 rounded-r-2xl select-none text-left border-l-4 border-[#e056fd] ${isLight ? 'bg-white border-y border-r border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b]'}`}>
          <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {language === 'he' 
              ? 'רדאר שוכרים - מצא זירות מסחר מובילות לפרסום הנכס שלך בארץ ובחו״ל.'
              : language === 'ar'
                ? 'رادار المستأجرين - اعثر على أفضل المنصات والأسواق الإلكترونية لتأجير أو بيع عقارك محلياً وعالمياً.'
                : 'Tenants Radar - Find top online platforms and marketplaces to license, sell or rent your property locally or globally.'
            }
          </p>
        </div>

        <div className={`flex items-center justify-between px-4 py-3 rounded-2xl select-none border ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#132016]/40 border-[#1e2d21]/60'}`}>
          <div className="flex items-center gap-2">
            <Crown size={14} className={isLocked ? 'text-gray-500' : 'text-[#e056fd] animate-pulse'} />
            <span className={`text-xs font-black tracking-wide ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
              {language === 'he' ? `חיפושים שנעשו: ${usageCount}/${limit}` : language === 'ar' ? `عمليات البحث المستخدمة: ${usageCount}/${limit}` : `Searches Used: ${usageCount}/${limit}`}
            </span>
          </div>
          {isPro ? (
            <span className={`text-[10px] font-bold ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
              {language === 'he' ? `איפוס ב: ${resetDateStr}` : language === 'ar' ? `التجديد في: ${resetDateStr}` : `Resets on: ${resetDateStr}`}
            </span>
          ) : (
            <span className="text-[10px] font-black text-[#e056fd] uppercase tracking-widest animate-pulse">
              {language === 'he' ? 'גרסת ניסיון' : language === 'ar' ? 'نسخة تجريبية' : 'FREE TRIAL'}
            </span>
          )}
        </div>

        {isLocked ? (
          <div className={`border rounded-[28px] p-8 text-center space-y-6 ${isLight ? 'bg-white border-[#d1dbd2] shadow-md' : 'bg-[#1b1424] border-[#d6a2e8]/30'}`}>
            <div className="w-16 h-16 bg-[#e056fd]/15 rounded-full flex items-center justify-center mx-auto text-[#e056fd]">
              <Lock size={32} className="animate-bounce" />
            </div>
            
            <div className="space-y-2">
              <h3 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {language === 'he' ? 'שדרג ל-PRO כדי להמשיך לחפש' : language === 'ar' ? 'الترقية إلى PRO لمواصلة البحث' : 'Upgrade to PRO to Keep Searching'}
              </h3>
              <p className={`text-xs leading-relaxed max-w-sm mx-auto ${isLight ? 'text-[#4a5a4c]' : 'text-[#a4b0be]'}`}>
                {isPro 
                  ? (language === 'he' 
                    ? `הגעת למינימום המותר של 10 חיפושים לחודש זה עבור רדאר שוכרים לחשבון PRO. השימושים יתאפסו ב-${resetDateStr}.`
                    : language === 'ar'
                      ? `لقد وصلت إلى الحد الشهري البالغ 10 عمليات بحث لرادار المستأجرين في باقة PRO. سيتم تجديد الرصيد في ${resetDateStr}.`
                      : `You have reached your 10 monthly credits for Tenants Radar on the PRO plan. Your limits will reset on ${resetDateStr}.`)
                  : (language === 'he'
                    ? 'הגעת למגבלת שימוש החינמית (שימוש אחד למשתמש חינמי). שדרג כעת למנוי PRO כדי להנות מ-10 חיפושים בחודש וכלים מתקדמים נוספים!'
                    : language === 'ar'
                      ? 'لقد استنفدت حد الخطة المجانية (بحث واحد فقط). قم بالترقية الآن إلى باقة PRO للاستمتاع بـ 10 عمليات بحث شهرياً وأدوات متقدمة!'
                      : 'You have reached the free plan limit of 1 search. Upgrade to PropertyGenius PRO now to unlock 10 searches per month, export custom reports, and remove ads!')
                }
              </p>
            </div>

            <button
              onClick={() => {
                if (onShowUpgrade) {
                  const title = isPro 
                    ? (language === 'he' ? 'שדרג ל-PRO או המתן לאיפוס' : language === 'ar' ? 'تم الوصول إلى الحد الشهري لـ PRO' : 'PRO Limit Reached')
                    : (language === 'he' ? 'שדרג ל-PRO עכשיו' : language === 'ar' ? 'الترقية إلى PRO الآن' : 'Upgrade to PRO');
                  const message = isPro
                    ? (language === 'he' 
                      ? `הגעת למגבלת השימוש החודשית של 10 חיפושים עבור רדאר שוכרים. השימושים יתאפסו ב-${resetDateStr}.` 
                      : language === 'ar'
                        ? `لقد وصلت إلى حد الاستخدام الشهري البالغ 10 عمليات بحث لرادار المستأجرين في باقة PRO. سيتم تجديد الرصيد في ${resetDateStr}.`
                        : `You have reached your limit of 10 monthly searches for Tenants Radar on PRO. Your limit will reset on ${resetDateStr}.`)
                    : (language === 'he'
                      ? 'רדאר שוכרים מוגבל לחיפוש אחד בלבד בחשבון החינמי. שדרג כעת למנוי PRO כדי ליהנות מ-10 חיפושים בחודש, דוחות מותאמים אישית וכלים מתקדמים נוספים!'
                      : language === 'ar'
                        ? 'رادار المستأجرين يتيح بحثاً واحداً فقط في الخطة المجانية. قم بالترقية إلى PropertyGenius PRO للحصول على 10 عمليات بحث شهرياً وتقارير مخصصة وأدوات احترافية!'
                        : 'Tenants Radar is limited to 1 search on the free plan. Upgrade to PropertyGenius PRO now to unlock 10 searches per month, export custom reports, and remove ads!');
                  onShowUpgrade(title, message);
                } else {
                  onNavigate('billing', 'push');
                }
                onClose();
              }}
              className="w-full sm:w-auto bg-[#e056fd] hover:bg-[#e056fd]/90 text-white font-black text-xs uppercase tracking-widest px-8 py-4 rounded-2xl shadow-lg shadow-[#e056fd]/20 cursor-pointer transition-all active:scale-95"
            >
              {language === 'he' ? 'שדרג ל-PRO עכשיו' : language === 'ar' ? 'الترقية إلى PRO الآن' : 'Upgrade to PRO Now'}
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="space-y-2 text-left relative">
                <label className={`text-[10px] font-black uppercase tracking-wider block ml-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
                  {language === 'he' ? 'בחר מדינת יעד' : language === 'ar' ? 'اختر الدولة المستهدفة' : 'Target Country'}
                </label>
                <div className="relative">
                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className={`w-full text-xs font-bold px-4 py-3.5 rounded-2xl outline-none transition-all appearance-none cursor-pointer border ${
                      isLight 
                        ? 'bg-white border-[#d1dbd2] text-[#0f1811] focus:border-[#e056fd]' 
                        : 'bg-[#121a14] border-[#253326] text-white focus:border-[#e056fd]'
                    }`}
                  >
                    {countries.map((c, cIdx) => (
                      <option key={`country-${c}-${cIdx}`} value={c} className={isLight ? 'bg-white text-[#0f1811]' : 'bg-[#121a14] text-white'}>
                        {countryFlags[c] ? `${countryFlags[c]} ` : ''}{c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#869486]" />
                </div>
              </div>

              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-full bg-[#e056fd] hover:bg-[#e056fd]/90 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-[#e056fd]/20 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>{language === 'he' ? 'סורק פלטפורמות...' : language === 'ar' ? 'جارٍ مسح المنصات...' : 'Scanning Marketplaces...'}</span>
                  </>
                ) : (
                  <>
                    <Radar size={16} />
                    <span>{language === 'he' ? 'אתר פלטפורמות להשכרה ומכירה' : language === 'ar' ? 'بحث عن منصات التأجير والبيع' : 'Find Listing Platforms'}</span>
                  </>
                )}
              </button>

              {error && (
                <div className="p-3.5 bg-[#ff4757]/10 border border-[#ff4757]/30 rounded-2xl text-[#ff4757] text-xs font-bold text-left flex items-center gap-2">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {results && results.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className={`text-xs font-black uppercase tracking-wider text-left ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {language === 'he' ? `נמצאו ${results.length} זירות מסחר מובילות:` : language === 'ar' ? `تم العثور على ${results.length} منصات رائدة:` : `Found ${results.length} Top Marketplaces:`}
                  </h4>
                  <span className="text-[10px] font-bold text-[#e056fd]">
                    {selectedCountry}
                  </span>
                </div>

                <div className="space-y-3">
                  {results.map((p, idx) => (
                    <div
                      key={`radar-${p.name}-${idx}`}
                      className={`p-4 rounded-2xl border transition-all hover:border-[#e056fd]/50 ${
                        isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#1e2d21]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-left space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-black text-sm truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                              {p.name}
                            </span>
                            {p.popularity_rank && (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#e056fd]/15 text-[#e056fd]">
                                #{p.popularity_rank}
                              </span>
                            )}
                            {p.listing_cost && (
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                p.listing_cost === 'free'
                                  ? 'bg-[#2ecc71]/15 text-[#2ecc71]'
                                  : p.listing_cost === 'paid'
                                    ? 'bg-[#ff7675]/15 text-[#ff7675]'
                                    : 'bg-[#fdcb6e]/15 text-[#fdcb6e]'
                              }`}>
                                {p.listing_cost === 'free' 
                                  ? (language === 'he' ? 'חינם' : language === 'ar' ? 'مجاني' : 'Free') 
                                  : p.listing_cost === 'paid' 
                                    ? (language === 'he' ? 'בתשלום' : language === 'ar' ? 'مدفوع' : 'Paid') 
                                    : (language === 'he' ? 'חינם / תשלום' : language === 'ar' ? 'مجاني / مدفوع' : 'Free / Paid')}
                              </span>
                            )}
                          </div>
                          <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                            {p.category}
                          </p>
                          <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                            {p.supports_long_term && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${isLight ? 'bg-[#f0f4f1] text-[#2c3e2f]' : 'bg-[#1a261c] text-[#a4b0be]'}`}>
                                {language === 'he' ? '🏢 טווח ארוך' : language === 'ar' ? '🏢 طويل الأجل' : '🏢 Long Term'}
                              </span>
                            )}
                            {p.supports_short_term && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${isLight ? 'bg-[#f0f4f1] text-[#2c3e2f]' : 'bg-[#1a261c] text-[#a4b0be]'}`}>
                                {language === 'he' ? '🏖️ טווח קצר / נופש' : language === 'ar' ? '🏖️ قصير الأجل / عطلات' : '🏖️ Short Term'}
                              </span>
                            )}
                            {p.country && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${isLight ? 'bg-[#f0f4f1] text-[#2c3e2f]' : 'bg-[#1a261c] text-[#a4b0be]'}`}>
                                📍 {p.country}
                              </span>
                            )}
                          </div>
                        </div>

                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 bg-[#e056fd]/15 hover:bg-[#e056fd] text-[#e056fd] hover:text-white rounded-xl transition-all flex items-center justify-center flex-shrink-0 cursor-pointer active:scale-95"
                            title={language === 'he' ? 'פתח אתר' : language === 'ar' ? 'فتح الموقع' : 'Open Website'}
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </GenericDrawer>
  );
}
