import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, 
  UserPlus, 
  Camera, 
  Pencil, 
  ChevronDown, 
  Check, 
  Plus, 
  Building2, 
  Mail, 
  Smartphone as PhoneIcon 
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { compressImage } from '../lib/imageCompressor';
import { Screen, TransitionDirection, MilestoneContact } from '../types';
import { 
  PREDEFINED_PROFESSIONS_LIST,
  getPredefinedProfessionLabel,
  getProfessionIcon
} from '../utils/categoryHelpers';

interface AddContactScreenProps {
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  onSave: (c: MilestoneContact) => void;
  initialContact?: MilestoneContact | null;
  connectedProperties?: any[];
  isLight?: boolean;
  existingContacts?: MilestoneContact[];
}

export default function AddContactScreen({ onNavigate, onSave, initialContact, connectedProperties, isLight = false, existingContacts }: AddContactScreenProps) {
  const { language, isRTL } = useLanguage();
  const [firstName, setFirstName] = useState(initialContact?.firstName || '');
  const [lastName, setLastName] = useState(initialContact?.lastName || '');
  const [phase] = useState<'planning' | 'work' | 'ready' | undefined>(initialContact?.phase);
  
  const initialProfession = initialContact?.profession || 'other';
  const isPredefined = PREDEFINED_PROFESSIONS_LIST.includes(initialProfession.toLowerCase().trim());
  const [profession, setProfession] = useState<string>(initialProfession);
  const [isCustomActive, setIsCustomActive] = useState(!isPredefined && initialProfession !== 'other');
  const [customName, setCustomName] = useState(isPredefined ? '' : initialProfession);
  const [isDropdownOpenMobile, setIsDropdownOpenMobile] = useState(false);
  const [isDropdownOpenDesktop, setIsDropdownOpenDesktop] = useState(false);

  const [company, setCompany] = useState(initialContact?.company || '');
  const [phone, setPhone] = useState(initialContact?.phone || '');
  const [email, setEmail] = useState(initialContact?.email || '');
  const [notes, setNotes] = useState(initialContact?.notes || '');
  const [image, setImage] = useState<string | null>(initialContact?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizedInputEmail = (email || '').trim().toLowerCase();
  const isDuplicateEmail = React.useMemo(() => {
    if (!normalizedInputEmail || !existingContacts || existingContacts.length === 0) return false;
    return existingContacts.some(c => {
      if (initialContact?.id && c.id === initialContact.id) return false;
      const cEmail = (c.email || '').trim().toLowerCase();
      return cEmail && cEmail === normalizedInputEmail;
    });
  }, [normalizedInputEmail, existingContacts, initialContact]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawUrl = reader.result as string;
        const compressedUrl = await compressImage(rawUrl);
        setImage(compressedUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!firstName || !lastName || !email || isDuplicateEmail) return;
    const resolvedProfession = isCustomActive ? (customName.trim() || 'other') : (profession || 'other');
    onSave({
      id: initialContact?.id || Math.random().toString(36).substr(2, 9),
      firstName,
      lastName,
      profession: resolvedProfession,
      company,
      phone,
      email: email.trim(),
      notes,
      imageUrl: image || null,
      notified: initialContact?.notified || false,
      phase
    });
  };

  return (
    <>
      {/* MOBILE & TABLET LAYOUT (<lg) */}
      <div className={`lg:hidden h-full overflow-y-auto ${isLight ? 'bg-[#f4f7f4]' : 'bg-[#0e150f]'} pb-32 no-scrollbar`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
        <header className={`${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#1a211b]'} h-20 px-6 flex items-center justify-center border-b sticky top-0 z-50`}>
          <button 
            onClick={() => onNavigate('contacts', 'push_back')}
            className={`absolute ${isRTL ? 'right-6 rotate-180' : 'left-6'} text-[#2ecc71] p-2 ${isLight ? 'hover:bg-[#f0f4f0]' : 'hover:bg-[#1a211b]'} rounded-full transition-colors`}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2">
              <UserPlus size={18} className="text-[#2ecc71]" />
              <h1 className="text-xl font-bold text-[#2ecc71] leading-tight">
                {initialContact?.id 
                  ? (language === 'he' ? 'עריכת איש קשר' : 'Edit Contact') 
                  : (language === 'he' ? 'הוספת איש קשר' : 'Add Contact')}
              </h1>
            </div>
            <p className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-widest mt-1`}>
              {initialContact?.id 
                ? (language === 'he' ? 'עדכון איש קשר ברשת' : 'UPDATE NETWORK ENTRY') 
                : (language === 'he' ? 'איש קשר חדש ברשת המקצועית' : 'NEW PROFESSIONAL NETWORK ENTRY')}
            </p>
          </div>
        </header>

        <main className="px-6 py-8 space-y-8 max-w-lg mx-auto">
          <div className="flex flex-col items-center">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`w-32 h-32 ${isLight ? 'bg-white border-2 border-dashed border-[#2ece72]/50 shadow-md' : 'bg-[#121a14] border-4 border-[#2ece72]/30 shadow-2xl'} rounded-[2.5rem] flex flex-col items-center justify-center text-[#2ecc71] relative cursor-pointer group hover:border-[#2ecc71]/50 transition-all`}
            >
              {image ? (
                <img src={image} alt="Profile" className="w-full h-full object-cover rounded-[2.2rem]" />
              ) : (
                <>
                  <Camera size={40} strokeWidth={1.5} />
                  <span className="text-[8px] font-black uppercase tracking-tighter mt-3 opacity-50">
                    {language === 'he' ? 'העלה תמונה' : 'Upload photo'}
                  </span>
                </>
              )}
              <div className={`absolute -bottom-2 ${isRTL ? '-left-2' : '-right-2'} w-10 h-10 bg-[#2ecc71] rounded-2xl flex items-center justify-center text-[#005027] border-4 ${isLight ? 'border-white' : 'border-[#0e150f]'} group-hover:scale-110 transition-transform shadow-lg`}>
                <Pencil size={18} />
              </div>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />
            </div>

            {/* Connected Properties Label */}
            {connectedProperties && connectedProperties.length > 0 && (
              <div className="flex flex-col items-center gap-1.5 mt-4">
                <span className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-widest`}>
                  {language === 'he' ? 'נכס מקושר' : 'Connected Property'}
                </span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {connectedProperties.map((pInfo, idx) => (
                    <div 
                      key={`mob-pinfo-${pInfo.property.id}-${idx}`} 
                      className={`flex items-center gap-2 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#2ece72]/30'} border px-3 py-1 rounded-full shadow-md`}
                    >
                      <div className="w-5 h-5 rounded-full border border-[#2ece71]/30 overflow-hidden bg-[#162018] flex items-center justify-center flex-shrink-0">
                        {pInfo.property.image ? (
                          <img 
                            src={pInfo.property.image} 
                            alt={pInfo.property.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-[9px] font-black text-[#2ecc71]">
                            {pInfo.property.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {pInfo.property.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'שם פרטי' : 'First Name'}</label>
              <input 
                type="text" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={language === 'he' ? 'ישראל' : 'John'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50 text-sm font-bold`}
              />
            </div>
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'שם משפחה' : 'Last Name'}</label>
              <input 
                type="text" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={language === 'he' ? 'ישראלי' : 'Doe'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ece72]/50 text-sm font-bold`}
              />
            </div>
          </div>

          <div className="space-y-2 relative">
            <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'מקצוע / תפקיד' : 'Profession / Role'}</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpenMobile(!isDropdownOpenMobile)}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white'} border rounded-2xl py-4 px-5 flex items-center justify-between focus:outline-none focus:border-[#2ecc71]/50 cursor-pointer text-sm font-bold`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#2ecc71]">
                    {getProfessionIcon(profession || 'other')}
                  </span>
                  <span className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} uppercase tracking-wider`}>
                    {getPredefinedProfessionLabel(profession || 'other', language)}
                  </span>
                </div>
                <ChevronDown size={18} className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} transition-transform duration-200 ${isDropdownOpenMobile ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpenMobile && (
                <div className={`absolute left-0 right-0 mt-2 ${isLight ? 'bg-white border-[#d1dbd2] shadow-2xl' : 'bg-[#121913] border-[#2ece72]/30 shadow-xl'} border rounded-2xl z-50 max-h-64 overflow-y-auto no-scrollbar py-2`}>
                  {PREDEFINED_PROFESSIONS_LIST.map((p, pIdx) => {
                    const isSelected = p === 'other' ? (isCustomActive || (profession === 'other')) : (profession === p && !isCustomActive);
                    return (
                      <button
                        key={`mob-prof-${p}-${pIdx}`}
                        type="button"
                        onClick={() => {
                          if (p === 'other') {
                            setIsCustomActive(true);
                            setProfession('other');
                            setCustomName('');
                          } else {
                            setIsCustomActive(false);
                            setProfession(p);
                          }
                          setIsDropdownOpenMobile(false);
                        }}
                        className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0]' : 'hover:bg-[#1c291d]'} transition-colors ${
                          isSelected ? (isLight ? 'bg-[#e8f8ec] text-[#005027]' : 'bg-[#1a2e1d] text-[#2ecc71]') : (isLight ? 'text-[#4a5a4c]' : 'text-[#869486]')
                        }`}
                      >
                        <div className="w-6 flex justify-center text-[#2ecc71]">
                          {getProfessionIcon(p)}
                        </div>
                        <span className="text-sm font-bold capitalize">
                          {getPredefinedProfessionLabel(p, language)}
                        </span>
                        {isSelected && (
                          <Check size={16} className={`${isRTL ? 'mr-auto' : 'ml-auto'} text-[#2ecc71]`} />
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomActive(true);
                      setProfession('other');
                      setCustomName('');
                      setIsDropdownOpenMobile(false);
                    }}
                    className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0] border-[#e2ece3] text-amber-600' : 'hover:bg-[#1c291d] border-[#1a211b] text-amber-500'} transition-colors border-t font-bold`}
                  >
                    <div className={`w-6 flex justify-center ${isLight ? 'text-amber-600' : 'text-amber-500'}`}>
                      <Plus size={18} />
                    </div>
                    <span className="text-sm">
                      {language === 'he' ? 'הוסף מקצוע מותאם אישית...' : 'Add Custom Profession...'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {isCustomActive && (
              <div className="mt-3.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setProfession(e.target.value);
                  }}
                  placeholder={language === 'he' ? 'הקלד מקצוע / תפקיד מותאם אישית' : 'Enter custom profession / role...'}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-xl py-4 px-5 text-sm font-bold focus:outline-none focus:border-[#2ecc71]`}
                />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'חברה / סוכנות' : 'Company / Agency'}</label>
              <div className="relative">
                <Building2 size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="text" 
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={language === 'he' ? 'משרד עורכי דין' : 'Genius Legal Firm'}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-none focus:border-[#2ecc71]/50 text-sm font-bold`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'כתובת אימייל' : 'Email Address'}</label>
              <div className="relative">
                <Mail size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john.doe@example.com"
                  className={`w-full ${isDuplicateEmail ? 'border-red-500/80 focus:border-red-500' : isLight ? 'bg-white border-[#d1dbd2] focus:border-[#2ecc71]/50' : 'bg-[#1a211b] border-[#2ece72]/30 focus:border-[#2ecc71]/50'} ${isLight ? 'text-[#0f1811] placeholder:text-[#869486]' : 'text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-none text-sm font-bold`}
                />
              </div>
              {isDuplicateEmail && (
                <p className="text-red-400 text-xs font-semibold mt-1 px-1">
                  {language === 'he' ? 'איש קשר עם כתובת אימייל זו כבר קיים במערכת' : 'A contact with this email address already exists'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'מספר טלפון' : 'Phone Number'}</label>
              <div className="relative">
                <PhoneIcon size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-none focus:border-[#2ecc71]/50 text-sm font-bold`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'הערות פרטיות' : 'Private Notes'}</label>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'he' ? 'תזכיר פנימי על איש קשר זה...' : 'Internal memo about this contact...'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-[#869486]' : 'bg-[#1a211b] border-[#2ece72]/30 text-white placeholder:text-[#3d4a3e]'} border rounded-2xl py-4 px-5 focus:outline-none focus:border-[#2ecc71]/50 text-sm font-bold h-32 resize-none`}
              />
            </div>
          </div>

          <div className="pt-4 pb-12">
            <button 
              onClick={handleSave}
              disabled={!firstName || !lastName || !email || isDuplicateEmail}
              className={`w-full py-6 rounded-3xl font-black text-xl uppercase tracking-widest transition-all active:scale-95 shadow-2xl ${
                firstName && lastName && email && !isDuplicateEmail
                  ? 'bg-[#2ecc71] text-[#005027] shadow-[#2ecc71]/20 hover:bg-[#27ae60] cursor-pointer' 
                  : (isLight ? 'bg-[#e2ece3] text-[#869486] opacity-50 cursor-not-allowed' : 'bg-[#1a211b] text-[#3d4a3e] opacity-50 cursor-not-allowed')
              }`}
            >
              {initialContact?.id 
                ? (language === 'he' ? 'שמור שינויים' : 'Save Changes') 
                : (language === 'he' ? 'צור איש קשר' : 'Create Contact')}
            </button>
          </div>
        </main>
      </div>

      {/* DESKTOP SUITE RENDERING MODE (lg:block) */}
      <div className={`hidden lg:block h-screen w-full overflow-y-auto ${isLight ? 'bg-[#f4f7f4] text-[#0f1811]' : 'bg-[#0a0f0b] text-[#dce5da]'} pb-32 no-scrollbar font-sans px-12 py-8 relative`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
        
        {/* BACK LINE AND SECTION HEADER */}
        <div className="flex items-center justify-between mb-12 select-none">
          <button 
            onClick={() => onNavigate('contacts', 'push_back')}
            className={`flex items-center gap-2 ${isLight ? 'text-[#5f6e60] hover:text-[#2ecc71]' : 'text-[#869486] hover:text-[#2ecc71]'} transition-colors font-bold text-sm`}
          >
            <ArrowLeft size={18} className={isRTL ? 'rotate-180' : ''} />
            <span>{language === 'he' ? 'חזרה לאנשי קשר' : 'Back to Contacts'}</span>
          </button>
          
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <UserPlus size={15} className="text-[#2ecc71]" />
              <h1 className="text-xs font-black text-[#2ecc71] tracking-widest uppercase">
                {initialContact?.id 
                  ? (language === 'he' ? 'עריכת איש קשר' : 'EDIT CONTACT') 
                  : (language === 'he' ? 'הוספת איש קשר' : 'ADD CONTACT')}
              </h1>
            </div>
            <p className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]/70' : 'text-[#869486]/50'} uppercase tracking-widest mt-1`}>
              {initialContact?.id 
                ? (language === 'he' ? 'עדכון איש קשר ברשת' : 'UPDATE NETWORK ENTRY') 
                : (language === 'he' ? 'איש קשר חדש ברשת המקצועית' : 'NEW PROFESSIONAL NETWORK ENTRY')}
            </p>
          </div>
          
          <div className="w-24"></div> {/* Spacer for symmetry */}
        </div>

        {/* CONTAINER WORKSPACE FOR ADD FORM */}
        <div className="max-w-2xl mx-auto space-y-6 mt-8 relative z-10">
          
          {/* AVATAR UPLOAD CONTAINER */}
          <div className="flex flex-col items-center mb-8">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`w-32 h-32 ${isLight ? 'bg-white border border-dashed border-[#2ece72]/50 shadow-md' : 'bg-[#121813] border border-dashed border-[#2ece72]/30 shadow-xl'} rounded-2xl flex flex-col items-center justify-center text-[#2ecc71] relative cursor-pointer group hover:border-[#2ecc71]/50 transition-all duration-200`}
              id="avatar-upload-frame-desktop"
            >
              {image ? (
                <img src={image} alt="Profile previewed" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <>
                  <Camera size={32} className="text-[#2ecc71] group-hover:scale-105 transition-transform duration-200" />
                  <span className={`text-[10px] font-extrabold uppercase tracking-widest mt-3 ${isLight ? 'text-[#5f6e60]' : 'text-[#5c6e5f]'}`}>
                    {language === 'he' ? 'העלה תמונה' : 'Upload photo'}
                  </span>
                </>
              )}
              <div className={`absolute -bottom-2 ${isRTL ? '-left-2' : '-right-2'} w-10 h-10 bg-[#2ecc71] rounded-full flex items-center justify-center text-[#0e1410] border-4 ${isLight ? 'border-white' : 'border-[#0a0f0b]'} group-hover:scale-110 transition-transform shadow-lg cursor-pointer`}>
                <Pencil size={14} />
              </div>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />

            {/* Connected Properties Label */}
            {connectedProperties && connectedProperties.length > 0 && (
              <div className="flex flex-col items-center gap-1.5 mt-4">
                <span className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-widest`}>
                  {language === 'he' ? 'נכס מקושר' : 'Connected Property'}
                </span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {connectedProperties.map((pInfo, idx) => (
                    <div 
                      key={`dt-pinfo-${pInfo.property.id}-${idx}`} 
                      className={`flex items-center gap-2 ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121813] border-[#2ece72]/30'} border px-3 py-1.5 rounded-full shadow-md`}
                    >
                      <div className="w-5 h-5 rounded-full border border-[#2ece71]/30 overflow-hidden bg-[#162018] flex items-center justify-center flex-shrink-0">
                        {pInfo.property.image ? (
                          <img 
                            src={pInfo.property.image} 
                            alt={pInfo.property.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-[9px] font-black text-[#2ecc71]">
                            {pInfo.property.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {pInfo.property.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TWO-COLUMN GRID FOR NAMES */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'שם פרטי' : 'First Name'}</label>
              <input 
                type="text" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={language === 'he' ? 'ישראל' : 'John'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 px-5 focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150`}
              />
            </div>
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'שם משפחה' : 'Last Name'}</label>
              <input 
                type="text" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={language === 'he' ? 'ישראלי' : 'Doe'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 px-5 focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150`}
              />
            </div>
          </div>

          {/* ROLE / PROFESSION CHIP SWITCHER */}
          <div className="space-y-2 relative">
            <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'מקצוע / תפקיד' : 'Profession / Role'}</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpenDesktop(!isDropdownOpenDesktop)}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#121813] border-[#2ece72]/30 text-white'} border rounded-xl py-3.5 px-5 flex items-center justify-between focus:outline-none focus:border-[#2ecc71]/50 cursor-pointer text-sm font-semibold transition-all duration-150`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#2ecc71]">
                    {getProfessionIcon(profession || 'other')}
                  </span>
                  <span className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'} uppercase tracking-wider`}>
                    {getPredefinedProfessionLabel(profession || 'other', language)}
                  </span>
                </div>
                <ChevronDown size={18} className={`${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} transition-transform duration-200 ${isDropdownOpenDesktop ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpenDesktop && (
                <div className={`absolute left-0 right-0 mt-2 ${isLight ? 'bg-white border-[#d1dbd2] shadow-2xl' : 'bg-[#121913] border-[#2ece72]/30 shadow-xl'} border rounded-xl z-50 max-h-64 overflow-y-auto no-scrollbar py-2`}>
                  {PREDEFINED_PROFESSIONS_LIST.map((p, pIdx) => {
                    const isSelected = p === 'other' ? (isCustomActive || (profession === 'other')) : (profession === p && !isCustomActive);
                    return (
                      <button
                        key={`dt-prof-${p}-${pIdx}`}
                        type="button"
                        onClick={() => {
                          if (p === 'other') {
                            setIsCustomActive(true);
                            setProfession('other');
                            setCustomName('');
                          } else {
                            setIsCustomActive(false);
                            setProfession(p);
                          }
                          setIsDropdownOpenDesktop(false);
                        }}
                        className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0]' : 'hover:bg-[#1c291d]'} transition-colors ${
                          isSelected ? (isLight ? 'bg-[#e8f8ec] text-[#005027]' : 'bg-[#1a2e1d] text-[#2ecc71]') : (isLight ? 'text-[#4a5a4c]' : 'text-[#869486]')
                        }`}
                      >
                        <div className="w-6 flex justify-center text-[#2ecc71]">
                          {getProfessionIcon(p)}
                        </div>
                        <span className="text-sm font-bold capitalize">
                          {getPredefinedProfessionLabel(p, language)}
                        </span>
                        {isSelected && (
                          <Check size={16} className={`${isRTL ? 'mr-auto' : 'ml-auto'} text-[#2ecc71]`} />
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomActive(true);
                      setProfession('other');
                      setCustomName('');
                      setIsDropdownOpenDesktop(false);
                    }}
                    className={`w-full px-5 py-3.5 flex items-center gap-3 ${isLight ? 'hover:bg-[#f0f4f0] border-[#e2ece3] text-amber-600' : 'hover:bg-[#1c291d] border-[#2ece72]/30 text-amber-500'} transition-colors border-t font-bold`}
                  >
                    <div className={`w-6 flex justify-center ${isLight ? 'text-amber-600' : 'text-amber-500'}`}>
                      <Plus size={18} />
                    </div>
                    <span className="text-sm">
                      {language === 'he' ? 'הוסף מקצוע מותאם אישית...' : 'Add Custom Profession...'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {isCustomActive && (
              <div className="mt-3.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setProfession(e.target.value);
                  }}
                  placeholder={language === 'he' ? 'הקלד מקצוע / תפקיד מותאם אישית' : 'Enter custom profession / role...'}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 px-5 focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150`}
                />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'חברה / סוכנות' : 'Company / Agency'}</label>
              <div className="relative">
                <Building2 size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="text" 
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={language === 'he' ? 'משרד עורכי דין' : 'Genius Legal Firm'}
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'כתובת אימייל' : 'Email Address'}</label>
              <div className="relative">
                <Mail size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john.doe@example.com"
                  className={`w-full ${isDuplicateEmail ? 'border-red-500/80 focus:border-red-500' : isLight ? 'bg-white border-[#d1dbd2] placeholder-[#869486] focus:border-[#2ecc71]/50' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10 focus:border-[#2ecc71]/50'} border rounded-xl py-3.5 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 text-sm font-semibold transition-all duration-150`}
                />
              </div>
              {isDuplicateEmail && (
                <p className="text-red-400 text-xs font-semibold mt-1 px-1">
                  {language === 'he' ? 'איש קשר עם כתובת אימייל זו כבר קיים במערכת' : 'A contact with this email address already exists'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'מספר טלפון' : 'Phone Number'}</label>
              <div className="relative">
                <PhoneIcon size={18} className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-[#869486]' : 'text-[#3d4a3e]'}`} />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 ${isRTL ? 'pr-12 pl-5' : 'pl-12 pr-5'} focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-[10px] font-black ${isLight ? 'text-[#5f6e60]' : 'text-[#869486]'} uppercase tracking-[0.2em]`}>{language === 'he' ? 'הערות פרטיות' : 'Private Notes'}</label>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'he' ? 'תזכיר פנימי על איש קשר זה...' : 'Internal memo about this contact...'}
                className={`w-full ${isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder-[#869486]' : 'bg-[#121813] border-[#2ece72]/30 text-white placeholder-[#2ecc71]/10'} border rounded-xl py-3.5 px-5 focus:outline-[#2ecc71]/30 focus:outline-offset-0 focus:outline-1 focus:border-[#2ecc71]/50 text-sm font-semibold transition-all duration-150 h-32 resize-none`}
              />
            </div>
          </div>

          <div className="pt-4 pb-12">
            <button 
              onClick={handleSave}
              disabled={!firstName || !lastName || !email || isDuplicateEmail}
              className={`w-full py-5 rounded-2xl font-black text-lg uppercase tracking-widest transition-all active:scale-95 shadow-2xl ${
                firstName && lastName && email && !isDuplicateEmail
                  ? 'bg-[#2ecc71] text-[#003b1a] shadow-[#2ecc71]/10 hover:bg-[#27ae60] cursor-pointer' 
                  : (isLight ? 'bg-[#e2ece3] text-[#869486] opacity-50 cursor-not-allowed' : 'bg-[#121813] text-[#3d4a3e] opacity-40 cursor-not-allowed')
              }`}
            >
              {initialContact?.id 
                ? (language === 'he' ? 'שמור שינויים' : 'Save Changes') 
                : (language === 'he' ? 'צור איש קשר' : 'Create Contact')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
