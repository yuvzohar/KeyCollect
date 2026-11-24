import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { saveUserProfile } from '../lib/firestoreService';
import { UserProfile } from '../types';

interface MobileAppNotificationBannerProps {
  userId?: string | null;
  isGuest?: boolean;
  isAuthenticated?: boolean;
  isLight?: boolean;
  language?: string;
  playBipSound?: () => void;
  offsetTop?: number;
  currentScreen?: string;
  userProfile?: UserProfile | null;
  onDismissed?: () => void;
}

const mobileNotifTranslations: Record<string, string> = {
  en: 'PropertyGenius is also available to download on your mobile device!',
  he: 'PropertyGenius זמינה להורדה גם במכשיר הנייד שלך!',
  ru: 'PropertyGenius также доступно для скачивания на мобильном устройстве!',
  fr: 'PropertyGenius est également disponible en téléchargement sur votre appareil mobile !',
  zh: 'PropertyGenius 现已支持在移动设备上下载使用！'
};

export function MobileAppNotificationBanner({
  userId,
  isGuest,
  isAuthenticated,
  isLight,
  language = 'en',
  playBipSound,
  offsetTop = 0,
  currentScreen,
  userProfile,
  onDismissed
}: MobileAppNotificationBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Never show to guest users - only for registered users after first-time signup
    if (isGuest) {
      setIsVisible(false);
      return;
    }

    // Must be an authenticated user with a valid ID
    if (!isAuthenticated || !userId) {
      setIsVisible(false);
      return;
    }

    // Never show on auth/signin/signup or splash screen
    if (currentScreen === 'auth' || currentScreen === 'splash') {
      setIsVisible(false);
      return;
    }

    const seenKey = `pg_android_promo_seen_${userId}`;
    const legacyKey = `pg_mobile_app_download_notif_${userId}`;
    const eligibleKey = `pg_eligible_for_android_promo_${userId}`;
    const justSignedUpKey = `pg_just_signed_up_${userId}`;

    // Has this user already seen the promo banner before?
    const alreadyShown = 
      safeLocalStorageGetItem(seenKey) === 'true' || 
      safeLocalStorageGetItem(legacyKey) === 'true' ||
      userProfile?.androidPromoShown === true;

    if (alreadyShown) {
      setIsVisible(false);
      return;
    }

    // Must only be shown after the user signed up to the app for the first time
    const isFirstTimeSignup = 
      safeLocalStorageGetItem(eligibleKey) === 'true' ||
      safeLocalStorageGetItem(justSignedUpKey) === 'true' ||
      (userProfile !== undefined && userProfile !== null && userProfile.androidPromoShown === false);

    if (!isFirstTimeSignup) {
      // Existing user logging in - do not show
      setIsVisible(false);
      return;
    }

    // Trigger in-app local notification banner for newly registered users (1 time only)
    const timer = setTimeout(() => {
      setIsVisible(true);

      // Immediately record that this 1-time promo has been presented so it never shows again
      safeLocalStorageSetItem(seenKey, 'true');
      safeLocalStorageSetItem(legacyKey, 'true');
      safeLocalStorageRemoveItem(eligibleKey);
      safeLocalStorageRemoveItem(justSignedUpKey);

      if (userId) {
        saveUserProfile(userId, { androidPromoShown: true }).catch(() => {});
      }
      onDismissed?.();

      if (playBipSound) {
        try {
          playBipSound();
        } catch {
          // audio play might be blocked before first interaction
        }
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [isAuthenticated, userId, isGuest, currentScreen, playBipSound, userProfile, onDismissed]);

  const markBannerAsHandled = () => {
    if (userId) {
      safeLocalStorageSetItem(`pg_android_promo_seen_${userId}`, 'true');
      safeLocalStorageSetItem(`pg_mobile_app_download_notif_${userId}`, 'true');
      safeLocalStorageRemoveItem(`pg_eligible_for_android_promo_${userId}`);
      safeLocalStorageRemoveItem(`pg_just_signed_up_${userId}`);
      saveUserProfile(userId, { androidPromoShown: true }).catch(() => {});
    }
    setIsVisible(false);
    onDismissed?.();
  };

  const handleDismiss = () => {
    markBannerAsHandled();
  };

  const handleStoreClick = (url: string) => {
    markBannerAsHandled();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!isVisible) return null;

  const descText = mobileNotifTranslations[language] || mobileNotifTranslations.en;
  const isRTL = language === 'he';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside key="mobileappnotificationbanner-motion-aside-l102"
          id="mobile-app-download-notification"
          aria-label="Mobile app download notification"
          dir={isRTL ? 'rtl' : 'ltr'}
          initial={{ y: -70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -70, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 120 }}
          className="fixed left-0 right-0 w-full bg-gradient-to-r from-rose-600 via-[#ee5253] to-orange-500 text-white border-b border-rose-700/20 shadow-xl z-[10004] select-none"
          style={{ top: `${offsetTop}px` }}
        >
          <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
            {/* Start side (Right in RTL, Left in LTR): App Icon + Logo */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
              {/* App Icon (favicon) */}
              <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 p-0.5 flex items-center justify-center shadow-sm">
                <img
                  src="/favicon.png"
                  alt="PropertyGenius Icon"
                  className="w-full h-full object-contain rounded-full"
                  onError={(e) => {
                    e.currentTarget.src = '/favicon.svg';
                  }}
                />
              </div>

              {/* Logo */}
              <img
                src="/logo.svg"
                alt="PropertyGenius Logo"
                className="h-3.5 sm:h-4 md:h-5 w-auto object-contain shrink-0"
                onError={(e) => {
                  e.currentTarget.src = '/logo.png';
                }}
              />
            </div>

            {/* Center: Description text */}
            <div className="text-center px-2 min-w-0">
              <span className="font-bold text-[11px] sm:text-xs md:text-sm text-white tracking-tight leading-snug opacity-95 line-clamp-1 sm:line-clamp-none inline-block">
                {descText}
              </span>
            </div>

            {/* End side (Left in RTL, Right in LTR): Google Play button + Dismiss X button */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Android Store Button */}
              <button
                id="btn-download-google-play"
                type="button"
                onClick={() => handleStoreClick('https://play.google.com/store/apps/details?id=com.propertygenius.app')}
                className="group relative cursor-pointer hover:opacity-95 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-white/40 rounded-lg"
                title={isRTL ? "הורד מ-Google Play" : "Get it on Google Play"}
                aria-label={isRTL ? "הורד מ-Google Play" : "Get it on Google Play"}
              >
                <img
                  src="/google_play.png"
                  alt="Google Play"
                  className="h-6 sm:h-7 md:h-8 w-auto object-contain rounded shadow-sm border border-white/20 group-hover:border-white/50 transition-colors"
                  onError={(e) => {
                    e.currentTarget.src = '/google_play.svg';
                  }}
                />
              </button>

              {/* Dismiss Button (leftmost in RTL, rightmost in LTR) */}
              <button
                id="btn-dismiss-mobile-app-notification"
                type="button"
                onClick={handleDismiss}
                className="text-white/80 hover:text-white hover:bg-white/20 p-1 sm:p-1.5 rounded-lg sm:rounded-xl active:scale-90 transition-all cursor-pointer flex-shrink-0 flex items-center justify-center"
                aria-label={isRTL ? "סגור הודעה" : "Dismiss Notification"}
                title={isRTL ? "סגור" : "Dismiss"}
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
