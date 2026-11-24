import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Crown, Sparkles, Check, X, FileSpreadsheet, ArrowRight, ArrowLeft } from 'lucide-react';

interface ProCsvUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  language: string;
  theme: 'dark' | 'light';
  isRTL?: boolean;
}

const MODAL_STRINGS: Record<string, {
  badge: string;
  title: string;
  description: string;
  features: string[];
  upgradeBtn: string;
  cancelBtn: string;
}> = {
  en: {
    badge: 'PRO FEATURE',
    title: 'CSV Property Import is a PRO Feature',
    description: 'You have used your complimentary CSV import. Upgrade to PropertyGenius PRO to unlock unlimited automated CSV bulk imports, unlimited properties, and premium financial tools.',
    features: [
      'Unlimited property assets & portfolio scaling',
      'One-click spreadsheet & CSV bulk import',
      'CPA-aligned P&L analytics & financial exports',
      '100% ad-free experience across all devices'
    ],
    upgradeBtn: 'Upgrade to PRO',
    cancelBtn: 'Keep Free Plan'
  },
  he: {
    badge: 'תכונת PRO',
    title: 'ייבוא נכסים מקובץ CSV הינו תכונת PRO',
    description: 'ניצלת את ייבוא ה-CSV החינמי. שדרגו ל-PropertyGenius PRO כדי לפתוח ייבוא נכסים ללא הגבלה מקובצי CSV, ניהול פורטפוליו בלתי מוגבל וכלים פיננסיים מתקדמים.',
    features: [
      'ניהול נכסים ויחידות דיור ללא הגבלה',
      'ייבוא מהיר של נכסים מקובצי אקסל ו-CSV',
      'דוחות רווח והפסד (P&L) מקצועיים לרואה חשבון',
      'חוויית עבודה נקייה וחלקה ללא פרסומות'
    ],
    upgradeBtn: 'שדרג ל-PRO עכשיו',
    cancelBtn: 'המשך בתוכנית החינמית'
  },
  ru: {
    badge: 'ФУНКЦИЯ PRO',
    title: 'Импорт объектов из CSV — функция PRO',
    description: 'Вы использовали бесплатный пробный импорт CSV. Перейдите на тариф PropertyGenius PRO для неограниченного импорта CSV, неограниченного числа объектов и аналитики.',
    features: [
      'Неограниченное количество объектов недвижимости',
      'Импорт данных из файлов Excel и CSV в один клик',
      'Финансовые отчеты и аналитика доходов/расходов',
      '100% без рекламы на всех устройствах'
    ],
    upgradeBtn: 'Перейти на PRO',
    cancelBtn: 'Остаться на бесплатном тарифе'
  },
  fr: {
    badge: 'FONCTIONNALITÉ PRO',
    title: 'L\'importation par CSV est une fonction PRO',
    description: 'Vous avez utilisé votre importation CSV gratuite. Passez à PropertyGenius PRO pour débloquer les imports illimités par CSV, un portefeuille illimité et des outils avancés.',
    features: [
      'Gestion illimitée de biens immobiliers et unités',
      'Importation en un clic depuis vos tableurs CSV',
      'Analyses financières et rapports de rentabilité complets',
      'Expérience professionnelle 100% sans publicité'
    ],
    upgradeBtn: 'Passer à la formule PRO',
    cancelBtn: 'Garder la formule gratuite'
  },
  zh: {
    badge: 'PRO 专业版功能',
    title: 'CSV 房产导入为 PRO 专业版特权',
    description: '您已使用 1 次免费试用 CSV 导入。升级至 PropertyGenius PRO 专业版即可解锁无限制 CSV 批量导入、无限制房产管理以及高级财务盈亏报表。',
    features: [
      '无限制房产与资产全生命周期管理',
      '支持从 CSV 表格一键批量导入房产',
      '会计级财务盈亏分析与专业报表导出',
      '全平台 100% 纯净无广告专业体验'
    ],
    upgradeBtn: '立即升级至 PRO',
    cancelBtn: '保持使用免费版'
  },
  ar: {
    badge: 'ميزة PRO',
    title: 'استيراد العقارات من CSV هي ميزة PRO',
    description: 'لقد استنفدت عملية استيراد CSV المجانية. قم بالترقية إلى PropertyGenius PRO لفتح استيراد غير محدود لملفات CSV، وإدارة غير محدودة للعقارات، وأدوات مالية احترافية.',
    features: [
      'إدارة أصول عقارية ومحفظة استثمارية بدون حدود',
      'استيراد فوري بضغطة زر لملفات الجداول و CSV',
      'تحليلات وتقارير أرباح وخسائر (P&L) معتمدة محاسبياً',
      'تجربة خالية 100% من الإعلانات على جميع أجهزتك'
    ],
    upgradeBtn: 'الترقية إلى PRO الآن',
    cancelBtn: 'البقاء في الخطة المجانية'
  }
};

export function ProCsvUpgradeModal({
  isOpen,
  onClose,
  onUpgrade,
  language,
  theme,
  isRTL = false
}: ProCsvUpgradeModalProps) {
  if (!isOpen) return null;

  const isLight = theme === 'light';
  const strings = MODAL_STRINGS[language] || MODAL_STRINGS.en;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`relative w-full max-w-lg my-auto max-h-[92vh] flex flex-col rounded-2xl sm:rounded-3xl border shadow-2xl p-4 sm:p-7 overflow-y-auto z-10 ${
            isLight
              ? 'bg-white border-[#d1dbd2] text-[#0f1811]'
              : 'bg-[#121a14] border-[#2ece72]/30 text-white'
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#2ece72]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#27ae60]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className={`absolute top-3 sm:top-5 ${isRTL ? 'left-3 sm:left-5' : 'right-3 sm:right-5'} p-1.5 sm:p-2 rounded-full transition-all cursor-pointer z-20 ${
              isLight
                ? 'text-[#5f6e60] hover:text-[#0f1811] hover:bg-[#e8efe9]'
                : 'text-[#869486] hover:text-white hover:bg-white/10'
            }`}
            aria-label="Close"
          >
            <X size={18} />
          </button>

          {/* Header Icon & Badge */}
          <div className="flex flex-col items-center text-center pt-1">
            <div className="relative mb-2.5 sm:mb-3">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#2ece72]/20 to-[#27ae60]/10 border border-[#2ece72]/30 flex items-center justify-center text-[#2ece72] shadow-lg shadow-[#2ece72]/15">
                <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-[#2ece72]" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#2ece72] text-[#052e16] rounded-full p-0.5 sm:p-1 shadow-md">
                <FileSpreadsheet className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2.5} />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider bg-[#2ece72]/10 border border-[#2ece72]/25 text-[#2ece72] mb-2 sm:mb-2.5">
              <Sparkles size={11} />
              <span>{strings.badge}</span>
            </div>

            <h3 className="text-lg sm:text-2xl font-black tracking-tight leading-snug mb-1.5 sm:mb-2.5 px-2">
              {strings.title}
            </h3>

            <p className={`text-xs sm:text-sm font-medium leading-relaxed max-w-md px-1 ${
              isLight ? 'text-[#5f6e60]' : 'text-[#869486]'
            }`}>
              {strings.description}
            </p>
          </div>

          {/* Features Highlights Box */}
          <div className={`mt-3.5 sm:mt-5 mb-4 sm:mb-5 p-3 sm:p-4 rounded-xl sm:rounded-2xl border space-y-2 sm:space-y-2.5 ${
            isLight
              ? 'bg-[#f6f8f5] border-[#d1dbd2]'
              : 'bg-[#18231b] border-[#2ece72]/20'
          }`}>
            {strings.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#2ece72]/15 border border-[#2ece72]/30 flex items-center justify-center text-[#2ece72] shrink-0">
                  <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" strokeWidth={3} />
                </div>
                <span className={`text-xs sm:text-sm font-semibold leading-tight ${
                  isLight ? 'text-[#2d3b2f]' : 'text-[#dce5da]'
                }`}>
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 sm:space-y-3 pb-1">
            <button
              onClick={() => {
                onClose();
                onUpgrade();
              }}
              className="w-full py-3 sm:py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#2ece72] to-[#27ae60] text-[#052e16] font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-[#2ece72]/25 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>{strings.upgradeBtn}</span>
              {isRTL ? <ArrowLeft className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" /> : <ArrowRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />}
            </button>

            <button
              onClick={onClose}
              className={`w-full py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-[#5f6e60]'
                  : 'bg-white/5 hover:bg-white/10 text-[#869486] hover:text-white border border-white/5'
              }`}
            >
              {strings.cancelBtn}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
