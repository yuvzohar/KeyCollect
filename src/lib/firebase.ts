import { initializeApp, setLogLevel as setFirebaseAppLogLevel } from 'firebase/app';
import { 
  initializeAuth, 
  browserLocalPersistence,
  indexedDBLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence, 
  getAuth,
  GoogleAuthProvider, 
  OAuthProvider,
  browserPopupRedirectResolver,
  signInWithPopup as firebaseSignInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword,
  createUserWithEmailAndPassword as firebaseCreateUserWithEmailAndPassword,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
  signInAnonymously as firebaseSignInAnonymously
} from 'firebase/auth';
import { 
  initializeFirestore, 
  getFirestore, 
  setDoc, 
  doc, 
  collection,
  addDoc,
  increment,
  setLogLevel, 
  memoryLocalCache 
} from 'firebase/firestore';
import { 
  getAnalytics, 
  isSupported as isAnalyticsSupported, 
  logEvent,
  setUserId,
  Analytics
} from 'firebase/analytics';
import {
  getCrashlytics,
  breadcrumbs,
  type Crashlytics as FirebaseCrashlytics
} from 'firebase/crashlytics';
import {
  getRemoteConfig,
  isSupported as isRemoteConfigSupported,
  fetchAndActivate,
  RemoteConfig
} from 'firebase/remote-config';
import {
  getPerformance,
  type FirebasePerformance
} from 'firebase/performance';
import { getDefaultAvatarIcon } from './avatar';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from './storage';
import { firebaseConfig, keyCollectFirebaseConfig, KEYCOLLECT_MEASUREMENT_ID } from './firebaseConfig';
import APP_VERSION from '../version';

// Silence Firebase internal logs to prevent noise on constrained environments
try {
  setFirebaseAppLogLevel('silent');
} catch (e) {}

let appInstance: any = null;
let analyticsAppInstance: any = null;
let dbInstance: any = null;
let authInstance: any = null;
let analyticsInstance: Analytics | null = null;
let firebaseCrashlyticsInstance: FirebaseCrashlytics | null = null;
let performanceInstance: FirebasePerformance | null = null;
let analyticsInitSettled = false;
let pendingAnalyticsUserId: string | null = null;
let remoteConfigInstance: RemoteConfig | null = null;

// Queued analytics events if dispatched before analytics is ready
const analyticsEventQueue: Array<{ eventName: string; params?: Record<string, any> }> = [];
// Queued Firestore analytics_events if dispatched before Firebase Auth resolves
const pendingFirestoreEventsQueue: Array<{ eventName: string; params: Record<string, any>; timestamp: number; createdAt: string }> = [];
let appOpenDispatched = false;

let analyticsReadyPromise: Promise<Analytics | null> | null = null;
let remoteConfigReadyPromise: Promise<RemoteConfig | null> | null = null;

// Check if IndexedDB is available, functional and writable (no quota or leveldb file errors)
async function isIndexedDbHealthy(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.indexedDB) return false;
  if ((window as any).__pg_idb_unhealthy) return false;

  // Check storage quota estimate if available
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota !== undefined && estimate.usage !== undefined) {
        if (estimate.quota === 0 || (estimate.quota - estimate.usage) < 5 * 1024 * 1024) {
          (window as any).__pg_idb_unhealthy = true;
          return false;
        }
      }
    } catch {}
  }

  try {
    return await new Promise<boolean>((resolve) => {
      const dbName = '__pg_idb_health_check__';
      let done = false;
      const finish = (val: boolean) => {
        if (!done) {
          done = true;
          if (!val && typeof window !== 'undefined') {
            (window as any).__pg_idb_unhealthy = true;
          }
          resolve(val);
        }
      };
      try {
        const req = window.indexedDB.open(dbName, 1);
        req.onerror = () => finish(false);
        req.onblocked = () => finish(false);
        req.onupgradeneeded = (e: any) => {
          try {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('t')) {
              db.createObjectStore('t');
            }
          } catch {
            finish(false);
          }
        };
        req.onsuccess = (e: any) => {
          try {
            const db = e.target.result;
            db.onversionchange = () => { try { db.close(); } catch {} };
            const tx = db.transaction('t', 'readwrite');
            tx.onabort = (errEvt: any) => {
              try { errEvt?.preventDefault?.(); } catch {}
              try { db.close(); } catch {}
              finish(false);
            };
            tx.onerror = (errEvt: any) => {
              try { errEvt?.preventDefault?.(); } catch {}
              try { db.close(); } catch {}
              finish(false);
            };
            tx.oncomplete = () => {
              try { db.close(); } catch {}
              try { window.indexedDB.deleteDatabase(dbName); } catch {}
              finish(true);
            };
            tx.objectStore('t').put(1, 'k');
          } catch {
            try { e.target.result?.close(); } catch {}
            finish(false);
          }
        };
      } catch {
        finish(false);
      }
      setTimeout(() => finish(false), 500);
    });
  } catch {
    return false;
  }
}

// Validate configuration before initializing unified Firebase -> KeyCollect app
const isValidConfig = firebaseConfig && typeof firebaseConfig === 'object' && firebaseConfig.apiKey && firebaseConfig.projectId;

if (isValidConfig) {
  try {
    appInstance = initializeApp(firebaseConfig);
    analyticsAppInstance = appInstance;
  } catch (error) {
    console.error("Firebase initializeApp critical failure:", error);
  }
} else {
  console.warn("Firebase configuration is missing or invalid in firebase-applet-config.json.");
}

// Initialize official Firebase Crashlytics Web SDK connected to Firebase -> KeyCollect
if (typeof window !== 'undefined' && appInstance) {
  try {
    firebaseCrashlyticsInstance = getCrashlytics(appInstance, {
      appVersion: APP_VERSION,
      captureUnhandledErrors: true,
      features: [breadcrumbs()]
    });
    console.log(
      "[Firebase Crashlytics] Connected to Firebase -> KeyCollect Crashlytics:",
      keyCollectFirebaseConfig.projectId,
      keyCollectFirebaseConfig.appId,
      `v${APP_VERSION}`
    );
  } catch (crashErr) {
    console.warn("Firebase Crashlytics Web SDK initialization notice (non-fatal):", crashErr);
  }
}

export function getCrashlyticsSdkInstance(): FirebaseCrashlytics | null {
  try {
    return firebaseCrashlyticsInstance;
  } catch {
    return null;
  }
}

// Initialize Firebase Performance Monitoring connected to Firebase -> KeyCollect
if (typeof window !== 'undefined' && appInstance) {
  try {
    performanceInstance = getPerformance(appInstance);
  } catch (perfErr) {
    console.warn("Firebase Performance Monitoring initialization notice (non-fatal):", perfErr);
  }
}

export function getPerformanceInstance(): FirebasePerformance | null {
  return performanceInstance;
}

// Resolve and export Firebase Analytics instance connected to Firebase -> KeyCollect (G-RZ0NQSE3FE)
export async function getAnalyticsInstance(): Promise<Analytics | null> {
  if (analyticsInstance) return analyticsInstance;
  if (analyticsReadyPromise) return analyticsReadyPromise;
  const targetAnalyticsApp = analyticsAppInstance || appInstance;
  if (!targetAnalyticsApp || typeof window === 'undefined') {
    analyticsInitSettled = true;
    return null;
  }

  analyticsReadyPromise = (async () => {
    try {
      const supported = await isAnalyticsSupported().catch(() => false);
      if (!supported) {
        analyticsInitSettled = true;
        flushQueueToGtagFallback();
        return null;
      }

      // Ensure IndexedDB is healthy and not suffering from FILE_ERROR_NO_SPACE or transaction aborts
      const idbHealthy = await isIndexedDbHealthy().catch(() => false);
      if (!idbHealthy) {
        console.log("[Firebase Analytics] IndexedDB unavailable or storage constrained; using GA4 gtag direct tracking for KeyCollect:", KEYCOLLECT_MEASUREMENT_ID);
        analyticsInitSettled = true;
        flushQueueToGtagFallback();
        return null;
      }

      try {
        analyticsInstance = getAnalytics(targetAnalyticsApp);
        analytics = analyticsInstance;
      } catch (getErr) {
        if (typeof window !== 'undefined') {
          (window as any).__pg_idb_unhealthy = true;
        }
        analyticsInitSettled = true;
        flushQueueToGtagFallback();
        return null;
      }

      analyticsInitSettled = true;

      if (pendingAnalyticsUserId) {
        try {
          setUserId(analyticsInstance, pendingAnalyticsUserId);
        } catch {}
      }

      // Flush any queued analytics events that were dispatched before SDK was ready
      while (analyticsEventQueue.length > 0) {
        const item = analyticsEventQueue.shift();
        if (item) {
          try {
            logEvent(analyticsInstance, item.eventName, item.params);
          } catch {}
        }
      }

      // Dispatch app_open / session event once per session to guarantee immediate GA4 + Firestore stream activity
      if (!appOpenDispatched) {
        appOpenDispatched = true;
        logAnalyticsEvent('app_open', {
          platform: 'web',
          app_id: keyCollectFirebaseConfig.appId
        });
      }

      console.log(
        "[Firebase Analytics] Connected to Firebase -> KeyCollect Analytics:",
        keyCollectFirebaseConfig.projectId,
        keyCollectFirebaseConfig.measurementId
      );
      return analyticsInstance;
    } catch (err) {
      analyticsInitSettled = true;
      flushQueueToGtagFallback();
      console.warn("Firebase getAnalytics initialization notice (non-fatal):", err);
    }
    return null;
  })();

  return analyticsReadyPromise;
}

function flushQueueToGtagFallback() {
  if (typeof window === 'undefined' || typeof (window as any).gtag !== 'function') {
    analyticsEventQueue.length = 0;
  } else {
    while (analyticsEventQueue.length > 0) {
      const item = analyticsEventQueue.shift();
      if (item) {
        try {
          (window as any).gtag('event', item.eventName, {
            ...item.params,
            send_to: KEYCOLLECT_MEASUREMENT_ID
          });
        } catch {}
      }
    }
  }
  if (!appOpenDispatched) {
    appOpenDispatched = true;
    logAnalyticsEvent('app_open', {
      platform: 'web',
      app_id: keyCollectFirebaseConfig.appId
    });
  }
}

// Resolve and export Firebase Remote Config instance for A/B Testing experiments
export async function getRemoteConfigInstance(): Promise<RemoteConfig | null> {
  if (remoteConfigInstance) return remoteConfigInstance;
  if (remoteConfigReadyPromise) return remoteConfigReadyPromise;
  if (!appInstance || typeof window === 'undefined') return null;

  remoteConfigReadyPromise = (async () => {
    try {
      const supported = await isRemoteConfigSupported().catch(() => false);
      if (supported && appInstance) {
        remoteConfigInstance = getRemoteConfig(appInstance);
        
        remoteConfigInstance.settings = {
          minimumFetchIntervalMillis: 0,
          fetchTimeoutMillis: 10000
        };

        // Always seed defaultConfig immediately so Remote Config never defaults to false
        remoteConfigInstance.defaultConfig = {
          android_hide_guest: false,
          show_blogs_inside_pages: true,
          show_onboarding_demo_property: true,
          ad_free_first_week: true,
          seven_days_trial: true,
          welcome_hero_headline: "Plan, Renovate & Rent - All in one place",
          primary_cta_text: "Get Started Free",
          feature_yield_radar_v2: true,
          pricing_layout_variant: "cards",
          quick_actions_style: "modern",
          forecast_default_months: 12
        };

        if (typeof window !== 'undefined') {
          (window as any).__FIREBASE_REMOTE_CONFIG__ = remoteConfigInstance;
        }

        console.log("[Firebase Remote Config] Remote Config initialized with zero fetch interval.");
        return remoteConfigInstance;
      }
    } catch (err) {
      console.warn("Firebase getRemoteConfig initialization notice:", err);
    }
    return null;
  })();

  return remoteConfigReadyPromise;
}

// Bootstrap Analytics and Remote Config in the browser environment
if (typeof window !== 'undefined') {
  if (analyticsAppInstance || appInstance) {
    getAnalyticsInstance().catch(() => {});
  }
  if (appInstance) {
    getRemoteConfigInstance().then((rc) => {
      if (rc) {
        fetchAndActivate(rc).then((activated) => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('firebase_remote_config_updated', { detail: { activated } }));
          }
        }).catch(() => {});
      }
    }).catch(() => {});
  }
}

// Initialize Firestore with specific database ID: ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7
if (appInstance) {
  const dbId = (firebaseConfig as any)?.firestoreDatabaseId || 'ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7';
  try {
    // Suppress benign internal transport retry warnings
    try {
      setLogLevel('error');
    } catch {}

    // Use memoryLocalCache to eliminate IndexedDB multi-tab lock contentions, batch corruption (b7de / b815),
    // and provide instant, reliable synchronization across preview frames, tabs, and reloads.
    const firestoreSettings: any = {
      experimentalAutoDetectLongPolling: true,
      ignoreUndefinedProperties: true,
      localCache: memoryLocalCache()
    };

    if (dbId && dbId !== '(default)') {
      dbInstance = initializeFirestore(appInstance, firestoreSettings, dbId);
    } else {
      dbInstance = initializeFirestore(appInstance, firestoreSettings);
    }
  } catch (error) {
    console.warn("initializeFirestore with settings failed. Falling back to getFirestore with dbId:", error);
    try {
      dbInstance = (dbId && dbId !== '(default)') ? getFirestore(appInstance, dbId) : getFirestore(appInstance);
    } catch (innerError) {
      console.error("Critical: Failed to fall back to default Firestore:", innerError);
    }
  }
}

// Initialize Auth connected to Firebase -> KeyCollect (gen-lang-client-0185361582) with local persistence
const targetAuthApp = analyticsAppInstance || appInstance;
if (targetAuthApp) {
  try {
    authInstance = getAuth(targetAuthApp);
    console.log(
      "[Firebase Auth] Connected to Firebase -> KeyCollect Authentication:",
      keyCollectFirebaseConfig.projectId,
      keyCollectFirebaseConfig.authDomain
    );
  } catch (error) {
    console.warn("getAuth failed, using fallback initializeAuth:", error);
    try {
      authInstance = initializeAuth(targetAuthApp, {
        persistence: [
          indexedDBLocalPersistence,
          browserLocalPersistence,
          browserSessionPersistence,
          inMemoryPersistence
        ],
        popupRedirectResolver: browserPopupRedirectResolver
      });
    } catch (innerError) {
      console.error("Critical: Failed to initialize Auth:", innerError);
    }
  }
}

export const db = dbInstance;
export const auth = authInstance;
export const app = appInstance;
export const keyCollectApp = analyticsAppInstance;
export const analyticsApp = analyticsAppInstance;
export let analytics: Analytics | null = analyticsInstance;
export const firebaseCrashlytics = firebaseCrashlyticsInstance;
export const remoteConfig = remoteConfigInstance;

let googleProviderInstance: any = null;
if (authInstance) {
  try {
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.setCustomParameters({ prompt: 'select_account' });
  } catch (error) {
    console.warn("Firebase GoogleAuthProvider initialization failed:", error);
  }
}
export const googleProvider = googleProviderInstance;

let appleProviderInstance: any = null;
try {
  appleProviderInstance = new OAuthProvider('apple.com');
  appleProviderInstance.addScope('email');
  appleProviderInstance.addScope('name');
} catch (error) {
  console.warn("Firebase Apple OAuthProvider initialization failed:", error);
}
export const appleProvider = appleProviderInstance;

export { crashlytics } from './crashlytics';
import { crashlytics } from './crashlytics';

// Real-time auth listener connected directly to Firebase Auth
export function onAuthStateChanged(authObj: any, callback: (user: any) => void) {
  const targetAuth = authInstance || authObj;
  
  const wrappedCallback = (user: any) => {
    pendingAnalyticsUserId = user?.uid || null;
    if (analyticsInstance) {
      try {
        setUserId(analyticsInstance, pendingAnalyticsUserId);
      } catch {}
    } else if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      try {
        (window as any).gtag('config', KEYCOLLECT_MEASUREMENT_ID, {
          user_id: pendingAnalyticsUserId || undefined,
          send_page_view: false
        });
      } catch {}
    }
    if (user) {
      flushPendingFirestoreEvents(user);
    }
    try {
      if (user) {
        crashlytics.setUserId(user.uid);
        crashlytics.setCustomKey('user_email', user.email || 'anonymous');
        crashlytics.setCustomKey('is_anonymous', Boolean(user.isAnonymous));
      } else {
        crashlytics.setUserId('anonymous');
      }
    } catch {}
    callback(user);
  };

  if (!targetAuth || typeof targetAuth.onIdTokenChanged !== 'function') {
    // If auth instance is temporarily not available, wait briefly
    const timer = setTimeout(() => {
      if (authInstance && typeof authInstance.onIdTokenChanged === 'function') {
        firebaseOnAuthStateChanged(authInstance, wrappedCallback);
      } else {
        wrappedCallback(null);
      }
    }, 100);
    return () => clearTimeout(timer);
  }
  
  return firebaseOnAuthStateChanged(targetAuth, wrappedCallback);
}

// Real Firebase Google popup sign-in
export async function signInWithPopup(authObj: any, provider: any) {
  const targetAuth = authInstance || authObj;
  const targetProvider = provider || googleProviderInstance || new GoogleAuthProvider();
  
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized. Please check network and configuration.");
  }
  
  try {
    const result = await firebaseSignInWithPopup(targetAuth, targetProvider, browserPopupRedirectResolver);
    return result;
  } catch (error: any) {
    const errorCode = error?.code;
    const errorMessage = error?.message || '';
    const isUserCancellation = 
      errorCode === 'auth/popup-closed-by-user' || 
      errorCode === 'auth/cancelled-popup-request' || 
      errorCode === 'auth/user-cancelled' ||
      errorMessage.includes('popup-closed-by-user') ||
      errorMessage.includes('cancelled-popup-request') ||
      errorMessage.includes('user-cancelled') ||
      errorMessage.includes('popup closed by user') ||
      errorMessage.includes('cancelled by the user');

    if (isUserCancellation) {
      console.log("Sign-In popup was closed by the user.");
      return null;
    }

    console.warn("signInWithPopup notice:", error?.code || error?.message || error);
    const isIframe = typeof window !== 'undefined' && window.self !== window.top;
    if (isIframe && (errorCode === 'auth/popup-blocked' || errorMessage.includes('popup-blocked'))) {
      const iframeErr: any = new Error(
        "Popup sign-in blocked by browser iframe policy. Please open KeyCollect in a new tab, or sign in below with your Email & Password."
      );
      iframeErr.code = 'auth/iframe-popup-blocked';
      iframeErr.isIframeBlocked = true;
      throw iframeErr;
    }
    throw error;
  }
}

// Sign-In with Apple provider
export async function signInWithApple() {
  const targetAuth = authInstance || auth;
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized.");
  }
  const provider = appleProviderInstance || new OAuthProvider('apple.com');
  return firebaseSignInWithPopup(targetAuth, provider, browserPopupRedirectResolver);
}

// Real Firebase sign out
export async function signOut(authObj: any) {
  const targetAuth = authInstance || authObj;
  if (!targetAuth) return;
  try {
    await firebaseSignOut(targetAuth);
  } catch (error) {
    console.warn("signOut error:", error);
  }
}

// Real Firebase Email & Password sign-in
export async function signInWithEmailAndPassword(authObj: any, email: string, pass: string) {
  const targetAuth = authInstance || authObj;
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized.");
  }
  return firebaseSignInWithEmailAndPassword(targetAuth, email.trim(), pass);
}

// Real Guest / Anonymous access
export async function signInAsGuest() {
  const targetAuth = authInstance || auth;
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized.");
  }
  try {
    const result = await firebaseSignInAnonymously(targetAuth);
    if (result && result.user) {
      try {
        await firebaseUpdateProfile(result.user, { displayName: 'Guest Explorer' });
      } catch {}
    }
    return result;
  } catch (anonErr) {
    console.warn("signInAnonymously failed:", anonErr);
    throw anonErr;
  }
}

// Real Firebase Email & Password user registration
export async function createUserWithEmailAndPassword(authObj: any, email: string, pass: string) {
  const targetAuth = authInstance || authObj;
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized.");
  }
  const result = await firebaseCreateUserWithEmailAndPassword(targetAuth, email.trim(), pass);
  if (result.user) {
    try {
      await firebaseUpdateProfile(result.user, {
        displayName: email.split('@')[0]
      });
    } catch (profileErr) {
      console.warn("Could not set displayName during sign-up:", profileErr);
    }
  }
  return result;
}

// Real Firebase Password Reset Email
export async function sendPasswordResetEmail(authObj: any, email: string) {
  const targetAuth = authInstance || authObj;
  if (!targetAuth) {
    throw new Error("Firebase Auth is not initialized.");
  }
  return firebaseSendPasswordResetEmail(targetAuth, email.trim());
}

// Real Firebase User Profile update
export async function updateProfile(user: any, profile: { displayName?: string | null; photoURL?: string | null }) {
  if (!user) return;
  try {
    await firebaseUpdateProfile(user, profile);
  } catch (error) {
    console.warn("updateProfile error:", error);
    throw error;
  }
}

function writeFirestoreAnalyticsEvent(
  currentUser: any,
  eventName: string,
  cleanParams: Record<string, any>,
  timestamp: number,
  createdAt: string
) {
  if (!dbInstance || !currentUser?.uid) return;
  try {
    const userId = currentUser.uid;
    const userEmail = currentUser.email || 'guest';

    const eventPayload = {
      eventName,
      params: cleanParams,
      userId,
      userEmail,
      projectId: keyCollectFirebaseConfig.projectId,
      measurementId: KEYCOLLECT_MEASUREMENT_ID,
      timestamp,
      createdAt
    };

    addDoc(collection(dbInstance, 'analytics_events'), eventPayload).catch((err) => {
      console.warn('[Firestore Analytics] Failed to write event doc:', err?.message || err);
    });

    // Keep aggregate stats per user in Firestore as a clean nested map
    if (userId && !currentUser.isAnonymous) {
      const userRef = doc(dbInstance, 'users', userId);
      setDoc(
        userRef,
        {
          lastActiveAt: createdAt,
          analyticsStats: {
            [eventName]: increment(1)
          },
          totalReportedEvents: increment(1)
        },
        { merge: true }
      ).catch(() => {});
    }
  } catch {
    // Non-blocking catch
  }
}

function flushPendingFirestoreEvents(currentUser: any) {
  if (!dbInstance || !currentUser?.uid || pendingFirestoreEventsQueue.length === 0) return;
  while (pendingFirestoreEventsQueue.length > 0) {
    const queued = pendingFirestoreEventsQueue.shift();
    if (queued) {
      writeFirestoreAnalyticsEvent(
        currentUser,
        queued.eventName,
        queued.params,
        queued.timestamp,
        queued.createdAt
      );
    }
  }
}

// Secure, global real-time event tracker helper for Firebase Analytics with persistent Firestore live collection
export function logAnalyticsEvent(eventName: string, params?: Record<string, any>) {
  const cleanParams: Record<string, any> = {};
  if (params && typeof params === 'object') {
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && typeof val !== 'function') {
        cleanParams[key] = val;
      }
    }
  }

  const sendViaGtag = () => {
    try {
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', eventName, {
          ...cleanParams,
          send_to: KEYCOLLECT_MEASUREMENT_ID
        });
      }
    } catch {
      // Non-blocking
    }
  };

  // 1. Firebase -> KeyCollect Analytics SDK (with GA4 gtag fallback when SDK cannot initialize or throws)
  if (analyticsInstance) {
    try {
      logEvent(analyticsInstance, eventName, cleanParams);
      console.log(`[Firebase Analytics Event] ${eventName}`, cleanParams);
    } catch (err: any) {
      console.warn("Failed to log analytics event to Firebase Analytics, falling back to gtag:", err?.message || err);
      sendViaGtag();
    }
  } else if (!analyticsInitSettled) {
    // Queue event until KeyCollect Analytics SDK initialization finishes
    analyticsEventQueue.push({ eventName, params: cleanParams });
    console.log(`[Queued Analytics Event] ${eventName}`, cleanParams);
  } else {
    // 2. Google Analytics 4 (GA4) Direct gtag Fallback when IndexedDB/Analytics SDK is unavailable
    sendViaGtag();
  }

  // 3. Real-time Firestore Reporting (Collection: 'analytics_events') — flush once signed in
  const timestamp = Date.now();
  const createdAt = new Date(timestamp).toISOString();
  if (dbInstance && authInstance?.currentUser) {
    writeFirestoreAnalyticsEvent(authInstance.currentUser, eventName, cleanParams, timestamp, createdAt);
  } else if (pendingFirestoreEventsQueue.length < 30) {
    pendingFirestoreEventsQueue.push({ eventName, params: cleanParams, timestamp, createdAt });
  }

  // 4. Meta Pixel (Facebook Pixel) Event Dispatching
  try {
    if (typeof window !== 'undefined' && typeof (window as any).fbq === 'function') {
      const fbq = (window as any).fbq;
      if (eventName === 'screen_view' || eventName === 'page_view') {
        fbq('track', 'PageView');
      } else if (eventName === 'sign_up' || eventName === 'register') {
        fbq('track', 'CompleteRegistration', params);
      } else if (eventName === 'login') {
        fbq('trackCustom', 'Login', params);
      } else if (eventName === 'purchase' || eventName === 'subscribe_pro') {
        fbq('track', 'Purchase', params);
      } else if (eventName === 'initiate_checkout' || eventName === 'upgrade_click') {
        fbq('track', 'InitiateCheckout', params);
      } else if (eventName === 'contact' || eventName === 'lead') {
        fbq('track', 'Lead', params);
      } else {
        fbq('trackCustom', eventName, params);
      }
    }
  } catch (fbqErr) {
    // Non-blocking catch to ensure Meta Pixel never interferes with execution
  }
}

// --- Firebase Cloud Messaging (FCM) Support ---
import { getMessaging, getToken, onMessage, isSupported as isMessagingSupported } from 'firebase/messaging';

// Check if client environment supports FCM
function isClientFCMSupported(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (!('Notification' in window)) return false;
    if (!('serviceWorker' in navigator)) return false;
    if (!('PushManager' in window)) return false;
    if (!('MessageChannel' in window)) return false;
    if (!window.indexedDB) return false;
  } catch {
    return false;
  }
  return true;
}

let cachedMessagingPromise: Promise<any> | null = null;

// Get Firebase Messaging instance with runtime checks
export async function getMessagingInstance() {
  if (!isValidConfig || !appInstance || !isClientFCMSupported()) return null;

  if (cachedMessagingPromise) return cachedMessagingPromise;

  cachedMessagingPromise = (async () => {
    try {
      // isMessagingSupported can reject with AbortError or messaging/unsupported-browser in restricted iframes
      const supported = await isMessagingSupported().catch(() => false);
      if (supported && appInstance) {
        return getMessaging(appInstance);
      }
    } catch {
      // Gracefully return null for unsupported environments
    }
    return null;
  })();

  return cachedMessagingPromise;
}

// Optional Public Web Push Certificate (VAPID key from Firebase -> KeyCollect -> Project Settings -> Cloud Messaging)
export const APP_FIREBASE_VAPID_KEY =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_FIREBASE_VAPID_KEY) || "";

// Request browser notifications permission and obtain dynamic registration token
export async function requestFCMToken(customVapidKey?: string) {
  if (!isClientFCMSupported()) return null;

  try {
    // 1. Request browser notification permissions
    if ('Notification' in window) {
      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }
      if (permission !== 'granted') {
        return null;
      }
    } else {
      return null;
    }

    // 2. Resolve messaging instance
    const messaging = await getMessagingInstance();
    if (!messaging) {
      return null;
    }

    // 3. Register service worker and wait for it to be active
    let swRegistration: ServiceWorkerRegistration | undefined = undefined;
    if ('serviceWorker' in navigator) {
      try {
        swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
        await navigator.serviceWorker.ready;
      } catch {
        // Continue if service worker registration is restricted
      }
    }

    // 4. Retrieve push registration token with application-level VAPID Key if provided
    const finalVapidKey = customVapidKey || (APP_FIREBASE_VAPID_KEY ? APP_FIREBASE_VAPID_KEY : undefined);
    
    let token: string | null = null;
    try {
      const tokenOptions: { vapidKey?: string; serviceWorkerRegistration?: ServiceWorkerRegistration } = {};
      if (finalVapidKey) {
        tokenOptions.vapidKey = finalVapidKey;
      }
      if (swRegistration) {
        tokenOptions.serviceWorkerRegistration = swRegistration;
      }
      token = await getToken(messaging, Object.keys(tokenOptions).length > 0 ? tokenOptions : undefined);
    } catch {
      // Fallback attempt
      if (finalVapidKey) {
        try {
          token = await getToken(messaging, swRegistration ? { serviceWorkerRegistration: swRegistration } : undefined);
        } catch {
          return null;
        }
      } else {
        return null;
      }
    }

    if (token) {
      safeLocalStorageSetItem('fcm_token', token);

      // Automatically sync token to Firestore in the background for campaign targeting
      if (dbInstance) {
        try {
          const tokenDocId = token.replace(/[\/\\#\$\.\[\]]/g, '_').substring(0, 80);
          setDoc(doc(dbInstance, 'fcm_tokens', tokenDocId), {
            token,
            platform: 'web',
            vapidKey: finalVapidKey || 'default',
            userId: authInstance?.currentUser?.uid || 'anonymous',
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
            updatedAt: new Date().toISOString()
          }, { merge: true }).catch(() => {});
        } catch {
          // Non-fatal
        }
      }
    }
    return token;
  } catch {
    return null;
  }
}

// Background auto-initializer for push notifications in production
export async function autoInitPushNotifications() {
  if (!isClientFCMSupported()) return;

  // 1. Silently register service worker if supported
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const hasSW = registrations.some(reg => reg.active && reg.active.scriptURL.includes('firebase-messaging-sw.js'));
      if (!hasSW) {
        await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
      }
    } catch {
      // Non-fatal in preview or sandboxed frames
    }
  }

  // 2. If notification permission is already granted, retrieve/refresh token automatically
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      await requestFCMToken();
    } catch {
      // Non-fatal
    }
  }
}

// Attach a real-time message handler for foreground notifications
export async function onForegroundMessage(callback: (payload: any) => void) {
  if (!isClientFCMSupported()) return () => {};
  
  try {
    const messaging = await getMessagingInstance();
    if (!messaging) return () => {};

    const unsubscribe = onMessage(messaging, (payload) => {
      callback(payload);
    });
    return unsubscribe;
  } catch {
    return () => {};
  }
}

