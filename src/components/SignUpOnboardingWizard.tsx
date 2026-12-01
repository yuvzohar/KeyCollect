import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Map, AdvancedMarker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Building2,
  Home as HomeIcon,
  Briefcase,
  Store,
  Archive,
  LandPlot,
  Camera,
  Navigation2,
  MapPin,
  Search,
  X,
  Check,
  CheckCircle2,
  UploadCloud,
  Sparkles,
  Trash2,
  Paperclip,
  FileText,
  Box,
  AlertCircle,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Compass,
  Globe,
  Layers,
  Calendar,
  Copy,
  Crown,
  CreditCard,
  ShieldCheck,
  Sun,
  Moon,
  ChevronDown,
  ExternalLink,
  Rocket,
  ClipboardList,
  Hammer,
  KeyRound,
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { Language } from '../lib/translations';
import { getOnboardingCopy } from '../lib/onboardingTranslations';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithApple,
  createUserWithEmailAndPassword,
  signInAsGuest,
  logAnalyticsEvent,
} from '../lib/firebase';
import {
  checkAndSendNewUserWelcomeEmail,
  createHubspotCustomer,
  saveUserProfile,
  saveReferralSource,
} from '../lib/firestoreService';
import {
  useAndroidHideGuest,
  useFreeTrialDays,
  useSevenDaysTrial,
} from '../lib/remoteConfig';
import { compressImage } from '../lib/imageCompressor';
import {
  saveFileToStorage,
  deleteFileFromStorage,
  formatByteSize,
} from '../lib/fileStorage';
import {
  safeLocalStorageGetItem,
  safeLocalStorageSetItem,
  safeLocalStorageRemoveItem,
} from '../lib/storage';
import { Property, PropertyFile, PropertyFloorPlan, UserProfile } from '../types';
import { AppWordmark } from './AppLogo';
import { CurrencyFlag } from './LegacyHelpers';
import { GoogleIcon, AppleIcon } from './SocialIcons';
import { hasValidMapsKey } from './PropertyMapMarkers';
import { FloorPlan3DViewer } from './FloorPlan3DViewer';
import { PropertyLifecycleConstellation } from './PropertyLifecycleConstellation';

const LANGUAGE_OPTIONS: { code: Language; short: string; native: string }[] = [
  { code: 'en', short: 'EN', native: 'English' },
  { code: 'he', short: 'HE', native: 'עברית' },
  { code: 'ru', short: 'RU', native: 'Русский' },
  { code: 'fr', short: 'FR', native: 'Français' },
  { code: 'zh', short: 'ZH', native: '中文' },
  { code: 'ar', short: 'AR', native: 'العربية' },
];

const PROPERTY_TYPES = [
  { id: 'apartment', icon: Building2 },
  { id: 'house', icon: HomeIcon },
  { id: 'office', icon: Briefcase },
  { id: 'store', icon: Store },
  { id: 'storage', icon: Archive },
  { id: 'condo', icon: Building },
  { id: 'land', icon: LandPlot },
];

const BASE_CURRENCIES = [
  { label: 'USD ($)', value: 'USD ($)', description: 'United States Dollar' },
  { label: 'EUR (€)', value: 'EUR (€)', description: 'Euro' },
  { label: 'GBP (£)', value: 'GBP (£)', description: 'British Pound Sterling' },
  { label: 'CAD (C$)', value: 'CAD (C$)', description: 'Canadian Dollar' },
  { label: 'AUD (A$)', value: 'AUD (A$)', description: 'Australian Dollar' },
  { label: 'JPY (¥)', value: 'JPY (¥)', description: 'Japanese Yen' },
  { label: 'GEL (₾)', value: 'GEL (₾)', description: 'Georgian Lari' },
  { label: 'CHF (CHF)', value: 'CHF (CHF)', description: 'Swiss Franc' },
  { label: 'CNY (¥)', value: 'CNY (¥)', description: 'Chinese Yuan' },
  { label: 'ILS (₪)', value: 'ILS (₪)', description: 'Israeli New Shekel' },
  { label: 'INR (₹)', value: 'INR (₹)', description: 'Indian Rupee' },
  { label: 'BRL (R$)', value: 'BRL (R$)', description: 'Brazilian Real' },
  { label: 'MXN ($)', value: 'MXN ($)', description: 'Mexican Peso' },
  { label: 'ZAR (R)', value: 'ZAR (R)', description: 'South African Rand' },
  { label: 'AED (د.إ)', value: 'AED (د.إ)', description: 'UAE Dirham' },
  { label: 'SGD (S$)', value: 'SGD (S$)', description: 'Singapore Dollar' },
];

type MainStep = 1 | 2 | 3 | 4 | 5;
type PropertySubStep = 1 | 2 | 3 | 4 | 5;
type PhaseOption = 'planning' | 'work' | 'ready';

export interface SignUpOnboardingWizardProps {
  onBackToLogin: () => void;
  onBeginOnboardingAuth: () => void;
  onSaveOnboardingProperty: (property: Property, userId?: string) => Promise<void> | void;
  onCompleteOnboarding: () => void;
  userProfile?: UserProfile;
  setUserProfile?: React.Dispatch<React.SetStateAction<UserProfile>>;
  setIntegrationsTrigger?: React.Dispatch<React.SetStateAction<number>>;
  onboardingHandoffToken?: string | null;
}

/**
 * Custom Google Map marker that displays the uploaded property photo (or a crisp default house icon)
 * inside a circular bordered avatar directly above the map pin pointer.
 */
function OnboardingMapMarker({
  address,
  directCoords,
  image,
  propertyName,
  phase,
}: {
  address: string;
  directCoords: google.maps.LatLngLiteral | null;
  image: string | null;
  propertyName: string;
  phase: PhaseOption | null;
}) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const [location, setLocation] = useState<google.maps.LatLngLiteral | null>(directCoords);

  useEffect(() => {
    if (directCoords) {
      setLocation(directCoords);
      if (map) {
        map.panTo(directCoords);
        map.setZoom(15);
      }
    }
  }, [directCoords, map]);

  useEffect(() => {
    if (!geocodingLib || !address || address.trim().length < 3) {
      if (!directCoords) setLocation(null);
      return;
    }

    let isMounted = true;
    const geocoder = new geocodingLib.Geocoder();
    const timer = window.setTimeout(() => {
      try {
        geocoder.geocode({ address: address.trim() }, (results, status) => {
          if (!isMounted) return;
          if (status === 'OK' && results?.[0]) {
            const pos = results[0].geometry.location.toJSON();
            setLocation(pos);
            if (map) {
              map.panTo(pos);
              map.setZoom(15);
            }
          }
        });
      } catch (err) {
        console.warn('[OnboardingMapMarker] Geocoding notice:', err);
      }
    }, 700);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [geocodingLib, address, map, directCoords]);

  if (!location) return null;

  const pinAccent =
    phase === 'ready' ? '#2ecc71' : phase === 'work' ? '#f59e0b' : '#d25d6d';

  return (
    <AdvancedMarker position={location} title={propertyName || address}>
      <div className="relative flex flex-col items-center select-none">
        {propertyName.trim() && (
          <div className="mb-1.5 px-2.5 py-1 rounded-lg bg-[#0f1811]/90 text-white text-[11px] font-bold shadow-lg whitespace-nowrap max-w-[180px] truncate border border-white/15">
            {propertyName.trim()}
          </div>
        )}
        {/* Circular avatar perched atop map pin */}
        <div
          className="w-12 h-12 rounded-full p-0.5 shadow-xl flex items-center justify-center bg-white"
          style={{ border: `3px solid ${pinAccent}` }}
        >
          {image ? (
            <img
              src={image}
              alt={propertyName || 'Property'}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full rounded-full flex items-center justify-center text-white"
              style={{ backgroundColor: pinAccent }}
            >
              <HomeIcon size={20} />
            </div>
          )}
        </div>
        {/* Pin pointer triangle */}
        <div
          className="w-0 h-0 -mt-0.5"
          style={{
            borderLeft: '7px solid transparent',
            borderRight: '7px solid transparent',
            borderTop: `11px solid ${pinAccent}`,
          }}
        />
        <div className="w-3 h-1 rounded-full bg-black/30 blur-[1px] mt-0.5" />
      </div>
    </AdvancedMarker>
  );
}

/**
 * Helper inside APIProvider/Map context for reverse geocoding current location.
 */
function runBrowserGeolocation({
  geocodingLib,
  onResult,
  onError,
  copy,
}: {
  geocodingLib: google.maps.GeocodingLibrary | null;
  onResult: (address: string, coords: google.maps.LatLngLiteral) => void;
  onError: (msg: string) => void;
  copy: ReturnType<typeof getOnboardingCopy>;
}) {
  if (!navigator.geolocation) {
    onError(copy.geolocationUnsupported);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const coords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      if (geocodingLib && geocodingLib.Geocoder) {
        try {
          const geocoder = new geocodingLib.Geocoder();
          geocoder.geocode({ location: coords }, (results: any, status: string) => {
            if (status === 'OK' && results?.[0]?.formatted_address) {
              onResult(results[0].formatted_address, coords);
            } else {
              onResult(`${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`, coords);
            }
          });
        } catch {
          onResult(`${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`, coords);
        }
      } else {
        onResult(`${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`, coords);
      }
    },
    (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        onError(copy.geolocationDenied);
      } else {
        onError(copy.geolocationFailed);
      }
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

function MapsGeolocationController({
  triggerId,
  onResult,
  onError,
  copy,
}: {
  triggerId: number;
  onResult: (address: string, coords: google.maps.LatLngLiteral) => void;
  onError: (msg: string) => void;
  copy: ReturnType<typeof getOnboardingCopy>;
}) {
  const geocodingLib = useMapsLibrary('geocoding');
  const geocodingLibRef = useRef<google.maps.GeocodingLibrary | null>(geocodingLib);
  geocodingLibRef.current = geocodingLib;

  useEffect(() => {
    if (triggerId === 0) return;
    runBrowserGeolocation({
      geocodingLib: geocodingLibRef.current,
      onResult,
      onError,
      copy,
    });
  }, [triggerId]);

  return null;
}

function FallbackGeolocationController({
  triggerId,
  onResult,
  onError,
  copy,
}: {
  triggerId: number;
  onResult: (address: string, coords: google.maps.LatLngLiteral) => void;
  onError: (msg: string) => void;
  copy: ReturnType<typeof getOnboardingCopy>;
}) {
  useEffect(() => {
    if (triggerId === 0) return;
    runBrowserGeolocation({
      geocodingLib: null,
      onResult,
      onError,
      copy,
    });
  }, [triggerId]);

  return null;
}

export function SignUpOnboardingWizard({
  onBackToLogin,
  onBeginOnboardingAuth,
  onSaveOnboardingProperty,
  onCompleteOnboarding,
  userProfile,
  setUserProfile,
  setIntegrationsTrigger,
  onboardingHandoffToken = null,
}: SignUpOnboardingWizardProps) {
  const { language, setLanguage, theme, setTheme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const copy = useMemo(() => getOnboardingCopy(language), [language]);
  const hideGuest = useAndroidHideGuest();
  const freeTrialDays = useFreeTrialDays();
  const sevenDaysTrialEnabled = useSevenDaysTrial();

  // Top-level & nested steps
  const [mainStep, setMainStep] = useState<MainStep>(1);
  const [propSubStep, setPropSubStep] = useState<PropertySubStep>(1);
  const [isCompletedView, setIsCompletedView] = useState(false);

  // Header controls
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  // Step 1: Property Draft state (exact fields from Add/Edit Property)
  const [propertyId] = useState<string>(
    () => `prop-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
  );
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [directCoords, setDirectCoords] = useState<google.maps.LatLngLiteral | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>('apartment');
  const [selectedCurrency, setSelectedCurrency] = useState<string>(
    language === 'he' ? 'ILS (₪)' : 'USD ($)'
  );
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [phase, setPhase] = useState<PhaseOption | null>(null);
  const [floorPlan, setFloorPlan] = useState<PropertyFloorPlan | null>(null);
  const [isFloorPlanUploading, setIsFloorPlanUploading] = useState(false);
  const [floorPlanError, setFloorPlanError] = useState<string | null>(null);
  const [propertyFiles, setPropertyFiles] = useState<PropertyFile[]>([]);
  const [isPropertyFilesUploading, setIsPropertyFilesUploading] = useState(false);
  const [propertyFilesError, setPropertyFilesError] = useState<string | null>(null);

  // Geolocation state
  const [geoTriggerId, setGeoTriggerId] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const floorPlanInputRef = useRef<HTMLInputElement>(null);
  const propertyFileInputRef = useRef<HTMLInputElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Step 2: Account state (same as AuthScreen signup)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [createdAccountEmail, setCreatedAccountEmail] = useState<string | null>(null);
  const [isGuestAccount, setIsGuestAccount] = useState(false);
  const [propertyPersisted, setPropertyPersisted] = useState(false);

  // Step 3: Integrations state (same structure as IntegrationsScreen)
  const [integrations, setIntegrations] = useState<any>(() => {
    try {
      const saved = safeLocalStorageGetItem('property_genius_integrations');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          airbnb: parsed.airbnb || { enabled: false, properties: {} },
          booking: parsed.booking || { enabled: false, properties: {} },
          agoda: parsed.agoda || { enabled: false, properties: {} },
        };
      }
    } catch {}
    return {
      airbnb: { enabled: false, properties: {} },
      booking: { enabled: false, properties: {} },
      agoda: { enabled: false, properties: {} },
    };
  });
  const [activePlatform, setActivePlatform] = useState<'airbnb' | 'booking' | 'agoda' | null>(null);
  const [otherCalendarUrl, setOtherCalendarUrl] = useState('');
  const [calendarName, setCalendarName] = useState('');
  const [isSyncingCal, setIsSyncingCal] = useState(false);
  const [syncResult, setSyncResult] = useState<'success' | 'failure' | null>(null);
  const [syncMessage, setSyncMessage] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Step 4: Free Trial & Subscription state (same as BillingScreen)
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [planPrices, setPlanPrices] = useState({ monthly: '$9.99', yearly: '$95.88' });
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [selectedPlanChoice, setSelectedPlanChoice] = useState<'trial' | 'pro' | null>(null);

  // Step 5: Referral source state
  const [referralSource, setReferralSource] = useState<string>('');
  const [referralOther, setReferralOther] = useState<string>('');
  const [isSavingReferral, setIsSavingReferral] = useState(false);

  // Platform-aware social sign-in visibility (matching AuthScreen)
  const socialPlatform = useMemo<'apple' | 'google'>(() => {
    if (typeof navigator === 'undefined') return 'google';
    const ua = navigator.userAgent || '';
    const isIOS =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari =
      /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/i.test(ua);
    return isIOS || isSafari ? 'apple' : 'google';
  }, []);

  // Close language dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Hydrate & live-sync property address and profile photo injected via Create Account APIs
  useEffect(() => {
    let active = true;
    const tokenQuery = onboardingHandoffToken
      ? `?token=${encodeURIComponent(onboardingHandoffToken)}`
      : '';

    const applyInjectedData = async (payload: {
      address?: string | null;
      thumbnailBase64?: string | null;
      openFirstProperty?: boolean;
      type?: string;
    }) => {
      if (!active || !payload) return;

      if (payload.openFirstProperty || payload.type === 'open-first-property') {
        setMainStep(1);
        setPropSubStep(1);
      }

      if (typeof payload.address === 'string' && payload.address.trim()) {
        setAddress(payload.address.trim());
        setDirectCoords(null);
        setGeoError(null);
      }

      if (
        typeof payload.thumbnailBase64 === 'string' &&
        /^data:image\/(jpeg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(
          payload.thumbnailBase64.trim()
        )
      ) {
        const cleanDataUrl = payload.thumbnailBase64.trim();
        try {
          const compressed = await compressImage(cleanDataUrl);
          if (active) setImage(compressed);
        } catch {
          if (active) setImage(cleanDataUrl);
        }
      }
    };

    // 1. Fetch any draft already posted before the wizard mounted
    fetch(`/api/create-account/onboarding-draft${tokenQuery}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.found) {
          applyInjectedData(data);
        }
      })
      .catch(() => {});

    // 2. Subscribe to live updates in case address/photo APIs are called while Step 1 is already open
    let eventSource: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource(`/api/create-account/onboarding-stream${tokenQuery}`, {
          withCredentials: true,
        });
        eventSource.onmessage = (evt) => {
          try {
            const parsed = JSON.parse(evt.data);
            applyInjectedData(parsed);
          } catch {}
        };
      } catch {}
    }

    return () => {
      active = false;
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [onboardingHandoffToken]);

  // Load dynamic Stripe status & pricing (same endpoints as BillingScreen)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [statusRes, priceRes] = await Promise.all([
          fetch('/api/payment/status').catch(() => null),
          fetch('/api/payment/prices').catch(() => null),
        ]);
        if (!mounted) return;
        if (statusRes?.ok) {
          const data = await statusRes.json();
          setStripeConfigured(Boolean(data.stripeConfigured));
        }
        if (priceRes?.ok) {
          const data = await priceRes.json();
          if (data.monthly && data.yearly) setPlanPrices(data);
        }
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const orderedCurrencies = useMemo(() => {
    if (language === 'he') {
      const ils = BASE_CURRENCIES.find((c) => c.value === 'ILS (₪)');
      const rest = BASE_CURRENCIES.filter((c) => c.value !== 'ILS (₪)');
      return ils ? [ils, ...rest] : BASE_CURRENCIES;
    }
    return BASE_CURRENCIES;
  }, [language]);

  // Password validation (exact same 8-character rules as AuthScreen)
  const passwordEval = useMemo(() => {
    const pass = password;
    const minLength = pass.length >= 8;
    const hasLetter = /[A-Za-z]/.test(pass);
    const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=\[\]{}|\\;:'",.<>/?~`]/.test(pass);
    const hasMixedCase = /[A-Z]/.test(pass) && /[a-z]/.test(pass);

    let score = 0;
    if (pass.length > 0) {
      if (minLength) score += 1;
      if (hasLetter && hasNumberOrSymbol) score += 1;
      if (pass.length >= 10 && hasMixedCase) score += 1;
      if (pass.length >= 12 && /[0-9]/.test(pass) && /[^A-Za-z0-9]/.test(pass)) score += 1;
    }

    const level: 'none' | 'weak' | 'fair' | 'good' | 'strong' =
      pass.length === 0
        ? 'none'
        : !minLength
        ? 'weak'
        : score <= 1
        ? 'fair'
        : score === 2
        ? 'good'
        : 'strong';

    return { minLength, hasLetter, hasNumberOrSymbol, hasInput: pass.length > 0, score, level };
  }, [password]);

  const validateEmail = (val: string) =>
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
      val.trim().toLowerCase()
    );

  // Build final Property object mapped 1-to-1 with Add/Edit Property
  const buildDraftProperty = (ownerId?: string): Property => {
    const resolvedStatus: PhaseOption = phase || 'planning';
    return {
      id: propertyId,
      name: name.trim(),
      address: address.trim(),
      type: selectedType,
      status: resolvedStatus,
      image,
      currency: selectedCurrency,
      keyboxPin: '',
      planningCompleted: resolvedStatus === 'work' || resolvedStatus === 'ready',
      workCompleted: resolvedStatus === 'ready',
      floorPlan: floorPlan || null,
      files: propertyFiles,
      bills: [],
      milestones: [],
      tasks: [],
      contacts: [],
      ownerId,
      isUserCreated: true,
      isGenuine: true,
      ...(directCoords ? { coordinates: directCoords } : {}),
    } as Property;
  };

  // --- Step 1.1: Photo & Geolocation ---
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const rawUrl = reader.result as string;
        const compressed = await compressImage(rawUrl);
        setImage(compressed);
      } catch {
        setImage(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRequestCurrentLocation = () => {
    setGeoError(null);
    setIsLocating(true);
    setGeoTriggerId((prev) => prev + 1);
  };

  // --- Step 1.4: Floor plan & documents (exact logic from PropertyScreens.tsx) ---
  const handleFloorPlanFile = async (file: File) => {
    if (!file) return;
    setFloorPlanError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedExtensions = ['pdf', 'docx', 'png', 'jpg', 'jpeg'];

    if (!allowedExtensions.includes(ext)) {
      setFloorPlanError(
        `Unsupported format (.${ext || 'unknown'}). Allowed: PDF, DOCX, PNG, JPG, JPEG.`
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFloorPlanError(`File exceeds 5MB maximum (${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
      return;
    }

    setIsFloorPlanUploading(true);
    try {
      const base64DataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/analyze-floorplan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData: base64DataUrl,
          fileName: file.name,
          fileExtension: ext,
          fileSize: file.size,
        }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || !result || !result.isFloorPlan) {
        setFloorPlanError(result?.message || copy.invalidFloorPlan);
        setIsFloorPlanUploading(false);
        return;
      }

      let compressedPreviewUrl: string | undefined;
      if (['png', 'jpg', 'jpeg'].includes(ext)) {
        try {
          compressedPreviewUrl = await compressImage(base64DataUrl, 500, 500, 0.6);
        } catch {
          compressedPreviewUrl = undefined;
        }
      }

      setFloorPlan({
        id: Math.random().toString(36).substring(2, 9),
        fileName: file.name,
        fileType: ext,
        fileSize: file.size,
        previewUrl: compressedPreviewUrl,
        uploadedAt: new Date().toISOString(),
        isValid: true,
        validationExplanation:
          result.layoutType || result.detectedContent || 'Verified architectural floor plan',
        model3D: result.model3D,
      });
    } catch {
      setFloorPlanError(copy.invalidFloorPlan);
    } finally {
      setIsFloorPlanUploading(false);
    }
  };

  const handlePropertyFilesChosen = async (fileList: FileList | File[]) => {
    if (!fileList || fileList.length === 0) return;
    setPropertyFilesError(null);
    setIsPropertyFilesUploading(true);

    const allowedExtensions = ['docx', 'doc', 'pdf', 'txt', 'png', 'jpg', 'jpeg', 'csv', 'xls', 'xlsx'];
    const maxSizeBytes = 3 * 1024 * 1024;
    const newFiles: PropertyFile[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      if (!allowedExtensions.includes(ext)) {
        setPropertyFilesError(`Unsupported format: ${file.name}`);
        continue;
      }
      if (file.size > maxSizeBytes) {
        setPropertyFilesError(`${file.name} exceeds 3MB limit.`);
        continue;
      }

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        let finalDataUrl = dataUrl;
        if (file.type.startsWith('image/') || ['png', 'jpg', 'jpeg'].includes(ext)) {
          try {
            finalDataUrl = await compressImage(dataUrl);
          } catch {
            finalDataUrl = dataUrl;
          }
        }

        const fileId = `prop_file_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        await saveFileToStorage(fileId, file.name, file.type || ext, finalDataUrl, formatByteSize(file.size));

        newFiles.push({
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type || ext,
          dataUrl: finalDataUrl,
          url: finalDataUrl,
          uploadedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error('Failed reading onboarding file:', file.name, err);
      }
    }

    if (newFiles.length > 0) {
      setPropertyFiles((prev) => [...prev, ...newFiles]);
    }
    setIsPropertyFilesUploading(false);
  };

  const handleDeletePropertyFile = async (fileId: string) => {
    try {
      await deleteFileFromStorage(fileId);
    } catch {}
    setPropertyFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  // --- Step 2: Account creation & saving drafted property ---
  const finalizeAccountStep = async (
    uid: string,
    accountEmail: string,
    guest: boolean,
    authProvider: string,
    displayName?: string
  ) => {
    // Prevent old OnboardingTour from popping up after new wizard finishes
    safeLocalStorageSetItem('pg_has_previous_session', 'true');
    safeLocalStorageRemoveItem(`pg_new_user_tour_pending_${uid}`);
    safeLocalStorageRemoveItem(`pg_just_signed_up_${uid}`);
    safeLocalStorageRemoveItem('pg_guest_tour_pending');
    safeLocalStorageSetItem(`property_genius_onboarding_${uid}_completed`, 'true');
    if (accountEmail) {
      safeLocalStorageSetItem(`property_genius_onboarding_${accountEmail}_completed`, 'true');
    }
    if (guest) {
      safeLocalStorageSetItem('property_genius_onboarding_guest_completed', 'true');
    }

    // Initialize free trial start date if enabled
    if (sevenDaysTrialEnabled && !safeLocalStorageGetItem(`pg_trial_start_${uid}`)) {
      const nowIso = new Date().toISOString();
      safeLocalStorageSetItem(`pg_trial_start_${uid}`, nowIso);
      if (!guest) {
        saveUserProfile(uid, {
          name: displayName || accountEmail.split('@')[0] || 'User',
          email: accountEmail,
          trialStartDate: nowIso,
        }).catch(() => {});
      }
    }

    // Persist drafted property immediately
    const draftProp = buildDraftProperty(uid);
    if (!propertyPersisted) {
      await onSaveOnboardingProperty(draftProp, uid);
      setPropertyPersisted(true);
    }

    // Welcome email & HubSpot sync for non-guest accounts
    if (!guest && accountEmail) {
      checkAndSendNewUserWelcomeEmail(uid, accountEmail).catch(() => {});
      createHubspotCustomer({
        email: accountEmail,
        name: displayName || accountEmail.split('@')[0] || 'User',
        userId: uid,
        subscriptionTier: 'free',
        source: 'KeyCollect Sign-Up Onboarding',
        authProvider,
        language,
        createdAt: new Date().toISOString(),
      }).catch(() => {});
    }

    setCreatedAccountEmail(guest ? 'Guest Explorer' : accountEmail);
    setIsGuestAccount(guest);
    setMainStep(3);
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmedEmail = email.trim();
    if (!validateEmail(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!passwordEval.minLength) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }

    setIsAuthLoading(true);
    onBeginOnboardingAuth();
    try {
      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      const user = cred.user;
      logAnalyticsEvent('sign_up', { method: 'email', flow: 'onboarding_wizard' });
      await finalizeAccountStep(
        user.uid,
        user.email || trimmedEmail,
        false,
        'email',
        user.displayName || undefined
      );
    } catch (err: any) {
      console.error('[Onboarding] Email sign-up error:', err);
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('This email is already registered. Please log in instead.');
      } else if (code === 'auth/weak-password') {
        setAuthError('Password is too weak. Use at least 8 characters.');
      } else if (code === 'auth/invalid-email') {
        setAuthError('Invalid email address.');
      } else {
        setAuthError(err?.message || 'Could not create account. Please try again.');
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSocialSignUp = async (provider: 'google' | 'apple') => {
    setAuthError(null);
    setIsAuthLoading(true);
    onBeginOnboardingAuth();
    try {
      const result =
        provider === 'apple'
          ? await signInWithApple()
          : await signInWithPopup(auth, googleProvider);
      if (!result || !result.user) {
        return;
      }
      const user = result.user;
      logAnalyticsEvent('sign_up', { method: provider, flow: 'onboarding_wizard' });
      await finalizeAccountStep(
        user.uid,
        user.email || '',
        false,
        provider,
        user.displayName || undefined
      );
    } catch (err: any) {
      const code = err?.code || '';
      const msg = String(err?.message || '');
      const isCancelled =
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/user-cancelled' ||
        msg.toLowerCase().includes('popup-closed-by-user');
      if (isCancelled) {
        setAuthError(null);
        return;
      }
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized for Google Sign-In in Firebase Console (Authentication → Settings → Authorized domains). Add this domain or continue with Email.`
        );
      } else if (
        err?.isIframeBlocked ||
        code === 'auth/iframe-popup-blocked' ||
        code === 'auth/popup-blocked'
      ) {
        setAuthError(
          'Google Sign-In popup was blocked by your browser. Allow popups, open in a new tab, or continue with Email.'
        );
      } else {
        setAuthError(msg || 'Social sign-up failed. Please try email sign-up.');
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGuestSignUp = async () => {
    setAuthError(null);
    setIsAuthLoading(true);
    onBeginOnboardingAuth();
    try {
      const result = await signInAsGuest();
      const uid = result?.user?.uid || 'guest-demo-user-123';
      logAnalyticsEvent('login', { method: 'guest', flow: 'onboarding_wizard' });
      await finalizeAccountStep(uid, '', true, 'guest', 'Guest Explorer');
    } catch (err: any) {
      setAuthError(err?.message || 'Could not start guest session.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  // --- Step 3: Integrations (Airbnb / Booking.com / Agoda) ---
  const connectedPlatformsList = useMemo(() => {
    const list: ('airbnb' | 'booking' | 'agoda')[] = [];
    (['airbnb', 'booking', 'agoda'] as const).forEach((p) => {
      if (integrations[p]?.properties?.[propertyId]?.connected) {
        list.push(p);
      }
    });
    return list;
  }, [integrations, propertyId]);

  const openPlatformConfig = (platform: 'airbnb' | 'booking' | 'agoda') => {
    const existing = integrations[platform]?.properties?.[propertyId];
    setOtherCalendarUrl(existing?.otherCalendarUrl || '');
    setCalendarName(
      existing?.calendarName ||
        (platform === 'airbnb'
          ? 'Airbnb Calendar'
          : platform === 'booking'
          ? 'Booking.com Calendar'
          : 'Agoda Calendar')
    );
    setSyncResult(existing?.connected ? 'success' : null);
    setSyncMessage('');
    setCopiedUrl(false);
    setActivePlatform(platform);
  };

  const generatedIcalUrl = activePlatform
    ? `${typeof window !== 'undefined' ? window.location.origin : 'https://keycollect.app'}/calendar/ical/${propertyId}_${activePlatform}.ics?t=kc_cal_${propertyId.slice(0, 6)}`
    : '';

  const persistIntegrations = (next: any) => {
    setIntegrations(next);
    safeLocalStorageSetItem('property_genius_integrations', JSON.stringify(next));
    window.dispatchEvent(new Event('storage'));
    setIntegrationsTrigger?.((prev) => prev + 1);
  };

  const handleConnectPlatformCalendar = async () => {
    if (!activePlatform) return;
    const trimmedUrl = otherCalendarUrl.trim();
    const isUrlValid = trimmedUrl.toLowerCase().includes('.ics');
    if (!isUrlValid) {
      setSyncResult('failure');
      setSyncMessage(copy.invalidIcsError);
      return;
    }

    setIsSyncingCal(true);
    setSyncResult(null);
    setSyncMessage('');

    let syncedBookings = null;
    try {
      const res = await fetch('/api/calendar/parse-ical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmedUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) syncedBookings = data.bookings;
    } catch {}

    const platformData = integrations[activePlatform] || { enabled: false, properties: {} };
    const updatedProps = {
      ...(platformData.properties || {}),
      [propertyId]: {
        otherCalendarUrl: trimmedUrl,
        calendarName: calendarName.trim() || `${activePlatform} Calendar`,
        connected: true,
        syncedBookings,
        generatedUrl: generatedIcalUrl,
      },
    };

    const next = {
      ...integrations,
      [activePlatform]: {
        ...platformData,
        enabled: true,
        properties: updatedProps,
      },
    };
    persistIntegrations(next);
    setIsSyncingCal(false);
    setSyncResult('success');
    setSyncMessage(copy.syncSuccessMsg);
  };

  const handleDisconnectPlatformCalendar = () => {
    if (!activePlatform) return;
    const platformData = integrations[activePlatform] || { enabled: false, properties: {} };
    const updatedProps = { ...(platformData.properties || {}) };
    if (updatedProps[propertyId]) {
      updatedProps[propertyId] = { ...updatedProps[propertyId], connected: false };
    }
    const hasConnected = Object.values(updatedProps).some((p: any) => p.connected);
    const next = {
      ...integrations,
      [activePlatform]: {
        ...platformData,
        enabled: hasConnected,
        properties: updatedProps,
      },
    };
    persistIntegrations(next);
    setOtherCalendarUrl('');
    setSyncResult(null);
    setSyncMessage('');
  };

  // --- Step 4: Free Trial & PRO Checkout ---
  const handleStartFreeTrial = () => {
    setSelectedPlanChoice('trial');
    const uid = auth?.currentUser?.uid;
    if (uid && freeTrialDays > 0) {
      const nowIso = safeLocalStorageGetItem(`pg_trial_start_${uid}`) || new Date().toISOString();
      safeLocalStorageSetItem(`pg_trial_start_${uid}`, nowIso);
      if (setUserProfile) {
        setUserProfile((prev) => ({ ...prev, trialStartDate: nowIso }));
      }
      if (!isGuestAccount) {
        saveUserProfile(uid, {
          name: userProfile?.name || createdAccountEmail?.split('@')[0] || 'User',
          email: createdAccountEmail || auth.currentUser?.email || '',
          trialStartDate: nowIso,
        }).catch(() => {});
      }
    }
    logAnalyticsEvent('onboarding_free_trial_started', { trial_days: freeTrialDays });
    setMainStep(5);
  };

  const handleSubscribePro = async () => {
    setBillingError(null);
    if (isGuestAccount || auth?.currentUser?.isAnonymous) {
      setBillingError(copy.guestUpgradeNotice);
      return;
    }

    setIsSubscribing(true);
    try {
      if (!stripeConfigured) {
        // Fallback: activate PRO sandbox state cleanly if Stripe is not configured in env
        const duration = billingCycle === 'yearly' ? 365 : 30;
        const renewalDate = new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toLocaleDateString();
        const uid = auth?.currentUser?.uid;
        if (setUserProfile) {
          setUserProfile((prev) => ({
            ...prev,
            subscriptionTier: 'premium',
            subscriptionStartDate: new Date().toLocaleDateString(),
            subscriptionRenewalDate: renewalDate,
            subscriptionCancelled: false,
            hasEverBeenPro: true,
          }));
        }
        if (uid) {
          safeLocalStorageSetItem(`pg_had_pro_${uid}`, 'true');
          await saveUserProfile(uid, {
            name: userProfile?.name || createdAccountEmail?.split('@')[0] || 'User',
            email: createdAccountEmail || auth.currentUser?.email || '',
            subscriptionTier: 'premium',
            subscriptionStartDate: new Date().toLocaleDateString(),
            subscriptionRenewalDate: renewalDate,
            subscriptionCancelled: false,
            hasEverBeenPro: true,
          });
        }
        setSelectedPlanChoice('pro');
        setMainStep(5);
        return;
      }

      const response = await fetch('/api/payment/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          billingCycle,
          email: createdAccountEmail || auth?.currentUser?.email || '',
        }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Could not initialize Stripe checkout.');
      }
      const data = await response.json();
      if (data.url && !data.isSandboxFallback) {
        setCheckoutUrl(data.url);
        setSelectedPlanChoice('pro');
      } else {
        setSelectedPlanChoice('pro');
        setMainStep(5);
      }
    } catch (err: any) {
      setBillingError(err?.message || 'Unable to start PRO checkout.');
    } finally {
      setIsSubscribing(false);
    }
  };

  // --- Step 5: Referral Source & Finish ---
  const handleFinishReferral = async (skipped = false) => {
    setIsSavingReferral(true);
    const chosenSource = skipped ? 'skipped' : referralSource || 'skipped';
    const uid = auth?.currentUser?.uid;
    const userEmail = createdAccountEmail || auth?.currentUser?.email || '';

    try {
      if (uid) {
        await saveReferralSource(uid, {
          userEmail: isGuestAccount ? '' : userEmail,
          source: chosenSource,
          otherDetails: chosenSource === 'other' ? referralOther : '',
          language,
        });
      }
      if (setUserProfile) {
        setUserProfile((prev) => ({
          ...prev,
          referralSource: chosenSource,
          referralSourceOther: chosenSource === 'other' ? referralOther : '',
          onboardingCompleted: true,
        }));
      }
      logAnalyticsEvent('onboarding_completed', {
        referral_source: chosenSource,
        integrations_count: connectedPlatformsList.length,
        plan_choice: selectedPlanChoice || 'trial',
      });
    } catch (err) {
      console.warn('[Onboarding] Referral save notice:', err);
    } finally {
      setIsSavingReferral(false);
      setIsCompletedView(true);
    }
  };

  // Top-level step definitions
  const mainSteps: { id: MainStep; label: string }[] = [
    { id: 1, label: copy.stepProperty },
    { id: 2, label: copy.stepAccount },
    { id: 3, label: copy.stepIntegrations },
    { id: 4, label: copy.stepFreeTrial },
    { id: 5, label: copy.stepLastQuestion },
  ];

  // Inner property substeps
  const propSubSteps: { id: PropertySubStep; label: string }[] = [
    { id: 1, label: copy.subStepAddress },
    { id: 2, label: copy.subStepTypeCurrency },
    { id: 3, label: copy.subStepPhase },
    { id: 4, label: copy.subStepDocuments },
    { id: 5, label: copy.subStepSave },
  ];

  const canContinueAddress = name.trim().length > 0 && address.trim().length > 0;
  const canContinueTypeCurrency = Boolean(selectedType) && Boolean(selectedCurrency);
  const canContinuePhase = phase !== null;

  const monthlyEquivalentYearly = useMemo(() => {
    const sym = planPrices.yearly.replace(/[0-9.,]/g, '').trim() || '$';
    const num = parseFloat(planPrices.yearly.replace(/[^0-9.]/g, '')) || 95.88;
    return `${sym}${(num / 12).toFixed(2)}`;
  }, [planPrices.yearly]);

  const currentLangMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  const referralLabelDisplay = useMemo(() => {
    if (!referralSource) return '';
    const match = copy.referralOptions.find((o) => o.id === referralSource);
    if (referralSource === 'other' && referralOther.trim()) {
      return `${match?.label || 'Other'}: ${referralOther.trim()}`;
    }
    return match?.label || referralSource;
  }, [referralSource, referralOther, copy.referralOptions]);

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight;

  // Step heading & subheading mirrored invisibly on desktop right panel so the map card aligns with the left wizard card
  const activeStepHeading =
    mainStep === 1
      ? copy.propHeading
      : mainStep === 2
      ? copy.accountHeading
      : mainStep === 3
      ? copy.integrationsHeading
      : mainStep === 4
      ? copy.trialHeading
      : copy.lastQHeading;

  const activeStepSubheading =
    mainStep === 1
      ? copy.propSubheading
      : mainStep === 2
      ? copy.accountSubheading
      : mainStep === 3
      ? copy.integrationsSubheading
      : mainStep === 4
      ? copy.trialSubheading(freeTrialDays)
      : copy.lastQSubheading;

  // Right panel visibility & progressive activation flags
  const showSetupSummary = mainStep > 1 || (mainStep === 1 && propSubStep >= 4) || isCompletedView;
  const hasPropertyName = name.trim().length > 0;
  const hasPropertyAddress = address.trim().length > 0;
  const hasTypeAndCurrencyStep = mainStep > 1 || propSubStep >= 2;
  const hasPhaseSelected = phase !== null;

  // Color tokens aligned with KeyCollect light/dark design system (matching AuthScreen split palette)
  const pageBg = isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#eef3ee]';
  const cardBg = isLight
    ? 'bg-white border-[#d6e2d8] shadow-[0_12px_32px_-12px_rgba(15,32,20,0.08)]'
    : 'bg-[#131b14] border-[#253328] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)]';
  const subtleBg = isLight ? 'bg-[#eef4ef] border-[#d6e2d8]' : 'bg-[#0e150f] border-[#253328]';
  const inputBg = isLight
    ? 'bg-white border-[#c8d8cb] text-[#0f1811] placeholder:text-[#6c7d6e] focus:border-[#129c47]'
    : 'bg-[#0d140e] border-[#29382c] text-white placeholder:text-[#667869] focus:border-[#2ecc71]';
  const mutedText = isLight ? 'text-[#526555]' : 'text-[#8ea091]';
  const primaryBtn = isLight
    ? 'bg-[#129c47] hover:bg-[#0e843c] text-white shadow-md shadow-[#129c47]/20'
    : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#08120a] shadow-md shadow-[#2ecc71]/20';
  const secondaryBtn = isLight
    ? 'bg-white hover:bg-[#eef4ef] text-[#1c2b1e] border border-[#cad8cd]'
    : 'bg-[#172219] hover:bg-[#1e2d21] text-[#dce6dd] border border-[#2a3b2d]';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`h-full min-h-screen w-full overflow-y-auto overflow-x-hidden flex flex-col font-sans transition-colors ${pageBg}`}
    >
      {/* Hidden Geolocation controller (always active even if Maps JS library is unavailable) */}
      {hasValidMapsKey ? (
        <MapsGeolocationController
          triggerId={geoTriggerId}
          copy={copy}
          onResult={(resolvedAddr, coords) => {
            setAddress(resolvedAddr);
            setDirectCoords(coords);
            setIsLocating(false);
          }}
          onError={(errMsg) => {
            setGeoError(errMsg);
            setIsLocating(false);
          }}
        />
      ) : (
        <FallbackGeolocationController
          triggerId={geoTriggerId}
          copy={copy}
          onResult={(resolvedAddr, coords) => {
            setAddress(resolvedAddr);
            setDirectCoords(coords);
            setIsLocating(false);
          }}
          onError={(errMsg) => {
            setGeoError(errMsg);
            setIsLocating(false);
          }}
        />
      )}

      {/* TOP PERSISTENT HEADER WITH 5-STEP PROGRESS BAR + LANGUAGE + THEME + LOGIN */}
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors ${
          isLight
            ? 'bg-white/95 border-[#d9e4db]'
            : 'bg-[#0e150f]/95 border-[#202d22]'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center shrink-0">
            <AppWordmark height={28} />
          </div>

          {/* Desktop 5-Step Segmented Horizontal Progress Bar (Reference Style) */}
          <nav
            aria-label="Onboarding progress"
            className="hidden lg:grid grid-cols-5 gap-3 flex-1 max-w-2xl mx-4"
          >
            {mainSteps.map((step) => {
              const isCompleted = isCompletedView || mainStep > step.id;
              const isActive = !isCompletedView && mainStep === step.id;
              return (
                <div key={step.id} className="flex flex-col gap-1.5">
                  <div
                    className={`h-1.5 w-full rounded-full transition-colors duration-300 ${
                      isCompleted
                        ? isLight
                          ? 'bg-[#129c47]'
                          : 'bg-[#2ecc71]'
                        : isActive
                        ? 'bg-[#e5a014]'
                        : isLight
                        ? 'bg-[#d4e1d7]'
                        : 'bg-[#233226]'
                    }`}
                  />
                  <span
                    className={`text-xs truncate transition-colors ${
                      isActive
                        ? isLight
                          ? 'font-extrabold text-[#0f1811]'
                          : 'font-extrabold text-white'
                        : isCompleted
                        ? isLight
                          ? 'font-bold text-[#129c47]'
                          : 'font-bold text-[#2ecc71]'
                        : mutedText + ' font-medium'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </nav>

          {/* Right/End Controls: Language Switcher + Light/Dark Toggle + Log In */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setIsLangMenuOpen((v) => !v)}
                aria-label={copy.languageLabel}
                className={`min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white border-[#d1ddd3] text-[#1c2b1e] hover:bg-[#eef4ef]'
                    : 'bg-[#151e16] border-[#28382b] text-[#dce6dd] hover:bg-[#1c291e]'
                }`}
              >
                <Globe size={15} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                <span>{currentLangMeta.short}</span>
                <ChevronDown size={13} className="opacity-70" />
              </button>

              {isLangMenuOpen && (
                <div
                  className={`absolute ${
                    isRTL ? 'left-0' : 'right-0'
                  } mt-2 w-40 rounded-xl border shadow-xl z-50 overflow-hidden py-1 ${
                    isLight
                      ? 'bg-white border-[#d1ddd3]'
                      : 'bg-[#151e16] border-[#2a3b2d]'
                  }`}
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setLanguage(opt.code);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? isLight
                              ? 'bg-[#eaf5ec] text-[#129c47]'
                              : 'bg-[#2ecc71]/15 text-[#2ecc71]'
                            : isLight
                            ? 'text-[#1c2b1e] hover:bg-[#f4f7f5]'
                            : 'text-[#dce6dd] hover:bg-[#1c291e]'
                        }`}
                      >
                        <span>{opt.native}</span>
                        {active && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={() => setTheme(isLight ? 'dark' : 'light')}
              title={isLight ? copy.darkMode : copy.lightMode}
              aria-label={isLight ? copy.darkMode : copy.lightMode}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white border-[#d1ddd3] text-[#1c2b1e] hover:bg-[#eef4ef]'
                  : 'bg-[#151e16] border-[#28382b] text-[#f5c451] hover:bg-[#1c291e]'
              }`}
            >
              {isLight ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Persistent Log In Button */}
            <button
              type="button"
              onClick={onBackToLogin}
              className={`min-h-[40px] px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                isLight
                  ? 'text-[#129c47] hover:bg-[#eaf5ec]'
                  : 'text-[#2ecc71] hover:bg-[#2ecc71]/10'
              }`}
            >
              {copy.loginBtn}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet 5-Step Progress Bar */}
        <div className="lg:hidden px-4 pb-3 max-w-2xl mx-auto">
          <div className="grid grid-cols-5 gap-1.5">
            {mainSteps.map((step) => {
              const isCompleted = isCompletedView || mainStep > step.id;
              const isActive = !isCompletedView && mainStep === step.id;
              return (
                <div
                  key={step.id}
                  className={`h-1.5 rounded-full transition-colors ${
                    isCompleted
                      ? isLight
                        ? 'bg-[#129c47]'
                        : 'bg-[#2ecc71]'
                      : isActive
                      ? 'bg-[#e5a014]'
                      : isLight
                      ? 'bg-[#d4e1d7]'
                      : 'bg-[#233226]'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-xs font-extrabold">
              {isCompletedView
                ? copy.allSetTitle
                : `${mainStep}/5 · ${mainSteps[mainStep - 1]?.label}`}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN FULL-BLEED 2-SECTION SPLIT-SCREEN BODY (Matching Sign-In Split Architecture) */}
      <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* LEFT HALF (Form / Wizard Section) */}
        <section
          className={`w-full px-5 sm:px-8 lg:px-10 xl:px-14 py-6 lg:py-10 ${
            isLight ? 'bg-[#f6f8f5]' : 'bg-[#0e150f]'
          }`}
        >
          <div className="w-full max-w-[620px] mx-auto">
            <AnimatePresence mode="wait">
              {/* ==================== STEP 1: PROPERTY WIZARD ==================== */}
              {mainStep === 1 && !isCompletedView && (
                <motion.div
                  key={`step1-${propSubStep}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {copy.propHeading}
                    </h1>
                    <p className={`text-sm mt-1.5 ${mutedText}`}>{copy.propSubheading}</p>
                  </div>

                  {/* Card with inner 5-substep stepper */}
                  <div className={`rounded-3xl border p-5 sm:p-7 space-y-6 ${cardBg}`}>
                    {/* Inner Property Wizard Stepper */}
                    <div className="flex items-center justify-between gap-0.5 sm:gap-1 overflow-x-auto pb-2 no-scrollbar border-b border-current/10">
                      {propSubSteps.map((sub, idx) => {
                        const isDone = propSubStep > sub.id;
                        const isCurr = propSubStep === sub.id;
                        const canJump = sub.id < propSubStep;
                        return (
                          <React.Fragment key={sub.id}>
                            <button
                              type="button"
                              disabled={!canJump}
                              onClick={() => canJump && setPropSubStep(sub.id)}
                              className={`flex items-center gap-1.5 shrink-0 py-1 px-1 rounded-lg transition-colors ${
                                canJump ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center border transition-colors ${
                                  isDone
                                    ? isLight
                                      ? 'bg-[#129c47] border-[#129c47] text-white'
                                      : 'bg-[#2ecc71] border-[#2ecc71] text-[#08120a]'
                                    : isCurr
                                    ? isLight
                                      ? 'bg-[#0f1811] border-[#0f1811] text-white'
                                      : 'bg-white border-white text-[#0f1811]'
                                    : isLight
                                    ? 'bg-transparent border-[#c8d6cb] text-[#6d7f70]'
                                    : 'bg-transparent border-[#2f4133] text-[#7a8f7e]'
                                }`}
                              >
                                {isDone ? <Check size={13} strokeWidth={3} /> : sub.id}
                              </span>
                              <span
                                className={`text-xs whitespace-nowrap ${
                                  isCurr
                                    ? 'font-extrabold'
                                    : isDone
                                    ? isLight
                                      ? 'font-bold text-[#129c47]'
                                      : 'font-bold text-[#2ecc71]'
                                    : mutedText + ' font-medium hidden sm:inline'
                                }`}
                              >
                                {sub.label}
                              </span>
                            </button>
                            {idx < propSubSteps.length - 1 && (
                              <div
                                className={`h-px flex-1 min-w-[12px] ${
                                  isDone
                                    ? isLight
                                      ? 'bg-[#129c47]/50'
                                      : 'bg-[#2ecc71]/50'
                                    : isLight
                                    ? 'bg-[#dce6de]'
                                    : 'bg-[#253528]'
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* --- 1.1 ADDRESS --- */}
                    {propSubStep === 1 && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-lg font-extrabold">{copy.addressCardTitle}</h2>
                          <p className={`text-xs sm:text-sm mt-0.5 ${mutedText}`}>
                            {copy.addressCardSubtitle}
                          </p>
                        </div>

                        {/* Property Name (required) */}
                        <div className="space-y-2">
                          <label className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1">
                            <span>{copy.propertyNameLabel}</span>
                            <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder={copy.propertyNamePlaceholder}
                              className={`w-full min-h-[48px] rounded-xl border px-4 py-3 text-sm font-semibold focus:outline-none transition-colors ${inputBg}`}
                            />
                            {name && (
                              <button
                                type="button"
                                onClick={() => setName('')}
                                className={`absolute top-1/2 -translate-y-1/2 ${
                                  isRTL ? 'left-3' : 'right-3'
                                } p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer`}
                              >
                                <X size={16} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Property Address + Current Location Button (required) */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1">
                              <span>{copy.locationLabel}</span>
                              <span className="text-rose-500">*</span>
                            </label>
                            <button
                              type="button"
                              onClick={handleRequestCurrentLocation}
                              disabled={isLocating}
                              className={`inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer transition-opacity hover:opacity-80 ${
                                isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                              } ${isLocating ? 'opacity-60 animate-pulse' : ''}`}
                            >
                              <Navigation2 size={13} fill="currentColor" />
                              <span>
                                {isLocating ? copy.locatingText : copy.currentLocationBtn}
                              </span>
                            </button>
                          </div>

                          <div className="relative">
                            <Search
                              size={17}
                              className={`absolute top-1/2 -translate-y-1/2 ${
                                isRTL ? 'right-3.5' : 'left-3.5'
                              } opacity-50 pointer-events-none`}
                            />
                            <input
                              type="text"
                              value={address}
                              onChange={(e) => {
                                setAddress(e.target.value);
                                setDirectCoords(null);
                                setGeoError(null);
                              }}
                              placeholder={copy.addressPlaceholder}
                              className={`w-full min-h-[48px] rounded-xl border py-3 ${
                                isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'
                              } text-sm font-semibold focus:outline-none transition-colors ${inputBg}`}
                            />
                            {address && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAddress('');
                                  setDirectCoords(null);
                                }}
                                className={`absolute top-1/2 -translate-y-1/2 ${
                                  isRTL ? 'left-3' : 'right-3'
                                } p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer`}
                              >
                                <X size={16} />
                              </button>
                            )}
                          </div>
                          {geoError && (
                            <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                              <AlertCircle size={14} />
                              <span>{geoError}</span>
                            </p>
                          )}
                        </div>

                        {/* Property Profile Photo (optional) */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-extrabold uppercase tracking-wider">
                              {copy.propertyImageLabel}
                            </label>
                            <span className={`text-[11px] font-semibold ${mutedText}`}>
                              {copy.optionalTag}
                            </span>
                          </div>
                          <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handlePhotoUpload}
                          />
                          {image ? (
                            <div
                              className={`relative rounded-2xl overflow-hidden border p-2.5 flex items-center gap-3.5 ${subtleBg}`}
                            >
                              <img
                                src={image}
                                alt={name || 'Property'}
                                className="w-20 h-16 rounded-xl object-cover shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate">
                                  {name || copy.propertyImageLabel}
                                </p>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <button
                                    type="button"
                                    onClick={() => photoInputRef.current?.click()}
                                    className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer ${secondaryBtn}`}
                                  >
                                    {copy.changePhoto}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setImage(null)}
                                    className="text-xs font-bold px-2.5 py-1 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                  >
                                    {copy.removePhoto}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => photoInputRef.current?.click()}
                              className={`w-full rounded-2xl border-2 border-dashed p-5 flex items-center gap-4 text-start transition-colors cursor-pointer ${
                                isLight
                                  ? 'border-[#cad9cd] bg-[#f8fbf8] hover:border-[#129c47]'
                                  : 'border-[#2a3b2e] bg-[#0e150f] hover:border-[#2ecc71]'
                              }`}
                            >
                              <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                                  isLight
                                    ? 'bg-[#e6f4ea] text-[#129c47]'
                                    : 'bg-[#2ecc71]/15 text-[#2ecc71]'
                                }`}
                              >
                                <Camera size={22} />
                              </div>
                              <div>
                                <p className="text-sm font-bold">{copy.uploadPhotoPrompt}</p>
                                <p className={`text-xs mt-0.5 ${mutedText}`}>
                                  {copy.uploadPhotoSub}
                                </p>
                              </div>
                            </button>
                          )}
                        </div>

                        {/* Bottom Action */}
                        <div className="pt-2 flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={!canContinueAddress}
                            onClick={() => setPropSubStep(2)}
                            className={`w-full min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                          >
                            <span>{copy.continueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                          {!canContinueAddress && (
                            <p className={`text-center text-xs font-medium ${mutedText}`}>
                              {copy.requiredHint}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* --- 1.2 TYPE & CURRENCY --- */}
                    {propSubStep === 2 && (
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-lg font-extrabold">{copy.typeCurrencyTitle}</h2>
                          <p className={`text-xs sm:text-sm mt-0.5 ${mutedText}`}>
                            {copy.typeCurrencySubtitle}
                          </p>
                        </div>

                        {/* Property Type Grid */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-extrabold uppercase tracking-wider">
                            {copy.propertyTypeLabel}
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {PROPERTY_TYPES.map((typeItem) => {
                              const Icon = typeItem.icon;
                              const active = selectedType === typeItem.id;
                              return (
                                <button
                                  key={typeItem.id}
                                  type="button"
                                  onClick={() => setSelectedType(typeItem.id)}
                                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 text-start transition-all cursor-pointer ${
                                    active
                                      ? isLight
                                        ? 'border-[#129c47] bg-[#eaf5ec] text-[#0f1811]'
                                        : 'border-[#2ecc71] bg-[#2ecc71]/12 text-white'
                                      : isLight
                                      ? 'border-[#dce6de] bg-white hover:border-[#b7ccb9]'
                                      : 'border-[#243327] bg-[#0e150f] hover:border-[#364d3b]'
                                  }`}
                                >
                                  <div
                                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                      active
                                        ? isLight
                                          ? 'bg-[#129c47] text-white'
                                          : 'bg-[#2ecc71] text-[#08120a]'
                                        : isLight
                                        ? 'bg-[#edf3ee] text-[#4b5e4e]'
                                        : 'bg-[#19251b] text-[#8ea091]'
                                    }`}
                                  >
                                    <Icon size={18} />
                                  </div>
                                  <span className="text-xs font-extrabold uppercase tracking-wide truncate">
                                    {copy.types[typeItem.id] || typeItem.id}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Property Currency Dropdown */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-extrabold uppercase tracking-wider">
                            {copy.propertyCurrencyLabel}
                          </label>
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setIsCurrencyDropdownOpen((v) => !v)}
                              className={`w-full min-h-[52px] rounded-xl border px-4 py-3 text-sm font-bold flex items-center justify-between cursor-pointer transition-colors ${inputBg}`}
                            >
                              <div className="flex items-center gap-3">
                                <CurrencyFlag code={selectedCurrency} className="w-5 h-3.5 rounded-xs shrink-0" />
                                <span>{selectedCurrency}</span>
                              </div>
                              <ChevronDown
                                size={18}
                                className={`opacity-70 transition-transform ${
                                  isCurrencyDropdownOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {isCurrencyDropdownOpen && (
                              <div
                                className={`absolute left-0 right-0 mt-2 rounded-2xl border shadow-2xl z-30 max-h-60 overflow-y-auto divide-y ${
                                  isLight
                                    ? 'bg-white border-[#d1ddd3] divide-[#edf2ee]'
                                    : 'bg-[#141e16] border-[#2b3e2f] divide-[#1f2e22]'
                                }`}
                              >
                                {orderedCurrencies.map((curr) => {
                                  const isSelected = selectedCurrency === curr.value;
                                  return (
                                    <button
                                      key={curr.value}
                                      type="button"
                                      onClick={() => {
                                        setSelectedCurrency(curr.value);
                                        setIsCurrencyDropdownOpen(false);
                                      }}
                                      className={`w-full px-4 py-3 flex items-center justify-between text-start text-sm cursor-pointer transition-colors ${
                                        isSelected
                                          ? isLight
                                            ? 'bg-[#eaf5ec] text-[#129c47] font-extrabold'
                                            : 'bg-[#2ecc71]/15 text-[#2ecc71] font-extrabold'
                                          : isLight
                                          ? 'hover:bg-[#f4f7f5]'
                                          : 'hover:bg-[#1a281d]'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <CurrencyFlag code={curr.value} />
                                        <div>
                                          <div className="font-bold">{curr.label}</div>
                                          <div className={`text-xs ${mutedText}`}>
                                            {curr.description}
                                          </div>
                                        </div>
                                      </div>
                                      {isSelected && <Check size={16} />}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPropSubStep(1)}
                            className={`min-h-[50px] px-5 rounded-2xl font-bold text-sm flex items-center gap-2 cursor-pointer ${secondaryBtn}`}
                          >
                            <BackArrow size={16} />
                            <span>{copy.backBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={!canContinueTypeCurrency}
                            onClick={() => setPropSubStep(3)}
                            className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 ${primaryBtn}`}
                          >
                            <span>{copy.continueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* --- 1.3 CURRENT PHASE --- */}
                    {propSubStep === 3 && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-lg font-extrabold">{copy.phaseTitle}</h2>
                          <p className={`text-xs sm:text-sm mt-0.5 ${mutedText}`}>
                            {copy.phaseSubtitle}
                          </p>
                        </div>

                        <div className="space-y-3">
                          {(
                            [
                              {
                                id: 'planning' as PhaseOption,
                                label: copy.phasePlanLabel,
                                tag: copy.phasePlanTag,
                                desc: copy.phasePlanDesc,
                                icon: ClipboardList,
                                color: '#d25d6d',
                              },
                              {
                                id: 'work' as PhaseOption,
                                label: copy.phaseWorkLabel,
                                tag: copy.phaseWorkTag,
                                desc: copy.phaseWorkDesc,
                                icon: Hammer,
                                color: '#f59e0b',
                              },
                              {
                                id: 'ready' as PhaseOption,
                                label: copy.phaseReadyLabel,
                                tag: copy.phaseReadyTag,
                                desc: copy.phaseReadyDesc,
                                icon: KeyRound,
                                color: '#2ecc71',
                              },
                            ] as const
                          ).map((item) => {
                            const Icon = item.icon;
                            const active = phase === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setPhase(item.id)}
                                className={`w-full p-4 rounded-2xl border-2 flex items-start gap-4 text-start transition-all cursor-pointer ${
                                  active
                                    ? isLight
                                      ? 'bg-[#f4fbf6] shadow-sm'
                                      : 'bg-[#19281c]'
                                    : isLight
                                    ? 'border-[#dce6de] bg-white hover:border-[#b7ccb9]'
                                    : 'border-[#243327] bg-[#0e150f] hover:border-[#364d3b]'
                                }`}
                                style={active ? { borderColor: item.color } : undefined}
                              >
                                <div
                                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                                  style={{ backgroundColor: item.color }}
                                >
                                  <Icon size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-sm font-black tracking-wide">
                                        {item.label}
                                      </span>
                                      <span className={`text-xs font-semibold ${mutedText}`}>
                                        · {item.tag}
                                      </span>
                                    </div>
                                    <div
                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        active
                                          ? 'border-transparent text-white'
                                          : isLight
                                          ? 'border-[#c8d6cb]'
                                          : 'border-[#334838]'
                                      }`}
                                      style={active ? { backgroundColor: item.color } : undefined}
                                    >
                                      {active && <Check size={12} strokeWidth={3} />}
                                    </div>
                                  </div>
                                  <p className={`text-xs leading-relaxed mt-1 ${mutedText}`}>
                                    {item.desc}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPropSubStep(2)}
                            className={`min-h-[50px] px-5 rounded-2xl font-bold text-sm flex items-center gap-2 cursor-pointer ${secondaryBtn}`}
                          >
                            <BackArrow size={16} />
                            <span>{copy.backBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={!canContinuePhase}
                            onClick={() => setPropSubStep(4)}
                            className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                          >
                            <span>{copy.continueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* --- 1.4 UPLOAD DOCUMENTS (OPTIONAL) --- */}
                    {propSubStep === 4 && (
                      <div className="space-y-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="text-lg font-extrabold">{copy.docsTitle}</h2>
                            <p className={`text-xs sm:text-sm mt-0.5 ${mutedText}`}>
                              {copy.docsSubtitle}
                            </p>
                          </div>
                          <span className={`text-xs font-bold shrink-0 ${mutedText}`}>
                            {copy.optionalTag}
                          </span>
                        </div>

                        {/* 2D Floor Plan Upload (same as Add/Edit Property) */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                              <Box size={14} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                              <span>{copy.floorPlanLabel}</span>
                            </label>
                            {floorPlan && (
                              <span className="text-xs font-bold text-[#129c47] flex items-center gap-1">
                                <CheckCircle2 size={13} />
                                {copy.aiVerified}
                              </span>
                            )}
                          </div>

                          <input
                            ref={floorPlanInputRef}
                            type="file"
                            accept=".pdf,.docx,.png,.jpg,.jpeg"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFloorPlanFile(f);
                              e.target.value = '';
                            }}
                          />

                          {!floorPlan && !isFloorPlanUploading && (
                            <div
                              onClick={() => floorPlanInputRef.current?.click()}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                const f = e.dataTransfer.files?.[0];
                                if (f) handleFloorPlanFile(f);
                              }}
                              className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                                floorPlanError
                                  ? 'border-rose-500/60 bg-rose-500/5'
                                  : isLight
                                  ? 'border-[#cad9cd] bg-[#f8fbf8] hover:border-[#129c47]'
                                  : 'border-[#2a3b2e] bg-[#0e150f] hover:border-[#2ecc71]'
                              }`}
                            >
                              <UploadCloud
                                size={26}
                                className={`mx-auto mb-2 ${
                                  isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                                }`}
                              />
                              <p className="text-sm font-bold">{copy.uploadFloorPlanTitle}</p>
                              <p className={`text-xs mt-1 ${mutedText}`}>
                                {copy.uploadFloorPlanSub}
                              </p>
                            </div>
                          )}

                          {isFloorPlanUploading && (
                            <div className={`rounded-2xl border p-5 text-center space-y-2 ${subtleBg}`}>
                              <div className="w-8 h-8 mx-auto rounded-full border-3 border-[#2ecc71]/25 border-t-[#2ecc71] animate-spin" />
                              <p className="text-sm font-bold">{copy.analyzingFloorPlan}</p>
                              <p className={`text-xs ${mutedText}`}>{copy.analyzingFloorPlanSub}</p>
                            </div>
                          )}

                          {floorPlanError && (
                            <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-500 text-xs font-semibold flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2">
                                <AlertCircle size={15} />
                                {floorPlanError}
                              </span>
                              <button
                                type="button"
                                onClick={() => setFloorPlanError(null)}
                                className="p-1 cursor-pointer"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}

                          {floorPlan && !isFloorPlanUploading && (
                            <div className="space-y-3">
                              <div
                                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${subtleBg}`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-10 h-10 rounded-xl bg-[#2ecc71]/15 text-[#2ecc71] flex items-center justify-center font-black text-xs uppercase shrink-0">
                                    {floorPlan.fileType}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold truncate">
                                      {floorPlan.fileName}
                                    </p>
                                    <p className={`text-xs ${mutedText}`}>
                                      {(floorPlan.fileSize / 1024).toFixed(0)} KB ·{' '}
                                      {floorPlan.validationExplanation}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => floorPlanInputRef.current?.click()}
                                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${secondaryBtn}`}
                                  >
                                    {copy.replaceBtn}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setFloorPlan(null)}
                                    className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                              {floorPlan.model3D && (
                                <FloorPlan3DViewer
                                  modelData={floorPlan.model3D}
                                  isLight={isLight}
                                  language={language}
                                />
                              )}
                            </div>
                          )}
                        </div>

                        {/* General Documents Upload (same as Add/Edit Property) */}
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                              <Paperclip size={14} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                              <span>{copy.uploadDocsLabel}</span>
                            </label>
                            {propertyFiles.length > 0 && (
                              <span className={`text-xs font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                                {copy.docsCount(propertyFiles.length)}
                              </span>
                            )}
                          </div>

                          <input
                            ref={propertyFileInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.csv,.xls,.xlsx"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files) handlePropertyFilesChosen(e.target.files);
                              e.target.value = '';
                            }}
                          />

                          <div
                            onClick={() => propertyFileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (e.dataTransfer.files) handlePropertyFilesChosen(e.dataTransfer.files);
                            }}
                            className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                              isLight
                                ? 'border-[#cad9cd] bg-[#f8fbf8] hover:border-[#129c47]'
                                : 'border-[#2a3b2e] bg-[#0e150f] hover:border-[#2ecc71]'
                            }`}
                          >
                            <FileText
                              size={24}
                              className={`mx-auto mb-2 ${
                                isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                              }`}
                            />
                            <p className="text-sm font-bold">
                              {isPropertyFilesUploading ? '...' : copy.uploadDocsTitle}
                            </p>
                            <p className={`text-xs mt-1 ${mutedText}`}>{copy.uploadDocsSub}</p>
                          </div>

                          {propertyFilesError && (
                            <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5">
                              <AlertCircle size={14} />
                              {propertyFilesError}
                            </p>
                          )}

                          {propertyFiles.length > 0 && (
                            <div className="space-y-2">
                              {propertyFiles.map((f) => (
                                <div
                                  key={f.id}
                                  className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 ${subtleBg}`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <FileText size={16} className="text-[#2ecc71] shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold truncate">{f.name}</p>
                                      <p className={`text-[11px] ${mutedText}`}>
                                        {formatByteSize(f.size)}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePropertyFile(f.id)}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPropSubStep(3)}
                            className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer ${secondaryBtn}`}
                          >
                            <BackArrow size={16} />
                            <span>{copy.backBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPropSubStep(5)}
                            className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm cursor-pointer ${secondaryBtn}`}
                          >
                            {copy.skipBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPropSubStep(5)}
                            className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer ${primaryBtn}`}
                          >
                            <span>{copy.continueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* --- 1.5 SAVE PROPERTY --- */}
                    {propSubStep === 5 && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-lg font-extrabold">{copy.saveTitle}</h2>
                          <p className={`text-xs sm:text-sm mt-0.5 ${mutedText}`}>
                            {copy.saveSubtitle}
                          </p>
                        </div>

                        <div className={`rounded-2xl border divide-y ${subtleBg} ${isLight ? 'divide-[#d8e3da]' : 'divide-[#233226]'}`}>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryPropertyName}
                            </span>
                            <span className="font-extrabold truncate">{name}</span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryAddress}
                            </span>
                            <span className="font-semibold truncate text-end">{address}</span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryType}
                            </span>
                            <span className="font-bold">
                              {copy.types[selectedType] || selectedType}
                            </span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryCurrency}
                            </span>
                            <span className="font-bold flex items-center gap-2">
                              <CurrencyFlag code={selectedCurrency} className="w-4 h-3 rounded-xs" />
                              {selectedCurrency}
                            </span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryPhase}
                            </span>
                            <span className="font-extrabold uppercase">
                              {phase === 'ready'
                                ? copy.phaseReadyLabel
                                : phase === 'work'
                                ? copy.phaseWorkLabel
                                : copy.phasePlanLabel}
                            </span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                            <span className={`text-xs font-bold uppercase ${mutedText}`}>
                              {copy.summaryAttachments}
                            </span>
                            <span className="font-semibold text-end">
                              {floorPlan || propertyFiles.length > 0
                                ? [
                                    floorPlan ? copy.floorPlanAttached : null,
                                    propertyFiles.length > 0
                                      ? copy.docsCount(propertyFiles.length)
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')
                                : copy.noAttachments}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPropSubStep(4)}
                            className={`min-h-[50px] px-5 rounded-2xl font-bold text-sm flex items-center gap-2 cursor-pointer ${secondaryBtn}`}
                          >
                            <BackArrow size={16} />
                            <span>{copy.backBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setMainStep(2)}
                            className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer ${primaryBtn}`}
                          >
                            <span>{copy.saveAndContinueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 2: ACCOUNT ==================== */}
              {mainStep === 2 && !isCompletedView && (
                <motion.div
                  key="step2-account"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {copy.accountHeading}
                    </h1>
                    <p className={`text-sm mt-1.5 ${mutedText}`}>{copy.accountSubheading}</p>
                  </div>

                  <div className={`rounded-3xl border p-6 sm:p-7 space-y-5 ${cardBg}`}>
                    {createdAccountEmail ? (
                      <div className="space-y-5">
                        <div className={`p-5 rounded-2xl border flex items-start gap-4 ${subtleBg}`}>
                          <div className="w-11 h-11 rounded-xl bg-[#2ecc71]/15 text-[#2ecc71] flex items-center justify-center shrink-0">
                            <CheckCircle2 size={24} />
                          </div>
                          <div>
                            <h3 className="text-base font-extrabold">
                              {copy.accountAlreadyCreatedTitle}
                            </h3>
                            <p className={`text-xs mt-1 ${mutedText}`}>
                              {copy.accountAlreadyCreatedDesc}
                            </p>
                            <p className="text-xs font-bold mt-2">{createdAccountEmail}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setMainStep(1)}
                            className={`min-h-[50px] px-5 rounded-2xl font-bold text-sm flex items-center gap-2 cursor-pointer ${secondaryBtn}`}
                          >
                            <BackArrow size={16} />
                            <span>{copy.backBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setMainStep(3)}
                            className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer ${primaryBtn}`}
                          >
                            <span>{copy.continueBtn}</span>
                            <ForwardArrow size={17} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {authError && (
                          <div className="p-3.5 rounded-2xl border border-rose-500/35 bg-rose-500/10 text-rose-500 text-xs font-semibold flex items-start gap-2.5">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span>{authError}</span>
                          </div>
                        )}

                        {/* Continue as Guest (matches existing Sign-Up screen) */}
                        {!hideGuest && (
                          <div className="space-y-1.5">
                            <button
                              type="button"
                              onClick={handleGuestSignUp}
                              disabled={isAuthLoading}
                              className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 ${
                                isLight
                                  ? 'bg-[#edf7ef] border-[#129c47]/40 text-[#0f1811] hover:bg-[#e1f2e4]'
                                  : 'bg-[#122617] border-[#2ecc71]/40 text-white hover:bg-[#17321e]'
                              }`}
                            >
                              <Compass size={18} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                              <span>{copy.continueAsGuest}</span>
                            </button>
                            <p className={`text-center text-xs ${mutedText}`}>{copy.guestSubtitle}</p>
                          </div>
                        )}

                        {/* Platform-aware Social Button (Google or Apple) */}
                        <button
                          type="button"
                          onClick={() => handleSocialSignUp(socialPlatform)}
                          disabled={isAuthLoading}
                          className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border font-bold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                        >
                          {socialPlatform === 'apple' ? (
                            <>
                              <AppleIcon className="w-5 h-5" />
                              <span>{copy.continueWithApple}</span>
                            </>
                          ) : (
                            <>
                              <GoogleIcon className="w-5 h-5" />
                              <span>{copy.continueWithGoogle}</span>
                            </>
                          )}
                        </button>

                        {/* OR divider */}
                        <div className="flex items-center gap-3">
                          <div className={`h-px flex-1 ${isLight ? 'bg-[#dde7df]' : 'bg-[#243427]'}`} />
                          <span className={`text-[11px] font-extrabold uppercase tracking-widest ${mutedText}`}>
                            {copy.orDivider}
                          </span>
                          <div className={`h-px flex-1 ${isLight ? 'bg-[#dde7df]' : 'bg-[#243427]'}`} />
                        </div>

                        {/* Email & Password Form (exact AuthScreen signup rules) */}
                        <form onSubmit={handleEmailSignUp} className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-extrabold uppercase tracking-wider">
                              {copy.emailLabel}
                            </label>
                            <div className="relative">
                              <Mail
                                size={17}
                                className={`absolute top-1/2 -translate-y-1/2 ${
                                  isRTL ? 'right-3.5' : 'left-3.5'
                                } opacity-55 pointer-events-none`}
                              />
                              <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                className={`w-full min-h-[48px] rounded-xl border py-3 ${
                                  isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'
                                } text-sm font-semibold focus:outline-none transition-colors ${inputBg}`}
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-extrabold uppercase tracking-wider">
                              {copy.passwordLabel}
                            </label>
                            <div className="relative">
                              <Lock
                                size={17}
                                className={`absolute top-1/2 -translate-y-1/2 ${
                                  isRTL ? 'right-3.5' : 'left-3.5'
                                } opacity-55 pointer-events-none`}
                              />
                              <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className={`w-full min-h-[48px] rounded-xl border py-3 ${
                                  isRTL ? 'pr-10 pl-11' : 'pl-10 pr-11'
                                } text-sm font-semibold focus:outline-none transition-colors ${inputBg}`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className={`absolute top-1/2 -translate-y-1/2 ${
                                  isRTL ? 'left-3' : 'right-3'
                                } p-1 opacity-65 hover:opacity-100 cursor-pointer`}
                              >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                              </button>
                            </div>
                          </div>

                          {/* Password Requirements & Strength Meter */}
                          <div className={`rounded-2xl border p-4 space-y-2.5 ${subtleBg}`}>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span>{copy.passwordReqTitle}</span>
                              {passwordEval.hasInput && (
                                <span
                                  className={
                                    passwordEval.level === 'strong' || passwordEval.level === 'good'
                                      ? 'text-[#2ecc71]'
                                      : passwordEval.level === 'fair'
                                      ? 'text-amber-500'
                                      : 'text-rose-500'
                                  }
                                >
                                  {passwordEval.level.toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-current/10 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  passwordEval.level === 'strong'
                                    ? 'w-full bg-[#2ecc71]'
                                    : passwordEval.level === 'good'
                                    ? 'w-3/4 bg-[#2ecc71]'
                                    : passwordEval.level === 'fair'
                                    ? 'w-1/2 bg-amber-500'
                                    : passwordEval.hasInput
                                    ? 'w-1/4 bg-rose-500'
                                    : 'w-0'
                                }`}
                              />
                            </div>
                            <ul className="space-y-1 text-xs">
                              <li className="flex items-center gap-2">
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                                    passwordEval.minLength
                                      ? 'bg-[#2ecc71] text-[#08120a]'
                                      : 'bg-current/15'
                                  }`}
                                >
                                  {passwordEval.minLength && <Check size={11} strokeWidth={3} />}
                                </span>
                                <span className={passwordEval.minLength ? 'font-bold' : mutedText}>
                                  {copy.passwordMin8} ({Math.min(password.length, 8)}/8)
                                </span>
                              </li>
                              <li className="flex items-center gap-2">
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                                    passwordEval.hasLetter
                                      ? 'bg-[#2ecc71] text-[#08120a]'
                                      : 'bg-current/15'
                                  }`}
                                >
                                  {passwordEval.hasLetter && <Check size={11} strokeWidth={3} />}
                                </span>
                                <span className={passwordEval.hasLetter ? 'font-bold' : mutedText}>
                                  {copy.passwordLetter}
                                </span>
                              </li>
                              <li className="flex items-center gap-2">
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                                    passwordEval.hasNumberOrSymbol
                                      ? 'bg-[#2ecc71] text-[#08120a]'
                                      : 'bg-current/15'
                                  }`}
                                >
                                  {passwordEval.hasNumberOrSymbol && (
                                    <Check size={11} strokeWidth={3} />
                                  )}
                                </span>
                                <span
                                  className={
                                    passwordEval.hasNumberOrSymbol ? 'font-bold' : mutedText
                                  }
                                >
                                  {copy.passwordNumSym}
                                </span>
                              </li>
                            </ul>
                          </div>

                          <div className="pt-1 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setMainStep(1)}
                              disabled={isAuthLoading}
                              className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer ${secondaryBtn}`}
                            >
                              <BackArrow size={16} />
                              <span>{copy.backBtn}</span>
                            </button>
                            <button
                              type="submit"
                              disabled={isAuthLoading || !passwordEval.minLength || !email.trim()}
                              className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                            >
                              {isAuthLoading ? (
                                <>
                                  <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                                  <span>{copy.savingPropertyToAccount}</span>
                                </>
                              ) : (
                                <>
                                  <span>{copy.createAccountCta}</span>
                                  <ForwardArrow size={17} />
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 3: INTEGRATIONS (OPTIONAL) ==================== */}
              {mainStep === 3 && !isCompletedView && (
                <motion.div
                  key="step3-integrations"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {copy.integrationsHeading}
                    </h1>
                    <p className={`text-sm mt-1.5 ${mutedText}`}>{copy.integrationsSubheading}</p>
                  </div>

                  <div className={`rounded-3xl border p-5 sm:p-7 space-y-5 ${cardBg}`}>
                    <p className={`text-xs font-medium ${mutedText}`}>
                      {copy.integrationsCardSubtitle}
                    </p>

                    {/* Platform Cards: Airbnb, Booking.com, Agoda */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(
                        [
                          {
                            id: 'airbnb' as const,
                            title: 'Airbnb',
                            desc: copy.airbnbDesc,
                            color: '#ff5a5f',
                            icon: Compass,
                          },
                          {
                            id: 'booking' as const,
                            title: 'Booking.com',
                            desc: copy.bookingDesc,
                            color: '#3498db',
                            icon: Globe,
                          },
                          {
                            id: 'agoda' as const,
                            title: 'Agoda',
                            desc: copy.agodaDesc,
                            color: '#9b59b6',
                            icon: Layers,
                          },
                        ] as const
                      ).map((plat) => {
                        const Icon = plat.icon;
                        const isConnected = Boolean(
                          integrations[plat.id]?.properties?.[propertyId]?.connected
                        );
                        const isSelected = activePlatform === plat.id;
                        return (
                          <button
                            key={plat.id}
                            type="button"
                            onClick={() => openPlatformConfig(plat.id)}
                            className={`p-4 rounded-2xl border-2 text-start flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#2ecc71]'
                                : isLight
                                ? 'border-[#dce6de] bg-white hover:border-[#b5cbb8]'
                                : 'border-[#243327] bg-[#0e150f] hover:border-[#364d3b]'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center"
                                style={{
                                  backgroundColor: `${plat.color}1A`,
                                  color: plat.color,
                                }}
                              >
                                <Icon size={20} />
                              </div>
                              <span
                                className={`text-[10px] font-extrabold uppercase tracking-wider ${
                                  isConnected ? 'text-[#2ecc71]' : mutedText
                                }`}
                              >
                                {isConnected ? copy.connectedLabel : copy.notConnectedLabel}
                              </span>
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm">{plat.title}</h3>
                              <p className={`text-xs mt-0.5 leading-snug ${mutedText}`}>
                                {plat.desc}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-bold flex items-center gap-1 ${
                                isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                              }`}
                            >
                              <Calendar size={13} />
                              {copy.configureSyncBtn}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Inline Calendar Sync Panel when a platform is clicked */}
                    <AnimatePresence>
                      {activePlatform && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${subtleBg}`}>
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-extrabold capitalize flex items-center gap-2">
                                <Calendar size={16} className="text-[#2ecc71]" />
                                {activePlatform === 'booking'
                                  ? 'Booking.com'
                                  : activePlatform === 'airbnb'
                                  ? 'Airbnb'
                                  : 'Agoda'}{' '}
                                · {name || copy.previewEmptyName}
                              </h4>
                              <button
                                type="button"
                                onClick={() => setActivePlatform(null)}
                                className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
                              >
                                <X size={16} />
                              </button>
                            </div>

                            {/* Export KeyCollect iCal URL */}
                            <div className="space-y-1.5">
                              <p className="text-xs font-extrabold">{copy.exportCalTitle}</p>
                              <p className={`text-xs ${mutedText}`}>{copy.exportCalDesc}</p>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  readOnly
                                  value={generatedIcalUrl}
                                  className={`flex-1 min-h-[42px] rounded-xl border px-3 text-xs font-mono truncate ${inputBg}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(generatedIcalUrl).catch(() => {});
                                    setCopiedUrl(true);
                                    setTimeout(() => setCopiedUrl(false), 2000);
                                  }}
                                  className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer ${secondaryBtn}`}
                                >
                                  <Copy size={14} />
                                  <span>{copiedUrl ? copy.copiedLabel : copy.copyLabel}</span>
                                </button>
                              </div>
                            </div>

                            {/* Import External Platform iCal URL */}
                            <div className="space-y-3 pt-1">
                              <p className="text-xs font-extrabold">{copy.importCalTitle}</p>
                              <div className="space-y-1">
                                <label className={`text-[11px] font-bold ${mutedText}`}>
                                  {copy.importCalUrlLabel}
                                </label>
                                <input
                                  type="url"
                                  value={otherCalendarUrl}
                                  onChange={(e) => setOtherCalendarUrl(e.target.value)}
                                  placeholder={copy.importCalUrlPlaceholder}
                                  className={`w-full min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold focus:outline-none ${inputBg}`}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className={`text-[11px] font-bold ${mutedText}`}>
                                  {copy.importCalNameLabel}
                                </label>
                                <input
                                  type="text"
                                  value={calendarName}
                                  onChange={(e) => setCalendarName(e.target.value)}
                                  placeholder={copy.importCalNamePlaceholder}
                                  className={`w-full min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold focus:outline-none ${inputBg}`}
                                />
                              </div>

                              {syncMessage && (
                                <div
                                  className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                                    syncResult === 'success'
                                      ? 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#129c47]'
                                      : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                                  }`}
                                >
                                  {syncResult === 'success' ? (
                                    <CheckCircle2 size={15} />
                                  ) : (
                                    <AlertCircle size={15} />
                                  )}
                                  <span>{syncMessage}</span>
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isSyncingCal || !otherCalendarUrl.trim()}
                                  onClick={handleConnectPlatformCalendar}
                                  className={`flex-1 min-h-[44px] rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-45 ${primaryBtn}`}
                                >
                                  {isSyncingCal ? copy.connectingBtn : copy.connectCalBtn}
                                </button>
                                {integrations[activePlatform]?.properties?.[propertyId]
                                  ?.connected && (
                                  <button
                                    type="button"
                                    onClick={handleDisconnectPlatformCalendar}
                                    className="min-h-[44px] px-3.5 rounded-xl text-xs font-bold border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                  >
                                    {copy.disconnectCalBtn}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Footer Buttons: Back + Skip + Continue */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setMainStep(2)}
                        className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer ${secondaryBtn}`}
                      >
                        <BackArrow size={16} />
                        <span>{copy.backBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMainStep(4)}
                        className={`min-h-[50px] px-5 rounded-2xl font-bold text-sm cursor-pointer ${secondaryBtn}`}
                      >
                        {copy.skipBtn}
                      </button>
                      <button
                        type="button"
                        disabled={connectedPlatformsList.length === 0}
                        onClick={() => setMainStep(4)}
                        className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                      >
                        <span>{copy.continueBtn}</span>
                        <ForwardArrow size={17} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 4: FREE TRIAL & PRO PLAN ==================== */}
              {mainStep === 4 && !isCompletedView && (
                <motion.div
                  key="step4-trial"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {copy.trialHeading}
                    </h1>
                    <p className={`text-sm mt-1.5 ${mutedText}`}>
                      {copy.trialSubheading(freeTrialDays)}
                    </p>
                  </div>

                  {/* Free Trial Explanation Card */}
                  <div
                    className={`rounded-3xl border-2 p-6 sm:p-7 space-y-5 ${
                      isLight
                        ? 'bg-white border-[#129c47] shadow-lg shadow-[#129c47]/10'
                        : 'bg-[#121f15] border-[#2ecc71]/60 shadow-2xl'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            isLight
                              ? 'bg-[#e8f6ec] text-[#129c47]'
                              : 'bg-[#2ecc71]/15 text-[#2ecc71]'
                          }`}
                        >
                          <Sparkles size={24} />
                        </div>
                        <div>
                          {freeTrialDays > 0 && (
                            <span
                              className={`text-[11px] font-black uppercase tracking-widest ${
                                isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                              }`}
                            >
                              {copy.trialBadge(freeTrialDays)}
                            </span>
                          )}
                          <h2 className="text-lg font-extrabold leading-snug">
                            {freeTrialDays > 0
                              ? copy.trialCardTitle(freeTrialDays)
                              : copy.proPlanTitle}
                          </h2>
                        </div>
                      </div>
                    </div>

                    {freeTrialDays > 0 && (
                      <p className={`text-sm leading-relaxed ${mutedText}`}>
                        {copy.trialCardDesc(freeTrialDays)}
                      </p>
                    )}

                    <ul className="space-y-2.5">
                      {copy.trialBullets.map((bullet, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm font-semibold">
                          <CheckCircle2
                            size={18}
                            className={`shrink-0 mt-0.5 ${
                              isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                            }`}
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={handleStartFreeTrial}
                      className={`w-full min-h-[52px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer ${primaryBtn}`}
                    >
                      <span>
                        {freeTrialDays > 0
                          ? copy.startFreeTrialBtn(freeTrialDays)
                          : copy.continueFreeBtn}
                      </span>
                      <ForwardArrow size={17} />
                    </button>
                  </div>

                  {/* Alternative: Subscribe to PRO (Monthly / Annual) matching BillingScreen */}
                  <div className={`rounded-3xl border p-6 space-y-5 ${cardBg}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className={`text-[11px] font-extrabold uppercase tracking-wider ${mutedText}`}>
                          {copy.orUpgradeNow}
                        </p>
                        <h3 className="text-base font-extrabold flex items-center gap-1.5 mt-0.5">
                          <Crown size={18} className="text-[#ffb961]" />
                          <span>{copy.proPlanTitle}</span>
                        </h3>
                      </div>

                      {/* Billing Cycle Toggle */}
                      <div className={`p-1 rounded-xl border flex w-fit ${subtleBg}`}>
                        <button
                          type="button"
                          onClick={() => setBillingCycle('monthly')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                            billingCycle === 'monthly'
                              ? isLight
                                ? 'bg-[#129c47] text-white'
                                : 'bg-[#2ecc71] text-[#08120a]'
                              : mutedText
                          }`}
                        >
                          {copy.monthlyLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBillingCycle('yearly')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                            billingCycle === 'yearly'
                              ? isLight
                                ? 'bg-[#129c47] text-white'
                                : 'bg-[#2ecc71] text-[#08120a]'
                              : mutedText
                          }`}
                        >
                          {copy.yearlyLabel}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-3xl font-black">
                        {billingCycle === 'monthly' ? planPrices.monthly : monthlyEquivalentYearly}
                      </span>
                      <span className={`text-xs font-semibold ${mutedText}`}>{copy.perMonth}</span>
                      {billingCycle === 'yearly' && (
                        <span
                          className={`text-xs font-bold ${
                            isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                          }`}
                        >
                          · {copy.billedAnnually(planPrices.yearly)}
                        </span>
                      )}
                    </div>

                    {billingError && (
                      <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-500 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle size={15} className="shrink-0" />
                        <span>{billingError}</span>
                      </div>
                    )}

                    {checkoutUrl ? (
                      <div className={`p-4 rounded-2xl border space-y-3 ${subtleBg}`}>
                        <p className="text-xs font-semibold">{copy.checkoutWindowNote}</p>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={checkoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex-1 min-h-[44px] px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 ${primaryBtn}`}
                          >
                            <ExternalLink size={15} />
                            <span>{copy.openCheckoutBtn}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => setMainStep(5)}
                            className={`min-h-[44px] px-4 rounded-xl font-bold text-xs cursor-pointer ${secondaryBtn}`}
                          >
                            {copy.continueBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setMainStep(3)}
                          className={`min-h-[48px] px-4 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer ${secondaryBtn}`}
                        >
                          <BackArrow size={16} />
                          <span>{copy.backBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSubscribing}
                          onClick={handleSubscribePro}
                          className={`flex-1 min-h-[48px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                        >
                          <CreditCard size={16} />
                          <span>{copy.subscribeProBtn}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 5: LAST QUESTION ==================== */}
              {mainStep === 5 && !isCompletedView && (
                <motion.div
                  key="step5-referral"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {copy.lastQHeading}
                    </h1>
                    <p className={`text-sm mt-1.5 ${mutedText}`}>{copy.lastQSubheading}</p>
                  </div>

                  <div className={`rounded-3xl border p-6 sm:p-7 space-y-5 ${cardBg}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {copy.referralOptions.map((opt) => {
                        const selected = referralSource === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setReferralSource(opt.id)}
                            className={`min-h-[52px] px-4 py-3 rounded-2xl border-2 text-start font-bold text-sm flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              selected
                                ? isLight
                                  ? 'border-[#129c47] bg-[#eaf5ec] text-[#0f1811]'
                                  : 'border-[#2ecc71] bg-[#2ecc71]/15 text-white'
                                : isLight
                                ? 'border-[#d6e2d8] bg-white hover:border-[#adc5b1]'
                                : 'border-[#253528] bg-[#0e150f] hover:border-[#39513e]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected && (
                              <Check
                                size={16}
                                className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}
                                strokeWidth={3}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {referralSource === 'other' && (
                      <input
                        type="text"
                        value={referralOther}
                        onChange={(e) => setReferralOther(e.target.value)}
                        placeholder={copy.otherPlaceholder}
                        className={`w-full min-h-[48px] rounded-xl border px-4 py-3 text-sm font-semibold focus:outline-none ${inputBg}`}
                      />
                    )}

                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setMainStep(4)}
                        className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer ${secondaryBtn}`}
                      >
                        <BackArrow size={16} />
                        <span>{copy.backBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSavingReferral}
                        onClick={() => handleFinishReferral(true)}
                        className={`min-h-[50px] px-4 rounded-2xl font-bold text-sm cursor-pointer ${secondaryBtn}`}
                      >
                        {copy.skipBtn}
                      </button>
                      <button
                        type="button"
                        disabled={!referralSource || isSavingReferral}
                        onClick={() => handleFinishReferral(false)}
                        className={`flex-1 min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                      >
                        <span>{isSavingReferral ? copy.savingAnswer : copy.finishSetupBtn}</span>
                        <ForwardArrow size={17} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== COMPLETION VIEW ("YOU'RE ALL SET!") ==================== */}
              {isCompletedView && (
                <motion.div
                  key="step5-done"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div className={`rounded-3xl border p-7 sm:p-9 space-y-6 ${cardBg}`}>
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                        isLight
                          ? 'bg-[#e6f5ea] text-[#129c47]'
                          : 'bg-[#2ecc71]/15 text-[#2ecc71]'
                      }`}
                    >
                      <Rocket size={32} />
                    </div>

                    <div>
                      <h1 className="text-3xl font-black tracking-tight">{copy.allSetTitle}</h1>
                      <p className={`text-sm mt-2 leading-relaxed ${mutedText}`}>
                        {copy.allSetSubtitle}
                      </p>
                    </div>

                    {/* Full Setup Summary */}
                    <div
                      className={`rounded-2xl border divide-y ${subtleBg} ${
                        isLight ? 'divide-[#d8e3da]' : 'divide-[#233226]'
                      }`}
                    >
                      <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                        <span className={`text-xs font-bold uppercase ${mutedText}`}>
                          {copy.summaryPropertyName}
                        </span>
                        <span className="font-extrabold truncate">{name}</span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                        <span className={`text-xs font-bold uppercase ${mutedText}`}>
                          {copy.summaryAccountLabel}
                        </span>
                        <span className="font-bold truncate">{createdAccountEmail}</span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                        <span className={`text-xs font-bold uppercase ${mutedText}`}>
                          {copy.summaryIntegrationsLabel}
                        </span>
                        <span className="font-bold">
                          {connectedPlatformsList.length > 0
                            ? connectedPlatformsList
                                .map((p) =>
                                  p === 'airbnb'
                                    ? 'Airbnb'
                                    : p === 'booking'
                                    ? 'Booking.com'
                                    : 'Agoda'
                                )
                                .join(', ')
                            : copy.noneSkipped}
                        </span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                        <span className={`text-xs font-bold uppercase ${mutedText}`}>
                          {copy.summaryPlanLabel}
                        </span>
                        <span
                          className={`font-extrabold ${
                            isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                          }`}
                        >
                          {selectedPlanChoice === 'pro'
                            ? copy.previewProSelected
                            : freeTrialDays > 0
                            ? copy.previewTrialActive(freeTrialDays)
                            : 'Free'}
                        </span>
                      </div>
                      {referralLabelDisplay && (
                        <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                          <span className={`text-xs font-bold uppercase ${mutedText}`}>
                            {copy.summaryReferralLabel}
                          </span>
                          <span className="font-bold truncate">{referralLabelDisplay}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={onCompleteOnboarding}
                      className={`w-full min-h-[54px] rounded-2xl font-extrabold text-base flex items-center justify-center gap-2.5 cursor-pointer ${primaryBtn}`}
                    >
                      <span>{copy.goToDashboardBtn}</span>
                      <ForwardArrow size={19} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT HALF: 3D LIFECYCLE CONSTELLATION ↔ LIVE PROPERTY BUILDER PANEL (3D Flip Transition) */}
        <aside
          className={`w-full relative overflow-hidden border-t lg:border-t-0 lg:border-s flex flex-col ${
            isLight
              ? 'bg-[#eaf4ec] border-[#cfe0d2]'
              : 'bg-[#111a13] border-[#212e23]'
          }`}
          style={{ perspective: 1600 }}
        >
          {/* Subtle Green Ambient Glow matching Sign-In split panel */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-24 -end-24 w-[420px] h-[420px] rounded-full blur-3xl ${
              isLight ? 'bg-[#129c47]/10' : 'bg-[#2ecc71]/10'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-28 -start-24 w-[380px] h-[380px] rounded-full blur-3xl ${
              isLight ? 'bg-[#2ecc71]/12' : 'bg-[#129c47]/10'
            }`}
          />

          <AnimatePresence mode="wait" initial={false}>
            {!(
              name.trim().length > 0 ||
              address.trim().length > 0 ||
              Boolean(image) ||
              propSubStep > 1 ||
              mainStep > 1 ||
              isCompletedView
            ) ? (
              <motion.div
                key="lifecycle-constellation"
                initial={{ rotateY: -90, opacity: 0, scale: 0.96 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={{ rotateY: 90, opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                className="relative z-10 w-full flex-1 flex items-center justify-center min-h-[380px] sm:min-h-[440px] lg:min-h-[620px] p-2 sm:p-4"
              >
                <PropertyLifecycleConstellation
                  theme={theme}
                  className="w-full h-[380px] sm:h-[440px] lg:h-[calc(100vh-110px)] lg:min-h-[600px]"
                />
              </motion.div>
            ) : (
              <motion.div
                key="property-builder-panel"
                initial={{ rotateY: 90, opacity: 0, scale: 0.96 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={{ rotateY: -90, opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                className="relative z-10 w-full px-5 sm:px-8 lg:px-10 xl:px-14 py-6 lg:py-10"
              >
                <div className="w-full max-w-[620px] mx-auto space-y-5">
                  {/* Invisible desktop heading spacer matching left heading so top of Map card aligns 1:1 with top of left wizard card */}
                  {!isCompletedView && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:block invisible select-none pointer-events-none"
                    >
                      <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        {activeStepHeading}
                      </div>
                      <p className="text-sm mt-1.5">{activeStepSubheading}</p>
                    </div>
                  )}

                  <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
              {/* Top: Google Map Widget */}
              <div className="relative h-60 sm:h-72 w-full">
                {hasValidMapsKey ? (
                  <Map
                    defaultCenter={{ lat: 32.0853, lng: 34.7818 }}
                    defaultZoom={3}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    disableDefaultUI
                    className="w-full h-full"
                  >
                    <OnboardingMapMarker
                      address={address}
                      directCoords={directCoords}
                      image={image}
                      propertyName={name}
                      phase={phase}
                    />
                  </Map>
                ) : (
                  <div
                    className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${subtleBg}`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
                        isLight
                          ? 'bg-white text-[#129c47] border border-[#d6e2d8]'
                          : 'bg-[#172219] text-[#2ecc71] border border-[#2a3b2d]'
                      }`}
                    >
                      <MapPin size={26} />
                    </div>
                    <p className="text-sm font-bold">
                      {address.trim() ? address : copy.previewMapWaiting}
                    </p>
                  </div>
                )}

                {!address.trim() && hasValidMapsKey && (
                  <div className="absolute bottom-3 inset-x-3 pointer-events-none flex justify-center">
                    <div
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold backdrop-blur-md border shadow-md ${
                        isLight
                          ? 'bg-white/90 border-[#d6e2d8] text-[#1c2b1e]'
                          : 'bg-[#0e150f]/85 border-[#2b3d2f] text-[#dce6dd]'
                      }`}
                    >
                      {copy.previewMapWaiting}
                    </div>
                  </div>
                )}
              </div>

              {/* Below Map: Live Property Inventory List Item Card (Grayed/disabled on Step 1 until user fills fields) */}
              <div className="p-5 sm:p-6 space-y-5">
                <div
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    isLight
                      ? 'bg-[#f8fbf9] border-[#d6e2d8] shadow-xs'
                      : 'bg-[#0f1710] border-[#253628]'
                  }`}
                >
                  {/* Left: Property Image + Type Tag + Name & Address */}
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div
                      className={`relative w-24 h-18 sm:w-28 sm:h-20 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center transition-all ${
                        image
                          ? isLight
                            ? 'border-[#cfe0d2] bg-white'
                            : 'border-[#2a3d2e] bg-[#172319]'
                          : isLight
                          ? 'border-[#dce4de] bg-[#e9efea]'
                          : 'border-[#212b23] bg-[#141b15]'
                      }`}
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={name || 'Property'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <HomeIcon
                          size={28}
                          className={
                            isLight
                              ? 'text-[#9aa89d] opacity-65'
                              : 'text-[#4c5b4f] opacity-60'
                          }
                        />
                      )}
                      {selectedType && (
                        <span
                          className={`absolute top-1.5 ${
                            isRTL ? 'right-1.5' : 'left-1.5'
                          } px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shadow-sm transition-colors ${
                            hasTypeAndCurrencyStep
                              ? isLight
                                ? 'bg-white/95 text-[#129c47]'
                                : 'bg-[#0e150f]/90 text-[#2ecc71]'
                              : isLight
                              ? 'bg-[#dfe7e1]/90 text-[#88978b]'
                              : 'bg-[#1a221c]/90 text-[#5e6e61]'
                          }`}
                        >
                          {copy.types[selectedType] || selectedType}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3
                          className={`text-base font-extrabold truncate transition-colors ${
                            hasPropertyName
                              ? isLight
                                ? 'text-[#0f1811]'
                                : 'text-white'
                              : isLight
                              ? 'text-[#92a195]'
                              : 'text-[#556558]'
                          }`}
                        >
                          {name.trim() || copy.previewEmptyName}
                        </h3>
                        {selectedCurrency && hasTypeAndCurrencyStep && (
                          <span
                            className={`text-xs font-extrabold ${
                              isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                            }`}
                          >
                            {selectedCurrency}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs mt-1 flex items-center gap-1.5 truncate transition-colors ${
                          hasPropertyAddress
                            ? mutedText
                            : isLight
                            ? 'text-[#9aa89d]'
                            : 'text-[#4e5d51]'
                        }`}
                      >
                        <MapPin
                          size={13}
                          className={`shrink-0 ${
                            hasPropertyAddress
                              ? isLight
                                ? 'text-[#129c47]'
                                : 'text-[#2ecc71]'
                              : 'opacity-50'
                          }`}
                        />
                        <span className="truncate">
                          {address.trim() || copy.previewEmptyAddress}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Right: PLAN | WORK | READY Phase Selector Display (Grayed/disabled until a phase is selected) */}
                  <div
                    className={`flex items-center p-1 rounded-xl border shrink-0 self-start sm:self-center transition-all select-none ${
                      hasPhaseSelected
                        ? isLight
                          ? 'bg-white border-[#cfdcd2]'
                          : 'bg-[#141e16] border-[#293a2d]'
                        : isLight
                        ? 'bg-[#eff3f0] border-[#dce3de] opacity-45 grayscale'
                        : 'bg-[#121914] border-[#202b23] opacity-40 grayscale'
                    }`}
                  >
                    {(
                      [
                        { id: 'planning' as PhaseOption, label: copy.phasePlanLabel, activeClass: 'bg-[#d25d6d] text-white' },
                        { id: 'work' as PhaseOption, label: copy.phaseWorkLabel, activeClass: 'bg-[#f59e0b] text-[#1a1204]' },
                        { id: 'ready' as PhaseOption, label: copy.phaseReadyLabel, activeClass: 'bg-[#2ecc71] text-[#062010]' },
                      ] as const
                    ).map((seg) => {
                      const active = phase === seg.id;
                      return (
                        <span
                          key={seg.id}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                            active
                              ? seg.activeClass + ' shadow-xs'
                              : hasPhaseSelected
                              ? mutedText
                              : isLight
                              ? 'text-[#87968a]'
                              : 'text-[#5b6a5e]'
                          }`}
                        >
                          {seg.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* SETUP SUMMARY: Hidden until the 'Documents' step (1.4) and onwards */}
                {showSetupSummary && (
                  <div className="space-y-2.5">
                    <p className={`text-[11px] font-extrabold uppercase tracking-widest ${mutedText}`}>
                      {copy.previewProgressTitle}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {/* Property status item */}
                      <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${subtleBg}`}>
                        <CheckCircle2
                          size={16}
                          className={
                            name.trim() && address.trim() && phase
                              ? isLight
                                ? 'text-[#129c47] shrink-0'
                                : 'text-[#2ecc71] shrink-0'
                              : 'opacity-30 shrink-0'
                          }
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">
                            {copy.stepProperty}
                          </div>
                          <div className={`text-[11px] truncate ${mutedText}`}>
                            {phase
                              ? `${copy.types[selectedType] || selectedType} · ${selectedCurrency}`
                              : copy.previewNoPhase}
                          </div>
                        </div>
                      </div>

                      {/* Documents status item */}
                      <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${subtleBg}`}>
                        <CheckCircle2
                          size={16}
                          className={
                            floorPlan || propertyFiles.length > 0
                              ? isLight
                                ? 'text-[#129c47] shrink-0'
                                : 'text-[#2ecc71] shrink-0'
                              : 'opacity-30 shrink-0'
                          }
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">{copy.subStepDocuments}</div>
                          <div className={`text-[11px] truncate ${mutedText}`}>
                            {floorPlan || propertyFiles.length > 0
                              ? [
                                  floorPlan ? copy.floorPlanAttached : null,
                                  propertyFiles.length > 0
                                    ? copy.docsCount(propertyFiles.length)
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')
                              : copy.noAttachments}
                          </div>
                        </div>
                      </div>

                      {/* Account status item */}
                      <div
                        className={`p-3 rounded-xl border flex items-center gap-2.5 transition-opacity ${subtleBg} ${
                          !createdAccountEmail && mainStep < 2 ? 'opacity-50' : ''
                        }`}
                      >
                        <CheckCircle2
                          size={16}
                          className={
                            createdAccountEmail
                              ? isLight
                                ? 'text-[#129c47] shrink-0'
                                : 'text-[#2ecc71] shrink-0'
                              : 'opacity-30 shrink-0'
                          }
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">{copy.stepAccount}</div>
                          <div className={`text-[11px] truncate ${mutedText}`}>
                            {createdAccountEmail || '—'}
                          </div>
                        </div>
                      </div>

                      {/* Integrations status item */}
                      <div
                        className={`p-3 rounded-xl border flex items-center gap-2.5 transition-opacity ${subtleBg} ${
                          connectedPlatformsList.length === 0 && mainStep < 3 ? 'opacity-50' : ''
                        }`}
                      >
                        <CheckCircle2
                          size={16}
                          className={
                            connectedPlatformsList.length > 0
                              ? isLight
                                ? 'text-[#129c47] shrink-0'
                                : 'text-[#2ecc71] shrink-0'
                              : 'opacity-30 shrink-0'
                          }
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">{copy.stepIntegrations}</div>
                          <div className={`text-[11px] truncate ${mutedText}`}>
                            {connectedPlatformsList.length > 0
                              ? copy.previewIntegrationsConnected(connectedPlatformsList.length)
                              : mainStep > 3
                              ? copy.noneSkipped
                              : 'Airbnb · Booking.com · Agoda'}
                          </div>
                        </div>
                      </div>

                      {/* Trial / Plan status item */}
                      {(mainStep >= 4 || isCompletedView) && (
                        <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${subtleBg}`}>
                          <ShieldCheck
                            size={16}
                            className={
                              selectedPlanChoice
                                ? isLight
                                  ? 'text-[#129c47] shrink-0'
                                  : 'text-[#2ecc71] shrink-0'
                                : 'opacity-40 shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="font-bold truncate">{copy.stepFreeTrial}</div>
                            <div className={`text-[11px] truncate ${mutedText}`}>
                              {selectedPlanChoice === 'pro'
                                ? copy.previewProSelected
                                : freeTrialDays > 0
                                ? copy.previewTrialActive(freeTrialDays)
                                : 'Free'}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Referral answer item */}
                      {(referralLabelDisplay || isCompletedView) && (
                        <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${subtleBg}`}>
                          <CheckCircle2
                            size={16}
                            className={
                              referralLabelDisplay
                                ? isLight
                                  ? 'text-[#129c47] shrink-0'
                                  : 'text-[#2ecc71] shrink-0'
                                : 'opacity-30 shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="font-bold truncate">{copy.summaryReferralLabel}</div>
                            <div className={`text-[11px] truncate ${mutedText}`}>
                              {referralLabelDisplay || copy.noneSkipped}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </main>
    </div>
  );
}
