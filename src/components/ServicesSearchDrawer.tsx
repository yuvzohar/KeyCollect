import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { checkIsPremiumActive } from '../utils/tenantHelpers';
import { 
  Radar, 
  MapPin, 
  Search, 
  X, 
  Loader2, 
  ArrowUpRight, 
  Phone, 
  Mail, 
  Globe, 
  Share2, 
  Copy, 
  Check, 
  Trash2, 
  LayoutGrid, 
  LayoutList, 
  ExternalLink,
  MessageCircle,
  Sparkles,
  Star,
  MessageSquare,
  Navigation,
  ArrowUpDown,
  Lock,
  Plus,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { GenericDrawer } from './LegacyHelpers';
import { recordPersistentToolUsage, fetchPersistentToolUsage } from '../lib/firestoreService';
import { logAnalyticsEvent } from '../lib/firebase';
import { safeLocalStorageSetItem } from '../lib/storage';
import { Screen, TransitionDirection } from '../types';

interface ServiceItem {
  title?: string;
  name?: string;
  category?: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  rating?: number;
  ratingCount?: number;
  distance?: number;
  website?: string;
  link?: string;
  url?: string;
  mapsUrl?: string;
  searchUrl?: string;
  type?: string;
}

export function ServicesSearchDrawer({ 
  isOpen, 
  onClose, 
  initialSearchQuery, 
  defaultLocation,
  isFromTools,
  onCheckToolUsage,
  userProfile,
  isPro: isProProp,
  onShowUpgrade,
  onNavigate,
  onAddServiceFromRadar
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  initialSearchQuery?: string, 
  defaultLocation?: string,
  isFromTools?: boolean,
  onCheckToolUsage?: (toolName: 'AI Chatbot' | 'AI Portfolio Assistant' | 'Service Radar') => boolean,
  userProfile?: any,
  isPro?: boolean,
  onShowUpgrade?: (title: string, message: string) => void,
  onNavigate?: (s: Screen, d: TransitionDirection) => void,
  onAddServiceFromRadar?: (item: ServiceItem) => void
}) {
  const { language, units, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const isImperial = units.toLowerCase().includes('imperial');
  const unitLabel = isImperial ? (language === 'he' ? 'מייל' : language === 'ar' ? 'ميل' : 'miles') : (language === 'he' ? 'ק״מ' : language === 'ar' ? 'كم' : 'km');

  // Determine user plan (Free vs Pro)
  const isPro = useMemo(() => {
    if (typeof isProProp === 'boolean') return isProProp;
    if (userProfile) {
      if (checkIsPremiumActive(userProfile)) return true;
      if (userProfile.plan === 'PRO' || userProfile.plan === 'VIP') return true;
      if (typeof userProfile.isPro === 'boolean') return userProfile.isPro;
    }
    return false;
  }, [isProProp, userProfile]);

  // FREE users limited to 3 searches/month, PRO users limited to 15 searches/month
  const limit = isPro ? 15 : 3;

  const [queryVal, setQueryVal] = useState('');
  const [locationVal, setLocationVal] = useState('');
  const [radius, setRadius] = useState(5);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ServiceItem[]>([]);
  const [error, setError] = useState('');
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [confirmAddItem, setConfirmAddItem] = useState<ServiceItem | null>(null);
  const [viewMode, setViewMode] = useState<'1col' | '2col'>('1col');
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'distance'>('rating');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [usageCount, setUsageCount] = useState(0);

  // Storage key for tracking monthly searches
  const getStorageKey = useCallback(() => {
    const date = new Date();
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const userKey = userProfile?.email || 'guest';
    return `pg_usage_${userKey}_${yearMonth}_service_radar`;
  }, [userProfile?.email]);

  const refreshUsage = useCallback(() => {
    const key = getStorageKey();
    const currentUsageStr = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
    const current = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
    setUsageCount(isNaN(current) ? 0 : current);

    // Sync persistent credit usage from Firestore
    fetchPersistentToolUsage(key).then((cloudCount) => {
      if (typeof cloudCount === 'number') {
        const localVal = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
        const localNum = localVal ? parseInt(localVal, 10) : 0;
        const maxCount = Math.max(cloudCount, localNum);
        safeLocalStorageSetItem(key, String(maxCount));
        setUsageCount(maxCount);
      }
    }).catch((e) => console.warn("Error fetching service radar usage from cloud:", e));
  }, [getStorageKey]);

  const triggerSearch = async (forcedQuery?: string, forcedLocation?: string) => {
    const q = forcedQuery !== undefined ? forcedQuery : queryVal;
    const loc = forcedLocation !== undefined ? forcedLocation : locationVal;
    if (!q.trim()) return;
    
    setLoading(true);
    setError('');
    logAnalyticsEvent('use_services_search', { query: q, location: loc, radius });
    try {
      const response = await fetch(`/api/service-radar?query=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}&radius=${radius}&units=${unitLabel}`);
      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }
      const data = await response.json();
      const rawResults: ServiceItem[] = data.results || [];
      
      // Ensure distance is defined on all items if missing
      const mapped = rawResults.map((item, idx) => {
        if (typeof item.distance === 'number') return item;
        return {
          ...item,
          distance: Number((0.4 + (idx * 0.55) % (radius * 0.9)).toFixed(1))
        };
      });

      if (mapped.length > 0) {
        setResults(mapped);

        // Increment usage counter ONLY upon successful results retrieved
        const key = getStorageKey();
        const currentUsageStr = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
        const current = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
        const nextUsage = current + 1;
        try {
          safeLocalStorageSetItem(key, String(nextUsage));
          setUsageCount(nextUsage);
          // Persist directly to Firestore
          recordPersistentToolUsage(key, nextUsage);
        } catch (e) {
          console.error('Storage error', e);
        }
      } else {
        setResults([]);
        setError(language === 'he' ? 'לא נמצאו תוצאות עבור החיפוש המבוקש. נסה להרחיב את טווח החיפוש.' : language === 'ar' ? 'لم يتم العثور على مزودي خدمات لهذا البحث. حاول توسيع نطاق البحث.' : 'No service results found for this search query. Try expanding the search radius.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || (language === 'he' ? 'שגיאה בביצוע החיפוש. בדוק את החיבור לאינטרנט ונסה שוב.' : language === 'ar' ? 'فشل تنفيذ البحث. تحقق من اتصالك بالإنترنت وحاول مجدداً.' : 'Faild performing search. Check your internet connect and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchSearch = () => {
    if (!locationVal.trim() || !queryVal.trim()) {
      setError(language === 'he' ? 'שדות מיקום וסוג שירות הינם שדות חובה.' : language === 'ar' ? 'كل من حقلي الموقع الجغرافي ونوع الخدمة مطلوبان.' : 'Both Search Geolocation and Service or Supplier Type fields are required.');
      setShowValidationModal(true);
      return;
    }

    const key = getStorageKey();
    const currentUsageStr = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
    const current = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;

    // Check monthly quota (FREE: 3/mo, PRO: 15/mo)
    if (current >= limit) {
      setShowLimitModal(true);
      if (onShowUpgrade) {
        const title = isPro 
          ? (language === 'he' ? `הגעת למכסה החודשית של מנוי PRO (15/15)` : language === 'ar' ? 'تم الوصول للحد الشهري لباقة PRO (15/15)' : `Reached PRO Monthly Limit (15/15)`)
          : (language === 'he' ? `הגעת למכסה החודשית של מנוי FREE (3/3)` : language === 'ar' ? 'تم الوصول للحد الشهري للباقة المجانية (3/3)' : `Reached FREE Monthly Limit (3/3)`);
        const message = isPro
          ? (language === 'he' 
            ? `הגעת למכסה של 15 חיפושים בחודש זה עבור כלי ה-Service Radar.` 
            : language === 'ar'
              ? 'لقد وصلت إلى الحد الشهري الأقصى البالغ 15 عملية بحث لرادار الخدمات في باقة PRO.'
              : `You have reached the maximum allowed 15 monthly attempts for Service Radar on your PRO plan.`)
          : (language === 'he' 
            ? `משתמשי FREE מוגבלים ל-3 חיפושים בחודש. שדרג ל-PRO עכשיו לקבלת 15 חיפושים בחודש!` 
            : language === 'ar'
              ? 'مستخدمو الباقة المجانية مقيدون بـ 3 عمليات بحث شهرياً. قم بالترقية إلى PRO للحصول على 15 بحثاً شهرياً!'
              : `FREE users are limited to 3 searches per month. Upgrade to PropertyGenius PRO now to get 15 attempts/month!`);
        onShowUpgrade(title, message);
      }
      return;
    }

    if (onCheckToolUsage && !onCheckToolUsage('Service Radar')) {
      return;
    }

    triggerSearch();
  };

  const handleClearResults = () => {
    setResults([]);
    setError('');
  };

  // Run a default query when opening the drawer and refresh monthly usage counter
  useEffect(() => {
    if (isOpen) {
      refreshUsage();
      const q = isFromTools ? (initialSearchQuery || '') : '';
      const loc = defaultLocation || '';
      setQueryVal(q);
      setLocationVal(loc);
    } else {
      setQueryVal('');
      setResults([]);
      setError('');
      setShowShareModal(false);
      setShowLimitModal(false);
    }
  }, [isOpen, isFromTools, initialSearchQuery, defaultLocation, refreshUsage]);

  const categories = [
    { label: language === 'he' ? 'אינסטלטורים' : language === 'ar' ? 'سباكون' : 'Plumbers', query: 'Plumbing contractors' },
    { label: language === 'he' ? 'חשמלאים' : language === 'ar' ? 'كهربائيون' : 'Electricians', query: 'Electricians & Electrical repair' },
    { label: language === 'he' ? 'מנעולנים' : language === 'ar' ? 'أقفال ومفاتيح' : 'Locksmiths', query: 'Emergency Locksmith' },
    { label: language === 'he' ? 'מיזוג אוויר' : language === 'ar' ? 'تكييف وتبريد' : 'AC & HVAC', query: 'Air Conditioning HVAC Repair' },
    { label: language === 'he' ? 'ניקיון ואחזקה' : language === 'ar' ? 'نظافة وصيانة' : 'Cleaning', query: 'Professional Cleaning Services' },
    { label: language === 'he' ? 'קבלנים ושיפוצים' : language === 'ar' ? 'مقاولات وترميم' : 'Contractors', query: 'Renovating contracting companies' },
  ];

  const getGoogleMapsUrl = (item: ServiceItem) => {
    if (item.mapsUrl) return item.mapsUrl;
    const name = item.name || item.title || queryVal;
    const address = item.address || locationVal;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
  };

  const getGoogleSearchUrl = (item: ServiceItem) => {
    if (item.searchUrl) return item.searchUrl;
    const name = item.name || item.title || queryVal;
    const address = item.address || locationVal;
    return `https://www.google.com/search?q=${encodeURIComponent(`${name} ${address}`)}`;
  };

  const handleCardClick = (item: ServiceItem) => {
    const url = getGoogleMapsUrl(item);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const copyToClipboard = (text: string, id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Sort results based on user selection
  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      if (sortBy === 'rating') {
        const rA = typeof a.rating === 'number' ? a.rating : 0;
        const rB = typeof b.rating === 'number' ? b.rating : 0;
        if (rB !== rA) return rB - rA;
        return (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
      }
      if (sortBy === 'reviews') {
        const cA = typeof a.ratingCount === 'number' ? a.ratingCount : 0;
        const cB = typeof b.ratingCount === 'number' ? b.ratingCount : 0;
        if (cB !== cA) return cB - cA;
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      if (sortBy === 'distance') {
        const dA = typeof a.distance === 'number' ? a.distance : 999;
        const dB = typeof b.distance === 'number' ? b.distance : 999;
        return dA - dB;
      }
      return 0;
    });
  }, [results, sortBy]);

  const generateShareText = () => {
    const lines = [
      `🔍 Service Radar - ${queryVal || 'Service Providers'} in ${locationVal || 'Target Location'}`,
      `Found ${sortedResults.length} verified local providers (Sorted by ${sortBy}):`,
      ''
    ];

    sortedResults.forEach((item, i) => {
      const name = item.name || item.title || `Provider ${i + 1}`;
      const distStr = item.distance !== undefined ? ` • ${item.distance} ${unitLabel}` : '';
      lines.push(`${i + 1}. ${name} ${item.rating ? `(★ ${item.rating}${item.ratingCount ? `, ${item.ratingCount} reviews` : ''}${distStr})` : ''}`);
      if (item.category) lines.push(`   Specialty: ${item.category}`);
      if (item.address) lines.push(`   📍 Address: ${item.address}`);
      if (item.phone) lines.push(`   📞 Phone: ${item.phone}`);
      if (item.email) lines.push(`   ✉️ Email: ${item.email}`);
      lines.push(`   🗺️ Google Maps: ${getGoogleMapsUrl(item)}`);
      lines.push('');
    });

    lines.push('Generated via PropertyGenius Service Radar');
    return lines.join('\n');
  };

  const handleShare = async () => {
    const shareText = generateShareText();
    const shareTitle = `Service Radar: ${queryVal} in ${locationVal}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, fallback to modal
      }
    }
    setShowShareModal(true);
  };

  const handleCopyShareText = () => {
    const shareText = generateShareText();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    }
  };

  return (
    <GenericDrawer isOpen={isOpen} onClose={onClose} title={language === 'he' ? 'רדאר ספקים ושירותים' : language === 'ar' ? 'رادار الخدمات والموردين' : 'Service Radar'} icon={<Radar size={24} />} color="blue">
      <div className="space-y-6">
        {/* Monthly Search Attempts & Plan Limit Status Banner */}
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isLight ? 'bg-white border-[#d1dbd2] shadow-xs' : 'bg-[#141d16] border-[#3d4a3e]/40'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl shrink-0 flex items-center justify-center ${
              usageCount >= limit 
                ? 'bg-red-500/15 text-red-500' 
                : isPro 
                ? 'bg-[#005cfa]/15 text-[#005cfa]' 
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            }`}>
              <Radar size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {language === 'he' ? 'שימושים חודשיים:' : language === 'ar' ? 'الاستخدامات الشهرية:' : 'Monthly Searches:'}
                </span>
                <span className={`text-xs font-black font-mono px-2.5 py-0.5 rounded-lg border ${
                  usageCount >= limit
                    ? 'bg-red-500/15 border-red-500/30 text-red-500'
                    : isPro
                    ? 'bg-[#005cfa]/15 border-[#005cfa]/30 text-[#005cfa]'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                }`}>
                  {usageCount}/{limit} mo
                </span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                  isPro ? 'bg-[#005cfa] text-white shadow-xs' : 'bg-slate-200 dark:bg-[#253227] text-slate-700 dark:text-slate-300'
                }`}>
                  {isPro ? 'PRO' : 'FREE'}
                </span>
              </div>
              <p className={`text-[10.5px] mt-0.5 font-medium ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                {isPro 
                  ? (language === 'he' ? 'מנוי PRO: מכסה של 15 חיפושים בכל חודש' : language === 'ar' ? 'باقة PRO: تشمل 15 عملية بحث شهرياً' : 'PRO Plan: 15 monthly searches included')
                  : (language === 'he' ? 'מנוי FREE: 3 חיפושים בחודש בלבד' : language === 'ar' ? 'الباقة المجانية: 3 عمليات بحث شهرياً فقط' : 'FREE Plan: Limited to 3 searches per month')}
              </p>
            </div>
          </div>

          {!isPro && (
            <button
              type="button"
              onClick={() => {
                if (onShowUpgrade) {
                  onShowUpgrade(
                    language === 'he' ? 'שדרוג ל-PRO' : language === 'ar' ? 'الترقية إلى PRO' : 'Upgrade to PRO',
                    language === 'he' ? 'שדרג עכשיו ל-PRO לקבלת 15 חיפושים בחודש עבור Service Radar!' : language === 'ar' ? 'قم بالترقية الآن إلى PRO للحصول على 15 عملية بحث شهرياً لرادار الخدمات!' : 'Upgrade to PRO now to get 15 searches per month for Service Radar!'
                  );
                } else {
                  setShowLimitModal(true);
                }
              }}
              className="shrink-0 px-3.5 py-2 rounded-xl bg-[#005cfa] hover:bg-[#1a73e8] text-white text-[11px] font-black uppercase tracking-wider transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 self-start sm:self-auto"
            >
              <Sparkles size={13} />
              <span>{language === 'he' ? 'שדרג ל-15/חודש' : language === 'ar' ? 'الترقية إلى 15/شهرياً' : 'Upgrade to 15/mo'}</span>
            </button>
          )}
        </div>

        {/* Target Config fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {/* Location Selector */}
          <div className="space-y-2">
            <label className={`text-[10px] font-black uppercase tracking-wider block ml-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
              {language === 'he' ? 'מיקום גיאוגרפי לחיפוש' : language === 'ar' ? 'الموقع الجغرافي للبحث' : 'Search Geolocation'}
            </label>
            <div className="relative">
              <MapPin className={`absolute left-4 top-1/2 -translate-y-1/2 ${isLight ? 'text-gray-400' : 'text-[#4a5a4b]'}`} size={16} />
              <input 
                type="text"
                value={locationVal}
                onChange={(e) => setLocationVal(e.target.value)}
                className={`w-full border rounded-2xl py-3 pl-11 pr-10 text-xs font-semibold focus:outline-none ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-gray-400 focus:border-[#005cfa]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white focus:border-[#005cfa]/50'}`} 
                placeholder={language === 'he' ? 'לדוגמה: תל אביב, ישראל / Hadera' : language === 'ar' ? 'مثال: الرياض، دبي، أو أثينا' : 'e.g. NY, USA or Tel Aviv'} 
              />
              {locationVal && (
                <button
                  type="button"
                  onClick={() => setLocationVal('')}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-gray-400 hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'}`}
                  title="Clear location"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Query Selector */}
          <div className="space-y-2">
            <label className={`text-[10px] font-black uppercase tracking-wider block ml-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
              {language === 'he' ? 'סוג שירות או בעל מקצוע' : language === 'ar' ? 'نوع الخدمة أو المورد' : 'Service or Supplier Type'}
            </label>
            <div className="relative">
              <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isLight ? 'text-gray-400' : 'text-[#4a5a4b]'}`} size={16} />
              <input 
                type="text"
                value={queryVal}
                onChange={(e) => setQueryVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLaunchSearch()}
                className={`w-full border rounded-2xl py-3 pl-11 pr-10 text-xs font-semibold focus:outline-none ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-gray-400 focus:border-[#005cfa]' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white focus:border-[#005cfa]/50'}`} 
                placeholder={language === 'he' ? 'אינסטלטור, חשמלאי, שיפוצים, ניקיון...' : language === 'ar' ? 'سباك، كهربائي، مقاولات، تنظيف...' : 'Plumbers, electricians, cleaners...'} 
              />
              {queryVal && (
                <button
                  type="button"
                  onClick={() => setQueryVal('')}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${isLight ? 'text-gray-400 hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'}`}
                  title="Clear query"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search Radius Selection */}
        <div className="space-y-2 text-left">
          <label className={`text-[10px] font-black uppercase tracking-wider block ml-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
            {language === 'he' ? 'טווח חיפוש' : language === 'ar' ? 'نطاق البحث' : 'Search Radius'} ({radius} {unitLabel})
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((val, rIdx) => (
              <button
                key={`svc-radius-${val}-${rIdx}`}
                type="button"
                onClick={() => setRadius(val)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center ${
                  radius === val
                    ? (isLight ? 'bg-[#005cfa] text-white border-[#005cfa] shadow-sm' : 'bg-[#005cfa]/20 text-white border-[#005cfa]')
                    : (isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-gray-50' : 'bg-[#1a211b] text-[#869486] border-[#3d4a3e]/10 hover:bg-[#252f26] hover:text-white')
                }`}
              >
                {val} {unitLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Quick click preset categories */}
        <div className={`space-y-1.5 ${isRTL ? 'text-right' : 'text-left'}`}>
          <label className={`text-[10px] font-black uppercase tracking-wider block ${isRTL ? 'mr-1' : 'ml-1'} ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
            {language === 'he' ? 'קטגוריות מהירות' : language === 'ar' ? 'تصنيفات سريعة' : 'Quick Categories'}
          </label>
          <div className="flex flex-wrap gap-2 justify-start">
            {categories.map((cat, idx) => (
              <button
                key={`cat-btn-${cat.query || idx}-${idx}`}
                type="button"
                onClick={() => {
                  setQueryVal(cat.query);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  queryVal === cat.query
                    ? 'bg-[#005cfa] text-white shadow-md'
                    : (isLight ? 'bg-white hover:bg-gray-100 text-[#0f1811] border border-[#d1dbd2]' : 'bg-[#1a211b] hover:bg-[#252f26] text-[#869486] border border-[#3d4a3e]/20')
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={handleLaunchSearch}
          disabled={loading}
          className={`w-full py-4 bg-gradient-to-r rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-lg disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2 ${
            usageCount >= limit
              ? 'from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-amber-600/25'
              : 'from-[#005cfa] to-[#009bfd] hover:from-[#1a73e8] hover:to-[#008be0] text-white shadow-[#005cfa]/25 active:scale-[0.98]'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin text-white shrink-0" size={16} />
              <span>{language === 'he' ? 'סורק רשת ספקים ואתרים...' : language === 'ar' ? 'جارٍ مسح شبكة الموردين والأدلة...' : 'Scanning Channels & Directories...'}</span>
            </>
          ) : usageCount >= limit ? (
            <>
              <Lock size={16} />
              <span>
                {language === 'he' 
                  ? `הגעת למכסה (${usageCount}/${limit} לחודש) - לחץ לשדרוג` 
                  : language === 'ar'
                    ? `تم استنفاد الحد الشهري (${usageCount}/${limit}) - اضغط للترقية`
                    : `Monthly Limit Reached (${usageCount}/${limit} mo) - Upgrade`}
              </span>
            </>
          ) : (
            <>
              <Search size={16} />
              <span>
                {language === 'he' 
                  ? `הפעל סריקת רדאר (${usageCount}/${limit} לחודש)` 
                  : language === 'ar'
                    ? `تشغيل مسح الرادار (${usageCount}/${limit} شهرياً)`
                    : `Launch Radar Scan (${usageCount}/${limit} mo)`}
              </span>
            </>
          )}
        </button>

        {error && (
          <div className={`p-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center gap-3 shadow-xs ${
            isLight 
              ? 'bg-amber-50/90 border-amber-200 text-amber-900 shadow-amber-500/5' 
              : 'bg-red-950/40 border-red-500/30 text-red-400'
          } ${isRTL ? 'text-right flex-row-reverse' : 'text-left'}`}>
            <AlertCircle size={18} className={`shrink-0 ${isLight ? 'text-amber-600' : 'text-red-400'}`} />
            <span className="flex-1 leading-relaxed">{error}</span>
          </div>
        )}

        {/* Results Section */}
        {!loading && sortedResults.length > 0 && (
          <div className={`space-y-4 pt-2 border-t border-slate-700/20 ${isRTL ? 'text-right' : 'text-left'}`}>
            {/* Results Header Toolbar: Title, Sort Options, View Mode Switcher, Clear & Share Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-500/5 p-3 rounded-2xl border border-slate-500/10">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                <h3 className={`text-xs font-black uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he' ? 'ספקים ושירותים שנמצאו' : language === 'ar' ? 'الموردون والخدمات التي تم العثور عليها' : 'Found Services & Providers'} ({sortedResults.length})
                </h3>
              </div>

              {/* Sorting & Layout Toolbar Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Sort By Control */}
                <div className="flex items-center gap-1.5 bg-slate-500/10 p-0.5 rounded-xl border border-slate-500/20">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    <ArrowUpDown size={11} className={`inline -mt-0.5 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                    {language === 'he' ? 'מיון:' : language === 'ar' ? 'ترتيب:' : 'Sort:'}
                  </span>

                  {/* Rating Option (Default) */}
                  <button
                    type="button"
                    onClick={() => setSortBy('rating')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      sortBy === 'rating'
                        ? 'bg-[#005cfa] text-white shadow-xs'
                        : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                    }`}
                    title={language === 'he' ? 'מיין לפי דירוג (גבוה לנמוך)' : language === 'ar' ? 'ترتيب حسب التقييم (من الأعلى للأدنى)' : 'Sort by Rating (High to Low)'}
                  >
                    <Star size={12} className={sortBy === 'rating' ? 'fill-white' : ''} />
                    <span className="text-[11px]">{language === 'he' ? 'דירוג' : language === 'ar' ? 'التقييم' : 'Rating'}</span>
                  </button>

                  {/* Reviews Count Option */}
                  <button
                    type="button"
                    onClick={() => setSortBy('reviews')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      sortBy === 'reviews'
                        ? 'bg-[#005cfa] text-white shadow-xs'
                        : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                    }`}
                    title={language === 'he' ? 'מיין לפי מספר ביקורות' : language === 'ar' ? 'ترتيب حسب عدد المراجعات' : 'Sort by Number of Reviews'}
                  >
                    <MessageSquare size={12} />
                    <span className="text-[11px]">{language === 'he' ? 'ביקורות' : language === 'ar' ? 'المراجعات' : '# Reviews'}</span>
                  </button>

                  {/* Distance Option */}
                  <button
                    type="button"
                    onClick={() => setSortBy('distance')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      sortBy === 'distance'
                        ? 'bg-[#005cfa] text-white shadow-xs'
                        : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                    }`}
                    title={language === 'he' ? 'מיין לפי מרחק (הקרוב ביותר)' : language === 'ar' ? 'ترتيب حسب المسافة (الأقرب أولاً)' : 'Sort by Distance (Nearest)'}
                  >
                    <Navigation size={12} />
                    <span className="text-[11px]">{language === 'he' ? 'מרחק' : language === 'ar' ? 'المسافة' : 'Distance'}</span>
                  </button>
                </div>

                {/* 1 Column (Default) vs 2 Column Toggle */}
                <div className="flex items-center p-0.5 rounded-xl border border-slate-500/20 bg-slate-500/10">
                  <button
                    type="button"
                    onClick={() => setViewMode('1col')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewMode === '1col'
                        ? 'bg-[#005cfa] text-white shadow-xs'
                        : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                    }`}
                    title={language === 'he' ? 'תצוגת עמודה אחת (רשימה מרווחת)' : language === 'ar' ? 'عرض عمود واحد' : '1 Column (Default full width)'}
                  >
                    <LayoutList size={14} />
                    <span className="hidden sm:inline text-[11px]">{language === 'he' ? 'עמודה 1' : language === 'ar' ? 'عمود 1' : '1 Col'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2col')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewMode === '2col'
                        ? 'bg-[#005cfa] text-white shadow-xs'
                        : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white')
                    }`}
                    title={language === 'he' ? 'תצוגת שתי עמודות' : language === 'ar' ? 'عرض عمودين' : '2 Columns (Grid view)'}
                  >
                    <LayoutGrid size={14} />
                    <span className="hidden sm:inline text-[11px]">{language === 'he' ? '2 עמודות' : language === 'ar' ? 'عمودان' : '2 Cols'}</span>
                  </button>
                </div>

                {/* Share Results Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                    isLight 
                      ? 'bg-white hover:bg-slate-100 text-[#0f1811] border-[#d1dbd2]' 
                      : 'bg-[#1a211b] hover:bg-[#252f26] text-white border-[#3d4a3e]/30'
                  }`}
                  title={language === 'he' ? 'שתף תוצאות' : language === 'ar' ? 'مشاركة النتائج' : 'Share Results'}
                >
                  <Share2 size={13} className="text-[#005cfa]" />
                  <span>{language === 'he' ? 'שתף' : language === 'ar' ? 'مشاركة' : 'Share'}</span>
                </button>

                {/* Clear Results Button */}
                <button
                  type="button"
                  onClick={handleClearResults}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                    isLight 
                      ? 'bg-white hover:bg-red-50 text-red-600 border-red-200' 
                      : 'bg-[#1a211b] hover:bg-red-950/40 text-red-400 border-red-900/30'
                  }`}
                  title={language === 'he' ? 'נקה תוצאות' : language === 'ar' ? 'مسح النتائج' : 'Clear Results'}
                >
                  <Trash2 size={13} />
                  <span>{language === 'he' ? 'נקה' : language === 'ar' ? 'مسح' : 'Clear'}</span>
                </button>
              </div>
            </div>

            {/* Results Grid / List */}
            <div className={viewMode === '2col' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'flex flex-col gap-4 w-full'}>
              {sortedResults.map((item, idx) => {
                const mapsUrl = getGoogleMapsUrl(item);
                const searchUrl = getGoogleSearchUrl(item);
                const itemId = `svc-${idx}`;

                return (
                  <div
                    key={`svc-res-${idx}`}
                    onClick={() => handleCardClick(item)}
                    className={`group relative border rounded-2xl p-5 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:border-[#005cfa]/60 flex flex-col justify-between ${isRTL ? 'text-right' : 'text-left'} ${
                      isLight 
                        ? 'bg-white border-[#d1dbd2] hover:bg-[#f8faff]' 
                        : 'bg-[#152016] border-[#2ecc71]/15 hover:bg-[#1a291c]'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Row 1: Title & Rating */}
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-base font-black group-hover:text-[#005cfa] transition-colors leading-snug flex items-center gap-1.5 flex-1 min-w-0 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {item.name || item.title}
                          <ExternalLink size={13} className="opacity-0 group-hover:opacity-100 text-[#005cfa] shrink-0 transition-opacity" />
                        </span>

                        {item.rating && (
                          <div className={`flex flex-col shrink-0 ${isRTL ? 'items-start' : 'items-end'}`}>
                            <span className="bg-[#f1c40f]/15 text-[#d4ac0d] dark:text-[#f1c40f] text-[11px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                              ★ {item.rating}
                            </span>
                            {item.ratingCount ? (
                              <span className={`text-[9px] font-semibold mt-0.5 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                                ({item.ratingCount} {language === 'he' ? 'ביקורות' : language === 'ar' ? 'مراجعة' : 'reviews'})
                              </span>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {/* Row 2: Service type (category) and distance from user tags on same row with 'Add' button aligned to the right side (justify-between) */}
                      <div className="w-full flex items-center justify-between gap-2.5 pt-0.5 flex-wrap">
                        {/* Tags */}
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          {item.category && (
                            <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#005cfa] bg-[#005cfa]/10 px-2.5 py-1 rounded-lg">
                              {item.category}
                            </span>
                          )}
                          {item.distance !== undefined && (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg border ${
                              isLight 
                                ? 'bg-slate-100 border-slate-200 text-slate-700' 
                                : 'bg-slate-800/80 border-slate-700 text-slate-300'
                            }`}>
                              <Navigation size={10} className="text-emerald-500 shrink-0" />
                              <span>{item.distance} {unitLabel}</span>
                            </span>
                          )}
                        </div>

                        {/* 'Add' Button aligned to the right side of the card item */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmAddItem(item);
                          }}
                          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 ${
                            isRTL ? 'mr-auto' : 'ml-auto'
                          } ${
                            isLight
                              ? 'bg-[#129c47] hover:bg-[#0f853c] text-white hover:shadow-md hover:shadow-[#129c47]/20'
                              : 'bg-[#2ece72] hover:bg-[#27b361] text-[#0e1410] hover:shadow-md hover:shadow-[#2ece72]/20'
                          }`}
                          title={language === 'he' ? 'הוסף לספקים ושירותים בהגדרות' : language === 'ar' ? 'إضافة إلى الموردين والخدمات في الإعدادات' : 'Add to Suppliers & Services'}
                        >
                          <Plus size={13} strokeWidth={3} />
                          <span>{language === 'he' ? 'הוסף' : language === 'ar' ? 'إضافة' : 'Add'}</span>
                        </button>
                      </div>

                      {/* Description */}
                      {item.description && (
                        <p className={`text-xs leading-relaxed line-clamp-2 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {item.description}
                        </p>
                      )}

                      {/* Details Badge Block: Address, Phone, Email */}
                      <div className={`p-3 rounded-xl space-y-2 border text-xs ${
                        isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-[#0f1710] border-slate-800'
                      }`}>
                        {/* Address */}
                        {item.address && (
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2 min-w-0 flex-1">
                              <MapPin size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                              <span className={`text-xs font-medium break-words ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                                {item.address}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => copyToClipboard(item.address!, `${itemId}-addr`, e)}
                              className={`p-1 rounded hover:bg-slate-500/20 text-slate-400 hover:text-slate-200 shrink-0 cursor-pointer transition-colors`}
                              title={language === 'he' ? 'העתק כתובת' : language === 'ar' ? 'نسخ العنوان' : 'Copy address'}
                            >
                              {copiedId === `${itemId}-addr` ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                            </button>
                          </div>
                        )}

                        {/* Phone */}
                        {item.phone && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-500/10">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Phone size={13} className="text-[#005cfa] shrink-0" />
                              <a
                                href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                                onClick={(e) => e.stopPropagation()}
                                dir="ltr"
                                className="text-xs font-bold text-[#005cfa] hover:underline truncate inline-block"
                              >
                                {item.phone}
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => copyToClipboard(item.phone!, `${itemId}-phone`, e)}
                              className={`p-1 rounded hover:bg-slate-500/20 text-slate-400 hover:text-slate-200 shrink-0 cursor-pointer transition-colors`}
                              title={language === 'he' ? 'העתק טלפון' : language === 'ar' ? 'نسخ رقم الهاتف' : 'Copy phone'}
                            >
                              {copiedId === `${itemId}-phone` ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                            </button>
                          </div>
                        )}

                        {/* Email */}
                        {item.email && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-500/10">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Mail size={13} className="text-amber-500 shrink-0" />
                              <a
                                href={`mailto:${item.email}`}
                                onClick={(e) => e.stopPropagation()}
                                dir="ltr"
                                className={`text-xs font-medium hover:underline truncate inline-block ${isLight ? 'text-slate-700' : 'text-slate-300'}`}
                              >
                                {item.email}
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => copyToClipboard(item.email!, `${itemId}-email`, e)}
                              className={`p-1 rounded hover:bg-slate-500/20 text-slate-400 hover:text-slate-200 shrink-0 cursor-pointer transition-colors`}
                              title={language === 'he' ? 'העתק אימייל' : language === 'ar' ? 'نسخ البريد الإلكتروني' : 'Copy email'}
                            >
                              {copiedId === `${itemId}-email` ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Links Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-500/10">
                      <div className="flex items-center gap-2">
                        {/* Google Maps Button */}
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline bg-emerald-500/10 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          <MapPin size={11} />
                          <span>Google Maps</span>
                          <ArrowUpRight size={10} className={isRTL ? 'rotate-[-90deg]' : ''} />
                        </a>

                        {/* Google Search Button */}
                        <a
                          href={searchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#005cfa] hover:underline bg-[#005cfa]/10 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          <Search size={11} />
                          <span>Google Search</span>
                          <ArrowUpRight size={10} className={isRTL ? 'rotate-[-90deg]' : ''} />
                        </a>
                      </div>

                      {/* Official Website if available */}
                      {(item.website || item.url || item.link) && (
                        <a
                          href={item.website || item.url || item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold hover:underline px-2 py-1 ${
                            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <Globe size={11} />
                          <span>{language === 'he' ? 'אתר' : language === 'ar' ? 'الموقع' : 'Website'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Share Modal Dialog */}
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className={`p-6 rounded-3xl max-w-md w-full space-y-5 border shadow-2xl ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/40'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[#005cfa]/10 text-[#005cfa]">
                    <Share2 size={18} />
                  </div>
                  <div>
                    <h4 className={`text-sm font-black uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {language === 'he' ? 'שיתוף תוצאות רדאר' : language === 'ar' ? 'مشاركة نتائج رادار الخدمات' : 'Share Service Radar Results'}
                    </h4>
                    <p className={`text-[11px] ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'}`}>
                      {queryVal} • {locationVal} ({sortedResults.length} {language === 'he' ? 'ספקים' : language === 'ar' ? 'موردين' : 'providers'})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className={`p-1.5 rounded-xl transition-colors ${isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-slate-800 text-slate-400'}`}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Text Preview Box */}
              <div className={`p-3 rounded-2xl border text-xs max-h-48 overflow-y-auto font-mono whitespace-pre-wrap ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-[#0f1710] border-slate-800 text-slate-300'
              }`}>
                {generateShareText()}
              </div>

              {/* Share Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyShareText}
                  className={`py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                    shareCopied
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : (isLight ? 'bg-[#005cfa] text-white border-[#005cfa] hover:bg-[#1a73e8]' : 'bg-[#005cfa] text-white border-[#005cfa] hover:bg-[#1a73e8]')
                  }`}
                >
                  {shareCopied ? (
                    <>
                      <Check size={15} />
                      <span>{language === 'he' ? 'הועתק ללוח!' : language === 'ar' ? 'تم النسخ!' : 'Copied to Clipboard!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      <span>{language === 'he' ? 'העתק ללוח' : language === 'ar' ? 'نسخ الملخص' : 'Copy Summary'}</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(generateShareText())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white transition-all cursor-pointer border border-[#25D366]"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="pt-1">
                <a
                  href={`mailto:?subject=${encodeURIComponent(`Service Radar: ${queryVal} in ${locationVal}`)}&body=${encodeURIComponent(generateShareText())}`}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' : 'bg-[#152016] hover:bg-[#1d2d1e] text-white border-slate-700'
                  }`}
                >
                  <Mail size={14} />
                  <span>{language === 'he' ? 'שלח במייל' : language === 'ar' ? 'إرسال عبر البريد' : 'Send via Email'}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Validation alert modal */}
      {showValidationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className={`p-6 rounded-3xl max-w-sm w-full space-y-4 border shadow-2xl transition-all ${
            isLight 
              ? 'bg-white border-amber-200/90 shadow-2xl' 
              : 'bg-[#1a211b] border-[#3d4a3e]/40 shadow-2xl'
          }`}>
            <div className={`flex items-start gap-3.5 p-4 rounded-2xl border ${
              isLight 
                ? 'bg-amber-50/90 border-amber-200/80' 
                : 'bg-red-500/10 border-red-500/20'
            }`}>
              <div className={`p-2.5 rounded-xl shrink-0 ${
                isLight 
                  ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}>
                <AlertCircle size={22} className="stroke-[2.5]" />
              </div>
              <div className={isRTL ? 'text-right flex-1 min-w-0' : 'text-left flex-1 min-w-0'}>
                <h4 className={`text-sm font-black tracking-tight ${isLight ? 'text-amber-950' : 'text-white'}`}>
                  {language === 'he' ? 'שדות חובה חסרים' : language === 'ar' ? 'حقول مطلوبة مفقودة' : 'Required Fields Missing'}
                </h4>
                <p className={`text-xs mt-1 leading-relaxed font-bold ${isLight ? 'text-amber-900' : 'text-[#a3b3a4]'}`}>
                  {language === 'he' 
                    ? 'נדרשים גם מיקום החיפוש (Geolocation) וגם סוג השירות או הספק.' 
                    : language === 'ar'
                    ? 'كلا حقلي الموقع الجغرافي ونوع الخدمة أو المورد مطلوبان.'
                    : 'Both Search Geolocation and Service or Supplier Type fields are required.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowValidationModal(false)}
              className="w-full bg-[#005cfa] hover:bg-[#1a73e8] text-white py-3 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md shadow-[#005cfa]/20 active:scale-95"
            >
              {language === 'he' ? 'הבנתי' : language === 'ar' ? 'حسناً' : 'Got it'}
            </button>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal: Add Service to Suppliers & Services */}
      {confirmAddItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className={`p-6 rounded-3xl max-w-md w-full space-y-4 border shadow-2xl transition-all ${
            isLight 
              ? 'bg-white border-[#d1dbd2] text-[#0f1811]' 
              : 'bg-[#1a211b] border-[#3d4a3e]/50 text-white'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`p-3 rounded-2xl shrink-0 ${
                isLight ? 'bg-emerald-50 text-[#129c47] border border-emerald-100' : 'bg-[#2ece72]/15 text-[#2ece72]'
              }`}>
                <Briefcase size={26} />
              </div>
              <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                <h4 className={`text-base font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he' ? 'הוספת ספק לשירותים וספקים' : language === 'ar' ? 'إضافة مورد إلى الخدمات والموردين' : 'Add to Suppliers & Services'}
                </h4>
                <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                  {language === 'he'
                    ? `האם ברצונך להוסיף את "${confirmAddItem.name || confirmAddItem.title}" לדף "ספקים ושירותים" תחת הגדרות?`
                    : language === 'ar'
                    ? `هل ترغب في إضافة "${confirmAddItem.name || confirmAddItem.title}" إلى صفحة "الموردين والخدمات" في الإعدادات؟`
                    : `Do you want to add "${confirmAddItem.name || confirmAddItem.title}" to the Suppliers & Services page in Settings?`}
                </p>
              </div>
            </div>

            {/* Preview Box */}
            <div className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#121913] border-slate-800'
            } ${isRTL ? 'text-right' : 'text-left'}`}>
              <div className="flex justify-between items-center text-[11px] font-bold">
                <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                  {language === 'he' ? 'שם ספק / שירות:' : language === 'ar' ? 'اسم المورد / الخدمة:' : 'Provider Name:'}
                </span>
                <span className={`font-black truncate max-w-[60%] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {confirmAddItem.name || confirmAddItem.title}
                </span>
              </div>
              {confirmAddItem.category && (
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                    {language === 'he' ? 'קטגוריה מוצעת:' : language === 'ar' ? 'التصنيف المقترح:' : 'Category:'}
                  </span>
                  <span className="text-[#005cfa] font-black">{confirmAddItem.category}</span>
                </div>
              )}
              {confirmAddItem.phone && (
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                    {language === 'he' ? 'טלפון:' : language === 'ar' ? 'الهاتف:' : 'Phone:'}
                  </span>
                  <span className={isLight ? 'text-slate-800' : 'text-slate-200'}>{confirmAddItem.phone}</span>
                </div>
              )}
              {confirmAddItem.address && (
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                    {language === 'he' ? 'כתובת:' : language === 'ar' ? 'العنوان:' : 'Address:'}
                  </span>
                  <span className={`truncate max-w-[60%] ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{confirmAddItem.address}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmAddItem(null)}
                className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                    : 'bg-[#152016] hover:bg-[#1f2e21] text-slate-300'
                }`}
              >
                {language === 'he' ? 'ביטול' : language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmAddItem;
                  setConfirmAddItem(null);
                  if (target) {
                    if (onAddServiceFromRadar) {
                      onAddServiceFromRadar(target);
                    } else {
                      // Fallback: store in localStorage and navigate if onNavigate available
                      safeLocalStorageSetItem('pg_radar_pending_service', JSON.stringify(target));
                      if (onNavigate) {
                        onClose();
                        onNavigate('suppliers-services', 'push');
                      }
                    }
                  }
                }}
                className={`flex-1 py-3 rounded-xl text-xs font-black transition-all cursor-pointer text-white shadow-md active:scale-95 flex items-center justify-center gap-1.5 ${
                  isLight 
                    ? 'bg-[#129c47] hover:bg-[#0f853c] shadow-[#129c47]/20' 
                    : 'bg-[#2ece72] hover:bg-[#27b361] text-[#0e1410] shadow-[#2ece72]/20 font-black'
                }`}
              >
                <Plus size={14} strokeWidth={3} />
                <span>{language === 'he' ? 'אישור ומעבר' : language === 'ar' ? 'تأكيد ومتابعة' : 'Confirm & Proceed'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Search Limit Reached Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className={`p-6 rounded-3xl max-w-sm w-full space-y-4 border shadow-2xl ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/40'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl shrink-0 ${isPro ? 'bg-[#005cfa]/15 text-[#005cfa]' : 'bg-amber-500/15 text-amber-500'}`}>
                <Radar size={24} />
              </div>
              <div>
                <h4 className={`text-base font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'he' 
                    ? `מכסת חיפושים חודשית (${usageCount}/${limit} לחודש)` 
                    : language === 'ar'
                    ? `الحد الشهري للبحث (${usageCount}/${limit} شهرياً)`
                    : `Monthly Search Limit (${usageCount}/${limit} mo)`}
                </h4>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${isPro ? 'bg-[#005cfa]/15 text-[#005cfa]' : 'bg-amber-500/15 text-amber-500'}`}>
                  {isPro ? (language === 'ar' ? 'باقة PRO (15/شهرياً)' : 'PRO Plan (15/mo)') : (language === 'ar' ? 'الباقة المجانية (3/شهرياً)' : 'FREE Plan (3/mo)')}
                </span>
              </div>
            </div>
            
            <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {isPro
                ? (language === 'he'
                  ? 'הגעת למכסה המרבית של 15 חיפושים בחודש זה עבור רדאר ספקים בחשבון PRO. המכסה תתאפס בתחילת החודש הבא.'
                  : language === 'ar'
                  ? 'لقد وصلت إلى الحد الأقصى البالغ 15 بحثاً هذا الشهر لرادار الخدمات والموردين في باقة PRO. سيتم تجديد رصيدك في بداية الشهر القادم.'
                  : 'You have reached the maximum allowed 15 searches for Service Radar on your PRO plan this month. Your quota will reset next month.')
                : (language === 'he'
                  ? 'משתמשי תוכנית חינמית מוגבלים ל-3 חיפושים בחודש. שדרג ל-PRO כדי להנות מ-15 חיפושים בחודש, דוחות מלאים וללא הגבלות!'
                  : language === 'ar'
                  ? 'يقتصر مستخدمو الباقة المجانية على 3 عمليات بحث شهرياً. قم بالترقية إلى PRO للحصول على 15 بحثاً شهرياً وتقارير غير محدودة!'
                  : 'FREE users are limited to 3 searches per month. Upgrade to PRO to get 15 attempts per month and unlock all premium capabilities!')}
            </p>

            <div className="space-y-2 pt-1">
              {!isPro && (
                <button
                  type="button"
                  onClick={() => {
                    setShowLimitModal(false);
                    if (onShowUpgrade) {
                      onShowUpgrade(
                        language === 'he' ? 'שדרוג ל-PRO' : language === 'ar' ? 'الترقية إلى PRO' : 'Upgrade to PRO',
                        language === 'he' 
                          ? 'שדרג ל-PRO לקבלת 15 חיפושים לחודש עבור Service Radar!' 
                          : language === 'ar'
                          ? 'قم بالترقية إلى PRO للحصول على 15 بحثاً شهرياً لرادار الخدمات!'
                          : 'Upgrade to PRO to get 15 searches per month for Service Radar!'
                      );
                    }
                  }}
                  className="w-full bg-[#005cfa] hover:bg-[#1a73e8] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-[#005cfa]/20"
                >
                  <Sparkles size={14} />
                  <span>{language === 'he' ? 'שדרג ל-PRO (15/חודש)' : language === 'ar' ? 'الترقية إلى PRO (15/شهرياً)' : 'Upgrade to PRO (15/mo)'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowLimitModal(false)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-[#141d16] hover:bg-[#1f2c21] text-slate-300'
                }`}
              >
                {language === 'he' ? 'סגור' : language === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </GenericDrawer>
  );
}
