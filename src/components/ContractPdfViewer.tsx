import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  Printer, 
  FileCheck2, 
  ShieldCheck, 
  FileText, 
  Sparkles, 
  Scale, 
  Building2, 
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export interface ContractPdfViewerProps {
  pdfBlob?: Blob | null;
  markdownContent?: string;
  contractText?: string;
  fileName?: string;
  contractType?: string;
  country?: string;
  languages?: string[];
  onDownload?: () => void;
  onReset?: () => void;
  onBack?: () => void;
  isLight?: boolean;
}

export const ContractPdfViewer: React.FC<ContractPdfViewerProps> = ({
  pdfBlob,
  markdownContent,
  contractText,
  fileName,
  contractType = 'Lease',
  country = 'United States',
  languages = ['en'],
  onDownload,
  onReset,
  onBack,
  isLight: isLightProp
}) => {
  const { language, isRTL, theme } = useLanguage();
  const isLight = isLightProp !== undefined ? isLightProp : theme === 'light';
  
  const fullText = (markdownContent || contractText || '').trim();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'paper' | 'pdf' | 'text'>('paper');
  const [copied, setCopied] = useState(false);

  const handleBack = () => {
    if (onBack) onBack();
    else if (onReset) onReset();
  };

  useEffect(() => {
    if (!pdfBlob) return;
    const url = URL.createObjectURL(pdfBlob);
    setBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [pdfBlob]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDirectDownload = () => {
    if (onDownload) {
      onDownload();
      return;
    }
    if (pdfBlob) {
      const url = blobUrl || URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `${contractType}_Agreement_${country.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleOpenNewTab = () => {
    if (blobUrl) {
      window.open(blobUrl, '_blank');
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html dir="${isRTL || languages.includes('he') || languages.includes('ar') ? 'rtl' : 'ltr'}">
          <head>
            <title>${fileName || `${contractType} Agreement - ${country}`}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #111; line-height: 1.6; }
              h1 { font-size: 20px; text-transform: uppercase; border-bottom: 2px solid #2ecc71; padding-bottom: 8px; margin-bottom: 20px; }
              h2, h3 { font-size: 15px; margin-top: 24px; margin-bottom: 8px; }
              p, li { font-size: 12px; margin-bottom: 6px; }
              hr { border: none; border-top: 1px solid #ddd; margin: 20px 0; }
              .stamp { display: inline-block; padding: 4px 10px; border: 1px solid #2ecc71; border-radius: 4px; font-weight: bold; font-size: 11px; margin-bottom: 15px; color: #00873d; }
              .sign-grid { display: flex; justify-content: space-between; margin-top: 50px; }
              .sign-box { width: 45%; border-top: 1px solid #999; padding-top: 8px; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="stamp">OFFICIAL BILINGUAL REAL ESTATE AGREEMENT • ${country.toUpperCase()}</div>
            ${fullText.replace(/\n\n/g, '<br/><br/>').replace(/### (.*?)\n/g, '<h3>$1</h3>').replace(/## (.*?)\n/g, '<h2>$1</h2>').replace(/# (.*?)\n/g, '<h1>$1</h1>')}
            <div class="sign-grid">
              <div class="sign-box">Party A (Seller / Landlord) Signature<br/><br/>Date: ________________________</div>
              <div class="sign-box">Party B (Buyer / Tenant) Signature<br/><br/>Date: ________________________</div>
            </div>
            <script>window.onload = function() { window.print(); };</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Helper to parse lines into structured document display
  const documentSections = React.useMemo(() => {
    const rawParagraphs = fullText.split(/\n\n+/);
    return rawParagraphs.map((para, idx) => {
      const isH1 = para.startsWith('# ');
      const isH2 = para.startsWith('## ');
      const isH3 = para.startsWith('### ');
      const isDivider = para.startsWith('---');

      return {
        id: idx,
        isH1,
        isH2,
        isH3,
        isDivider,
        text: para.replace(/^#+\s*/, '').trim()
      };
    });
  }, [fullText]);

  return (
    <div className="space-y-4 text-left">
      {/* Top Header & Navigation Bar */}
      <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
        isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121c14] border-[#2ecc71]/20'
      }`}>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleBack}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              isLight 
                ? 'bg-slate-100 text-slate-800 hover:bg-[#2ecc71]/15 hover:text-[#005027] border border-slate-200' 
                : 'bg-[#1a211b] text-white/90 hover:bg-[#2ecc71]/20 hover:text-[#2ecc71] border border-[#3d4a3e]/40'
            }`}
            title={language === 'he' ? 'חזור להגדרות החוזה' : 'Back to Contract Settings'}
          >
            <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
            <span>{language === 'he' ? 'חזור לעריכה' : 'Back to Settings'}</span>
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

          <div>
            <div className="flex items-center gap-2">
              <span className={`font-extrabold text-xs tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {fileName || `${contractType} Agreement (${country})`}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/30">
                Verified
              </span>
            </div>
            <p className={`text-[10px] ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {language === 'he' ? 'חוזה משפטי מלא מוכן לצפייה, הדפסה והורדה' : 'Jurisdiction-compliant contract ready for review & download'}
            </p>
          </div>
        </div>

        {/* View Mode & Actions Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className={`flex rounded-xl p-1 border ${
            isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/30'
          }`}>
            <button
              type="button"
              onClick={() => setViewMode('paper')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'paper'
                  ? 'bg-[#2ecc71] text-[#0e150f] shadow-sm'
                  : isLight ? 'text-gray-600 hover:text-gray-900' : 'text-[#869486] hover:text-white'
              }`}
            >
              <FileText size={13} />
              <span>{language === 'he' ? 'מסמך מעוצב' : 'Document View'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'pdf'
                  ? 'bg-[#2ecc71] text-[#0e150f] shadow-sm'
                  : isLight ? 'text-gray-600 hover:text-gray-900' : 'text-[#869486] hover:text-white'
              }`}
            >
              <FileCheck2 size={13} />
              <span>PDF Viewer</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('text')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'text'
                  ? 'bg-[#2ecc71] text-[#0e150f] shadow-sm'
                  : isLight ? 'text-gray-600 hover:text-gray-900' : 'text-[#869486] hover:text-white'
              }`}
            >
              <span>{language === 'he' ? 'טקסט גולמי' : 'Raw Text'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            title={language === 'he' ? 'העתק טקסט' : 'Copy Text'}
            className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isLight
                ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#129c47] hover:bg-[#e2e8e2]'
                : 'bg-[#1a211b] border-[#2ecc71]/20 text-[#2ecc71] hover:bg-[#1a211b]/80'
            }`}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span className="hidden sm:inline">{copied ? (language === 'he' ? 'הועתק!' : 'Copied!') : (language === 'he' ? 'העתק' : 'Copy')}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            title={language === 'he' ? 'הדפס מסמך' : 'Print Agreement'}
            className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isLight
                ? 'bg-[#f4f7f4] border-[#d1dbd2] text-slate-700 hover:bg-[#e2e8e2]'
                : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white/80 hover:text-white'
            }`}
          >
            <Printer size={15} />
            <span className="hidden sm:inline">{language === 'he' ? 'הדפס' : 'Print'}</span>
          </button>

          <button
            type="button"
            onClick={handleDirectDownload}
            className="px-3.5 py-2 rounded-xl bg-[#2ecc71] hover:bg-[#25b561] text-[#0a110b] font-black text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-[#2ecc71]/20 active:scale-95 cursor-pointer"
          >
            <Download size={15} />
            <span>{language === 'he' ? 'הורד PDF' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'paper' && (
        <div className={`p-6 sm:p-8 rounded-[28px] border shadow-xl relative overflow-hidden transition-all ${
          isLight 
            ? 'bg-white text-slate-900 border-slate-300' 
            : 'bg-[#0f1711] text-[#e3ebe4] border-[#2ecc71]/20'
        }`}>
          {/* Subtle Document Watermark / Legal Header */}
          <div className="border-b pb-5 mb-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Scale size={20} className="text-[#2ecc71]" />
                <span className="text-[11px] font-black uppercase tracking-wider text-[#2ecc71]">
                  Official Real Estate Standard Agreement
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight uppercase">
                {contractType} Agreement • {country}
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Jurisdiction: {country} • Generated: {new Date().toLocaleDateString()}
              </p>
            </div>
            <div className="p-3 bg-[#2ecc71]/10 border border-[#2ecc71]/30 rounded-2xl flex flex-col items-center justify-center text-center">
              <ShieldCheck size={22} className="text-[#2ecc71]" />
              <span className="text-[9px] font-black uppercase text-[#2ecc71] mt-0.5">Verified</span>
            </div>
          </div>

          {/* Rendered Document Body */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar leading-relaxed text-xs sm:text-[13px]">
            {documentSections.map((sec, secIdx) => {
              if (sec.isDivider) {
                return <hr key={`csec-div-${sec.id || secIdx}-${secIdx}`} className="border-slate-200 dark:border-slate-800 my-4" />;
              }
              if (sec.isH1) {
                return (
                  <h1 key={`csec-h1-${sec.id || secIdx}-${secIdx}`} className="text-sm sm:text-base font-black text-[#2ecc71] tracking-tight uppercase mt-4 mb-2 pb-1 border-b border-[#2ecc71]/20">
                    {sec.text}
                  </h1>
                );
              }
              if (sec.isH2 || sec.isH3) {
                return (
                  <h3 key={`csec-h2-${sec.id || secIdx}-${secIdx}`} className="text-xs sm:text-sm font-extrabold text-[#129c47] dark:text-[#2ecc71] mt-3 mb-1">
                    {sec.text}
                  </h3>
                );
              }
              return (
                <p key={`csec-p-${sec.id || secIdx}-${secIdx}`} className="text-slate-700 dark:text-[#c4d2c6] font-medium leading-relaxed">
                  {sec.text}
                </p>
              );
            })}

            {/* Signature Block */}
            <div className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-4">
                Execution & Signatures
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#152017] border-[#3d4a3e]/30'}`}>
                  <p className="font-bold text-[11px] text-slate-500 mb-6">Party A (Seller / Landlord):</p>
                  <div className="border-b border-dashed border-slate-400 mb-2" />
                  <p className="text-[10px] text-slate-400">Signature & Date</p>
                </div>
                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#152017] border-[#3d4a3e]/30'}`}>
                  <p className="font-bold text-[11px] text-slate-500 mb-6">Party B (Buyer / Tenant):</p>
                  <div className="border-b border-dashed border-slate-400 mb-2" />
                  <p className="text-[10px] text-slate-400">Signature & Date</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'pdf' && (
        <div className={`rounded-2xl border overflow-hidden relative shadow-lg ${
          isLight ? 'bg-slate-100 border-[#d1dbd2]' : 'bg-[#0f1710] border-[#2ecc71]/20'
        }`}>
          {blobUrl ? (
            <div className="w-full">
              <div className="p-3 bg-amber-500/10 border-b border-amber-500/20 text-amber-500 text-[11px] font-bold flex items-center justify-between px-4">
                <div className="flex items-center gap-1.5">
                  <AlertCircle size={14} />
                  <span>
                    {language === 'he' 
                      ? 'אם הדפדפן חוסם תצוגת PDF בתוך מסגרת, לחץ על "פתח בכרטיסייה חדשה" או השתמש בתצוגת מסמך.' 
                      : 'If your browser restricts embedded PDF rendering, click Open in New Tab or switch to Document View.'}
                  </span>
                </div>
                <button
                  onClick={handleOpenNewTab}
                  className="px-2.5 py-1 bg-[#2ecc71] hover:bg-[#25b561] text-[#0a110b] font-black text-[10px] rounded-lg transition-all flex items-center gap-1"
                >
                  <ExternalLink size={12} />
                  <span>{language === 'he' ? 'פתח בכרטיסייה' : 'Open in Tab'}</span>
                </button>
              </div>
              <div className="w-full h-[480px]">
                <iframe
                  src={`${blobUrl}#toolbar=1&navpanes=0&scrollbar=1`}
                  title="Contract PDF Viewer"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
              <FileText size={32} />
              <p className="text-xs font-bold">PDF Blob is generating...</p>
            </div>
          )}
        </div>
      )}

      {viewMode === 'text' && (
        <div className={`p-6 rounded-2xl border text-xs leading-relaxed overflow-y-auto max-h-[480px] font-mono text-left space-y-4 ${
          isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] shadow-sm' : 'bg-[#121c15] border-[#2ecc71]/10 text-[#dce5da]'
        }`}>
          <div className="whitespace-pre-wrap font-medium select-all">{fullText}</div>
        </div>
      )}

      {/* Bottom Floating Navigation Action Bar */}
      <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
        isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#141e15] border-[#3d4a3e]/30'
      }`}>
        <button
          type="button"
          onClick={handleBack}
          className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
            isLight 
              ? 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100' 
              : 'bg-[#1c261e] text-white hover:bg-[#253228] border border-[#3d4a3e]/40'
          }`}
        >
          <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
          <span>{language === 'he' ? 'חזור להגדרות החוזה' : 'Back to Contract Settings'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              isLight ? 'bg-white border-slate-300 text-slate-700' : 'bg-[#1c261e] border-[#3d4a3e]/40 text-white/90'
            }`}
          >
            <Printer size={15} />
            <span>{language === 'he' ? 'הדפס' : 'Print'}</span>
          </button>

          <button
            type="button"
            onClick={handleDirectDownload}
            className="px-4 py-2.5 rounded-xl bg-[#2ecc71] hover:bg-[#25b561] text-[#0a110b] font-black text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-[#2ecc71]/20 active:scale-95 cursor-pointer"
          >
            <Download size={15} />
            <span>{language === 'he' ? 'הורד PDF רשמי' : 'Download Official PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
