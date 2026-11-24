import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, Wifi, RefreshCw, X } from 'lucide-react';

interface OfflineNotificationBannerProps {
  language?: string;
  isLight?: boolean;
  playBipSound?: () => void;
  offsetTop?: number;
}

export function OfflineNotificationBanner({
  language = 'en',
  isLight = false,
  playBipSound,
  offsetTop = 0
}: OfflineNotificationBannerProps) {
  const [isOffline, setIsOffline] = useState(false);
  const [showRestored, setShowRestored] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check initial online status
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
      setIsDismissed(false);
    }

    const handleOffline = () => {
      setIsOffline(true);
      setShowRestored(false);
      setIsDismissed(false);
      try {
        playBipSound?.();
      } catch (e) {
        console.error(e);
      }
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowRestored(true);
      const timer = setTimeout(() => {
        setShowRestored(false);
      }, 3500);
      return () => clearTimeout(timer);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [playBipSound]);

  const handleManualCheck = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      if (navigator.onLine) {
        setIsOffline(false);
        setShowRestored(true);
        setTimeout(() => setShowRestored(false), 3500);
      }
    }, 600);
  };

  const isHebrew = language === 'he';

  return (
    <AnimatePresence>
      {isOffline && !isDismissed && (
        <motion.div key="offlinenotificationbanner-motion-div-l78"
          id="offline-notification-banner"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 120 }}
          className="fixed left-0 right-0 w-full bg-gradient-to-r from-rose-600 via-[#ee5253] to-orange-500 text-white border-b border-rose-700/30 shadow-xl z-[10008] select-none"
          style={{ top: `${offsetTop}px` }}
          dir={isHebrew ? 'rtl' : 'ltr'}
        >
          <div className="w-full max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex-shrink-0 w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center text-white shadow-inner">
                <WifiOff size={15} className="animate-pulse" />
              </div>
              <div className="font-extrabold text-xs sm:text-sm tracking-tight text-white flex-1 min-w-0 flex flex-wrap items-center gap-x-2">
                <span className="bg-white/25 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                  {isHebrew ? 'מנותק מהרשת' : 'OFFLINE'}
                </span>
                <span className="font-black text-white">
                  {isHebrew ? 'אין חיבור לאינטרנט' : 'No Internet Connection'}
                </span>
                <span className="opacity-80 font-medium hidden sm:inline">—</span>
                <span className="opacity-90 font-medium text-[11px] sm:text-xs truncate max-w-[240px] md:max-w-[650px]">
                  {isHebrew
                    ? 'המכשיר שלך מנותק מהרשת. אנא נסה שוב כאשר החיבור יחודש.'
                    : 'Your device is currently disconnected. Please try again once internet connection is restored.'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                id="offline-retry-btn"
                onClick={handleManualCheck}
                disabled={isChecking}
                className="bg-white hover:bg-slate-100 text-rose-600 text-[10px] sm:text-xs font-black px-3 py-1.5 rounded-lg shadow-sm transition-all hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw size={12} className={isChecking ? 'animate-spin' : ''} />
                <span>{isHebrew ? 'בדוק חיבור' : 'Retry'}</span>
              </button>
              <button
                id="offline-dismiss-btn"
                onClick={() => setIsDismissed(true)}
                className="text-white/80 hover:text-white hover:bg-white/15 p-1.5 rounded-xl active:scale-90 transition-all cursor-pointer flex-shrink-0"
                aria-label="Dismiss offline banner"
                title={isHebrew ? 'סגור התראה' : 'Dismiss'}
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {showRestored && (
        <motion.div key="offlinenotificationbanner-motion-div-l134"
          id="online-restored-notification-banner"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 120 }}
          className="fixed left-0 right-0 w-full bg-gradient-to-r from-emerald-600 via-[#10b981] to-teal-600 text-white border-b border-emerald-700/30 shadow-xl z-[10008] select-none"
          style={{ top: `${offsetTop}px` }}
          dir={isHebrew ? 'rtl' : 'ltr'}
        >
          <div className="w-full max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center text-white">
                <Wifi size={15} />
              </div>
              <div className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-2">
                <span className="bg-white/25 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                  {isHebrew ? 'מחובר' : 'ONLINE'}
                </span>
                <span className="font-black text-white">
                  {isHebrew ? 'החיבור לאינטרנט חודש בהצלחה!' : 'Internet connection restored!'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowRestored(false)}
              className="text-white/80 hover:text-white hover:bg-white/15 p-1.5 rounded-xl active:scale-90 transition-all cursor-pointer"
              aria-label="Dismiss banner"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
