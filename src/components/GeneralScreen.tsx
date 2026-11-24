import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Globe, Moon, Sun, DollarSign, Check, ChevronDown, 
  Sparkles, Sliders, Smartphone, Laptop, Layout, Bell, Shield,
  ChevronRight, CircleDollarSign, PencilRuler, VolumeX, Volume2,
  FileText, ShieldCheck, X, Search, Mic, MicOff
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';
import { isReminderVoiceEnabled, setReminderVoiceEnabled, playReminderVoice } from '../lib/reminderVoiceService';
import { Screen, TransitionDirection } from '../types';
import { Navigation, CurrencyFlag } from './LegacyHelpers';
import { FCMSettingsPanel } from './FCMSettingsPanel';

const GENERAL_TRANSLATIONS: Record<string, Record<string, string>> = {
  general: { en: 'General', he: 'כללי', ru: 'Общие', fr: 'Général', zh: '常规', ar: 'عام' },
  generalDesc: { en: 'Define your personal preferred settings', he: 'הגדרות אישיות', ru: 'Определите ваши личные предпочтения', fr: 'Définissez vos préférences personnelles', zh: '定义您的个人首选设置', ar: 'تحديد التفضيلات والإعدادات الشخصية' },
  appearance: { en: 'Appearance', he: 'מראה (בהיר/כהה)', ru: 'Оформление', fr: 'Apparence', zh: '外观', ar: 'المظهر (فاتح / داكن)' },
  appearanceDesc: { en: 'Switch between Dark and Light mode themes', he: 'החלף בין עיצוב כהה לעיצוב בהיר', ru: 'Переключение темного и светлого режима', fr: 'Basculer entre les thèmes clair et sombre', zh: '切换深浅主题', ar: 'التبديل بين الوضع الداكن والوضع الفاتح' },
  darkMode: { en: 'Dark Mode', he: 'מצב כהה', ru: 'Темная тема', fr: 'Mode sombre', zh: '深色模式', ar: 'الوضع الداكن' },
  lightMode: { en: 'Light Mode', he: 'מצב בהיר', ru: 'Светлая тема', fr: 'Mode clair', zh: '浅色模式', ar: 'الوضع الفاتح' },
  notificationSound: { en: 'Notification Sound', he: 'צליל התראות', ru: 'Звук уведомлений', fr: 'Son de notification', zh: '通知声音', ar: 'صوت الإشعارات' },
  notificationSoundOn: { en: 'Delightful bip audio sound enabled', he: 'צליל התראה מופעל', ru: 'Звук уведомлений включен', fr: 'Son de notification activé', zh: '已启用提示音', ar: 'صوت التنبيه مفعل' },
  notificationSoundOff: { en: 'Muted', he: 'מושתק', ru: 'Без звука', fr: 'Muet', zh: '静音', ar: 'كتم الصوت' },
  notificationVoice: { en: 'Notification Voice', he: 'קול התראות', ru: 'Голосовые напоминания', fr: 'Voix de notification', zh: '通知语音', ar: 'صوت التذكير' },
  notificationVoiceDesc: { en: 'Add a voice to your reminders', he: 'הוסף קול לתזכורות שלך', ru: 'Добавить голос к напоминаниям', fr: 'Ajouter une voix à vos rappels', zh: '为您的提醒添加语音', ar: 'إضافة صوت إلى تذكيراتك' },
  personalization: { en: 'Personalization', he: 'התאמה אישית', ru: 'Персонализация', fr: 'Personnalisation', zh: '个性化', ar: 'التخصيص' },
  personalizationDesc: { en: 'Select your personal preferences', he: 'בחר את ההעדפות האישיות שלך', ru: 'Выберите ваши личные предпочтения', fr: 'Sélectionnez vos préférences', zh: '选择您的个人偏好', ar: 'حدد تفضيلاتك الشخصية' },
  language: { en: 'Language', he: 'שפה', ru: 'Язык', fr: 'Langue', zh: '语言', ar: 'اللغة' },
  currency: { en: 'Currency', he: 'מטבע', ru: 'Валюта', fr: 'Devise', zh: '货币', ar: 'العملة' },
  units: { en: 'Units', he: 'יחידות מידה', ru: 'Единицы измерения', fr: 'Unités', zh: '单位', ar: 'وحدات القياس' },
  legalPrivacy: { en: 'Legal & Privacy', he: 'משפטי ופרטיות', ru: 'Юридическая информация', fr: 'Légal & Confidentialité', zh: '法律和隐私', ar: 'الشروط القانونية والخصوصية' },
  legalPrivacyDesc: { en: 'Information about our legal and privacy terms', he: 'מידע על התנאים המשפטיים ומדיניות הפרטיות שלנו', ru: 'Информация о наших юридических условиях и конфиденциальности', fr: 'Informations sur nos conditions juridiques et de confidentialité', zh: '关于我们法律和隐私条款的信息', ar: 'معلومات حول الشروط القانونية وسياسة الخصوصية' },
  terms: { en: 'Terms of Service', he: 'תנאי שימוש', ru: 'Условия использования', fr: "Conditions d'utilisation", zh: '服务条款', ar: 'شروط الاستخدام' },
  termsDesc: { en: 'User agreement and rules', he: 'הסכם משתמש וכללי שימוש', ru: 'Пользовательское соглашение и правила', fr: "Contrat d'utilisation et règles", zh: '用户协议和规则', ar: 'اتفاقية المستخدم وقواعد الخدمة' },
  privacy: { en: 'Privacy Policy', he: 'מדיניות פרטיות', ru: 'Политика конфиденциальности', fr: 'Politique de confidentialité', zh: '隐私政策', ar: 'سياسة الخصوصية' },
  privacyDesc: { en: 'Protection of your personal info', he: 'שמירה על המידע האישי שלך', ru: 'Защита вашей личной информации', fr: 'Protection de vos données personnelles', zh: '保护您的个人信息', ar: 'حماية بياناتك ومعلوماتك الشخصية' },
  selectCurrency: { en: 'Select Currency', he: 'בחר מטבע מועדף', ru: 'Выберите валюту', fr: 'Sélectionner la devise', zh: '选择货币', ar: 'اختر العملة المفضلة' },
  selectCurrencyDesc: { en: 'Configure the currency for monetary parameters', he: 'הגדר את המטבע עבור דוחות כספיים', ru: 'Настройте валюту для денежных параметров', fr: 'Configurez la devise pour les paramètres monétaires', zh: '配置金融指标的货币', ar: 'تحديد العملة الافتراضية للتقارير والمعاملات المالية' },
  selectUnits: { en: 'Select Units', he: 'בחר יחידות מידה', ru: 'Выберите единицы', fr: 'Sélectionner les unités', zh: '选择单位', ar: 'اختر وحدات القياس' },
  selectUnitsDesc: { en: 'Configure units for areas and temperatures', he: 'הגדר את יחידות המדידה עבור נכסים', ru: 'Настройте единицы для площади и температуры', fr: 'Configurez les unités de surface et température', zh: '配置面积和温度的单位', ar: 'تحديد وحدات القياس للمساحة والحرارة' },
  searchCurrency: { en: 'Search for a specific currency...', he: 'חפש מטבע...', ru: 'Поиск валюты...', fr: 'Rechercher une devise...', zh: '搜索货币...', ar: 'ابحث عن عملة محددة...' },
  noMatchingCurrencies: { en: 'No matching currencies found', he: 'לא נמצאו מטבעות תואמים', ru: 'Валюта не найдена', fr: 'Aucune devise correspondante trouvée', zh: '未找到匹配的货币', ar: 'لم يتم العثور على عملات مطابقة' },
  close: { en: 'Close Details', he: 'סגור', ru: 'Закрыть', fr: 'Fermer', zh: '关闭', ar: 'إغلاق التفاصيل' }
};

export function GeneralScreen({ 
  onNavigate,
  userProfile,
  setActiveGlobalAlert,
  playBipSound
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  userProfile?: any;
  setActiveGlobalAlert?: (alert: any) => void;
  playBipSound?: () => void;
}) {
  const { language, currency, setCurrency, units, setUnits, theme, setTheme } = useLanguage();
  const isLight = theme === 'light';
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const userEmail = ((auth.currentUser?.email) || userProfile?.email || '').toLowerCase();
  const isYuvzohar = userEmail === 'yuvzohar@gmail.com';

  const [activeModal, setActiveModal] = useState<'currency' | 'units' | 'terms' | 'privacy' | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');
  const [muteNotificationSound, setMuteNotificationSound] = useState(() => safeLocalStorageGetItem('muteNotificationSound') === 'true');
  const [notificationVoiceEnabled, setNotificationVoiceEnabledState] = useState(() => isReminderVoiceEnabled());

  const toggleMuteNotificationSound = () => {
    const newVal = !muteNotificationSound;
    setMuteNotificationSound(newVal);
    safeLocalStorageSetItem('muteNotificationSound', String(newVal));
  };

  const toggleNotificationVoice = () => {
    const newVal = !notificationVoiceEnabled;
    setNotificationVoiceEnabledState(newVal);
    setReminderVoiceEnabled(newVal);
    if (newVal) {
      playReminderVoice('default', { force: true });
    }
  };

  const tLocal = (key: string): string => {
    const lang = (language === 'he' || language === 'en' || language === 'ru' || language === 'fr' || language === 'zh' || language === 'ar') ? language : 'en';
    return GENERAL_TRANSLATIONS[key]?.[lang] || GENERAL_TRANSLATIONS[key]?.['en'] || key;
  };

  const isRTL = language === 'he' || language === 'ar';

  const selectCurrency = (curr: string) => {
    setCurrency(curr);
    setActiveModal(null);
    setCurrencySearch('');
  };

  const selectUnits = (u: string) => {
    setUnits(u);
    setActiveModal(null);
  };

  const baseCurrencyOptions = [
    { label: 'USD ($)', value: 'USD ($)', description: 'United States Dollar', flag: '🇺🇸' },
    { label: 'EUR (€)', value: 'EUR (€)', description: 'Euro', flag: '🇪🇺' },
    { label: 'GBP (£)', value: 'GBP (£)', description: 'British Pound Sterling', flag: '🇬🇧' },
    { label: 'CAD (C$)', value: 'CAD (C$)', description: 'Canadian Dollar', flag: '🇨🇦' },
    { label: 'AUD (A$)', value: 'AUD (A$)', description: 'Australian Dollar', flag: '🇦🇺' },
    { label: 'JPY (¥)', value: 'JPY (¥)', description: 'Japanese Yen', flag: '🇯🇵' },
    { label: 'GEL (₾)', value: 'GEL (₾)', description: 'Georgian Lari', flag: '🇬🇪' },
    { label: 'CHF (CHF)', value: 'CHF (CHF)', description: 'Swiss Franc', flag: '🇨🇭' },
    { label: 'CNY (¥)', value: 'CNY (¥)', description: 'Chinese Yuan', flag: '🇨🇳' },
    { label: 'ILS (₪)', value: 'ILS (₪)', description: 'Israeli New Shekel', flag: '🇮🇱' },
    { label: 'INR (₹)', value: 'INR (₹)', description: 'Indian Rupee', flag: '🇮🇳' },
    { label: 'BRL (R$)', value: 'BRL (R$)', description: 'Brazilian Real', flag: '🇧🇷' },
    { label: 'MXN ($)', value: 'MXN ($)', description: 'Mexican Peso', flag: '🇲🇽' },
    { label: 'ZAR (R)', value: 'ZAR (R)', description: 'South African Rand', flag: '🇿🇦' },
    { label: 'AED (د.إ)', value: 'AED (د.إ)', description: 'UAE Dirham', flag: '🇦🇪' },
    { label: 'SGD (S$)', value: 'SGD (S$)', description: 'Singapore Dollar', flag: '🇸🇬' },
  ];

  const currencyOptions = useMemo(() => {
    if (language === 'he') {
      const ils = baseCurrencyOptions.find(opt => opt.value === 'ILS (₪)');
      const rest = baseCurrencyOptions.filter(opt => opt.value !== 'ILS (₪)');
      return ils ? [ils, ...rest] : baseCurrencyOptions;
    }
    return baseCurrencyOptions;
  }, [language]);

  const filteredCurrencyOptions = currencyOptions.filter(opt =>
    opt.label.toLowerCase().includes(currencySearch.toLowerCase()) ||
    opt.description.toLowerCase().includes(currencySearch.toLowerCase())
  );

  const unitsOptions = [
    { label: 'Metric (sqm, °C)', value: 'Metric (sqm, °C)', description: 'Square Meters and Celsius' },
    { label: 'Imperial (sqft, °F)', value: 'Imperial (sqft, °F)', description: 'Square Feet and Fahrenheit' },
  ];

  if (isDesktopScreen) {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`}>
        {/* Custom Header Bar */}
        <header className={`fixed top-0 left-0 lg:left-80 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-8 z-50`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#869486] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center`}
              title="Back to Settings"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex flex-col items-start">
              <h1 className="text-xl font-bold text-[#2ece72] tracking-tight">{tLocal('general')}</h1>
              <span className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-[10px] font-semibold uppercase tracking-widest`}>{tLocal('generalDesc')}</span>
            </div>
          </div>
        </header>

        <main className="mt-28 px-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Personalization Column */}
            <section className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#121a14] border-[#2ece72]/30 shadow-2xl text-white'} rounded-[2rem] p-8 space-y-6 border`}>
              <div>
                <h2 className={`text-xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>{tLocal('personalization')}</h2>
                <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} font-semibold uppercase tracking-widest mt-1`}>
                  {tLocal('personalizationDesc')}
                </p>
              </div>

              <div className="space-y-4">
                {/* Language Row */}
                <button 
                  onClick={() => onNavigate('language-settings', 'push')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                    isLight 
                      ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 shadow-xs text-[#0f1811]' 
                      : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      <Globe size={20} />
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('language')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {language === 'en' ? 'English' : language === 'he' ? 'עברית' : language === 'ar' ? 'العربية' : language === 'ru' ? 'Русский' : language === 'fr' ? 'Français' : language === 'zh' ? '中文' : language}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={18} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                </button>

                {/* Currency Row */}
                <button 
                  onClick={() => setActiveModal('currency')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                    isLight 
                      ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 shadow-xs text-[#0f1811]' 
                      : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      <CircleDollarSign size={20} />
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('currency')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{currency}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                </button>

                {/* Units Row */}
                <button 
                  onClick={() => setActiveModal('units')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                    isLight 
                      ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 shadow-xs text-[#0f1811]' 
                      : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      <PencilRuler size={20} />
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('units')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{units}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                </button>

                {/* Sound Row */}
                <div className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none ${
                  isLight 
                    ? 'bg-[#f4f7f4] border-[#d1dbd2] shadow-xs text-[#0f1811]' 
                    : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                }`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      {muteNotificationSound ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('notificationSound')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {muteNotificationSound ? tLocal('notificationSoundOff') : tLocal('notificationSoundOn')}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={toggleMuteNotificationSound}
                    type="button"
                    className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${
                      !muteNotificationSound ? 'bg-[#2ece72]' : (isLight ? 'bg-[#d1dbd2]' : 'bg-[#212722]')
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${!muteNotificationSound ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Notification Voice Row */}
                <div className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none ${
                  isLight 
                    ? 'bg-[#f4f7f4] border-[#d1dbd2] shadow-xs text-[#0f1811]' 
                    : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                }`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      {notificationVoiceEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('notificationVoice')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {tLocal('notificationVoiceDesc')}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={toggleNotificationVoice}
                    type="button"
                    className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${
                      notificationVoiceEnabled ? 'bg-[#2ece72]' : (isLight ? 'bg-[#d1dbd2]' : 'bg-[#212722]')
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${notificationVoiceEnabled ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Firebase Cloud Messaging & Web Push Settings Card */}
                {isYuvzohar && (
                  <FCMSettingsPanel 
                    userId={auth.currentUser?.uid || "guest"}
                    setActiveGlobalAlert={setActiveGlobalAlert || (() => {})}
                    playBipSound={playBipSound || (() => {})}
                  />
                )}

                {/* Theme Row */}
                <div className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none ${
                  isLight 
                    ? 'bg-[#f4f7f4] border-[#d1dbd2] shadow-xs text-[#0f1811]' 
                    : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                }`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                      {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
                    </div>
                    <div className="min-w-0 flex-1 text-left rtl:text-right">
                      <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('appearance')}</span>
                      <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {theme === 'light' ? tLocal('lightMode') : tLocal('darkMode')}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    type="button"
                    className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${theme === 'dark' ? 'bg-[#212722] border border-[#3d4a3e]/40' : 'bg-[#2ece72]'}`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full transition-transform duration-200 shadow-md ${theme === 'dark' ? 'bg-white translate-x-0' : (isRTL ? 'bg-white -translate-x-[21px]' : 'bg-white translate-x-[21px]')}`} />
                  </button>
                </div>
              </div>
            </section>

            {/* Legal / Privacy Column */}
            <section className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#121a14] border-[#2ece72]/30 shadow-2xl text-white'} rounded-[2rem] p-8 space-y-6 flex flex-col justify-between border`}>
              <div className="space-y-6">
                <div>
                  <h2 className={`text-xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>{tLocal('legalPrivacy')}</h2>
                  <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} font-semibold uppercase tracking-widest mt-1`}>
                    {tLocal('legalPrivacyDesc')}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Terms Row */}
                  <button 
                    onClick={() => setActiveModal('terms')}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                      isLight 
                        ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 shadow-xs text-[#0f1811]' 
                        : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                        <FileText size={20} />
                      </div>
                      <div className="min-w-0 flex-1 text-left rtl:text-right">
                        <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('terms')}</span>
                        <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tLocal('termsDesc')}</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Privacy Row */}
                  <button 
                    onClick={() => setActiveModal('privacy')}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                      isLight 
                        ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 shadow-xs text-[#0f1811]' 
                        : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
                        <ShieldCheck size={20} />
                      </div>
                      <div className="min-w-0 flex-1 text-left rtl:text-right">
                        <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('privacy')}</span>
                        <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tLocal('privacyDesc')}</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Little Footer */}
              <div className="text-center pt-8 border-t border-[#3d4a3e]/10">
                <span className={`text-[10px] font-black ${isLight ? 'text-[#829283]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>PROPERTY GENIUS © 2026</span>
              </div>
            </section>
          </div>
        </main>

        {/* Render modal contents on desktop too! */}
        <AnimatePresence>
          {activeModal && (
            <div key="general-desktop-modal-backdrop" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
              <motion.div 
                key={`general-desktop-modal-${activeModal}`}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className={`w-full max-w-lg ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#121a14] border-[#2ece72]/30 text-white'} border p-8 rounded-[2rem] shadow-2xl flex flex-col relative max-h-[85vh]`}
              >
                {/* Modal close header */}
                <div className={`flex items-center justify-between pb-4 border-b ${isLight ? 'border-[#d1dbd2]' : 'border-[#3d4a3e]/10'} mb-6`}>
                  <h3 className={`text-lg font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} tracking-tight`}>
                    {activeModal === 'currency' ? tLocal('selectCurrency') : activeModal === 'units' ? tLocal('selectUnits') : activeModal === 'terms' ? tLocal('terms') : tLocal('privacy')}
                  </h3>
                  <button 
                    onClick={() => { setActiveModal(null); setCurrencySearch(''); }}
                    className={`${isLight ? 'text-[#829283] hover:text-[#ba1a1a] hover:bg-[#edf2ee]' : 'text-[#869486] hover:text-[#ba1a1a] hover:bg-[#1a211b]'} p-1.5 rounded-lg transition-colors cursor-pointer`}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Modal Content container */}
                <div className="flex-1 overflow-y-auto no-scrollbar">
                  {activeModal === 'currency' && (
                    <div className="space-y-4">
                      <input 
                        type="text"
                        placeholder="Search currency..."
                        value={currencySearch}
                        onChange={(e) => setCurrencySearch(e.target.value)}
                        className={`w-full ${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#0f1811] placeholder:text-[#829283] focus:border-[#129c47]' : 'bg-[#111812] border-[#2ece72]/30 text-white placeholder:text-[#5c6e5d] focus:border-[#2ece72]'} border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors`}
                      />
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {filteredCurrencyOptions.map((opt, optIdx) => (
                          <button
                            key={`gen-curr-${opt.value}-${optIdx}`}
                            onClick={() => selectCurrency(opt.value)}
                            className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                              currency === opt.value 
                                ? (isLight ? 'bg-[#129c47]/15 border-[#129c47] text-[#129c47]' : 'bg-[#2ece72]/10 border-[#2ece72] text-white')
                                : (isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/30 text-[#4a5a4c] hover:text-[#0f1811]' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-[#869486] hover:text-white')
                            }`}
                          >
                            <CurrencyFlag code={opt.value} />
                            <div>
                              <span className="block text-xs font-bold">{opt.label}</span>
                              <span className="block text-[9px] truncate max-w-[120px]">{opt.description}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeModal === 'units' && (
                    <div className="space-y-3">
                      {unitsOptions.map((opt, optIdx) => (
                        <button
                          key={`gen-unit-${opt.value}-${optIdx}`}
                          onClick={() => selectUnits(opt.value)}
                          className={`w-full flex items-center justify-between p-4 rounded-xl border text-left cursor-pointer transition-all ${
                            units === opt.value 
                              ? (isLight ? 'bg-[#129c47]/15 border-[#129c47] text-[#129c47]' : 'bg-[#2ece72]/10 border-[#2ece72] text-white')
                              : (isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/30 text-[#4a5a4c] hover:text-[#0f1811]' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-[#869486] hover:text-white')
                          }`}
                        >
                          <div>
                            <span className="block text-sm font-bold">{opt.label}</span>
                            <span className="block text-xs mt-0.5">{opt.description}</span>
                          </div>
                          {units === opt.value && <div className={`w-2.5 h-2.5 rounded-full ${isLight ? 'bg-[#129c47]' : 'bg-[#2ece72]'}`} />}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeModal === 'terms' && (
                    <div className={`${isLight ? 'text-[#2d3a2e]' : 'text-[#869486]'} text-xs leading-relaxed space-y-4 font-mono pr-2`}>
                      <p className={`font-sans font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} text-sm mb-2`}>Terms and Conditions of Service</p>
                      <p>Welcome to Property Genius. By utilizing our Suite, you consent to these terms.</p>
                      <p>1. Usage boundaries: You may not reverse engineer, distribute, or operate this Management software for malicious or fraudulent acts.</p>
                      <p>2. Data: You retain ultimate ownership of your listings data but grant Property Genius permissions to cache and sync.</p>
                      <p>3. Service uptime: We offer the suite as-is with no guarantees of server availability or zero sync latency.</p>
                    </div>
                  )}

                  {activeModal === 'privacy' && (
                    <div className={`${isLight ? 'text-[#2d3a2e]' : 'text-[#869486]'} text-xs leading-relaxed space-y-4 font-mono pr-2`}>
                      <p className={`font-sans font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} text-sm mb-2`}>Privacy and Tracking Policy</p>
                      <p>Your privacy is paramount. We handle records with secure standard encryption keys.</p>
                      <p>1. Data collection: We store tenant profiles, transaction ledgers, and property listing attributes locally.</p>
                      <p>2. Integrations: Airbnb, Booking, and Agoda sync data are processed strictly through browser memory and local storage buffers.</p>
                      <p>3. Transparency: We never distribute or sell personal contact catalogs to third-party brokers.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
      <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-center px-6 z-50`}>
        <button 
          onClick={() => onNavigate('settings', 'push_back')}
          className={`absolute left-6 p-2 ${isLight ? 'text-[#129c47] hover:bg-[#edf2ee]' : 'text-[#2ECC71] hover:bg-[#1a211b]'} rounded-full transition-colors active:scale-95`}
        >
          <ArrowLeft size={28} />
        </button>
        <div className="flex flex-col items-center">
          <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
            {tLocal('general')}
          </h1>
          <span className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-[10px] font-semibold uppercase tracking-widest text-center`}>
            {tLocal('generalDesc')}
          </span>
        </div>
      </header>

      <main className="mt-24 px-5 max-w-lg mx-auto space-y-8">
        {/* Personalization Section (No external border on mobile/tablet) */}
        <section className="space-y-4">
          <div className="px-1">
            <h2 className={`text-lg font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {tLocal('personalization')}
            </h2>
            <p className={`text-xs font-semibold uppercase tracking-widest mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {tLocal('personalizationDesc')}
            </p>
          </div>

          <div className="space-y-4">
            {/* Language Selection Row */}
            <button 
              onClick={() => onNavigate('language-settings', 'push')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm text-[#0f1811]' 
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  <Globe size={20} />
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('language')}</span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {language === 'en' ? 'English' : language === 'he' ? 'עברית' : language === 'ar' ? 'العربية' : language === 'ru' ? 'Русский' : language === 'fr' ? 'Français' : language === 'zh' ? '中文' : language}
                  </span>
                </div>
              </div>
              <ChevronRight size={20} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </button>

            {/* Currency Row */}
            <button 
              onClick={() => setActiveModal('currency')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm text-[#0f1811]' 
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  <CircleDollarSign size={20} />
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('currency')}</span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{currency}</span>
                </div>
              </div>
              <ChevronRight size={20} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </button>

            {/* Units Row */}
            <button 
              onClick={() => setActiveModal('units')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm text-[#0f1811]' 
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  <PencilRuler size={20} />
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('units')}</span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{units}</span>
                </div>
              </div>
              <ChevronRight size={20} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </button>

            {/* Notification Sound Toggle Row */}
            <div 
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none ${
                isLight
                  ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]'
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  {muteNotificationSound ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {tLocal('notificationSound')}
                  </span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {muteNotificationSound ? tLocal('notificationSoundOff') : tLocal('notificationSoundOn')}
                  </span>
                </div>
              </div>
              
              {/* iOS-styled Toggle Switch */}
              <button
                onClick={toggleMuteNotificationSound}
                type="button"
                className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${
                  !muteNotificationSound ? 'bg-[#2ece72]' : (isLight ? 'bg-[#d1dbd2]' : 'bg-[#212722]')
                }`}
              >
                <div 
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                    !muteNotificationSound 
                      ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') 
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Notification Voice Row */}
            <div 
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none ${
                isLight
                  ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]'
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  {notificationVoiceEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {tLocal('notificationVoice')}
                  </span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {tLocal('notificationVoiceDesc')}
                  </span>
                </div>
              </div>
              
              {/* iOS-styled Toggle Switch */}
              <button
                onClick={toggleNotificationVoice}
                type="button"
                className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${
                  notificationVoiceEnabled ? 'bg-[#2ece72]' : (isLight ? 'bg-[#d1dbd2]' : 'bg-[#212722]')
                }`}
              >
                <div 
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                    notificationVoiceEnabled 
                      ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') 
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Firebase Cloud Messaging & Web Push Settings Card */}
            {isYuvzohar && (
              <FCMSettingsPanel 
                userId={auth.currentUser?.uid || "guest"}
                setActiveGlobalAlert={setActiveGlobalAlert || (() => {})}
                playBipSound={playBipSound || (() => {})}
              />
            )}

            {/* Appearance (Light / Dark Theme) Option */}
            <div 
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all select-none animate-fade-in ${
                isLight
                  ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]'
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {tLocal('appearance')}
                  </span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {theme === 'light' ? tLocal('lightMode') : tLocal('darkMode')}
                  </span>
                </div>
              </div>
              
              {/* iOS-styled Switch for Light/Dark mode */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                type="button"
                className={`shrink-0 w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center relative ${
                  theme === 'dark' 
                    ? 'bg-[#212722] border border-[#3d4a3e]/40' 
                    : 'bg-[#2ece72]'
                }`}
              >
                <div 
                  className={`w-4.5 h-4.5 rounded-full transition-transform duration-200 shadow-md ${
                    theme === 'dark' 
                      ? 'bg-white translate-x-0' 
                      : (isRTL ? 'bg-white -translate-x-[21px]' : 'bg-white translate-x-[21px]')
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Legal & Privacy Section (No external border on mobile/tablet) */}
        <section className="space-y-4">
          <div className="px-1">
            <h2 className={`text-lg font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {tLocal('legalPrivacy')}
            </h2>
            <p className={`text-xs font-semibold uppercase tracking-widest mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {tLocal('legalPrivacyDesc')}
            </p>
          </div>

          <div className="space-y-4">
            {/* Terms of Service Row */}
            <button 
              onClick={() => setActiveModal('terms')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm text-[#0f1811]' 
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  <FileText size={20} />
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('terms')}</span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tLocal('termsDesc')}</span>
                </div>
              </div>
              <ChevronRight size={20} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </button>

            {/* Privacy Policy Row */}
            <button 
              onClick={() => setActiveModal('privacy')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all group text-left cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm text-[#0f1811]' 
                  : 'bg-[#111812] hover:bg-[#152317] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
                }`}>
                  <ShieldCheck size={20} />
                </div>
                <div className="text-left rtl:text-right min-w-0 flex-1">
                  <span className={`block text-sm font-semibold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tLocal('privacy')}</span>
                  <span className={`block text-xs truncate ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tLocal('privacyDesc')}</span>
                </div>
              </div>
              <ChevronRight size={20} className={`${isLight ? 'text-[#829283] group-hover:text-[#129c47]' : 'text-[#869486] group-hover:text-[#2ecc71]'} transition-colors shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </section>
      </main>

      {/* MODALS */}
      <AnimatePresence>
        {activeModal && (
          <div key="general-mobile-modal-wrapper" className="fixed inset-0 z-[100] flex items-end justify-center">
            {/* Backdrop */}
            <motion.div 
              key="general-mobile-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            {/* Drawer Content */}
            <motion.div 
              key={`general-mobile-modal-${activeModal}`}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={`relative w-full max-w-lg ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#0e150f] border-[#2ecc71]/30 text-white'} border-t rounded-t-[32px] p-6 pb-12 z-10 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl`}
            >
              {/* Top Handle bar */}
              <div className={`w-12 h-1.5 ${isLight ? 'bg-[#d1dbd2]' : 'bg-[#3d4a3e]/30'} rounded-full mx-auto mb-6`} />

              {/* Header inside Modal */}
              <div className="flex items-center justify-between mb-6">
                <div className="text-left">
                  <h3 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} capitalize`}>
                    {activeModal === 'currency' && tLocal('selectCurrency')}
                    {activeModal === 'units' && tLocal('selectUnits')}
                    {activeModal === 'terms' && tLocal('terms')}
                    {activeModal === 'privacy' && tLocal('privacy')}
                  </h3>
                  <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} mt-1`}>
                    {activeModal === 'currency' && tLocal('selectCurrencyDesc')}
                    {activeModal === 'units' && tLocal('selectUnitsDesc')}
                    {activeModal === 'terms' && tLocal('termsDesc')}
                    {activeModal === 'privacy' && tLocal('privacyDesc')}
                  </p>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className={`p-2 rounded-full transition-all active:scale-95 ${isLight ? 'bg-[#edf2ee] text-[#4a5a4c] hover:bg-[#d8e2d9]' : 'bg-[#1a211b] text-[#869486] hover:text-white hover:bg-[#3d4a3e]/20'}`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* CURRENCY OPTION ITEMS */}
              {activeModal === 'currency' && (
                <div className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className={`absolute left-3 top-3.5 ${isLight ? 'text-[#829283]' : 'text-[#5c6e5d]'}`} size={16} />
                    <input 
                      type="text"
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                      placeholder={tLocal('searchCurrency')}
                      className={`w-full ${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#0f1811] placeholder:text-[#829283] focus:border-[#129c47]' : 'bg-[#111812] border-[#2ece72]/30 text-white placeholder:text-[#5c6e5d] focus:border-[#2ece72]'} border rounded-xl py-3 pl-10 pr-4 text-xs transition-all font-medium`}
                    />
                  </div>

                  <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1 no-scrollbar">
                    {filteredCurrencyOptions.length > 0 ? (
                      filteredCurrencyOptions.map((opt, optIdx) => (
                        <button
                          key={`dt-curr-${opt.value}-${optIdx}`}
                          onClick={() => selectCurrency(opt.value)}
                          className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                            currency === opt.value
                              ? (isLight ? 'bg-[#129c47]/15 border-[#129c47] text-[#129c47]' : 'bg-[#2ece72]/10 border-[#2ece72] text-[#2ece72]')
                              : (isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#4a5a4c] hover:border-[#129c47]/40 hover:text-[#0f1811]' : 'bg-[#111812] border-[#2ece72]/30 text-[#869486] hover:border-[#2ece72]/60 hover:text-white')
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <CurrencyFlag code={opt.value} />
                            <div className="text-left">
                              <span className={`block font-bold text-sm ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{opt.label}</span>
                              <span className={`block text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{opt.description}</span>
                            </div>
                          </div>
                          {currency === opt.value && <Check size={20} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />}
                        </button>
                      ))
                    ) : (
                      <div className={`py-8 text-center text-sm ${isLight ? 'text-[#4a5a4c] bg-[#f4f7f4] border-[#d1dbd2]' : 'text-[#869486] bg-[#1a211b]/30 border-[#2ece72]/30'} rounded-xl border border-dashed`}>
                        {tLocal('noMatchingCurrencies')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* UNITS OPTION ITEMS */}
              {activeModal === 'units' && (
                <div className="space-y-3">
                  {unitsOptions.map((opt, optIdx) => (
                    <button
                      key={`dt-unit-${opt.value}-${optIdx}`}
                      onClick={() => selectUnits(opt.value)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                        units === opt.value
                          ? (isLight ? 'bg-[#129c47]/15 border-[#129c47] text-[#129c47]' : 'bg-[#2ece72]/10 border-[#2ece72] text-[#2ece72]')
                          : (isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#4a5a4c] hover:border-[#129c47]/40 hover:text-[#0f1811]' : 'bg-[#111812] border-[#2ece72]/30 text-[#869486] hover:border-[#2ece72]/60 hover:text-white')
                      }`}
                    >
                      <div className="text-left">
                        <span className={`block font-bold text-sm ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{opt.label}</span>
                        <span className={`block text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{opt.description}</span>
                      </div>
                      {units === opt.value && <Check size={20} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />}
                    </button>
                  ))}
                </div>
              )}

              {/* TERMS OF SERVICE CONTENT */}
              {activeModal === 'terms' && (
                <div className={`${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#2d3a2e]' : 'bg-[#111812] border-[#2ece72]/30 text-[#dce5da]'} rounded-xl p-5 border text-sm leading-relaxed space-y-4 max-h-[50vh] overflow-y-auto no-scrollbar font-sans text-left`}>
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pb-2`}>1. Acceptance of Terms</p>
                  <p>Welcome to Property Genius, your personal property and tasks manager. By accessing our interface and storing real-estate properties, milestones, tenants, expenses, and reminders, you are agreeing to these high-fidelity Terms of Service and legal certifications.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>2. Description of Applet Service</p>
                  <p>Property Genius is a digital sandboxed container application facilitating private asset analysis, milestone configurations, and scheduling notices. All user data, including property details, cash flow sheets, and contact properties, is saved strictly locally and synchronized inside a Firebase encrypted database where applicable.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>3. User Commitments and Data Rules</p>
                  <p>Guests and property managers are authorized to introduce custom real-life assets. Users hold exclusive accountability for maintaining backup configurations, configuring reminder notifications, and ensuring accurate legal representations under their domestic property law.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>4. Warranties and Liability Limitations</p>
                  <p>THE SERVICE AND GRAPHICAL PORTFOLIO PARAMETERS ARE DELIVERED "AS-IS", WITHOUT REASSURANCES OF SECURE NETWORK SPEED OR CONTINUOUS PERSISTENCE. WE DO NOT WARRANT UNINTERRUPTED CONTAINER AVAILABILITY AND SHALL OMIT DIRECT OR INDIRECT LIABILITY ASSOCIATED WITH LOGISTIC STORAGE FAILURES.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>5. Map & Geospatial Services</p>
                  <p>Property Genius integrates map visualization, location geocoding, and 360° street panoramic imagery powered by Google Maps Platform. Use of these geospatial capabilities within the application is subject to the Google Maps Platform Terms of Service (https://cloud.google.com/maps-platform/terms) and the Google Privacy Policy (https://policies.google.com/privacy).</p>
                </div>
              )}

              {/* PRIVACY POLICY CONTENT */}
              {activeModal === 'privacy' && (
                <div className={`${isLight ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#2d3a2e]' : 'bg-[#111812] border-[#2ece72]/30 text-[#dce5da]'} rounded-xl p-5 border text-sm leading-relaxed space-y-4 max-h-[50vh] overflow-y-auto no-scrollbar font-sans text-left`}>
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pb-2`}>1. Secure Framework Priority</p>
                  <p>At Property Genius, your privacy is our primary, uncompromising value. Our full-stack design models never leak information, monetize rental transactions, or communicate contact listings to arbitrary downstream trackers.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>2. Local Storage and Database Logic</p>
                  <p>All inputs regarding property address positions, milestone details, landlord profile configurations, and tenant schedules are isolated inside the Client's sandboxed local storage. If secure Google/Firebase identity authentication is active, records are synchronized into isolated, authenticated Firebase database channels.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>3. Browser Framing and Camera Authorization</p>
                  <p>The application requests platform permissions (e.g. storage indexing or profile photo capture) purely for active user convenience during workspace edits. You maintain active toggle authorities within your device browser parameters.</p>
                  
                  <p className={`font-bold ${isLight ? 'text-[#0f1811] border-[#d1dbd2]' : 'text-white border-[#3d4a3e]/10'} text-base border-b pt-2 pb-2`}>4. Direct Inquiries</p>
                  <p>For private requests or concerns regarding database modifications or general privacy regulations, please reach out to our team through the support line in configuration panel settings.</p>
                </div>
              )}

              <button
                onClick={() => setActiveModal(null)}
                className={`w-full mt-6 py-4 ${isLight ? 'bg-[#129c47] hover:bg-[#0e7e38] text-white' : 'bg-[#2ecc71] hover:bg-[#27ae60] text-[#0e150f]'} font-bold rounded-xl transition-all shadow-md active:scale-98 text-center cursor-pointer`}
              >
                {isRTL ? 'סגור' : 'Close Details'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}

