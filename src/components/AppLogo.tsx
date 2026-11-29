import React from 'react';
import { useLanguage } from '../lib/LanguageContext';

export const KEYCOLLECT_ICON_SRC = '/favicon-keycollect.png?v=2';
export const KEYCOLLECT_LOGO_DARK_SRC = '/keycollect-logo-dark.png?v=2';
export const KEYCOLLECT_LOGO_LIGHT_SRC = '/keycollect-logo-light.png?v=2';

export const KEYCOLLECT_LOGO_NATURAL_WIDTH = 1168;
export const KEYCOLLECT_LOGO_NATURAL_HEIGHT = 226;

/**
 * KeyCollect Logo Mark (keyring + 3 overlapping house tags icon).
 * Renders the new KeyCollect app icon mark cleanly across both dark and light themes.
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
 * Theme-aware KeyCollect full horizontal logo (keyring houses mark + KeyCollect wordmark).
 * Uses the transparent dark-mode PNG (white "Key") in dark mode and light-mode PNG (black "Key") in light mode.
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
  const width = Math.round(height * (KEYCOLLECT_LOGO_NATURAL_WIDTH / KEYCOLLECT_LOGO_NATURAL_HEIGHT));

  return (
    <span
      dir="ltr"
      style={{ width, height }}
      className={`relative inline-flex items-center justify-start select-none shrink-0 align-middle ${className}`}
      aria-label="KeyCollect"
    >
      <img
        src={src}
        alt="KeyCollect"
        width={width}
        height={height}
        draggable={false}
        className="w-full h-full object-contain object-left pointer-events-none"
      />
    </span>
  );
}
