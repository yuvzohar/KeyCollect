import React from 'react';
import { useLanguage } from '../lib/LanguageContext';

export const KEYCOLLECT_ICON_SRC = '/assets/aistudio/app-icon_91392580.png';
export const KEYCOLLECT_LOGO_DARK_SRC = '/assets/aistudio/keycollect-logo-dark_fc6a8191.png';
export const KEYCOLLECT_LOGO_LIGHT_SRC = '/keycollect-logo-light.png';

/**
 * KeyCollect Logo Mark (3 overlapping houses icon).
 * Renders the attached KeyCollect app icon mark cleanly across both dark and light themes.
 */
export function AppLogo({
  size = 140,
  showBg = false,
  className = '',
  isCircle = false,
}: {
  size?: number;
  showBg?: boolean;
  className?: string;
  isCircle?: boolean;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isCircle ? 'rounded-full' : 'rounded-2xl'
      } ${showBg ? 'bg-white/95 p-1.5 shadow-sm' : ''} ${className}`}
    >
      <img
        src={KEYCOLLECT_ICON_SRC}
        alt="KeyCollect"
        width={size}
        height={size}
        className={`w-full h-full object-contain ${isCircle ? 'rounded-full' : ''}`}
        draggable={false}
      />
    </div>
  );
}

/**
 * Theme-aware KeyCollect full horizontal logo (houses mark + KeyCollect wordmark).
 * Uses the attached dark-mode PNG in dark mode and the matching navy-text light-mode PNG in light mode.
 * Frames the exact visible graphic bounds (1199x204 at offset 0,142 inside 1486x480) for crisp alignment.
 */
export function AppWordmark({
  height = 36,
  forceTheme,
  className = '',
}: {
  height?: number;
  forceTheme?: 'dark' | 'light';
  className?: string;
}) {
  const { theme } = useLanguage();
  const activeTheme = forceTheme ?? theme;
  const src = activeTheme === 'light' ? KEYCOLLECT_LOGO_LIGHT_SRC : KEYCOLLECT_LOGO_DARK_SRC;
  const width = Math.round(height * (1199 / 204));

  return (
    <span
      dir="ltr"
      style={{ width, height }}
      className={`relative inline-block overflow-hidden select-none shrink-0 align-middle ${className}`}
      aria-label="KeyCollect"
    >
      <img
        src={src}
        alt="KeyCollect"
        draggable={false}
        className="absolute max-w-none pointer-events-none"
        style={{
          width: `${(1486 / 1199) * 100}%`,
          height: `${(480 / 204) * 100}%`,
          left: '0%',
          top: `${-(142 / 204) * 100}%`,
        }}
      />
    </span>
  );
}
