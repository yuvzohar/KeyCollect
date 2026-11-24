import React, { useState, useEffect, useRef, Component } from 'react';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  X, 
  ExternalLink, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Eye, 
  Check, 
  AlertCircle,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { downloadFile, shareFile, getFileDataUrl } from '../lib/fileStorage';

// Configure PDF.js worker
try {
  if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
  }
} catch (e) {
  console.warn('[PDF.js] Worker setup notice:', e);
}

export interface PreviewableDocument {
  id?: string;
  name: string;
  type?: string;
  url?: string;
  size?: string;
  date?: string;
}

interface DocumentPreviewModalProps {
  isOpen: boolean;
  file: PreviewableDocument | null;
  onClose: () => void;
  language?: string;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  file,
  onClose,
  language = 'he'
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // PDF Viewer State
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState<number>(1);
  const [numPages, setNumPages] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.2);
  const [renderTaskRunning, setRenderTaskRunning] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Text Viewer State
  const [textContent, setTextContent] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Determine file type
  const fileName = file?.name || 'document';
  const lowerName = fileName.toLowerCase();
  const declaredType = (file?.type || '').toLowerCase();
  const isPdf = declaredType.includes('pdf') || lowerName.endsWith('.pdf');
  const isImage = declaredType.startsWith('image/') || /\.(jpe?g|png|webp|gif|svg)$/i.test(lowerName);
  const isText = declaredType.includes('text') || /\.(txt|csv|json|md|log|xml)$/i.test(lowerName);

  // Resolve file URL and load content
  useEffect(() => {
    let active = true;
    if (!isOpen || !file) {
      setResolvedUrl('');
      setPdfDoc(null);
      setTextContent(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setPageNum(1);

    async function loadContent() {
      try {
        let directUrl = file?.url;

        // If URL is missing, search local/IndexedDB/cloud storage
        if (!directUrl || directUrl.trim() === '') {
          if (file?.id) {
            directUrl = (await getFileDataUrl(file.id)) || undefined;
          }
          if (!directUrl && file?.name) {
            directUrl = (await getFileDataUrl(file.name)) || undefined;
          }
        }

        if (!directUrl) {
          if (active) {
            setError(language === 'he' ? 'תוכן הקובץ אינו זמין כעת בדפדפן' : 'File content is not currently available locally');
            setLoading(false);
          }
          return;
        }

        if (active) {
          setResolvedUrl(directUrl);
        }

        // Handle Text content reading with safe UTF-8 TextDecoder
        if (isText) {
          try {
            if (directUrl.startsWith('data:')) {
              const commaIdx = directUrl.indexOf(',');
              const base64Data = commaIdx !== -1 ? directUrl.substring(commaIdx + 1).replace(/\s/g, '') : directUrl;
              try {
                const binary = atob(base64Data);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                  bytes[i] = binary.charCodeAt(i);
                }
                const decoder = new TextDecoder('utf-8', { fatal: false });
                const decoded = decoder.decode(bytes);
                if (active) setTextContent(decoded);
              } catch (b64Err) {
                console.warn('[DocPreview] Text base64 decoding error:', b64Err);
                if (active) setTextContent(atob(base64Data));
              }
            } else {
              const res = await fetch(directUrl);
              const txt = await res.text();
              if (active) setTextContent(txt);
            }
          } catch (textErr) {
            console.warn('[DocPreview] Text decoding fallback:', textErr);
          }
        }

        // Handle PDF loading via PDF.js
        if (isPdf) {
          try {
            let pdfData: Uint8Array | null = null;

            if (directUrl.startsWith('data:')) {
              const commaIdx = directUrl.indexOf(',');
              const b64 = commaIdx !== -1 ? directUrl.substring(commaIdx + 1).replace(/\s/g, '') : directUrl;
              const binary = atob(b64);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
              }
              pdfData = bytes;
            } else {
              const resp = await fetch(directUrl);
              const buffer = await resp.arrayBuffer();
              pdfData = new Uint8Array(buffer);
            }

            if (pdfData && pdfData.length > 0) {
              const loadingTask = pdfjsLib.getDocument({ data: pdfData });
              const pdf = await loadingTask.promise;
              if (active) {
                setPdfDoc(pdf);
                setNumPages(pdf.numPages);
                setPageNum(1);
                setLoading(false);
              }
            } else {
              throw new Error('Empty PDF payload');
            }
          } catch (pdfErr: any) {
            console.warn('[DocPreview] PDF.js rendering error, using fallback preview:', pdfErr);
            if (active) {
              setLoading(false);
            }
          }
        } else {
          if (active) {
            setLoading(false);
          }
        }
      } catch (err: any) {
        console.error('[DocPreview] Error resolving document:', err);
        if (active) {
          setError(language === 'he' ? 'שגיאה בטעינת הקובץ' : 'Error loading document');
          setLoading(false);
        }
      }
    }

    loadContent();

    return () => {
      active = false;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {}
      }
    };
  }, [isOpen, file, isPdf, isText, language]);

  // Render PDF Page onto Canvas
  useEffect(() => {
    let isCancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;

      try {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {}
        }

        setRenderTaskRunning(true);
        const page = await pdfDoc.getPage(pageNum);
        if (isCancelled) return;

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        const viewport = page.getViewport({ scale });
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;
        await task.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.warn('[DocPreview] Page render error:', err);
        }
      } finally {
        if (!isCancelled) {
          setRenderTaskRunning(false);
        }
      }
    }

    renderPage();

    return () => {
      isCancelled = true;
    };
  }, [pdfDoc, pageNum, scale]);

  if (!isOpen || !file) return null;

  const handleDownload = async () => {
    const downloadTarget = {
      ...file,
      url: resolvedUrl || file.url
    };
    const ok = await downloadFile(downloadTarget);
    if (ok) {
      showToast(language === 'he' ? `"${fileName}" הורד בהצלחה.` : `"${fileName}" downloaded successfully.`);
    } else {
      showToast(language === 'he' ? 'תוכן הקובץ אינו זמין להורדה מקומית' : 'File payload is currently unavailable for local download');
    }
  };

  const handleShare = async () => {
    const shareTarget = {
      ...file,
      url: resolvedUrl || file.url
    };
    await shareFile(shareTarget);
  };

  const handleOpenWindow = () => {
    const urlToOpen = resolvedUrl || file.url;
    if (urlToOpen) {
      if (urlToOpen.startsWith('data:')) {
        try {
          const commaIdx = urlToOpen.indexOf(',');
          const b64 = commaIdx !== -1 ? urlToOpen.substring(commaIdx + 1).replace(/\s/g, '') : urlToOpen;
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          const mime = isPdf ? 'application/pdf' : (file.type || 'application/octet-stream');
          const blob = new Blob([bytes], { type: mime });
          const blobUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(blobUrl);
            try {
              document.body.removeChild(a);
            } catch {}
          }, 3000);
        } catch (e) {
          console.warn('[DocPreview] Open external notice:', e);
        }
      } else {
        const a = document.createElement('a');
        a.href = urlToOpen;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          try {
            document.body.removeChild(a);
          } catch {}
        }, 1000);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        key="doc-preview-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] bg-[#0a110b] flex flex-col select-none"
      >
        {/* Top Navigation Bar */}
        <header className="h-20 bg-[#0a110b] flex items-center justify-between px-6 border-b border-[#1a211b] shrink-0 z-10">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <button 
              type="button"
              onClick={onClose}
              className="w-10 h-10 bg-[#1a211b] hover:bg-[#232f24] rounded-full flex items-center justify-center text-[#2ecc71] active:scale-90 transition-all font-bold cursor-pointer"
              title={language === 'he' ? 'חזור' : 'Back'}
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-white truncate leading-tight" title={fileName}>
                {fileName}
              </h3>
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">
                {file.size ? `${file.size} • ` : ''}
                {isPdf 
                  ? (language === 'he' ? 'תצוגת PDF' : 'PDF PREVIEW')
                  : isImage
                  ? (language === 'he' ? 'תצוגת תמונה' : 'IMAGE PREVIEW')
                  : isText
                  ? (language === 'he' ? 'תצוגת טקסט' : 'TEXT PREVIEW')
                  : (language === 'he' ? 'קובץ מסמך' : 'DOCUMENT')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-4">
            <button 
              type="button"
              title={language === 'he' ? 'שתף' : 'Share'}
              onClick={handleShare}
              className="w-10 h-10 bg-[#1a211b] hover:bg-[#232f24] rounded-full flex items-center justify-center text-[#869486] hover:text-[#2ecc71] active:scale-90 transition-all cursor-pointer"
            >
              <Share2 size={18} />
            </button>
            <button 
              type="button"
              title={language === 'he' ? 'הורד' : 'Download'}
              onClick={handleDownload}
              className="w-10 h-10 bg-[#1a211b] hover:bg-[#232f24] rounded-full flex items-center justify-center text-[#869486] hover:text-[#2ecc71] active:scale-90 transition-all cursor-pointer"
            >
              <Download size={20} />
            </button>
            <button 
              type="button"
              onClick={onClose}
              title={language === 'he' ? 'סגור' : 'Close'}
              className="w-10 h-10 bg-[#1a211b] hover:bg-rose-950/40 rounded-full flex items-center justify-center text-[#d86b77] active:scale-90 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              key="preview-toast"
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              className="absolute top-24 left-6 right-6 bg-[#121a14] border-2 border-[#2ecc71] p-3.5 rounded-2xl flex items-center gap-3 shadow-2xl z-[260] max-w-sm mx-auto"
            >
              <div className="w-8 h-8 rounded-full bg-[#2ecc71]/10 flex items-center justify-center text-[#2ecc71] shrink-0">
                <Check size={18} strokeWidth={3} />
              </div>
              <p className="text-white text-xs font-bold leading-normal">{toastMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Viewer Workspace */}
        <div className="flex-1 flex flex-col items-center justify-center p-3 md:p-6 overflow-hidden relative">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full border-3 border-[#2ecc71]/20 border-t-[#2ecc71] animate-spin" />
              <p className="text-[#869486] text-xs font-bold">
                {language === 'he' ? 'טוען מסמך...' : 'Loading document...'}
              </p>
            </div>
          ) : error ? (
            <div className="w-full max-w-md bg-[#121a14] rounded-3xl border border-rose-500/20 p-8 text-center shadow-2xl space-y-4">
              <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 mx-auto">
                <AlertCircle size={36} />
              </div>
              <h3 className="text-xl font-bold text-white">{error}</h3>
              <p className="text-xs text-[#869486] leading-relaxed">
                {fileName}
              </p>
              <p className="text-[11px] text-[#869486]/80 max-w-xs mx-auto">
                {language === 'he' 
                  ? 'קובץ זה נוצר כהפניה מדוא״ל או טרם נשמר במכשיר זה. ניתן להוריד מחדש מספק השירות או מהדוא״ל.'
                  : 'This file was referenced from an email or external record and its local payload is not cached yet.'}
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                {(resolvedUrl || file?.url) && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="px-5 py-2.5 bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-[#2ecc71]/20"
                  >
                    <Download size={15} />
                    <span>{language === 'he' ? 'הורד קובץ' : 'Download File'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#1a211b] hover:bg-[#242e26] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <span>{language === 'he' ? 'סגור' : 'Close'}</span>
                </button>
              </div>
            </div>
          ) : isPdf && pdfDoc ? (
            // PDF.js Canvas View
            <div className="w-full h-full flex flex-col items-center overflow-hidden">
              {/* PDF Floating Control Bar */}
              <div className="mb-3 px-4 py-2 bg-[#121a14]/90 border border-[#1a211b] backdrop-blur-md rounded-2xl flex items-center gap-3 shadow-2xl shrink-0 z-20">
                <button
                  type="button"
                  disabled={pageNum <= 1}
                  onClick={() => setPageNum(p => Math.max(1, p - 1))}
                  className="p-1.5 text-[#869486] hover:text-white disabled:opacity-30 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-xs font-bold text-white px-2">
                  {pageNum} / {numPages}
                </span>
                <button
                  type="button"
                  disabled={pageNum >= numPages}
                  onClick={() => setPageNum(p => Math.min(numPages, p + 1))}
                  className="p-1.5 text-[#869486] hover:text-white disabled:opacity-30 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight size={18} />
                </button>

                <div className="w-[1px] h-4 bg-[#1a211b] mx-1" />

                <button
                  type="button"
                  onClick={() => setScale(s => Math.max(0.6, s - 0.2))}
                  className="p-1.5 text-[#869486] hover:text-white rounded-lg transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <span className="text-[11px] font-bold text-[#869486] w-12 text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setScale(s => Math.min(2.5, s + 0.2))}
                  className="p-1.5 text-[#869486] hover:text-white rounded-lg transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>

                <div className="w-[1px] h-4 bg-[#1a211b] mx-1" />

                <button
                  type="button"
                  onClick={() => setScale(1.0)}
                  className="p-1.5 text-[#869486] hover:text-white rounded-lg transition-colors cursor-pointer"
                  title="Reset Zoom"
                >
                  <RotateCw size={14} />
                </button>
              </div>

              {/* Scrollable Canvas Container */}
              <div className="flex-1 w-full overflow-auto flex items-start justify-center p-2 rounded-2xl no-scrollbar">
                <div className="relative shadow-2xl rounded-xl overflow-hidden bg-white">
                  <canvas ref={canvasRef} className="block max-w-full" />
                  {renderTaskRunning && (
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full border-2 border-[#2ecc71] border-t-transparent animate-spin" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : isPdf && !pdfDoc && resolvedUrl ? (
            // PDF Fallback if PDF.js engine wasn't ready
            <div className="w-full max-w-4xl h-full flex flex-col rounded-2xl overflow-hidden bg-[#121a14] border border-[#1a211b] shadow-2xl">
              <iframe
                src={resolvedUrl}
                title={fileName}
                className="w-full flex-1 border-0 bg-white"
              />
            </div>
          ) : isImage && resolvedUrl ? (
            // High-Res Image View
            <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
              <img 
                src={resolvedUrl} 
                alt={fileName} 
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-[#1a211b]"
                onError={() => {
                  setError(language === 'he' ? 'לא ניתן להציג את התמונה בתצוגה מקדימה' : 'Unable to render image preview');
                }}
              />
            </div>
          ) : isText && textContent !== null ? (
            // Text View
            <div className="w-full max-w-4xl h-full flex flex-col rounded-2xl bg-[#121a14] border border-[#1a211b] shadow-2xl overflow-hidden">
              <div className="p-3 bg-[#18231b] border-b border-[#1a211b] flex items-center gap-2 text-xs text-[#869486] font-mono">
                <FileCode size={16} className="text-[#2ecc71]" />
                <span>{fileName}</span>
              </div>
              <pre className="flex-1 p-5 overflow-auto text-xs sm:text-sm font-mono text-[#dce5da] leading-relaxed whitespace-pre-wrap select-text no-scrollbar">
                {textContent}
              </pre>
            </div>
          ) : (
            // Other Document Types (e.g. DOCX, XLSX)
            <div className="w-full max-w-md bg-[#121a14] rounded-3xl border border-[#1a211b] p-8 text-center shadow-2xl space-y-5">
              <div className="w-20 h-20 bg-[#2ecc71]/10 border border-[#2ecc71]/20 rounded-2xl flex items-center justify-center text-[#2ecc71] mx-auto">
                <FileText size={40} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white tracking-tight">{fileName}</h3>
                <p className="text-xs text-[#869486] font-medium">
                  {file.size || ''} • {file.type || 'Document'}
                </p>
              </div>
              <p className="text-xs text-[#869486] leading-relaxed">
                {language === 'he' 
                  ? 'קובץ זה נשמר בבטחה. לחץ על הכפתור מטה להורדה או פתיחה במכשירך.' 
                  : 'This file is safely stored. Click below to download or view on your device.'}
              </p>
              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-4 bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#2ecc71]/20 active:scale-95"
                >
                  <Download size={18} />
                  <span>{language === 'he' ? 'הורד קובץ מקורי' : 'Download Original File'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenWindow}
                  className="w-full py-3.5 bg-[#1a211b] hover:bg-[#232f24] text-white rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <ExternalLink size={16} />
                  <span>{language === 'he' ? 'פתח בחלון מלא' : 'Open in Window'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Persistent Action Bar */}
        <footer className="h-16 bg-[#0a110b] border-t border-[#1a211b] px-6 flex items-center justify-between shrink-0 z-10">
          <span className="text-xs text-[#869486] font-bold truncate max-w-[200px] sm:max-w-md">
            {fileName} {file.size ? `(${file.size})` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenWindow}
              className="px-3.5 py-2 bg-[#1a211b] hover:bg-[#232f24] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <ExternalLink size={14} />
              <span className="hidden xs:inline">{language === 'he' ? 'פתח בחלון מלא' : 'Open Full Window'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#2ecc71]/20 active:scale-95"
            >
              <Download size={14} />
              <span>{language === 'he' ? 'הורד' : 'Download'}</span>
            </button>
          </div>
        </footer>
      </motion.div>
    </AnimatePresence>
  );
};

// Protective ErrorBoundary preventing any preview issue from bubbling up to root app
interface PreviewErrorBoundaryProps {
  children: React.ReactNode;
  onClose?: () => void;
  file?: PreviewableDocument | null;
  language?: string;
}

interface PreviewErrorBoundaryState {
  hasError: boolean;
}

class PreviewErrorBoundary extends Component<PreviewErrorBoundaryProps, PreviewErrorBoundaryState> {
  public state: PreviewErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    console.warn('[DocPreview] Internal error caught gracefully:', error);
  }

  componentDidUpdate(prevProps: PreviewErrorBoundaryProps) {
    const currentProps = (this as any).props;
    const currentState = (this as any).state;
    if (prevProps.file !== currentProps.file && currentState.hasError) {
      (this as any).setState({ hasError: false });
    }
  }

  render() {
    const state = (this as any).state;
    const props = (this as any).props;
    if (state.hasError) {
      const isHe = props.language === 'he';
      return (
        <div className="fixed inset-0 z-[250] bg-[#0a110b] flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 mb-4">
            <AlertCircle size={32} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {isHe ? 'שגיאה בתצוגה מקדימה' : 'Preview Unavailable'}
          </h3>
          <p className="text-xs text-[#869486] max-w-sm mb-6">
            {isHe 
              ? 'לא ניתן להציג את תוכן הקובץ כעת. תוכל להוריד אותו ישירות למכשירך.' 
              : 'Unable to render file preview. You can still download and open the file on your device.'}
          </p>
          <div className="flex gap-3">
            {props.onClose && (
              <button
                type="button"
                onClick={props.onClose}
                className="px-5 py-2.5 bg-[#1a211b] hover:bg-[#232f24] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {isHe ? 'סגור' : 'Close'}
              </button>
            )}
            {props.file && (
              <button
                type="button"
                onClick={() => downloadFile(props.file!)}
                className="px-5 py-2.5 bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#2ecc71]/20"
              >
                <Download size={14} />
                <span>{isHe ? 'הורד קובץ' : 'Download File'}</span>
              </button>
            )}
          </div>
        </div>
      );
    }
    return props.children;
  }
}

export const SafeDocumentPreviewModal: React.FC<DocumentPreviewModalProps> = (props) => {
  return (
    <PreviewErrorBoundary onClose={props.onClose} file={props.file} language={props.language}>
      <DocumentPreviewModal {...props} />
    </PreviewErrorBoundary>
  );
};

export default SafeDocumentPreviewModal;

