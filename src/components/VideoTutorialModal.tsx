import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, RotateCcw, HelpCircle, FileText, Info } from 'lucide-react';

interface VideoTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: string;
  title?: string;
  subtitle?: string;
  videoUrl?: string;
}

export function VideoTutorialModal({ 
  isOpen, 
  onClose, 
  language = 'en',
  title,
  subtitle,
  videoUrl
}: VideoTutorialModalProps) {
  const [key, setKey] = useState(0); // Used to force reload the iframe for "Restart"

  if (!isOpen) return null;

  const isRTL = language === 'he';

  const defaultTitle = isRTL ? 'מדריך וידאו מודרך' : 'Guided Video Tutorial';
  const defaultSubtitle = isRTL ? 'למד כיצד לנהל את תיק הנכסים שלך' : 'Learn how to master your property portfolio';
  
  const defaultVideoUrl = "https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly&autoplay=1";
  
  let targetVideoUrl = videoUrl || defaultVideoUrl;
  if (targetVideoUrl && !targetVideoUrl.includes('autoplay=1')) {
    targetVideoUrl += targetVideoUrl.includes('?') ? '&autoplay=1' : '?autoplay=1';
  }

  const handleRestart = () => {
    setKey(prev => prev + 1);
  };

  return (
    <AnimatePresence>
      <div key="video-modal-portal" className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-10">
        {/* Backdrop overlay */}
        <motion.div
          key="video-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/85 backdrop-blur-md cursor-pointer"
        />

        {/* Modal content container */}
        <motion.div
          key="video-modal-dialog"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative w-full max-w-5xl bg-[#0e1410] border border-[#2ecc71]/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10"
        >
          {/* Header */}
          <div className={`p-5 border-b border-[#1d261f] flex items-center justify-between ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`flex items-center gap-2.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="w-9 h-9 bg-[#2ecc71]/10 rounded-xl flex items-center justify-center text-[#2ecc71]">
                <Play size={18} fill="#2ecc71" className="ml-0.5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight space-grotesk">
                  {title || defaultTitle}
                </h3>
                <p className="text-xs text-[#869486] font-semibold">
                  {subtitle || defaultSubtitle}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[#869486] hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all active:scale-95 cursor-pointer"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Video Iframe Container with 16:9 Aspect Ratio */}
          <div className="relative w-full aspect-video bg-[#050705] flex items-center justify-center">
            <iframe
              key={`video-iframe-${key}`}
              src={targetVideoUrl}
              title={title || "PropertyGenius - Add Milestone"}
              className="absolute inset-0 w-full h-full border-0"
              referrerPolicy="unsafe-url"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-scripts allow-forms allow-same-origin allow-presentation"
              allowFullScreen
            />
          </div>

          {/* Footer Controls & Tips */}
          <div className={`p-4 bg-[#090d09] border-t border-[#1d261f] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
            <div className={`flex items-center gap-2 text-[#869486] font-medium ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Info size={14} className="text-[#2ecc71] flex-shrink-0" />
              <span>
                {isRTL 
                  ? 'השתמש בלחצני הנגן המובנים למטה כדי להפעיל, להשהות, לשנות מהירות או לדלג בין שלבים.' 
                  : 'Use the player controls inside the video to pause, play, adjust speed, or skip between steps.'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={handleRestart}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer text-[13px]"
              >
                <RotateCcw size={14} />
                <span>{isRTL ? 'הפעל מחדש' : 'Restart'}</span>
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-black rounded-xl transition-all active:scale-95 cursor-pointer text-[13px]"
              >
                <span>{isRTL ? 'סגור' : 'Close'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
