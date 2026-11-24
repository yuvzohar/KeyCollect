import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Info, 
  X, 
  Copy, 
  Check, 
  Download, 
  FileSpreadsheet, 
  BookOpen, 
  Columns,
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

interface PropertyCSVGuideTooltipProps {
  language?: string;
}

export function PropertyCSVGuideTooltip({ language: propLanguage }: PropertyCSVGuideTooltipProps) {
  const { language: ctxLanguage, theme } = useLanguage();
  const language = propLanguage || ctxLanguage;
  const isLight = theme === 'light';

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

  const rawCSVTemplate = `property_name,property_address,property_type,property_currency,property_status,property_image
Sunset Heights Villa,12 Park Lane NYC,house,usd,ready,https://images.unsplash.com/photo-1512917774080-9991f1c4c750
Modern Downtown Loft,450 Broadway St,apartment,usd,work,https://images.unsplash.com/photo-1502672260266-1c1ef2d93688
Industrial Storage Hub,80 Industrial Way,storage,ils,plan,`;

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
    link.setAttribute('download', `property_import_template_${language === 'he' ? 'he' : 'en'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isRTL = language === 'he';

  const columnDefinitions = [
    {
      field: 'property_name',
      required: true,
      descEn: 'The descriptive name of your property asset (e.g., Beachfront Villa, Penthouse A).',
      descHe: 'השם הייחודי או התיאור של הנכס שלך (לדוגמה: וילת חוף, פנטהאוז א׳, דירת השקעה בת-ים).',
      example: 'Sunset Heights Villa',
    },
    {
      field: 'property_address',
      required: true,
      descEn: 'The full physical address or geographic location of the property.',
      descHe: 'הכתובת הפיזית או המיקום הגיאוגרפי המלא של הנכס.',
      example: '12 Park Lane NYC',
    },
    {
      field: 'property_type',
      required: true,
      descEn: 'The structural type of the asset. Must be one of: apartment, house, office, store, storage, condo, land.',
      descHe: 'סוג הנכס המבני. חייב להיות אחד מתוך: apartment, house, office, store, storage, condo, land.',
      example: 'house',
    },
    {
      field: 'property_currency',
      required: false,
      descEn: 'Default currency used. E.g., usd, ils, eur, gbp, cad, aud, jpy. Defaults to USD ($) if left empty.',
      descHe: 'מטבע ברירת המחדל לניהול ההוצאות והחשבונות בנכס (usd, ils, eur, gbp, cad וכו׳). ברירת המחדל היא USD ($).',
      example: 'usd',
    },
    {
      field: 'property_status',
      required: false,
      descEn: 'Current status. Must be: plan, work, or ready. Defaults to planning.',
      descHe: 'סטטוס הנכס הנוכחי. חייב להיות: plan (בתכנון), work (בשיפוצים/עבודה), או ready (מוכן). ברירת מחדל היא plan.',
      example: 'ready',
    },
    {
      field: 'property_image',
      required: false,
      descEn: 'Optional http/https link pointing directly to an image of the property.',
      descHe: 'קישור אינטרנט ישיר אופציונלי (המתחיל ב-http או https) המוביל לתמונת המבנה.',
      example: 'https://images.unsplash.com/photo-1512917774080-... ',
    },
  ];

  return (
    <div className="relative inline-block font-sans text-left" ref={tooltipRef}>
      {/* TRIGGER BUTTON - ICON ONLY */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 outline-none select-none cursor-pointer ${
          isOpen 
            ? (isLight ? 'text-emerald-700 bg-emerald-100/80 shadow-sm' : 'text-[#2ece72] bg-[#2ece72]/15') 
            : (isLight ? 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50' : 'text-[#869486] hover:text-[#2ece72]')
        }`}
        title={isRTL ? 'הנחיות לייבוא נכסים מקובץ CSV' : 'Instructions for importing properties via CSV'}
      >
        <Info size={18} strokeWidth={2.5} className={isOpen ? (isLight ? 'text-emerald-700 animate-pulse' : 'text-[#2ece72] animate-pulse') : ''} />
      </button>

      {/* CENTRALIZED MODAL/OVERLAY CONTENT */}
      <AnimatePresence>
        {isOpen && (
          <div 
            key="propertycsvguidetooltip-div-overlay" 
            className={`fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 backdrop-blur-[3px] overflow-y-auto ${
              isLight ? 'bg-emerald-950/25' : 'bg-black/55'
            }`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.15 }}
              className={`w-full max-w-[520px] my-auto max-h-[92vh] flex flex-col rounded-2xl p-4 sm:p-6 shadow-2xl relative text-left overflow-hidden ${
                isLight 
                  ? 'bg-white border-2 border-emerald-300 shadow-[0_20px_50px_rgba(16,185,129,0.2)] text-emerald-950' 
                  : 'bg-[#0f1611]/98 border border-[#2ece72]/20 shadow-[0_24px_50px_rgba(0,0,0,0.85)] text-white'
              }`}
            >
              {/* Header */}
              <div className={`flex justify-between items-center pb-3 border-b mb-3.5 ${
                isLight ? 'border-emerald-200' : 'border-[#2ece72]/15'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shadow-xs ${
                    isLight 
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-300' 
                      : 'bg-[#2ece72]/10 text-[#2ece72] border-[#2ece72]/25'
                  }`}>
                    <FileSpreadsheet size={16} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className={`font-black text-sm tracking-tight antialiased uppercase ${
                      isLight ? 'text-emerald-950' : 'text-[#dce5da]'
                    }`}>
                      {isRTL ? 'מדריך לייבוא נכסים מ-CSV' : 'Property CSV Import Guide'}
                    </h4>
                    <p className={`text-[10.5px] font-semibold mt-0.5 ${
                      isLight ? 'text-emerald-700' : 'text-[#869486]'
                    }`}>
                      {isRTL ? 'הנחיות למיפוי עמודות חובה ושדות אופציונליים' : 'Header mappings & structural layout guidelines'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors pointer-events-auto cursor-pointer ${
                    isLight 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100 hover:border-emerald-400' 
                      : 'bg-[#152017] border-[#2ece72]/15 text-[#869486] hover:text-white hover:border-[#2ece72]/40'
                  }`}
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Tab Selectors */}
              <div className={`flex gap-1.5 p-1 rounded-xl border mb-3.5 text-xs font-bold ${
                isLight 
                  ? 'bg-emerald-50/80 border-emerald-200' 
                  : 'bg-black/40 border-[#3d4a3e]/20'
              }`}>
                <button
                  onClick={() => setActiveTab('columns')}
                  className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'columns' 
                      ? (isLight 
                          ? 'bg-white text-emerald-800 shadow-sm border border-emerald-300 font-extrabold' 
                          : 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20 font-bold')
                      : (isLight 
                          ? 'text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/50' 
                          : 'text-[#869486] hover:text-white')
                  }`}
                >
                  <Columns size={13} />
                  <span>{isRTL ? 'עמודות ושדות' : 'Columns'}</span>
                </button>

                <button
                  onClick={() => setActiveTab('preview')}
                  className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'preview' 
                      ? (isLight 
                          ? 'bg-white text-emerald-800 shadow-sm border border-emerald-300 font-extrabold' 
                          : 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20 font-bold')
                      : (isLight 
                          ? 'text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/50' 
                          : 'text-[#869486] hover:text-white')
                  }`}
                >
                  <FileSpreadsheet size={13} />
                  <span>{isRTL ? 'תצוגה מקדימה' : 'Preview Grid'}</span>
                </button>

                <button
                  onClick={() => setActiveTab('template')}
                  className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'template' 
                      ? (isLight 
                          ? 'bg-white text-emerald-800 shadow-sm border border-emerald-300 font-extrabold' 
                          : 'bg-[#1a2c1f] text-[#2ece72] border border-[#2ece72]/20 font-bold')
                      : (isLight 
                          ? 'text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/50' 
                          : 'text-[#869486] hover:text-white')
                  }`}
                >
                  <BookOpen size={13} />
                  <span>{isRTL ? 'קובץ גולמי' : 'Raw Text'}</span>
                </button>
              </div>

              {/* TAB CONTENTS */}
              <div className="overflow-y-auto pr-1 mb-3.5 text-xs max-h-[300px]">
                {activeTab === 'columns' && (
                  <div className="space-y-3 pr-1 text-left">
                    {columnDefinitions.map((col, colIdx) => (
                      <div 
                        key={`col-def-${col.field}-${colIdx}`} 
                        className={`border rounded-xl p-3 transition-all duration-200 ${
                          isLight 
                            ? 'bg-emerald-50/40 border-emerald-200/90 hover:border-emerald-300 hover:bg-emerald-50/70 shadow-2xs' 
                            : 'bg-[#121c14]/50 border-[#2ece72]/10 hover:border-[#2ece72]/25'
                        }`}
                      >
                        <div className={`flex items-center justify-between gap-2 border-b pb-1.5 mb-1.5 ${
                          isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'
                        }`}>
                          <code className={`font-mono text-[11.5px] font-black px-1.5 py-0.5 rounded ${
                            isLight 
                              ? 'text-emerald-800 bg-emerald-100/80 border border-emerald-200' 
                              : 'text-[#2ece72] bg-black/40 border border-[#2ece72]/20'
                          }`}>
                            {col.field}{col.required ? '*' : ''}
                          </code>
                          {col.required ? (
                            <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-extrabold uppercase tracking-wide border ${
                              isLight 
                                ? 'bg-rose-100 text-rose-700 border-rose-200' 
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}>
                              {isRTL ? 'שדה חובה*' : 'Required*'}
                            </span>
                          ) : (
                            <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-extrabold uppercase tracking-wide border ${
                              isLight 
                                ? 'bg-amber-100 text-amber-800 border-amber-200' 
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>
                              {isRTL ? 'שדה רשות' : 'Optional'}
                            </span>
                          )}
                        </div>
                        <p className={`leading-relaxed text-[11px] font-medium ${
                          isLight ? 'text-emerald-950' : 'text-[#dce5da]'
                        }`}>
                          {isRTL ? col.descHe : col.descEn}
                        </p>
                        <div className={`mt-1.5 flex items-center gap-1.5 text-[10px] ${
                          isLight ? 'text-emerald-700 font-bold' : 'text-[#869486]'
                        }`}>
                          <span>{isRTL ? 'דוגמה:' : 'Example:'}</span>
                          <code className={`font-mono px-1 py-0.5 rounded border ${
                            isLight 
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-200 font-semibold' 
                              : 'bg-black/40 text-gray-300 border-[#2ece72]/10'
                          }`}>
                            {col.example}
                          </code>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'preview' && (
                  <div className="space-y-3 pr-1 text-left">
                    <p className={`text-[11px] leading-relaxed font-semibold mb-2 ${
                      isLight ? 'text-emerald-800' : 'text-[#869486]'
                    }`}>
                      {isRTL 
                        ? 'הטבלה מדגימה כיצד עמודות ה-CSV ממופות לנכסים חדשים בתיק הנכסים שלך:' 
                        : 'This grid demonstrates how the CSV data layouts map directly onto properties in your portfolio:'}
                    </p>
                    
                    {/* Styled mock grid */}
                    <div className={`border rounded-xl overflow-hidden ${
                      isLight 
                        ? 'border-emerald-300 bg-white shadow-sm' 
                        : 'border-[#2ece72]/15 bg-black/30'
                    }`}>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-sans border-collapse text-[10px]/normal">
                          <thead>
                            <tr className={`border-b font-mono ${
                              isLight 
                                ? 'bg-emerald-100/90 border-emerald-300 text-emerald-950' 
                                : 'bg-[#121c14] border-[#2ece72]/15 text-[#2ece72]'
                            }`}>
                              <th className={`p-2 border-r whitespace-nowrap font-black ${isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'}`}>property_name*</th>
                              <th className={`p-2 border-r whitespace-nowrap font-black ${isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'}`}>property_address*</th>
                              <th className={`p-2 border-r whitespace-nowrap font-black ${isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'}`}>property_type*</th>
                              <th className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'}`}>property_currency</th>
                              <th className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200' : 'border-[#2ece72]/10'}`}>property_status</th>
                              <th className="p-2 whitespace-nowrap font-bold">property_image</th>
                            </tr>
                          </thead>
                          <tbody className={`divide-y font-mono ${
                            isLight 
                              ? 'divide-emerald-200 text-emerald-950' 
                              : 'divide-[#3d4a3e]/10 text-gray-300'
                          }`}>
                            <tr className={isLight ? 'bg-emerald-50/20' : ''}>
                              <td className={`p-2 border-r font-bold whitespace-nowrap ${isLight ? 'border-emerald-200 text-emerald-950' : 'border-[#3d4a3e]/10 text-white'}`}>Sunset Heights Villa</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>12 Park Lane NYC</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-emerald-800' : 'border-[#3d4a3e]/10 text-[#2ece72]'}`}>house</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-emerald-700' : 'border-[#3d4a3e]/10 text-emerald-400'}`}>usd</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>
                                <span className={`text-[9px] font-extrabold uppercase px-1 py-0.2 rounded border ${
                                  isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                }`}>ready</span>
                              </td>
                              <td className={`p-2 truncate max-w-[100px] whitespace-nowrap ${isLight ? 'text-emerald-700' : 'text-gray-400'}`}>https://images.unsplash.com/...</td>
                            </tr>
                            <tr className={isLight ? 'bg-white' : 'bg-white/[0.01]'}>
                              <td className={`p-2 border-r font-bold whitespace-nowrap ${isLight ? 'border-emerald-200 text-emerald-950' : 'border-[#3d4a3e]/10 text-white'}`}>Modern Downtown Loft</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>450 Broadway St</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-emerald-800' : 'border-[#3d4a3e]/10 text-[#2ece72]'}`}>apartment</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-emerald-700' : 'border-[#3d4a3e]/10 text-emerald-400'}`}>usd</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>
                                <span className={`text-[9px] font-extrabold uppercase px-1 py-0.2 rounded border ${
                                  isLight ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}>work</span>
                              </td>
                              <td className={`p-2 truncate max-w-[100px] whitespace-nowrap ${isLight ? 'text-emerald-700' : 'text-gray-400'}`}>https://images.unsplash.com/...</td>
                            </tr>
                            <tr className={isLight ? 'bg-emerald-50/20' : ''}>
                              <td className={`p-2 border-r font-bold whitespace-nowrap ${isLight ? 'border-emerald-200 text-emerald-950' : 'border-[#3d4a3e]/10 text-white'}`}>Industrial Storage Hub</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>80 Industrial Way</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-emerald-800' : 'border-[#3d4a3e]/10 text-[#2ece72]'}`}>storage</td>
                              <td className={`p-2 border-r whitespace-nowrap font-bold ${isLight ? 'border-emerald-200 text-sky-800' : 'border-[#3d4a3e]/10 text-blue-400'}`}>ils</td>
                              <td className={`p-2 border-r whitespace-nowrap ${isLight ? 'border-emerald-200' : 'border-[#3d4a3e]/10'}`}>
                                <span className={`text-[9px] font-extrabold uppercase px-1 py-0.2 rounded border ${
                                  isLight ? 'bg-sky-100 text-sky-800 border-sky-300' : 'bg-blue-500/15 text-blue-400 border-blue-500/20'
                                }`}>plan</span>
                              </td>
                              <td className={`p-2 italic whitespace-nowrap ${isLight ? 'text-emerald-500 font-medium' : 'text-gray-500'}`}>empty</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'template' && (
                  <div className="space-y-2.5 pr-1 text-left">
                    <p className={`text-[11px] font-semibold leading-relaxed ${
                      isLight ? 'text-emerald-800' : 'text-[#869486]'
                    }`}>
                      {isRTL 
                        ? 'העתק את קוד המקור הבא עם כותרות ה-CSV, שמור בסיומת קובץ .csv וייבא ישירות:' 
                        : 'Copy this raw CSV template. Paste it into any text editor, save it as a file with a `.csv` extension, and upload it:'}
                    </p>
                    
                    <div className="relative">
                      <pre className={`p-3 rounded-xl border text-[10.5px] font-mono leading-normal overflow-x-auto whitespace-pre ${
                        isLight 
                          ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950 font-semibold' 
                          : 'bg-black/60 border-[#2ece72]/15 text-gray-300'
                      }`}>
                        {rawCSVTemplate}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className={`pt-3 border-t flex flex-col sm:flex-row gap-2.5 font-bold ${
                isLight ? 'border-emerald-200' : 'border-[#2ece72]/15'
              }`}>
                <button
                  onClick={handleCopy}
                  className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-[11.5px] active:scale-95 cursor-pointer font-extrabold ${
                    isLight 
                      ? 'bg-white border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 shadow-xs' 
                      : 'bg-[#121c14] border-[#2ece72]/30 text-[#2ece72] hover:bg-[#1a2c1f]'
                  }`}
                >
                  {copied ? <Check size={14} strokeWidth={2.5} /> : <Copy size={14} />}
                  <span>
                    {copied 
                      ? (isRTL ? 'הועתק! 👍' : 'Copied! 👍') 
                      : (isRTL ? 'העתק תבנית לדוגמה' : 'Copy Sample CSV')
                    }
                  </span>
                </button>

                <button
                  onClick={handleDownload}
                  className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[11.5px] active:scale-95 cursor-pointer font-black ${
                    isLight 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/25' 
                      : 'bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b]'
                  }`}
                >
                  <Download size={14} strokeWidth={2.5} />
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
