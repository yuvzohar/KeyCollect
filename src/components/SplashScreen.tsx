import React from 'react';
import { AppLogo } from './AppLogo';
import { useLanguage } from '../lib/LanguageContext';

export function SplashScreen({ onEnter }: { onEnter: () => void }) {
  const { theme, t } = useLanguage();
  const isLight = theme === 'light';

  return (
    <div 
      onClick={onEnter}
      className={`h-full w-full overflow-y-auto no-scrollbar cursor-pointer selection:bg-[#2ecc71]/30 transition-colors duration-200 ${
        isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#eef3ee]'
      }`}
    >
      <div className="min-h-full flex flex-col justify-center px-6 py-6 sm:py-8">
        <div className="max-w-sm w-full mx-auto space-y-5">
          {/* Logo Section */}
          <div className="flex flex-col items-center text-center select-none">
            <div className="relative inline-block mb-3 select-none">
              <div className="absolute inset-0 bg-[#2ecc71]/15 rounded-3xl filter blur-xl scale-110 animate-pulse duration-[3000ms]"></div>
              <AppLogo size={64} className="w-[64px] h-[64px]" />
            </div>
            <h1 className={`text-3xl font-black tracking-tight lowercase ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              Property<span className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}>Genius</span>
            </h1>
            <p className={`mt-1.5 text-sm font-semibold tracking-wide ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
              {t.auth.tagline || 'Smart Property Management'}
            </p>
          </div>

          {/* Loading Indicator */}
          <div className="flex flex-col items-center justify-center pt-2">
            <div className={`px-5 py-2.5 rounded-full border flex items-center gap-2.5 shadow-sm transition-colors ${
              isLight 
                ? 'bg-white border-[#d1dbd2] text-[#465748]' 
                : 'bg-[#1a211b] border-[#2a352c] text-[#98a899]'
            }`}>
              <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isLight ? 'border-[#129c47]' : 'border-[#2ecc71]'}`}></div>
              <span className="text-xs font-semibold tracking-wide">
                {t.auth.loadingApp || 'Loading PropertyGenius...'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
