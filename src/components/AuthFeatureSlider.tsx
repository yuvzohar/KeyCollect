import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Home,
  ListChecks,
  Users,
  Plug,
  AlarmClock,
  CalendarCheck2,
  BellRing,
  Repeat,
  Wallet,
  TrendingUp,
  FileSpreadsheet,
  Palette,
  FolderOpen,
  MailCheck,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { PropertyLifecycleConstellation } from './PropertyLifecycleConstellation';

import lifecycleImg from '../assets/images/keycollect_slide_lifecycle_1795616573953.jpg';
import alertsImg from '../assets/images/keycollect_slide_alerts_1795616573062.jpg';
import financialsImg from '../assets/images/keycollect_slide_financials_1795616575484.jpg';
import toolsImg from '../assets/images/keycollect_slide_tools_1795616576152.jpg';

const SLIDE_INTERVAL_MS = 5000;
const FIRST_SLIDE_TOTAL_MS = SLIDE_INTERVAL_MS * 2;
const SLIDE_TRANSITION_S = 0.55;

interface SlideMediaConfig {
  id: string;
  image: string;
  icons: [
    React.ComponentType<{ size?: number; className?: string }>,
    React.ComponentType<{ size?: number; className?: string }>,
    React.ComponentType<{ size?: number; className?: string }>,
    React.ComponentType<{ size?: number; className?: string }>
  ];
}

const SLIDE_MEDIA: SlideMediaConfig[] = [
  {
    id: 'lifecycle',
    image: lifecycleImg,
    icons: [Home, ListChecks, Users, Plug],
  },
  {
    id: 'alerts',
    image: alertsImg,
    icons: [AlarmClock, CalendarCheck2, BellRing, Repeat],
  },
  {
    id: 'financials',
    image: financialsImg,
    icons: [Wallet, TrendingUp, AlarmClock, FileSpreadsheet],
  },
  {
    id: 'tools',
    image: toolsImg,
    icons: [Palette, FolderOpen, MailCheck, Calculator],
  },
];

const FALLBACK_SLIDES: Array<{
  title: string;
  points: [string, string, string, string];
}> = [
  {
    title:
      'All-in-One Platform to Self-Manage Your Property Throughout Its Lifecycle',
    points: [
      'Organize your properties inventory in one place',
      'Optimize short & long-term management with AI',
      'One place for managing your tenants and vendors',
      'Seamlessly integrates with leading booking platforms',
    ],
  },
  {
    title: 'Never Miss a Task. Set Smart Alerts for Everyday Management',
    points: [
      'Stay ahead of tenants, bills & tasks deadlines',
      'Track Plan, Work, and Ready lifecycle milestones effortlessly',
      'Get timely reminders for lease renewals and guest check-ins',
      'Automate recurring maintenance and utility schedules',
    ],
  },
  {
    title: 'Stay on Top of Your Property’s Financial Performance',
    points: [
      'Income, expenses and balances',
      'Insights on your performance',
      'Alerts for unusual financial activity',
      'Export tax-ready P&L statements and expense breakdowns anytime',
    ],
  },
  {
    title: 'Smart Tools for Every Stage of Property Management',
    points: [
      'Visualize renovations instantly with AI interior design',
      'Store leases, receipts, and contracts in one Files Manager',
      'Scan invoices and sync expenses automatically from Gmail',
      'Model ROI, yield, and mortgage scenarios with built-in simulators',
    ],
  },
];

interface AuthFeatureSliderProps {
  compact?: boolean;
}

export function AuthFeatureSlider({ compact = false }: AuthFeatureSliderProps) {
  const { t, isRTL, theme } = useLanguage();
  const isLight = theme === 'light';
  const prefersReducedMotion = useReducedMotion();

  const slidesContent =
    t.auth.featureSlides && t.auth.featureSlides.length === SLIDE_MEDIA.length
      ? t.auth.featureSlides
      : FALLBACK_SLIDES;

  const [[activeIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [firstSlidePhase, setFirstSlidePhase] = useState<'constellation' | 'image'>('constellation');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);

  const totalSlides = SLIDE_MEDIA.length;

  const paginate = useCallback(
    (step: number) => {
      setSlideState(([prev]) => {
        const next = (prev + step + totalSlides) % totalSlides;
        return [next, step >= 0 ? 1 : -1];
      });
    },
    [totalSlides]
  );

  const goToIndex = useCallback((targetIndex: number) => {
    if (targetIndex === 0) {
      setFirstSlidePhase('constellation');
    }
    setSlideState(([prev]) => {
      if (targetIndex === prev) return [prev, 1];
      return [targetIndex, targetIndex > prev ? 1 : -1];
    });
  }, []);

  // Always start Slide #1 on the interactive 3D nodes constellation whenever returning to it
  useEffect(() => {
    if (activeIndex === 0) {
      setFirstSlidePhase('constellation');
    }
  }, [activeIndex]);

  // Slide #1 runs 10s total: 5s interactive 3D nodes constellation -> slide media only -> 5s original image.
  // Slides #2-#4 run 5s each as before.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (activeIndex === 0 && firstSlidePhase === 'constellation') {
        setFirstSlidePhase('image');
      } else {
        paginate(1);
      }
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, firstSlidePhase, paginate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) < 40) return;
    // Swiping left advances forward in LTR, backward in RTL
    const forward = isRTL ? deltaX > 0 : deltaX < 0;
    paginate(forward ? 1 : -1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      paginate(isRTL ? -1 : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      paginate(isRTL ? 1 : -1);
    }
  };

  const currentSlide = slidesContent[activeIndex] || FALLBACK_SLIDES[0];
  const currentMedia = SLIDE_MEDIA[activeIndex] || SLIDE_MEDIA[0];
  const hasImageError = Boolean(failedImages[currentMedia.id]);

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  const slideVariants = {
    enter: (custom: { dir: number; rtl: boolean; reduced: boolean }) => ({
      x: custom.reduced ? 0 : `${(custom.rtl ? -1 : 1) * custom.dir * 35}%`,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (custom: { dir: number; rtl: boolean; reduced: boolean }) => ({
      x: custom.reduced ? 0 : `${(custom.rtl ? 1 : -1) * custom.dir * 35}%`,
      opacity: 0,
    }),
  };

  const motionCustom = {
    dir: direction,
    rtl: isRTL,
    reduced: Boolean(prefersReducedMotion),
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label={t.auth.whatIsPropertyGenius || 'KeyCollect Features'}
      className={`w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2ecc71]/60 rounded-2xl ${
        compact ? '' : 'max-w-[600px] mx-auto'
      }`}
    >
      {/* Slide Viewport */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={motionCustom}>
          <motion.div
            key={currentMedia.id}
            custom={motionCustom}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: SLIDE_TRANSITION_S,
              ease: [0.25, 0.85, 0.3, 1],
            }}
            className="w-full flex flex-col gap-5 sm:gap-6"
          >
            {/* 1. Feature Title */}
            <div className={compact ? 'min-h-[60px] flex items-end' : 'min-h-[84px] lg:min-h-[96px] flex items-end'}>
              <h2
                className={`font-extrabold tracking-tight leading-[1.2] text-start [text-wrap:balance] ${
                  compact
                    ? 'text-lg sm:text-xl'
                    : 'text-2xl xl:text-[1.75rem]'
                } ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'}`}
              >
                {currentSlide.title}
              </h2>
            </div>

            {/* 2. Feature Image / 3D Nodes Animation Showcase */}
            <div
              className={`relative w-full aspect-[16/9] rounded-2xl overflow-hidden border transition-colors ${
                isLight
                  ? 'bg-[#eaf4ec] border-[#c8dacb] shadow-[0_12px_32px_-8px_rgba(18,60,30,0.14)]'
                  : 'bg-[#111a13] border-[#263829] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.55)]'
              }`}
            >
              {activeIndex === 0 ? (
                <AnimatePresence
                  mode="sync"
                  initial={false}
                  custom={{ dir: 1, rtl: isRTL, reduced: Boolean(prefersReducedMotion) }}
                >
                  {firstSlidePhase === 'constellation' ? (
                    <motion.div
                      key="lifecycle-constellation"
                      custom={{ dir: 1, rtl: isRTL, reduced: Boolean(prefersReducedMotion) }}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: SLIDE_TRANSITION_S,
                        ease: [0.25, 0.85, 0.3, 1],
                      }}
                      className="absolute inset-0 w-full h-full"
                    >
                      <PropertyLifecycleConstellation theme={theme} className="w-full h-full" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="lifecycle-image"
                      custom={{ dir: 1, rtl: isRTL, reduced: Boolean(prefersReducedMotion) }}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: SLIDE_TRANSITION_S,
                        ease: [0.25, 0.85, 0.3, 1],
                      }}
                      className="absolute inset-0 w-full h-full"
                    >
                      {!hasImageError ? (
                        <img
                          src={currentMedia.image}
                          alt={currentSlide.title}
                          referrerPolicy="no-referrer"
                          loading="eager"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [currentMedia.id]: true }))
                          }
                          className="w-full h-full object-cover select-none"
                          draggable={false}
                        />
                      ) : (
                        <div
                          className={`w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 ${
                            isLight
                              ? 'bg-gradient-to-br from-[#dcf0e1] to-[#c4e3cc] text-[#0f1811]'
                              : 'bg-gradient-to-br from-[#16281b] to-[#0e1911] text-[#eef3ee]'
                          }`}
                        >
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                              isLight
                                ? 'bg-white border-[#c8dacb] text-[#129c47]'
                                : 'bg-[#1c2e20] border-[#2c4431] text-[#2ecc71]'
                            }`}
                          >
                            <Building2 size={24} />
                          </div>
                          <p className="text-sm font-bold max-w-xs [text-wrap:balance]">
                            {currentSlide.title}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              ) : !hasImageError ? (
                <img
                  src={currentMedia.image}
                  alt={currentSlide.title}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [currentMedia.id]: true }))
                  }
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              ) : (
                <div
                  className={`w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 ${
                    isLight
                      ? 'bg-gradient-to-br from-[#dcf0e1] to-[#c4e3cc] text-[#0f1811]'
                      : 'bg-gradient-to-br from-[#16281b] to-[#0e1911] text-[#eef3ee]'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                      isLight
                        ? 'bg-white border-[#c8dacb] text-[#129c47]'
                        : 'bg-[#1c2e20] border-[#2c4431] text-[#2ecc71]'
                    }`}
                  >
                    <Building2 size={24} />
                  </div>
                  <p className="text-sm font-bold max-w-xs [text-wrap:balance]">
                    {currentSlide.title}
                  </p>
                </div>
              )}
            </div>

            {/* 3. Four Feature Description Points with Relevant Icons */}
            <ul
              className={`grid gap-3.5 sm:gap-4 ${
                compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {currentSlide.points.map((point, idx) => {
                const IconComponent = currentMedia.icons[idx] || Home;
                return (
                  <li
                    key={`${currentMedia.id}-point-${idx}`}
                    className="flex items-start gap-3 text-start"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center border transition-colors mt-0.5 ${
                        isLight
                          ? 'bg-white border-[#cfe0d2] text-[#129c47] shadow-xs'
                          : 'bg-[#18241a] border-[#2a3b2d] text-[#2ecc71]'
                      }`}
                    >
                      <IconComponent size={18} />
                    </div>
                    <span
                      className={`text-sm font-semibold leading-snug pt-1 ${
                        isLight ? 'text-[#1c2c20]' : 'text-[#d9e4da]'
                      }`}
                    >
                      {point}
                    </span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slider Controls Bar: Progress Indicators + Manual Prev/Next Buttons */}
      <div
        className={`mt-6 pt-4 border-t flex items-center justify-between gap-4 ${
          isLight ? 'border-[#cfe0d2]' : 'border-[#233226]'
        }`}
      >
        {/* Interactive Slide Indicators with 3s Progress Fill */}
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Feature slides"
        >
          {SLIDE_MEDIA.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${t.auth.goToSlide || 'Go to feature'} ${idx + 1}`}
                onClick={() => goToIndex(idx)}
                className={`relative h-2 rounded-full overflow-hidden transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2ecc71] ${
                  isActive ? 'w-10' : 'w-2.5 hover:opacity-80'
                } ${
                  isLight ? 'bg-[#c5dac9]' : 'bg-[#253629]'
                }`}
              >
                {isActive && (
                  <motion.span
                    key={`progress-${activeIndex}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: (activeIndex === 0 ? FIRST_SLIDE_TOTAL_MS : SLIDE_INTERVAL_MS) / 1000,
                      ease: 'linear',
                    }}
                    style={{
                      transformOrigin: isRTL ? 'right center' : 'left center',
                    }}
                    className={`absolute inset-0 rounded-full ${
                      isLight ? 'bg-[#129c47]' : 'bg-[#2ecc71]'
                    }`}
                  />
                )}
              </button>
            );
          })}
          <span
            className={`ms-2 text-xs font-bold tabular-nums ${
              isLight ? 'text-[#465748]' : 'text-[#8ea190]'
            }`}
          >
            {activeIndex + 1} / {totalSlides}
          </span>
        </div>

        {/* Manual Backward / Forward Navigation Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => paginate(-1)}
            aria-label={t.auth.previousSlide || 'Previous feature'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2ecc71] ${
              isLight
                ? 'bg-white border-[#cfe0d2] text-[#0f1811] hover:border-[#129c47] hover:bg-[#f2f9f3]'
                : 'bg-[#18241a] border-[#2a3b2d] text-[#eef3ee] hover:border-[#2ecc71] hover:bg-[#1f2f22]'
            }`}
          >
            <PrevIcon size={18} />
          </button>
          <button
            type="button"
            onClick={() => paginate(1)}
            aria-label={t.auth.nextSlide || 'Next feature'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2ecc71] ${
              isLight
                ? 'bg-white border-[#cfe0d2] text-[#0f1811] hover:border-[#129c47] hover:bg-[#f2f9f3]'
                : 'bg-[#18241a] border-[#2a3b2d] text-[#eef3ee] hover:border-[#2ecc71] hover:bg-[#1f2f22]'
            }`}
          >
            <NextIcon size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
