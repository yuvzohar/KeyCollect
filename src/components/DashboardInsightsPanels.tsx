import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import { Property, Screen, Tenant, TransitionDirection } from '../types';
import { useLanguage } from '../lib/LanguageContext';
import { deduplicateTenants, getBillOccurrences, getTenantPayments } from '../utils/tenantHelpers';

interface DashboardInsightsPanelsProps {
  properties: Property[];
  tenants: Tenant[];
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  onSelectPropertyTasks?: (property: Property) => void;
}

const CURRENCY_SYMBOL_MAP: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  ILS: '₪',
  NIS: '₪',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'CHF ',
  JPY: '¥',
  AED: 'AED ',
  RUB: '₽',
  CNY: '¥',
};

const DEBT_KEYWORDS = [
  'mortgage',
  'loan',
  'debt',
  'financing',
  'interest',
  'משכנתא',
  'הלוואה',
  'מימון',
  'ипотек',
  'кредит',
  'prêt',
  'hypothèque',
  '贷款',
  '按揭',
  'قرض',
  'رهن',
];

const VENDOR_KEYWORDS = [
  'vendor',
  'contractor',
  'technician',
  'plumber',
  'electrician',
  'repair',
  'service',
  'hvac',
  'handyman',
  'supplier',
  'ספק',
  'טכנאי',
  'קבלן',
  'תיקון',
  'אינסטלטור',
  'חשמלאי',
  'подрядч',
  'ремонт',
];

function parseDateSafe(raw: unknown): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
  const s = String(raw).trim();
  if (!s) return null;
  const ymd = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return isNaN(d.getTime()) ? null : d;
  }
  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function getCurrencySymbol(currency?: string): string {
  if (!currency) return '$';
  const trimmed = currency.trim();
  if (trimmed.length === 1) return trimmed;
  const upper = trimmed.toUpperCase();
  if (CURRENCY_SYMBOL_MAP[upper]) return CURRENCY_SYMBOL_MAP[upper];
  // Check if string contains a known symbol
  if (trimmed.includes('₪')) return '₪';
  if (trimmed.includes('€')) return '€';
  if (trimmed.includes('£')) return '£';
  if (trimmed.includes('$')) return '$';
  return '$';
}

function formatMoney(value: number, symbol: string): string {
  const isNeg = value < 0;
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNeg ? '-' : ''}${symbol}${formatted}`;
}

export const DashboardInsightsPanels: React.FC<DashboardInsightsPanelsProps> = ({
  properties,
  tenants,
  onNavigate,
  onSelectPropertyTasks,
}) => {
  const { t, language, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const localeMap: Record<string, string> = {
    en: 'en-US',
    ru: 'ru-RU',
    fr: 'fr-FR',
    zh: 'zh-CN',
    he: 'he-IL',
    ar: 'ar-AE',
  };
  const locale = localeMap[language] || 'en-US';

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthStart = new Date(currentYear, currentMonth, 1, 0, 0, 0, 0);
  const monthEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);
  const todayStart = new Date(currentYear, currentMonth, now.getDate(), 0, 0, 0, 0).getTime();
  const expiringHorizon = todayStart + 30 * 24 * 60 * 60 * 1000;

  const currentMonthLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
        new Date(currentYear, currentMonth, 1)
      );
    } catch {
      return `${currentMonth + 1}/${currentYear}`;
    }
  }, [locale, currentYear, currentMonth]);

  // Primary display currency (most common across portfolio or first property's currency)
  const currencySymbol = useMemo(() => {
    const counts = new Map<string, number>();
    (properties || []).forEach((p) => {
      const sym = getCurrencySymbol(p.currency);
      counts.set(sym, (counts.get(sym) || 0) + 1);
    });
    let best = '$';
    let bestCount = 0;
    counts.forEach((cnt, sym) => {
      if (cnt > bestCount) {
        best = sym;
        bestCount = cnt;
      }
    });
    return best;
  }, [properties]);

  // Compute real current-month cash flow & occupancy metrics
  const cashFlowMetrics = useMemo(() => {
    const uniqueTenants = deduplicateTenants<Tenant>(tenants || []);
    const propertyIds = new Set((properties || []).map((p) => p.id));

    let operatingIncome = 0;
    let operatingExpenses = 0;
    let debtService = 0;
    let activeLeases = 0;
    let expiringSoonCount = 0;
    const occupiedPropertyIds = new Set<string>();

    // 1. Income & active leases from tenants
    uniqueTenants.forEach((tenant) => {
      if (tenant.propertyId && propertyIds.size > 0 && !propertyIds.has(tenant.propertyId)) {
        return;
      }

      const startD = parseDateSafe(tenant.startDate);
      const endD = parseDateSafe(tenant.endDate);
      const startMs = startD ? startD.getTime() : null;
      const endMs = endD ? new Date(endD.getFullYear(), endD.getMonth(), endD.getDate(), 23, 59, 59).getTime() : null;

      const isActiveNow =
        (startMs === null || startMs <= todayStart + 24 * 60 * 60 * 1000 - 1) &&
        (endMs === null || endMs >= todayStart);

      if (isActiveNow) {
        activeLeases += 1;
        if (tenant.propertyId) occupiedPropertyIds.add(tenant.propertyId);
      }

      if (endMs !== null && endMs >= todayStart && endMs <= expiringHorizon) {
        expiringSoonCount += 1;
      }

      try {
        const payments = getTenantPayments(tenant);
        payments.forEach((pm) => {
          if (pm.date >= monthStart && pm.date <= monthEnd) {
            operatingIncome += pm.amount;
          }
        });
      } catch {
        // Ignore malformed schedule
      }
    });

    // 2. Operating expenses vs debt service from property bills & milestone expenses
    (properties || []).forEach((prop) => {
      (prop.bills || []).forEach((bill) => {
        const text = `${bill.name || ''} ${bill.category || ''}`.toLowerCase();
        const isDebt = DEBT_KEYWORDS.some((kw) => text.includes(kw));
        try {
          const occurrences = getBillOccurrences(bill, monthEnd);
          occurrences.forEach((occ) => {
            if (occ.date >= monthStart && occ.date <= monthEnd) {
              const amt = Number(occ.amount) || 0;
              if (isDebt) {
                debtService += amt;
              } else {
                operatingExpenses += amt;
              }
            }
          });
        } catch {
          const d = parseDateSafe(bill.date);
          if (d && d >= monthStart && d <= monthEnd) {
            const amt = Number(bill.amount) || 0;
            if (isDebt) debtService += amt;
            else operatingExpenses += amt;
          }
        }
      });

      (prop.milestones || []).forEach((ms) => {
        (ms.expenses || []).forEach((exp) => {
          const d = parseDateSafe(exp.date);
          if (d && d >= monthStart && d <= monthEnd) {
            const amt = Number(exp.amount) || 0;
            const text = `${exp.name || ''} ${exp.details || ''}`.toLowerCase();
            if (DEBT_KEYWORDS.some((kw) => text.includes(kw))) {
              debtService += amt;
            } else {
              operatingExpenses += amt;
            }
          }
        });
      });
    });

    const readyProperties = (properties || []).filter((p) => p.status === 'ready');
    const occupancyBase = readyProperties.length > 0 ? readyProperties.length : (properties || []).length;
    const occupancyPct =
      occupancyBase > 0 ? Math.min(100, Math.round((occupiedPropertyIds.size / occupancyBase) * 100)) : 0;

    const netCashFlow = operatingIncome - operatingExpenses - debtService;
    const hasActivity = operatingIncome > 0 || operatingExpenses > 0 || debtService > 0;

    return {
      netCashFlow,
      occupancyPct,
      operatingIncome,
      operatingExpenses,
      debtService,
      activeLeases,
      expiringSoonCount,
      hasActivity,
    };
  }, [properties, tenants, monthStart.getTime(), monthEnd.getTime(), todayStart, expiringHorizon]);

  // Compute real Maintenance task status buckets across portfolio
  const maintenanceMetrics = useMemo(() => {
    let openCount = 0;
    let inProgressCount = 0;
    let vendorRequestedCount = 0;
    let closedCount = 0;
    let cancelledCount = 0;

    let firstOpenProp: Property | null = null;
    let firstInProgressProp: Property | null = null;
    let firstVendorProp: Property | null = null;
    let firstClosedProp: Property | null = null;
    let firstAnyTaskProp: Property | null = null;

    const sevenDaysAhead = todayStart + 7 * 24 * 60 * 60 * 1000;

    (properties || []).forEach((prop) => {
      const seenTaskIds = new Set<string>();
      const allPropTasks = [
        ...(prop.tasks || []),
        ...(prop.milestones || []).flatMap((m) => m.tasks || []),
      ];

      allPropTasks.forEach((task, idx) => {
        const key = task.id || `${prop.id}-t-${idx}-${task.name}`;
        if (seenTaskIds.has(key)) return;
        seenTaskIds.add(key);

        if (!firstAnyTaskProp) firstAnyTaskProp = prop;

        const rawStatus = String((task as any).status || '').toLowerCase();
        if (rawStatus === 'cancelled' || rawStatus === 'canceled' || (task as any).cancelled === true) {
          cancelledCount += 1;
          return;
        }

        if (task.completed || rawStatus === 'closed' || rawStatus === 'done') {
          closedCount += 1;
          if (!firstClosedProp) firstClosedProp = prop;
          return;
        }

        const text = `${task.name || ''} ${task.notes || ''}`.toLowerCase();
        const isVendorTask =
          rawStatus === 'vendor_requested' ||
          VENDOR_KEYWORDS.some((kw) => text.includes(kw));

        if (isVendorTask) {
          vendorRequestedCount += 1;
          if (!firstVendorProp) firstVendorProp = prop;
          return;
        }

        const dueD = parseDateSafe(task.dueDate);
        const isDueSoon = dueD !== null && dueD.getTime() <= sevenDaysAhead;
        const isWorkPhase = (task.phase || prop.status) === 'work';

        if (rawStatus === 'in_progress' || isWorkPhase || isDueSoon) {
          inProgressCount += 1;
          if (!firstInProgressProp) firstInProgressProp = prop;
        } else {
          openCount += 1;
          if (!firstOpenProp) firstOpenProp = prop;
        }
      });
    });

    return {
      openCount,
      inProgressCount,
      vendorRequestedCount,
      closedCount,
      cancelledCount,
      firstOpenProp,
      firstInProgressProp,
      firstVendorProp,
      firstClosedProp,
      firstAnyTaskProp,
    };
  }, [properties, todayStart]);

  const handleOpenTasks = (preferredProp: Property | null) => {
    const target = preferredProp || maintenanceMetrics.firstAnyTaskProp || properties[0] || null;
    if (target && onSelectPropertyTasks) {
      onSelectPropertyTasks(target);
    } else {
      onNavigate('manager', 'push');
    }
  };

  const renderInfoTrigger = (id: string, tooltipText: string) => {
    const isOpen = activeTooltip === id;
    return (
      <span className="relative inline-flex items-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveTooltip((prev) => (prev === id ? null : id));
          }}
          onMouseEnter={() => setActiveTooltip(id)}
          onMouseLeave={() => setActiveTooltip((prev) => (prev === id ? null : prev))}
          aria-label={tooltipText}
          className={`inline-flex items-center justify-center rounded-full p-0.5 transition-colors cursor-pointer ${
            isLight ? 'text-[#6c7d6e] hover:text-[#129c47]' : 'text-[#7f9181] hover:text-[#2ecc71]'
          }`}
        >
          <Info size={14} />
        </button>
        {isOpen && (
          <div
            role="tooltip"
            className={`absolute bottom-full mb-2 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-40 w-56 p-2.5 rounded-xl text-[11px] font-medium leading-snug shadow-xl border pointer-events-none text-start ${
              isLight
                ? 'bg-[#0f1811] text-[#eef3ee] border-[#1f2c22]'
                : 'bg-[#1c281e] text-[#eef3ee] border-[#2e4031]'
            }`}
          >
            {tooltipText}
          </div>
        )}
      </span>
    );
  };

  const cardShellClass = isLight
    ? 'bg-white border-[#e2e8e2] shadow-sm'
    : 'bg-[#131b15] border-[#253328] shadow-lg';

  const subtleDivider = isLight ? 'border-[#e8efe8]' : 'border-[#233126]';
  const mutedText = isLight ? 'text-[#556657]' : 'text-[#8ea190]';
  const primaryText = isLight ? 'text-[#0f1811]' : 'text-white';
  const accentText = isLight ? 'text-[#129c47]' : 'text-[#2ecc71]';

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6"
    >
      {/* 1. NET CASH FLOW CARD */}
      <div
        className={`xl:col-span-7 rounded-2xl lg:rounded-3xl border p-5 sm:p-6 flex flex-col justify-between text-start transition-colors ${cardShellClass}`}
      >
        <div>
          {/* Top Header */}
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <h3
                className={`text-xs font-black uppercase tracking-[0.14em] ${
                  isLight ? 'text-[#465748]' : 'text-[#a9b9aa]'
                }`}
              >
                {t.dashboard.netCashFlowTitle || 'NET CASH FLOW'}
              </h3>
              {renderInfoTrigger(
                'net-cash-flow',
                t.dashboard.netCashFlowInfo ||
                  'Operating income minus operating expenses and debt service recorded for the current calendar month.'
              )}
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${
                isLight
                  ? 'bg-[#f4f8f5] border-[#d3dfd5] text-[#354838]'
                  : 'bg-[#1a241c] border-[#2d3e30] text-[#c7d6c8]'
              }`}
            >
              {t.dashboard.thisMonth || 'This month'}
            </span>
          </div>

          {/* Primary KPI Value */}
          <div
            dir="ltr"
            className={`text-3xl sm:text-4xl font-black tracking-tight tabular-nums inline-block ${
              cashFlowMetrics.netCashFlow > 0
                ? accentText
                : cashFlowMetrics.netCashFlow < 0
                ? isLight
                  ? 'text-rose-600'
                  : 'text-rose-400'
                : primaryText
            }`}
          >
            {formatMoney(cashFlowMetrics.netCashFlow, currencySymbol)}
          </div>

          {/* Occupancy Row & Progress Bar */}
          <div className="mt-5">
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className={`text-xs font-semibold ${mutedText}`}>
                {t.dashboard.occupancy || 'Occupancy'}
              </span>
              {renderInfoTrigger(
                'occupancy',
                t.dashboard.occupancyInfo ||
                  'Share of ready properties with an active tenant or booking today.'
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('manager', 'push')}
              className={`inline-flex items-center gap-1 text-lg font-extrabold tabular-nums transition-colors cursor-pointer group ${primaryText} hover:${accentText}`}
            >
              <span>{cashFlowMetrics.occupancyPct}%</span>
              <ArrowUpRight
                size={15}
                className={`${mutedText} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100`}
              />
            </button>

            <div
              className={`mt-2.5 h-2 w-full rounded-full overflow-hidden ${
                isLight ? 'bg-[#e6efe8]' : 'bg-[#243227]'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isLight ? 'bg-[#129c47]' : 'bg-[#2ecc71]'
                }`}
                style={{ width: `${cashFlowMetrics.occupancyPct}%` }}
              />
            </div>
          </div>

          {/* 3-Column Financial Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            {/* Operating income */}
            <div className="min-w-0">
              <div className="flex items-center justify-between sm:justify-start gap-1.5 mb-1">
                <span className={`text-xs font-semibold truncate ${mutedText}`}>
                  {t.dashboard.operatingIncome || 'Operating income'}
                </span>
                {renderInfoTrigger(
                  'operating-income',
                  t.dashboard.operatingIncomeInfo ||
                    'Rent and booking payments scheduled or received during this month.'
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('stats', 'push')}
                className={`inline-flex items-center gap-1 text-base sm:text-lg font-extrabold tabular-nums transition-colors cursor-pointer group ${primaryText}`}
              >
                <span dir="ltr">{formatMoney(cashFlowMetrics.operatingIncome, currencySymbol)}</span>
                <ArrowUpRight
                  size={14}
                  className={`${mutedText} group-hover:text-[#2ecc71] transition-colors rtl:-scale-x-100`}
                />
              </button>
            </div>

            {/* Operating expenses */}
            <div className="min-w-0">
              <div className="flex items-center justify-between sm:justify-start gap-1.5 mb-1">
                <span className={`text-xs font-semibold truncate ${mutedText}`}>
                  {t.dashboard.operatingExpenses || 'Operating expenses'}
                </span>
                {renderInfoTrigger(
                  'operating-expenses',
                  t.dashboard.operatingExpensesInfo ||
                    'Property bills and operational expenses logged for this month.'
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('stats', 'push')}
                className={`inline-flex items-center gap-1 text-base sm:text-lg font-extrabold tabular-nums transition-colors cursor-pointer group ${primaryText}`}
              >
                <span dir="ltr">{formatMoney(cashFlowMetrics.operatingExpenses, currencySymbol)}</span>
                <ArrowUpRight
                  size={14}
                  className={`${mutedText} group-hover:text-[#2ecc71] transition-colors rtl:-scale-x-100`}
                />
              </button>
            </div>

            {/* Debt service */}
            <div className="min-w-0">
              <div className="flex items-center justify-between sm:justify-start gap-1.5 mb-1">
                <span className={`text-xs font-semibold truncate ${mutedText}`}>
                  {t.dashboard.debtService || 'Debt service'}
                </span>
                {renderInfoTrigger(
                  'debt-service',
                  t.dashboard.debtServiceInfo ||
                    'Mortgage and loan payments recorded for this month.'
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('stats', 'push')}
                className={`inline-flex items-center gap-1 text-base sm:text-lg font-extrabold tabular-nums transition-colors cursor-pointer group ${primaryText}`}
              >
                <span dir="ltr">{formatMoney(cashFlowMetrics.debtService, currencySymbol)}</span>
                <ArrowUpRight
                  size={14}
                  className={`${mutedText} group-hover:text-[#2ecc71] transition-colors rtl:-scale-x-100`}
                />
              </button>
            </div>
          </div>

          {/* Active Leases Row */}
          <div className="mt-5">
            <div className="flex items-center gap-1.5 mb-1">
              <span className={`text-xs font-semibold ${mutedText}`}>
                {t.dashboard.activeLeases || 'Active leases'}
              </span>
              {renderInfoTrigger(
                'active-leases',
                t.dashboard.activeLeasesInfo ||
                  'Current active tenant leases and bookings across your portfolio.'
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('manager', 'push')}
              className={`inline-flex items-center gap-1 text-base sm:text-lg font-extrabold tabular-nums cursor-pointer group ${primaryText}`}
            >
              <span>{cashFlowMetrics.activeLeases}</span>
              <ArrowUpRight
                size={14}
                className={`${mutedText} group-hover:text-[#2ecc71] transition-colors rtl:-scale-x-100`}
              />
            </button>
          </div>

          {/* Contextual empty-period helper row */}
          {!cashFlowMetrics.hasActivity && (
            <p className={`mt-4 text-xs font-medium flex flex-wrap items-center gap-2 ${mutedText}`}>
              <span>
                {t.dashboard.noCashFlowRecorded || 'No income or expenses recorded for this period yet'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('stats', 'push')}
                className={`inline-flex items-center gap-1 font-bold underline underline-offset-4 cursor-pointer ${primaryText} hover:${accentText}`}
              >
                <span>{t.dashboard.openFinancials || 'Open Financials'}</span>
                <ArrowUpRight size={13} className="rtl:-scale-x-100" />
              </button>
            </p>
          )}
        </div>

        {/* Bottom Footer Bar */}
        <div
          className={`mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${subtleDivider}`}
        >
          <span className={`text-xs font-semibold ${mutedText}`}>{currentMonthLabel}</span>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open_reminders_drawer'))}
              className={`inline-flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer ${primaryText} hover:${accentText}`}
            >
              <span>
                {t.dashboard.leasesExpiringSoon || 'Leases expiring soon'}
                {cashFlowMetrics.expiringSoonCount > 0 ? ` (${cashFlowMetrics.expiringSoonCount})` : ''}
              </span>
              <ArrowUpRight size={14} className="rtl:-scale-x-100" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('stats', 'push')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                isLight
                  ? 'bg-[#f6f9f6] hover:bg-[#eef6f0] border-[#cddace] hover:border-[#129c47] text-[#0f1811]'
                  : 'bg-[#1a241c] hover:bg-[#213024] border-[#314335] hover:border-[#2ecc71] text-white'
              }`}
            >
              <span>{t.dashboard.viewTransactions || 'View transactions'}</span>
              <ArrowUpRight size={14} className="rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAINTENANCE CARD */}
      <div
        className={`xl:col-span-5 rounded-2xl lg:rounded-3xl border p-5 sm:p-6 flex flex-col justify-between text-start transition-colors ${cardShellClass}`}
      >
        <div>
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-lg sm:text-xl font-black tracking-tight ${primaryText}`}>
                  {t.dashboard.maintenanceTitle || 'Maintenance'}
                </h3>
                {renderInfoTrigger(
                  'maintenance-info',
                  t.dashboard.maintenanceInfo ||
                    'Live status summary of tasks and maintenance requests across your properties.'
                )}
              </div>
              <p className={`text-xs font-semibold mt-0.5 ${mutedText}`}>
                {t.dashboard.maintenanceSubtitle || 'Requests across your portfolio'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOpenTasks(null)}
              className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 pt-1 transition-colors cursor-pointer ${
                isLight ? 'text-[#354838] hover:text-[#129c47]' : 'text-[#b6c6b8] hover:text-[#2ecc71]'
              }`}
            >
              <span>{t.dashboard.viewAll || 'View all'}</span>
              <ArrowUpRight size={14} className="rtl:-scale-x-100" />
            </button>
          </div>

          {/* 5 Status Tiles Grid (2x2 + full-width bottom tile) */}
          <div className="grid grid-cols-2 gap-3">
            {/* Open */}
            <button
              type="button"
              onClick={() => handleOpenTasks(maintenanceMetrics.firstOpenProp)}
              className={`rounded-2xl border p-4 text-start transition-all active:scale-[0.98] cursor-pointer group ${
                isLight
                  ? 'bg-[#f4f7f5] hover:bg-[#ebf2ed] border-[#dce6de]'
                  : 'bg-[#18231c] hover:bg-[#1e2c23] border-[#28382d]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`text-xs font-bold truncate ${
                    isLight ? 'text-[#445647]' : 'text-[#b5c4b7]'
                  }`}
                >
                  {t.dashboard.statusOpen || 'Open'}
                </span>
                <ArrowUpRight
                  size={14}
                  className={`${mutedText} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100 shrink-0`}
                />
              </div>
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${primaryText}`}>
                {maintenanceMetrics.openCount}
              </div>
            </button>

            {/* In Progress */}
            <button
              type="button"
              onClick={() => handleOpenTasks(maintenanceMetrics.firstInProgressProp)}
              className={`rounded-2xl border p-4 text-start transition-all active:scale-[0.98] cursor-pointer group ${
                isLight
                  ? 'bg-amber-50/75 hover:bg-amber-50 border-amber-200/80'
                  : 'bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`text-xs font-bold truncate ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  {t.dashboard.statusInProgress || 'In Progress'}
                </span>
                <ArrowUpRight
                  size={14}
                  className={`${
                    isLight ? 'text-amber-600/80' : 'text-amber-400/80'
                  } group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100 shrink-0`}
                />
              </div>
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${primaryText}`}>
                {maintenanceMetrics.inProgressCount}
              </div>
            </button>

            {/* Vendor Requested */}
            <button
              type="button"
              onClick={() => handleOpenTasks(maintenanceMetrics.firstVendorProp)}
              className={`rounded-2xl border p-4 text-start transition-all active:scale-[0.98] cursor-pointer group ${
                isLight
                  ? 'bg-rose-50/75 hover:bg-rose-50 border-rose-200/80'
                  : 'bg-rose-500/10 hover:bg-rose-500/15 border-rose-500/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`text-xs font-bold truncate ${
                    isLight ? 'text-rose-700' : 'text-rose-400'
                  }`}
                >
                  {t.dashboard.statusVendorRequested || 'Vendor Requested'}
                </span>
                <ArrowUpRight
                  size={14}
                  className={`${
                    isLight ? 'text-rose-600/80' : 'text-rose-400/80'
                  } group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100 shrink-0`}
                />
              </div>
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${primaryText}`}>
                {maintenanceMetrics.vendorRequestedCount}
              </div>
            </button>

            {/* Closed */}
            <button
              type="button"
              onClick={() => handleOpenTasks(maintenanceMetrics.firstClosedProp)}
              className={`rounded-2xl border p-4 text-start transition-all active:scale-[0.98] cursor-pointer group ${
                isLight
                  ? 'bg-emerald-50/80 hover:bg-emerald-50 border-emerald-200/80'
                  : 'bg-[#2ecc71]/10 hover:bg-[#2ecc71]/15 border-[#2ecc71]/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`text-xs font-bold truncate ${
                    isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                  }`}
                >
                  {t.dashboard.statusClosed || 'Closed'}
                </span>
                <ArrowUpRight
                  size={14}
                  className={`${
                    isLight ? 'text-[#129c47]/80' : 'text-[#2ecc71]/80'
                  } group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100 shrink-0`}
                />
              </div>
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${primaryText}`}>
                {maintenanceMetrics.closedCount}
              </div>
            </button>

            {/* Cancelled (Full Width) */}
            <button
              type="button"
              onClick={() => handleOpenTasks(null)}
              className={`col-span-2 rounded-2xl border p-4 text-start transition-all active:scale-[0.99] cursor-pointer group ${
                isLight
                  ? 'bg-[#f4f7f5] hover:bg-[#ebf2ed] border-[#dce6de]'
                  : 'bg-[#18231c] hover:bg-[#1e2c23] border-[#28382d]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`text-xs font-bold ${
                    isLight ? 'text-[#556657]' : 'text-[#98a899]'
                  }`}
                >
                  {t.dashboard.statusCancelled || 'Cancelled'}
                </span>
                <ArrowUpRight
                  size={14}
                  className={`${mutedText} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform rtl:-scale-x-100 shrink-0`}
                />
              </div>
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${primaryText}`}>
                {maintenanceMetrics.cancelledCount}
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardInsightsPanels;
