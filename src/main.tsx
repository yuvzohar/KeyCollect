import './lib/polyfill';
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { crashlytics } from './lib/crashlytics';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    const msg = (error?.message || '').toLowerCase();
    const name = (error?.name || '').toLowerCase();
    const isBenignStorage = 
      name === 'quotaexceedederror' ||
      name === 'aborterror' ||
      (name === 'domexception' && (msg.includes('setitem') || msg.includes('quota') || msg.includes('storage') || msg.includes('indexeddb') || msg.includes('closing'))) ||
      msg.includes('setitem') ||
      msg.includes('quota') ||
      msg.includes('localstorage') ||
      msg.includes('sessionstorage') ||
      msg.includes('indexeddb') ||
      msg.includes('leveldb') ||
      msg.includes('file_error_no_space') ||
      msg.includes('connection is closing') ||
      msg.includes('chromemethodbfe');

    if (isBenignStorage) {
      console.warn("[ErrorBoundary] Caught benign storage quota/setItem error. Continuing gracefully:", error);
      return { hasError: false, error: null };
    }
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught exception caught by application boundary:", error, errorInfo);
    try {
      crashlytics.recordError(error, true, {
        componentStack: errorInfo?.componentStack,
        source: 'ReactErrorBoundary'
      });
    } catch {}
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0e140f] text-[#dce5da] flex flex-col items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-[#121a14] border border-[#2ecc71]/20 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#2ecc71]"></div>
            
            <div className="w-16 h-16 bg-[#2ecc71]/10 text-[#2ecc71] rounded-2xl flex items-center justify-center mx-auto mb-6 border border-[#2ecc71]/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h1 className="text-xl font-bold mb-3 text-white">Application Notice</h1>
            <p className="text-sm text-[#869486] leading-relaxed mb-6">
              The application encountered a transient runtime exception. This can happen in sandboxed environments or due to network limits.
            </p>
            
            <div className="bg-[#0e140f] border border-[#3d4a3e]/30 rounded-2xl p-4 mb-6 text-left max-h-40 overflow-y-auto font-mono text-xs text-[#869486] leading-relaxed break-all">
              <span className="text-[#2ecc71] font-semibold">Message:</span> {this.state.error?.message || "Transient security constraint"}
            </div>
            
            <button
              onClick={() => {
                try {
                  if (typeof window !== 'undefined' && window.indexedDB) {
                    const corruptedDbNames = [
                      'firestore/[DEFAULT]/ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7/main',
                      'firestore/[DEFAULT]/(default)/main',
                      'firestore/[DEFAULT]/main'
                    ];
                    corruptedDbNames.forEach(name => {
                      try { window.indexedDB.deleteDatabase(name); } catch {}
                    });
                  }
                } catch {}
                (this as any).setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-black font-extrabold py-4 rounded-xl active:scale-95 transition-all shadow-lg shadow-[#2ecc71]/10 cursor-pointer"
            >
              Restart Session
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

try {
  const rootEl = document.getElementById('root');
  if (rootEl) {
    createRoot(rootEl).render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>
    );
  }
} catch (err: any) {
  console.error("Critical root render failure:", err);
  const rootEl = document.getElementById('root');
  if (rootEl) {
    rootEl.innerHTML = `
      <div style="min-height:100vh;background:#0e140f;color:#dce5da;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,sans-serif;">
        <div style="background:#121a14;border:1px solid rgba(46,204,113,0.2);border-radius:24px;padding:32px;max-width:480px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,0.5);">
          <div style="width:56px;height:56px;background:rgba(46,204,113,0.1);border-radius:16px;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;color:#2ecc71;font-size:24px;">⚙️</div>
          <h2 style="color:#ffffff;font-size:20px;font-weight:700;margin-bottom:12px;">KeyCollect</h2>
          <p style="color:#869486;font-size:14px;line-height:1.5;margin-bottom:24px;">The application encountered an initialization restriction. Click below to reload.</p>
          <button onclick="window.location.reload()" style="width:100%;background:#2ecc71;color:#000000;font-weight:800;font-size:14px;padding:14px;border:none;border-radius:12px;cursor:pointer;">Reload Application</button>
        </div>
      </div>
    `;
  }
}
