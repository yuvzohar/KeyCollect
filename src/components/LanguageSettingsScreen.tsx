import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Sparkles, User, Globe, Check, Info } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { Screen, TransitionDirection, UserProfile } from '../types';
import { checkIsPremiumActive } from '../utils/tenantHelpers';
import { logAnalyticsEvent } from '../lib/firebase';
import { Navigation, CurrencyFlag } from './LegacyHelpers';

export function LanguageSettingsScreen({ 
  onNavigate,
  userProfile,
  onShowUpgradeModal
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  userProfile?: UserProfile;
  onShowUpgradeModal?: (title: string, message: string) => void;
}) {
  const { t, setLanguage, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isPremiumActive = checkIsPremiumActive(userProfile);
  const [selectedLang, setSelectedLang] = useState(language);
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update selection if language prop changes
  useEffect(() => {
    setSelectedLang(language);
  }, [language]);
  
  // Restore all 6 supported languages matching production layout
  const languagesList = [
    { code: 'en', label: 'English', subtitle: 'United States', flag: '🇺🇸' },
    { code: 'ru', label: 'Russian', subtitle: 'Russia', flag: '🇷🇺' },
    { code: 'fr', label: 'French', subtitle: 'France', flag: '🇫🇷' },
    { code: 'zh', label: 'Chinese', subtitle: 'China', flag: '🇨🇳' },
    { code: 'he', label: 'Hebrew', subtitle: 'Israel', flag: '🇮🇱' },
    { code: 'ar', label: 'Arabic', subtitle: 'United Arab Emirates', flag: '🇦🇪' },
  ];

  const uiCopy = ({
    en: {
      backToSettings: 'Back to Settings',
      pageTitle: 'Language Settings',
      upgradeTitle: 'Upgrade to Premium',
      upgradeMsg: 'Unlock unlimited real estate intelligence with Property Genius AI.',
      displayLanguage: 'Display Language',
      displaySubtitle: 'Select your primary language for navigation, charts, notifications, and reports across Property Genius.',
      cancel: 'Cancel',
      applyChanges: 'Apply Changes',
      noticeTitle: 'Localization Notice',
      noticeBody: 'Currency and date formats will update automatically based on your language selection.',
      moreTitle: 'Need more languages?',
      moreBody: 'Our AI translation engine is expanding. Contact support to request a specific regional dialect.',
      requestLanguage: 'Request Language',
    },
    ru: {
      backToSettings: 'Назад в настройки',
      pageTitle: 'Настройки языка',
      upgradeTitle: 'Перейти на Premium',
      upgradeMsg: 'Откройте все интеллектуальные инструменты недвижимости с Property Genius AI.',
      displayLanguage: 'Язык интерфейса',
      displaySubtitle: 'Выберите основной язык для навигации, графиков, уведомлений и отчётов в Property Genius.',
      cancel: 'Отмена',
      applyChanges: 'Применить изменения',
      noticeTitle: 'Примечание о локализации',
      noticeBody: 'Форматы валют и дат обновятся автоматически в соответствии с выбранным языком.',
      moreTitle: 'Нужны другие языки?',
      moreBody: 'Наш ИИ-переводчик постоянно расширяется. Свяжитесь с поддержкой, чтобы запросить нужный язык.',
      requestLanguage: 'Запросить язык',
    },
    fr: {
      backToSettings: 'Retour aux paramètres',
      pageTitle: 'Paramètres de langue',
      upgradeTitle: 'Passer à Premium',
      upgradeMsg: 'Débloquez toute l’intelligence immobilière avec Property Genius AI.',
      displayLanguage: 'Langue d’affichage',
      displaySubtitle: 'Sélectionnez votre langue principale pour la navigation, les graphiques, les notifications et les rapports dans Property Genius.',
      cancel: 'Annuler',
      applyChanges: 'Appliquer les modifications',
      noticeTitle: 'Avis de localisation',
      noticeBody: 'Les formats de devise et de date seront mis à jour automatiquement selon la langue choisie.',
      moreTitle: 'Besoin d’autres langues ?',
      moreBody: 'Notre moteur de traduction IA s’enrichit continuellement. Contactez le support pour demander une langue.',
      requestLanguage: 'Demander une langue',
    },
    zh: {
      backToSettings: '返回设置',
      pageTitle: '语言设置',
      upgradeTitle: '升级到 Premium',
      upgradeMsg: '使用 Property Genius AI 解锁全部智能房产管理工具。',
      displayLanguage: '显示语言',
      displaySubtitle: '选择您在 Property Genius 中用于导航、图表、通知和报告的主要语言。',
      cancel: '取消',
      applyChanges: '应用更改',
      noticeTitle: '本地化提示',
      noticeBody: '货币和日期格式将根据您的语言选择自动更新。',
      moreTitle: '需要更多语言？',
      moreBody: '我们的 AI 翻译引擎正在不断扩展。请联系客服申请添加特定语言。',
      requestLanguage: '申请新语言',
    },
    he: {
      backToSettings: 'חזרה להגדרות',
      pageTitle: 'הגדרות שפה',
      upgradeTitle: 'שדרג ל-Premium',
      upgradeMsg: 'בטל את נעילת כל כלי הנדל״ן החכמים עם Property Genius AI.',
      displayLanguage: 'שפת ממשק',
      displaySubtitle: 'בחר/י את השפה הראשית לניווט, תרשימים, התראות ודוחות ברחבי Property Genius.',
      cancel: 'ביטול',
      applyChanges: 'החל שינויים',
      noticeTitle: 'הודעת לוקליזציה',
      noticeBody: 'פורמט המטבע והתאריכים יתעדכנו אוטומטית בהתאם לבחירת השפה שלך.',
      moreTitle: 'זקוק לשפות נוספות?',
      moreBody: 'מנוע התרגום שלנו מבוסס AI מתרחב כל הזמן. צור קשר עם התמיכה כדי לבקש שפה נוספת.',
      requestLanguage: 'בקש שפה',
    },
    ar: {
      backToSettings: 'العودة إلى الإعدادات',
      pageTitle: 'إعدادات اللغة',
      upgradeTitle: 'الترقية إلى Premium',
      upgradeMsg: 'افتح جميع أدوات الذكاء العقاري مع Property Genius AI.',
      displayLanguage: 'لغة العرض',
      displaySubtitle: 'حدد لغتك الأساسية للتنقل والرسوم البيانية والإشعارات والتقارير عبر Property Genius.',
      cancel: 'إلغاء',
      applyChanges: 'تطبيق التغييرات',
      noticeTitle: 'إشعار التعريب والتوطين',
      noticeBody: 'سيتم تحديث تنسيقات العملة والتاريخ تلقائياً وفقاً لاختيار لغتك.',
      moreTitle: 'هل تحتاج إلى لغات أخرى؟',
      moreBody: 'محرك الترجمة بالذكاء الاصطناعي يتوسع باستمرار. تواصل مع الدعم لطلب لغة أو لهجة جديدة.',
      requestLanguage: 'طلب لغة',
    },
  } as const)[language] || {
    backToSettings: 'Back to Settings',
    pageTitle: 'Language Settings',
    upgradeTitle: 'Upgrade to Premium',
    upgradeMsg: 'Unlock unlimited real estate intelligence with Property Genius AI.',
    displayLanguage: 'Display Language',
    displaySubtitle: 'Select your primary language for navigation, charts, notifications, and reports across Property Genius.',
    cancel: 'Cancel',
    applyChanges: 'Apply Changes',
    noticeTitle: 'Localization Notice',
    noticeBody: 'Currency and date formats will update automatically based on your language selection.',
    moreTitle: 'Need more languages?',
    moreBody: 'Our AI translation engine is expanding. Contact support to request a specific regional dialect.',
    requestLanguage: 'Request Language',
  };

  if (isDesktopScreen) {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar ps-0 lg:ps-[2px]`}>
        {/* Custom Header Bar */}
        <header className={`fixed top-0 start-0 lg:start-80 end-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-8 z-50`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`min-w-[44px] min-h-[44px] ${isLight ? 'text-[#465748] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#98a899] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center`}
              title={uiCopy.backToSettings}
            >
              <ArrowLeft size={20} className="rtl:rotate-180" />
            </button>
            <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>
              {uiCopy.pageTitle}
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              {!isPremiumActive && (
                <button 
                  onClick={() => {
                    if (onShowUpgradeModal) {
                      onShowUpgradeModal(uiCopy.upgradeTitle, uiCopy.upgradeMsg);
                    } else {
                      onNavigate('subscription', 'push');
                    }
                  }}
                  className="flex items-center gap-2 bg-[#2ece72]/10 hover:bg-[#2ece72]/20 text-[#2ece72] border border-[#2ece72]/30 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles size={14} />
                  <span>PRO</span>
                </button>
              )}

              <button 
                onClick={() => onNavigate('account-settings', 'push')}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full hover:bg-[#161f18] transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#2ece72] text-[#0e1410] font-black flex items-center justify-center text-xs keep-white-ink">
                  {userProfile?.fullName ? userProfile.fullName.charAt(0).toUpperCase() : (userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : <User size={16} />)}
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="mt-28 px-8 max-w-4xl mx-auto">
          {/* Main Language Selector Card */}
          <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#121913] border-[#3d4a3e]/15 shadow-xl text-white'} rounded-3xl p-8 border`}>
            {/* Header info */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-[#2ece72]/10 rounded-2xl flex items-center justify-center text-[#2ece72] shrink-0">
                <Globe size={28} />
              </div>
              <div className={language === 'he' || language === 'ar' ? 'text-right' : 'text-left'}>
                <h3 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                  {uiCopy.displayLanguage}
                </h3>
                <p className="text-xs text-[#869486] font-medium mt-0.5">
                  {uiCopy.displaySubtitle}
                </p>
              </div>
            </div>

            {/* List of All 6 Languages */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {languagesList.map((lang, lIdx) => {
                const isSelected = selectedLang === lang.code;
                return (
                  <button
                    key={`lang-opt-${lang.code}-${lIdx}`}
                    type="button"
                    onClick={() => setSelectedLang(lang.code as any)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${language === 'he' || language === 'ar' ? 'text-right' : 'text-left'} ${
                      isSelected
                        ? (isLight 
                            ? 'bg-[#eaf3eb] border-[#129c47] text-[#129c47]' 
                            : 'bg-[#172219] border-[#2ece72] text-[#2ece72] shadow-lg shadow-[#2ece72]/5')
                        : (isLight 
                            ? 'bg-[#f4f7f4] border-[#d1dbd2] hover:border-[#129c47]/40 text-[#0f1811]' 
                            : 'bg-[#141b15] border-[#3d4a3e]/15 hover:border-[#3d4a3e]/30 text-white')
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <CurrencyFlag code={lang.code} />
                      <div>
                        <span className={`block font-bold text-sm leading-tight ${isSelected ? (isLight ? 'text-[#129c47]' : 'text-[#2ece72]') : (isLight ? 'text-[#0f1811]' : 'text-white')}`}>
                          {lang.label}
                        </span>
                        <span className={`block text-xs font-semibold mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#5c6e5d]'}`}>
                          {lang.subtitle}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isLight ? 'bg-[#129c47] keep-white-ink shadow shadow-[#129c47]/30' : 'bg-[#2ece72] text-[#0e1410] shadow shadow-[#2ece72]/30'}`}>
                        <Check size={14} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom Button Row */}
            <div className={`flex items-center justify-end gap-5 mt-12 pt-6 border-t ${isLight ? 'border-[#d1dbd2]' : 'border-[#3d4a3e]/10'}`}>
              <button
                onClick={() => onNavigate('settings', 'push_back')}
                className={`px-6 py-3 text-sm font-bold transition-colors uppercase tracking-wider cursor-pointer ${isLight ? 'text-[#4a5a4c] hover:text-red-600' : 'text-white hover:text-red-400'}`}
              >
                {uiCopy.cancel}
              </button>
              <button
                onClick={() => {
                  setLanguage(selectedLang as any);
                  logAnalyticsEvent('change_language', { language: selectedLang, type: 'desktop_settings' });
                }}
                className={`px-8 py-3 ${isLight ? 'bg-[#129c47] hover:bg-[#0f8c5f] keep-white-ink' : 'bg-[#2ece72] hover:bg-[#27b361] text-[#0e1410]'} font-black text-xs rounded-xl shadow-lg transition-all active:scale-95 uppercase tracking-widest cursor-pointer`}
              >
                {uiCopy.applyChanges}
              </button>
            </div>
          </div>

          {/* Bento Subgrid */}
          <div className="grid grid-cols-2 gap-6 mt-8">
            {/* Localization Notice (Orange card) */}
            <div className="bg-[#df8600] rounded-3xl p-6 text-[#201000] relative overflow-hidden flex flex-col justify-between shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#201000]/10 rounded-xl flex items-center justify-center text-[#201000] shrink-0 mt-0.5">
                  <Info size={22} />
                </div>
                <div className={language === 'he' || language === 'ar' ? 'text-right' : 'text-left'}>
                  <h4 className="font-extrabold text-base text-[#201000] tracking-tight">
                    {uiCopy.noticeTitle}
                  </h4>
                  <p className="text-xs text-[#201000] opacity-90 font-medium mt-2 leading-relaxed">
                    {uiCopy.noticeBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Need more languages? (Teal/Emerald card) */}
            <div className="bg-[#2acfa9] rounded-3xl p-6 text-[#00382c] relative overflow-hidden flex flex-col justify-between min-h-[160px] shadow-xl">
              <div className={`${language === 'he' || language === 'ar' ? 'text-right' : 'text-left'} relative z-10 max-w-[75%]`}>
                <h4 className="font-extrabold text-lg text-[#00382c] tracking-tight">
                  {uiCopy.moreTitle}
                </h4>
                <p className="text-xs text-[#00382c]/80 font-semibold mt-2 leading-relaxed">
                  {uiCopy.moreBody}
                </p>
              </div>
              <div className={`mt-5 ${language === 'he' || language === 'ar' ? 'text-right' : 'text-left'} relative z-10`}>
                <button 
                  onClick={() => onNavigate('support', 'push')}
                  className={`${isLight ? 'bg-white hover:bg-slate-100 text-[#00382c]' : 'bg-[#002a21] hover:bg-[#00382c] text-white'} text-[10px] font-black px-5 py-2.5 rounded-full uppercase tracking-widest transition-all duration-200 shadow shadow-black/10 active:scale-95 cursor-pointer`}
                >
                  {uiCopy.requestLanguage}
                </button>
              </div>
              {/* Fading background visual letters */}
              <span className="absolute right-4 bottom-[-16px] text-[#00382c]/5 text-[140px] select-none font-sans font-black leading-none pointer-events-none">
                A
              </span>
              <span className="absolute right-24 bottom-[-10px] text-[#00382c]/10 text-[90px] select-none font-sans font-black leading-none pointer-events-none">
                文
              </span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // All 6 supported languages on mobile
  const mobileLanguages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'zh', label: '中文', flag: '🇨🇳' },
    { code: 'he', label: 'עברית', flag: '🇮🇱' },
    { code: 'ar', label: 'العربية', flag: '🇦🇪' },
  ];

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}> 
      <header className={`fixed top-0 start-0 end-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-center px-6 z-50`}>
        <button 
          onClick={() => onNavigate('settings', 'push_back')}
          aria-label={t.common.back}
          className={`absolute start-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors active:scale-95 cursor-pointer ${isLight ? 'text-[#129c47] hover:bg-[#eef3ee]' : 'text-[#2ECC71] hover:bg-[#1a211b]'}`}
        >
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="flex flex-col items-center">
          <h1 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>{t.settings.language}</h1>
          <span className={`text-xs font-semibold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>{t.settings.selectLanguage}</span>
        </div>
      </header>

      <main className="mt-24 px-5 max-w-lg mx-auto">
        <section className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#1a211b] border-[#2a352c] shadow-xl text-white'} border rounded-2xl p-6`}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLight ? 'bg-[#eef6f0] text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
              <Globe size={22} />
            </div>
            <div className="text-start">
              <h3 className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.settings.language}</h3>
              <p className={`text-xs font-medium ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>{t.settings.selectLanguage}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            {mobileLanguages.map((lang, lIdx) => (
              <button
                key={`mob-lang-${lang.code}-${lIdx}`}
                onClick={() => {
                  setLanguage(lang.code as any);
                  logAnalyticsEvent('change_language', { language: lang.code, type: 'mobile_quick' });
                }}
                className={`min-h-[52px] flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                  language === lang.code 
                    ? (isLight ? 'bg-[#eef6f0] border-[#129c47] text-[#129c47] font-extrabold shadow-sm' : 'bg-[#2ecc71]/10 border-[#2ecc71] text-[#2ecc71] font-extrabold')
                    : (isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] hover:border-[#129c47]/40' : 'bg-[#0e150f] border-[#2a352c] text-[#eef3ee] hover:border-[#2ecc71]/40')
                }`}
              >
                <span className="text-sm font-bold">{lang.label}</span>
                <CurrencyFlag code={lang.code} />
              </button>
            ))}
          </div>
        </section>
      </main>

      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}
