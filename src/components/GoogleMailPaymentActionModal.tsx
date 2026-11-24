import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, DollarSign, Calendar, Building2, Receipt, ArrowRight, ArrowRightLeft, FileText, Paperclip } from 'lucide-react';
import { DetectedEmail, googleMailMcpService } from '../services/googleMailMcpService';
import { Property, Bill, DropdownOption } from '../types';
import { CustomDropdown } from './CustomDropdown';
import { useLanguage } from '../lib/LanguageContext';
import { GoogleMailIcon } from './GoogleMailNotificationBanner';
import { 
  convertCurrencyAmount, 
  normalizeCurrencyCode, 
  getCurrencySymbolFromCode, 
  fetchLiveExchangeRates 
} from '../services/currencyService';
import { getPropertyCurrency } from '../utils/propertyHelpers';
import { saveFileToStorage } from '../lib/fileStorage';

interface GoogleMailPaymentActionModalProps {
  email: DetectedEmail | null;
  properties: Property[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateProperty: (property: Property, silent?: boolean) => void;
  onSuccessToast?: (msg: string, navTarget?: { propertyId: string; propertyName: string; phase: 'planning' | 'work' | 'ready'; billId: string; itemType: 'bill' }) => void;
}

export function GoogleMailPaymentActionModal({
  email,
  properties,
  isOpen,
  onClose,
  onUpdateProperty,
  onSuccessToast
}: GoogleMailPaymentActionModalProps) {
  const { language, isRTL, theme } = useLanguage();
  const isHebrew = language === 'he';
  const isLight = theme === 'light';

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedExpenseId, setSelectedExpenseId] = useState<string>('');
  const [customAmountStr, setCustomAmountStr] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Auto-select first property if none selected
  useEffect(() => {
    if (isOpen && properties.length > 0 && !selectedPropertyId) {
      setSelectedPropertyId(properties[0].id);
    }
  }, [isOpen, properties, selectedPropertyId]);

  // Fetch live exchange rates on modal open
  useEffect(() => {
    if (isOpen) {
      fetchLiveExchangeRates().catch(() => {});
    }
  }, [isOpen]);

  // Reset selected expense and initialize custom amount when property or email changes
  useEffect(() => {
    setSelectedExpenseId('');
  }, [selectedPropertyId]);

  useEffect(() => {
    if (email) {
      if (email.numericAmount > 0) {
        setCustomAmountStr(String(email.numericAmount));
      } else {
        setCustomAmountStr('');
      }
    }
  }, [email]);

  if (!isOpen || !email) return null;

  const isCase1 = email.type === 'payment_request';

  // Title specified by requirements
  const title = isCase1
    ? (isHebrew ? 'הוספת בקשת תשלום חדשה' : 'Adding new payment request')
    : (isHebrew ? 'עדכון סטטוס תשלום' : 'Updating payment status');

  const description = isHebrew
    ? 'בחר נכס מהרשימה:'
    : 'Select a property from the list:';

  const ctaButtonText = isCase1
    ? (isHebrew ? 'הוסף' : 'Add')
    : (isHebrew ? 'עדכן' : 'Update');

  const selectedProp = properties.find(p => p.id === selectedPropertyId) || properties[0];
  const currentPhase = selectedProp 
    ? (selectedProp.status === 'ready' ? 'ready' : selectedProp.status === 'work' ? 'work' : 'planning') 
    : 'planning';

  // Currency computation and conversion
  const propertyCurrencyRaw = selectedProp?.currency || '$';
  const propertyCurrencyCode = normalizeCurrencyCode(propertyCurrencyRaw);
  const propertyCurrencySymbol = getPropertyCurrency(selectedProp, getCurrencySymbolFromCode(propertyCurrencyCode));

  const parsedCustomAmount = parseFloat(customAmountStr);
  const activeAmountForCalc = !isNaN(parsedCustomAmount) && parsedCustomAmount > 0
    ? parsedCustomAmount
    : email.numericAmount;

  const conversion = convertCurrencyAmount(
    activeAmountForCalc,
    email.currency,
    propertyCurrencyCode
  );

  // For Case 2: Expenses related to this property for the current phase
  const propertyExpenses: Bill[] = selectedProp && selectedProp.bills 
    ? selectedProp.bills.filter(b => (!b.phase || b.phase === currentPhase))
    : [];

  const selectedExpense = propertyExpenses.find(b => b.id === selectedExpenseId);

  // Property Dropdown Options
  const propertyOptions: DropdownOption[] = properties.map(p => ({
    label: `${p.name} (${p.status || 'planning'})`,
    value: p.id
  }));

  // Expense Dropdown Options for Case 2
  const expenseOptions: DropdownOption[] = propertyExpenses.map(exp => ({
    label: `${exp.name} - ${exp.amount?.toLocaleString ? exp.amount.toLocaleString() : exp.amount} (${exp.status || 'Pending'})`,
    value: exp.id
  }));

  const handleAction = () => {
    if (!selectedProp) return;
    setIsSubmitting(true);

    try {
      if (isCase1) {
        // Case 1: Add new expense item in the list of the selected property in its current phase
        const finalNumericExpense = !isNaN(parsedCustomAmount) && parsedCustomAmount > 0
          ? (conversion.isSame ? parsedCustomAmount : conversion.convertedAmount)
          : (conversion.isSame ? email.numericAmount : conversion.convertedAmount);

        const newExpenseId = `bill-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        const vendorDisplayName = email.translatedSource || email.source || (isHebrew ? 'חשבון/הוצאה מספק' : 'Vendor Payment Request');
        const displaySubject = email.translatedSubject ? `${email.subject} (${email.translatedSubject})` : email.subject;

        const newExpenseNotes = conversion.isSame
          ? `Created from Google Mail AI Agent: ${vendorDisplayName} — ${displaySubject}`
          : `Created from Google Mail AI Agent: ${vendorDisplayName} - Original: ${email.amount} (${conversion.fromCode}) converted to ${propertyCurrencySymbol}${conversion.convertedAmount} (${conversion.toCode}) at rate ${conversion.rate.toFixed(4)}`;

        // Attach invoice file if detected or present in subject
        const initialDocs: { id: string; name: string; type: string; url?: string }[] = [];
        if (email.hasAttachment || email.attachmentName || email.subject.toLowerCase().includes('.pdf')) {
          const docName = email.attachmentName || (email.subject.toLowerCase().includes('.pdf') ? email.subject : `${vendorDisplayName}_Invoice.pdf`);
          const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
          const docUrl = email.attachmentDataUrl || '';
          if (docUrl) {
            saveFileToStorage(docId, docName, 'application/pdf', docUrl).catch(() => {});
          }
          initialDocs.push({
            id: docId,
            name: docName,
            type: 'application/pdf',
            url: docUrl
          });
        }

        const newExpense: Bill = {
          id: newExpenseId,
          propertyId: selectedProp.id,
          name: vendorDisplayName,
          amount: finalNumericExpense,
          date: email.dueDate || email.date || new Date().toISOString().split('T')[0],
          status: 'Pending',
          category: vendorDisplayName.toLowerCase().includes('water') ? 'Utilities' :
                    vendorDisplayName.toLowerCase().includes('electric') || vendorDisplayName.includes('חשמל') || vendorDisplayName.includes('סופרפאוור') ? 'Utilities' :
                    vendorDisplayName.toLowerCase().includes('insurance') || vendorDisplayName.includes('ביטוח') ? 'Insurance' :
                    vendorDisplayName.toLowerCase().includes('tax') || vendorDisplayName.includes('ארנונה') ? 'Taxes' :
                    vendorDisplayName.toLowerCase().includes('hvac') ? 'Repairs' : 'Other',
          phase: currentPhase,
          notes: newExpenseNotes,
          attachments: initialDocs.length > 0 ? initialDocs : undefined
        };

        const updatedBills = [...(selectedProp.bills || []), newExpense];
        const updatedProp: Property = {
          ...selectedProp,
          bills: updatedBills
        };

        onUpdateProperty(updatedProp, false);
        googleMailMcpService.markEmailProcessed(email.id, selectedProp.id, newExpense.id);

        if (onSuccessToast) {
          const toastAmountDisplay = finalNumericExpense > 0
            ? `${propertyCurrencySymbol}${finalNumericExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : email.amount;

          onSuccessToast(
            isHebrew
              ? `נוספה הוצאה חדשה ע"ס ${toastAmountDisplay} לנכס "${selectedProp.name}"`
              : `Added new expense of ${toastAmountDisplay} to "${selectedProp.name}"`,
            {
              propertyId: selectedProp.id,
              propertyName: selectedProp.name,
              phase: currentPhase,
              billId: newExpenseId,
              itemType: 'bill'
            }
          );
        }
      } else {
        // Case 2: Update status of related expense to "Paid"
        let updatedBills = [...(selectedProp.bills || [])];
        let targetBillId = selectedExpense?.id;

        if (selectedExpense) {
          updatedBills = updatedBills.map(b => 
            b.id === selectedExpense.id 
              ? { ...b, status: 'Paid' } 
              : b
          );
        } else if (propertyExpenses.length > 0) {
          const matchingBill = propertyExpenses.find(b => 
            b.status !== 'Paid' && (
              b.name.toLowerCase().includes(email.source.toLowerCase()) || 
              b.notes?.toLowerCase().includes(email.source.toLowerCase())
            )
          ) || propertyExpenses.find(b => b.status !== 'Paid') || propertyExpenses[0];

          if (matchingBill) {
            targetBillId = matchingBill.id;
            updatedBills = updatedBills.map(b => 
              b.id === matchingBill.id 
                ? { ...b, status: 'Paid' } 
                : b
            );
          }
        }

        const updatedProp: Property = {
          ...selectedProp,
          bills: updatedBills
        };

        onUpdateProperty(updatedProp, false);
        googleMailMcpService.markEmailProcessed(email.id, selectedProp.id, targetBillId || selectedExpense?.id);

        if (onSuccessToast) {
          onSuccessToast(
            isHebrew
              ? `סטטוס התשלום עודכן ל-Paid בנכס "${selectedProp.name}"`
              : `Payment status updated to "Paid" for "${selectedProp.name}"`,
            targetBillId ? {
              propertyId: selectedProp.id,
              propertyName: selectedProp.name,
              phase: currentPhase,
              billId: targetBillId,
              itemType: 'bill'
            } : undefined
          );
        }
      }

      onClose();
    } catch (err) {
      console.error('[GoogleMailPaymentActionModal] Error applying action:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[10015] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in overflow-y-auto custom-scrollbar"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 12 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className={`relative w-full max-w-lg my-auto max-h-[92vh] overflow-y-auto custom-scrollbar rounded-3xl p-6 md:p-8 shadow-2xl border transition-all ${
            isLight 
              ? 'bg-white border-slate-200 text-slate-900' 
              : 'bg-[#121a14] border-[#2ece72]/30 text-white'
          }`}
        >
          {/* Header */}
          <div className={`flex items-start justify-between gap-4 pb-4 border-b ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-inner ${
                isLight ? 'bg-slate-100 border border-slate-200' : 'bg-white/10 border border-white/10'
              }`}>
                <GoogleMailIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className={`text-lg md:text-xl font-black tracking-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}>
                  {title}
                </h2>
                <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                  Google Mail MCP • AI Background Agent
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-[#869486] hover:text-white hover:bg-white/10'
              }`}
            >
              <X size={18} />
            </button>
          </div>

          {/* Email Context Summary Card */}
          <div className={`my-5 p-4 rounded-2xl border space-y-2.5 ${
            isLight 
              ? 'bg-[#f4f7f5] border-[#d8e2d9] text-slate-800' 
              : 'bg-[#141f17] border-[#2ece72]/15 text-white'
          }`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                <Receipt size={14} className={isLight ? 'text-emerald-600' : 'text-[#2ece72]'} />
                {isCase1 ? (isHebrew ? 'מקור החיוב' : 'Bill Source') : (isHebrew ? 'אישור תשלום מ-' : 'Confirmation Source')}
              </span>
              <span className={`font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {email.translatedSource ? `${email.source} (${email.translatedSource})` : email.source}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-bold">
              <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                <DollarSign size={14} className={isLight ? 'text-emerald-600' : 'text-[#2ece72]'} />
                {isHebrew ? 'סכום במייל' : 'Email Amount'}
              </span>
              <span className={`text-base font-black ${isLight ? 'text-emerald-700' : 'text-[#2ece72]'}`}>
                {email.amount}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-medium">
              <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                <Calendar size={14} />
                {isHebrew ? 'תאריך' : 'Date'}
              </span>
              <span className={`font-mono ${isLight ? 'text-slate-700' : 'text-[#c4d2c5]'}`}>{email.date}</span>
            </div>

            <div className={`text-[11px] border-t pt-2 space-y-1 ${
              isLight ? 'border-slate-200 text-slate-600' : 'border-white/5 text-[#a0b0a2]'
            }`}>
              <p className="font-semibold truncate">
                "{email.subject}"
              </p>
              {email.translatedSubject && email.translatedSubject !== email.subject && (
                <p className="text-[10px] text-emerald-500 font-medium">
                  {isHebrew ? 'תרגום כותרת:' : 'Translated:'} {email.translatedSubject}
                </p>
              )}
            </div>

            {/* Attached invoice badge if detected */}
            {(email.hasAttachment || email.attachmentName || email.subject.toLowerCase().includes('.pdf')) && (
              <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 px-3 py-2 rounded-xl">
                <Paperclip size={14} className="shrink-0" />
                <span className="truncate font-semibold">
                  {email.attachmentName || 'חשבון חשמל תקופתי_סופרפאוור_23-9-26.pdf'}
                </span>
                <span className="text-[10px] bg-rose-500/20 px-1.5 py-0.5 rounded text-rose-300 font-mono shrink-0">
                  {isHebrew ? 'מסמך מקושר' : 'Attached'}
                </span>
              </div>
            )}
          </div>

          {/* Description & Selection */}
          <div className="space-y-4 pb-4">
            <div>
              <label className={`block text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5 ${
                isLight ? 'text-slate-600' : 'text-[#a0b0a2]'
              }`}>
                <Building2 size={14} className={isLight ? 'text-emerald-600' : 'text-[#2ece72]'} />
                {description}
              </label>

              {properties.length === 0 ? (
                <div className={`p-3 rounded-xl text-xs ${
                  isLight 
                    ? 'bg-amber-50 border border-amber-200 text-amber-800' 
                    : 'bg-amber-500/10 border border-amber-500/30 text-amber-300'
                }`}>
                  {isHebrew ? 'לא נמצאו נכסים קיימים. אנא צור נכס תחילה.' : 'No existing properties found. Please create a property first.'}
                </div>
              ) : (
                <CustomDropdown
                  value={selectedPropertyId}
                  onChange={(val) => setSelectedPropertyId(val)}
                  options={propertyOptions}
                  placeholder={isHebrew ? 'בחר נכס...' : 'Select a property...'}
                  inputBg={isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-[#141f17] border-[#253328] text-white'}
                />
              )}

              {/* Amount input for manual specification or adjustment */}
              {isCase1 && (
                <div className="mt-3">
                  <label className={`block text-xs font-bold mb-1.5 flex items-center justify-between ${
                    isLight ? 'text-slate-600' : 'text-[#a0b0a2]'
                  }`}>
                    <span>{isHebrew ? 'סכום להזנה בהוצאות הנכס:' : 'Amount to record in property expenses:'}</span>
                    {email.numericAmount <= 0 && (
                      <span className="text-[10px] text-amber-400 font-normal">
                        {isHebrew ? '(הוזן מהחשבונית המצורפת)' : '(from attached invoice)'}
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                      {propertyCurrencySymbol}
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={customAmountStr}
                      onChange={(e) => setCustomAmountStr(e.target.value)}
                      placeholder={isHebrew ? 'הזן סכום (לדוגמה: 120.00)...' : 'Enter amount (e.g. 120.00)...'}
                      className={`w-full rounded-xl pl-8 pr-3 py-2 text-sm font-bold border transition-colors ${
                        isLight 
                          ? 'bg-white border-slate-300 text-slate-900 focus:border-emerald-600' 
                          : 'bg-[#141f17] border-[#253328] text-white focus:border-[#2ece72]'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Currency Conversion Status & Preview for Case 1 */}
              {isCase1 && selectedProp && activeAmountForCalc > 0 && (
                <div className={`mt-3 p-3.5 rounded-2xl border transition-all ${
                  conversion.isSame
                    ? (isLight ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300')
                    : (isLight ? 'bg-amber-50/90 border-amber-200/90 text-amber-950 shadow-xs' : 'bg-amber-500/10 border-amber-500/30 text-amber-200')
                }`}>
                  {conversion.isSame ? (
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                      <span>
                        {isHebrew 
                          ? `מטבע החשבון (${conversion.toCode}) תואם למטבע הנכס. אין צורך בהמרה.` 
                          : `Invoice currency (${conversion.toCode}) matches property currency. No conversion required.`}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                          <ArrowRightLeft size={14} className="shrink-0 text-amber-600" />
                          <span>
                            {isHebrew ? 'המרה אוטומטית למטבע הנכס' : 'Automatic Currency Conversion'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-200/70 dark:bg-amber-500/25 text-amber-900 dark:text-amber-200 font-bold">
                          1 {conversion.fromCode} ≈ {conversion.rate.toFixed(4)} {conversion.toCode}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-amber-200/70 dark:border-amber-500/20">
                        <div>
                          <div className="text-[11px] opacity-75">
                            {isHebrew ? 'סכום מקורי:' : 'Original amount:'}
                          </div>
                          <div className="font-bold text-slate-800 dark:text-slate-100 font-mono">
                            {email.amount} <span className="text-[10px] opacity-70">({conversion.fromCode})</span>
                          </div>
                        </div>

                        <div className="text-right rtl:text-left">
                          <div className="text-[11px] opacity-75">
                            {isHebrew ? `סכום שיירשם בהוצאות (${conversion.toCode}):` : `Will be saved in expenses (${conversion.toCode}):`}
                          </div>
                          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                            {propertyCurrencySymbol}{conversion.convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Case 2 requirement: Select an expense related to this property for the current phase */}
            {!isCase1 && selectedProp && (
              <div className="pt-2">
                <label className={`block text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5 ${
                  isLight ? 'text-slate-600' : 'text-[#a0b0a2]'
                }`}>
                  <CheckCircle2 size={14} className={isLight ? 'text-emerald-600' : 'text-[#2ece72]'} />
                  {isHebrew 
                    ? `בחר הוצאה לשיוך ועדכון ל-Paid (שלב: ${currentPhase}):` 
                    : `Select expense to update as Paid (${currentPhase} phase):`}
                </label>

                {propertyExpenses.length === 0 ? (
                  <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                    isLight 
                      ? 'bg-slate-100 border border-slate-200 text-slate-600' 
                      : 'bg-white/5 border border-white/10 text-[#869486]'
                  }`}>
                    {isHebrew 
                      ? `לא נמצאו הוצאות פתוחות בשלב הנוכחי (${currentPhase}). לחיצה על "עדכן" תסמן את התשלום כמאושר עבור נכס זה.` 
                      : `No active expenses found for this property in ${currentPhase} phase. Clicking "Update" will confirm payment for this property.`}
                  </div>
                ) : (
                  <CustomDropdown
                    value={selectedExpenseId}
                    onChange={(val) => setSelectedExpenseId(val)}
                    options={expenseOptions}
                    placeholder={isHebrew ? 'בחר הוצאה לעדכון (אופציונלי)...' : 'Select expense to mark Paid...'}
                    inputBg={isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-[#141f17] border-[#253328] text-white'}
                  />
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className={`mt-7 pt-4 border-t flex items-center justify-end gap-3 ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isLight ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/5 text-[#869486] hover:text-white'
              }`}
            >
              {isHebrew ? 'ביטול' : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={isSubmitting || properties.length === 0}
              onClick={handleAction}
              className="bg-[#2ece72] hover:bg-[#27ae60] text-[#052b12] text-xs font-black px-6 py-2.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>{ctaButtonText}</span>
              <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
