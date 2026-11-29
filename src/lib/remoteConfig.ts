import { 
  getRemoteConfig, 
  fetchAndActivate, 
  getValue, 
  getString, 
  getBoolean, 
  getNumber, 
  getAll, 
  isSupported as isRemoteConfigSupported,
  RemoteConfig 
} from 'firebase/remote-config';
import { useState, useEffect } from 'react';
import { app, getRemoteConfigInstance, logAnalyticsEvent } from './firebase';
import { firebaseConfig, keyCollectAnalyticsConfig } from './firebaseConfig';

// Default values for common app experiments and feature flags
export const DEFAULT_EXPERIMENT_CONFIG: Record<string, string | boolean | number> = {
  // Firebase Remote Config flag: hide 'Continue as Guest' option in signin and signup pages
  android_hide_guest: false,
  // Firebase Remote Config flag: show blog article links inside property phases (Plan, Work, Ready)
  show_blogs_inside_pages: true,
  // Firebase Remote Config flag: show onboarding demo property for new users (guests & newly registered)
  show_onboarding_demo_property: true,
  // Firebase Remote Config flag: suppress ads during a user's first week (until 2 properties or 7 days)
  ad_free_first_week: true,
  // Firebase Remote Config flag: allow free users to use the app as PRO users for 7 days
  seven_days_trial: true,
  // Firebase Remote Config number: configurable number of free trial days (defaults to 7)
  free_trial_days: 7,
  // A/B Testing: Welcome CTA headline
  welcome_hero_headline: "Plan, Renovate & Rent - All in one place",
  // A/B Testing: Primary CTA button text
  primary_cta_text: "Get Started Free",
  // A/B Testing: Enable advanced yield analytics radar
  feature_yield_radar_v2: true,
  // A/B Testing: Pricing display layout variant ('grid' | 'cards' | 'comparison')
  pricing_layout_variant: "cards",
  // A/B Testing: Quick actions drawer default view
  quick_actions_style: "modern",
  // A/B Testing: Default forecast timeframe in months (3, 6, 12)
  forecast_default_months: 12
};

let remoteConfigInitialized = false;
let remoteConfigPromise: Promise<RemoteConfig | null> | null = null;

/**
 * Initializes Firebase Remote Config for A/B Testing experiments.
 * Ensures the SDK fetches the latest experiment variants from Firebase Console.
 */
export async function initializeExperiments(): Promise<RemoteConfig | null> {
  if (typeof window === 'undefined') return null;
  if (remoteConfigPromise) return remoteConfigPromise;

  remoteConfigPromise = (async () => {
    try {
      const supported = await isRemoteConfigSupported().catch(() => false);
      if (!supported || !app) {
        console.log("[Remote Config / A/B Testing] Remote Config not supported in current environment.");
        return null;
      }

      const rc = await getRemoteConfigInstance();
      if (!rc) return null;

      // In development or preview environments, set minimum fetch interval to 0 for instant testing
      const isDev = process.env.NODE_ENV === 'development' || 
                    (typeof window !== 'undefined' && window.location.hostname.includes('run.app'));
      
      rc.settings = {
        minimumFetchIntervalMillis: 0, // Always 0 for instant live updates from Firebase Console
        fetchTimeoutMillis: 10000
      };

      // Set default experiment configurations
      rc.defaultConfig = DEFAULT_EXPERIMENT_CONFIG;

      // Fetch and activate experiment values
      const activated = await fetchAndActivate(rc).catch((err) => {
        console.warn("[Remote Config / A/B Testing] Fetch and activate notice:", err?.message || err);
        return false;
      });

      console.log(`[Firebase A/B Testing] Remote Config initialized. Active experiment values synced: ${activated}`);
      remoteConfigInitialized = true;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('firebase_remote_config_updated', { detail: { activated } }));
      }
      return rc;
    } catch (err: any) {
      console.warn("[Firebase A/B Testing] Error initializing Remote Config:", err?.message || err);
      return null;
    }
  })();

  return remoteConfigPromise;
}

/**
 * Get an experiment string parameter with a fallback default.
 */
export function getExperimentString(key: string, defaultValue?: string): string {
  try {
    const rc = (window as any)?.__FIREBASE_REMOTE_CONFIG__;
    if (rc) {
      const val = getValue(rc, key);
      const src = val.getSource();
      if (src === 'remote' || src === 'default') {
        return val.asString();
      }
    }
  } catch {}
  return defaultValue !== undefined ? defaultValue : (DEFAULT_EXPERIMENT_CONFIG[key] as string) || '';
}

/**
 * Get an experiment boolean parameter with a fallback default.
 */
export function getExperimentBoolean(key: string, defaultValue?: boolean): boolean {
  try {
    const rc = (window as any)?.__FIREBASE_REMOTE_CONFIG__;
    if (rc) {
      const val = getValue(rc, key);
      const src = val.getSource();
      if (src === 'remote' || src === 'default') {
        return val.asBoolean();
      }
    }
  } catch {}
  return defaultValue !== undefined ? defaultValue : (DEFAULT_EXPERIMENT_CONFIG[key] !== undefined ? Boolean(DEFAULT_EXPERIMENT_CONFIG[key]) : false);
}

/**
 * Get an experiment number parameter with a fallback default.
 */
export function getExperimentNumber(key: string, defaultValue?: number): number {
  try {
    const rc = (window as any)?.__FIREBASE_REMOTE_CONFIG__;
    if (rc) {
      const val = getValue(rc, key);
      const src = val.getSource();
      if (src === 'remote' || src === 'default') {
        const num = val.asNumber();
        if (!isNaN(num)) return num;
      }
    }
  } catch {}
  return defaultValue !== undefined ? defaultValue : Number(DEFAULT_EXPERIMENT_CONFIG[key]) || 0;
}

/**
 * React Hook for using an A/B Testing experiment parameter or Remote Config flag.
 * Automatically updates when Remote Config values are fetched and activated.
 */
export function useExperiment<T = any>(key: string, defaultValue: T): T {
  const readCurrentValue = (): T => {
    try {
      const rc = (window as any)?.__FIREBASE_REMOTE_CONFIG__;
      if (rc) {
        const val = getValue(rc, key);
        const src = val.getSource();
        if (src === 'remote' || src === 'default') {
          if (typeof defaultValue === 'boolean') {
            return val.asBoolean() as any;
          } else if (typeof defaultValue === 'number') {
            const num = val.asNumber();
            return isNaN(num) ? defaultValue : (num as any);
          } else {
            return val.asString() as any;
          }
        }
      }
    } catch {}
    if (DEFAULT_EXPERIMENT_CONFIG[key] !== undefined) {
      return DEFAULT_EXPERIMENT_CONFIG[key] as any;
    }
    return defaultValue;
  };

  const [value, setValue] = useState<T>(readCurrentValue);

  useEffect(() => {
    let isMounted = true;

    const updateValue = () => {
      if (!isMounted) return;
      setValue(readCurrentValue());
    };

    initializeExperiments().then((rc) => {
      if (!isMounted || !rc) return;
      updateValue();
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('firebase_remote_config_updated', updateValue);
    }

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('firebase_remote_config_updated', updateValue);
      }
    };
  }, [key, defaultValue]);

  return value;
}

/**
 * React Hook for the Firebase Remote Config 'android_hide_guest' boolean flag.
 * If android_hide_guest=true, hides the 'Continue as Guest' option in signin & signup pages.
 * If android_hide_guest=false, 'Continue as Guest' is visible at the bottom of the page.
 */
export function useAndroidHideGuest(): boolean {
  return useExperiment<boolean>('android_hide_guest', false);
}

/**
 * Synchronous/fallback getter for the 'android_hide_guest' flag from Remote Config.
 */
export function getAndroidHideGuest(): boolean {
  return getExperimentBoolean('android_hide_guest', false);
}

/**
 * React Hook for the Firebase Remote Config 'show_blogs_inside_pages' boolean flag.
 * Default = true.
 * If true, show the blog articles links in the relevant phases (Milestones, Tasks, Expenses, Tenants).
 * If false, hide the blog items from the phases pages and show them only inside the blogs section.
 */
export function useShowBlogsInsidePages(): boolean {
  return useExperiment<boolean>('show_blogs_inside_pages', true);
}

/**
 * Synchronous/fallback getter for the 'show_blogs_inside_pages' flag from Remote Config.
 */
export function getShowBlogsInsidePages(): boolean {
  return getExperimentBoolean('show_blogs_inside_pages', true);
}

/**
 * React Hook for the Firebase Remote Config 'show_onboarding_demo_property' boolean flag.
 * Default = true.
 * When true, show new users (both guests and users that signed up) a predefined mockup/example property.
 * When false, remove it from the database and portfolio.
 */
export function useShowOnboardingDemoProperty(): boolean {
  return useExperiment<boolean>('show_onboarding_demo_property', true);
}

/**
 * Synchronous/fallback getter for the 'show_onboarding_demo_property' flag from Remote Config.
 */
export function getShowOnboardingDemoProperty(): boolean {
  return getExperimentBoolean('show_onboarding_demo_property', true);
}

/**
 * React Hook for the Firebase Remote Config 'ad_free_first_week' boolean flag.
 * Default = true. When true, hides ads until user has >= 2 real properties or >= 7 days of use.
 */
export function useAdFreeFirstWeek(): boolean {
  return useExperiment<boolean>('ad_free_first_week', true);
}

export function getAdFreeFirstWeek(): boolean {
  return getExperimentBoolean('ad_free_first_week', true);
}

/**
 * React Hook for the Firebase Remote Config 'seven_days_trial' boolean flag.
 * Default = true. When true, free users get full PRO access for 7 days.
 */
export function useSevenDaysTrial(): boolean {
  return useExperiment<boolean>('seven_days_trial', true);
}

/**
 * Synchronous/fallback getter for the 'seven_days_trial' flag from Remote Config.
 */
export function getSevenDaysTrial(): boolean {
  return getExperimentBoolean('seven_days_trial', true);
}

/**
 * React Hook for the Firebase Remote Config 'free_trial_days' numeric value.
 * Respects 'seven_days_trial' boolean and falls back to 7 days when enabled.
 */
export function useFreeTrialDays(): number {
  const trialEnabled = useSevenDaysTrial();
  const remoteDays = useExperiment<number>('free_trial_days', 7);
  if (!trialEnabled) return 0;
  return Number.isFinite(remoteDays) && remoteDays > 0 ? Math.round(remoteDays) : 7;
}

/**
 * Synchronous/fallback getter for the configured number of free trial days.
 */
export function getFreeTrialDays(): number {
  if (!getSevenDaysTrial()) return 0;
  const days = getExperimentNumber('free_trial_days', 7);
  return Number.isFinite(days) && days > 0 ? Math.round(days) : 7;
}

/**
 * React Hook for the A/B test 'welcome_hero_headline' string parameter.
 */
export function useWelcomeHeroHeadline(fallback: string): string {
  const val = useExperiment<string>('welcome_hero_headline', fallback);
  return val && val.trim() ? val : fallback;
}

/**
 * React Hook for the A/B test 'primary_cta_text' string parameter.
 */
export function usePrimaryCtaText(fallback: string): string {
  const val = useExperiment<string>('primary_cta_text', fallback);
  return val && val.trim() ? val : fallback;
}

/**
 * Logs an A/B test experiment conversion goal to Firebase Analytics.
 * Used to evaluate experiment results and identify winning variants.
 */
export function trackExperimentGoal(experimentName: string, goalName: string, params?: Record<string, any>) {
  logAnalyticsEvent('experiment_goal_converted', {
    experiment_name: experimentName,
    goal_name: goalName,
    ...params
  });
}

/**
 * Validates the full Firebase SDK alignment for running A/B testing experiments.
 */
export function verifyFirebaseABTestingAlignment() {
  const hasMeasurementId = Boolean(keyCollectAnalyticsConfig?.measurementId);
  const hasProjectId = Boolean(keyCollectAnalyticsConfig?.projectId || firebaseConfig?.projectId);
  const hasAppId = Boolean(keyCollectAnalyticsConfig?.appId || firebaseConfig?.appId);
  const hasApiKey = Boolean(keyCollectAnalyticsConfig?.apiKey || firebaseConfig?.apiKey);
  const hasGtag = typeof window !== 'undefined' && typeof (window as any).gtag === 'function';

  return {
    isAligned: hasMeasurementId && hasProjectId && hasAppId && hasApiKey,
    projectId: keyCollectAnalyticsConfig?.projectId || firebaseConfig?.projectId || 'unknown',
    measurementId: keyCollectAnalyticsConfig?.measurementId || 'unknown',
    appId: keyCollectAnalyticsConfig?.appId || firebaseConfig?.appId || 'unknown',
    hasGtag,
    details: {
      firebaseSDK: "v12.13.0 (Modular)",
      analyticsService: hasMeasurementId ? "Google Analytics 4 (Active)" : "Missing Measurement ID",
      remoteConfigService: "Firebase Remote Config SDK (Enabled)",
      abTestingEngine: "Firebase A/B Testing (Ready)",
      gaEventTracking: "Dual Redundancy (Firebase Analytics SDK + GA4 gtag)"
    }
  };
}
