import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { Screen, TransitionDirection } from '../types';
import { AppLogo } from './AppLogo';
import { Navigation } from './LegacyHelpers';
import { APP_VERSION } from '../version';
import { CrossPromotionCard } from './CrossPromotionCard';

export function AboutScreen({ onNavigate }: { onNavigate: (s: Screen, d: TransitionDirection) => void }) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isRTL = language === 'he';

  return (
    <div className={`h-full overflow-y-auto pb-36 no-scrollbar transition-colors ${
      isLight ? 'bg-[#f4f7f4] text-[#0f1811]' : 'bg-[#0e150f] text-white'
    }`}>
      {/* HEADER */}
      <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${
        isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#1e2920]'
      } flex items-center justify-center px-6 z-50`}>
        <button 
          onClick={() => onNavigate('settings', 'push_back')}
          className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 text-[#2ECC71] rounded-full transition-colors active:scale-95 cursor-pointer ${
            isLight ? 'hover:bg-slate-100' : 'hover:bg-[#1a211b]'
          }`}
          aria-label={isRTL ? 'חזרה להגדרות' : 'Back to Settings'}
        >
          {isRTL ? <ArrowRight size={26} /> : <ArrowLeft size={26} />}
        </button>
        <div className="flex flex-col items-center">
          <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
            {isRTL ? 'אודות' : 'About'}
          </h1>
          <span className={`text-[10px] font-semibold uppercase tracking-widest text-center ${
            isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
          }`}>
            {isRTL ? 'מידע על האפליקציה והעומדים מאחוריה' : 'Details about Property Genius'}
          </span>
        </div>
      </header>

      <main className="mt-24 px-4 sm:px-6 max-w-xl mx-auto space-y-6 text-center">
        {/* APP ICON EMBLEM */}
        <div className="py-6 flex flex-col items-center justify-center space-y-4">
          <div className="filter drop-shadow-xl">
            <AppLogo size={108} />
          </div>
          <div>
            <h2 className={`text-2xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              Property Genius
            </h2>
            <span className="text-xs bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20 px-3 py-1 rounded-full font-bold mt-1 inline-block">
              Version {APP_VERSION}
            </span>
          </div>
        </div>

        {/* APP DESCRIPTION CARD / OUR MISSION PANEL */}
        <section className={`${
          isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#121a14] border-[#2ecc71]/10 shadow-xl text-white'
        } rounded-3xl border p-6 text-start space-y-3`}>
          <h3 className={`text-lg font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight border-b ${
            isLight ? 'border-gray-200' : 'border-[#3d4a3e]/20'
          } pb-2`}>
            {isRTL ? 'החזון שלנו' : 'Our Mission'}
          </h3>
          <p className={`text-sm ${isLight ? 'text-gray-700' : 'text-[#dce5da]'} leading-relaxed`}>
            {isRTL 
              ? 'PropertyGenius מסייעת לבעלי נכסים ולמשקיעים לנהל את הנכסים שלהם, לעקוב אחר הביצועים ולקבל החלטות נדל״ן חכמות יותר. כלי AI עוצמתיים מפשטים את ניתוח הנכסים, הניהול הפיננסי, התכנון והמשימות היומיומיות.'
              : 'PropertyGenius helps property owners and investors manage their properties, track performance, and make smarter real-estate decisions. Powerful AI tools simplify property analysis, financial management, planning, and everyday tasks.'}
          </p>
        </section>

        {/* CROSS PROMOTION: ANDROID APP & OFFICIAL WEBSITE */}
        <CrossPromotionCard />

        {/* PRIVACY PROMISE FOOTER */}
        <div className="py-6 space-y-2">
          <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {isRTL ? (
              <>
                עוצב ופותח על ידי{' '}
                <a 
                  href="https://www.codesuits.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-bold text-[#2ecc71] hover:underline transition-colors cursor-pointer"
                >
                  CodeSuits
                </a>
              </>
            ) : (
              <>
                Designed and powered by{' '}
                <a 
                  href="https://www.codesuits.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-bold text-[#2ecc71] hover:underline transition-colors cursor-pointer"
                >
                  CodeSuits
                </a>
              </>
            )}
          </p>
          <p className={`text-[10px] font-mono select-none uppercase tracking-widest ${
            isLight ? 'text-[#5a6b5c]' : 'text-[#4d5c4e]'
          }`}>
            © 2026 Property Genius Inc. All rights reserved.
          </p>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}
