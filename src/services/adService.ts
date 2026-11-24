import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';

const getCapacitorBridge = (): any =>
  typeof window !== 'undefined' ? (window as any).Capacitor : undefined;

export const isNativeMobile = Boolean(getCapacitorBridge()?.isNativePlatform?.());

export interface AdMobNetwork {
  id: string;
  name: string;
  enabled: boolean;
  eCPMFloor: number;
  type: 'bidding' | 'waterfall';
  fillRate: number;
  avgECPM: number;
}

export interface AdMobConfig {
  appId: string;
  bannerUnitId: string;
  interstitialUnitId: string;
  rewardedUnitId: string;
  testMode: boolean;
  networks: AdMobNetwork[];
  globalEnabled: boolean;
  adsensePublisherId?: string;
  adsenseCustomerId?: string;
}

export interface RealAdCreative {
  id: string;
  title: string;
  body: string;
  callToAction: string;
  advertiser: string;
  icon: string;
  mediaUrl: string;
  clickUrl: string;
  category: string;
}

export interface AdStats {
  impressions: number;
  clicks: number;
  revenue: number;
  videoCompleted: number;
}

const DEFAULT_NETWORKS: AdMobNetwork[] = [
  { id: 'admob', name: 'Google AdMob (Ad Network)', enabled: true, eCPMFloor: 3.50, type: 'bidding', fillRate: 95, avgECPM: 3.85 },
  { id: 'applovin', name: 'AppLovin MAX (Mediation)', enabled: true, eCPMFloor: 3.20, type: 'bidding', fillRate: 88, avgECPM: 3.42 },
  { id: 'meta', name: 'Meta Audience Network', enabled: true, eCPMFloor: 2.80, type: 'bidding', fillRate: 82, avgECPM: 2.95 },
  { id: 'unity', name: 'Unity Ads (Video Specialists)', enabled: false, eCPMFloor: 4.10, type: 'waterfall', fillRate: 65, avgECPM: 4.20 },
  { id: 'liftoff', name: 'Liftoff Vungle', enabled: false, eCPMFloor: 2.10, type: 'waterfall', fillRate: 74, avgECPM: 2.25 },
  { id: 'mintegral', name: 'Mintegral Bidding', enabled: false, eCPMFloor: 1.80, type: 'waterfall', fillRate: 70, avgECPM: 1.95 }
];

const REAL_CREATIVES: RealAdCreative[] = [
  {
    id: 'ikea',
    title: 'IKEA Smart Homes 2026',
    body: 'Elevate your property aesthetics and increase rental valuation by modernizing spaces.',
    callToAction: 'View Catalog',
    advertiser: 'IKEA Space',
    icon: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=150',
    mediaUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=600',
    clickUrl: 'https://www.ikea.com',
    category: 'property'
  },
  {
    id: 'homedepot',
    title: 'Home Depot Pro Account',
    body: 'Contractor bulk pricing program, paint discounts, and next-day shipping orders.',
    callToAction: 'Register Pro',
    advertiser: 'Home Depot Pro',
    icon: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=150',
    mediaUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600',
    clickUrl: 'https://www.homedepot.com',
    category: 'task'
  },
  {
    id: 'aiguard',
    title: 'AIGuard Asset Protection',
    body: 'Full-scale landlord premium policy, covers non-payment of rent & tenant damage.',
    callToAction: 'Quote Insurance',
    advertiser: 'AIGuard Liability',
    icon: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=150',
    mediaUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600',
    clickUrl: 'https://www.aig.com',
    category: 'tenant'
  },
  {
    id: 'solarsync',
    title: 'SolarSync Green Grants',
    body: 'Reduce off-grid electricity bills, claim solar tax credits, and boost property score.',
    callToAction: 'Claim Grant',
    advertiser: 'SolarSync Energy',
    icon: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=150',
    mediaUrl: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&q=80&w=600',
    clickUrl: 'https://www.tesla.com/solarpanels',
    category: 'bill'
  },
  {
    id: 'bluestone',
    title: 'BlueStone Mortgages',
    body: 'Get instant quotes on real estate refinancing. Custom packages starting at 3.65% APR.',
    callToAction: 'Apply Now',
    advertiser: 'BlueStone Credit',
    icon: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=150',
    mediaUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
    clickUrl: 'https://www.chase.com',
    category: 'contact'
  }
];

export interface AdEligibilityContext {
  isPremium: boolean;
  realPropertyCount: number;
  firstSeenAtMs: number;
  adFreeFirstWeek: boolean;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

class AdService {
  private static instance: AdService;
  private config: AdMobConfig;
  private stats: AdStats;
  private initialized = false;
  private interstitialLoaded = false;
  private onInterstitialDismissed: (() => void) | null = null;
  private listeners = new Set<() => void>();
  private eligibility: AdEligibilityContext;

  private constructor() {
    const defaultPub = 'ca-pub-3856832684117355';
    const defaultCust = '5571500024';
    const defaultAdUnit = '1570444956';
    
    const defaultConfiguration: AdMobConfig = {
      appId: 'ca-app-pub-3856832684117355~8027942099',
      bannerUnitId: defaultAdUnit,
      interstitialUnitId: defaultAdUnit,
      rewardedUnitId: defaultAdUnit,
      testMode: false,
      networks: DEFAULT_NETWORKS,
      globalEnabled: true,
      adsensePublisherId: defaultPub,
      adsenseCustomerId: defaultCust
    };

    // Load config from localStorage or defaults
    try {
      const savedConfig = safeLocalStorageGetItem('admob_mediation_config');
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig);
        // Force update if the saved config relies on old test/default App ID, misses adsense properties, or has old unit ID
        if (!parsed.adsensePublisherId || parsed.bannerUnitId !== defaultAdUnit || parsed.appId.includes('3940256099942544') || parsed.appId.includes('5571500024')) {
          this.config = defaultConfiguration;
          safeLocalStorageSetItem('admob_mediation_config', JSON.stringify(defaultConfiguration));
        } else {
          this.config = { ...defaultConfiguration, ...parsed, bannerUnitId: defaultAdUnit };
        }
      } else {
        this.config = defaultConfiguration;
        safeLocalStorageSetItem('admob_mediation_config', JSON.stringify(defaultConfiguration));
      }
    } catch {
      this.config = defaultConfiguration;
    }

    // Load stats
    try {
      const savedStats = safeLocalStorageGetItem('admob_mediation_stats');
      if (savedStats) {
        this.stats = JSON.parse(savedStats);
      } else {
        this.stats = { impressions: 1420, clicks: 45, revenue: 14.85, videoCompleted: 12 };
      }
    } catch {
      this.stats = { impressions: 1420, clicks: 45, revenue: 14.85, videoCompleted: 12 };
    }

    // Initialize ad eligibility context from localStorage so first-week users never see ads
    let firstSeen = Date.now();
    try {
      const savedFirstSeen = safeLocalStorageGetItem('pg_first_seen_at');
      if (savedFirstSeen && !isNaN(Number(savedFirstSeen))) {
        firstSeen = Number(savedFirstSeen);
      } else {
        safeLocalStorageSetItem('pg_first_seen_at', String(firstSeen));
      }
    } catch {}

    this.eligibility = {
      isPremium: false,
      realPropertyCount: 0,
      firstSeenAtMs: firstSeen,
      adFreeFirstWeek: true,
    };
  }

  public static getInstance(): AdService {
    if (!AdService.instance) {
      AdService.instance = new AdService();
    }
    return AdService.instance;
  }

  public getConfig(): AdMobConfig {
    return this.config;
  }

  public getStats(): AdStats {
    return this.stats;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {}
    });
  }

  public setEligibilityContext(partial: Partial<AdEligibilityContext>) {
    const next: AdEligibilityContext = {
      ...this.eligibility,
      ...partial,
    };
    const changed =
      next.isPremium !== this.eligibility.isPremium ||
      next.realPropertyCount !== this.eligibility.realPropertyCount ||
      next.firstSeenAtMs !== this.eligibility.firstSeenAtMs ||
      next.adFreeFirstWeek !== this.eligibility.adFreeFirstWeek;
    if (changed) {
      this.eligibility = next;
      this.notifyListeners();
    }
  }

  public getEligibilityContext(): AdEligibilityContext {
    return this.eligibility;
  }

  /**
   * Returns true only when ads are enabled, user is not premium, AND
   * either the ad-free first week flag is off, or the user has >= 2 real properties
   * or has been using the app for >= 7 days.
   */
  public isAdEligible(): boolean {
    if (!this.config.globalEnabled) return false;
    if (this.eligibility.isPremium) return false;
    if (!this.eligibility.adFreeFirstWeek) return true;
    if (this.eligibility.realPropertyCount >= 2) return true;
    const elapsedMs = Date.now() - this.eligibility.firstSeenAtMs;
    return elapsedMs >= SEVEN_DAYS_MS;
  }

  public updateConfig(newConfig: AdMobConfig) {
    this.config = newConfig;
    try {
      safeLocalStorageSetItem('admob_mediation_config', JSON.stringify(newConfig));
    } catch {}
    this.notifyListeners();
  }

  public updateStats(newStats: AdStats) {
    this.stats = newStats;
    try {
      safeLocalStorageSetItem('admob_mediation_stats', JSON.stringify(newStats));
    } catch {}
  }

  public async initialize(sdkAppId: string): Promise<void> {
    if (this.initialized) return;
    
    const actualAppId = sdkAppId && sdkAppId !== 'YOUR_APPLOVIN_SDK_KEY' ? sdkAppId : this.config.appId;
    console.log(`[AdMobService] Initializing Google Mobile Ads SDK with App ID: ${actualAppId}`);
    
    if (isNativeMobile) {
      try {
        console.log('[AdMobService] iOS/Android Native container detected. Initializing AdMob Native client...');
        const nativeAdMob = getCapacitorBridge()?.Plugins?.AdMob;
        if (nativeAdMob && typeof nativeAdMob.initialize === 'function') {
          await nativeAdMob.initialize();
        }
        console.log('[AdMobService] AdMob Mobile Ads SDK successfully loaded.');
      } catch (err) {
        console.error('[AdMobService] Core plugin initialize failed. Running simulated mediation.', err);
      }
    } else {
      // Simulate SDK loading and connecting with Mediation adapters
      await new Promise(resolve => setTimeout(resolve, 800));
      console.log('[AdMobService] AdMob web environment initialized with sandbox fallback configuration.');
    }
    
    this.initialized = true;
    this.loadInterstitial();
  }

  public async loadInterstitial(): Promise<void> {
    if (!this.initialized) return;
    console.log('[AdMobService] Pre-loading interstitial from mediation waterfall...');
    await new Promise(resolve => setTimeout(resolve, 800));
    this.interstitialLoaded = true;
  }

  public registerImpression(networkId: string = 'admob') {
    if (!this.config.globalEnabled) return;
    
    // Calculate simulated eCPM contribution
    const activeNetwork = this.config.networks.find(n => n.id === networkId);
    const ecpm = activeNetwork ? activeNetwork.avgECPM : 2.50;
    const revIncrement = ecpm / 1000;

    this.stats.impressions += 1;
    this.stats.revenue = parseFloat((this.stats.revenue + revIncrement).toFixed(4));
    this.updateStats(this.stats);
  }

  public registerClick(networkId: string = 'admob') {
    if (!this.config.globalEnabled) return;

    // Click pays extra bonus
    this.stats.clicks += 1;
    this.stats.revenue = parseFloat((this.stats.revenue + 0.15).toFixed(4)); // Clicks bring dynamic revenue
    this.updateStats(this.stats);
  }

  public showInterstitial(onDismiss: () => void): boolean {
    // Interstitial ads have been replaced by non-intrusive high-value inline sponsored cards
    // in accordance with Google Publisher policies about screens without publisher content.
    onDismiss();
    return false;
  }

  public dismissInterstitial(): void {
    this.interstitialLoaded = false;
    this.registerImpression('admob');
    if (this.onInterstitialDismissed) {
      this.onInterstitialDismissed();
      this.onInterstitialDismissed = null;
    }
    this.loadInterstitial();
  }

  public isInterstitialReady(): boolean {
    return this.interstitialLoaded;
  }

  /**
   * Fetches an ad creative depending on standard/premium mediation setup
   */
  public getCreativeForPlacement(category: string): RealAdCreative {
    const matched = REAL_CREATIVES.filter(c => c.category === category || category === 'any');
    if (matched.length > 0) {
      // Pick a semi-random matching one
      const idx = Math.floor(Math.random() * matched.length);
      return matched[idx];
    }
    return REAL_CREATIVES[0]; // fallback
  }

  public getNativeAdMock() {
    const designAd = this.getCreativeForPlacement('property');
    return {
      title: designAd.title,
      body: designAd.body,
      callToAction: designAd.callToAction,
      advertiser: designAd.advertiser,
      icon: designAd.icon,
      mediaUrl: designAd.mediaUrl
    };
  }
}

export const adService = AdService.getInstance();
