import React, { useState, useEffect } from 'react';
import { AdSenseUnit } from './AdSenseUnit';
import { adService } from '../services/adService';
import { useLanguage } from '../lib/LanguageContext';

interface GuestAdCardProps {
  isLight?: boolean;
  className?: string;
}

export function GuestAdCard({ isLight: isLightProp, className = '' }: GuestAdCardProps) {
  const { theme, t } = useLanguage();
  const isLight = isLightProp !== undefined ? isLightProp : theme === 'light';
  const [eligible, setEligible] = useState(() => adService.isAdEligible());

  useEffect(() => {
    const sync = () => setEligible(adService.isAdEligible());
    sync();
    const unsubscribe = adService.subscribe(sync);
    return unsubscribe;
  }, []);

  if (!eligible) return null;

  return (
    <aside
      aria-label={t.common.adLabel || 'Ad'}
      className={`my-4 w-full rounded-2xl p-5 relative overflow-hidden transition-colors select-none border ${
        isLight
          ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#0f1811]'
          : 'bg-[#141b15] border-[#2a352c] text-[#eef3ee]'
      } ${className}`}
    >
      <div className="flex justify-between items-center mb-3">
        <span
          className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
            isLight
              ? 'bg-white border-[#d1dbd2] text-[#465748]'
              : 'bg-[#0e150f] border-[#2a352c] text-[#98a899]'
          }`}
        >
          {t.common.adLabel || 'Ad'}
        </span>
      </div>

      <div className="w-full overflow-hidden flex justify-center items-center min-h-[120px]">
        <AdSenseUnit
          publisherId="ca-pub-3856832684117355"
          slotId="6902850036"
          format="auto"
          responsive={true}
          style={{ display: 'block', width: '100%', minHeight: '100px' }}
        />
      </div>
    </aside>
  );
}
