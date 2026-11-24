import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Info, 
  X, 
  Copy, 
  Check, 
  Download, 
  HelpCircle, 
  FileSpreadsheet, 
  BookOpen, 
  Columns,
  Sparkles,
  Link,
  DollarSign,
  Calendar,
  AlertCircle
} from 'lucide-react';

interface ExpenseCSVGuideTooltipProps {
  language: string;
}

export function ExpenseCSVGuideTooltip({ language }: ExpenseCSVGuideTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'columns' | 'preview' | 'template'>('columns');
  const [copied, setCopied] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Close tooltip on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const rawCSVTemplate = `expense_type,amount,date,description,url,remind_date,is_paid
Plumber,250,15/06/2026,Fixed bathroom sink leak,https://images.unsplash.com/photo-1541888941259-7734f47cc0fe,15/07/2026,paid
Electrician,420,10/06/2026,Main panel maintenance,,20/06/2026,yes
Renovation Team,1800,05/06/2026,Living room paint job,https://images.unsplash.com/photo-1598928506311-c55ded91a20c,,unpaid`;

  const handleCopy = () => {
    navigator.clipboard.writeText(rawCSVTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([rawCSVTemplate], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `expense_import_template_${language === 'he' ? 'he' : 'en'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isRTL = language === 'he';

  const columnDefinitions = [
    {
      field: 'expense_type',
      required: true,
      descEn: 'The supplier, contractor name, or service category (e.g. Plumber, Electrician, Painter). If not in your list, a new supplier is created in your system.',
      descHe: 'שם הספק, שם קבלן השירות או קטגוריית השירות (למשל: אינסטלטור, חשמלאי, צבעי). אם הספק לא קיים ברשימה, הוא ייווצר באופן אוטומטי.',
      example: 'Plumber',
    },
    {
      field: 'amount',
      required: true,
      descEn: 'The positive cost/price of the expense.',
      descHe: 'הסכום/עלות של ההוצאה, חייב להיות מספר חיובי.',
      example: '250',
    },
    {
      field: 'date',
      required: true,
      descEn: 'Date of payment in DD/MM/YYYY format.',
      descHe: 'תאריך ביצוע התשלום בפורמט DD/MM/YYYY.',
      example: '15/06/2026',
    },
    {
      field: 'description',
      required: false,
      descEn: 'Detailed operational description or notes regarding the work.',
      descHe: 'תיאור מפורט או הערות אודות העבודה שבוצעה.',
      example: 'Fixed bathroom sink leak',
    },
    {
      field: 'url',
      required: false,
      descEn: 'Optional web address (http/https link) showing the digital invoice, receipt, or screenshot.',
      descHe: 'קישור אינטרנט אופציונלי (המתחיל ב-http/https) המציג את החשבונית, הקבלה או תצלום השירות.',
      example: 'https://images.unsplash.com/photo-1541888941259-7734f47cc0fe',
    },
    {
      field: 'remind_date',
      required: false,
      descEn: 'Optional date for follow-up reminders in DD/MM/YYYY format.',
      descHe: 'תאריך אופציונלי להתרעה או לתזכורת הבאה בפורמט DD/MM/YYYY.',
      example: '15/07/2026',
    },
    {
      field: 'is_paid',
      required: false,
      descEn: 'Paid status. Type "true", "yes", "paid", or "1" if paid. Unpaid otherwise.',
      descHe: 'סטטוס תשלום. הזן "true", "yes", "paid" או "1" אם שולם. אחרת ייחשב כלא שולם.',
      example: 'paid',
    },
  ];

  return (
    <div className="relative inline-block font-sans text-left" ref={tooltipRef}>
      {/* TRIGGER BUTTON - ICON ONLY */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 outline-none select-none cursor-pointer ${
          isOpen 
            ? 'text-[#2ece72]' 
            : 'text-[#869486] hover:text-[#2ece72]'
        }`}
        title={isRTL ? 'הנחיות לייבוא קובץ CSV' : 'Instructions for CSV Import'}
      >
        <Info size={18} strokeWidth={2.5} className={isOpen ? 'animate-pulse text-[#2ece72]' : ''} />
      </button>

      {/* CENTRALIZED MODAL/OVERLAY CONTENT */}
      <AnimatePresence>
        {isOpen && (
          <div key="expensecsvguidetooltip-div-l139" className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[3px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-[500px] bg-[#0f1611]/98 border border-[#2ece72]/20 rounded-2xl p-6 shadow-[0_24px_50px_rgba(0,0,0,0.85)] relative text-left"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-[#2ece72]/10 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#2ece72]/10 text-[#2ece72] flex items-center justify-center border border-[#2ece72]/20">
                    <FileSpreadsheet size={15} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#dce5da] text-[13px] tracking-tight antialiased uppercase">
                      {isRTL ? 'מדריך ייבוא CSV אינטראקטיבי' : 'Flexible CSV Import Guide'}
                    </h4>
                    <p className="text-[10px] text-[#869486] font-semibold mt-0.5">
                      {isRTL ? 'הנחיות, ערכים ודוגמה של פורמט הוצאות' : 'Header mappings & structural layout guidelines'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-6.5 h-6.5 rounded-lg bg-[#152017] border border-[#2ece72]/10 flex items-center justify-center text-[#869486] hover:text-white hover:border-[#2ece72]/40 transition-colors pointer-events-auto cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

            {/* Tab Selectors */}
            <div className="flex gap-1.5 p-1 bg-black/40 rounded-xl border border-[#3d4a3e]/10 mb-4 text-xs font-bold">
              <button
                onClick={() => setActiveTab('columns')}
                className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'columns' 
                    ? 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20' 
                    : 'text-[#869486] hover:text-white'
                }`}
              >
                <Columns size={13} />
                <span>{isRTL ? 'עמודות חייבות' : 'Columns'}</span>
              </button>

              <button
                onClick={() => setActiveTab('preview')}
                className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'preview' 
                    ? 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20' 
                    : 'text-[#869486] hover:text-white'
                }`}
              >
                <FileSpreadsheet size={13} />
                <span>{isRTL ? 'תצוגה מקדימה' : 'Preview Grid'}</span>
              </button>

              <button
                onClick={() => setActiveTab('template')}
                className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'template' 
                    ? 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20' 
                    : 'text-[#869486] hover:text-white'
                }`}
              >
                <BookOpen size={13} />
                <span>{isRTL ? 'תבנית טקסט' : 'Raw Text'}</span>
              </button>
            </div>

            {/* TAB CONTENTS */}
            <div className="max-h-[220px] overflow-y-auto no-scrollbar mb-4 text-xs">
              {activeTab === 'columns' && (
                <div className="space-y-3.5 pr-1">
                  {columnDefinitions.map((col, cIdx) => (
                    <div key={`csv-guide-col-${col.field}-${cIdx}`} className="bg-[#121c14]/50 border border-[#2ece72]/5 rounded-xl p-3 hover:border-[#2ece72]/15 transition-all duration-200">
                      <div className="flex items-center justify-between gap-2 border-b border-[#2ece72]/5 pb-1.5 mb-1.5">
                        <code className="text-[#2ece72] font-mono text-[11px] font-black">{col.field}</code>
                        {col.required ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/15 text-[8.5px] font-extrabold uppercase tracking-wide">
                            {isRTL ? 'חובה' : 'Required'}
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/15 text-[8.5px] font-extrabold uppercase tracking-wide">
                            {isRTL ? 'אופציונלי' : 'Optional'}
                          </span>
                        )}
                      </div>
                      <p className="text-[#dce5da] leading-relaxed text-[11px] font-medium">
                        {isRTL ? col.descHe : col.descEn}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#869486]">
                        <span className="font-semibold">{isRTL ? 'דוגמה:' : 'Example:'}</span>
                        <code className="font-mono bg-black/40 px-1 py-0.5 rounded text-gray-300">{col.example}</code>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="space-y-3 pr-1">
                  <p className="text-[#869486] text-[10.5px] leading-relaxed font-semibold mb-2">
                    {isRTL 
                      ? 'הטבלה להלן ממחישה כיצד נתוני ה-CSV מסודרים ומפורשים במערכת (עמודה ראשונה ככותרת, עמודות הבאות כתוכן):' 
                      : 'This grid demonstrates how the CSV row data format aligns with specific header associations:'}
                  </p>
                  
                  {/* Styled mock grid */}
                  <div className="border border-[#2ece72]/15 rounded-xl overflow-hidden bg-black/30">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left font-sans border-collapse text-[10px]">
                        <thead>
                          <tr className="bg-[#121c14] border-b border-[#2ece72]/15 text-[#2ece72] font-mono">
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">expense_type</th>
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">amount</th>
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">date</th>
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">description</th>
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">url</th>
                            <th className="p-2 border-r border-[#2ece72]/10 whitespace-nowrap">remind_date</th>
                            <th className="p-2 whitespace-nowrap">is_paid</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3d4a3e]/10 text-gray-300 font-mono">
                          <tr>
                            <td className="p-2 border-r border-[#3d4a3e]/10 font-bold text-white whitespace-nowrap">Plumber</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap text-[#2ece72]">250</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap">15/06/2026</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 truncate max-w-[120px] whitespace-nowrap">Fixed bathroom sink leak</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 text-[#2ece72]/80 hover:underline max-w-[100px] truncate whitespace-nowrap">https://images.unsplash.com/...</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap text-amber-400">15/07/2026</td>
                            <td className="p-2 whitespace-nowrap"><span className="text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.2 rounded">paid</span></td>
                          </tr>
                          <tr className="bg-white/[0.01]">
                            <td className="p-2 border-r border-[#3d4a3e]/10 font-bold text-white whitespace-nowrap">Electrician</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap text-[#2ece72]">420</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap">10/06/2026</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 truncate max-w-[120px] whitespace-nowrap">Main panel maintenance</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 text-gray-500 italic whitespace-nowrap">empty</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap text-amber-400">20/06/2026</td>
                            <td className="p-2 whitespace-nowrap"><span className="text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.2 rounded">paid</span></td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-[#3d4a3e]/10 font-bold text-white whitespace-nowrap">Renovation</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap text-[#2ece72]">1800</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 whitespace-nowrap">05/06/2026</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 truncate max-w-[120px] whitespace-nowrap">Living room paint job</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 text-[#2ece72]/80 hover:underline max-w-[100px] truncate whitespace-nowrap">https://images.unsplash.com/...</td>
                            <td className="p-2 border-r border-[#3d4a3e]/10 text-gray-500 italic whitespace-nowrap">empty</td>
                            <td className="p-2 whitespace-nowrap"><span className="text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1 py-0.2 rounded">unpaid</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'template' && (
                <div className="space-y-2.5 pr-1 text-left">
                  <p className="text-[#869486] text-[10.5px] font-semibold leading-relaxed">
                    {isRTL 
                      ? 'העתק את קוד המקור הבא של ה-CSV, שמור אותו בקובץ סיומת .csv וייבא אותו ישירות למערכת:' 
                      : 'Copy this raw CSV structured text, save it as a files with a `.csv` extension, and upload it direct:'}
                  </p>
                  
                  <div className="relative">
                    <pre className="p-3 bg-black/60 rounded-xl border border-[#2ece72]/15 text-[10px] font-mono text-gray-300 leading-normal overflow-x-auto whitespace-pre no-scrollbar">
                      {rawCSVTemplate}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="pt-3 border-t border-[#2ece72]/10 flex flex-col sm:flex-row gap-2.5 font-bold">
              <button
                onClick={handleCopy}
                className="flex-1 py-2 px-3 rounded-xl bg-[#121c14] border border-[#2ece72]/30 text-[#2ece72] hover:bg-[#1a2c1f] flex items-center justify-center gap-1.5 transition-all text-[11px] active:scale-95 cursor-pointer"
              >
                {copied ? <Check size={13} strokeWidth={2.5} /> : <Copy size={13} />}
                <span>
                  {copied 
                    ? (isRTL ? 'הועתק! 👍' : 'Copied! 👍') 
                    : (isRTL ? 'העתק תבנית לדוגמה' : 'Copy Sample CSV')
                  }
                </span>
              </button>

              <button
                onClick={handleDownload}
                className="flex-1 py-2 px-3 rounded-xl bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] flex items-center justify-center gap-1.5 transition-all text-[11px] active:scale-95 cursor-pointer"
              >
                <Download size={13} strokeWidth={2.5} />
                <span>{isRTL ? 'הורד קובץ CSV לדוגמה' : 'Download Sample CSV'}</span>
              </button>
            </div>
          </motion.div>
        </div>
        )}
      </AnimatePresence>
    </div>
  );
}
