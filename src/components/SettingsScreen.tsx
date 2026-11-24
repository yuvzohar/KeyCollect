import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Globe, Moon, Sun, DollarSign, Bell, Shield, 
  HelpCircle, User, Sliders, Smartphone, Laptop, Layout, 
  Sparkles, ChevronRight, Layers, FileText, Lock, AlertCircle,
  CheckCircle2, Compass, ShieldCheck, Mail, Database, Info,
  LogOut, RefreshCw, Cpu, Activity, Crown, Settings, Briefcase,
  Wand2, MessagesSquare, Construction
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth, signOut as firebaseSignOut } from '../lib/firebase';
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from '../lib/avatar';
import { checkIsPremiumActive, checkIsPaidPremiumActive, getTrialStatus } from '../utils/tenantHelpers';
import { useSevenDaysTrial } from '../lib/remoteConfig';
import { Screen, TransitionDirection, UserProfile } from '../types';
import { Navigation } from './LegacyHelpers';

export function SettingsScreen({ onNavigate, userProfile }: { onNavigate: (s: Screen, d: TransitionDirection) => void, userProfile?: UserProfile }) {
  const { t, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  const isPaidPro = checkIsPaidPremiumActive(userProfile);
  const trialStatus = getTrialStatus(userProfile, sevenDaysTrialEnabled);
  const isPro = isPaidPro || trialStatus.isActive;
  const trialDaysText = trialStatus.daysRemaining === 1
    ? (t.dashboard.trialOneDayLeft || '1d left')
    : (t.dashboard.trialDaysLeft || '{days}d left').replace('{days}', String(trialStatus.daysRemaining));
  const isAuthorizedForAdvanced = userProfile?.email?.toLowerCase() === 'yuvzohar@gmail.com';
  const isRTL = language === 'he' || language === 'ar';

  return (
    <>
      {/* MOBILE AND TABLET LAYOUT (lg:hidden) — Intact & Unaffected */}
      <div className={`lg:hidden h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
        <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md flex items-center justify-center px-6 z-50 ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'}`}>
          <button 
            onClick={() => onNavigate('dashboard', 'push_back')}
            className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 rounded-full transition-colors active:scale-95 ${isLight ? 'text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#2ECC71] hover:bg-[#1a211b]'}`}
          >
            <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
          </button>
          <div className="flex flex-col items-center">
            <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.settings.title}</h1>
            <span className={`${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} text-[10px] font-semibold uppercase tracking-widest`}>
              {language === 'he' ? 'העדפות אישיות' : language === 'ar' ? 'التفضيلات الشخصية' : 'CONFIGURATION'}
            </span>
          </div>
        </header>

        <main className="mt-24 px-5 max-w-lg mx-auto md:max-w-none md:px-10">
          {/* Active Subscription Banner for Mobile */}
          <div 
            onClick={() => onNavigate('billing', 'push')}
            className={`mb-6 p-4 rounded-[1.5rem] border flex items-center justify-between cursor-pointer transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] select-none ${
              isPro 
                ? (isLight ? 'bg-[#e8f5e9] border-[#2ece72]/40 text-[#129c47]' : 'bg-[#153018] border-[#2ece72]/40 text-[#2ece72]')
                : (isLight ? 'bg-gradient-to-r from-[#eaf8ee] via-[#f2faf4] to-[#e4f6e8] border-[#2ece72]/40 text-[#0d532b] shadow-sm' : 'bg-[#1e152d] border-[#9b59b6]/40 text-[#a569bd]')
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isPro 
                  ? (isLight ? 'bg-[#2ece72]/20' : 'bg-[#2ece72]/15')
                  : (isLight ? 'bg-[#2ece72]/20 border border-[#2ece72]/30' : 'bg-[#9b59b6]/15')
              }`}>
                {isPro ? (
                  <Crown size={20} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                ) : (
                  <Sparkles size={20} className={isLight ? 'text-[#129c47]' : 'text-[#a569bd]'} />
                )}
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <span className={`block text-[8px] font-black uppercase tracking-widest ${isLight ? 'text-[#129c47]' : 'text-[#869486]'}`}>
                  {language === 'he' ? 'תכנית מנוי' : language === 'ar' ? 'خطة الاشتراك' : 'SUBSCRIPTION STATUS'}
                </span>
                <span className={`block text-sm font-bold ${isLight ? 'text-[#0d532b]' : 'text-white'}`}>
                  {isPaidPro 
                    ? (language === 'he' ? 'תוכנית PRO (פעילה)' : language === 'ar' ? 'خطة PRO (نشطة)' : 'PRO Plan (Active)') 
                    : trialStatus.isActive
                      ? `${t.dashboard.proTrialBadge || 'PRO Trial'} · ${trialDaysText}`
                      : (language === 'he' ? 'שדרג ל-PRO' : language === 'ar' ? 'الترقية إلى PRO' : 'Upgrade to PRO')
                  }
                </span>
              </div>
            </div>
            <button className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-wider uppercase transition-all ${
              isPaidPro 
                ? (isLight ? 'bg-[#2ece72] text-white' : 'bg-[#2ece72]/15 text-[#2ece72]')
                : (isLight ? 'bg-[#129c47] text-white hover:bg-[#0f853c] shadow-sm' : 'bg-[#2ece72] text-[#0a110b]')
            }`}>
              {isPaidPro 
                ? 'PRO' 
                : (t.dashboard.upgrade || 'Upgrade')
              }
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SettingsBentoTile 
              onClick={() => onNavigate('account-settings', 'push')}
              color="#ffb961" 
              title={t.settings.account} 
              icon={
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-[44px] h-[44px] text-white drop-shadow-md">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm0 14c-2.03 0-4.43-1-5.5-2.28.31-1.34 2.85-2.22 5.5-2.22s5.19.88 5.5 2.22c-1.07 1.28-3.47 2.28-5.5 2.28z" />
                </svg>
              } 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('general', 'push')}
              color="#d86b77" 
              title={language === 'he' ? 'כללי' : language === 'ar' ? 'عام' : 'General'} 
              icon={
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                  className="flex items-center justify-center animate-none"
                >
                  <Settings size={38} strokeWidth={1.5} />
                </motion.div>
              } 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('suppliers-services', 'push')}
              color="#2ecc71" 
              title={language === 'he' ? 'ספקים ושירותים' : language === 'ar' ? 'الموردون والخدمات' : 'Suppliers & Services'} 
              icon={<Briefcase size={38} strokeWidth={1.5} />} 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('language-settings', 'push')}
              color="#2ecc71" 
              title={t.settings.language} 
              icon={<Globe size={38} strokeWidth={1.5} />} 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('notifications', 'push')}
              color="#32c8a7" 
              title={language === 'he' ? 'התראות' : language === 'ar' ? 'الإشعارات' : 'Notifications'} 
              icon={<Bell size={38} strokeWidth={1.5} />} 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('integrations', 'push')}
              color="#32c8a7" 
              title={language === 'he' ? 'אינטגרציות' : language === 'ar' ? 'الربط والتكامل' : 'Integrations'} 
              icon={<Layers size={38} strokeWidth={1.5} />} 
              className="h-32"
            />
            {isAuthorizedForAdvanced && (
              <SettingsBentoTile 
                onClick={() => onNavigate('advanced', 'push')}
                color="#ffb961" 
                title={language === 'he' ? 'מתקדם' : language === 'ar' ? 'خيارات متقدمة' : 'Advanced'} 
                icon={<Wand2 size={38} strokeWidth={1.5} />} 
                className="h-32"
              />
            )}
            <SettingsBentoTile 
              onClick={() => onNavigate('support', 'push')}
              color="#2ecc71" 
              title={language === 'he' ? 'תמיכה' : language === 'ar' ? 'الدعم الفني' : 'Support'} 
              icon={<MessagesSquare size={38} strokeWidth={1.5} />} 
              className="h-32"
            />
            <SettingsBentoTile 
              onClick={() => onNavigate('about', 'push')}
              color="#32c8a7" 
              title={language === 'he' ? 'אודותינו' : language === 'ar' ? 'حول التطبيق' : 'About'} 
              icon={<Info size={38} strokeWidth={1.5} />}
              className="h-32"
            />
          </div>
        </main>

        <div className="fixed bottom-0 left-0 w-full z-50">
          <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
        </div>
      </div>

      {/* DESKTOP LAYOUT (lg:block) — Matching Referenced Design Precisely */}
      <div className={`hidden lg:block h-full w-full overflow-y-auto p-8 pb-24 no-scrollbar relative font-sans ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'}`} dir={isRTL ? 'rtl' : 'ltr'}>
        {/* TopNavBar Component */}
        <header className={`flex justify-between items-center border-b pb-6 mb-10 select-none ${isLight ? 'border-[#d1dbd2]' : 'border-[#1a211b]'}`}>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => onNavigate('dashboard', 'push_back')}
              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#869486] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer`}
              title="Back to Dashboard"
            >
              <ArrowLeft size={20} className={isRTL ? 'rotate-180' : ''} />
            </button>
          </div>

          <div className="flex items-center gap-4">
            {isPaidPro ? (
              <span className="bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/30 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1 select-none">
                <Crown size={11} />
                PRO
              </span>
            ) : trialStatus.isActive ? (
              <button
                type="button"
                onClick={() => onNavigate('billing', 'push')}
                className={`text-[10px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider border flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                  isLight
                    ? 'bg-[#eef6f0] hover:bg-[#dff0e3] border-[#129c47]/35'
                    : 'bg-[#2ece72]/15 hover:bg-[#2ece72]/25 border-[#2ece72]/35'
                }`}
              >
                <Crown size={11} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                <span className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}>
                  {t.dashboard.proTrialBadge || 'PRO Trial'} · {trialDaysText}
                </span>
              </button>
            ) : (
              <button 
                onClick={() => onNavigate('billing', 'push')}
                className="bg-[#ffe100]/15 hover:bg-[#ffe100]/25 border border-[#ffe100]/30 text-[#fff7a0] text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
              >
                {language === 'he' ? 'שדרג ל-PRO' : language === 'ar' ? 'الترقية إلى PRO' : 'Upgrade to PRO'}
              </button>
            )}
            
            <div className="h-8 w-[1px] bg-[#1a211b] mx-2"></div>
            
            <div 
              onClick={() => onNavigate('account-settings', 'push')}
              className="w-11 h-11 rounded-full overflow-hidden bg-[#2f372f] border-2 border-[#2ece72] shadow-md cursor-pointer active:scale-95 transition-all hover:opacity-85 select-none"
              title={(userProfile as any)?.fullName || userProfile?.name || 'User Profile'}
            >
              <img 
                alt="Profile" 
                src={getDefaultAvatarIcon(userProfile?.name, userProfile?.image)} 
                referrerPolicy="no-referrer" 
                className="w-full h-full object-cover" 
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }}
              />
            </div>
          </div>
        </header>

        {/* Configuration Header */}
        <div className="flex flex-col items-center mb-12 text-center select-none">
          <h2 className={`text-[40px] font-black leading-tight tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
            {t.settings.title}
          </h2>
          <span className="text-[#2ece72] font-black tracking-[0.2em] text-[10px] uppercase mt-1">
            {language === 'he' ? 'העדפות אישיות' : language === 'ar' ? 'التفضيلات الشخصية' : 'Configuration'}
          </span>
          <div className="w-12 h-1 bg-[#2ece72] rounded-full mt-4"></div>
        </div>

        {/* Active Subscription / 7-Day PRO Trial Banner for Desktop */}
        {!isPaidPro && trialStatus.isActive ? (
          <div 
            onClick={() => onNavigate('billing', 'none')}
            className={`max-w-7xl mx-auto mb-10 p-6 rounded-[2rem] border flex items-center justify-between cursor-pointer transition-all duration-300 hover:scale-[1.005] active:scale-[0.995] select-none ${
              isLight 
                ? 'bg-gradient-to-r from-[#eaf8ee] via-[#f2faf4] to-[#e4f6e8] border-[#129c47]/35 shadow-sm text-[#0f1811]' 
                : 'bg-[#122216] border-[#2ece72]/40 text-[#eef3ee]'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                isLight ? 'bg-white border border-[#129c47]/25' : 'bg-[#2ece72]/15 border border-[#2ece72]/30'
              }`}>
                <Crown size={28} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <span className={`block text-[10px] font-black uppercase tracking-wider ${
                  isLight ? 'text-[#129c47]' : 'text-[#2ece72]'
                }`}>
                  {t.dashboard.proTrialBadge || 'PRO Trial'} · {trialDaysText}
                </span>
                <span className={`block text-xl font-bold ${
                  isLight ? 'text-[#0f1811]' : 'text-white'
                }`}>
                  {t.dashboard.trialBannerTitle || '7-Day PRO Trial Active'} — {t.dashboard.trialBannerDesc || 'You have full PRO access & zero ads.'}
                </span>
              </div>
            </div>
            <button className={`px-6 py-3 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-lg ${
              isLight 
                ? 'bg-[#129c47] hover:bg-[#0e823a] text-white keep-white-ink shadow-[#129c47]/20' 
                : 'bg-[#2ece72] hover:bg-[#27b863] text-[#0a110b] shadow-[#2ece72]/20'
            }`}>
              {t.dashboard.trialSubscribeCta || 'Subscribe to PRO'}
            </button>
          </div>
        ) : !isPaidPro ? (
          <div 
            onClick={() => onNavigate('billing', 'none')}
            className={`max-w-7xl mx-auto mb-10 p-6 rounded-[2rem] border flex items-center justify-between cursor-pointer transition-all duration-300 hover:scale-[1.005] active:scale-[0.995] select-none ${
              isLight 
                ? 'bg-gradient-to-r from-[#f5ebf9] via-[#f0e2f5] to-[#e8daed] border-[#9b59b6]/30 shadow-md shadow-[#9b59b6]/10 text-[#6c2c8f]' 
                : 'bg-[#1e152d] border-[#9b59b6]/40 text-[#a569bd]'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                isLight ? 'bg-[#8e44ad]/15 border border-[#8e44ad]/20' : 'bg-[#9b59b6]/15'
              }`}>
                <Sparkles size={28} className={isLight ? 'text-[#8e44ad]' : 'text-[#a569bd]'} />
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <span className={`block text-[10px] font-black uppercase tracking-wider ${
                  isLight ? 'text-[#8e44ad] font-extrabold' : 'text-[#869486]'
                }`}>
                  {language === 'he' ? 'סטטוס מנוי נוכחי' : language === 'ar' ? 'حالة الاشتراك الحالية' : 'CURRENT SUBSCRIPTION STATUS'}
                </span>
                <span className={`block text-xl font-bold ${
                  isLight ? 'text-[#2c123d]' : 'text-white'
                }`}>
                  {language === 'he' 
                    ? 'מנוי FREE פעיל - שדרג ל-PRO כדי להסיר פרסומות ולפתוח פיצ׳רים מתקדמים' 
                    : language === 'ar' 
                      ? 'خطة مجانية نشطة - قم بالترقية إلى PRO لإزالة الإعلانات وفتح الميزات المتقدمة' 
                      : 'FREE Plan active - Upgrade to PRO to remove ads and unlock advanced tools'}
                </span>
              </div>
            </div>
            <button className={`px-6 py-3 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-lg ${
              isLight 
                ? 'bg-[#8e44ad] hover:bg-[#7d3c98] text-white keep-white-ink shadow-[#8e44ad]/25' 
                : 'bg-[#9b59b6] hover:bg-[#8e44ad] text-white shadow-[#9b59b6]/20'
            }`}>
              {language === 'he' ? 'שדרג ל-PRO' : language === 'ar' ? 'الترقية إلى PRO' : 'Upgrade to PRO'}
            </button>
          </div>
        ) : null}

        {/* Bento Grid Settings Workspace */}
        <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6 auto-rows-[240px]">
          {/* Account Settings (Orange - Span 2 Columns) */}
          <div 
            onClick={() => onNavigate('account-settings', 'push')}
            className="col-span-2 row-span-1 bg-[#e89300] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#ffb961]/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-2xl font-black text-[#563400] tracking-tight">{t.settings.account}</h3>
            </div>
            <div className="flex justify-center">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24 text-white drop-shadow-lg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm0 14c-2.03 0-4.43-1-5.5-2.28.31-1.34 2.85-2.22 5.5-2.22s5.19.88 5.5 2.22c-1.07 1.28-3.47 2.28-5.5 2.28z" />
              </svg>
            </div>
            <p className={`text-[#563400]/80 font-bold text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
              {language === 'he' ? 'עדכון פרטים אישיים' : language === 'ar' ? 'تحديث البيانات الشخصية والأمان وكلمات المرور' : 'Update personal details, security, and passwords'}
            </p>
          </div>

          {/* Suppliers & Services (Green) */}
          <div 
            onClick={() => onNavigate('suppliers-services', 'push')}
            className="bg-[#2ecc71] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#2ecc71]/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-black text-[#003919] leading-tight">{language === 'he' ? 'ספקים ושירותים' : language === 'ar' ? 'الموردون والخدمات' : 'Suppliers & Services'}</h3>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <Briefcase size={72} className="text-white drop-shadow-md" />
            </div>
          </div>

          {/* Integrations (Teal) */}
          <div 
            onClick={() => onNavigate('integrations', 'push')}
            className="bg-[#32c8a7] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#32c8a7]/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-black text-[#00382c] leading-tight">{language === 'he' ? 'אינטגרציות' : language === 'ar' ? 'الربط والتكامل' : 'Integrations'}</h3>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <Layers size={72} className="text-white drop-shadow-md" />
            </div>
          </div>

          {/* General (Red - Span 2 Rows) */}
          <div 
            onClick={() => onNavigate('general', 'push')}
            className="row-span-2 bg-[#e57373] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#e57373]/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-3xl font-black text-white tracking-tight">{language === 'he' ? 'כללי' : language === 'ar' ? 'عام' : 'General'}</h3>
              <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm shadow-inner">
                <Sliders size={20} className="text-white" />
              </div>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                className="flex items-center justify-center"
              >
                <Settings size={140} className="text-white filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)]" />
              </motion.div>
            </div>
            <p className={`text-white/90 text-xs font-bold leading-relaxed mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              {language === 'he' ? 'ביצועים מערכתיים, בקרות ערכות נושא והתנהגויות ליבה' : language === 'ar' ? 'أداء النظام، عناصر التحكم في السمات والسلوكيات الأساسية.' : 'System-wide preferences, theme controls, and core behaviors.'}
            </p>
          </div>

          {/* Notifications (Green) */}
          <div 
            onClick={() => onNavigate('notifications', 'push')}
            className="bg-[#2ecc71] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#2ecc71]/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-black text-[#003919] leading-tight">{language === 'he' ? 'התראות' : language === 'ar' ? 'الإشعارات' : 'Notifications'}</h3>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <Bell size={72} className="text-white drop-shadow-md" />
            </div>
          </div>

          {/* Advanced (Orange - Visible ONLY to yuvzohar@gmail.com) */}
          {isAuthorizedForAdvanced && (
            <div 
              onClick={() => onNavigate('advanced', 'push')}
              className="bg-[#ffb961] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-secondary/20 active:scale-[0.98]"
            >
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-black text-[#472a00] leading-tight">{language === 'he' ? 'מתקדם' : language === 'ar' ? 'خيارات متقدمة' : 'Advanced'}</h3>
              </div>
              <div className="flex justify-center flex-1 items-center">
                <Sparkles size={72} className="text-white drop-shadow-md" />
              </div>
            </div>
          )}

          {/* Language (Teal - Expands to col-span-2 when Advanced is hidden) */}
          <div 
            onClick={() => onNavigate('language-settings', 'push')}
            className={`${isAuthorizedForAdvanced ? '' : 'col-span-2'} bg-[#58e5c2] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-tertiary/20 active:scale-[0.98]`}
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-black text-[#00382c] leading-tight">{t.settings.language}</h3>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <Globe size={72} className="text-white drop-shadow-md" />
            </div>
          </div>

          {/* Support (Green - Span 2 Columns) */}
          <div 
            onClick={() => onNavigate('support', 'push')}
            className="col-span-2 bg-[#48c78e] rounded-[2rem] p-8 flex items-center justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#48c78e]/20 active:scale-[0.98]"
          >
            <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
              <h3 className="text-3xl font-black text-white tracking-tight">{language === 'he' ? 'תמיכה' : language === 'ar' ? 'الدعم الفني' : 'Support'}</h3>
              <p className="text-white/80 font-bold mt-2">{language === 'he' ? 'גישה למרכז העזרה, צ\'אט חי ותיעוד' : language === 'ar' ? 'الوصول إلى مركز المساعدة والدردشة المباشرة والتوثيق' : 'Access help center, live chat, and documentation'}</p>
            </div>
            <div className="w-32 h-32 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-md flex-shrink-0">
              <MessagesSquare size={64} className="text-white" />
            </div>
          </div>

          {/* About (Teal) */}
          <div 
            onClick={() => onNavigate('about', 'push')}
            className="bg-[#32c8a7] rounded-[2rem] p-8 flex flex-col justify-between group cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-tertiary/20 active:scale-[0.98]"
          >
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-black text-[#00382c] leading-tight">{language === 'he' ? 'אודותינו' : language === 'ar' ? 'حول التطبيق' : 'About'}</h3>
            </div>
            <div className="flex justify-center flex-1 items-center">
              <Info size={72} className="text-white drop-shadow-md" />
            </div>
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="fixed -bottom-32 -right-32 w-96 h-96 bg-[#2ecc71]/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="fixed -top-32 -left-32 w-96 h-96 bg-[#ffb961]/5 rounded-full blur-[100px] pointer-events-none"></div>
      </div>
    </>
  );
}

// Helper to determine whether a solid background hex needs dark ink for WCAG AA >= 4.5:1 contrast
function needsDarkText(hex?: string): boolean {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return false;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  return lum > 0.24;
}

export function BentoTile({ 
  color, 
  variant = 'solid',
  title, 
  subtitle, 
  icon, 
  iconTone = 'green',
  stat, 
  badge, 
  onClick, 
  className = "" 
}: { 
  color?: string; 
  variant?: 'neutral' | 'accent' | 'solid';
  iconTone?: 'amber' | 'emerald' | 'rose' | 'purple' | 'green';
  title: string; 
  subtitle?: string; 
  icon?: React.ReactNode; 
  stat?: string; 
  badge?: string; 
  onClick?: () => void; 
  className?: string; 
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';

  if (variant === 'neutral' || variant === 'accent') {
    const isAccent = variant === 'accent';
    const iconToneClasses = {
      amber: isLight
        ? 'bg-amber-50 text-amber-500 border border-amber-200/80'
        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
      emerald: isLight
        ? 'bg-teal-50 text-teal-600 border border-teal-200/80'
        : 'bg-teal-500/15 text-teal-400 border border-teal-500/30',
      rose: isLight
        ? 'bg-rose-50 text-rose-500 border border-rose-200/80'
        : 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
      purple: isLight
        ? 'bg-purple-50 text-purple-600 border border-purple-200/80'
        : 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
      green: isLight
        ? 'bg-[#eef6f0] text-[#129c47] border border-[#129c47]/20'
        : 'bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/25',
    }[iconTone];

    const badgeClasses = iconTone === 'rose'
      ? (isLight
          ? 'bg-rose-50 text-rose-600 border border-rose-200/80 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md'
          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md')
      : (isLight
          ? 'bg-[#129c47] text-white text-xs font-bold px-2.5 py-0.5 rounded-full'
          : 'bg-[#2ecc71] text-[#0e150f] text-xs font-bold px-2.5 py-0.5 rounded-full');

    const statClasses = iconTone === 'amber'
      ? (isLight
          ? 'bg-amber-50 text-amber-600 border border-amber-200/80 text-[11px] font-bold px-2.5 py-0.5 rounded-full'
          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-bold px-2.5 py-0.5 rounded-full')
      : (isLight
          ? 'bg-[#f6f8f5] text-[#0f1811] border border-[#d1dbd2] text-xs font-bold px-2.5 py-1 rounded-lg'
          : 'bg-[#0e150f] text-[#eef3ee] border border-[#2a352c] text-xs font-bold px-2.5 py-1 rounded-lg');

    return (
      <button
        type="button"
        onClick={onClick}
        className={`p-5 rounded-2xl border transition-all active:scale-[0.98] flex flex-col justify-between text-start cursor-pointer relative overflow-hidden group min-h-[132px] w-full ${
          isAccent
            ? (isLight
                ? 'bg-[#eef6f0] border-[#129c47]/40 hover:border-[#129c47] text-[#0f1811] shadow-sm'
                : 'bg-[#142519] border-[#2ecc71]/40 hover:border-[#2ecc71] text-[#eef3ee] shadow-lg')
            : (isLight
                ? 'bg-white border-[#e5ebe5] hover:border-[#129c47] text-[#0f1811] shadow-sm hover:shadow-md'
                : 'bg-[#161d17] border-[#2a352c] hover:border-[#2ecc71]/70 text-[#eef3ee] shadow-lg')
        } ${className}`}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${iconToneClasses}`}>
            {icon}
          </div>
          {badge && (
            <span className={badgeClasses}>
              {badge}
            </span>
          )}
          {!badge && stat && (
            <span className={statClasses}>
              {stat}
            </span>
          )}
        </div>
        <div>
          <h4 className={`text-base font-extrabold tracking-tight leading-snug ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
            {title}
          </h4>
          {subtitle && (
            <p className={`text-xs font-semibold mt-0.5 line-clamp-1 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
              {subtitle}
            </p>
          )}
        </div>
      </button>
    );
  }

  // Solid legacy variant (used by ToolsAIScreen): guarantee WCAG AA >= 4.5:1 ink contrast
  const useDarkInk = needsDarkText(color);
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: color }} 
      className={`p-5 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex flex-col justify-between text-start cursor-pointer relative overflow-hidden group min-h-[132px] w-full ${className}`}
    >
      {badge && (
        <span className={`absolute top-3 end-3 text-xs font-bold px-2.5 py-0.5 rounded-full shadow-sm ${
          useDarkInk ? 'bg-black/15 text-[#0f1811]' : 'bg-black/25 text-white'
        }`}>
          {badge}
        </span>
      )}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
          useDarkInk ? 'bg-black/10 text-[#0f1811]' : 'bg-white/20 text-white'
        }`}>
          {icon}
        </div>
        {stat && (
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
            useDarkInk ? 'bg-black/15 text-[#0f1811]' : 'bg-black/25 text-white'
          }`}>
            {stat}
          </span>
        )}
      </div>
      <div>
        <h4 className={`text-base font-extrabold tracking-tight leading-snug ${useDarkInk ? '!text-[#0f1811]' : '!text-white'}`}>
          {title}
        </h4>
        {subtitle && (
          <p className={`text-xs font-semibold mt-0.5 line-clamp-1 ${useDarkInk ? '!text-[#1b291d]' : '!text-white/90'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </button>
  );
}

export function MaintenanceItem({
  title,
  desc,
  dateStr,
  icon,
  onClick
}: {
  title: string;
  desc: string;
  dateStr?: string;
  icon?: React.ReactNode;
  overdue?: boolean;
  overdueLabel?: string;
  onClick?: () => void;
  key?: React.Key;
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full min-h-[64px] p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] ${
        isLight
          ? 'bg-white border-[#e2e8e2] hover:bg-[#f6f8f5] text-[#0f1811] shadow-sm'
          : 'bg-[#161d17] border-[#2a352c] hover:bg-[#1d271f] text-white'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
          isLight
            ? 'bg-[#f4f6f4] border-[#e5ebe5] text-[#129c47]'
            : 'bg-[#1a211b] border-[#2a352c] text-[#2ecc71]'
        }`}>
          {icon || <Construction size={20} />}
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold truncate">{title}</h4>
          <p className={`text-xs mt-0.5 truncate ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
            {desc}
            {dateStr ? (
              <>
                {' • '}
                <span className={isLight ? 'text-amber-500 font-bold' : 'text-amber-400 font-bold'}>
                  {dateStr}
                </span>
              </>
            ) : null}
          </p>
        </div>
      </div>
      <ChevronRight size={18} className={`shrink-0 rtl:rotate-180 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`} />
    </button>
  );
}

export function SettingsBentoTile({ color, title, icon, className = "", children, onClick }: { color: string, title: string, icon?: React.ReactNode, className?: string, children?: React.ReactNode, onClick?: () => void }) {
  const isRow = className.includes('flex-row');
  return (
    <div 
      onClick={onClick}
      style={{ backgroundColor: color }} 
      className={`p-6 rounded-2xl shadow-xl active:scale-95 transition-all flex flex-col cursor-pointer ${className}`}
    >
      <h4 className={`text-white text-lg font-extrabold ${isRow ? 'mr-0' : 'mb-4'}`}>{title}</h4>
      <div className={`flex items-center justify-center text-white ${isRow ? 'flex-none ml-auto' : 'flex-1'}`}>
        {icon}
      </div>
      {children}
    </div>
  );
}

// --- Integrations Screen ---

