import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight } from 'lucide-react';
import { DetectedEmail } from '../services/googleMailMcpService';
import { useLanguage } from '../lib/LanguageContext';

interface GoogleMailNotificationBannerProps {
  email: DetectedEmail | null;
  onClose: () => void;
  onAction: (email: DetectedEmail) => void;
  offsetTop?: number;
}

export function GoogleMailIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 6C2 4.89543 2.89543 4 4 4H6L12 9L18 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18V6Z" fill="#FFFFFF"/>
      <path d="M22 6L12 14L2 6" stroke="#EA4335" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 6V18C2 19.1046 2.89543 20 4 20H6V11L2 7.5V6Z" fill="#4285F4"/>
      <path d="M22 6V18C22 19.1046 21.1046 20 20 20H18V11L22 7.5V6Z" fill="#34A853"/>
      <path d="M6 11V20H18V11L12 15.5L6 11Z" fill="#FBBC05" fillOpacity="0.3"/>
      <path d="M6 20H18V18H6V20Z" fill="#34A853"/>
    </svg>
  );
}

export function GoogleMailNotificationBanner({
  email,
  onClose,
  onAction,
  offsetTop = 0
}: GoogleMailNotificationBannerProps) {
  const { language, isRTL } = useLanguage();
  const isHebrew = language === 'he';

  if (!email) return null;

  const isCase1 = email.type === 'payment_request';

  // Exact titles & subtitles as requested
  const title = isCase1 
    ? (isHebrew ? 'התקבל תשלום חדש' : 'New payment arrived') 
    : (isHebrew ? 'זוהה אישור תשלום' : 'Payment confirmation detected');

  const subtitle = isCase1
    ? (isHebrew 
        ? `התקבל תשלום מ-${email.source} על סך ${email.amount}. האם ברצונך להוסיף אותו לנכס קיים?` 
        : `Payment received from ${email.source} for ${email.amount}. Would you like to add it to an existing property?`)
    : (isHebrew 
        ? `התקבל אישור תשלום מ-${email.source} על סך ${email.amount}. האם ברצונך לעדכן אותו בנכס קיים?` 
        : `Payment confirmation received from ${email.source} for ${email.amount}. Would you like to update it to an existing property?`);

  const ctaText = (() => {
    switch (language) {
      case 'he': return 'צפה';
      case 'ru': return 'Просмотр';
      case 'fr': return 'Voir';
      case 'zh': return '查看';
      default: return 'View';
    }
  })();

  const badgeText = isCase1
    ? (isHebrew ? 'בקשת תשלום' : 'Payment Request')
    : (isHebrew ? 'אישור תשלום' : 'Confirmation');

  return (
    <AnimatePresence>
      <motion.aside
        id="gmail-notification-banner"
        aria-label="Gmail notification"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -60, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 120 }}
        style={{ top: `${offsetTop}px` }}
        className="fixed left-0 right-0 w-full bg-gradient-to-r from-rose-600 via-[#ee5253] to-orange-500 text-white border-b border-rose-700/30 shadow-2xl z-[10008] select-none"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div className="w-full max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 sm:gap-4">
          {/* Left section: Gmail Icon & Content */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white shadow-inner p-1">
              <GoogleMailIcon className="w-5 h-5" />
            </div>

            <div className="font-extrabold text-xs sm:text-sm tracking-tight text-white flex-1 min-w-0 flex flex-wrap items-center gap-x-2">
              <span className="bg-white/25 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                {badgeText}
              </span>
              <span className="font-black text-white">
                {title}
              </span>
              <span className="opacity-80 font-medium hidden sm:inline">—</span>
              <span className="opacity-95 font-medium text-[11px] sm:text-xs truncate max-w-[240px] md:max-w-[620px]">
                {subtitle}
              </span>
            </div>
          </div>

          {/* Right section: Action Button & Close */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => onAction(email)}
              className="bg-white hover:bg-slate-100 text-rose-600 text-xs font-black px-3.5 sm:px-4 py-1.5 rounded-lg shadow transition-all hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer flex items-center gap-1.5"
            >
              <span>{ctaText}</span>
              <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close notification"
              className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg active:scale-90 transition-all cursor-pointer"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
