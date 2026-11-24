import React from 'react';
import { ExternalLink, Smartphone, Globe, QrCode } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

interface CrossPromotionCardProps {
  className?: string;
  variant?: 'default' | 'compact';
}

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.propertygenius.app';
const WEBSITE_URL = 'https://property-genius.co/';

export function CrossPromotionCard({ className = '', variant = 'default' }: CrossPromotionCardProps) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isRTL = language === 'he';

  const t = {
    appTitle: {
      en: 'Get PropertyGenius for Android',
      he: 'הורידו את PropertyGenius לאנדרואיד',
      ru: 'PropertyGenius для Android',
      fr: 'PropertyGenius pour Android',
      zh: '下载 PropertyGenius Android 版'
    }[language] || 'Get PropertyGenius for Android',

    appSubtitle: {
      en: 'Scan the QR code with your Android phone or click to install directly from Google Play.',
      he: 'סרקו את קוד ה-QR באמצעות הנייד או לחצו להתקנה ישירה מ-Google Play.',
      ru: 'Отсканируйте QR-код на телефоне или нажмите для установки из Google Play.',
      fr: 'Scannez le code QR avec votre téléphone ou cliquez pour installer depuis Google Play.',
      zh: '使用 Android 手机扫描二维码或点击直接从 Google Play 安装。'
    }[language] || 'Scan the QR code with your Android phone or click to install directly from Google Play.',

    scanBadge: {
      en: 'Scan to Install',
      he: 'סריקה להתקנה',
      ru: 'Сканировать для установки',
      fr: 'Scanner pour installer',
      zh: '扫码安装'
    }[language] || 'Scan to Install',

    webTitle: {
      en: 'Explore our official website',
      he: 'בקרו באתר הרשמי שלנו',
      ru: 'Посетите наш официальный сайт',
      fr: 'Visitez notre site officiel',
      zh: '访问我们的官方网站'
    }[language] || 'Explore our official website',

    webDesc: {
      en: 'Discover updates, ecosystem insights, and real-estate management resources at:',
      he: 'גלו עדכונים, תובנות ומשאבים מתקדמים לניהול נדל״ן בכתובת:',
      ru: 'Узнайте больше об экосистеме и инструментах управления недвижимостью:',
      fr: "Découvrez les mises à jour et ressources de gestion immobilière sur :",
      zh: '在以下网址了解最新动态与房地产管理资源：'
    }[language] || 'Discover updates, ecosystem insights, and real-estate management resources at:'
  };

  return (
    <div
      id="propertygenius-cross-promotion"
      className={`rounded-3xl border transition-all overflow-hidden ${
        isLight
          ? 'bg-white border-[#d1dbd2] shadow-sm'
          : 'bg-[#121a14] border-[#2ece72]/30 shadow-md'
      } ${className}`}
    >
      {/* 1. TOP SECTION: ANDROID APP PROMOTION */}
      <div className="p-5 sm:p-6 md:p-7">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Smartphone size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t.appTitle}
              </h3>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Google Play
              </span>
            </div>
            <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {t.appSubtitle}
            </p>
          </div>
        </div>

        {/* QR Code and Play Store Badge Container */}
        <div className={`mt-5 p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-5 ${
          isLight
            ? 'bg-[#f7faf7] border-[#e2eae3]'
            : 'bg-[#111812] border-[#2ece72]/20'
        }`}>
          {/* QR Code Area with Scannable Border & Link */}
          <div className="flex flex-col items-center gap-2">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group block relative p-2 bg-white rounded-2xl shadow-sm border border-black/10 hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              title="Click or scan to open in Google Play Store"
            >
              <img
                src="/propertygenius_android_qr.png"
                alt="PropertyGenius Android Play Store QR Code"
                className="w-32 h-32 sm:w-36 sm:h-36 object-contain rounded-xl"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  // Fallback to SVG if PNG fails
                  e.currentTarget.src = '/propertygenius_android_qr.svg';
                }}
              />
            </a>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <QrCode size={13} />
              <span>{t.scanBadge}</span>
            </div>
          </div>

          {/* Next to QR Code: Android Play Store Logo & Direct Action */}
          <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-start gap-3 w-full sm:w-auto">
            <div className="space-y-1">
              <span className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
                {isRTL ? 'זמין כעת בחנות האפליקציות' : 'Available now on Google Play'}
              </span>
              <p className={`text-xs leading-relaxed max-w-sm ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {isRTL
                  ? 'התקינו את האפליקציה ישירות למכשירכם ונהלו את כל הנכסים, השוכרים והתשלומים מכל מקום ובזמן אמת.'
                  : 'Install the native app directly on your Android device to manage properties, leases, and milestones on the go.'}
              </p>
            </div>

            {/* Clickable Android Play Store Badge */}
            <a
              id="btn-cross-promo-google-play"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block transition-transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              title="Get it on Google Play"
            >
              <img
                src="/android-play-store.png"
                alt="Get it on Google Play"
                className="h-11 sm:h-12 w-auto object-contain rounded-xl shadow-md border border-white/10"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = '/android-play-store.svg';
                }}
              />
            </a>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className={`h-[1px] w-full ${isLight ? 'bg-[#e2eae3]' : 'bg-[#1e2920]'}`} />

      {/* 2. BOTTOM SECTION: OFFICIAL WEBSITE PROMOTION */}
      <div className={`p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 ${
        isLight ? 'bg-[#fbfcfb]' : 'bg-[#141d16]'
      }`}>
        <div className="flex items-center gap-3 min-w-0 text-center sm:text-start">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 hidden sm:flex">
            <Globe size={16} />
          </div>
          <div>
            <div className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>
              {t.webTitle}
            </div>
            <div className={`text-[11px] ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {t.webDesc}
            </div>
          </div>
        </div>

        {/* Website Link: www.property-genius.co */}
        <a
          id="link-cross-promo-website"
          href={WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all group shrink-0 border cursor-pointer ${
            isLight
              ? 'bg-[#129c47] hover:bg-[#0e823a] text-white border-transparent shadow-sm hover:shadow'
              : 'bg-[#129c47] hover:bg-[#16aa4f] text-white border-transparent shadow-sm hover:shadow'
          }`}
          title="Visit www.property-genius.co in a new tab"
        >
          <span>www.property-genius.co</span>
          <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>
    </div>
  );
}
