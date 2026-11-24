import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, 
  FileText, 
  UploadCloud, 
  Loader2, 
  ShieldCheck, 
  AlertTriangle, 
  Check, 
  Copy, 
  Printer, 
  Share2,
  X, 
  FileSearch, 
  Building2, 
  Scale, 
  DollarSign, 
  Lightbulb, 
  UserCheck, 
  Receipt, 
  FileQuestion,
  Stethoscope,
  Trash2,
  Calendar,
  Sparkles,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { GenericDrawer } from './LegacyHelpers';
import { auth, logAnalyticsEvent } from '../lib/firebase';
import { getDocumentScans, saveDocumentScan, deleteDocumentScan } from '../lib/firestoreService';
import Markdown from 'react-markdown';

interface SmartDocsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language?: string;
  theme?: string;
}

export function SmartDocsDrawer({
  isOpen,
  onClose,
  language = 'en',
  theme = 'dark'
}: SmartDocsDrawerProps) {
  const isLight = theme === 'light';
  const isHebrew = language === 'he';
  const isArabic = language === 'ar';
  const isRTL = isHebrew || isArabic;

  const [analyzing, setAnalyzing] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<number>(0);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [isReportRelevant, setIsReportRelevant] = useState<boolean>(true);
  const [activeFileName, setActiveFileName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [scans, setScans] = useState<any[]>([]);
  const [loadingScans, setLoadingScans] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Load scans from firestore
  const loadScans = async () => {
    if (!auth.currentUser) return;
    setLoadingScans(true);
    try {
      const data = await getDocumentScans(auth.currentUser.uid);
      const sorted = data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setScans(sorted);
    } catch (err) {
      console.error('Failed to load scans:', err);
    } finally {
      setLoadingScans(false);
    }
  };

  useEffect(() => {
    if (isOpen && auth.currentUser) {
      loadScans();
    }
  }, [isOpen]);

  // Phase animation during analysis
  useEffect(() => {
    if (!analyzing) {
      setUploadPhase(0);
      return;
    }
    setUploadPhase(1);
    const t1 = setTimeout(() => setUploadPhase(2), 1200);
    const t2 = setTimeout(() => setUploadPhase(3), 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [analyzing]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError(isHebrew ? "הקובץ חורג מהגודל המרבי של 5MB" : isArabic ? "حجم الملف يتجاوز الحد الأقصى 5 ميغابايت" : "File exceeds maximum size of 5MB");
      return;
    }
    setCurrentFile(file);
    setActiveFileName(file.name);
    analyzeDocument(file);
  };

  const analyzeDocument = async (file: File) => {
    setAnalyzing(true);
    setError(null);
    setReport(null);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        let base64Data = "";
        if (reader.result) {
          const resultStr = reader.result.toString();
          const commaIndex = resultStr.indexOf(",");
          if (commaIndex !== -1) {
            base64Data = resultStr.substring(commaIndex + 1);
          }
        }

        logAnalyticsEvent('use_smart_docs', { fileName: file.name, mimeType: file.type });

        const response = await fetch("/api/smart-docs/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            base64Data,
            language
          })
        });

        if (!response.ok) throw new Error("Failed to analyze document");
        const data = await response.json();

        const reportText: string = data.text || "";
        const isIrrelevant = reportText.includes("שאינו קשור לנדל״ן") || 
                             reportText.includes("NON-REAL ESTATE") || 
                             reportText.includes("IRRELEVANT DOCUMENT") ||
                             data.isRelevant === false;
        
        setIsReportRelevant(!isIrrelevant);

        // Save to Firestore
        const scanId = 'scan_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
        const newScan = {
          id: scanId,
          fileName: file.name,
          mimeType: file.type || 'application/pdf',
          report: reportText,
          isRelevant: !isIrrelevant,
          ownerId: auth.currentUser?.uid || 'anonymous',
          createdAt: new Date().toISOString()
        };

        if (auth.currentUser) {
          await saveDocumentScan(auth.currentUser.uid, newScan);
          await loadScans();
        } else {
          setScans(prev => [newScan, ...prev]);
        }

        setReport(reportText);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      setError(isHebrew ? "נכשל בניתוח המסמך. אנא נסה שוב." : isArabic ? "فشل تحليل المستند. يرجى المحاولة مرة أخرى." : "Failed to analyze document. Please try again.");
    } finally {
      setAnalyzing(false);
      setCurrentFile(null);
    }
  };

  const handleSelectScan = (scan: any) => {
    setActiveFileName(scan.fileName || '');
    setReport(scan.report);
    const isIrrelevant = scan.report?.includes("שאינו קשור לנדל״ן") || 
                         scan.report?.includes("NON-REAL ESTATE") || 
                         scan.report?.includes("IRRELEVANT DOCUMENT") ||
                         scan.isRelevant === false;
    setIsReportRelevant(!isIrrelevant);
  };

  const handleDeleteScan = async (scanId: string) => {
    try {
      if (auth.currentUser) {
        await deleteDocumentScan(scanId);
        await loadScans();
      } else {
        setScans(prev => prev.filter(s => s.id !== scanId));
      }
      setDeleteConfirmId(null);
    } catch (err) {
      console.error(err);
      setError(isHebrew ? "נכשל במחיקת הסריקה." : isArabic ? "فشل حذف السجل." : "Failed to delete scan.");
    }
  };

  const handleCopyReport = () => {
    if (!report) return;
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareReport = async () => {
    if (!report) return;
    const docTitle = activeFileName ? `Smart Docs AI - ${activeFileName}` : 'Smart Docs AI Report';
    const textToShare = `${docTitle}\n\n${report}`;

    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ title: docTitle, text: textToShare })) {
      try {
        await navigator.share({
          title: docTitle,
          text: textToShare
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Share error:', err);
        }
      }
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(textToShare);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrintReport = () => {
    if (!report) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html dir="${isRTL ? 'rtl' : 'ltr'}">
        <head>
          <title>Smart Docs AI - ${activeFileName}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #111; line-height: 1.6; }
            h1, h2, h3 { color: #0d5f2a; margin-top: 24px; }
            pre, blockquote { background: #f4f7f4; padding: 16px; border-left: 4px solid #0d5f2a; border-radius: 6px; }
            ul, ol { padding-inline-start: 24px; }
            .header { border-bottom: 2px solid #0d5f2a; padding-bottom: 12px; margin-bottom: 24px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>PropertyGenius • Smart Docs AI Report</h2>
            <p><strong>Document:</strong> ${activeFileName} | <strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <div>${report.replace(/#/g, '').replace(/\n/g, '<br/>')}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // Helper to format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Detect document type icon / badge
  const getDocumentCategoryBadge = () => {
    const fn = (activeFileName || '').toLowerCase();
    const rep = (report || '').toLowerCase();
    if (!isReportRelevant || rep.includes('רפואי') || rep.includes('medical') || fn.includes('medical') || fn.includes('health') || fn.includes('blood')) {
      return {
        label: isHebrew ? 'מסמך רפואי / אינו נדל״ן' : isArabic ? 'مستند طبي / غير عقاري' : 'Medical / Non-Real Estate',
        icon: Stethoscope,
        color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30'
      };
    }
    if (fn.includes('cv') || fn.includes('resume') || rep.includes('קורות חיים') || rep.includes('resume')) {
      return {
        label: isHebrew ? 'פרופיל שוכר / קורות חיים' : isArabic ? 'ملف المستأجر / السيرة الذاتية' : 'Tenant Profile / Resume',
        icon: UserCheck,
        color: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/30'
      };
    }
    if (fn.includes('invoice') || fn.includes('bill') || fn.includes('receipt') || rep.includes('חשבונית')) {
      return {
        label: isHebrew ? 'חשבונית / הוצאות נכס' : isArabic ? 'فاتورة / مصاريف العقار' : 'Invoice & Property Expense',
        icon: Receipt,
        color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30'
      };
    }
    if (fn.includes('lease') || fn.includes('rent') || rep.includes('שכירות')) {
      return {
        label: isHebrew ? 'הסכם שכירות נדל״ן' : isArabic ? 'عقد إيجار عقاري' : 'Lease Agreement',
        icon: Building2,
        color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      };
    }
    return {
      label: isHebrew ? 'מסמך נדל״ן' : isArabic ? 'مستند عقاري' : 'Real Estate Document',
      icon: Scale,
      color: 'text-[#129c47] dark:text-[#2ece72] bg-[#129c47]/10 border-[#129c47]/30'
    };
  };

  const badge = getDocumentCategoryBadge();
  const BadgeIcon = badge.icon;

  return (
    <GenericDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={isHebrew ? "ניתוח מסמכים חכם • Smart Docs AI" : isArabic ? "محلل المستندات الذكي بالذكاء الاصطناعي • Smart Docs AI" : "Smart Docs AI Document Analyzer"}
      icon={<ClipboardList size={22} />}
      color="orange"
    >
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Upload State */}
        {!report && !analyzing && (
          <div
            id="smart-docs-dropzone"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl h-56 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer p-6 text-center select-none group relative overflow-hidden ${
              dragActive
                ? (isLight ? 'border-[#129c47] bg-[#129c47]/10 scale-[1.01]' : 'border-[#2ece72] bg-[#2ece72]/15 shadow-[0_0_30px_rgba(46,206,114,0.25)] scale-[1.01]')
                : (isLight ? 'border-[#d1dbd2] bg-white hover:border-[#129c47] hover:bg-[#f9fbf9] shadow-sm' : 'border-[#2ece72]/20 bg-[#1a211b]/60 hover:border-[#2ece72]/60 hover:bg-[#1a211b]')
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp,.txt"
              className="hidden"
            />
            
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-sm ${
              isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/15 text-[#2ece72]'
            }`}>
              <UploadCloud size={34} strokeWidth={2.2} className="group-hover:-translate-y-1 transition-transform" />
            </div>

            <div className="space-y-1.5 max-w-md">
              <p className={`font-black text-sm md:text-base tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {isHebrew ? "גרור ושחרר מסמך כאן או לחץ להעלאה" : isArabic ? "اسحب وأفلت المستند هنا أو اضغط للاستعراض" : "Drag & drop document here or click to browse"}
              </p>
              <p className={`text-[11px] leading-relaxed font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {isHebrew 
                  ? "תומך בחוזי שכירות, הסכמי מכר, קורות חיים, חשבוניות, PDF, DOCX ותמונות • עד 5MB"
                  : isArabic
                    ? "يدعم عقود الإيجار، اتفاقيات البيع، السير الذاتية، الفواتير، PDF، DOCX والصور • حتى 5 ميغابايت"
                    : "Supports Leases, Sale Contracts, Tenant CVs, Invoices, PDF, DOCX & Images • Max 5MB"}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border ${
                isLight ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-[#121c15] border-[#2ece72]/20 text-[#869486]'
              }`}>
                PDF • DOCX • JPG • PNG
              </span>
              <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                isLight ? 'bg-[#129c47]/10 border-[#129c47]/30 text-[#129c47]' : 'bg-[#2ece72]/15 border-[#2ece72]/30 text-[#2ece72]'
              }`}>
                <Sparkles size={12} />
                {isHebrew ? 'סריקת AI חכמה' : isArabic ? 'تحليل الذكاء الاصطناعي' : 'AI Analysis'}
              </span>
            </div>
          </div>
        )}

        {/* Dynamic Loading Animation (Spinning Wheel & Progress Feedback) */}
        {analyzing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`min-h-[260px] rounded-2xl border flex flex-col items-center justify-center gap-5 p-7 text-center shadow-lg relative overflow-hidden ${
              isLight 
                ? 'bg-white border-[#d1dbd2] text-[#0f1811]' 
                : 'bg-gradient-to-b from-[#1a211b] to-[#121c15] border-[#2ece72]/30 text-white'
            }`}
          >
            {/* Spinning Wheel with Orbital Pulsing Rings */}
            <div className="relative flex items-center justify-center my-2">
              <div className={`absolute w-20 h-20 rounded-full animate-ping opacity-20 ${
                isLight ? 'bg-[#129c47]' : 'bg-[#2ece72]'
              }`} />
              <div className={`absolute w-24 h-24 rounded-full border-2 border-dashed animate-spin duration-700 opacity-40 ${
                isLight ? 'border-[#129c47]' : 'border-[#2ece72]'
              }`} />
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-md relative z-10 ${
                isLight ? 'bg-[#129c47]/15 text-[#129c47]' : 'bg-[#2ece72]/20 text-[#2ece72]'
              }`}>
                <Loader2 size={36} className="animate-spin" />
              </div>
            </div>

            <div className="space-y-2 max-w-md">
              <div className="flex items-center justify-center gap-2">
                <Sparkles size={16} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                <p className={`font-black text-base tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {uploadPhase === 1 && (isHebrew ? "מעלה ומעבד מסמך ברקע..." : isArabic ? "جارٍ رفع ومعالجة الملف في الخلفية..." : "Uploading & processing file in background...")}
                  {uploadPhase === 2 && (isHebrew ? "Smart Docs AI סורק ומנתח תכנים..." : isArabic ? "Smart Docs AI يقوم بمسح وتحليل المحتوى..." : "Smart Docs AI scanning & parsing content...")}
                  {uploadPhase >= 3 && (isHebrew ? "מפיק תובנות, סעיפים ואימות התאמה..." : isArabic ? "استخراج الرؤى والبنود والتحقق من الملاءمة..." : "Generating deep insights & relevance validation...")}
                </p>
              </div>

              {currentFile && (
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-bold border ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-[#121c15] border-[#2ece72]/20 text-[#dce5da]'
                }`}>
                  <FileText size={13} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
                  <span className="truncate max-w-[220px]">{currentFile.name}</span>
                  <span className="opacity-60">•</span>
                  <span>{formatFileSize(currentFile.size)}</span>
                </div>
              )}

              <p className={`text-xs leading-relaxed font-semibold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {isHebrew 
                  ? "המסמך מנותח באמצעות מודל בינה מלאכותית מתקדם לחילוץ סעיפים משפטיים, תנאים פיננסיים וסיכונים."
                  : isArabic
                    ? "يتم تحليل المستند بواسطة نماذج ذكاء اصطناعي متقدمة لاستخراج البنود القانونية والشروط المالية ومؤشرات المخاطر."
                    : "Document is being evaluated by advanced AI models to extract key legal covenants, financial terms, and risk indicators."}
              </p>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-2 pt-2">
              <div className={`h-1.5 rounded-full transition-all duration-500 ${
                uploadPhase >= 1 ? (isLight ? 'w-8 bg-[#129c47]' : 'w-8 bg-[#2ece72]') : 'w-3 bg-slate-300 dark:bg-slate-700'
              }`} />
              <div className={`h-1.5 rounded-full transition-all duration-500 ${
                uploadPhase >= 2 ? (isLight ? 'w-8 bg-[#129c47]' : 'w-8 bg-[#2ece72]') : 'w-3 bg-slate-300 dark:bg-slate-700'
              }`} />
              <div className={`h-1.5 rounded-full transition-all duration-500 ${
                uploadPhase >= 3 ? (isLight ? 'w-8 bg-[#129c47]' : 'w-8 bg-[#2ece72]') : 'w-3 bg-slate-300 dark:bg-slate-700'
              }`} />
            </div>
          </motion.div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl text-red-500 text-xs font-bold text-center flex items-center justify-center gap-2">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Beautiful Executive Report Presentation */}
        {report && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Top Report Header Bar */}
            <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-sm ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'
            }`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2.5 rounded-xl border flex-shrink-0 ${badge.color}`}>
                  <BadgeIcon size={20} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>
                  <h3 className={`font-black text-sm md:text-base truncate max-w-[240px] sm:max-w-xs md:max-w-md mt-0.5 ${
                    isLight ? 'text-[#0f1811]' : 'text-white'
                  }`}>
                    {activeFileName || (isHebrew ? "דוח ניתוח מסמך" : isArabic ? "تقرير تحليل المستند" : "Document Analysis Report")}
                  </h3>
                </div>
              </div>

              {/* Action Buttons: Copy, Share, Print, Analyze New */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  id="smart-docs-copy-btn"
                  onClick={handleCopyReport}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
                    copied 
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : (isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800' : 'bg-[#121c15] hover:bg-[#1a211b] border-[#2ece72]/30 text-[#dce5da]')
                  }`}
                  title={isHebrew ? "העתק דוח" : isArabic ? "نسخ التقرير" : "Copy Report"}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? (isHebrew ? "הועתק!" : isArabic ? "تم النسخ!" : "Copied!") : (isHebrew ? "העתק" : isArabic ? "نسخ" : "Copy")}</span>
                </button>

                <button
                  id="smart-docs-share-btn"
                  onClick={handleShareReport}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
                    shared
                      ? 'bg-blue-600 text-white border-blue-700'
                      : (isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800' : 'bg-[#121c15] hover:bg-[#1a211b] border-[#2ece72]/30 text-[#dce5da]')
                  }`}
                  title={isHebrew ? "שתף דוח" : isArabic ? "مشاركة التقرير" : "Share Report"}
                >
                  {shared ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{shared ? (isHebrew ? "שותף!" : isArabic ? "تمت المشاركة!" : "Shared!") : (isHebrew ? "שתף" : isArabic ? "مشاركة" : "Share")}</span>
                </button>

                <button
                  id="smart-docs-print-btn"
                  onClick={handlePrintReport}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800' : 'bg-[#121c15] hover:bg-[#1a211b] border-[#2ece72]/30 text-[#dce5da]'
                  }`}
                  title={isHebrew ? "הדפס / יצא" : isArabic ? "طباعة / تصدير" : "Print / Export"}
                >
                  <Printer size={14} />
                  <span>{isHebrew ? "הדפס" : isArabic ? "طباعة" : "Print"}</span>
                </button>

                <button
                  id="smart-docs-new-btn"
                  onClick={() => {
                    setReport(null);
                    setActiveFileName('');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black text-white transition-all cursor-pointer shadow-sm active:scale-95 ${
                    isLight ? 'bg-[#129c47] hover:bg-[#0f823a]' : 'bg-[#2ece72] hover:bg-[#28b865] text-[#0a140d]'
                  }`}
                >
                  {isHebrew ? "ניתוח מסמך חדש" : isArabic ? "تحليل مستند جديد" : "Analyze New"}
                </button>
              </div>
            </div>

            {/* Relevance Alert Banner (Non-Real Estate / Medical Document) */}
            {!isReportRelevant && (
              <div className={`p-4 rounded-2xl border flex items-start gap-3 shadow-md ${
                isLight 
                  ? 'bg-amber-50 border-amber-300 text-amber-950' 
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              }`}>
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5">
                  <AlertTriangle size={20} />
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-black text-sm text-amber-700 dark:text-amber-300">
                    {isHebrew ? "שים לב: המסמך שהועלה אינו בתחום הנדל״ן או ההשקעות" : isArabic ? "تنبيه: تم اكتشاف مستند غير عقاري أو استثماري" : "Notice: Non-Real Estate Document Detected"}
                  </p>
                  <p className="leading-relaxed opacity-90 font-medium">
                    {isHebrew 
                      ? "המערכת זיהתה מסמך שאינו קשור לניהול נכסים, הסכמי שכירות או השקעות (כגון מסמך רפואי / אישי). Smart Docs AI ביצע סריקה כללית בלבד. לקבלת ניתוח מקיף מומלץ להעלות חוזי שכירות, הסכמי מכר או מסמכים פיננסיים."
                      : isArabic
                        ? "اكتشف النظام مستنداً غير مرتبط بإدارة العقارات أو عقود الإيجار أو الاستثمارات (مثل تقرير طبي / شخصي). يقدم Smart Docs AI ملخصاً عاماً أدناه. للحصول على تحليل تفصيلي، يرجى رفع عقود إيجار أو اتفاقيات بيع أو بيانات مالية."
                        : "The system detected a document unrelated to real estate management, leases, or property investments (such as a medical/personal record). A general overview is provided below. For full analytics, please upload property leases, purchase contracts, or financial statements."}
                  </p>
                </div>
              </div>
            )}

            {/* Formatted Modern Executive Insights Container */}
            <div 
              className={`p-5 sm:p-7 rounded-2xl border text-sm leading-relaxed overflow-y-auto max-h-[520px] shadow-sm space-y-4 ${
                isLight 
                  ? 'bg-[#fbfcfb] border-[#d1dbd2] text-[#0f1811]' 
                  : 'bg-[#121c15] border-[#2ece72]/25 text-[#dce5da]'
              }`}
              dir="auto"
            >
              <Markdown
                components={{
                  h1: ({ children, ...props }) => (
                    <div className={`p-4 mb-5 rounded-2xl border flex items-center gap-3 shadow-sm ${
                      isLight 
                        ? 'bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white border-emerald-200/80 text-emerald-950' 
                        : 'bg-gradient-to-r from-[#129c47]/20 via-[#1a231c] to-[#121c15] border-[#2ece72]/30 text-emerald-300'
                    }`}>
                      <div className={`p-2 rounded-xl shrink-0 ${isLight ? 'bg-emerald-500/15 text-emerald-700' : 'bg-[#2ece72]/20 text-[#2ece72]'}`}>
                        <FileText size={20} />
                      </div>
                      <h1 className="text-sm sm:text-base md:text-lg font-black tracking-tight flex-1" {...props}>
                        {children}
                      </h1>
                    </div>
                  ),
                  h2: ({ children, ...props }) => (
                    <div className={`mt-6 mb-3 pt-3 pb-1.5 border-b flex items-center gap-2 ${
                      isLight ? 'border-slate-200 text-slate-900' : 'border-white/10 text-white'
                    }`}>
                      <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider flex items-center gap-2 text-emerald-700 dark:text-[#2ece72]" {...props}>
                        {children}
                      </h2>
                    </div>
                  ),
                  h3: ({ children, ...props }) => (
                    <h3 className={`text-xs sm:text-sm font-extrabold mt-4 mb-2 ${
                      isLight ? 'text-slate-800' : 'text-slate-200'
                    }`} {...props}>
                      {children}
                    </h3>
                  ),
                  p: ({ children, ...props }) => (
                    <p className={`text-xs sm:text-sm leading-relaxed my-2.5 font-normal ${
                      isLight ? 'text-slate-700' : 'text-[#dce5da]'
                    }`} {...props}>
                      {children}
                    </p>
                  ),
                  ul: ({ children, ...props }) => (
                    <ul className="space-y-2.5 my-3 list-none p-0" {...props}>
                      {children}
                    </ul>
                  ),
                  ol: ({ children, ...props }) => (
                    <ol className="space-y-2.5 my-3 list-none p-0" {...props}>
                      {children}
                    </ol>
                  ),
                  li: ({ children, ...props }) => (
                    <li className={`p-3 sm:p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed transition-all flex items-start gap-3 shadow-xs ${
                      isLight 
                        ? 'bg-white border-slate-200/90 text-slate-800 hover:border-emerald-300 hover:bg-slate-50/50' 
                        : 'bg-[#18221a] border-[#2ece72]/20 hover:border-[#2ece72]/45 text-[#dce5da]'
                    }`} {...props}>
                      <span className="w-2 h-2 rounded-full bg-[#129c47] dark:bg-[#2ece72] shrink-0 mt-1.5 shadow-xs" />
                      <div className="flex-1 min-w-0 font-medium">{children}</div>
                    </li>
                  ),
                  strong: ({ children, ...props }) => (
                    <strong className={`font-black ${
                      isLight ? 'text-emerald-800 dark:text-[#2ece72]' : 'text-emerald-400 font-extrabold'
                    }`} {...props}>
                      {children}
                    </strong>
                  ),
                  hr: () => (
                    <div className={`my-5 border-t ${
                      isLight ? 'border-slate-200' : 'border-white/10'
                    }`} />
                  ),
                  blockquote: ({ children, ...props }) => (
                    <blockquote className={`p-4 my-3.5 rounded-2xl border-l-4 sm:border-l-[5px] border flex items-start gap-3 text-xs sm:text-sm shadow-xs ${
                      isLight 
                        ? 'bg-amber-50/80 border-l-amber-500 border-amber-200 text-amber-950' 
                        : 'bg-amber-950/25 border-l-amber-400 border-amber-500/30 text-amber-200'
                    }`} {...props}>
                      <AlertTriangle size={17} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <div className="flex-1">{children}</div>
                    </blockquote>
                  )
                }}
              >
                {report}
              </Markdown>
            </div>
          </motion.div>
        )}

        {/* Recent Scans Archive */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${
              isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'
            }`}>
              <Calendar size={13} />
              <span>{isHebrew ? "סריקות אחרונות שנשמרו" : isArabic ? "سجل عمليات المسح الأخيرة" : "Recent Scans History"}</span>
            </h4>
            <span className={`text-[10px] font-bold ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {scans.length} {isHebrew ? "מסמכים" : isArabic ? "عمليات مسح" : "scans"}
            </span>
          </div>

          {loadingScans ? (
            <div className={`flex items-center justify-center p-6 rounded-2xl border ${
              isLight ? 'bg-white border-[#d1dbd2] text-[#4a5a4c]' : 'bg-[#1a211b]/50 border-[#2ece72]/20 text-[#869486]'
            }`}>
              <Loader2 size={20} className="animate-spin mr-2" />
              <span className="text-xs font-bold">{isHebrew ? "טוען סריקות..." : isArabic ? "جارٍ تحميل السجلات..." : "Loading scans..."}</span>
            </div>
          ) : scans.length === 0 ? (
            <p className={`text-xs italic text-center py-6 rounded-2xl border ${
              isLight ? 'bg-white border-[#d1dbd2] text-[#4a5a4c]' : 'bg-[#1a211b]/30 border-[#2ece72]/20 text-[#869486]'
            }`}>
              {isHebrew ? "אין סריקות קודמות שמורות בחשבון" : isArabic ? "لا توجد عمليات مسح سابقة محفوظة في الحساب" : "No recent scans available in history"}
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {scans.map((scan, idx) => {
                const isScanIrrelevant = scan.report?.includes("שאינו קשור לנדל״ן") || 
                                         scan.report?.includes("NON-REAL ESTATE") || 
                                         scan.report?.includes("IRRELEVANT DOCUMENT") ||
                                         scan.isRelevant === false;
                return (
                  <div
                    key={`smart-scan-${scan.id}-${idx}`}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all group cursor-pointer ${
                      activeFileName === scan.fileName
                        ? (isLight ? 'bg-[#129c47]/10 border-[#129c47]' : 'bg-[#2ece72]/15 border-[#2ece72]')
                        : (isLight ? 'bg-white hover:bg-[#f4f7f4] border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] hover:bg-[#222a23] border-[#2ece72]/20')
                    }`}
                    onClick={() => handleSelectScan(scan)}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`p-2 rounded-xl shrink-0 ${
                        isScanIrrelevant 
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : (isLight ? 'bg-[#129c47]/15 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]')
                      }`}>
                        {isScanIrrelevant ? <AlertTriangle size={18} /> : <FileText size={18} />}
                      </div>

                      <div className="min-w-0 flex-1 text-left" dir="ltr">
                        <p className={`text-xs sm:text-sm font-bold truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {scan.fileName}
                        </p>
                        <p className={`text-[10px] font-semibold mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {new Date(scan.createdAt).toLocaleDateString(isHebrew ? 'he-IL' : isArabic ? 'ar-EG' : 'en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {isScanIrrelevant && (
                        <span className="text-[9px] bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-black border border-amber-500/30">
                          {isHebrew ? 'לא נדל״ן' : isArabic ? 'غير عقاري' : 'NON-RE'}
                        </span>
                      )}

                      {deleteConfirmId === scan.id ? (
                        <div className="flex items-center gap-1.5 bg-[#e74c3c]/10 border border-[#e74c3c]/30 rounded-lg p-1 animate-in fade-in duration-150">
                          <button
                            onClick={() => handleDeleteScan(scan.id)}
                            className="text-[#e74c3c] hover:bg-[#e74c3c]/20 px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer"
                          >
                            {isHebrew ? "מחק" : isArabic ? "حذف" : "Delete"}
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="text-[#869486] hover:bg-[#869486]/10 px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer"
                          >
                            {isHebrew ? "ביטול" : isArabic ? "إلغاء" : "Cancel"}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(scan.id)}
                          className="text-[#869486] hover:text-[#e74c3c] p-1.5 rounded-lg hover:bg-[#e74c3c]/10 transition-colors cursor-pointer"
                          title={isHebrew ? "מחק סריקה" : isArabic ? "حذف المسح" : "Delete Scan"}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </GenericDrawer>
  );
}
