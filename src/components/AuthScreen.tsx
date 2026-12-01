import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Mail, Eye, EyeOff, 
  AlertCircle, Check, Fingerprint, BrainCircuit, Compass, ChevronDown
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithApple,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail, 
  signInAsGuest,
  logAnalyticsEvent 
} from '../lib/firebase';
import { Property, Screen, TransitionDirection, UserProfile } from '../types';
import { AppWordmark } from './AppLogo';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { useWelcomeHeroHeadline, usePrimaryCtaText } from '../lib/remoteConfig';
import { checkAndSendNewUserWelcomeEmail } from '../lib/firestoreService';
import { GoogleIcon, AppleIcon } from './SocialIcons';
import { AuthFeatureSlider } from './AuthFeatureSlider';
import { SignUpOnboardingWizard } from './SignUpOnboardingWizard';

export interface AuthScreenProps {
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  onAuthenticated: () => void;
  isSignUpWizardActive?: boolean;
  onboardingHandoffToken?: string | null;
  onStartSignUpWizard?: () => void;
  onExitSignUpWizard?: () => void;
  onBeginOnboardingAuth?: () => void;
  onSaveOnboardingProperty?: (property: Property, userId?: string) => Promise<void> | void;
  onCompleteOnboarding?: () => void;
  userProfile?: UserProfile;
  setUserProfile?: React.Dispatch<React.SetStateAction<UserProfile>>;
  setIntegrationsTrigger?: React.Dispatch<React.SetStateAction<number>>;
}

export function AuthScreen({
  onNavigate,
  onAuthenticated,
  isSignUpWizardActive = false,
  onboardingHandoffToken = null,
  onStartSignUpWizard,
  onExitSignUpWizard,
  onBeginOnboardingAuth,
  onSaveOnboardingProperty,
  onCompleteOnboarding,
  userProfile,
  setUserProfile,
  setIntegrationsTrigger,
}: AuthScreenProps) {
  const { t, language, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const [isMobileInfoOpen, setIsMobileInfoOpen] = useState(false);

  const hasPreviousSession = useMemo(() => {
    return safeLocalStorageGetItem('pg_has_previous_session') === 'true';
  }, []);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isIframeBlocked, setIsIframeBlocked] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Wire Remote Config A/B experiment keys (Task 1.4)
  const remoteHeadline = useWelcomeHeroHeadline(
    t.auth.benefitHeadline || 'Plan, Renovate & Rent - All in one place'
  );
  const remotePrimaryCta = usePrimaryCtaText(t.auth.signUp || 'Get Started Free');

  // Use localized headline for non-English unless remote config explicitly customized it,
  // and use remoteHeadline directly in English for clean A/B testing
  const heroHeadline = language === 'en'
    ? remoteHeadline
    : (t.auth.benefitHeadline || remoteHeadline);

  const primarySignupLabel = language === 'en'
    ? remotePrimaryCta
    : (t.auth.signUp || remotePrimaryCta);

  // Platform-aware social sign-in visibility (Task 1.6):
  // Show Apple on iOS & Safari; show Google on Android & other browsers. Hide the other one.
  const socialPlatform = useMemo<'apple' | 'google'>(() => {
    if (typeof navigator === 'undefined') return 'google';
    const ua = navigator.userAgent || '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/i.test(ua);
    if (isIOS || isSafari) return 'apple';
    return 'google';
  }, []);

  const [canUseBiometrics, setCanUseBiometrics] = useState(false);
  const [showBiometricOverlay, setShowBiometricOverlay] = useState(false);
  const [biometricScanStatus, setBiometricScanStatus] = useState<'scanning' | 'success' | 'error'>('scanning');

  useEffect(() => {
    setCanUseBiometrics(false);
  }, []);

  const validateEmail = (emailVal: string) => {
    return String(emailVal)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Simplified 8-character password rule + visual strength meter (Task 1.3)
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
      pass.length === 0 ? 'none' :
      !minLength ? 'weak' :
      score <= 1 ? 'fair' :
      score === 2 ? 'good' : 'strong';

    return {
      minLength,
      hasLetter,
      hasNumberOrSymbol,
      hasInput: pass.length > 0,
      score,
      level,
    };
  }, [password]);

  const isButtonDisabled = useMemo(() => {
    if (isAuthLoading) return true;
    if (mode === 'signup') {
      return !passwordEval.minLength;
    }
    return false;
  }, [isAuthLoading, mode, passwordEval.minLength]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setError(null);

    if (!validateEmail(email)) {
      setError(t.auth.invalidEmail);
      setIsAuthLoading(false);
      return;
    }

    try {
      if (mode === 'login') {
        const result = await signInWithEmailAndPassword(auth, email, password);
        if (result && result.user) {
          logAnalyticsEvent('login', { method: 'email' });
          safeLocalStorageSetItem('pg_has_previous_session', 'true');
          safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');
          onAuthenticated();
        }
      } else {
        if (!passwordEval.minLength) {
          setError(t.auth.errorMinChars || 'Password must be at least 8 characters long.');
          setIsAuthLoading(false);
          return;
        }

        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (result && result.user) {
          logAnalyticsEvent('sign_up', { method: 'email' });
          safeLocalStorageSetItem('pg_has_previous_session', 'true');
          safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');
          safeLocalStorageSetItem(`pg_just_signed_up_${result.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_new_user_tour_pending_${result.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_eligible_for_android_promo_${result.user.uid}`, 'true');

          checkAndSendNewUserWelcomeEmail(result.user.uid, result.user.email || email).catch((emailErr) => {
            console.warn("Notice checking/sending welcome email on new user signup:", emailErr);
          });

          onAuthenticated();
        }
      }
    } catch (err: any) {
      logAnalyticsEvent('auth_failed', { mode, error_code: err?.code || 'unknown' });
      const errCode = err?.code || '';
      let errorMsg = err?.message || t.auth.errorInvalidCreds || 'Authentication failed. Please check your credentials.';
      if (errCode === 'auth/invalid-credential' || errCode === 'auth/wrong-password' || errCode === 'auth/user-not-found' || errorMsg.includes('INVALID_LOGIN_CREDENTIALS')) {
        errorMsg = t.auth.errorInvalidCreds || 'Invalid email or password. If you do not have an account yet, create one below.';
      } else if (errCode === 'auth/email-already-in-use') {
        errorMsg = t.auth.errorEmailInUse || 'This email address is already registered. Please sign in instead.';
      } else if (errCode === 'auth/weak-password') {
        errorMsg = t.auth.errorWeakPassword || 'Please choose a stronger password with at least 8 characters.';
      } else if (errCode === 'auth/invalid-email') {
        errorMsg = t.auth.invalidEmail;
      }
      setError(errorMsg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Task 1.8: Never send email PII to analytics on password reset
  const handleResetPassword = async () => {
    if (!validateEmail(resetEmail)) {
      setResetStatus({ type: 'error', message: t.auth.invalidEmail });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      logAnalyticsEvent('password_reset_requested', { method: 'email' });
      setResetStatus({ type: 'success', message: t.auth.recoverSuccess || 'Reset instructions have been sent to your email.' });
    } catch (err: any) {
      logAnalyticsEvent('password_reset_failed', { error_code: err?.code || 'unknown' });
      setResetStatus({ type: 'error', message: err?.message || t.auth.recoverFailed || 'Failed to send password reset email.' });
    }
  };

  const handleGoogleSignIn = async () => {
    setIsAuthLoading(true);
    setError(null);
    setIsIframeBlocked(false);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res) {
        safeLocalStorageSetItem('pg_has_previous_session', 'true');
        safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');

        const creationTime = res.user?.metadata?.creationTime ? new Date(res.user.metadata.creationTime).getTime() : 0;
        const lastSignIn = res.user?.metadata?.lastSignInTime ? new Date(res.user.metadata.lastSignInTime).getTime() : 0;
        const isNewGoogleUser = Boolean(res.user?.uid) && Math.abs(creationTime - lastSignIn) < 15000;

        if (isNewGoogleUser) {
          logAnalyticsEvent('sign_up', { method: 'google' });
        } else {
          logAnalyticsEvent('login', { method: 'google' });
        }

        if (isNewGoogleUser && res.user?.uid && res.user?.email) {
          safeLocalStorageSetItem(`pg_just_signed_up_${res.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_new_user_tour_pending_${res.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_eligible_for_android_promo_${res.user.uid}`, 'true');

          checkAndSendNewUserWelcomeEmail(res.user.uid, res.user.email).catch((emailErr) => {
            console.warn("Notice checking/sending welcome email on new Google registration:", emailErr);
          });
        }

        onAuthenticated();
      }
    } catch (err: any) {
      const isCancellation = 
        err?.message?.toLowerCase().includes('cancelled') ||
        err?.message?.toLowerCase().includes('canceled') ||
        err?.message?.toLowerCase().includes('popup-closed-by-user') ||
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request';

      if (isCancellation) {
        setError(null);
        return;
      }

      if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        logAnalyticsEvent('auth_failed', { mode: 'google_popup', error_code: 'auth/unauthorized-domain' });
        setError(
          `Domain "${host}" is not authorized for Google Sign-In in Firebase Console (Authentication → Settings → Authorized domains). Add this domain or sign in with Email.`
        );
        return;
      }

      const isIframe =
        err?.isIframeBlocked ||
        err?.code === 'auth/iframe-popup-blocked' ||
        err?.code === 'auth/popup-blocked' ||
        err?.message?.toLowerCase().includes('iframe') ||
        err?.message?.toLowerCase().includes('popup sign-in blocked');

      if (isIframe) {
        setIsIframeBlocked(true);
        logAnalyticsEvent('auth_iframe_notice', { mode: 'google_popup' });
        setError(t.auth.errorGoogleIframe || 'Google Sign-In popup is restricted inside the preview frame. Open in a new tab or continue with Email or Guest.');
      } else {
        logAnalyticsEvent('auth_failed', { mode: 'google_popup', error_code: err?.code || 'unknown' });
        setError(err?.message || 'Google Sign-In failed');
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setIsAuthLoading(true);
    setError(null);
    setIsIframeBlocked(false);
    try {
      const res = await signInWithApple();
      if (res) {
        safeLocalStorageSetItem('pg_has_previous_session', 'true');
        safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');

        const creationTime = res.user?.metadata?.creationTime ? new Date(res.user.metadata.creationTime).getTime() : 0;
        const lastSignIn = res.user?.metadata?.lastSignInTime ? new Date(res.user.metadata.lastSignInTime).getTime() : 0;
        const isNewAppleUser = Boolean(res.user?.uid) && Math.abs(creationTime - lastSignIn) < 15000;

        if (isNewAppleUser) {
          logAnalyticsEvent('sign_up', { method: 'apple' });
        } else {
          logAnalyticsEvent('login', { method: 'apple' });
        }

        if (isNewAppleUser && res.user?.uid && res.user?.email) {
          safeLocalStorageSetItem(`pg_just_signed_up_${res.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_new_user_tour_pending_${res.user.uid}`, 'true');
          safeLocalStorageSetItem(`pg_eligible_for_android_promo_${res.user.uid}`, 'true');

          checkAndSendNewUserWelcomeEmail(res.user.uid, res.user.email).catch((emailErr) => {
            console.warn("Notice checking/sending welcome email on new Apple registration:", emailErr);
          });
        }

        onAuthenticated();
      }
    } catch (err: any) {
      const isCancellation = 
        err?.message?.toLowerCase().includes('cancelled') ||
        err?.message?.toLowerCase().includes('canceled') ||
        err?.message?.toLowerCase().includes('popup-closed-by-user') ||
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/user-cancelled';

      if (isCancellation) {
        setError(null);
        return;
      }

      setIsIframeBlocked(false);
      logAnalyticsEvent('auth_failed', { mode: 'apple_popup', error_code: err?.code || 'unknown' });
      setError(t.auth.errorAppleFailed || 'Failed to sign in with Apple. Please try again.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleBiometricSignIn = async () => {
    setError(null);
    setIsAuthLoading(true);
    setShowBiometricOverlay(true);
    setBiometricScanStatus('scanning');

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([100, 50, 100]);
      } catch (e) {}
    }

    setTimeout(() => {
      setBiometricScanStatus('success');
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(150);
        } catch (e) {}
      }
      safeLocalStorageSetItem('pg_has_previous_session', 'true');
      safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');
      
      setTimeout(() => {
        setShowBiometricOverlay(false);
        setIsAuthLoading(false);
        logAnalyticsEvent('login', { method: 'biometric' });
        onAuthenticated();
      }, 1000);
    }, 1200);
  };

  const handleGuestSignIn = async () => {
    setIsAuthLoading(true);
    setError(null);
    try {
      safeLocalStorageRemoveItem('demo_property_deleted_guest');
      await signInAsGuest();
      logAnalyticsEvent('login', { method: 'guest' });
      safeLocalStorageSetItem('property_genius_biometric_setup_complete', 'true');
      safeLocalStorageSetItem('pg_guest_tour_pending', 'true');
      onAuthenticated();
    } catch (err: any) {
      console.warn("Guest sign in notice:", err);
      safeLocalStorageSetItem('pg_guest_tour_pending', 'true');
      onAuthenticated();
    } finally {
      setIsAuthLoading(false);
    }
  };

  const strengthText =
    passwordEval.level === 'strong' ? (t.auth.strengthStrong || 'Strong') :
    passwordEval.level === 'good' ? (t.auth.strengthGood || 'Good') :
    passwordEval.level === 'fair' ? (t.auth.strengthFair || 'Fair') :
    (t.auth.strengthWeak || 'Weak');

  const strengthColor =
    passwordEval.level === 'strong' ? (isLight ? 'text-[#129c47]' : 'text-[#2ecc71]') :
    passwordEval.level === 'good' ? (isLight ? 'text-[#129c47]' : 'text-[#2ecc71]') :
    passwordEval.level === 'fair' ? (isLight ? 'text-[#9a5b00]' : 'text-[#f59e0b]') :
    (isLight ? 'text-[#b91c1c]' : 'text-[#fca5a5]');

  const strengthBarFill =
    passwordEval.level === 'strong' ? 'w-full bg-[#129c47]' :
    passwordEval.level === 'good' ? 'w-3/4 bg-[#129c47]' :
    passwordEval.level === 'fair' ? 'w-1/2 bg-[#d97706]' :
    passwordEval.level === 'weak' ? 'w-1/4 bg-[#b91c1c]' : 'w-0';

  const modeSubtitle = mode === 'signup'
    ? t.auth.createAccount
    : (hasPreviousSession ? t.auth.welcomeBack : (t.auth.signIn || 'Sign In'));

  if (isSignUpWizardActive) {
    return (
      <SignUpOnboardingWizard
        onBackToLogin={() => {
          setMode('login');
          setError(null);
          onExitSignUpWizard?.();
        }}
        onBeginOnboardingAuth={() => {
          onBeginOnboardingAuth?.();
        }}
        onSaveOnboardingProperty={async (property, userId) => {
          await onSaveOnboardingProperty?.(property, userId);
        }}
        onCompleteOnboarding={() => {
          if (onCompleteOnboarding) {
            onCompleteOnboarding();
          } else {
            onAuthenticated();
          }
        }}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        setIntegrationsTrigger={setIntegrationsTrigger}
        onboardingHandoffToken={onboardingHandoffToken}
      />
    );
  }

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`h-full overflow-y-auto no-scrollbar selection:bg-[#2ecc71]/30 ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#eef3ee]'}`}
    >
      <div className="min-h-full grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* Left Half (Start Side): Existing Sign-In / Sign-Up Implementation */}
        <div className="flex flex-col justify-center px-5 py-6 sm:py-8 lg:px-10 xl:px-14">
          <motion.div 
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full mx-auto space-y-5"
          >
          {/* Logo & Value Proposition (Tasks 1.1, 1.2, 1.4) */}
          <div className="flex flex-col items-center text-center">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 18 }}
              className="relative inline-flex items-center justify-center mb-3 select-none"
            >
              <div className="absolute inset-0 bg-[#2ecc71]/15 rounded-3xl filter blur-xl scale-110"></div>
              <AppWordmark height={44} className="relative z-10" />
            </motion.div>
            <h1 className="sr-only">KeyCollect</h1>
            <p className={`mt-2 text-base font-bold leading-snug max-w-sm ${isLight ? 'text-[#0f1811]' : 'text-[#eef3ee]'}`}>
              {heroHeadline}
            </p>
            <p className={`mt-1 text-xs font-semibold uppercase tracking-[0.14em] ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
              {modeSubtitle}
            </p>
          </div>

          {/* Auth Card */}
          <div className={`rounded-3xl p-5 sm:p-6 border shadow-xl relative overflow-hidden ${
            isLight
              ? 'bg-white border-[#d1dbd2]'
              : 'bg-[#1a211b] border-[#2a352c]'
          }`}>
            {/* Prominent Guest / Sample Portfolio Path visible on every platform (Task 1.5) */}
            <div className="relative z-10 mb-4">
              <button
                type="button"
                onClick={handleGuestSignIn}
                disabled={isAuthLoading}
                className={`w-full min-h-[48px] py-3 px-4 rounded-2xl flex items-center justify-center gap-2.5 text-sm font-bold transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 border ${
                  isLight
                    ? 'bg-[#eef6f0] hover:bg-[#e1efe5] border-[#129c47]/40 text-[#0f1811]'
                    : 'bg-[#132217] hover:bg-[#1a2e20] border-[#2ecc71]/40 text-[#eef3ee]'
                }`}
              >
                {isAuthLoading ? (
                  <div className="w-4 h-4 border-2 border-[#2ecc71] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Compass size={18} className={isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'} />
                    <span>{t.auth.continueAsGuest || 'Continue as Guest'}</span>
                  </>
                )}
              </button>
              <p className={`text-center text-xs mt-1.5 font-medium ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                {t.auth.guestPreviewHint || 'No account required — try with sample data'}
              </p>
            </div>

            {/* Platform-Aware Social Sign-In (Task 1.6) */}
            <div className="relative z-10 space-y-2.5 mb-4">
              {socialPlatform === 'google' ? (
                <button 
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isAuthLoading}
                  className={`w-full min-h-[48px] py-3 px-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-bold transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isLight 
                      ? 'bg-white border border-[#d1dbd2] hover:border-[#129c47] text-[#0f1811] shadow-sm hover:bg-[#f6f8f5]' 
                      : 'bg-[#0e150f] border border-[#2a352c] hover:border-[#2ecc71] text-[#eef3ee] hover:bg-[#121c15]'
                  }`}
                >
                  {isAuthLoading ? (
                    <div className="w-4 h-4 border-2 border-[#2ecc71] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <GoogleIcon size={18} />
                      <span>{t.auth.googleSignIn}</span>
                    </>
                  )}
                </button>
              ) : (
                <button 
                  type="button"
                  onClick={handleAppleSignIn}
                  disabled={isAuthLoading}
                  data-auth-apple="true"
                  style={{ color: '#ffffff' }}
                  className={`auth-apple-btn w-full min-h-[48px] py-3 px-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-bold transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isLight 
                      ? 'bg-black hover:bg-[#1a1a1a] text-white border border-black shadow-sm' 
                      : 'bg-[#0e150f] border border-[#2a352c] hover:border-white text-white hover:bg-[#121c15]'
                  }`}
                >
                  {isAuthLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <AppleIcon size={18} fill="#ffffff" style={{ color: '#ffffff', fill: '#ffffff' }} className="shrink-0" />
                      <span style={{ color: '#ffffff' }} className="text-white font-bold">{t.auth.appleSignIn}</span>
                    </>
                  )}
                </button>
              )}

              {/* Separator matching card background seamlessly (Task 1.7) */}
              <div className="relative my-4 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t ${isLight ? 'border-[#d1dbd2]' : 'border-[#2a352c]'}`} />
                </div>
                <div className={`relative px-3 text-xs font-bold uppercase tracking-wider ${
                  isLight ? 'bg-white text-[#465748]' : 'bg-[#1a211b] text-[#98a899]'
                }`}>
                  {t.auth.or}
                </div>
              </div>
            </div>

            {/* Credential (Email + Password) Form */}
            <form onSubmit={handleAuth} className="space-y-4 relative z-10">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className={`block text-xs font-bold uppercase tracking-wider ms-1 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                    {t.auth.email}
                  </label>
                  <div className="relative group">
                    <Mail className={`absolute start-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-[#465748] group-focus-within:text-[#129c47]' : 'text-[#869486] group-focus-within:text-[#2ecc71]'}`} size={18} />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className={`w-full min-h-[48px] rounded-2xl py-3 ps-12 pe-4 text-sm font-semibold focus:outline-none transition-all border ${
                        isLight
                          ? 'bg-white border-[#d1dbd2] focus:border-[#129c47] text-[#0f1811] placeholder:text-[#6b7d6e]'
                          : 'bg-[#0e150f] border-[#2a352c] focus:border-[#2ecc71] text-white placeholder:text-[#667768]'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={`block text-xs font-bold uppercase tracking-wider ms-1 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                    {t.auth.password}
                  </label>
                  <div className="relative group">
                    {/* Task 1.7: Lock icon instead of Zap */}
                    <Lock className={`absolute start-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-[#465748] group-focus-within:text-[#129c47]' : 'text-[#869486] group-focus-within:text-[#2ecc71]'}`} size={18} />
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full min-h-[48px] rounded-2xl py-3 ps-12 pe-12 text-sm font-semibold focus:outline-none transition-all border ${
                        isLight
                          ? 'bg-white border-[#d1dbd2] focus:border-[#129c47] text-[#0f1811] placeholder:text-[#6b7d6e]'
                          : 'bg-[#0e150f] border-[#2a352c] focus:border-[#2ecc71] text-white placeholder:text-[#667768]'
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? (t.auth.hidePassword || 'Hide password') : (t.auth.showPassword || 'Show password')}
                      className={`absolute end-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors focus:outline-none cursor-pointer ${
                        isLight ? 'text-[#465748] hover:text-[#129c47]' : 'text-[#98a899] hover:text-[#2ecc71]'
                      }`}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Live 8-char Password Checklist & Strength Meter (Task 1.3) */}
                {mode === 'signup' && (
                  <div className={`p-3.5 rounded-2xl border space-y-2.5 text-start ${
                    isLight ? 'bg-[#f6f8f5] border-[#d1dbd2]' : 'bg-[#0e150f]/70 border-[#2a352c]'
                  }`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs font-bold ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                        {t.auth.passwordRulesTitle || 'Password requirements'}
                      </p>
                      {passwordEval.hasInput && (
                        <span className={`text-xs font-bold ${strengthColor}`}>
                          {t.auth.strengthLabel || 'Strength'}: {strengthText}
                        </span>
                      )}
                    </div>
                    <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-[#dce4dd]' : 'bg-[#253026]'}`}>
                      <div className={`h-full transition-all duration-200 rounded-full ${strengthBarFill}`} />
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 pt-0.5">
                      <div className="flex items-center gap-2 text-xs">
                        {!passwordEval.hasInput ? (
                          <div className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#6b7d6e]' : 'bg-[#869486]'}`} />
                        ) : passwordEval.minLength ? (
                          <Check className={isLight ? 'text-[#129c47] shrink-0' : 'text-[#2ecc71] shrink-0'} size={14} />
                        ) : (
                          <AlertCircle className={isLight ? 'text-[#b91c1c] shrink-0' : 'text-[#fca5a5] shrink-0'} size={14} />
                        )}
                        <span className={!passwordEval.hasInput ? (isLight ? 'text-[#465748]' : 'text-[#98a899]') : passwordEval.minLength ? (isLight ? 'text-[#129c47] font-semibold' : 'text-[#2ecc71] font-semibold') : (isLight ? 'text-[#b91c1c] font-semibold' : 'text-[#fca5a5] font-semibold')}>
                          {t.auth.ruleMinChars || 'At least 8 characters'} ({password.length}/8)
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        {!passwordEval.hasInput ? (
                          <div className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#6b7d6e]' : 'bg-[#869486]'}`} />
                        ) : passwordEval.hasLetter ? (
                          <Check className={isLight ? 'text-[#129c47] shrink-0' : 'text-[#2ecc71] shrink-0'} size={14} />
                        ) : (
                          <div className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#6b7d6e]' : 'bg-[#869486]'}`} />
                        )}
                        <span className={passwordEval.hasLetter ? (isLight ? 'text-[#129c47] font-semibold' : 'text-[#2ecc71] font-semibold') : (isLight ? 'text-[#465748]' : 'text-[#98a899]')}>
                          {t.auth.ruleLetter || 'Includes a letter (A–Z or a–z)'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        {!passwordEval.hasInput ? (
                          <div className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#6b7d6e]' : 'bg-[#869486]'}`} />
                        ) : passwordEval.hasNumberOrSymbol ? (
                          <Check className={isLight ? 'text-[#129c47] shrink-0' : 'text-[#2ecc71] shrink-0'} size={14} />
                        ) : (
                          <div className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#6b7d6e]' : 'bg-[#869486]'}`} />
                        )}
                        <span className={passwordEval.hasNumberOrSymbol ? (isLight ? 'text-[#129c47] font-semibold' : 'text-[#2ecc71] font-semibold') : (isLight ? 'text-[#465748]' : 'text-[#98a899]')}>
                          {t.auth.ruleNumberOrSymbol || 'Includes a number or symbol (recommended)'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                    isLight ? 'bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]' : 'bg-[#2a1515] border-[#7f1d1d] text-[#fca5a5]'
                  }`}
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold leading-relaxed">{error}</p>
                </motion.div>
              )}

              {mode === 'login' && (
                <div className="flex items-center justify-end">
                  <button 
                    type="button" 
                    onClick={() => setShowForgotPassword(true)}
                    className={`min-h-[44px] px-1 text-sm font-semibold hover:underline transition-all cursor-pointer ${
                      isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
                    }`}
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>
              )}

              <button 
                type="submit"
                disabled={isButtonDisabled}
                className={`w-full min-h-[48px] py-3.5 text-sm font-extrabold uppercase tracking-wider rounded-2xl shadow-lg active:scale-[0.98] transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 disabled:shadow-none cursor-pointer ${
                  isLight
                    ? 'bg-[#129c47] hover:bg-[#0e823a] text-white'
                    : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#0a110b]'
                }`}
              >
                {mode === 'login' ? t.auth.signIn : primarySignupLabel}
              </button>
            </form>

            {/* Optional Biometric Login Option if supported */}
            {canUseBiometrics && (
              <div className="mt-3.5 pt-3.5 border-t border-[#2a352c]/30 relative z-10">
                <button 
                  type="button"
                  onClick={handleBiometricSignIn}
                  disabled={isAuthLoading}
                  className="w-full min-h-[48px] py-3 bg-[#0e150f] border border-[#2ecc71]/40 hover:border-[#2ecc71] rounded-2xl flex items-center justify-center gap-2.5 text-sm font-bold text-[#dce5da] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {isAuthLoading ? (
                    <div className="w-4 h-4 border-2 border-[#2ecc71] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Fingerprint size={18} className="text-[#2ecc71]" />
                      <span>{t.auth.biometricSignIn}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Task 1.7: Full-width 14px mode-toggle button with >= 44px touch target */}
          <div>
            <button
              type="button"
              onClick={() => {
                setError(null);
                if (mode === 'login' && onStartSignUpWizard) {
                  onStartSignUpWizard();
                } else {
                  setMode(mode === 'login' ? 'signup' : 'login');
                }
              }}
              className={`w-full min-h-[48px] px-4 py-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                isLight
                  ? 'text-[#465748] hover:bg-white hover:text-[#0f1811]'
                  : 'text-[#98a899] hover:bg-[#1a211b] hover:text-white'
              }`}
            >
              <span>{mode === 'login' ? t.auth.noAccount : t.auth.hasAccount}</span>
              <span className={`font-extrabold underline-offset-4 hover:underline ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>
                {mode === 'login' ? t.auth.createAccount : t.auth.login}
              </span>
            </button>
          </div>

          {/* Mobile & Tablet (< lg): Collapsible Feature Gallery Drawer (KeyRing mobile pattern) */}
          <div className="lg:hidden pb-4">
            <div
              className={`rounded-2xl border overflow-hidden transition-colors ${
                isLight
                  ? 'bg-[#edf5ee] border-[#cfe0d2]'
                  : 'bg-[#131d15] border-[#243327]'
              }`}
            >
              <button
                type="button"
                onClick={() => setIsMobileInfoOpen((prev) => !prev)}
                aria-expanded={isMobileInfoOpen}
                className={`w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-sm font-extrabold transition-colors cursor-pointer ${
                  isLight
                    ? 'text-[#0f1811] hover:bg-[#e3efe5]'
                    : 'text-[#eef3ee] hover:bg-[#19261b]'
                }`}
              >
                <span>{t.auth.whatIsPropertyGenius || 'What is KeyCollect?'}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 transition-transform duration-200 ${
                    isMobileInfoOpen ? 'rotate-180' : ''
                  } ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isMobileInfoOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div
                      className={`px-5 pb-5 pt-2 border-t ${
                        isLight ? 'border-[#cfe0d2]' : 'border-[#243327]'
                      }`}
                    >
                      <AuthFeatureSlider compact />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          </motion.div>
        </div>

        {/* Right Half (End Side, Desktop lg+): Responsive 4-Item Feature Gallery Slider */}
        <aside
          className={`hidden lg:flex flex-col justify-center relative overflow-hidden px-10 xl:px-16 py-10 border-s ${
            isLight
              ? 'bg-[#eaf4ec] border-[#cfe0d2]'
              : 'bg-[#111a13] border-[#212e23]'
          }`}
        >
          {/* Subtle Green Ambient Glow matching existing KeyCollect green palette */}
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

          <div className="relative z-10 w-full">
            <AuthFeatureSlider />
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {showForgotPassword && (
          <div key="authscreen-div-l571" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/75 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className={`border rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative overflow-hidden ${
                isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2a352c] text-white'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${
                isLight ? 'bg-[#eef6f0] text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
              }`}>
                <BrainCircuit size={28} />
              </div>
              <h3 className={`text-xl font-black mb-2 leading-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t.auth.recoverTitle || 'Reset Password'}
              </h3>
              <p className={`text-xs font-medium leading-relaxed mb-4 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                {t.auth.recoverDesc || "Enter your email address and we'll send instructions to reset your password."}
              </p>
              
              <div className="space-y-4">
                <input 
                  type="email" 
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full min-h-[48px] rounded-2xl px-4 py-3 text-sm font-semibold focus:outline-none transition-all border ${
                    isLight
                      ? 'bg-white border-[#d1dbd2] focus:border-[#129c47] text-[#0f1811] placeholder:text-[#6b7d6e]'
                      : 'bg-[#0e150f] border-[#2a352c] focus:border-[#2ecc71] text-white placeholder:text-[#667768]'
                  }`}
                />
                
                {resetStatus && (
                  <div className={`p-3 rounded-xl text-xs font-semibold leading-relaxed border ${
                    resetStatus.type === 'success'
                      ? (isLight ? 'bg-[#eef6f0] border-[#129c47]/30 text-[#129c47]' : 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#2ecc71]')
                      : (isLight ? 'bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]' : 'bg-[#2a1515] border-[#7f1d1d] text-[#fca5a5]')
                  }`}>
                    <div>{resetStatus.message}</div>
                    {resetStatus.type === 'success' && (
                      <div className={`text-xs font-medium mt-1 ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                        {t.auth.recoverSpamNote || 'Check your Inbox and Spam folders.'}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(false);
                      setResetStatus(null);
                    }}
                    className={`flex-1 min-h-[48px] font-bold text-sm py-3 rounded-2xl transition-all active:scale-[0.98] cursor-pointer ${
                      isLight ? 'bg-[#eef3ee] hover:bg-[#e1e9e2] text-[#0f1811]' : 'bg-[#2a352c] hover:bg-[#354338] text-white'
                    }`}
                  >
                    {t.common.cancel}
                  </button>
                  <button 
                    type="button"
                    onClick={handleResetPassword}
                    className={`flex-1 min-h-[48px] font-extrabold text-sm py-3 rounded-2xl transition-all shadow-md active:scale-[0.98] cursor-pointer ${
                      isLight ? 'bg-[#129c47] hover:bg-[#0e823a] text-white' : 'bg-[#2ecc71] hover:bg-[#27b863] text-[#0a110b]'
                    }`}
                  >
                    {t.auth.sendInstructions || 'Send Link'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {showBiometricOverlay && (
          <div key="authscreen-div-l630" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`border rounded-3xl p-8 max-w-sm w-full shadow-2xl relative overflow-hidden flex flex-col items-center text-center ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2a352c]'
              }`}
            >
              <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
                {biometricScanStatus === 'scanning' ? (
                  <>
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      className="absolute inset-0 border-4 border-t-[#2ecc71] border-r-transparent border-b-[#2ecc71] border-l-transparent rounded-full"
                    />
                    <motion.div 
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      className="w-16 h-16 bg-[#2ecc71]/10 rounded-2xl flex items-center justify-center text-[#2ecc71]"
                    >
                      <Fingerprint size={36} />
                    </motion.div>
                  </>
                ) : biometricScanStatus === 'success' ? (
                  <motion.div 
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-[#2ecc71]/20 border border-[#2ecc71] rounded-full flex items-center justify-center text-[#2ecc71]"
                  >
                    <Check size={36} />
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-[#dc2626]/20 border border-[#dc2626] rounded-full flex items-center justify-center text-[#fca5a5]"
                  >
                    <AlertCircle size={36} />
                  </motion.div>
                )}
              </div>

              <h3 className={`text-xl font-black mb-2 leading-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {biometricScanStatus === 'scanning' ? t.auth.biometricSignIn : biometricScanStatus === 'success' ? 'Verification Successful' : 'Verification Failed'}
              </h3>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AccountField({ 
  label, 
  value, 
  icon, 
  isEditing, 
  onChange,
  placeholder = '',
  required = false
}: { 
  label: string, 
  value: string, 
  icon: React.ReactNode, 
  isEditing: boolean, 
  onChange: (v: string) => void,
  placeholder?: string,
  required?: boolean
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';
  return (
    <div className={`rounded-2xl p-5 border shadow-lg ${isLight ? 'bg-[#edf2ee] border-[#d8e2d9] shadow-sm' : 'bg-[#1a211b] border-[#3d4a3e]/30 shadow-lg'}`}>
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLight ? 'bg-[#d8e8da] text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {label}{required && <span className="text-[#e74c3c] ml-1 font-extrabold">*</span>}
          </p>
          {isEditing ? (
            <input 
              type="text" 
              value={value} 
              placeholder={placeholder}
              onChange={(e) => onChange(e.target.value)}
              className={`w-full bg-transparent text-sm font-bold border-b focus:outline-none py-1 ${isLight ? 'text-[#0f1811] border-[#129c47]/40 focus:border-[#129c47] placeholder:text-[#4a5a4c]/50' : 'text-white border-[#2ecc71]/30 focus:border-[#2ecc71] placeholder:text-[#869486]/50'}`}
            />
          ) : (
            <p className={`text-sm font-bold ${value ? (isLight ? 'text-[#0f1811]' : 'text-white') : (isLight ? 'text-[#4a5a4c]/60 italic' : 'text-[#869486]/50 italic')}`}>
              {value || placeholder || '-'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Subcomponents ---

const PORTFOLIO_DRAWER_TRANSLATIONS: Record<string, Record<string, string>> = {
  welcome: {
    en: "Hello! I'm your AI Portfolio Assistant. I've analyzed your current holdings and found 3 optimization opportunities. How can I help you today?",
    he: 'שלום! אני עוזר הפורטפוליו שלך מבוסס בינה מלאכותית. ניתחתי את הנכסים שלך ומצאתי 3 הזדמנויות לאופטימיזציה. איך אני יכול לעזור לך היום?',
    ru: 'Здравствуйте! Я ваш ИИ-помощник по портфелю. Я проанализировал ваши текущие активы и нашел 3 возможности для оптимизации. Чем я могу помочь вам сегодня?',
    fr: "Bonjour ! Je suis votre assistant de portefeuille IA. J'ai analysé vos avoirs actuels et trouvé 3 opportunités d'optimisation. Comment puis-je vous aider aujourd'hui ?",
    zh: "您好！我是您的智能投资组合助手。我分析了您当前的资产，发现了 3 个优化机会。今天我能帮您做点什么？"
  },
  suggestion1: {
    en: 'Maximize rental yield',
    he: 'מקסם תשואה מהשכרה',
    ru: 'Максимизировать арендную доходность',
    fr: 'Maximiser le rendement locatif',
    zh: "最大化租金收益率"
  },
  suggestion2: {
    en: 'Analyze tax deductions',
    he: 'נתח ניכויי מס',
    ru: 'Анализировать налоговые вычеты',
    fr: 'Analyser les déductions fiscales',
    zh: "分析税收抵免"
  },
  suggestion3: {
    en: 'Market valuation update',
    he: 'עדכון הערכת שווי שוק',
    ru: 'Обновить рыночную оценку',
    fr: "Mise à jour de l'évaluation du marché",
    zh: "更新市场估值"
  },
  suggestion4: {
    en: 'Identify underperformers',
    he: 'זהה נכסים עם ביצועים נמוכים',
    ru: 'Выявить неэффективные объекты',
    fr: 'Identifier les actifs sous-performants',
    zh: "识别低表现资产"
  },
  analysisActive: {
    en: 'Deep Analysis Active',
    he: 'ניתוח עומק פעיל',
    ru: 'Глубокий анализ активен',
    fr: 'Analyse approfondie active',
    zh: "深度分析已激活"
  },
  simulateReply: {
    en: "Based on current market data and your portfolio's performance, I recommend diversifying into emerging tech hubs where property values are projected to grow by 8.4% annually.",
    he: 'בהתבסס על נתוני שוק נוכחיים וביצועי הפורטפוליו שלך, אני ממליץ לגוון למוקדי טכנולוגיה מתעוררים שבהם ערכי הנכסים צפויים לגדול ב-8.4% בשנה.',
    ru: 'На основе текущих рыночных данных и показателей вашего портфеля я рекомендую диверсифицировать инвестиции в развивающиеся технологические центры, где стоимость недвижимости прогнозируется с годовым ростом на 8,4%.',
    fr: 'Sur la base des données de marché actuelles et des performances de votre portefeuille, je recommande de vous diversifier vers les hubs technologiques émergents où la valeur des propriétés devrait croître de 8,4 % par an.',
    zh: "根据目前的市场数据和您的投资组合表现，我建议将投资分散到新兴的技术中心，预计这些地区的房价每年将增长 8.4%。"
  }
};

// --- AI Assistant Message Renderer ---
