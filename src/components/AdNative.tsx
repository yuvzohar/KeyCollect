import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { adService } from '../services/adService';
import { AdsterraUnit } from './AdsterraUnit';
import { useLanguage } from '../lib/LanguageContext';

interface AdNativeProps {
  variant?: 'property' | 'tenant' | 'task' | 'bill' | 'contact';
  onNavigate?: (screen: string, direction: string) => void;
}

export function AdNative({ variant = 'property', onNavigate }: AdNativeProps) {
  const { theme, t } = useLanguage();
  const isLight = theme === 'light';
  const [eligible, setEligible] = useState(() => adService.isAdEligible());

  useEffect(() => {
    const sync = () => {
      setEligible(adService.isAdEligible());
    };
    sync();
    const unsubscribe = adService.subscribe(sync);
    window.addEventListener('storage', sync);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (!eligible) return;
    adService.registerImpression('admob');
  }, [variant, eligible]);

  if (!eligible) return null;

  return (
    <motion.aside
      aria-label={t.common.adLabel || 'Ad'}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`my-4 w-full rounded-2xl border p-4 flex flex-col text-start transition-colors ${
        isLight
          ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#465748]'
          : 'bg-[#141b15] border-[#2a352c] text-[#98a899]'
      }`}
    >
      <div className="flex items-center justify-between mb-2.5">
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

      <div className="w-full min-h-[100px] flex items-center justify-center overflow-hidden">
        <AdsterraUnit
          itemCount={3}
          isPremium={false}
          onUpgradeClick={() => onNavigate && onNavigate('billing', 'push')}
        />
      </div>
    </motion.aside>
  );
}