import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft,
  Minimize2,
  Maximize2,
  Sun,
  Moon,
  Building2,
  CalendarClock,
  Globe,
  MapPin,
  ReceiptText,
  Users
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { Language } from '../lib/translations';

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen?: string;
  onNavigate?: (screen: any, direction?: any) => void;
  properties?: any[];
  selectedProperty?: any;
  onSelectProperty?: (p: any) => void;
  activeDetailTab?: string;
  setActiveDetailTab?: (tab: string) => void;
  viewPhase?: 'planning' | 'work' | 'ready' | null;
  setViewPhase?: (phase: 'planning' | 'work' | 'ready' | null) => void;
}

function addDaysFormatted(daysOffset: number, locale: string): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  try {
    return d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  } catch {
    return d.toISOString().split('T')[0];
  }
}

function buildLocalizedDemoSample(lang: Language) {
  const localeMap: Record<Language, string> = {
    en: 'en-US',
    ru: 'ru-RU',
    fr: 'fr-FR',
    zh: 'zh-CN',
    he: 'he-IL',
    ar: 'ar-AE',
  };
  const locale = localeMap[lang] || 'en-US';
  if (lang === 'he') {
    return {
      name: 'דירת 3 חדרים מרווחת',
      address: 'שדרות רוטשילד 42, תל אביב',
      rentAmount: '₪6,800',
      contactName: 'דניאל כהן (אינסטלטור)',
      taskTitle: 'בדיקת מזגן תקופתית',
      taskDate: addDaysFormatted(4, locale),
      billTitle: 'חשבון ועד בית ומים',
      billDate: addDaysFormatted(9, locale),
      rentDate: addDaysFormatted(12, locale),
    };
  }
  if (lang === 'ar') {
    return {
      name: 'شقة عصرية من غرفتين',
      address: 'شارع الشيخ زايد 18، دبي',
      rentAmount: '8,500 د.إ',
      contactName: 'طارق المنصور (صيانة عامة)',
      taskTitle: 'فحص التكييف الموسمي',
      taskDate: addDaysFormatted(4, locale),
      billTitle: 'فاتورة المياه والخدمات',
      billDate: addDaysFormatted(9, locale),
      rentDate: addDaysFormatted(12, locale),
    };
  }
  if (lang === 'ru') {
    return {
      name: 'Квартира 2 спальни у парка',
      address: 'ул. Арбат 24, Москва',
      rentAmount: '$2,250',
      contactName: 'Алексей Морозов (Мастер)',
      taskTitle: 'Сезонная проверка кондиционера',
      taskDate: addDaysFormatted(4, locale),
      billTitle: 'Коммунальные услуги и вода',
      billDate: addDaysFormatted(9, locale),
      rentDate: addDaysFormatted(12, locale),
    };
  }
  if (lang === 'fr') {
    return {
      name: 'Appartement 2 chambres Parc',
      address: '24 Rue de Rivoli, Paris',
      rentAmount: '2 250 €',
      contactName: 'Marc Laurent (Technicien)',
      taskTitle: 'Contrôle saisonnier de la climatisation',
      taskDate: addDaysFormatted(4, locale),
      billTitle: 'Facture d’eau et charges',
      billDate: addDaysFormatted(9, locale),
      rentDate: addDaysFormatted(12, locale),
    };
  }
  if (lang === 'zh') {
    return {
      name: '公园景两居室公寓',
      address: '上海市静安区南京西路 214 号',
      rentAmount: '¥15,800',
      contactName: '陈师傅（维修技师）',
      taskTitle: '季节性空调滤网检查',
      taskDate: addDaysFormatted(4, locale),
      billTitle: '水电与物业账单',
      billDate: addDaysFormatted(9, locale),
      rentDate: addDaysFormatted(12, locale),
    };
  }
  return {
    name: 'Parkview 2BR Apartment',
    address: '214 Maple Street, Austin, TX',
    rentAmount: '$2,250',
    contactName: 'Alex Morgan (Handyman)',
    taskTitle: 'Seasonal HVAC filter check',
    taskDate: addDaysFormatted(4, locale),
    billTitle: 'Municipal water & utilities',
    billDate: addDaysFormatted(9, locale),
    rentDate: addDaysFormatted(12, locale),
  };
}

export function OnboardingTour({
  isOpen,
  onClose,
  onNavigate,
}: OnboardingTourProps) {
  const { language, setLanguage, isRTL, theme, setTheme } = useLanguage();
  const isLight = theme === 'light';

  const [currentStep, setCurrentStep] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsMinimized(false);
    } else {
      setCurrentStep(0);
      setIsMinimized(false);
    }
  }, [isOpen]);

  // All 6 supported languages
  const supportedLanguages: { code: Language; label: string; native: string; flag: string }[] = [
    { code: 'en', label: 'English', native: 'English', flag: '🇺🇸' },
    { code: 'ru', label: 'Russian', native: 'Русский', flag: '🇷🇺' },
    { code: 'fr', label: 'French', native: 'Français', flag: '🇫🇷' },
    { code: 'zh', label: 'Chinese', native: '中文', flag: '🇨🇳' },
    { code: 'he', label: 'Hebrew', native: 'עברית', flag: '🇮🇱' },
    { code: 'ar', label: 'Arabic', native: 'العربية', flag: '🇦🇪' },
  ];

  const langKey: Language = (['en', 'ru', 'fr', 'zh', 'he', 'ar'] as Language[]).includes(language) ? language : 'en';

  const sample = useMemo(() => buildLocalizedDemoSample(langKey), [langKey]);

  const copy = {
    en: {
      stepOf: (c: number, t: number) => `Step ${c} of ${t}`,
      selectLanguage: 'App Language',
      displayTheme: 'Appearance',
      lightMode: 'Light',
      darkMode: 'Dark',
      skip: 'Skip',
      back: 'Back',
      next: 'Next',
      finish: 'Add First Property',
      finishSecondary: 'Go to Dashboard',
      minimize: 'Minimize',
      close: 'Close',
      resumeTour: 'Resume Quick Guide',
      steps: [
        {
          category: 'Setup',
          title: 'Welcome to PropertyGenius',
          subtitle: 'Choose your language and theme',
          desc: 'Everything you need to track rent, bills, repairs, and leases for every property — organized in one calm workspace.',
          icon: Globe,
        },
        {
          category: 'Portfolio',
          title: 'Every property in one place',
          subtitle: 'Rent, expenses & key contacts',
          desc: 'Add a property in about 60 seconds. Attach tenants, bills, maintenance tasks, and documents right inside each property card.',
          icon: Building2,
        },
        {
          category: 'Reminders',
          title: 'Never miss a due date',
          subtitle: 'Upcoming maintenance at a glance',
          desc: 'Your dashboard merges rent due dates, bills, maintenance tasks, and lease renewals into one clear upcoming schedule.',
          icon: CalendarClock,
        },
      ],
      rentLabel: 'Monthly rent',
      taskLabel: 'Task',
      billLabel: 'Bill due',
      rentDueLabel: 'Rent due',
    },
    ru: {
      stepOf: (c: number, t: number) => `Шаг ${c} из ${t}`,
      selectLanguage: 'Язык приложения',
      displayTheme: 'Оформление',
      lightMode: 'Светлая',
      darkMode: 'Тёмная',
      skip: 'Пропустить',
      back: 'Назад',
      next: 'Далее',
      finish: 'Добавить первый объект',
      finishSecondary: 'На панель управления',
      minimize: 'Свернуть',
      close: 'Закрыть',
      resumeTour: 'Продолжить гид',
      steps: [
        {
          category: 'Настройка',
          title: 'Добро пожаловать в PropertyGenius',
          subtitle: 'Выберите язык и тему',
          desc: 'Всё необходимое для учёта аренды, счетов, ремонтов и договоров по каждому объекту — в одном удобном пространстве.',
          icon: Globe,
        },
        {
          category: 'Портфель',
          title: 'Каждый объект в одном месте',
          subtitle: 'Аренда, расходы и контакты',
          desc: 'Добавьте объект примерно за 60 секунд. Прикрепляйте арендаторов, счета, задачи по обслуживанию и документы прямо в карточке.',
          icon: Building2,
        },
        {
          category: 'Напоминания',
          title: 'Не пропускайте сроки',
          subtitle: 'Предстоящее обслуживание на одном экране',
          desc: 'Панель объединяет даты аренды, счета, задачи по обслуживанию и продление договоров в единое расписание.',
          icon: CalendarClock,
        },
      ],
      rentLabel: 'Аренда в месяц',
      taskLabel: 'Задача',
      billLabel: 'Счёт к оплате',
      rentDueLabel: 'Платёж по аренде',
    },
    fr: {
      stepOf: (c: number, t: number) => `Étape ${c} sur ${t}`,
      selectLanguage: 'Langue de l’application',
      displayTheme: 'Apparence',
      lightMode: 'Clair',
      darkMode: 'Sombre',
      skip: 'Passer',
      back: 'Retour',
      next: 'Suivant',
      finish: 'Ajouter un premier bien',
      finishSecondary: 'Aller au tableau de bord',
      minimize: 'Réduire',
      close: 'Fermer',
      resumeTour: 'Reprendre le guide',
      steps: [
        {
          category: 'Configuration',
          title: 'Bienvenue sur PropertyGenius',
          subtitle: 'Choisissez votre langue et thème',
          desc: 'Tout ce dont vous avez besoin pour suivre loyers, factures, réparations et baux — réuni dans un seul espace clair.',
          icon: Globe,
        },
        {
          category: 'Portefeuille',
          title: 'Chaque bien au même endroit',
          subtitle: 'Loyers, dépenses et contacts',
          desc: 'Ajoutez un bien en environ 60 secondes. Associez locataires, factures, tâches de maintenance et documents dans chaque fiche.',
          icon: Building2,
        },
        {
          category: 'Rappels',
          title: 'Ne manquez aucune échéance',
          subtitle: 'Maintenance à venir en un coup d’œil',
          desc: 'Votre tableau de bord regroupe échéances de loyer, factures, maintenances et fins de bail dans un seul planning.',
          icon: CalendarClock,
        },
      ],
      rentLabel: 'Loyer mensuel',
      taskLabel: 'Tâche',
      billLabel: 'Facture à payer',
      rentDueLabel: 'Loyer dû',
    },
    zh: {
      stepOf: (c: number, t: number) => `第 ${c} 步，共 ${t} 步`,
      selectLanguage: '应用语言',
      displayTheme: '外观主题',
      lightMode: '浅色',
      darkMode: '深色',
      skip: '跳过',
      back: '上一步',
      next: '下一步',
      finish: '添加首个房产',
      finishSecondary: '前往仪表板',
      minimize: '最小化',
      close: '关闭',
      resumeTour: '继续快速指南',
      steps: [
        {
          category: '设置',
          title: '欢迎使用 PropertyGenius',
          subtitle: '选择您的语言与主题',
          desc: '一站式管理每处房产的租金、账单、维修与租约，让资产管理井井有条。',
          icon: Globe,
        },
        {
          category: '资产组合',
          title: '所有房产集中管理',
          subtitle: '租金、支出与关键联系人',
          desc: '约 60 秒即可添加一处房产，并在每张房产卡片中直接管理租户、账单、维护任务和文档。',
          icon: Building2,
        },
        {
          category: '提醒',
          title: '不错过任何截止日期',
          subtitle: '待处理维护一目了然',
          desc: '仪表板将租金到期、账单、维护任务和租约续签整合到清晰的日程列表中。',
          icon: CalendarClock,
        },
      ],
      rentLabel: '月租金',
      taskLabel: '任务',
      billLabel: '待付账单',
      rentDueLabel: '应收租金',
    },
    he: {
      stepOf: (c: number, t: number) => `שלב ${c} מתוך ${t}`,
      selectLanguage: 'שפת ממשק',
      displayTheme: 'ערכת תצוגה',
      lightMode: 'בהיר',
      darkMode: 'כהה',
      skip: 'דלג',
      back: 'חזור',
      next: 'הבא',
      finish: 'הוסף נכס ראשון',
      finishSecondary: 'ללוח הבקרה',
      minimize: 'מזער',
      close: 'סגור',
      resumeTour: 'המשך במדריך',
      steps: [
        {
          category: 'הגדרה',
          title: 'ברוך הבא ל-PropertyGenius',
          subtitle: 'בחר שפה וערכת תצוגה',
          desc: 'כל מה שצריך כדי לעקוב אחר שכירות, חשבונות, תיקונים וחוזים לכל נכס — במקום אחד מסודר.',
          icon: Globe,
        },
        {
          category: 'תיק נכסים',
          title: 'כל נכס במקום אחד',
          subtitle: 'שכירות, הוצאות ואנשי קשר',
          desc: 'הוסף נכס תוך כ-60 שניות. נהל דיירים, חשבונות, משימות תחזוקה ומסמכים ישירות מכרטיס הנכס.',
          icon: Building2,
        },
        {
          category: 'תזכורות',
          title: 'לא מפספסים אף תאריך יעד',
          subtitle: 'משימות לטיפול במבט אחד',
          desc: 'לוח הבקרה מאחד גביית שכירות, חשבונות, משימות ותוקף חוזים לרשימה אחת ברורה.',
          icon: CalendarClock,
        },
      ],
      rentLabel: 'שכירות חודשית',
      taskLabel: 'משימה',
      billLabel: 'חשבון לתשלום',
      rentDueLabel: 'גביית שכירות',
    },
    ar: {
      stepOf: (c: number, t: number) => `الخطوة ${c} من ${t}`,
      selectLanguage: 'لغة التطبيق',
      displayTheme: 'المظهر',
      lightMode: 'فاتح',
      darkMode: 'داكن',
      skip: 'تخطي',
      back: 'السابق',
      next: 'التالي',
      finish: 'أضف عقارك الأول',
      finishSecondary: 'الانتقال للوحة التحكم',
      minimize: 'تصغير',
      close: 'إغلاق',
      resumeTour: 'استئناف الدليل',
      steps: [
        {
          category: 'الإعداد',
          title: 'مرحباً بك في PropertyGenius',
          subtitle: 'اختر لغتك والمظهر المفضل',
          desc: 'كل ما تحتاجه لتتبع الإيجارات والفواتير والصيانة وعقود الإيجار لكل عقار — في مساحة عمل واحدة واضحة.',
          icon: Globe,
        },
        {
          category: 'المحفظة',
          title: 'كل عقار في مكان واحد',
          subtitle: 'الإيجار والمصاريف وجهات الاتصال',
          desc: 'أضف عقارك الأول في حوالي 60 ثانية، وأدر المستأجرين والفواتير والمهام والمستندات من بطاقة واحدة.',
          icon: Building2,
        },
        {
          category: 'التذكيرات',
          title: 'لا تفوت أي موعد استحقاق',
          subtitle: 'أعمال الصيانة القادمة بنظرة واحدة',
          desc: 'تجمع لوحة التحكم مواعيد الإيجار والفواتير والمهام وانتهاء العقود في قائمة واحدة مرتبة.',
          icon: CalendarClock,
        },
      ],
      rentLabel: 'الإيجار الشهري',
      taskLabel: 'مهمة',
      billLabel: 'فاتورة مستحقة',
      rentDueLabel: 'إيجار مستحق',
    },
  }[langKey];

  const steps = copy.steps;
  const current = steps[currentStep] || steps[0];
  const StepIcon = current.icon || Sparkles;

  const handleComplete = () => {
    setIsMinimized(false);
    onClose();
  };

  const handleFinishAddProperty = () => {
    setIsMinimized(false);
    onClose();
    if (onNavigate) {
      onNavigate('add', 'push');
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinishAddProperty();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  if (!isOpen || typeof document === 'undefined' || !document.body) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div key="onboardingtour-root" className="fixed inset-0 z-[9999999] pointer-events-none">
          {!isMinimized && (
            <>
              <div
                className="fixed inset-0 bg-black/40 pointer-events-auto cursor-default transition-opacity duration-200"
                onClick={handleComplete}
              />

              <div className="fixed inset-0 flex items-end sm:items-center justify-center p-4 sm:p-6 pointer-events-none z-[9999999]">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 16 }}
                  transition={{ type: 'spring', damping: 26, stiffness: 340 }}
                  className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-7 pointer-events-auto relative border ${
                    isLight
                      ? 'bg-white border-[#d1dbd2] text-[#0f1811] shadow-2xl'
                      : 'bg-[#161d17] border-[#2a352c] text-[#eef3ee] shadow-2xl'
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold ${
                      isLight
                        ? 'bg-[#eef6f0] border-[#129c47]/25 text-[#129c47]'
                        : 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#2ecc71]'
                    }`}>
                      <StepIcon size={14} className="shrink-0" />
                      <span>{current.category} • {copy.stepOf(currentStep + 1, steps.length)}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setIsMinimized(true)}
                        aria-label={copy.minimize}
                        className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          isLight
                            ? 'text-[#465748] hover:text-[#0f1811] hover:bg-[#eef3ee]'
                            : 'text-[#98a899] hover:text-white hover:bg-[#232d25]'
                        }`}
                      >
                        <Minimize2 size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={handleComplete}
                        aria-label={copy.close}
                        className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          isLight
                            ? 'text-[#465748] hover:text-[#0f1811] hover:bg-[#eef3ee]'
                            : 'text-[#98a899] hover:text-white hover:bg-[#232d25]'
                        }`}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Step Title & Description */}
                  <div className="space-y-1.5 text-start">
                    <h2 className={`text-2xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {current.title}
                    </h2>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                      {current.subtitle}
                    </p>
                    <p className={`text-sm leading-relaxed font-medium pt-1 ${isLight ? 'text-[#465748]' : 'text-[#b6c4b7]'}`}>
                      {current.desc}
                    </p>
                  </div>

                  {/* Step Content Preview */}
                  <div className="my-5">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <div>
                          <p className={`text-xs font-bold uppercase tracking-wider mb-2 text-start ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                            {copy.selectLanguage}
                          </p>
                          <div className="grid grid-cols-3 gap-2.5">
                            {supportedLanguages.map((lang) => {
                              const selected = language === lang.code;
                              return (
                                <button
                                  key={lang.code}
                                  type="button"
                                  onClick={() => setLanguage(lang.code)}
                                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                    selected
                                      ? (isLight
                                          ? 'bg-[#eef6f0] border-[#129c47] text-[#129c47]'
                                          : 'bg-[#17281c] border-[#2ecc71] text-[#2ecc71]')
                                      : (isLight
                                          ? 'bg-[#f6f8f5] border-[#d1dbd2] text-[#0f1811] hover:border-[#129c47]/40'
                                          : 'bg-[#0e150f] border-[#2a352c] text-[#eef3ee] hover:border-[#2ecc71]/40')
                                  }`}
                                >
                                  <span>{lang.flag}</span>
                                  <span>{lang.native}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <p className={`text-xs font-bold uppercase tracking-wider mb-2 text-start ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                            {copy.displayTheme}
                          </p>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setTheme('light')}
                              className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                isLight
                                  ? 'bg-[#eef6f0] border-[#129c47] text-[#129c47]'
                                  : 'bg-[#0e150f] border-[#2a352c] text-[#eef3ee] hover:border-[#2ecc71]/40'
                              }`}
                            >
                              <Sun size={16} />
                              <span>{copy.lightMode}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setTheme('dark')}
                              className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                !isLight
                                  ? 'bg-[#17281c] border-[#2ecc71] text-[#2ecc71]'
                                  : 'bg-[#f6f8f5] border-[#d1dbd2] text-[#0f1811] hover:border-[#129c47]/40'
                              }`}
                            >
                              <Moon size={16} />
                              <span>{copy.darkMode}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className={`p-4 rounded-2xl border space-y-3 text-start ${
                        isLight ? 'bg-[#f6f8f5] border-[#d1dbd2]' : 'bg-[#0e150f] border-[#2a352c]'
                      }`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`text-sm font-extrabold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                              {sample.name}
                            </p>
                            <p className={`text-xs font-medium flex items-center gap-1 mt-0.5 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                              <MapPin size={13} className="shrink-0" />
                              <span className="truncate">{sample.address}</span>
                            </p>
                          </div>
                          <div className="text-end shrink-0">
                            <p className={`text-sm font-black ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                              {sample.rentAmount}
                            </p>
                            <p className={`text-xs font-medium ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                              {copy.rentLabel}
                            </p>
                          </div>
                        </div>
                        <div className={`pt-2.5 border-t flex items-center gap-2 text-xs font-semibold ${
                          isLight ? 'border-[#d1dbd2] text-[#465748]' : 'border-[#2a352c] text-[#b6c4b7]'
                        }`}>
                          <Users size={14} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                          <span>{sample.contactName}</span>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className={`p-4 rounded-2xl border space-y-2.5 text-start ${
                        isLight ? 'bg-[#f6f8f5] border-[#d1dbd2]' : 'bg-[#0e150f] border-[#2a352c]'
                      }`}>
                        {[
                          { label: copy.taskLabel, title: sample.taskTitle, date: sample.taskDate },
                          { label: copy.billLabel, title: sample.billTitle, date: sample.billDate },
                          { label: copy.rentDueLabel, title: sample.name, date: sample.rentDate },
                        ].map((row, idx) => (
                          <div
                            key={idx}
                            className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border ${
                              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#161d17] border-[#2a352c]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ReceiptText size={15} className={`shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`} />
                              <div className="min-w-0">
                                <p className={`text-xs font-bold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                                  {row.title}
                                </p>
                                <p className={`text-xs ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                                  {row.label}
                                </p>
                              </div>
                            </div>
                            <span className={`text-xs font-bold shrink-0 ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                              {row.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Stepper Dots (3 steps) */}
                  <div className="flex justify-center items-center gap-2 my-4">
                    {steps.map((_, i) => (
                      <button
                        key={`tour-dot-${i}`}
                        type="button"
                        onClick={() => setCurrentStep(i)}
                        aria-label={copy.stepOf(i + 1, steps.length)}
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          i === currentStep
                            ? (isLight ? 'w-7 bg-[#129c47]' : 'w-7 bg-[#2ecc71]')
                            : (isLight ? 'w-2 bg-[#d1dbd2] hover:bg-[#9fb2a1]' : 'w-2 bg-[#2a352c] hover:bg-[#465748]')
                        }`}
                      />
                    ))}
                  </div>

                  {/* Footer Actions */}
                  <div className={`flex items-center justify-between pt-4 border-t gap-2 ${
                    isLight ? 'border-[#d1dbd2]' : 'border-[#2a352c]'
                  }`}>
                    {currentStep > 0 ? (
                      <button
                        type="button"
                        onClick={handleBack}
                        className={`min-h-[44px] flex items-center justify-center gap-1.5 text-sm font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
                          isLight ? 'text-[#465748] hover:text-[#0f1811] hover:bg-[#eef3ee]' : 'text-[#98a899] hover:text-white hover:bg-[#232d25]'
                        }`}
                      >
                        {isRTL ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                        <span>{copy.back}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleComplete}
                        className={`min-h-[44px] text-sm font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${
                          isLight ? 'text-[#465748] hover:text-[#0f1811] hover:bg-[#eef3ee]' : 'text-[#98a899] hover:text-white hover:bg-[#232d25]'
                        }`}
                      >
                        {copy.skip}
                      </button>
                    )}

                    <div className="flex items-center gap-2">
                      {currentStep === steps.length - 1 && (
                        <button
                          type="button"
                          onClick={handleComplete}
                          className={`min-h-[44px] px-3.5 py-2.5 text-sm font-bold rounded-xl transition-colors cursor-pointer ${
                            isLight ? 'text-[#465748] hover:bg-[#eef3ee]' : 'text-[#98a899] hover:bg-[#232d25]'
                          }`}
                        >
                          {copy.finishSecondary}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleNext}
                        className={`min-h-[44px] flex items-center justify-center gap-1.5 px-5 py-2.5 font-extrabold text-sm rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer ${
                          isLight
                            ? 'bg-[#129c47] hover:bg-[#0e823a] text-white'
                            : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#0e150f]'
                        }`}
                      >
                        <span>{currentStep === steps.length - 1 ? copy.finish : copy.next}</span>
                        {currentStep === steps.length - 1 ? (
                          <Check size={16} strokeWidth={2.5} />
                        ) : isRTL ? (
                          <ArrowLeft size={16} strokeWidth={2.5} />
                        ) : (
                          <ArrowRight size={16} strokeWidth={2.5} />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          )}

          {/* Minimized Floating Pill */}
          {isMinimized && (
            <motion.button
              type="button"
              initial={{ scale: 0.9, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 16 }}
              onClick={() => setIsMinimized(false)}
              className={`fixed bottom-6 start-6 md:start-[270px] z-[9999999] pointer-events-auto cursor-pointer border-2 rounded-2xl px-4 py-3 min-h-[48px] flex items-center gap-3 shadow-xl transition-transform hover:scale-[1.02] ${
                isLight
                  ? 'bg-white border-[#129c47] text-[#0f1811]'
                  : 'bg-[#161d17] border-[#2ecc71] text-white'
              }`}
            >
              <Sparkles size={18} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
              <div className="flex flex-col text-start">
                <span className={`text-xs font-bold leading-none ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                  {copy.stepOf(currentStep + 1, steps.length)}
                </span>
                <span className="text-sm font-bold leading-tight mt-0.5 flex items-center gap-1.5">
                  {copy.resumeTour}
                  <Maximize2 size={14} />
                </span>
              </div>
            </motion.button>
          )}
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
