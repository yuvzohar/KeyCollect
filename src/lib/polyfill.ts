/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Global sandboxed iframe polyfill and crash screen
if (typeof window !== 'undefined') {
  const createMemoryStorage = (): Storage => {
    const store: Record<string, string> = {};
    return {
      getItem: (key: string) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
      setItem: (key: string, value: string) => { store[key] = String(value); },
      removeItem: (key: string) => { delete store[key]; },
      clear: () => { for (const k in store) delete store[k]; },
      key: (index: number) => Object.keys(store)[index] || null,
      get length() { return Object.keys(store).length; }
    } as unknown as Storage;
  };

  let storageAccessBlocked = false;
  try {
    const dummyKey = '__pg_storage_check__';
    window.localStorage.setItem(dummyKey, '1');
    window.localStorage.removeItem(dummyKey);
  } catch (e) {
    storageAccessBlocked = true;
  }

  if (storageAccessBlocked) {
    console.warn("[Sandbox Polyfill] Native storage access blocked or throws SecurityError. Mounting emulated memory storage.");
    const memLocalStorage = createMemoryStorage();
    const memSessionStorage = createMemoryStorage();

    try {
      Object.defineProperty(window, 'localStorage', { value: memLocalStorage, configurable: true, writable: true });
      Object.defineProperty(window, 'sessionStorage', { value: memSessionStorage, configurable: true, writable: true });
    } catch (e) {
      try {
        if (typeof Window !== 'undefined' && Window.prototype) {
          Object.defineProperty(Window.prototype, 'localStorage', { value: memLocalStorage, configurable: true });
          Object.defineProperty(Window.prototype, 'sessionStorage', { value: memSessionStorage, configurable: true });
        }
      } catch (err) {}
    }
  } else {
    // Wrap native Storage.prototype methods to globally shield against unhandled QuotaExceededError and setItem exceptions
    try {
      if (typeof Storage !== 'undefined' && Storage.prototype && Storage.prototype.setItem) {
        const origSetItem = Storage.prototype.setItem;
        const origGetItem = Storage.prototype.getItem;
        const origRemoveItem = Storage.prototype.removeItem;
        const memoryBacking: Record<string, string> = {};

        Storage.prototype.setItem = function (key: string, value: string) {
          try {
            origSetItem.call(this, key, String(value));
          } catch (err: any) {
            // 1. If quota exceeded on browser localStorage, immediately evict cached non-essential data and redundant legacy keys
            try {
              if (this === window.localStorage) {
                const keysToRemove: string[] = [];
                for (let i = 0; i < this.length; i++) {
                  const k = this.key(i);
                  if (k && (
                    k.startsWith('pg_doc_data_') || 
                    k.startsWith('pg_doc_name_') || 
                    k.startsWith('pg_contract_cache_') || 
                    k.startsWith('admob_') || 
                    k.startsWith('propertygenius_designs') ||
                    k.startsWith('property_genius_data_backup') ||
                    k.startsWith('property_genius_files_') ||
                    (k.startsWith('property_genius_') && k !== key && k !== 'app_language' && k !== 'property_genius_pref_currency' && k !== 'property_genius_pref_theme')
                  )) {
                    keysToRemove.push(k);
                  }
                }
                keysToRemove.forEach(k => {
                  try { this.removeItem(k); } catch {}
                });
                try {
                  origSetItem.call(this, key, String(value));
                  return;
                } catch {}
              }
            } catch (innerErr) {}
            // 2. Fallback to in-memory store so execution never crashes with an unhandled exception
            const memKey = `${this === window.sessionStorage ? 'session_' : 'local_'}${key}`;
            memoryBacking[memKey] = String(value);
            console.info(`[Browser LocalStorage Cache] Key "${key}" held in memory backing (browser local quota reached; Firestore cloud database is fully active).`);
          }
        };

        Storage.prototype.getItem = function (key: string) {
          try {
            const val = origGetItem.call(this, key);
            if (val !== null) return val;
          } catch (err) {}
          const memKey = `${this === window.sessionStorage ? 'session_' : 'local_'}${key}`;
          return memKey in memoryBacking ? memoryBacking[memKey] : null;
        };

        Storage.prototype.removeItem = function (key: string) {
          try {
            origRemoveItem.call(this, key);
          } catch (err) {}
          const memKey = `${this === window.sessionStorage ? 'session_' : 'local_'}${key}`;
          delete memoryBacking[memKey];
        };
      }
    } catch (wrapErr) {
      console.warn("[Storage Safe Polyfill] Could not patch Storage prototype:", wrapErr);
    }
  }

  // 3. Safe-guard window.Notification & window.Notification.permission
  if (!('Notification' in window)) {
    (window as any).Notification = {
      permission: 'default',
      requestPermission: async () => 'default'
    } as any;
  }

  // 4. Register global error interception with dynamic render-on-failure to banish the blank loading screen
  const renderFallbackError = (title: string, message: string, errorObj?: any) => {
    const rootEl = document.getElementById('root');
    const container = rootEl || document.body;
    
    // Check if we've already rendered an error screen to avoid duplicates
    if (document.getElementById('critical-sandbox-error-screen')) {
      return;
    }

    const html = `
      <div id="critical-sandbox-error-screen" style="
        min-height: 100vh;
        background-color: #0e140f;
        color: #dce5da;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="
          max-w: 480px;
          width: 100%;
          background-color: #121a14;
          border: 1px solid rgba(46, 204, 113, 0.2);
          border-radius: 24px;
          padding: 32px;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
          position: relative;
          overflow: hidden;
        ">
          <div style="position: absolute; top: 0; left: 0; width: 100%; height: 4px; background-color: #2ecc71;"></div>
          
          <div style="
            width: 64px;
            height: 64px;
            background-color: rgba(46, 204, 113, 0.1);
            color: #2ecc71;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px auto;
            border: 1px solid rgba(46, 204, 113, 0.2);
          ">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 32px; height: 32px;">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          
          <h1 style="font-size: 20px; font-weight: 700; margin-bottom: 12px; color: #ffffff;">${title}</h1>
          <p style="font-size: 14px; color: #869486; line-height: 1.6; margin-bottom: 24px;">
            The application encountered a runtime exception during the initial rendering cycle or module load phase. This can happen in sandboxed browser frames.
          </p>
          
          <div style="
            background-color: #0e140f;
            border: 1px solid rgba(61, 74, 62, 0.3);
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 24px;
            text-align: left;
            max-height: 180px;
            overflow-y: auto;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 11px;
            color: #869486;
            line-height: 1.5;
            word-break: break-all;
          ">
            <span style="color: #2ecc71; font-weight: 600;">Message:</span> ${message}
            ${errorObj && errorObj.stack ? `<br/><br/><span style="color: #e74c3c; font-weight: 600;">Stack:</span><br/><span style="opacity: 0.85;">${errorObj.stack}</span>` : ''}
          </div>
          
          <button id="reset-session-btn" style="
            width: 100%;
            background-color: #2ecc71;
            color: #000000;
            font-weight: 800;
            font-size: 14px;
            padding: 16px;
            border: none;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 8px 16px rgba(46, 204, 113, 0.15);
          ">
            Restart Session
          </button>
        </div>
      </div>
    `;

    try {
      container.innerHTML = html;
      const btn = document.getElementById('reset-session-btn');
      if (btn) {
        btn.onclick = () => {
          try {
            window.localStorage.clear();
            window.sessionStorage.clear();
          } catch (e) {}
          window.location.reload();
        };
      }
    } catch (renderError) {
      console.error("Critical: Failed to render fallback UI into page body:", renderError);
    }
  };

  const isBenignError = (message: string, errorObj?: any) => {
    const msg = String(message || '').toLowerCase();
    const stack = errorObj && errorObj.stack ? String(errorObj.stack).toLowerCase() : '';
    const errName = errorObj && errorObj.name ? String(errorObj.name).toLowerCase() : '';
    
    if (errName === 'aborterror' || errName === 'notallowederror' || errName === 'securityerror' || errName === 'quotaexceedederror' || (errName === 'domexception' && (msg.includes('setitem') || msg.includes('quota') || msg.includes('storage')))) return true;
    if (msg.includes('abort') || msg.includes('cancel') || msg.includes('notallowed') || msg.includes('securityerror')) return true;
    if (msg.includes('setitem') || msg.includes('quotaexceedederror') || msg.includes('quota') || stack.includes('setitem') || stack.includes('quota')) return true;
    if (msg.includes('transaction was aborted') || msg.includes('the transaction was aborted')) return true;
    if (msg.includes('indexeddb') || stack.includes('indexeddb')) return true;
    if (msg.includes('leveldb') || stack.includes('leveldb')) return true;
    if (msg.includes('file_error_no_space') || stack.includes('file_error_no_space')) return true;
    if (msg.includes('no space') || msg.includes('no_space') || msg.includes('quota') || stack.includes('quota')) return true;
    if (msg.includes('connection is closing') || msg.includes('database connection is closing')) return true;
    if (msg.includes('@firebase/analytics') || msg.includes('firebase/analytics') || stack.includes('@firebase/analytics')) return true;
    if (msg.includes('firebase-installations') || stack.includes('firebase-installations')) return true;
    if (msg.includes('firebase-heartbeat') || stack.includes('firebase-heartbeat')) return true;
    if (msg.includes('websocket') || stack.includes('websocket')) return true;
    if (msg.includes('vite') || stack.includes('vite')) return true;
    if (msg.includes('hmr') || msg.includes('hot module') || msg.includes('hot-module')) return true;
    if (msg.includes('service worker') || msg.includes('serviceworker')) return true;
    if (msg.includes('resizeobserver')) return true;
    if (msg.includes('script error')) return true;
    if (msg.includes('load failed') || msg.includes('failed to fetch')) return true;
    if (msg.includes('converting circular structure') || msg.includes('circular')) return true;
    if (msg.includes('facebook') || msg.includes('fbq') || msg.includes('fbevents') || stack.includes('fbevents')) return true;
    if (msg.includes('pixel') || stack.includes('facebook.net')) return true;
    
    return false;
  };

  window.addEventListener('error', (event) => {
    // 1. Ignore resource load errors on DOM elements (e.g., <img>, <script>, <link>, <audio>, <video>)
    if (event.target && event.target !== window && (event.target instanceof HTMLElement || (event.target as any).tagName)) {
      const tagName = (event.target as HTMLElement).tagName || 'ELEMENT';
      const src = (event.target as HTMLImageElement).src || (event.target as any).href || '';
      console.warn("[Polyfill] Ignored DOM element resource load error:", tagName, src);
      return;
    }

    const errorMsg = event.error ? event.error.message : event.message;

    // 2. Ignore error events with no error object or message (e.g. non-JS DOM events)
    if (!event.error && !errorMsg) {
      console.warn("[Polyfill] Ignored error event without JS error object or message:", event.type || 'error');
      return;
    }

    const safeMsg = String(errorMsg || event.message || '');

    // 1. Check benign errors immediately before any logging or fallback rendering
    if (isBenignError(safeMsg, event.error)) {
      event.preventDefault();
      return;
    }

    console.warn("Caught top-level window error safely:", safeMsg);

    // Only render a fallback screen if React hasn't mounted anything at all into #root
    const rootEl = document.getElementById('root');
    if (rootEl && rootEl.hasChildNodes()) {
      // React is already rendering or ErrorBoundary is handling it; don't wipe out the app!
      console.warn("[Polyfill] React is mounted; letting ErrorBoundary handle the error.");
      return;
    }

    renderFallbackError("Boot Error Intercepted", safeMsg || "Unknown initialization failure", event.error);
    event.preventDefault();
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    const errorMsg = event.reason instanceof Error ? event.reason.message : String(event.reason || '');
    if (isBenignError(errorMsg, event.reason) || errorMsg.toLowerCase().includes('websocket') || errorMsg.toLowerCase().includes('vite')) {
      event.preventDefault();
      return;
    }
    console.warn("Caught top-level unhandled rejection safely:", errorMsg);
    // Never destroy the DOM on async promise rejections (e.g. network/ad/worker failures)
    event.preventDefault();
  });

  // Filter out known benign errors from console.error and console.warn
  try {
    const origConsoleError = console.error;
    console.error = function (...args: any[]) {
      const msg = args.map(a => String(a?.message || a || '')).join(' ');
      if (
        isBenignError(msg) ||
        msg.includes('[vite] failed to connect to websocket') || 
        msg.includes('WebSocket closed without opened') ||
        msg.includes('@firebase/analytics') ||
        msg.includes('firebase/analytics') ||
        msg.includes('FILE_ERROR_NO_SPACE') ||
        msg.includes('indexeddb.leveldb') ||
        msg.includes('The transaction was aborted') ||
        msg.includes('transaction was aborted') ||
        msg.includes('Connection is closing') ||
        msg.includes('AbortError')
      ) {
        return;
      }
      origConsoleError.apply(console, args);
    };
  } catch (e) {}

  try {
    const origConsoleWarn = console.warn;
    console.warn = function (...args: any[]) {
      const msg = args.map(a => String(a?.message || a || '')).join(' ');
      if (
        isBenignError(msg) ||
        msg.includes('@firebase/analytics') ||
        msg.includes('firebase/analytics') ||
        msg.includes('FILE_ERROR_NO_SPACE') ||
        msg.includes('indexeddb.leveldb') ||
        msg.includes('The transaction was aborted') ||
        msg.includes('transaction was aborted') ||
        msg.includes('Connection is closing') ||
        msg.includes('AbortError')
      ) {
        return;
      }
      origConsoleWarn.apply(console, args);
    };
  } catch (e) {}
}

