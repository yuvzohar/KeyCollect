import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Mail, Phone, Building2, Camera, ArrowLeft, LogOut, 
  Trash2, ShieldCheck, CheckCircle2, AlertCircle, Sparkles, Check, X, Pencil,
  Briefcase, Crown
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth, signOut as firebaseSignOut } from '../lib/firebase';
import { saveUserProfile } from '../lib/firestoreService';
import { getDefaultAvatarIcon, DEFAULT_USER_ICON } from '../lib/avatar';
import { compressImage } from '../lib/imageCompressor';
import { Screen, TransitionDirection, UserProfile } from '../types';
import { Navigation } from './LegacyHelpers';
import { checkIsPaidPremiumActive, getTrialStatus } from '../utils/tenantHelpers';
import { useSevenDaysTrial } from '../lib/remoteConfig';

export function AccountField({
  icon,
  label,
  value,
  placeholder,
  onChange,
  disabled = false,
  isEditing = false,
  isLight: propIsLight,
  type = 'text',
  isRTL: propIsRTL,
  required = false
}: {
  icon: any;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  isEditing?: boolean;
  isLight?: boolean;
  type?: string;
  isRTL?: boolean;
  required?: boolean;
}) {
  const { theme, isRTL: contextIsRTL } = useLanguage();
  const isLight = propIsLight ?? (theme === 'light');
  const isRTL = propIsRTL ?? contextIsRTL;

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      isLight 
        ? 'bg-white border-[#d1dbd2] hover:border-[#129c47]/40 shadow-sm' 
        : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 shadow-md'
    }`}>
      <div className="flex items-center gap-3 mb-1.5">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
        }`}>
          {React.isValidElement(icon) ? icon : (typeof icon === 'function' ? React.createElement(icon, { size: 16 }) : icon)}
        </div>
        <span className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
          {label}{required && <span className="text-[#e74c3c] ml-1 font-extrabold">*</span>}
        </span>
      </div>
      {isEditing && !disabled ? (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 text-sm font-semibold rounded-lg border outline-none transition-all ${
            isLight
              ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#0f1811] focus:border-[#129c47]'
              : 'bg-[#151f16] border-[#2ece72]/30 text-white focus:border-[#2ece72]'
          }`}
          dir={isRTL ? 'rtl' : 'ltr'}
        />
      ) : (
        <p className={`text-sm font-semibold truncate ${
          value ? (isLight ? 'text-[#0f1811]' : 'text-white') : (isLight ? 'text-[#829283]' : 'text-[#5a6a5a]')
        }`}>
          {value || placeholder || '-'}
        </p>
      )}
    </div>
  );
}

export function AccountSettingsScreen({ onNavigate, userProfile, setUserProfile, onLogout }: { onNavigate: (s: Screen, d: TransitionDirection) => void, userProfile: UserProfile, setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>, onLogout: () => void }) {
  const { t, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const sevenDaysTrialEnabled = useSevenDaysTrial();
  const isPaidPro = checkIsPaidPremiumActive(userProfile);
  const trialStatus = getTrialStatus(userProfile, sevenDaysTrialEnabled);
  const isProEffective = isPaidPro || trialStatus.isActive;
  const trialDaysText = trialStatus.daysRemaining === 1
    ? (t.dashboard.trialOneDayLeft || '1d left')
    : (t.dashboard.trialDaysLeft || '{days}d left').replace('{days}', String(trialStatus.daysRemaining));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Local state for editing, committed on save
  const [localProfile, setLocalProfile] = useState<UserProfile>(userProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  useEffect(() => {
    setLocalProfile(userProfile);
  }, [userProfile]);

  const handleSave = async () => {
    // Validation
    if (!localProfile.name.trim()) {
      setErrorAlert("Full name is required. Please fill in a valid name.");
      return;
    }

    const emailStr = localProfile.email.trim();
    if (!emailStr) {
      setErrorAlert("Email address is required. Please fill in a valid email address.");
      return;
    }

    // Email address syntactical check
    const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (!emailRegex.test(emailStr.toLowerCase())) {
      setErrorAlert("Invalid email address syntax. Please enter a valid email address.");
      return;
    }

    setUserProfile(localProfile);
    if (auth?.currentUser?.uid) {
      try {
        await saveUserProfile(auth.currentUser.uid, localProfile);
      } catch (err) {
        console.error("Failed saving profile to Firestore:", err);
      }
    }
    setIsEditing(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawUrl = reader.result as string;
        const compressedUrl = await compressImage(rawUrl);
        setLocalProfile(prev => ({ ...prev, image: compressedUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  if (isDesktopScreen) {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar pl-0 lg:pl-[2px]`}>
        {/* Custom Header Bar */}
        <header className={`fixed top-0 left-0 lg:left-80 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-8 z-50 border-b border-[#3d4a3e]/10`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#869486] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center"
`}              title="Back to Settings"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex flex-col items-start">
              <h1 className="text-xl font-bold text-[#2ece72] tracking-tight">{t.settings.account}</h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">PROFILE MANAGEMENT</span>
            </div>
          </div>
          {!isEditing ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="px-5 py-2.5 bg-[#2ece72]/10 hover:bg-[#2ece72]/20 text-[#2ece72] border border-[#2ece72]/30 rounded-xl transition-all font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          ) : (
            <button 
              onClick={handleSave}
              className="px-5 py-2.5 bg-[#2ece72] hover:bg-[#27b361] text-black rounded-xl transition-all font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#2ece72]/20 cursor-pointer"
            >
              <Check size={14} strokeWidth={3} />
              Save Changes
            </button>
          )}
        </header>

        <main className="mt-28 px-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
          <div className={`${isLight ? 'bg-white border-[#d1dbd2] shadow-sm text-[#0f1811]' : 'bg-[#121a14] border-[#2ece72]/30 shadow-2xl text-white'} border rounded-[2rem] p-10 relative overflow-hidden`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Profile Image Column */}
              <div className={`flex flex-col items-center justify-start border-r ${isLight ? 'border-[#d1dbd2]' : 'border-[#2ece72]/20'} pr-0 md:pr-8 py-4`}>
                <div className="relative group">
                  <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-[#2ecc71]/20 shadow-2xl transition-all group-hover:border-[#2ecc71]/50">
                    <img 
                      src={getDefaultAvatarIcon(localProfile.name, localProfile.image)} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }}
                    />
                  </div>
                  {isEditing && (
                    <>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/*" 
                        className="hidden" 
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-1 right-1 p-3 bg-[#2ecc71] text-[#0a110b] rounded-full shadow-lg active:scale-90 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Camera size={18} />
                      </button>
                    </>
                  )}
                </div>
                <h2 className={`text-xl font-bold ${isLight ? "text-[#0f1811]" : "text-white"} mt-6`}>{localProfile.name || "John Smith"}</h2>
                <p className={`${isLight ? "text-[#4a5a4c]" : "text-[#869486]"} text-xs font-semibold uppercase tracking-[0.2em] mt-1`}>{localProfile.company || "Company Name"}</p>
                
                {/* Sign out */}
                {!isEditing && (
                  <button 
                    onClick={onLogout}
                    className={`mt-8 px-6 py-3 border transition-all text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2 cursor-pointer w-full justify-center ${
                      isLight 
                        ? 'border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a]/5' 
                        : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white hover:bg-[#152317]'
                    }`}
                  >
                    <LogOut size={14} className={isLight ? 'text-[#ba1a1a]' : 'text-[#2ece72]'} />
                    {t.settings.signOut}
                  </button>
                )}
              </div>

              {/* Form Fields Column (spanning 2) */}
              <div className="md:col-span-2 space-y-6">
                <div className="space-y-4">
                  <AccountField 
                    label={t.settings.fullName} 
                    value={localProfile.name} 
                    placeholder="John Smith"
                    icon={<User size={20} />} 
                    isEditing={isEditing}
                    required={true}
                    onChange={(val) => setLocalProfile(prev => ({ ...prev, name: val }))}
                  />
                  <AccountField 
                    label={t.settings.email} 
                    value={localProfile.email} 
                    placeholder="johnsmith@gmail.com"
                    icon={<Mail size={20} />} 
                    isEditing={isEditing}
                    required={true}
                    onChange={(val) => setLocalProfile(prev => ({ ...prev, email: val }))}
                  />
                  <AccountField 
                    label={t.settings.phone} 
                    value={localProfile.phone} 
                    placeholder="+1 (555) 123-4567"
                    icon={<Phone size={20} />} 
                    isEditing={isEditing}
                    onChange={(val) => setLocalProfile(prev => ({ ...prev, phone: val }))}
                  />
                  <AccountField 
                    label={t.settings.company} 
                    value={localProfile.company} 
                    placeholder=""
                    icon={<Briefcase size={20} />} 
                    isEditing={isEditing}
                    onChange={(val) => setLocalProfile(prev => ({ ...prev, company: val }))}
                  />
                </div>

                {!isEditing && (
                  <div className={`border rounded-2xl p-6 flex items-center justify-between mt-6 transition-all ${
                    isLight ? 'bg-[#edf2ee] border-[#d8e2d9] shadow-sm' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 shadow-lg'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isProEffective ? (isLight ? 'bg-[#d8e8da] text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]') : (isLight ? 'bg-[#e8daed] text-[#8e44ad]' : 'bg-[#9b59b6]/10 text-[#a569bd]')
                      }`}>
                        {isProEffective ? <Crown size={22} /> : <Sparkles size={22} />}
                      </div>
                      <div className="text-start font-sans">
                        <span className={`block text-[8px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                          {language === 'he' ? 'תוכנית מנוי' : 'SUBSCRIPTION STATUS'}
                        </span>
                        <span className={`block text-sm font-bold leading-tight mt-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {isPaidPro
                            ? (language === 'he' ? 'תוכנית PRO פעילה' : 'PRO Active')
                            : trialStatus.isActive
                              ? `${t.dashboard.proTrialBadge || 'PRO Trial'} · ${trialDaysText}`
                              : (language === 'he' ? 'תוכנית FREE' : 'FREE Plan')}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => onNavigate('billing', 'push')}
                      className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                        isPaidPro
                          ? (isLight ? 'bg-[#129c47]/15 hover:bg-[#129c47]/25 text-[#129c47]' : 'bg-[#2ece72]/10 hover:bg-[#2ece72]/20 text-[#2ece72]')
                          : trialStatus.isActive
                            ? (isLight ? 'bg-[#129c47] text-white keep-white-ink hover:bg-[#0e823a] shadow-sm' : 'bg-[#2ece72] text-[#0a110b] hover:bg-[#27b863]')
                            : (isLight ? 'bg-[#8e44ad] text-white keep-white-ink hover:bg-[#7d3c98] shadow-sm' : 'bg-[#9b59b6] text-white hover:bg-[#8e44ad]')
                      }`}
                    >
                      {isPaidPro ? (language === 'he' ? 'ניהול' : 'Manage') : (t.dashboard.upgrade || 'Upgrade')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar`}>
      <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-center px-6 z-50`}>
        <button 
          onClick={() => onNavigate('settings', 'push_back')}
          className="absolute left-6 p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <div className="flex flex-col items-center">
          <h1 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{t.settings.account}</h1>
          <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">PROFILE MANAGEMENT</span>
        </div>
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)}
            className="absolute right-6 p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <Pencil size={22} />
          </button>
        ) : (
          <button 
            onClick={handleSave}
            className="absolute right-6 p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95"
          >
            <Check size={28} />
          </button>
        )}
      </header>

      <main className="mt-24 px-5 max-w-lg mx-auto space-y-8">
        {/* Profile Image Section */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#2ecc71]/20 shadow-2xl transition-all group-hover:border-[#2ecc71]/50">
              <img 
                src={getDefaultAvatarIcon(localProfile.name, localProfile.image)} 
                alt="Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_USER_ICON; }}
              />
            </div>
            {isEditing && (
              <>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-3 bg-[#2ecc71] text-[#0a110b] rounded-full shadow-lg active:scale-90 transition-transform hover:scale-110"
                >
                  <Camera size={20} />
                </button>
              </>
            )}
          </div>
          <h2 className={`text-xl font-bold ${isLight ? "text-[#0f1811]" : "text-white"} mt-4`}>{localProfile.name || "John Smith"}</h2>
          <p className={`${isLight ? "text-[#4a5a4c]" : "text-[#869486]"} text-xs font-semibold uppercase tracking-[0.2em]`}>{localProfile.company || "Company Name"}</p>
        </div>

        {/* Info Grid */}
        <div className="space-y-4">
          <AccountField 
            label={t.settings.fullName} 
            value={localProfile.name} 
            placeholder="John Smith"
            icon={<User size={20} />} 
            isEditing={isEditing}
            required={true}
            onChange={(val) => setLocalProfile(prev => ({ ...prev, name: val }))}
          />
          <AccountField 
            label={t.settings.email} 
            value={localProfile.email} 
            placeholder="johnsmith@gmail.com"
            icon={<Mail size={20} />} 
            isEditing={isEditing}
            required={true}
            onChange={(val) => setLocalProfile(prev => ({ ...prev, email: val }))}
          />
          <AccountField 
            label={t.settings.phone} 
            value={localProfile.phone} 
            placeholder="+1 (555) 123-4567"
            icon={<Phone size={20} />} 
            isEditing={isEditing}
            onChange={(val) => setLocalProfile(prev => ({ ...prev, phone: val }))}
          />
          <AccountField 
            label={t.settings.company} 
            value={localProfile.company} 
            placeholder=""
            icon={<Briefcase size={20} />} 
            isEditing={isEditing}
            onChange={(val) => setLocalProfile(prev => ({ ...prev, company: val }))}
          />
        </div>

        {/* Localized Subscription Info Card */}
        {!isEditing && (
          <div className={`border rounded-2xl p-5 flex items-center justify-between transition-all ${
            isLight ? 'bg-[#edf2ee] border-[#d8e2d9] shadow-sm' : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 shadow-lg'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                isProEffective
                  ? (isLight ? 'bg-[#d8e8da] text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]') 
                  : (isLight ? 'bg-[#e8daed] text-[#8e44ad]' : 'bg-[#9b59b6]/10 text-[#a569bd]')
              }`}>
                {isProEffective ? <Crown size={22} /> : <Sparkles size={22} />}
              </div>
              <div className="text-start font-sans">
                <span className={`block text-[8px] font-black uppercase tracking-widest ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                  {language === 'he' ? 'תוכנית מנוי' : 'SUBSCRIPTION STATUS'}
                </span>
                <span className={`block text-sm font-bold leading-tight mt-0.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {isPaidPro
                    ? (language === 'he' ? 'תוכנית PRO פעילה' : 'PRO Active')
                    : trialStatus.isActive
                      ? `${t.dashboard.proTrialBadge || 'PRO Trial'} · ${trialDaysText}`
                      : (language === 'he' ? 'תוכנית FREE' : 'FREE Plan')}
                </span>
              </div>
            </div>
            <button 
              onClick={() => onNavigate('billing', 'push')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                isPaidPro
                  ? (isLight ? 'bg-[#129c47]/15 hover:bg-[#129c47]/25 text-[#129c47]' : 'bg-[#2ece72]/10 hover:bg-[#2ece72]/20 text-[#2ece72]')
                  : trialStatus.isActive
                    ? (isLight ? 'bg-[#129c47] text-white keep-white-ink hover:bg-[#0e823a] shadow-sm' : 'bg-[#2ece72] text-[#0a110b] hover:bg-[#27b863]')
                    : (isLight ? 'bg-[#8e44ad] text-white keep-white-ink hover:bg-[#7d3c98] shadow-sm' : 'bg-[#9b59b6] text-white hover:bg-[#8e44ad]')
              }`}
            >
              {isPaidPro ? (language === 'he' ? 'ניהול' : 'Manage') : (t.dashboard.upgrade || 'Upgrade')}
            </button>
          </div>
        )}

        {isEditing && (
          <button 
            onClick={handleSave}
            className="w-full py-5 bg-[#2ecc71] text-[#0a110b] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-[#2ecc71]/20 active:scale-95 transition-all"
          >
            {t.settings.saveChanges}
          </button>
        )}

        {/* Danger Zone */}
        {!isEditing && (
          <div className="pt-8">
            <button 
              onClick={onLogout}
              className={`w-full py-4 px-6 border rounded-2xl flex items-center justify-between transition-all group cursor-pointer ${
                isLight 
                  ? 'bg-white border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a]/5' 
                  : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 text-white hover:bg-[#152317]'
              }`}
            >
              <div className="flex items-center gap-3">
                <LogOut size={18} className={isLight ? 'text-[#ba1a1a]' : 'text-[#2ece72] group-hover:scale-110 transition-transform'} />
                <span className="text-xs font-bold uppercase tracking-widest">{t.settings.signOut}</span>
              </div>
              <ArrowLeft className={`rotate-180 transition-transform group-hover:translate-x-1 ${isLight ? 'text-[#ba1a1a]' : 'text-[#2ece72]'}`} size={18} />
            </button>
          </div>
        )}
      </main>

      <div className="fixed bottom-0 left-0 w-full z-10 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>

      {/* Beautiful Validation Error Popup */}
      <AnimatePresence>
        {errorAlert && (
          <div key="accountsettingsscreen-div-l482" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-[#161d17] border border-[#ba1a1a]/40 p-6 rounded-3xl shadow-2xl flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#ba1a1a]/20 text-[#ff4c4c] flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide">Validation Fail</h3>
              <p className="text-xs text-[#dce5da]/90 font-semibold leading-relaxed mb-6">
                {errorAlert}
              </p>
              <button 
                onClick={() => setErrorAlert(null)}
                className="w-full py-3.5 bg-[#ba1a1a] hover:bg-[#d92a2a] text-white font-black uppercase tracking-wider rounded-xl transition-all active:scale-95"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

