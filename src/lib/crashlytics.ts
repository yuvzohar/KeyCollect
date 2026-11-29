import { getAnalyticsInstance, getCrashlyticsSdkInstance, db, auth } from './firebase';
import { logEvent } from 'firebase/analytics';
import {
  recordError as sdkRecordError,
  log as sdkLog,
  flush as sdkFlush
} from 'firebase/crashlytics';
import { collection, addDoc } from 'firebase/firestore';
import APP_VERSION from '../version';

export interface CrashReport {
  id?: string;
  timestamp: number;
  createdAt: string;
  fatal: boolean;
  name: string;
  message: string;
  stack?: string;
  componentStack?: string;
  url: string;
  userAgent: string;
  platform: string;
  screenSize: string;
  userId: string;
  userEmail: string;
  isAnonymous: boolean;
  breadcrumbs: Array<{ timestamp: number; message: string }>;
  customKeys: Record<string, any>;
}

class FirebaseCrashlyticsService {
  private customKeys: Record<string, any> = {};
  private breadcrumbs: Array<{ timestamp: number; message: string }> = [];
  private maxBreadcrumbs = 40;
  private isEnabled = true;
  private initialized = false;
  private sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  private customUserId: string | null = null;

  constructor() {
    this.customKeys['app_session_id'] = this.sessionId;
    this.customKeys['app_environment'] = 'production';
  }

  /**
   * Initializes automatic crash monitoring for unhandled exceptions and promise rejections
   */
  public init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    // Check if the previous run crashed
    try {
      const lastCrash = localStorage.getItem('__pg_crashlytics_last_crash__');
      if (lastCrash) {
        this.log(`Recovered from previous crash occurred at: ${lastCrash}`);
      }
    } catch {}

    // Global uncaught JS error listener
    window.addEventListener('error', (event: ErrorEvent) => {
      // Filter out benign browser extension errors or resize observer loops
      if (
        event.message?.includes('ResizeObserver loop') ||
        event.message?.includes('Script error.') && !event.filename
      ) {
        return;
      }

      this.recordError(event.error || new Error(event.message || 'Unknown window.onerror'), true, {
        source: 'window.onerror',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    // Global unhandled promise rejection listener
    window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      // Filter out benign user-cancelled auth popups
      const reasonStr = String(reason?.message || reason || '');
      if (
        reasonStr.includes('popup-closed-by-user') ||
        reasonStr.includes('cancelled-popup-request') ||
        reasonStr.includes('user-cancelled')
      ) {
        return;
      }

      const errorObj = reason instanceof Error ? reason : new Error(reasonStr || 'Unhandled Promise Rejection');
      this.recordError(errorObj, false, {
        source: 'unhandledrejection'
      });
    });

    this.log('Firebase Crashlytics monitoring initialized');
    console.log('[Firebase Crashlytics] Crash monitoring service active');
  }

  /**
   * Records a user identifier to associate with all subsequent crash reports
   */
  public setUserId(userId: string) {
    this.customUserId = userId;
    this.setCustomKey('user_id', userId);
  }

  /**
   * Sets a custom key-value pair to be included in crash diagnostics
   */
  public setCustomKey(key: string, value: string | number | boolean) {
    if (!key) return;
    this.customKeys[key] = value;
  }

  /**
   * Adds a breadcrumb log entry to trace events leading up to a crash
   */
  public log(message: string) {
    if (!message) return;
    const trimmed = String(message).slice(0, 500);
    this.breadcrumbs.push({
      timestamp: Date.now(),
      message: trimmed
    });
    if (this.breadcrumbs.length > this.maxBreadcrumbs) {
      this.breadcrumbs.shift();
    }
    try {
      const sdk = getCrashlyticsSdkInstance();
      if (sdk && this.isEnabled) {
        sdkLog(sdk, trimmed);
      }
    } catch {}
  }

  /**
   * Immediately flushes queued Crashlytics telemetry to Firebase -> KeyCollect
   */
  public async flush(): Promise<void> {
    try {
      const sdk = getCrashlyticsSdkInstance();
      if (sdk) {
        await sdkFlush(sdk);
      }
    } catch (flushErr) {
      console.warn('[Crashlytics] Flush notice:', flushErr);
    }
  }

  /**
   * Enables or disables crash reporting collection
   */
  public setCrashlyticsCollectionEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  /**
   * Checks if the app crashed during the previous run
   */
  public didCrashOnPreviousExecution(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(localStorage.getItem('__pg_crashlytics_last_crash__'));
    } catch {
      return false;
    }
  }

  /**
   * Records and transmits an error to Firebase Analytics Exception events and Firestore crash collection
   */
  public async recordError(error: any, fatal = false, context?: Record<string, any>) {
    if (!this.isEnabled) return;

    try {
      const errorObj = error instanceof Error ? error : new Error(typeof error === 'string' ? error : JSON.stringify(error));
      const errorName = errorObj.name || 'Error';
      const errorMessage = errorObj.message || 'Unknown exception';
      const stack = errorObj.stack || '';

      const currentUser = auth?.currentUser;
      const uid = this.customUserId || currentUser?.uid || 'anonymous';
      const email = currentUser?.email || 'unauthenticated';
      const isAnon = currentUser ? currentUser.isAnonymous : true;

      const crashPayload: CrashReport = {
        timestamp: Date.now(),
        createdAt: new Date().toISOString(),
        fatal,
        name: errorName,
        message: errorMessage,
        stack,
        componentStack: context?.componentStack || undefined,
        url: typeof window !== 'undefined' ? window.location.href : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        platform: typeof navigator !== 'undefined' ? (navigator as any).userAgentData?.platform || navigator.platform || 'web' : 'web',
        screenSize: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown',
        userId: uid,
        userEmail: email,
        isAnonymous: isAnon,
        breadcrumbs: [...this.breadcrumbs],
        customKeys: {
          ...this.customKeys,
          ...(context || {})
        }
      };

      // 1. Mark crash locally if fatal
      if (fatal && typeof window !== 'undefined') {
        try {
          localStorage.setItem('__pg_crashlytics_last_crash__', new Date().toISOString());
        } catch {}
      }

      // 2. Transmit directly to official Firebase Crashlytics Web SDK (Firebase -> KeyCollect)
      try {
        const sdk = getCrashlyticsSdkInstance();
        if (sdk) {
          const sdkAttributes: Record<string, string | number | boolean> = {
            fatal,
            app_version: APP_VERSION,
            user_id: uid,
            is_anonymous: isAnon,
            session_id: this.sessionId
          };
          for (const [k, v] of Object.entries(crashPayload.customKeys)) {
            if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
              sdkAttributes[k] = typeof v === 'string' ? v.slice(0, 256) : v;
            }
          }
          sdkRecordError(sdk, errorObj, sdkAttributes);
          if (fatal || context?.isTestCrash) {
            await sdkFlush(sdk);
          }
        }
      } catch (sdkErr) {
        console.warn('[Crashlytics] Firebase Crashlytics Web SDK transmission notice:', sdkErr);
      }

      // 3. Dispatch to Firebase Analytics as an exception event
      try {
        const analytics = await getAnalyticsInstance();
        if (analytics) {
          logEvent(analytics, 'exception' as any, {
            description: `${errorName}: ${errorMessage}`.slice(0, 100),
            fatal: fatal ? 1 : 0
          } as any);
        }
      } catch (analyticsErr) {
        console.warn('[Crashlytics] Could not log exception to analytics:', analyticsErr);
      }

      // 4. Persist crash details directly to Firestore 'app_crashes' collection
      if (db) {
        try {
          addDoc(collection(db, 'app_crashes'), crashPayload).catch((dbErr) => {
            console.warn('[Crashlytics] Failed to save crash report to Firestore:', dbErr);
          });
        } catch (fsErr) {
          console.warn('[Crashlytics] Firestore write error:', fsErr);
        }
      }

      // 5. If running in Capacitor native app wrapper with native Crashlytics, bridge event
      if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform?.()) {
        try {
          const nativeCrashlytics = (window as any).Capacitor?.Plugins?.FirebaseCrashlytics;
          if (nativeCrashlytics) {
            if (fatal && typeof nativeCrashlytics.crash === 'function') {
              nativeCrashlytics.recordException({ message: `${errorName}: ${errorMessage}` });
            } else if (typeof nativeCrashlytics.recordException === 'function') {
              nativeCrashlytics.recordException({ message: `${errorName}: ${errorMessage}` });
            }
          }
        } catch {}
      }

      console.error(`[Firebase Crashlytics Recorded ${fatal ? 'FATAL' : 'NON-FATAL'}]`, errorName, errorMessage, crashPayload);
    } catch (recordErr) {
      console.warn('[Crashlytics] recordError failed internally:', recordErr);
    }
  }

  /**
   * Controlled test crash to verify Firebase Crashlytics monitoring in Firebase -> KeyCollect
   */
  public async testCrash() {
    this.log('Triggering manual test crash for Firebase Crashlytics verification');
    const testError = new Error('KeyCollect Crashlytics Test Crash: Verification Successful');
    testError.name = 'TestCrashException';
    await this.recordError(testError, true, { isTestCrash: true, source: 'manual_test_crash' });
    return testError;
  }
}

export const crashlytics = new FirebaseCrashlyticsService();

// Auto-initialize crash monitoring on load in browser environments
if (typeof window !== 'undefined') {
  crashlytics.init();
}
