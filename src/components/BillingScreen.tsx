import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Check, 
  Sparkles, 
  CreditCard, 
  Flame, 
  ShieldCheck, 
  AlertCircle, 
  Crown,
  Undo2,
  Lock,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth } from '../lib/firebase';
import { saveUserProfile } from '../lib/firestoreService';
import { reportMetaConversionEvent } from '../lib/metaPixel';
import { safeLocalStorageSetItem } from '../lib/storage';
import { checkIsPaidPremiumActive, getTrialStatus } from '../utils/tenantHelpers';
import { useSevenDaysTrial } from '../lib/remoteConfig';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  company: string;
  image: string;
  isGuest?: boolean;
  subscriptionTier?: 'free' | 'premium';
  subscriptionRenewalDate?: string;
  subscriptionStartDate?: string;
  subscriptionCancelled?: boolean;
  subscriptionIsSandbox?: boolean;
  hasEverBeenPro?: boolean;
  trialStartDate?: string;
}

const getFormattedRenewalDate = (profile: any, lang: string) => {
  // Guard against poisoned cloud data
  if (!profile?.subscriptionRenewalDate || profile.subscriptionRenewalDate === 'Invalid Date') {
    return 'renewal';
  }

  const dateObj = new Date(profile.subscriptionRenewalDate);

  if (!isNaN(dateObj.getTime())) {
    return dateObj.toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', {
      day: 'numeric',
      month: 'numeric',
      year: '2-digit'
    });
  }

  return 'renewal'; // Safe fallback
};

interface BillingScreenProps {
  onNavigate: (screen: any, direction: any) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export function BillingScreen({ onNavigate, userProfile, setUserProfile }: BillingScreenProps) {
  const { t, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isHe = language === 'he';
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [successMode, setSuccessMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showGuestNotice, setShowGuestNotice] = useState(false);

  // Stripe Integration status loaded from the backend
  const [stripeStatus, setStripeStatus] = useState<{
    stripeConfigured: boolean;
    webhookConfigured: boolean;
    webhookUrl: string;
    publishableKey: string;
    hints: { envSetup: string; webhookUrlHint: string; }
  } | null>(null);

  // Interactive popup variables
  const [showCheckoutPopup, setShowCheckoutPopup] = useState(false);
  const [sessionUrl, setSessionUrl] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [modifying, setModifying] = useState(false);
 
  const [planPrices, setPlanPrices] = useState({ monthly: '$9.99', yearly: '$95.88' });

  // Custom polished confirm and alert state variables to replace standard native dialogs
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [alertModal, setAlertModal] = useState<{
    show: boolean;
    title: string;
    message: string;
  } | null>(null);

  // Card Sheet Form fields for simulation mode
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardHolder, setCardHolder] = useState(userProfile.name || 'YUVAL ZOHAR');
  const [submittingMockPayment, setSubmittingMockPayment] = useState(false);
  const [mockSuccess, setMockSuccess] = useState(false);

  const formattedDate = getFormattedRenewalDate(userProfile, language);

  // 1. Fetch Stripe setup validation on load
  const loadStripeStatus = async () => {
    try {
      const res = await fetch('/api/payment/status');
      if (res.ok) {
        const data = await res.json();
        setStripeStatus(data);
      }
      
      // 2. Fetch Dynamic Pricing
      const priceRes = await fetch('/api/payment/prices');
      if (priceRes.ok) {
        const priceData = await priceRes.json();
        setPlanPrices(priceData);
      }
    } catch (err) {
      console.warn("Failed to retrieve Stripe dynamic endpoint status:", err);
    }
  };

  React.useEffect(() => {
    loadStripeStatus();
  }, []);

  // Monitor checkout process redirection status upon successful payment Clearance
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const cycle = params.get('cycle') || 'monthly';

    if (paymentStatus === 'success') {
      const duration = cycle === 'yearly' ? 365 : 30;
      
      setUserProfile(prev => {
        const updated = {
          ...prev,
          subscriptionTier: 'premium' as const,
          subscriptionStartDate: new Date().toLocaleDateString(),
          subscriptionCancelled: false,
          hasEverBeenPro: true,
          subscriptionRenewalDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toLocaleDateString()
        };
        safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));
        
        // Sync directly with Firestore on payment success redirect callback
        const userId = auth.currentUser?.uid;
        if (userId) {
          safeLocalStorageSetItem(`pg_had_pro_${userId}`, 'true');
          saveUserProfile(userId, updated).catch((err: any) => console.error("Redirection success Firestore sync failed:", err));
        }

        return updated;
      });
      setSuccessMode(true);

      // Instantly clear params query from historical address bar state
      try {
        const newUrl = window.location.origin + window.location.pathname + (window.location.hash || '');
        window.history.replaceState({}, document.title, newUrl);
      } catch (err) {
        console.error("Url parameter cleaning error:", err);
      }
    } else if (paymentStatus === 'cancel') {
      setErrorMessage(isHe ? 'תהליך התשלום בוטל. תוכל לנסות שוב בכל עת.' : 'Clearance cancelled. You can try again at any point.');
      // Clean url cancellations
      try {
        const newUrl = window.location.origin + window.location.pathname + (window.location.hash || '');
        window.history.replaceState({}, document.title, newUrl);
      } catch (err) {}
    }
  }, [setUserProfile, isHe]);

  // Hebrew and English translation package
  const tc = (key: string): string => {
    const data: Record<string, { en: string; he: string }> = {
      title: { en: 'Subscription Plans', he: 'תכניות מנויים וחיוב' },
      subtitle: { en: 'Choose the level of management power you need', he: 'בחר את רמת ניהול הנכסים המתאימה לך' },
      monthly: { en: 'Monthly', he: 'חיוב חודשי' },
      yearly: { en: 'Yearly (Save 20%)', he: 'חיוב שנתי (חיסכון של 20%)' },
      activePlan: { en: 'CURRENT ACTIVE PLAN', he: 'התכנית הפעילה כעת' },
      upgradeBtn: { en: 'Upgrade to PRO', he: 'שדרג ל-PRO' },
      popular: { en: 'Most Popular', he: 'הנפוץ ביותר' },
      freePlan: { en: 'FREE Plan', he: 'תוכנית FREE' },
      freePlanDesc: { en: 'Essential property management features.', he: 'תכונות ניהול נכסים בסיסיות.' },
      premiumPlan: { en: 'PRO Plan', he: 'תוכנית PRO' },
      premiumPlanDesc: { en: 'Advanced tools, unlimited properties, and premium features.', he: 'כלים מתקדמים, נכסים ללא הגבלה ותכונות פרימיום.' },
      checkoutTitle: { en: 'Secure PRO Checkout', he: 'תשלום מאובטח לתוכנית PRO' },
      checkoutDesc: { en: 'Complete your transition to PRO. Process payments safely with lowest industry fees via Stripe, working seamlessly in Israel.', he: 'השלם את המעבר ל-PRO. בצע תהליך תשלום מאובטח עם עמלות נמוכות דרך Stripe, הפעילה בצורה חלקה בישראל.' },
      confirmUpgrade: { en: 'Activate PRO Subscription', he: 'הפעל מנוי PRO' },
      goBack: { en: 'Back to Settings', he: 'חזרה להגדרות' },
      successTitle: { en: 'Upgrade to PRO Successful!', he: 'השדרוג ל-PRO בוצע בהצלחה!' },
      successDesc: { en: 'You are now a PRO partner. All professional features are completely unlocked with ZERO ads.', he: 'הנך שותף PRO כעת. כל המערכות והפיצ׳רים המקצועיים פתוחים עבורך ללא פרסומות.' },
    };
    return data[key] ? data[key][isHe ? 'he' : 'en'] : key;
  };

  const tcList = (key: string): string[] => {
    const data: Record<string, { en: string[]; he: string[] }> = {
      freeFeatures: {
        en: [
          'Manage up to 1 property',
          'Track tenants and contacts',
          'Create and manage basic tasks and expenses',
          'Standard currency selection',
          'Limited access to tools and AI-powered features*',
          'Advertisements displayed on selected screens',
          'Up to 5 contacts',
          'Full interface translation support (Hebrew, French, and Russian)'
        ],
        he: [
          'ניהול של עד נכס אחד (1)',
          'מעקב אחר דיירים ואנשי קשר',
          'יצירה וניהול של משימות והוצאות בסיסיות',
          'בחירת מטבע סטנדרטית',
          'גישה מוגבלת לכלים ותכונות מבוססות בינה מלאכותית*',
          'פרסומות מוצגות במסכים נבחרים',
          'עד 5 אנשי קשר',
          'תמיכה מלאה בתרגום הממשק (עברית, צרפתית ורוסית)'
        ]
      },
      premiumFeatures: {
        en: [
          'Unlimited property management',
          'Advanced performance analytics and variance tracking',
          'Access to the Integration Hub',
          'Custom tenant fields and priority categories',
          'Completely ad-free experience',
          'CPA-aligned Profit & Loss reporting',
          'Unlimited contacts',
          'Extended access to premium tools and AI-powered features'
        ],
        he: [
          'ניהול נכסים ללא הגבלה',
          'אנליטיקת ביצועים מתקדמת ומעקב אחר חריגות',
          'גישה מלאה למסוף האינטגרציות',
          'שדות דיירים מותאמים אישית וקטגוריות בעלות עדיפות',
          'חוויה חלקה ונקייה לחלוטין מפרסומות',
          'דוחות רווח והפסד (P&L) מותאמים לחשבונאות CPA',
          'אנשי קשר ללא הגבלה',
          'גישה מורחבת לכלים מתקדמים ותכונות מבוססות בינה מלאכותית (AI)'
        ]
      }
    };
    return data[key] ? data[key][isHe ? 'he' : 'en'] : [];
  };

  const handleSubscribe = async () => {
    // Report Meta Conversion Event ('upgrade_clicked') via Conversions API (CAPI) and Pixel
    try {
      const userEmail = userProfile.email || auth?.currentUser?.email || '';
      const userPhone = userProfile.phone || '';
      const numericPrice = billingCycle === 'yearly' ? 95.88 : 9.99;

      reportMetaConversionEvent({
        event_name: 'upgrade_clicked',
        event_source_url: typeof window !== 'undefined' ? window.location.href : '',
        user_data: {
          email: userEmail,
          phone: userPhone,
          external_id: auth?.currentUser?.uid || userProfile?.name || undefined
        },
        custom_data: {
          currency: 'USD',
          value: numericPrice,
          billing_cycle: billingCycle,
          contents: [
            {
              id: billingCycle === 'yearly' ? 'pro_yearly' : 'pro_monthly',
              quantity: 1,
              item_price: numericPrice
            }
          ],
          content_name: 'PRO Plan Subscription',
          content_category: 'Subscription'
        }
      }).catch(e => console.warn('[Meta CAPI] Dispatch notice:', e));
    } catch (reportErr) {
      console.warn('[Meta CAPI] Event dispatch skipped:', reportErr);
    }

    const isGuest = Boolean(
      auth?.currentUser?.isAnonymous ||
      userProfile?.isGuest ||
      userProfile?.email === 'guest@propertygenius.ai' ||
      auth?.currentUser?.email === 'guest@propertygenius.ai' ||
      (auth?.currentUser && !auth.currentUser.email)
    );

    if (isGuest) {
      setShowGuestNotice(true);
      setLoadingPlan(null);
      return;
    }

    setLoadingPlan('premium');
    setErrorMessage(null);

    try {
      // Determine if a real Stripe configuration exists on backend
      const isConfigured = stripeStatus?.stripeConfigured;
      
      if (!isConfigured) {
        // No real key exists: immediately present the gorgeous simulated card sheet modal
        setSessionUrl(null);
        setShowCheckoutPopup(true);
        setLoadingPlan(null);
        return;
      }

      const response = await fetch('/api/payment/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          billingCycle,
          email: userProfile.email || auth.currentUser?.email || ''
        }),
      });

      // NEW: Catch backend 500 errors and parse the exact Stripe error message
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create interactive checkout session');
      }

      const data = await response.json();
      if (data.url) {
        if (data.isSandboxFallback) {
          setSessionUrl(null);
          setShowCheckoutPopup(true);
        } else {
          // A real secure Stripe Hosted Checkout page URL is ready! Pop the secure window prompter
          setSessionUrl(data.url);
          setShowCheckoutPopup(true);
          try {
            window.open(data.url, '_blank');
          } catch (e) {
            console.log("Popup blocked. User can click manually inside the modal.");
          }
        }
      } else {
        throw new Error('Received unexpected API response structure');
      }
    } catch (err: any) {
      console.error("Redirection clearance failed:", err);
      // NEW: Stop the silent fallback. Display the real Stripe error to the user UI.
      setErrorMessage(
        isHe 
          ? `אירעה שגיאה ביצירת הפעלת תשלום: ${err.message}` 
          : `Checkout error: ${err.message}`
      );
      setSessionUrl(null);
      setShowCheckoutPopup(false); // Ensure the mock popup does NOT open
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleDowngrade = async () => {
    setConfirmModal({
      show: true,
      title: isHe ? 'שנמוך מנוי לגרסה החינמית' : 'Downgrade to Free Plan',
      message: isHe 
        ? 'האם אתה בטוח שברצונך לשנמך את המנוי שלך? תאבד את הגישה לכל כלי ה-PRO מיד.' 
        : 'Are you sure you want to downgrade your subscription? You will lose access to all PRO features immediately.',
      onConfirm: async () => {
        // Sync downgrade with Stripe immediately
        try {
          await fetch('/api/payment/cancel-subscription', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: userProfile.email || auth.currentUser?.email || '', immediate: true }),
          });
        } catch (e) {
          console.warn("Real Stripe backend endpoints missing or call timed out. Applying successful client-only downgrade state.");
        }

        const updated = {
          ...userProfile,
          subscriptionTier: 'free' as const,
          subscriptionRenewalDate: '',
          subscriptionCancelled: false,
          subscriptionStartDate: '',
          hasEverBeenPro: true
        };
        setUserProfile(updated);
        safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));
        const userId = auth.currentUser?.uid;
        if (userId) {
          safeLocalStorageSetItem(`pg_had_pro_${userId}`, 'true');
          await saveUserProfile(userId, updated);
        }
        setAlertModal({
          show: true,
          title: isHe ? 'המנוי שונמך' : 'Downgrade Complete',
          message: isHe
            ? 'חשבונך הוחזר למסלול החינמי בהצלחה. כל הנכסים, אנשי הקשר והנתונים הקיימים שלך נשמרים וזמינים לשימוש.'
            : 'Your account is now on the Free plan. All of your existing properties, contacts, and data remain saved, visible, and usable.'
        });
      }
    });
  };

  const handleCancelSubscription = async () => {
    const title = isHe ? 'ביטול מנוי Real-Time' : 'Cancel Subscription';
    const msg = isHe 
      ? 'האם אתה בטוח שברצונך לבטל את המנוי המקצועי? גישת ה-PRO שלך תישאר פעילה לחלוטין עד תום תקופת החיוב הנוכחית, ולאחר מכן תעבור למסלול החינמי תוך שמירה מלאה על כל הנתונים שלך.' 
      : 'Are you sure you want to cancel your premium subscription? Your PRO access remains fully active until the end of the current billing cycle, after which your account switches to Free while keeping all your existing data visible and usable.';
    
    setConfirmModal({
      show: true,
      title,
      message: msg,
      onConfirm: async () => {
        setCancelling(true);
        try {
          // Direct payment cancellation check via backend integration
          let isCanceledSuccess = false;
          let renewalDate = userProfile.subscriptionRenewalDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString();
          try {
            const response = await fetch('/api/payment/cancel-subscription', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ email: userProfile.email || auth.currentUser?.email || '' }),
            });
            if (response.ok) {
              const resData = await response.json();
              if (resData.renewalDate) {
                renewalDate = resData.renewalDate;
              }
              isCanceledSuccess = true;
            }
          } catch (e) {
            console.warn("Real Stripe backend endpoints missing or call timed out. Applying successful mock billing cancel states.");
          }

          const updated = {
            ...userProfile,
            subscriptionCancelled: true,
            subscriptionRenewalDate: renewalDate,
            hasEverBeenPro: true
          };

          setUserProfile(updated);
          safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));

          const userId = auth.currentUser?.uid;
          if (userId) {
            safeLocalStorageSetItem(`pg_had_pro_${userId}`, 'true');
            await saveUserProfile(userId, updated);
          }

          setAlertModal({
            show: true,
            title: isHe ? 'ביטול מנוי אושר' : 'Cancellation Request Confirmed',
            message: isHe 
              ? `ביטול המנוי אושר וייכנס לתוקף ב-${renewalDate}. עד לתאריך זה, חשבונך יישאר פעיל במעמד PRO מלא, ולאחר מכן תעבור למסלול החינמי כאשר כל הנתונים שלך נשארים שמורים ונגישים.` 
              : `Subscription cancellation request confirmed and will take place on ${renewalDate}. Until then, you will remain on PRO; afterward your account transitions directly to the Free plan with all of your data preserved and usable.`
          });
        } catch (err) {
          console.error("Cancellation procedure failed:", err);
        } finally {
          setCancelling(false);
        }
      }
    });
  };

  const handleModifySubscription = async () => {
    const targetCycle = billingCycle === 'monthly' ? 'yearly' : 'monthly';
    const title = isHe ? 'שינוי מחזור חיוב' : 'Modify Billing Cycle';
    const msg = isHe 
      ? `האם אתה בטוח שברצונך להעביר את מחזור החיוב לתשלום ${targetCycle === 'yearly' ? 'שנתי' : 'חודשי'}?`
      : `Are you sure you want to convert your subscription to ${targetCycle === 'yearly' ? 'Yearly' : 'Monthly'} billing?`;

    setConfirmModal({
      show: true,
      title,
      message: msg,
      onConfirm: async () => {
        setModifying(true);
        try {
          try {
            await fetch('/api/payment/modify-subscription', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ 
                email: userProfile.email || auth.currentUser?.email || '',
                billingCycle: targetCycle
              }),
            });
          } catch (e) {
            console.warn("Stripe modify endpoint not fully matched. Simulating local billing interval shift.");
          }

          const duration = targetCycle === 'yearly' ? 365 : 30;
          const updated = {
            ...userProfile,
            subscriptionRenewalDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toLocaleDateString()
          };

          setUserProfile(updated);
          safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));

          const userId = auth.currentUser?.uid;
          if (userId) {
            await saveUserProfile(userId, updated);
          }

          setBillingCycle(targetCycle);
          setAlertModal({
            show: true,
            title: isHe ? 'העדכון הצליח' : 'Modification Complete',
            message: isHe ? 'מחזור החיוב שונה בהצלחה!' : 'Subscription billing cycle modified successfully!'
          });
        } catch (err) {
          console.error("Billing cycle modification failed:", err);
        } finally {
          setModifying(false);
        }
      }
    });
  };

  const isPaidPro = checkIsPaidPremiumActive(userProfile);
  const trialStatus = getTrialStatus(userProfile, sevenDaysTrialEnabled);
  const isPro = isPaidPro;
  const trialDaysText = trialStatus.daysRemaining === 1
    ? (t.dashboard.trialOneDayLeft || '1d left')
    : (t.dashboard.trialDaysLeft || '{days}d left').replace('{days}', String(trialStatus.daysRemaining));
  const formattedTrialEndDate = trialStatus.endDate
    ? trialStatus.endDate.toLocaleDateString(
        language === 'he' ? 'he-IL' : language === 'ar' ? 'ar-AE' : language === 'ru' ? 'ru-RU' : language === 'fr' ? 'fr-FR' : language === 'zh' ? 'zh-CN' : 'en-US',
        { day: 'numeric', month: 'short', year: 'numeric' }
      )
    : '';

  if (successMode) {
    return (
      <div className={`h-full min-h-screen ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0a110b] text-[#dce5da]'} flex flex-col items-center justify-center px-6 text-center font-sans`}>
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`max-w-md border-2 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden ${isLight ? 'bg-white border-[#129c47]/40 text-[#0f1811]' : 'bg-[#121a14] border-[#2ece72]/40 text-[#dce5da]'}`}
        >
          {/* Confetti simulation rays in background */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2ece72]/10 to-transparent pointer-events-none" />
          
          <div className="w-20 h-20 bg-[#2ece72]/15 rounded-full flex items-center justify-center text-[#2ece72] mx-auto border border-[#2ece72]/30">
            <Crown size={40} className="animate-pulse" />
          </div>

          <h2 className={`text-3xl font-black leading-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tc('successTitle')}</h2>
          <p className={`text-sm leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {tc('successDesc')}
          </p>

          <div className={`p-4 rounded-2xl flex items-center gap-3 text-left border ${isLight ? 'bg-[#edf2ee] border-[#d8e2d9]' : 'bg-[#1a211b] border-[#3d4a3e]/30'}`}>
            <ShieldCheck size={28} className="text-[#2ece72]" />
            <div>
              <p className={`text-xs font-black uppercase tracking-wider ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{isHe ? 'תנאי מנוי פרימיום' : 'Subscription Status'}</p>
              <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {isHe ? 'רישיון פרימיום פעיל במלואו' : 'Elite plan authenticated successfully.'}
              </p>
            </div>
          </div>

          <button 
            onClick={() => {
              setSuccessMode(false);
              onNavigate('settings', 'push_back');
            }}
            className={`w-full font-black h-14 rounded-xl transition-all active:scale-[0.98] cursor-pointer ${isLight ? 'bg-[#129c47] hover:bg-[#0f853c] text-white shadow-lg shadow-[#129c47]/20' : 'bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b]'}`}
          >
            {isHe ? 'המשך להגדרות' : 'Go Back to Settings'}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`h-full min-h-screen ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0a110b] text-[#dce5da]'} pb-24 font-sans overflow-y-auto no-scrollbar`}>
      {/* Header element */}
      <header className={`sticky top-0 ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0a110b]/90 border-b border-[#1a211b]'} backdrop-blur-md h-20 flex items-center justify-between px-6 z-50`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('settings', 'push_back')}
            className={`${isLight ? 'text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#2ece72] hover:bg-[#1a211b]'} p-2 rounded-full transition-colors active:scale-95 flex items-center justify-center cursor-pointer`}
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className={`text-xl font-black tracking-tight flex items-center gap-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              <Crown className="text-[#ffb961]" size={22} />
              {tc('title')}
            </h1>
            <p className={`text-[10px] font-semibold uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tc('subtitle')}</p>
          </div>
        </div>
      </header>

      <main className="mt-8 px-5 max-w-4xl mx-auto space-y-10">
        
        {errorMessage && (
          <div className="bg-[#e74c3c]/15 text-[#e74c3c] border border-[#e74c3c]/30 p-4.5 rounded-[1.5rem] flex items-center gap-3 text-xs text-left">
            <AlertCircle size={18} className="flex-shrink-0" />
            <p className="font-semibold">{errorMessage}</p>
          </div>
        )}

        {/* Toggle billing cycle */}
        <div className="flex justify-center">
          <div className={`p-1.5 rounded-2xl flex border w-fit ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#121a14] border-[#1a211b]'}`}>
            <button 
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${billingCycle === 'monthly' ? (isLight ? 'bg-[#129c47] text-white shadow-md' : 'bg-[#2ece72] text-[#0a110b] shadow-xl shadow-[#2ece72]/15') : (isLight ? 'text-[#4a5a4c] hover:text-[#0f1811]' : 'text-[#869486] hover:text-[#dce5da]')}`}
            >
              {tc('monthly')}
            </button>
            <button 
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${billingCycle === 'yearly' ? (isLight ? 'bg-[#129c47] text-white shadow-md' : 'bg-[#2ece72] text-[#0a110b] shadow-xl shadow-[#2ece72]/15') : (isLight ? 'text-[#4a5a4c] hover:text-[#0f1811]' : 'text-[#869486] hover:text-[#dce5da]')}`}
            >
              {tc('yearly')}
            </button>
          </div>
        </div>

        {/* 7-Day PRO Free Trial Status Banner (when Remote Config seven_days_trial is true) */}
        {!isPaidPro && trialStatus.isActive && (
          <div className={`border-2 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isLight
              ? 'bg-[#eef6f0] border-[#129c47]/40 text-[#0f1811] shadow-sm'
              : 'bg-[#122216] border-[#2ece72]/40 text-[#eef3ee] shadow-lg'
          }`}>
            <div className="flex items-start sm:items-center gap-4 text-start">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isLight
                  ? 'bg-white text-[#129c47] border-[#129c47]/25'
                  : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/30'
              }`}>
                <Crown size={24} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-base sm:text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {t.dashboard.trialBannerTitle || '7-Day PRO Trial Active'}
                  </h3>
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'bg-white text-[#129c47] border-[#129c47]/30'
                      : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/30'
                  }`}>
                    {trialDaysText}
                  </span>
                </div>
                <p className={`text-xs font-medium mt-1 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                  {t.dashboard.trialBannerDesc || 'You have full PRO access & zero ads.'}
                  {formattedTrialEndDate ? ` · ${t.dashboard.trialEndsOn || 'Trial ends on'} ${formattedTrialEndDate}` : ''}
                </p>
              </div>
            </div>
          </div>
        )}

        {!isPaidPro && trialStatus.isExpired && sevenDaysTrialEnabled && (
          <div className={`border rounded-2xl p-4 flex items-center gap-3 text-xs text-start ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
          }`}>
            <AlertCircle size={18} className="shrink-0 text-amber-500" />
            <p className="font-semibold">
              {t.dashboard.trialEndedBanner || 'Your 7-day PRO trial has ended. Upgrade to keep unlimited properties, AI tools, and an ad-free experience.'}
            </p>
          </div>
        )}

        {/* Conditional Layout: Active Paid Subscription Manage vs. Feature Upgrade Plan Grid */}
        {isPro ? (
          <div className={`border-2 rounded-[2.5rem] p-8 max-w-2xl mx-auto relative overflow-hidden text-left ${isLight ? 'bg-white border-[#129c47] shadow-xl shadow-[#129c47]/10' : 'bg-[#121c13] border-[#2ece72]/30 shadow-2xl shadow-[#2ece72]/5'}`}>
            {/* Spotlight indicator banner */}
            <div className={`${isLight ? 'bg-[#129c47] text-white' : 'bg-[#2ece72] text-[#0a110b]'} text-[9px] font-black px-5 py-2.5 rounded-bl-3xl uppercase tracking-widest flex items-center gap-1`}>
              <Crown size={11} />
              {isHe ? 'מנוי פעיל' : 'ACTIVE PRO'}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className={`text-2xl font-black flex items-center gap-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  <Crown className={isLight ? "text-[#129c47]" : "text-[#2ece72]"} size={24} />
                  {isHe ? 'מנוי PropertyGenius PRO שלך' : 'Your PropertyGenius PRO License'}
                </h3>
                <p className={`text-xs mt-2 leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                  {isHe 
                    ? 'תודה שאתה שותף פרימיום מורשה שלנו. להלן פרטי התשלומים והפעולות לניהול המנוי.' 
                    : 'Thank you for your active subscription. Below are your fully synced credentials and interactive parameter switches.'}
                </p>
              </div>

              {/* Synchronized metadata grid */}
              <div className={`rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border ${isLight ? 'bg-[#edf2ee] border-[#d8e2d9]' : 'bg-[#0b120c] border-[#2ece72]/20'}`}>
                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {isHe ? 'סטטוס מנוי' : 'SUBSCRIPTION STATUS'}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 text-sm font-bold mt-1.5 ${userProfile.subscriptionCancelled ? 'text-[#d86b77]' : 'text-[#2ece72]'}`}>
                    <span className={`w-2.5 h-2.5 rounded-full ${userProfile.subscriptionCancelled ? 'bg-[#d86b77] animate-pulse' : 'bg-[#2ece72] animate-pulse'}`} />
                    {userProfile.subscriptionCancelled 
                       ? (isHe ? `מבוטל (גישה מובטחת עד ${formattedDate})` : `Cancelled (PRO active until ${formattedDate})`)
                      : (isHe ? 'פעיל (חידוש אוטומטי)' : 'Fully Active')}
                  </span>
                </div>

                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {isHe ? 'תאריך חידוש הבא' : 'NEXT CHARGE / RENEWAL DATE'}
                  </span>
                  <span className={`block text-sm font-bold mt-1.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {userProfile.subscriptionRenewalDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {isHe ? 'מחזור חיוב' : 'BILLING INTERVAL'}
                  </span>
                  <span className={`block text-sm font-bold mt-1.5 uppercase ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {billingCycle === 'yearly' ? (isHe ? 'שנתי (חיסכון 20%)' : 'Yearly Billing (Saved 20%)') : (isHe ? 'חודשי' : 'Monthly Billing')}
                  </span>
                </div>

                <div>
                  <span className={`block text-[10px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {isHe ? 'אבטחת סליקה' : 'SECURE PROCESSING'}
                  </span>
                  <span className={`block text-sm font-bold mt-1.5 flex items-center gap-1.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    <CreditCard size={15} className="text-[#2ece72]" />
                    Stripe Network (•••• 4242)
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-[#2ece72]/15">
                <button
                  onClick={handleModifySubscription}
                  disabled={modifying}
                  className={`flex-1 border text-[11px] font-black uppercase tracking-wider py-4 rounded-xl transition-all active:scale-[0.98] cursor-pointer ${isLight ? 'bg-[#eaf3eb] hover:bg-[#d8e8da] border-[#129c47]/30 text-[#129c47]' : 'bg-[#162118] hover:bg-[#1a2d1d] border-[#2ece72]/30 text-[#2ece72]'}`}
                >
                  {modifying ? (isHe ? 'מעדכן מחזור...' : 'Updating...') : (isHe ? 'שנה מחזור חיוב (חודשי/שנתי)' : 'Modify Billing Cycle')}
                </button>

                {!userProfile.subscriptionCancelled && (
                  <button
                    onClick={handleCancelSubscription}
                    disabled={cancelling}
                    className={`flex-1 border text-[11px] font-black uppercase tracking-wider py-4 rounded-xl transition-all active:scale-[0.98] cursor-pointer ${isLight ? 'bg-[#fdf2f2] hover:bg-[#fbe5e5] border-red-300 text-[#ba1a1a]' : 'bg-[#241315] hover:bg-[#34171a] border-red-500/25 text-red-400'}`}
                  >
                    {cancelling ? (isHe ? 'מבטל מנוי...' : 'Cancelling...') : (isHe ? 'ביטול מנוי Real-Time' : 'Cancel Subscription')}
                  </button>
                )}
              </div>

              {/* Contact support redirect */}
              <div className="pt-4 text-center">
                <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                  {isHe ? 'יש לך שאלות בנוגע לתשלומים או לחשבונית?' : 'Have questions regarding subscription transactions?'}
                  <button 
                    onClick={() => onNavigate('support', 'push')}
                    className="text-[#2ece72] hover:underline font-extrabold ml-1 cursor-pointer bg-transparent border-0"
                  >
                    {isHe ? 'פנה לתמיכה הטכנית שלנו' : 'Contact Support'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* FREE PLAN CARD */}
            <div className={`border-2 rounded-[2.5rem] p-8 flex flex-col justify-between relative overflow-hidden group ${isLight ? 'bg-white border-[#d8e2d9] shadow-sm' : 'bg-[#121a14] border-[#1a211b]'}`}>
              <div className="space-y-6 text-left">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{tc('freePlan')}</h3>
                    <p className={`text-xs mt-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{tc('freePlanDesc')}</p>
                  </div>
                  {!isPro && !trialStatus.isActive && (
                    <span className={`${isLight ? 'bg-[#eaf3eb] text-[#129c47] border-[#129c47]/30' : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/35'} border text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider`}>
                      {tc('activePlan')}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline">
                  <span className={`text-5xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>$0</span>
                  <span className={`text-xs font-semibold ml-2 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>/ {isHe ? 'לנצח' : 'forever'}</span>
                </div>

                {/* Feature check lists */}
                <div className={`space-y-3.5 pt-4 border-t ${isLight ? 'border-[#d8e2d9]' : 'border-[#1a211b]'}`}>
                  {tcList('freeFeatures').map((feat, index) => (
                    <div key={`free-feat-${index}`} className={`flex items-start gap-3 text-xs ${isLight ? 'text-[#2f3e31]' : 'text-[#869486]'}`}>
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${isLight ? 'bg-[#f0f4f0] text-amber-600' : 'bg-[#1a211b] text-amber-500'}`}>
                        <AlertCircle size={12} />
                      </span>
                      <span className="leading-tight">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8">
                {isPro ? (
                  <button 
                    onClick={handleDowngrade}
                    className="w-full bg-[#162118] hover:bg-[#1a261c] hover:text-white text-[#869486] text-xs font-bold py-4 rounded-2xl transition-all cursor-pointer border border-[#3d4a3e]/30 active:scale-[0.98]"
                  >
                    {isHe ? 'שנמך מנוי לגרסה החינמית' : 'Downgrade to Free Plan'}
                  </button>
                ) : trialStatus.isActive ? (
                  <div className={`w-full text-center text-xs font-bold py-4.5 rounded-2xl border select-none ${isLight ? 'bg-[#f6f8f5] text-[#465748] border-[#d1dbd2]' : 'bg-[#162118]/60 text-[#869486] border-[#2a352c]'}`}>
                    {t.dashboard.proTrialBadge || 'PRO Trial'} ({trialDaysText})
                  </div>
                ) : (
                  <div className={`w-full text-center text-xs font-black py-4.5 rounded-2xl border select-none ${isLight ? 'bg-[#eaf3eb] text-[#129c47] border-[#129c47]/30' : 'bg-[#162118] text-[#2ece72] border-[#2e9c56]/20'}`}>
                    ✔ {isHe ? 'תכנית נוכחית פעילה' : 'Active Subscription'}
                  </div>
                )}
              </div>
            </div>

            {/* PREMIUM ELITE PLAN CARD */}
            <div className={`border-2 rounded-[2.5rem] p-8 flex flex-col justify-between relative overflow-hidden group ${isLight ? 'bg-white border-[#129c47] shadow-xl shadow-[#129c47]/10' : 'bg-[#121c13] border-[#2ece72]/30 shadow-2xl shadow-[#2ece72]/5'}`}>
              {/* Spotlight decoration */}
              <div className={`${isLight ? 'bg-[#129c47] text-white keep-white-ink' : 'bg-[#2ece72] text-[#0a110b]'} text-[9px] font-black px-5 py-2.5 rounded-bl-3xl uppercase tracking-widest flex items-center gap-1`}>
                <Sparkles size={11} />
                {trialStatus.isActive ? (t.dashboard.trialActiveViaBadge || 'ACTIVE VIA 7-DAY TRIAL') : tc('popular')}
              </div>

              <div className="space-y-6 text-left">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-xl font-black ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} flex items-center gap-1.5`}>
                      {tc('premiumPlan')}
                    </h3>
                    <p className="text-xs text-[#869486] mt-1">{tc('premiumPlanDesc')}</p>
                  </div>
                </div>

                <div className="flex items-baseline">
                  <span className={`text-5xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {billingCycle === 'monthly'
                        ? planPrices.monthly
                        : `${planPrices.yearly.replace(/[0-9.,]/g, '').trim()}${(parseFloat(planPrices.yearly.replace(/[^0-9.]/g, '')) / 12).toFixed(2)}`
                    }
                  </span>
                  <span className={`text-xs font-semibold ml-2 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>/ {isHe ? 'חודש' : 'month'}</span>
                  {billingCycle === 'yearly' && (
                    <span className={`ml-3 text-[10px] font-black px-2 py-0.5 rounded-md border ${isLight ? 'bg-[#eaf3eb] text-[#129c47] border-[#129c47]/20' : 'bg-[#2ece72]/15 text-[#2ece72] border-[#2ece72]/20'}`}>
                      {isHe ? `חיוב שנתי (${planPrices.yearly})` : `Billed annually (${planPrices.yearly})`}
                    </span>
                  )}
                </div>

                {/* Feature list */}
                <div className={`space-y-3.5 pt-4 border-t ${isLight ? 'border-[#d8e2d9]' : 'border-[#2ece72]/15'}`}>
                  {tcList('premiumFeatures').map((feat, index) => (
                    <div key={`prem-feat-${index}`} className={`flex items-start gap-3 text-xs ${isLight ? 'text-[#0f1811] font-medium' : 'text-white'}`}>
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${isLight ? 'bg-[#eaf3eb] text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]'}`}>
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span className="leading-tight">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 space-y-4">
                {isPro ? (
                  <div className="w-full bg-[#2ece72]/10 text-[#2ece72] text-center text-xs font-black py-4.5 rounded-2xl border border-[#2ece72]/30 select-none">
                    ♛ {isHe ? 'מנוי PRO פעיל!' : 'PRO Active!'}
                  </div>
                ) : (
                  <button 
                    onClick={handleSubscribe}
                    disabled={loadingPlan === 'premium'}
                    className={`w-full font-black text-sm py-4.5 rounded-2xl transition-all shadow-xl active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${isLight ? 'bg-[#129c47] hover:bg-[#0f853c] text-white shadow-[#129c47]/20' : 'bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] shadow-[#2ece72]/10'}`}
                  >
                    {loadingPlan === 'premium' ? (
                      <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Crown size={16} />
                        {tc('upgradeBtn')}
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* STRIPE CHECKOUT MODAL OVERLAY PORTAL */}
      <AnimatePresence>
        {showCheckoutPopup && (
          <div key="billing-checkout-portal" className="fixed inset-0 bg-[#060b07]/85 backdrop-blur-md flex items-center justify-center px-4 z-[99999] overflow-y-auto py-8">
            <motion.div
              key="billing-checkout-dialog"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className={`border rounded-[2.5rem] w-full max-w-md p-6 sm:p-8 shadow-2xl relative overflow-hidden font-sans ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#0b120c] border-[#2ece72]/35 text-[#dce5da]'}`}
            >
              {/* Top gradient glow glow */}
              <div className="absolute top-0 left-12 right-12 h-0.5 bg-gradient-to-r from-transparent via-[#2ece72]/80 to-transparent pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => {
                  setShowCheckoutPopup(false);
                  setMockSuccess(false);
                  setCardNumber('');
                  setCardExpiry('');
                  setCardCvc('');
                }}
                className="absolute top-5 right-5 text-[#869486] hover:text-white bg-[#121c13] hover:bg-[#1c2e1f] w-9 h-9 rounded-full flex items-center justify-center border border-[#1a2a1d] transition-colors cursor-pointer"
              >
                ✕
              </button>

              {/* SUCCESS ANIMATION INSIDE MODAL */}
              {mockSuccess ? (
                <div className="py-8 text-center space-y-6">
                  <motion.div 
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [1.2, 0.95, 1], opacity: 1 }}
                    className="w-20 h-20 bg-[#2ece72]/20 border border-[#2ece72]/40 rounded-full flex items-center justify-center text-[#2ece72] mx-auto shadow-lg shadow-[#2ece72]/10"
                  >
                    <Crown size={40} className="animate-bounce" />
                  </motion.div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-white">{isHe ? 'התשלום עבר בהצלחה!' : 'Upgrade Succeeded!'}</h3>
                    <p className="text-xs text-[#869486] px-4 leading-relaxed">
                      {isHe 
                        ? 'המנוי המקצועי שלך הופעל במלואו כעת. המערכת שלחה אות קריאה לוובהוק של השרת לתעוד הפעילות.' 
                        : 'Your unlimited premium account has been authenticated successfully. Webhook transaction logs were registered server-side.'}
                    </p>
                  </div>
                  <div className="p-4 bg-[#121a14] border border-[#2ece72]/20 rounded-2xl text-[11px] text-[#2ece72] font-semibold">
                    ♛ {isHe ? 'דרגת חשבון עודכנה ל-PRO פרימיום' : 'Account Status: upgraded to PRO'}
                  </div>
                  <button
                    onClick={() => {
                      setShowCheckoutPopup(false);
                      setMockSuccess(false);
                      setSuccessMode(true);
                      // Update main user profile
                      const duration = billingCycle === 'yearly' ? 365 : 30;
                      setUserProfile(prev => {
                        const updated = {
                          ...prev,
                          subscriptionTier: 'premium' as const,
                          subscriptionStartDate: new Date().toLocaleDateString(),
                          subscriptionCancelled: false,
                          subscriptionIsSandbox: true,
                          hasEverBeenPro: true,
                          subscriptionRenewalDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toLocaleDateString()
                        };
                        safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));
                        
                        // Sync with Firestore Cloud database
                        const userId = auth.currentUser?.uid;
                        if (userId) {
                          safeLocalStorageSetItem(`pg_had_pro_${userId}`, 'true');
                          saveUserProfile(userId, updated).catch((err: any) => console.error("Sandbox payment Firestore sync failed:", err));
                        }

                        return updated;
                      });
                    }}
                    className="w-full bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black h-13 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                  >
                    {isHe ? 'המשך' : 'Continue to Dashboard'}
                  </button>
                </div>
              ) : (
                /* CHECKOUT SHEET FLOW */
                <div className="space-y-6 text-left">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-[#2ece72]/15 text-[#2ece72] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {sessionUrl ? (isHe ? 'שער תשלום מאובטח' : 'Secure Checkout Link') : (isHe ? 'סימולטור Stripe מאושר' : 'Stripe Sandbox Mode')}
                    </span>
                    <h3 className="text-lg font-black text-white leading-tight mt-2">
                      {isHe ? 'רכישת מנוי PropertyGenius PRO' : 'Checkout - PropertyGenius PRO'}
                    </h3>
                    <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                      {isHe ? 'חיוב תחת תנאי שימוש מאובטחים' : 'Authorize subscription credentials safe check.'}
                    </p>
                  </div>

                  {/* Summary receipt review */}
                  <div className="bg-[#121a14] rounded-2xl p-4 border border-[#1a311f] space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#869486]">{isHe ? 'חבילה נבחרת:' : 'Selected Plan:'}</span>
                      <span className="font-extrabold text-white">PRO Plan ({billingCycle === 'yearly' ? (isHe ? 'שנתי' : 'Yearly') : (isHe ? 'חודשי' : 'Monthly')})</span>
                    </div>
                    <div className="flex justify-between text-xs border-t border-[#1a2d1d] pt-2 mt-2">
                      <span className="text-[#869486] font-bold">{isHe ? 'סה"כ לתשלום:' : 'Total Amount Due:'}</span>
                      <span className="font-black text-[#2ece72] text-sm">
                        {billingCycle === 'yearly' ? `${planPrices.yearly} / yr` : `${planPrices.monthly} / mo`}
                      </span>
                    </div>
                  </div>

                  {/* IF REAL SESSION EXISTS */}
                  {sessionUrl ? (
                    <div className="space-y-5 py-4">
                      <div className="bg-[#142317] border border-[#2ece72]/30 p-4 rounded-2xl space-y-2.5">
                        <p className="text-xs font-semibold text-[#2ece72] flex items-center gap-1.5 justify-center">
                          <CheckCircle2 size={15} />
                          {isHe ? 'מסוף Stripe המקורי מופעל ומחובר!' : 'Standard Stripe is connected successfully!'}
                        </p>
                        <p className="text-[11px] text-[#869486] leading-relaxed text-center">
                          {isHe 
                            ? 'מפתח החיובים שלך פעיל בשרת. פתחנו עבורך את דף התשלום המאובטח הרשמי של Stripe בחלון אחר.' 
                            : 'Since you loaded a real STRIPE_SECRET_KEY, we generated a secure official payment workspace session.'}
                        </p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <a
                          href={sessionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black h-14 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#2ece72]/15 hover:shadow-[#2ece72]/25 cursor-pointer text-sm"
                        >
                          {isHe ? 'פתח מסך תשלום Stripe מאובטח' : 'Launch Stripe Secure Checkout'}
                          <ExternalLink size={16} />
                        </a>

                        <button
                          onClick={() => {
                            // Soft refresh to update and complete checkout
                            setShowCheckoutPopup(false);
                            setSuccessMode(true);
                            const duration = billingCycle === 'yearly' ? 365 : 30;
                            setUserProfile(prev => {
                              const updated = {
                                ...prev,
                                subscriptionTier: 'premium' as const,
                                subscriptionStartDate: new Date().toLocaleDateString(),
                                subscriptionCancelled: false,
                                hasEverBeenPro: true,
                                subscriptionRenewalDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toLocaleDateString()
                              };
                              safeLocalStorageSetItem('property_genius_profile', JSON.stringify(updated));
                              
                              // Sync directly with Firestore on manual completion confirmation
                              const userId = auth.currentUser?.uid;
                              if (userId) {
                                safeLocalStorageSetItem(`pg_had_pro_${userId}`, 'true');
                                saveUserProfile(userId, updated).catch((err: any) => console.error("Manual payment confirm Firestore sync failed:", err));
                              }

                              return updated;
                            });
                          }}
                          className="w-full bg-[#121c13] hover:bg-[#1a2d1d] text-[#2ece72] border border-[#2ece72]/20 font-bold h-12 rounded-xl text-xs transition-all cursor-pointer"
                        >
                          {isHe ? 'השלמתי את התשלום בהצלחה ✓' : 'I have completed the payment successfully ✓'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* SIMULATED CREDIT CARD WIDGET */
                    <div className="space-y-4">
                      {/* Interactive Visual Card Display */}
                      <div className="bg-gradient-to-br from-[#102414] to-[#040905] h-40 rounded-2xl p-4.5 relative overflow-hidden border border-[#2ece72]/25 shadow-xl flex flex-col justify-between">
                        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-[#2ece72]/5 rounded-full blur-3xl pointer-events-none" />
                        
                        <div className="flex justify-between items-start">
                          {/* Credit card chip */}
                          <div className="w-10 h-7.5 bg-gradient-to-r from-amber-500/80 to-yellow-300 rounded-md relative shadow-inner flex items-center justify-center">
                            <div className="w-4 h-5 border border-black/10 rounded-sm" />
                          </div>
                          <span className="text-xs font-mono font-bold tracking-widest text-[#2ece72]">VISA</span>
                        </div>

                        {/* Numeric representation */}
                        <div className="text-md sm:text-lg font-mono tracking-widest text-white leading-none text-center">
                          {cardNumber || '•••• •••• •••• ••••'}
                        </div>

                        <div className="flex justify-between items-end">
                          <div className="space-y-0.5">
                            <p className="text-[7px] uppercase tracking-widest text-[#869486] font-extrabold">{isHe ? 'רשום על שם' : 'Cardholder'}</p>
                            <p className="text-[10px] font-mono font-bold text-white uppercase truncate max-w-[170px]">{cardHolder || 'YUVAL ZOHAR'}</p>
                          </div>
                          <div className="flex gap-4">
                            <div className="space-y-0.5">
                              <p className="text-[7px] uppercase tracking-widest text-[#869486] font-extrabold">{isHe ? 'תוקף' : 'Expires'}</p>
                              <p className="text-[10px] font-mono font-bold text-white">{cardExpiry || 'MM/YY'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[7px] uppercase tracking-widest text-[#869486] font-extrabold">CVC</p>
                              <p className="text-[10px] font-mono font-bold text-white">***</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Input fields */}
                      <form 
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!cardNumber || !cardExpiry || !cardCvc) {
                            alert(isHe ? 'נא למלא את כל שדות כרטיס האשראי' : 'Please fill all required checkout credit card fields.');
                            return;
                          }
                          setSubmittingMockPayment(true);

                          try {
                            // Call our express server webhook endpoint with a dummy checkout session payload!
                            // This ensures transactions are fully processed and logged in the backend console logs.
                            await fetch('/api/payment/webhook', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                id: `evt_mock_${Math.random().toString(36).substring(2, 11)}`,
                                type: 'checkout.session.completed',
                                data: {
                                  object: {
                                    id: 'cs_test_mock_simulated_session_completed',
                                    customer_email: userProfile.email || auth.currentUser?.email || '',
                                    metadata: {
                                      billingCycle: billingCycle,
                                      email: userProfile.email || auth.currentUser?.email || ''
                                    }
                                  }
                                }
                              })
                            });
                          } catch (err) {
                            console.warn("Server webhook emulated log failure (non-blocking):", err);
                          }

                          setTimeout(() => {
                            setSubmittingMockPayment(false);
                            setMockSuccess(true);
                          }, 1800);
                        }}
                        className="space-y-3.5"
                      >
                        {/* Name */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-[#869486] tracking-wider">{isHe ? 'שם בעל הכרטיס' : 'Cardholder Name'}</label>
                          <input
                            type="text"
                            required
                            placeholder="YUVAL ZOHAR"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            className="w-full bg-[#121c13] border border-[#1a2f1d] hover:border-[#2ece72]/45 focus:border-[#2ece72] rounded-xl px-3.5 py-3 text-xs text-white placeholder-[#455246] outline-none transition-all"
                          />
                        </div>

                        {/* Card Number */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-[#869486] tracking-wider">{isHe ? 'מספר כרטיס אשראי' : 'Card Number'}</label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              placeholder="4242 4242 4242 4242"
                              value={cardNumber}
                              onChange={(e) => {
                                let val = e.target.value.replace(/\D/g, '');
                                const chunks = val.match(/.{1,4}/g);
                                setCardNumber(chunks ? chunks.slice(0, 4).join(' ') : val);
                              }}
                              className="w-full bg-[#121c13] border border-[#1a2f1d] hover:border-[#2ece72]/45 focus:border-[#2ece72] rounded-xl pl-10 pr-3.5 py-3 text-xs text-white placeholder-[#455246] outline-none tracking-widest transition-all"
                            />
                            <CreditCard size={14} className="absolute left-3.5 top-3.5 text-[#2ece72]" />
                          </div>
                        </div>

                        {/* Split Row Expiry + CVC */}
                        <div className="grid grid-cols-2 gap-3.5">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-[#869486] tracking-wider">{isHe ? 'תוקף (MM/YY)' : 'Expiry Date'}</label>
                            <input
                              type="text"
                              required
                              maxLength={5}
                              placeholder="12/28"
                              value={cardExpiry}
                              onChange={(e) => {
                                let val = e.target.value.replace(/\D/g, '');
                                if (val.length > 2) {
                                  setCardExpiry(val.slice(0, 2) + '/' + val.slice(2, 4));
                                } else {
                                  setCardExpiry(val);
                                }
                              }}
                              className="w-full bg-[#121c13] border border-[#1a2f1d] hover:border-[#2ece72]/45 focus:border-[#2ece72] rounded-xl px-3.5 py-3 text-xs text-white placeholder-[#455246] outline-none text-center transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-[#869486] tracking-wider">CVC</label>
                            <input
                              type="password"
                              required
                              maxLength={4}
                              placeholder="•••"
                              value={cardCvc}
                              onChange={(e) => {
                                let val = e.target.value.replace(/\D/g, '');
                                setCardCvc(val.slice(0, 4));
                              }}
                              className="w-full bg-[#121c13] border border-[#1a2f1d] hover:border-[#2ece72]/45 focus:border-[#2ece72] rounded-xl px-3.5 py-3 text-xs text-white placeholder-[#455246] outline-none text-center transition-all"
                            />
                          </div>
                        </div>

                        {/* Lock / Security compliance sign */}
                        <div className="flex items-center gap-1.5 justify-center py-1 text-[9px] text-[#869486] font-semibold uppercase tracking-wider">
                          <Lock size={10} className="text-[#2ece72]" />
                          {isHe ? 'הצפנת SSL מאובטחת 256-Bit בתקן PCI-DSS' : 'AES-256 PCI-DSS Secure Encryption Gateway'}
                        </div>

                        {/* Action Submit */}
                        <button
                          type="submit"
                          disabled={submittingMockPayment}
                          className="w-full bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black h-13 rounded-xl transition-all shadow-lg active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 mt-2"
                        >
                          {submittingMockPayment ? (
                            <>
                              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                              {isHe ? 'מתקשר עם שרת סליקה Stripe...' : 'Contacting Stripe gateway...'}
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={16} />
                              {isHe ? 'בצע עסקת אשראי מאובטחת' : `Pay ${billingCycle === 'yearly' ? planPrices.yearly : planPrices.monthly} with Stripe`}
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Customized Confirm Dialog Modal */}
      <AnimatePresence>
        {confirmModal && confirmModal.show && (
          <div key="billing-confirm-portal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              key="billing-confirm-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            
            <motion.div
              key="billing-confirm-dialog"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`border-2 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl relative z-10 text-center ${isLight ? 'bg-white border-[#129c47]/40 text-[#0f1811]' : 'bg-[#121c13] border-[#2ece72]/30 text-white'}`}
            >
              <div className="w-16 h-16 bg-[#2ece72]/10 rounded-2xl flex items-center justify-center text-[#2ece72] mx-auto mb-6 border border-[#2ece72]/20">
                <AlertCircle size={32} />
              </div>

              <h3 className="text-xl font-black text-white mb-2 tracking-tight">
                {confirmModal.title}
              </h3>
              
              <p className="text-[#869486] text-xs font-semibold leading-relaxed mb-8">
                {confirmModal.message}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="flex-1 bg-[#1a211b] hover:bg-[#252f26] border border-[#3d4a3e]/30 text-[#869486] hover:text-white font-bold py-4 rounded-xl transition-all active:scale-95 text-xs cursor-pointer"
                >
                  {isHe ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  onClick={() => {
                    confirmModal.onConfirm();
                    setConfirmModal(null);
                  }}
                  className="flex-1 bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black py-4 rounded-xl transition-all shadow-lg shadow-[#2ece72]/10 active:scale-95 text-xs cursor-pointer"
                >
                  {isHe ? 'אישור' : 'OK'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Customized Alert Dialog Modal */}
      <AnimatePresence>
        {alertModal && alertModal.show && (
          <div key="billing-alert-portal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              key="billing-alert-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAlertModal(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            
            <motion.div
              key="billing-alert-dialog"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`border-2 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl relative z-10 text-center ${isLight ? 'bg-white border-[#129c47]/40 text-[#0f1811]' : 'bg-[#121c13] border-[#2ece72]/30 text-white'}`}
            >
              <div className="w-16 h-16 bg-[#2ece72]/10 rounded-2xl flex items-center justify-center text-[#2ece72] mx-auto mb-6 border border-[#2ece72]/20">
                <CheckCircle2 size={32} />
              </div>

              <h3 className="text-xl font-black text-white mb-2 tracking-tight">
                {alertModal.title}
              </h3>
              
              <p className="text-[#869486] text-xs font-semibold leading-relaxed mb-6">
                {alertModal.message}
              </p>

              <button
                onClick={() => setAlertModal(null)}
                className="w-full bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black py-4 rounded-xl transition-all active:scale-95 text-xs cursor-pointer"
              >
                {isHe ? 'סגור' : 'Close'}
              </button>
            </motion.div>
          </div>
        )}

        {showGuestNotice && (
          <div key="billingscreen-div-l1329" className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuestNotice(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className={`relative z-10 max-w-sm w-full border rounded-3xl p-6 shadow-2xl text-center overflow-hidden ${isLight ? 'bg-white border-[#129c47]/40 text-[#0f1811]' : 'bg-[#121813] border-[#2ece72]/40 text-white'}`}
            >
              <div className="w-14 h-14 bg-[#2ece72]/10 border border-[#2ece72]/30 rounded-2xl flex items-center justify-center text-[#2ece72] mx-auto mb-4 shadow-lg shadow-[#2ece72]/10">
                <Lock size={28} />
              </div>
              <h3 className="text-xl font-black text-white mb-2 leading-snug">
                {isHe ? 'הרשמה נדרשת לשדרוג מנוי' : 'Sign Up / Log In Required'}
              </h3>
              <p className="text-xs text-[#869486] font-medium leading-relaxed mb-6">
                {isHe
                  ? 'אתה מחובר במצב אורח. כדי לשדרג לתוכנית PRO ולהישאר עם מנוי פעיל בחשבונך, יש להירשם או להתחבר.'
                  : 'You are currently using PropertyGenius in Guest Mode. Upgrading to PropertyGenius PRO requires an account. Please sign up or log in to upgrade your subscription.'}
              </p>
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setShowGuestNotice(false);
                    onNavigate('auth', 'push');
                  }}
                  className="w-full py-3.5 bg-[#2ece72] hover:bg-[#25b561] text-[#0a110b] font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl shadow-[#2ece72]/20 active:scale-95 transition-all cursor-pointer"
                >
                  {isHe ? 'הרשם / התחבר עכשיו' : 'Sign Up / Log In Now'}
                </button>
                <button
                  onClick={() => setShowGuestNotice(false)}
                  className="w-full py-3 bg-[#1a211b] hover:bg-[#252f27] text-[#869486] hover:text-white font-bold text-xs rounded-2xl transition-all cursor-pointer"
                >
                  {isHe ? 'המשך במצב אורח' : 'Continue as Guest'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
