import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Zap,
  Building2,
  ListChecks,
  Flag,
  ReceiptText,
  UserPlus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Info,
  Lock,
  Plus,
  Contact,
} from 'lucide-react';
import { Property } from '../types';
import { useLanguage } from '../lib/LanguageContext';

export type QuickPickActionType = 'task' | 'milestone' | 'expense' | 'tenant';

interface QuickPickDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  onNewProperty: () => void;
  onAddContact: () => void;
  onSelectPropertyForAction: (action: QuickPickActionType, property: Property) => void;
}

type NormalizedPhase = 'planning' | 'work' | 'ready';

function normalizePhase(status?: string): NormalizedPhase {
  const s = String(status || '').toLowerCase();
  if (s === 'ready') return 'ready';
  if (s === 'work') return 'work';
  return 'planning';
}

export const QuickPickDrawer: React.FC<QuickPickDrawerProps> = ({
  isOpen,
  onClose,
  properties,
  onNewProperty,
  onAddContact,
  onSelectPropertyForAction,
}) => {
  const { t, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';

  const [expandedAction, setExpandedAction] = useState<QuickPickActionType | null>(null);
  const [dropdownOpenFor, setDropdownOpenFor] = useState<QuickPickActionType | null>(null);

  // Reset internal selections whenever drawer closes
  useEffect(() => {
    if (!isOpen) {
      setExpandedAction(null);
      setDropdownOpenFor(null);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const getPhaseLabel = (phase: NormalizedPhase) => {
    if (phase === 'ready') return t.dashboard.quickPickPhaseReady || 'READY';
    if (phase === 'work') return t.dashboard.quickPickPhaseWork || 'WORK';
    return t.dashboard.quickPickPhasePlan || 'PLAN';
  };

  const getPhaseBadgeClass = (phase: NormalizedPhase, disabled: boolean) => {
    if (disabled) {
      return isLight
        ? 'bg-slate-100 text-slate-400 border-slate-200'
        : 'bg-[#1a221b] text-[#5e6e60] border-[#283329]';
    }
    if (phase === 'ready') {
      return isLight
        ? 'bg-emerald-50 text-[#129c47] border-emerald-200'
        : 'bg-[#2ecc71]/15 text-[#2ecc71] border-[#2ecc71]/30';
    }
    if (phase === 'work') {
      return isLight
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
    return isLight
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : 'bg-rose-500/15 text-rose-400 border-rose-500/30';
  };

  const isPropertyEnabledForAction = (action: QuickPickActionType, prop: Property): boolean => {
    const phase = normalizePhase(prop.status);
    if (action === 'milestone') {
      return phase === 'planning' || phase === 'work';
    }
    if (action === 'tenant') {
      return phase === 'ready';
    }
    return true;
  };

  const toggleAction = (action: QuickPickActionType) => {
    if (expandedAction === action) {
      setExpandedAction(null);
      setDropdownOpenFor(null);
    } else {
      setExpandedAction(action);
      setDropdownOpenFor(action);
    }
  };

  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight;

  const propertyActions: Array<{
    key: QuickPickActionType;
    title: string;
    desc: string;
    icon: React.ReactNode;
    iconTone: string;
    note?: string;
  }> = [
    {
      key: 'task',
      title: t.dashboard.quickPickAddTask || 'Add Task',
      desc: t.dashboard.quickPickAddTaskDesc || 'Assign a task to any property in its current phase',
      icon: <ListChecks size={20} />,
      iconTone: isLight
        ? 'bg-emerald-50 text-[#129c47] border-emerald-200'
        : 'bg-[#2ecc71]/12 text-[#2ecc71] border-[#2ecc71]/25',
    },
    {
      key: 'milestone',
      title: t.dashboard.quickPickAddMilestone || 'Add Milestone',
      desc: t.dashboard.quickPickAddMilestoneDesc || 'Track a planning or renovation milestone',
      icon: <Flag size={20} />,
      iconTone: isLight
        ? 'bg-amber-50 text-amber-600 border-amber-200'
        : 'bg-amber-500/12 text-amber-400 border-amber-500/25',
      note:
        t.dashboard.quickPickMilestonePhaseNote ||
        'Relevant only for properties in PLAN or WORK phase',
    },
    {
      key: 'expense',
      title: t.dashboard.quickPickAddExpense || 'Add Expense',
      desc: t.dashboard.quickPickAddExpenseDesc || 'Record a bill or expense for a property',
      icon: <ReceiptText size={20} />,
      iconTone: isLight
        ? 'bg-rose-50 text-rose-600 border-rose-200'
        : 'bg-rose-500/12 text-rose-400 border-rose-500/25',
    },
    {
      key: 'tenant',
      title: t.dashboard.quickPickAddTenant || 'Add Tenant',
      desc: t.dashboard.quickPickAddTenantDesc || 'Add a tenant or guest booking to a ready property',
      icon: <UserPlus size={20} />,
      iconTone: isLight
        ? 'bg-teal-50 text-teal-600 border-teal-200'
        : 'bg-teal-500/12 text-teal-400 border-teal-500/25',
      note:
        t.dashboard.quickPickTenantPhaseNote ||
        'Tenants can only be added to READY properties.',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="quick-pick-drawer-root">
          {/* Backdrop */}
          <motion.div
            key="quick-pick-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-[990] cursor-pointer"
          />

          {/* Slide-over Panel (Right side in LTR, Left side in RTL) */}
          <motion.aside
            key="quick-pick-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t.dashboard.quickPick || 'Quick Pick'}
            initial={{ x: isRTL ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 230 }}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
            className={`fixed top-0 bottom-0 ${
              isRTL ? 'left-0 border-r' : 'right-0 border-l'
            } h-full w-[440px] max-w-full z-[1000] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.45)] ${
              isLight
                ? 'bg-[#f8faf8] border-[#d1dbd2] text-[#0f1811]'
                : 'bg-[#0c120d] border-[#1f2b22] text-[#eef3ee]'
            }`}
          >
            {/* Header */}
            <div
              className={`p-5 sm:p-6 border-b flex items-center justify-between gap-3 shrink-0 ${
                isLight ? 'bg-white border-[#d9e3da]' : 'bg-[#0f1611] border-[#1f2b22]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    isLight
                      ? 'bg-[#eef6f0] text-[#129c47] border-[#cfe0d2]'
                      : 'bg-[#2ecc71]/12 text-[#2ecc71] border-[#2ecc71]/25'
                  }`}
                >
                  <Zap size={20} />
                </div>
                <div className="min-w-0 text-start">
                  <h2 className={`text-lg font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {t.dashboard.quickPick || 'Quick Pick'}
                  </h2>
                  <p className={`text-xs font-medium mt-0.5 leading-snug ${isLight ? 'text-[#556657]' : 'text-[#8ea190]'}`}>
                    {t.dashboard.quickPickSubtitle ||
                      'Jump straight into creating quick actions.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Quick Pick"
                className={`p-2 rounded-xl transition-all active:scale-95 cursor-pointer shrink-0 ${
                  isLight
                    ? 'text-[#556657] hover:text-[#0f1811] hover:bg-[#eef3ef]'
                    : 'text-[#8ea190] hover:text-white hover:bg-white/5'
                }`}
              >
                <X size={20} strokeWidth={2.4} />
              </button>
            </div>

            {/* Scrollable Actions List */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
              {/* 1. New Property (Direct Action) */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNewProperty();
                }}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-3.5 text-start transition-all active:scale-[0.99] cursor-pointer group ${
                  isLight
                    ? 'bg-white hover:bg-[#eef6f0] border-[#d6e2d7] hover:border-[#129c47] shadow-xs'
                    : 'bg-[#141d16] hover:bg-[#19261d] border-[#253328] hover:border-[#2ecc71]/70'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-[#129c47] text-white shadow-sm'
                        : 'bg-[#2ecc71] text-[#0a110b] shadow-sm'
                    }`}
                  >
                    <Building2 size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className={`font-extrabold text-sm sm:text-[15px] ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.quickPickNewProperty || 'New Property'}
                    </p>
                    <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-[#556657]' : 'text-[#8ea190]'}`}>
                      {t.dashboard.quickPickNewPropertyDesc || 'Create a new property in your portfolio'}
                    </p>
                  </div>
                </div>
                <ForwardChevron
                  size={18}
                  className={`shrink-0 transition-colors ${
                    isLight
                      ? 'text-[#6c7d6e] group-hover:text-[#129c47]'
                      : 'text-[#7f9181] group-hover:text-[#2ecc71]'
                  }`}
                />
              </button>

              {/* 2–5. Property-scoped Quick Actions */}
              {propertyActions.map((item) => {
                const isExpanded = expandedAction === item.key;
                const isDropdownOpen = dropdownOpenFor === item.key;

                return (
                  <div
                    key={item.key}
                    className={`rounded-2xl border overflow-hidden transition-all ${
                      isExpanded
                        ? isLight
                          ? 'bg-white border-[#129c47]/60 shadow-sm'
                          : 'bg-[#141d16] border-[#2ecc71]/55'
                        : isLight
                        ? 'bg-white border-[#d6e2d7] hover:border-[#129c47]/45 shadow-xs'
                        : 'bg-[#141d16] border-[#253328] hover:border-[#2ecc71]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAction(item.key)}
                      aria-expanded={isExpanded}
                      className="w-full p-4 flex items-center justify-between gap-3.5 text-start cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${item.iconTone}`}
                        >
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-extrabold text-sm sm:text-[15px] ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                            {item.title}
                          </p>
                          <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-[#556657]' : 'text-[#8ea190]'}`}>
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        } ${isLight ? 'text-[#6c7d6e]' : 'text-[#8ea190]'}`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div
                            className={`px-4 pb-4 pt-3 border-t space-y-3 ${
                              isLight ? 'border-[#e6eee7] bg-[#fafcfa]' : 'border-[#212e24] bg-[#101812]'
                            }`}
                          >
                            {/* Phase eligibility note ABOVE the dropdown title (for Milestone & Tenant) */}
                            {item.note && (
                              <div
                                className={`rounded-xl border px-3 py-2.5 flex items-start gap-2 text-start ${
                                  isLight
                                    ? 'bg-amber-50/85 border-amber-200/90 text-amber-900'
                                    : 'bg-amber-500/10 border-amber-500/25 text-amber-200'
                                }`}
                              >
                                <Info size={15} className="shrink-0 mt-0.5" />
                                <p className="text-xs font-semibold leading-relaxed">{item.note}</p>
                              </div>
                            )}

                            {properties.length === 0 ? (
                              <div className="text-center py-3 space-y-2.5">
                                <p className={`text-xs font-medium ${isLight ? 'text-[#556657]' : 'text-[#8ea190]'}`}>
                                  {t.dashboard.quickPickNoProperties ||
                                    'No properties yet. Create your first property to get started.'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onNewProperty();
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all active:scale-95 ${
                                    isLight
                                      ? 'bg-[#129c47] text-white hover:bg-[#0e823a]'
                                      : 'bg-[#2ecc71] text-[#0a110b] hover:bg-[#27b863]'
                                  }`}
                                >
                                  <Plus size={14} />
                                  <span>{t.dashboard.quickPickNewProperty || 'New Property'}</span>
                                </button>
                              </div>
                            ) : (
                              <div>
                                {/* Dropdown Title */}
                                <label
                                  className={`block text-[11px] font-black uppercase tracking-wider mb-1.5 text-start ${
                                    isLight ? 'text-[#465748]' : 'text-[#9ab09d]'
                                  }`}
                                >
                                  {t.dashboard.quickPickSelectProperty || 'Select property'}
                                </label>

                                {/* Custom Dropdown Trigger */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDropdownOpenFor((prev) => (prev === item.key ? null : item.key))
                                  }
                                  className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                                    isLight
                                      ? 'bg-white border-[#cbd8cc] hover:border-[#129c47] text-[#354838]'
                                      : 'bg-[#162018] border-[#2b3b2e] hover:border-[#2ecc71] text-[#d3e0d4]'
                                  }`}
                                >
                                  <span>
                                    {t.dashboard.quickPickChoosePropertyPlaceholder || 'Choose a property...'}
                                  </span>
                                  <ChevronDown
                                    size={15}
                                    className={`transition-transform duration-150 ${
                                      isDropdownOpen ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>

                                {/* Custom Dropdown Options List */}
                                {isDropdownOpen && (
                                  <div
                                    role="listbox"
                                    aria-label={t.dashboard.quickPickSelectProperty || 'Select property'}
                                    className={`mt-2 rounded-xl border max-h-60 overflow-y-auto divide-y ${
                                      isLight
                                        ? 'bg-white border-[#d6e2d7] divide-[#eef3ef]'
                                        : 'bg-[#151e17] border-[#28372b] divide-[#1f2b22]'
                                    }`}
                                  >
                                    {properties.map((prop) => {
                                      const phase = normalizePhase(prop.status);
                                      const enabled = isPropertyEnabledForAction(item.key, prop);

                                      return (
                                        <button
                                          key={`${item.key}-${prop.id}`}
                                          type="button"
                                          role="option"
                                          aria-disabled={!enabled}
                                          disabled={!enabled}
                                          onClick={() => {
                                            if (!enabled) return;
                                            onClose();
                                            onSelectPropertyForAction(item.key, prop);
                                          }}
                                          className={`w-full px-3 py-2.5 flex items-center justify-between gap-2.5 text-start transition-colors ${
                                            enabled
                                              ? isLight
                                                ? 'hover:bg-[#eef6f0] cursor-pointer'
                                                : 'hover:bg-[#1e2c22] cursor-pointer'
                                              : 'opacity-45 cursor-not-allowed'
                                          }`}
                                          title={
                                            enabled
                                              ? prop.name
                                              : t.dashboard.quickPickDisabledPhase ||
                                                'Unavailable in this phase'
                                          }
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <div
                                              className={`w-8 h-8 rounded-lg overflow-hidden border shrink-0 flex items-center justify-center ${
                                                isLight
                                                  ? 'bg-[#f1f5f2] border-[#d6e2d7] text-[#465748]'
                                                  : 'bg-[#1c281f] border-[#2a392d] text-[#98a899]'
                                              }`}
                                            >
                                              {prop.image ? (
                                                <img
                                                  src={prop.image}
                                                  alt={prop.name}
                                                  className="w-full h-full object-cover"
                                                />
                                              ) : (
                                                <Building2 size={14} />
                                              )}
                                            </div>
                                            <div className="min-w-0">
                                              <p
                                                className={`text-xs font-extrabold truncate ${
                                                  isLight ? 'text-[#0f1811]' : 'text-white'
                                                }`}
                                              >
                                                {prop.name}
                                              </p>
                                              {prop.address && (
                                                <p
                                                  className={`text-[11px] font-medium truncate ${
                                                    isLight ? 'text-[#617363]' : 'text-[#869788]'
                                                  }`}
                                                >
                                                  {prop.address}
                                                </p>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <span
                                              className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${getPhaseBadgeClass(
                                                phase,
                                                !enabled
                                              )}`}
                                            >
                                              {getPhaseLabel(phase)}
                                            </span>
                                            {!enabled && (
                                              <Lock
                                                size={12}
                                                className={isLight ? 'text-slate-400' : 'text-[#5e6e60]'}
                                              />
                                            )}
                                          </div>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* 6. Add Contact (Direct Action) */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddContact();
                }}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-3.5 text-start transition-all active:scale-[0.99] cursor-pointer group ${
                  isLight
                    ? 'bg-white hover:bg-[#eef6f0] border-[#d6e2d7] hover:border-[#129c47] shadow-xs'
                    : 'bg-[#141d16] hover:bg-[#19261d] border-[#253328] hover:border-[#2ecc71]/70'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                      isLight
                        ? 'bg-purple-50 text-purple-600 border-purple-200'
                        : 'bg-purple-500/12 text-purple-400 border-purple-500/25'
                    }`}
                  >
                    <Contact size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className={`font-extrabold text-sm sm:text-[15px] ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t.dashboard.quickPickAddContact || 'Add Contact'}
                    </p>
                    <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-[#556657]' : 'text-[#8ea190]'}`}>
                      {t.dashboard.quickPickAddContactDesc || 'Save a new contact or service professional'}
                    </p>
                  </div>
                </div>
                <ForwardChevron
                  size={18}
                  className={`shrink-0 transition-colors ${
                    isLight
                      ? 'text-[#6c7d6e] group-hover:text-[#129c47]'
                      : 'text-[#7f9181] group-hover:text-[#2ecc71]'
                  }`}
                />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickPickDrawer;
