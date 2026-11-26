import { Language } from './translations';

export interface OnboardingCopy {
  // Top bar & global chrome
  loginBtn: string;
  languageLabel: string;
  lightMode: string;
  darkMode: string;
  stepProperty: string;
  stepAccount: string;
  stepIntegrations: string;
  stepFreeTrial: string;
  stepLastQuestion: string;

  // Inner Property substeps
  subStepAddress: string;
  subStepTypeCurrency: string;
  subStepPhase: string;
  subStepDocuments: string;
  subStepSave: string;

  // Common buttons
  continueBtn: string;
  backBtn: string;
  skipBtn: string;
  optionalTag: string;
  requiredHint: string;

  // Step 1.1: Address
  propHeading: string;
  propSubheading: string;
  addressCardTitle: string;
  addressCardSubtitle: string;
  propertyNameLabel: string;
  propertyNamePlaceholder: string;
  propertyImageLabel: string;
  uploadPhotoPrompt: string;
  uploadPhotoSub: string;
  changePhoto: string;
  removePhoto: string;
  locationLabel: string;
  currentLocationBtn: string;
  locatingText: string;
  addressPlaceholder: string;
  geolocationUnsupported: string;
  geolocationDenied: string;
  geolocationFailed: string;

  // Step 1.2: Type & Currency
  typeCurrencyTitle: string;
  typeCurrencySubtitle: string;
  propertyTypeLabel: string;
  propertyCurrencyLabel: string;
  types: Record<string, string>;

  // Step 1.3: Phase
  phaseTitle: string;
  phaseSubtitle: string;
  phasePlanLabel: string;
  phasePlanTag: string;
  phasePlanDesc: string;
  phaseWorkLabel: string;
  phaseWorkTag: string;
  phaseWorkDesc: string;
  phaseReadyLabel: string;
  phaseReadyTag: string;
  phaseReadyDesc: string;

  // Step 1.4: Documents & Floor Plan
  docsTitle: string;
  docsSubtitle: string;
  floorPlanLabel: string;
  uploadFloorPlanTitle: string;
  uploadFloorPlanSub: string;
  chooseFloorPlanBtn: string;
  analyzingFloorPlan: string;
  analyzingFloorPlanSub: string;
  aiVerified: string;
  replaceBtn: string;
  invalidFloorPlan: string;
  uploadDocsLabel: string;
  uploadDocsTitle: string;
  uploadDocsSub: string;
  docsCount: (n: number) => string;

  // Step 1.5: Save Property
  saveTitle: string;
  saveSubtitle: string;
  saveAndContinueBtn: string;
  summaryPropertyName: string;
  summaryAddress: string;
  summaryType: string;
  summaryCurrency: string;
  summaryPhase: string;
  summaryAttachments: string;
  noAttachments: string;
  floorPlanAttached: string;

  // Preview panel (second half)
  previewTitle: string;
  previewSubtitle: string;
  previewEmptyName: string;
  previewEmptyAddress: string;
  previewNoPhase: string;
  previewProgressTitle: string;
  previewMapWaiting: string;
  previewAccountCreated: string;
  previewIntegrationsConnected: (n: number) => string;
  previewTrialActive: (days: number) => string;
  previewProSelected: string;
  previewReferralSaved: string;

  // Step 2: Account
  accountHeading: string;
  accountSubheading: string;
  accountAlreadyCreatedTitle: string;
  accountAlreadyCreatedDesc: string;
  continueAsGuest: string;
  guestSubtitle: string;
  continueWithGoogle: string;
  continueWithApple: string;
  orDivider: string;
  emailLabel: string;
  passwordLabel: string;
  createAccountCta: string;
  passwordReqTitle: string;
  passwordMin8: string;
  passwordLetter: string;
  passwordNumSym: string;
  savingPropertyToAccount: string;

  // Step 3: Integrations
  integrationsHeading: string;
  integrationsSubheading: string;
  integrationsCardSubtitle: string;
  airbnbDesc: string;
  bookingDesc: string;
  agodaDesc: string;
  connectedLabel: string;
  notConnectedLabel: string;
  configureSyncBtn: string;
  exportCalTitle: string;
  exportCalDesc: string;
  importCalTitle: string;
  importCalUrlLabel: string;
  importCalUrlPlaceholder: string;
  importCalNameLabel: string;
  importCalNamePlaceholder: string;
  connectCalBtn: string;
  disconnectCalBtn: string;
  connectingBtn: string;
  copiedLabel: string;
  copyLabel: string;
  invalidIcsError: string;
  syncSuccessMsg: string;
  closeDrawerBtn: string;

  // Step 4: Free Trial
  trialHeading: string;
  trialSubheading: (days: number) => string;
  trialBadge: (days: number) => string;
  trialCardTitle: (days: number) => string;
  trialCardDesc: (days: number) => string;
  trialBullets: string[];
  startFreeTrialBtn: (days: number) => string;
  continueFreeBtn: string;
  orUpgradeNow: string;
  proPlanTitle: string;
  proPlanSubtitle: string;
  monthlyLabel: string;
  yearlyLabel: string;
  perMonth: string;
  billedAnnually: (price: string) => string;
  subscribeProBtn: string;
  proFeatures: string[];
  guestUpgradeNotice: string;
  checkoutWindowNote: string;
  openCheckoutBtn: string;

  // Step 5: Last Question & Completion
  lastQHeading: string;
  lastQSubheading: string;
  referralOptions: { id: string; label: string }[];
  otherPlaceholder: string;
  finishSetupBtn: string;
  savingAnswer: string;
  allSetTitle: string;
  allSetSubtitle: string;
  goToDashboardBtn: string;
  summaryAccountLabel: string;
  summaryIntegrationsLabel: string;
  summaryPlanLabel: string;
  summaryReferralLabel: string;
  noneSkipped: string;
}

const EN: OnboardingCopy = {
  loginBtn: 'Log in',
  languageLabel: 'Language',
  lightMode: 'Light mode',
  darkMode: 'Dark mode',
  stepProperty: 'Property',
  stepAccount: 'Account',
  stepIntegrations: 'Integrations',
  stepFreeTrial: 'Free trial',
  stepLastQuestion: 'Last question',

  subStepAddress: 'Address',
  subStepTypeCurrency: 'Type & Currency',
  subStepPhase: 'Phase',
  subStepDocuments: 'Documents',
  subStepSave: 'Save',

  continueBtn: 'Continue',
  backBtn: 'Back',
  skipBtn: 'Skip',
  optionalTag: 'Optional',
  requiredHint: 'Complete required fields to continue',

  propHeading: 'Add your first property',
  propSubheading: 'Start with the essentials so your portfolio is ready from day one.',
  addressCardTitle: 'Where is your property?',
  addressCardSubtitle: 'Enter your property name and address and we will pin it on your map.',
  propertyNameLabel: 'Property Name',
  propertyNamePlaceholder: 'e.g. Sunset Heights Villa',
  propertyImageLabel: 'Property Profile Photo',
  uploadPhotoPrompt: 'Tap to upload photo',
  uploadPhotoSub: 'High-resolution JPG or PNG (optional)',
  changePhoto: 'Change',
  removePhoto: 'Remove',
  locationLabel: 'Location Details',
  currentLocationBtn: 'Current location',
  locatingText: 'Locating...',
  addressPlaceholder: 'Enter street address, city, or area...',
  geolocationUnsupported: 'Geolocation is not supported by this browser.',
  geolocationDenied: 'Location access denied. Please allow location access in your browser settings.',
  geolocationFailed: 'Unable to retrieve your current location.',

  typeCurrencyTitle: 'Property type & currency',
  typeCurrencySubtitle: 'Choose the category and operating currency for this property.',
  propertyTypeLabel: 'Property Type',
  propertyCurrencyLabel: 'Property Currency',
  types: {
    apartment: 'Apartment',
    house: 'House',
    office: 'Office',
    store: 'Store',
    storage: 'Storage',
    condo: 'Condo',
    land: 'Land',
  },

  phaseTitle: 'What is your current phase?',
  phaseSubtitle: 'Tell us where this property is in its lifecycle so we can tailor your workflow.',
  phasePlanLabel: 'PLAN',
  phasePlanTag: 'Acquisition & Planning',
  phasePlanDesc: 'Property search, due diligence, financing, permits, and pre-purchase milestones.',
  phaseWorkLabel: 'WORK',
  phaseWorkTag: 'Renovation & Prep',
  phaseWorkDesc: 'Active renovation, contractor coordination, upgrades, and furnishing tasks.',
  phaseReadyLabel: 'READY',
  phaseReadyTag: 'Rent & Operations',
  phaseReadyDesc: 'Ready for tenants or short-term guests, rent tracking, bills, and calendar sync.',

  docsTitle: 'Upload property documents',
  docsSubtitle: 'Attach a 2D floor plan or key files now, or skip and add them anytime later.',
  floorPlanLabel: '2D Floor Plan & 3D Model',
  uploadFloorPlanTitle: 'Upload 2D Floor Plan',
  uploadFloorPlanSub: 'PDF, DOCX, PNG, JPG, JPEG (max 5MB). AI validates and converts to 3D.',
  chooseFloorPlanBtn: 'Choose Floor Plan',
  analyzingFloorPlan: 'Analyzing & converting floor plan...',
  analyzingFloorPlanSub: 'AI is validating architectural layout and generating 3D geometry.',
  aiVerified: 'AI Verified',
  replaceBtn: 'Replace',
  invalidFloorPlan: 'Please upload a valid architectural floor plan.',
  uploadDocsLabel: 'Upload Documents',
  uploadDocsTitle: 'Upload leases, deeds, or receipts',
  uploadDocsSub: 'PDF, DOCX, DOC, TXT, PNG, JPG, CSV, XLS, XLSX (max 3MB per file)',
  docsCount: (n: number) => `${n} file${n === 1 ? '' : 's'} attached`,

  saveTitle: 'Review & save your property',
  saveSubtitle: 'Everything looks ready. Save your property details and create your account next.',
  saveAndContinueBtn: 'Save & Continue to Account',
  summaryPropertyName: 'Property',
  summaryAddress: 'Address',
  summaryType: 'Type',
  summaryCurrency: 'Currency',
  summaryPhase: 'Phase',
  summaryAttachments: 'Documents',
  noAttachments: 'None uploaded yet',
  floorPlanAttached: '2D/3D Floor plan',

  previewTitle: 'Live property preview',
  previewSubtitle: 'Updates automatically as you set up your portfolio',
  previewEmptyName: 'Your first property',
  previewEmptyAddress: 'Enter an address to see it pinned on the map',
  previewNoPhase: 'Select a phase',
  previewProgressTitle: 'Setup summary',
  previewMapWaiting: 'Pin appears once you enter an address',
  previewAccountCreated: 'Account ready',
  previewIntegrationsConnected: (n: number) => `${n} platform${n === 1 ? '' : 's'} synced`,
  previewTrialActive: (days: number) => `${days}-day PRO free trial active`,
  previewProSelected: 'PRO subscription selected',
  previewReferralSaved: 'Referral saved',

  accountHeading: 'Create your KeyCollect account',
  accountSubheading: 'Your property is ready to be saved securely to your personal workspace.',
  accountAlreadyCreatedTitle: 'Your account is ready',
  accountAlreadyCreatedDesc: 'You are signed in and your first property has been saved to your workspace.',
  continueAsGuest: 'Continue as Guest',
  guestSubtitle: 'No account required — try right away',
  continueWithGoogle: 'Continue with Google',
  continueWithApple: 'Continue with Apple',
  orDivider: 'OR',
  emailLabel: 'Email Address',
  passwordLabel: 'Password',
  createAccountCta: 'Create Account & Save Property',
  passwordReqTitle: 'Password requirements',
  passwordMin8: 'At least 8 characters',
  passwordLetter: 'Includes a letter (A–Z or a–z)',
  passwordNumSym: 'Includes a number or symbol (recommended)',
  savingPropertyToAccount: 'Creating account & saving property...',

  integrationsHeading: 'Connect booking platforms',
  integrationsSubheading: 'Sync your accommodation calendars with Airbnb, Booking.com, or Agoda to prevent double bookings.',
  integrationsCardSubtitle: 'Connect using bidirectional iCal (.ics) links — no API keys required.',
  airbnbDesc: 'Sync your Airbnb listing calendar',
  bookingDesc: 'Sync your Booking.com calendar',
  agodaDesc: 'Sync your Agoda calendar',
  connectedLabel: 'Connected',
  notConnectedLabel: 'Not Connected',
  configureSyncBtn: 'Configure Sync',
  exportCalTitle: 'Step 1: Export your KeyCollect calendar',
  exportCalDesc: 'Copy this link into your platform calendar import settings.',
  importCalTitle: 'Step 2: Import platform calendar',
  importCalUrlLabel: 'External Calendar URL (.ics)',
  importCalUrlPlaceholder: 'https://.../calendar/ical/....ics',
  importCalNameLabel: 'Calendar Name',
  importCalNamePlaceholder: 'e.g. Airbnb Main Calendar',
  connectCalBtn: 'Connect & Sync Calendar',
  disconnectCalBtn: 'Disconnect',
  connectingBtn: 'Syncing...',
  copiedLabel: 'Copied!',
  copyLabel: 'Copy',
  invalidIcsError: 'Connection failed: URL must contain a valid .ics calendar link.',
  syncSuccessMsg: 'Calendar connected and synced successfully!',
  closeDrawerBtn: 'Done',

  trialHeading: 'Enjoy full PRO access for free',
  trialSubheading: (days: number) =>
    days > 0
      ? `Start with ${days} days of KeyCollect PRO on us — no credit card required today.`
      : 'Unlock unlimited properties, AI tools, and an ad-free experience with KeyCollect PRO.',
  trialBadge: (days: number) => `${days}-DAY FREE TRIAL`,
  trialCardTitle: (days: number) => `Your ${days}-day free PRO trial is ready`,
  trialCardDesc: (days: number) =>
    `Explore every KeyCollect PRO capability free for ${days} full days. After your trial ends, you automatically stay on the Free plan unless you choose to upgrade.`,
  trialBullets: [
    'Unlimited properties, tenants, and vendor contacts',
    'AI Interior Design, Smart Docs & 3D Floor Plans',
    'Full Booking.com, Airbnb & Agoda Calendar Sync',
    'CPA-aligned P&L reporting & zero ads',
  ],
  startFreeTrialBtn: (days: number) => `Start my ${days}-day free trial`,
  continueFreeBtn: 'Continue with Free plan',
  orUpgradeNow: 'Or subscribe to PRO now',
  proPlanTitle: 'KeyCollect PRO',
  proPlanSubtitle: 'Lock in uninterrupted PRO access with monthly or annual billing',
  monthlyLabel: 'Monthly',
  yearlyLabel: 'Annual (Save 20%)',
  perMonth: '/ month',
  billedAnnually: (price: string) => `Billed annually (${price})`,
  subscribeProBtn: 'Subscribe to PRO',
  proFeatures: [
    'Unlimited property management',
    'Advanced analytics & variance tracking',
    'Integration Hub & Gmail expense sync',
    'Completely ad-free experience',
  ],
  guestUpgradeNotice: 'Please create a full account with email or Google to subscribe to PRO.',
  checkoutWindowNote: 'Complete payment in the Stripe checkout window, then return here to continue.',
  openCheckoutBtn: 'Open Stripe Checkout',

  lastQHeading: 'How did you hear about us?',
  lastQSubheading: 'One quick question before we open your dashboard.',
  referralOptions: [
    { id: 'app_store', label: 'App Store search' },
    { id: 'google_search', label: 'Google search' },
    { id: 'facebook_instagram', label: 'Facebook or Instagram' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'friend_colleague', label: 'Friend or colleague' },
    { id: 'podcast', label: 'Podcast' },
    { id: 'other', label: 'Other' },
  ],
  otherPlaceholder: 'Tell us where you found KeyCollect (optional)',
  finishSetupBtn: 'Complete Setup',
  savingAnswer: 'Finishing setup...',
  allSetTitle: "You're all set!",
  allSetSubtitle: 'Your property and KeyCollect workspace are ready to manage.',
  goToDashboardBtn: 'Go to my dashboard',
  summaryAccountLabel: 'Account',
  summaryIntegrationsLabel: 'Integrations',
  summaryPlanLabel: 'Plan',
  summaryReferralLabel: 'Heard about us via',
  noneSkipped: 'Skipped for now',
};

const HE: OnboardingCopy = {
  loginBtn: 'התחברות',
  languageLabel: 'שפה',
  lightMode: 'מצב בהיר',
  darkMode: 'מצב כהה',
  stepProperty: 'נכס',
  stepAccount: 'חשבון',
  stepIntegrations: 'אינטגרציות',
  stepFreeTrial: 'תקופת ניסיון',
  stepLastQuestion: 'שאלה אחרונה',

  subStepAddress: 'כתובת',
  subStepTypeCurrency: 'סוג ומטבע',
  subStepPhase: 'שלב נוכחי',
  subStepDocuments: 'מסמכים',
  subStepSave: 'שמירה',

  continueBtn: 'המשך',
  backBtn: 'חזור',
  skipBtn: 'דלג',
  optionalTag: 'אופציונלי',
  requiredHint: 'מלא את שדות החובה כדי להמשיך',

  propHeading: 'הוסף את הנכס הראשון שלך',
  propSubheading: 'התחל עם הפרטים החשובים כדי שתיק הנכסים שלך יהיה מוכן מהיום הראשון.',
  addressCardTitle: 'היכן נמצא הנכס שלך?',
  addressCardSubtitle: 'הזן את שם הנכס והכתובת וננעץ אותו עבורך על המפה.',
  propertyNameLabel: 'שם הנכס',
  propertyNamePlaceholder: 'לדוגמה: דירה בתל אביב',
  propertyImageLabel: 'תמונת הנכס',
  uploadPhotoPrompt: 'לחץ להעלאת תמונה',
  uploadPhotoSub: 'תמונה באיכות גבוהה JPG או PNG (אופציונלי)',
  changePhoto: 'החלף',
  removePhoto: 'הסר',
  locationLabel: 'מיקום הנכס',
  currentLocationBtn: 'מיקום נוכחי',
  locatingText: 'מאתר מיקום...',
  addressPlaceholder: 'הזן כתובת, עיר או אזור...',
  geolocationUnsupported: 'מיקום גיאוגרפי אינו נתמך בדפדפן זה.',
  geolocationDenied: 'גישה למיקום נדחתה. אנא אפשר הרשאת מיקום בהגדרות הדפדפן.',
  geolocationFailed: 'לא הצלחנו לאתר את המיקום הנוכחי שלך.',

  typeCurrencyTitle: 'סוג הנכס ומטבע',
  typeCurrencySubtitle: 'בחר את קטגוריית הנכס ואת המטבע הראשי לניהול.',
  propertyTypeLabel: 'סוג הנכס',
  propertyCurrencyLabel: 'מטבע הנכס',
  types: {
    apartment: 'דירה',
    house: 'בית',
    office: 'משרד',
    store: 'חנות',
    storage: 'מחסן',
    condo: 'קונדו',
    land: 'קרקע',
  },

  phaseTitle: 'מהו השלב הנוכחי שלך?',
  phaseSubtitle: 'ספר לנו באיזה שלב נמצא הנכס כדי שנתאים עבורך את כלי הניהול.',
  phasePlanLabel: 'בתכנון',
  phasePlanTag: 'רכישה ותכנון',
  phasePlanDesc: 'איתור הנכס, בדיקות נאותות, מימון, היתרים ומשימות לפני רכישה.',
  phaseWorkLabel: 'בעבודה',
  phaseWorkTag: 'שיפוץ והכנה',
  phaseWorkDesc: 'שיפוץ פעיל, תיאום קבלנים, שדרוגים וריהוט הנכס.',
  phaseReadyLabel: 'מוכן',
  phaseReadyTag: 'השכרה ותפעול',
  phaseReadyDesc: 'מוכן לדיירים או אורחים, מעקב שכירות, הוצאות וסנכרון יומנים.',

  docsTitle: 'העלאת מסמכי הנכס',
  docsSubtitle: 'צרף תוכנית קומה (2D) או מסמכים חשובים כעת, או דלג והוסף אותם מאוחר יותר.',
  floorPlanLabel: 'תוכנית קומה 2D ומודל 3D',
  uploadFloorPlanTitle: 'העלאת תוכנית קומה (2D)',
  uploadFloorPlanSub: 'PDF, DOCX, PNG, JPG, JPEG (עד 5MB). ה-AI מאמת וממיר למודל 3D.',
  chooseFloorPlanBtn: 'בחר תוכנית קומה',
  analyzingFloorPlan: 'מנתח וממיר תוכנית קומה ל-3D...',
  analyzingFloorPlanSub: 'ה-AI מאמת את השרטוט האדריכלי ובונה מודל תלת-ממדי.',
  aiVerified: 'מאומת AI',
  replaceBtn: 'החלף',
  invalidFloorPlan: 'יש להעלות תוכנית קומה אדריכלית תקינה.',
  uploadDocsLabel: 'העלאת מסמכים',
  uploadDocsTitle: 'העלה חוזים, נסחי טאבו או קבלות',
  uploadDocsSub: 'PDF, DOCX, DOC, TXT, PNG, JPG, CSV, XLS, XLSX (עד 3MB לקובץ)',
  docsCount: (n: number) => `${n} קבצים צורפו`,

  saveTitle: 'סקירה ושמירת הנכס',
  saveSubtitle: 'הכל נראה מוכן. שמור את פרטי הנכס והמשך ליצירת החשבון שלך.',
  saveAndContinueBtn: 'שמור והמשך לחשבון',
  summaryPropertyName: 'נכס',
  summaryAddress: 'כתובת',
  summaryType: 'סוג',
  summaryCurrency: 'מטבע',
  summaryPhase: 'שלב',
  summaryAttachments: 'מסמכים',
  noAttachments: 'לא הועלו קבצים עדיין',
  floorPlanAttached: 'תוכנית קומה 2D/3D',

  previewTitle: 'תצוגה מקדימה חיה',
  previewSubtitle: 'מתעדכנת אוטומטית תוך כדי הגדרת הנכס',
  previewEmptyName: 'הנכס הראשון שלך',
  previewEmptyAddress: 'הזן כתובת כדי לראות את הנעץ על המפה',
  previewNoPhase: 'בחר שלב',
  previewProgressTitle: 'סיכום התקדמות',
  previewMapWaiting: 'המיקום יוצג במפה מיד לאחר הזנת כתובת',
  previewAccountCreated: 'החשבון מוכן',
  previewIntegrationsConnected: (n: number) => `${n} פלטפורמות מחוברות`,
  previewTrialActive: (days: number) => `ניסיון PRO חינם ל-${days} ימים פעיל`,
  previewProSelected: 'נבחר מנוי PRO',
  previewReferralSaved: 'תשובה נשמרה',

  accountHeading: 'צור את חשבון ה-KeyCollect שלך',
  accountSubheading: 'הנכס שהגדרת יישמר באופן מאובטח מיד עם פתיחת החשבון.',
  accountAlreadyCreatedTitle: 'החשבון שלך מוכן',
  accountAlreadyCreatedDesc: 'התחברת בהצלחה והנכס הראשון שלך נשמר בחשבון.',
  continueAsGuest: 'המשך כאורח',
  guestSubtitle: 'ללא צורך בחשבון — התנסה מיד',
  continueWithGoogle: 'המשך עם Google',
  continueWithApple: 'המשך עם Apple',
  orDivider: 'או',
  emailLabel: 'כתובת אימייל',
  passwordLabel: 'סיסמה',
  createAccountCta: 'צור חשבון ושמור נכס',
  passwordReqTitle: 'דרישות סיסמה',
  passwordMin8: 'לפחות 8 תווים',
  passwordLetter: 'כולל אות באנגלית (A–Z או a–z)',
  passwordNumSym: 'כולל מספר או סימן (מומלץ)',
  savingPropertyToAccount: 'יוצר חשבון ושומר את הנכס...',

  integrationsHeading: 'חבר פלטפורמות אירוח',
  integrationsSubheading: 'סנכרן את יומני ההזמנות שלך עם Airbnb, Booking.com או Agoda למניעת כפילויות.',
  integrationsCardSubtitle: 'חיבור ישיר באמצעות קישור iCal (.ics) דו-כיווני — ללא מפתחות API.',
  airbnbDesc: 'סנכרן את יומן Airbnb שלך',
  bookingDesc: 'סנכרן את יומן Booking.com שלך',
  agodaDesc: 'סנכרן את יומן Agoda שלך',
  connectedLabel: 'מחובר',
  notConnectedLabel: 'לא מחובר',
  configureSyncBtn: 'הגדר סנכרון',
  exportCalTitle: 'שלב 1: ייצא את יומן KeyCollect',
  exportCalDesc: 'העתק קישור זה להגדרות ייבוא היומן בפלטפורמה החיצונית.',
  importCalTitle: 'שלב 2: ייבא יומן חיצוני',
  importCalUrlLabel: 'קישור יומן חיצוני (.ics)',
  importCalUrlPlaceholder: 'https://.../calendar/ical/....ics',
  importCalNameLabel: 'שם היומן',
  importCalNamePlaceholder: 'לדוגמה: יומן Airbnb ראשי',
  connectCalBtn: 'חבר וסנכרן יומן',
  disconnectCalBtn: 'נתק',
  connectingBtn: 'מסנכרן...',
  copiedLabel: 'הועתק!',
  copyLabel: 'העתק',
  invalidIcsError: 'החיבור נכשל: הקישור חייב להכיל קובץ יומן תקין בסיומת .ics.',
  syncSuccessMsg: 'לוח השנה חובר וסונכרן בהצלחה!',
  closeDrawerBtn: 'סיום',

  trialHeading: 'תיהנה מגישת PRO מלאה בחינם',
  trialSubheading: (days: number) =>
    days > 0
      ? `התחל עם ${days} ימי ניסיון חינם ב-KeyCollect PRO — ללא כרטיס אשראי היום.`
      : 'פתח ניהול נכסים ללא הגבלה, כלי AI וחוויה נקייה מפרסומות עם KeyCollect PRO.',
  trialBadge: (days: number) => `ניסיון חינם ל-${days} ימים`,
  trialCardTitle: (days: number) => `תקופת ניסיון PRO ל-${days} ימים מוכנה עבורך`,
  trialCardDesc: (days: number) =>
    `התנסה בכל יכולות ה-PRO למשך ${days} ימים מלאים ללא עלות. בסיום התקופה תעבור אוטומטית למסלול החינמי ללא חיוב.`,
  trialBullets: [
    'ניהול נכסים, דיירים ואנשי קשר ללא הגבלה',
    'עיצוב פנים ב-AI, סורק מסמכים ומודלי 3D',
    'סנכרון מלא עם Airbnb, Booking.com ו-Agoda',
    'דוחות רווח והפסד וחוויה ללא פרסומות',
  ],
  startFreeTrialBtn: (days: number) => `התחל ניסיון חינם ל-${days} ימים`,
  continueFreeBtn: 'המשך במסלול החינמי',
  orUpgradeNow: 'או הירשם עכשיו למסלול PRO',
  proPlanTitle: 'KeyCollect PRO',
  proPlanSubtitle: 'שריין גישת PRO רציפה בחיוב חודשי או שנתי',
  monthlyLabel: 'חודשי',
  yearlyLabel: 'שנתי (חיסכון 20%)',
  perMonth: '/ חודש',
  billedAnnually: (price: string) => `חיוב שנתי (${price})`,
  subscribeProBtn: 'הירשם ל-PRO',
  proFeatures: [
    'ניהול נכסים ללא הגבלה',
    'אנליטיקה מתקדמת ומעקב חריגות',
    'מרכז אינטגרציות וסנכרון הוצאות מ-Gmail',
    'חוויה נקייה לחלוטין מפרסומות',
  ],
  guestUpgradeNotice: 'כדי להירשם ל-PRO יש ליצור חשבון מלא באמצעות אימייל או Google.',
  checkoutWindowNote: 'השלם את התשלום בחלון Stripe ולאחר מכן חזור לכאן להמשך.',
  openCheckoutBtn: 'פתח תשלום Stripe',

  lastQHeading: 'איך שמעת עלינו?',
  lastQSubheading: 'שאלה קצרה אחת לפני שנעבור ללוח הבקרה שלך.',
  referralOptions: [
    { id: 'app_store', label: 'חיפוש ב-App Store' },
    { id: 'google_search', label: 'חיפוש ב-Google' },
    { id: 'facebook_instagram', label: 'פייסבוק או אינסטגרם' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'friend_colleague', label: 'חבר או קולגה' },
    { id: 'podcast', label: 'פודקאסט' },
    { id: 'other', label: 'אחר' },
  ],
  otherPlaceholder: 'ספר לנו היכן שמעת על KeyCollect (אופציונלי)',
  finishSetupBtn: 'סיים הגדרה',
  savingAnswer: 'מסיים הגדרה...',
  allSetTitle: 'הכל מוכן!',
  allSetSubtitle: 'הנכס ומרחב העבודה שלך ב-KeyCollect מוכנים לניהול.',
  goToDashboardBtn: 'עבור ללוח הבקרה שלי',
  summaryAccountLabel: 'חשבון',
  summaryIntegrationsLabel: 'אינטגרציות',
  summaryPlanLabel: 'תוכנית',
  summaryReferralLabel: 'מקור הגעה',
  noneSkipped: 'דולג לעת עתה',
};

const RU: OnboardingCopy = {
  ...EN,
  loginBtn: 'Войти',
  languageLabel: 'Язык',
  lightMode: 'Светлая тема',
  darkMode: 'Тёмная тема',
  stepProperty: 'Объект',
  stepAccount: 'Аккаунт',
  stepIntegrations: 'Интеграции',
  stepFreeTrial: 'Пробный период',
  stepLastQuestion: 'Последний вопрос',
  subStepAddress: 'Адрес',
  subStepTypeCurrency: 'Тип и валюта',
  subStepPhase: 'Этап',
  subStepDocuments: 'Документы',
  subStepSave: 'Сохранить',
  continueBtn: 'Продолжить',
  backBtn: 'Назад',
  skipBtn: 'Пропустить',
  optionalTag: 'Необязательно',
  requiredHint: 'Заполните обязательные поля для продолжения',
  propHeading: 'Добавьте первый объект',
  propSubheading: 'Укажите основные данные, чтобы начать управлять портфелем с первого дня.',
  addressCardTitle: 'Где находится ваш объект?',
  addressCardSubtitle: 'Введите название и адрес объекта — мы сразу отметим его на карте.',
  propertyNameLabel: 'Название объекта',
  propertyNamePlaceholder: 'напр. Апартаменты в центре',
  propertyImageLabel: 'Фото объекта',
  uploadPhotoPrompt: 'Загрузить фото',
  uploadPhotoSub: 'JPG или PNG (необязательно)',
  changePhoto: 'Изменить',
  removePhoto: 'Удалить',
  locationLabel: 'Расположение',
  currentLocationBtn: 'Текущее местоположение',
  locatingText: 'Определение...',
  addressPlaceholder: 'Введите улицу, город или район...',
  typeCurrencyTitle: 'Тип объекта и валюта',
  typeCurrencySubtitle: 'Выберите категорию недвижимости и основную валюту.',
  propertyTypeLabel: 'Тип объекта',
  propertyCurrencyLabel: 'Валюта объекта',
  types: {
    apartment: 'Квартира',
    house: 'Дом',
    office: 'Офис',
    store: 'Магазин',
    storage: 'Склад',
    condo: 'Кондо',
    land: 'Участок',
  },
  phaseTitle: 'Какой у вас текущий этап?',
  phaseSubtitle: 'Укажите текущую стадию жизненного цикла объекта.',
  phasePlanLabel: 'ПЛАН',
  phasePlanTag: 'Покупка и планирование',
  phasePlanDesc: 'Поиск, проверка документов, финансирование и этапы до покупки.',
  phaseWorkLabel: 'РАБОТЫ',
  phaseWorkTag: 'Ремонт и подготовка',
  phaseWorkDesc: 'Ремонт, работа с подрядчиками, улучшения и меблировка.',
  phaseReadyLabel: 'ГОТОВ',
  phaseReadyTag: 'Аренда и управление',
  phaseReadyDesc: 'Готов к заселению, учёт аренды, счетов и синхронизация календарей.',
  docsTitle: 'Загрузите документы',
  docsSubtitle: 'Добавьте 2D-планировку или файлы сейчас, либо пропустите этот шаг.',
  floorPlanLabel: '2D-планировка и 3D-модель',
  uploadFloorPlanTitle: 'Загрузить 2D-планировку',
  uploadFloorPlanSub: 'PDF, DOCX, PNG, JPG (до 5 МБ). ИИ проверит и создаст 3D-модель.',
  chooseFloorPlanBtn: 'Выбрать планировку',
  uploadDocsLabel: 'Загрузка документов',
  uploadDocsTitle: 'Договоры, чеки и документы',
  saveTitle: 'Проверьте и сохраните объект',
  saveSubtitle: 'Всё готово. Сохраните данные и перейдите к созданию аккаунта.',
  saveAndContinueBtn: 'Сохранить и перейти к аккаунту',
  previewTitle: 'Предпросмотр объекта',
  previewSubtitle: 'Обновляется автоматически по мере заполнения',
  previewEmptyName: 'Ваш первый объект',
  previewEmptyAddress: 'Введите адрес, чтобы увидеть метку на карте',
  previewNoPhase: 'Выберите этап',
  previewProgressTitle: 'Сводка настройки',
  accountHeading: 'Создайте аккаунт KeyCollect',
  accountSubheading: 'Ваш объект будет надёжно сохранён в личном кабинете.',
  accountAlreadyCreatedTitle: 'Аккаунт создан',
  accountAlreadyCreatedDesc: 'Вы вошли в систему, а первый объект уже сохранён.',
  continueAsGuest: 'Продолжить как гость',
  continueWithGoogle: 'Продолжить с Google',
  continueWithApple: 'Продолжить с Apple',
  orDivider: 'ИЛИ',
  emailLabel: 'Электронная почта',
  passwordLabel: 'Пароль',
  createAccountCta: 'Создать аккаунт и сохранить объект',
  integrationsHeading: 'Подключите платформы бронирования',
  integrationsSubheading: 'Синхронизируйте календари Airbnb, Booking.com и Agoda.',
  connectedLabel: 'Подключено',
  notConnectedLabel: 'Не подключено',
  configureSyncBtn: 'Настроить синхронизацию',
  trialHeading: 'Попробуйте PRO бесплатно',
  trialSubheading: (days: number) =>
    days > 0
      ? `Начните с ${days} дней KeyCollect PRO бесплатно — карта не требуется.`
      : 'Откройте безлимитные объекты и ИИ-инструменты с KeyCollect PRO.',
  trialBadge: (days: number) => `${days} ДНЕЙ БЕСПЛАТНО`,
  trialCardTitle: (days: number) => `Бесплатный PRO на ${days} дней готов`,
  startFreeTrialBtn: (days: number) => `Начать ${days}-дневный пробный период`,
  orUpgradeNow: 'Или оформите PRO сейчас',
  monthlyLabel: 'Ежемесячно',
  yearlyLabel: 'Ежегодно (-20%)',
  perMonth: '/ мес.',
  subscribeProBtn: 'Оформить PRO',
  lastQHeading: 'Откуда вы о нас узнали?',
  lastQSubheading: 'Один короткий вопрос перед переходом в панель управления.',
  referralOptions: [
    { id: 'app_store', label: 'Поиск в App Store' },
    { id: 'google_search', label: 'Поиск в Google' },
    { id: 'facebook_instagram', label: 'Facebook или Instagram' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'friend_colleague', label: 'Друг или коллега' },
    { id: 'podcast', label: 'Подкаст' },
    { id: 'other', label: 'Другое' },
  ],
  finishSetupBtn: 'Завершить настройку',
  allSetTitle: 'Всё готово!',
  allSetSubtitle: 'Ваш объект и рабочее пространство KeyCollect готовы к работе.',
  goToDashboardBtn: 'Перейти в панель управления',
  noneSkipped: 'Пропущено',
};

const FR: OnboardingCopy = {
  ...EN,
  loginBtn: 'Connexion',
  languageLabel: 'Langue',
  lightMode: 'Mode clair',
  darkMode: 'Mode sombre',
  stepProperty: 'Bien',
  stepAccount: 'Compte',
  stepIntegrations: 'Intégrations',
  stepFreeTrial: 'Essai gratuit',
  stepLastQuestion: 'Dernière question',
  subStepAddress: 'Adresse',
  subStepTypeCurrency: 'Type & Devise',
  subStepPhase: 'Phase',
  subStepDocuments: 'Documents',
  subStepSave: 'Enregistrer',
  continueBtn: 'Continuer',
  backBtn: 'Retour',
  skipBtn: 'Ignorer',
  optionalTag: 'Optionnel',
  requiredHint: 'Remplissez les champs requis pour continuer',
  propHeading: 'Ajoutez votre premier bien',
  propSubheading: 'Commencez par l’essentiel pour configurer votre portefeuille dès aujourd’hui.',
  addressCardTitle: 'Où se situe votre bien ?',
  addressCardSubtitle: 'Saisissez le nom et l’adresse du bien pour l’afficher sur votre carte.',
  propertyNameLabel: 'Nom du bien',
  propertyNamePlaceholder: 'ex. Villa Soleil',
  propertyImageLabel: 'Photo du bien',
  uploadPhotoPrompt: 'Importer une photo',
  uploadPhotoSub: 'JPG ou PNG haute résolution (optionnel)',
  locationLabel: 'Localisation',
  currentLocationBtn: 'Position actuelle',
  locatingText: 'Localisation...',
  addressPlaceholder: 'Adresse, ville ou quartier...',
  typeCurrencyTitle: 'Type de bien & devise',
  typeCurrencySubtitle: 'Sélectionnez la catégorie et la devise principale de ce bien.',
  propertyTypeLabel: 'Type de bien',
  propertyCurrencyLabel: 'Devise du bien',
  types: {
    apartment: 'Appartement',
    house: 'Maison',
    office: 'Bureau',
    store: 'Boutique',
    storage: 'Stockage',
    condo: 'Condo',
    land: 'Terrain',
  },
  phaseTitle: 'Quelle est votre phase actuelle ?',
  phaseSubtitle: 'Indiquez l’avancement actuel pour adapter vos outils de gestion.',
  phasePlanLabel: 'PLAN',
  phasePlanTag: 'Acquisition & Planification',
  phasePlanDesc: 'Recherche, financement, permis et étapes préalables à l’achat.',
  phaseWorkLabel: 'TRAVAUX',
  phaseWorkTag: 'Rénovation & Préparation',
  phaseWorkDesc: 'Travaux de rénovation, artisans, améliorations et ameublement.',
  phaseReadyLabel: 'PRÊT',
  phaseReadyTag: 'Location & Exploitation',
  phaseReadyDesc: 'Prêt pour locataires ou voyageurs, loyers, charges et synchronisation.',
  docsTitle: 'Importer des documents',
  docsSubtitle: 'Ajoutez un plan 2D ou vos documents maintenant, ou passez cette étape.',
  floorPlanLabel: 'Plan 2D & Modèle 3D',
  uploadFloorPlanTitle: 'Importer un plan 2D',
  chooseFloorPlanBtn: 'Choisir un plan',
  uploadDocsLabel: 'Documents du bien',
  uploadDocsTitle: 'Baux, actes ou factures',
  saveTitle: 'Vérifier et enregistrer',
  saveSubtitle: 'Tout est prêt. Enregistrez votre bien et créez votre compte ensuite.',
  saveAndContinueBtn: 'Enregistrer et créer le compte',
  previewTitle: 'Aperçu en direct',
  previewSubtitle: 'Se met à jour automatiquement à chaque étape',
  previewEmptyName: 'Votre premier bien',
  previewEmptyAddress: 'Saisissez une adresse pour la localiser sur la carte',
  previewNoPhase: 'Choisissez une phase',
  previewProgressTitle: 'Résumé de configuration',
  accountHeading: 'Créez votre compte KeyCollect',
  accountSubheading: 'Votre bien sera immédiatement enregistré dans votre espace sécurisé.',
  accountAlreadyCreatedTitle: 'Votre compte est prêt',
  accountAlreadyCreatedDesc: 'Vous êtes connecté et votre premier bien est enregistré.',
  continueAsGuest: 'Continuer en tant qu’invité',
  continueWithGoogle: 'Continuer avec Google',
  continueWithApple: 'Continuer avec Apple',
  orDivider: 'OU',
  emailLabel: 'Adresse e-mail',
  passwordLabel: 'Mot de passe',
  createAccountCta: 'Créer le compte & enregistrer',
  integrationsHeading: 'Connecter vos plateformes',
  integrationsSubheading: 'Synchronisez vos calendriers Airbnb, Booking.com et Agoda.',
  connectedLabel: 'Connecté',
  notConnectedLabel: 'Non connecté',
  configureSyncBtn: 'Configurer la synchro',
  trialHeading: 'Profitez de PRO gratuitement',
  trialSubheading: (days: number) =>
    days > 0
      ? `Démarrez avec ${days} jours d’essai PRO offerts — sans carte bancaire aujourd’hui.`
      : 'Débloquez les biens illimités et les outils IA avec KeyCollect PRO.',
  trialBadge: (days: number) => `ESSAI GRATUIT ${days} JOURS`,
  trialCardTitle: (days: number) => `Votre essai PRO de ${days} jours est prêt`,
  startFreeTrialBtn: (days: number) => `Démarrer mon essai de ${days} jours`,
  orUpgradeNow: 'Ou passer à PRO maintenant',
  monthlyLabel: 'Mensuel',
  yearlyLabel: 'Annuel (-20%)',
  perMonth: '/ mois',
  subscribeProBtn: 'S’abonner à PRO',
  lastQHeading: 'Comment nous avez-vous connus ?',
  lastQSubheading: 'Une dernière petite question avant d’accéder à votre tableau de bord.',
  referralOptions: [
    { id: 'app_store', label: 'Recherche App Store' },
    { id: 'google_search', label: 'Recherche Google' },
    { id: 'facebook_instagram', label: 'Facebook ou Instagram' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'friend_colleague', label: 'Ami ou collègue' },
    { id: 'podcast', label: 'Podcast' },
    { id: 'other', label: 'Autre' },
  ],
  finishSetupBtn: 'Terminer la configuration',
  allSetTitle: 'Tout est prêt !',
  allSetSubtitle: 'Votre bien et votre espace KeyCollect sont prêts.',
  goToDashboardBtn: 'Accéder à mon tableau de bord',
  noneSkipped: 'Ignoré pour l’instant',
};

const ZH: OnboardingCopy = {
  ...EN,
  loginBtn: '登录',
  languageLabel: '语言',
  lightMode: '浅色模式',
  darkMode: '深色模式',
  stepProperty: '房产',
  stepAccount: '账户',
  stepIntegrations: '平台集成',
  stepFreeTrial: '免费试用',
  stepLastQuestion: '最后一个问题',
  subStepAddress: '地址',
  subStepTypeCurrency: '类型与货币',
  subStepPhase: '当前阶段',
  subStepDocuments: '文档',
  subStepSave: '保存',
  continueBtn: '继续',
  backBtn: '返回',
  skipBtn: '跳过',
  optionalTag: '可选',
  requiredHint: '请先填写必填项以继续',
  propHeading: '添加您的第一套房产',
  propSubheading: '从核心信息开始，立即搭建您的房产投资组合。',
  addressCardTitle: '您的房产位于哪里？',
  addressCardSubtitle: '输入房产名称和地址，我们将立即在地图上标记。',
  propertyNameLabel: '房产名称',
  propertyNamePlaceholder: '例如：阳光海景公寓',
  propertyImageLabel: '房产封面图片',
  uploadPhotoPrompt: '点击上传图片',
  uploadPhotoSub: '高清 JPG 或 PNG（可选）',
  locationLabel: '位置详情',
  currentLocationBtn: '当前位置',
  locatingText: '定位中...',
  addressPlaceholder: '输入街道地址、城市或区域...',
  typeCurrencyTitle: '房产类型与货币',
  typeCurrencySubtitle: '选择该房产的类别及记账货币。',
  propertyTypeLabel: '房产类型',
  propertyCurrencyLabel: '房产货币',
  types: {
    apartment: '公寓',
    house: '别墅/独栋',
    office: '办公室',
    store: '商铺',
    storage: '仓库',
    condo: '产权公寓',
    land: '土地',
  },
  phaseTitle: '您目前处于哪个阶段？',
  phaseSubtitle: '选择房产所处周期，系统将自动匹配管理流程。',
  phasePlanLabel: '规划中',
  phasePlanTag: '购置与规划',
  phasePlanDesc: '选房评估、融资、审批及购置前筹备任务。',
  phaseWorkLabel: '装修中',
  phaseWorkTag: '翻新与筹备',
  phaseWorkDesc: '装修施工、供应商对接、升级改造与软装布置。',
  phaseReadyLabel: '就绪',
  phaseReadyTag: '出租与运营',
  phaseReadyDesc: '已准备好迎客出租，管理租客、账单及日历同步。',
  docsTitle: '上传房产文档',
  docsSubtitle: '可上传 2D 户型图或重要合同文件，也可稍后再添加。',
  floorPlanLabel: '2D 户型图与 3D 模型',
  uploadFloorPlanTitle: '上传 2D 户型图',
  chooseFloorPlanBtn: '选择户型图',
  uploadDocsLabel: '上传文档',
  uploadDocsTitle: '上传合同、产权证或票据',
  saveTitle: '确认并保存房产',
  saveSubtitle: '信息已准备就绪，保存后即可创建您的账户。',
  saveAndContinueBtn: '保存并创建账户',
  previewTitle: '房产实时预览',
  previewSubtitle: '随您的选择自动更新',
  previewEmptyName: '您的第一套房产',
  previewEmptyAddress: '输入地址后将在地图上显示定位',
  previewNoPhase: '请选择阶段',
  previewProgressTitle: '设置进度摘要',
  accountHeading: '创建您的 KeyCollect 账户',
  accountSubheading: '创建后系统将自动安全保存您刚刚填写的房产。',
  accountAlreadyCreatedTitle: '账户已就绪',
  accountAlreadyCreatedDesc: '您已登录，第一套房产已保存至您的工作区。',
  continueAsGuest: '游客模式体验',
  continueWithGoogle: '使用 Google 继续',
  continueWithApple: '使用 Apple 继续',
  orDivider: '或',
  emailLabel: '电子邮箱',
  passwordLabel: '密码',
  createAccountCta: '创建账户并保存房产',
  integrationsHeading: '连接预订平台',
  integrationsSubheading: '同步 Airbnb、Booking.com 或 Agoda 日历，避免重复预订。',
  connectedLabel: '已连接',
  notConnectedLabel: '未连接',
  configureSyncBtn: '配置同步',
  trialHeading: '免费体验完整 PRO 功能',
  trialSubheading: (days: number) =>
    days > 0
      ? `立即开启 ${days} 天 KeyCollect PRO 免费试用 — 今日无需信用卡。`
      : '升级 KeyCollect PRO，解锁无限房产与 AI 工具。',
  trialBadge: (days: number) => `${days} 天免费试用`,
  trialCardTitle: (days: number) => `您的 ${days} 天 PRO 免费试用已就绪`,
  startFreeTrialBtn: (days: number) => `开始 ${days} 天免费试用`,
  orUpgradeNow: '或立即订阅 PRO',
  monthlyLabel: '按月付费',
  yearlyLabel: '按年付费（省 20%）',
  perMonth: '/ 月',
  subscribeProBtn: '订阅 PRO',
  lastQHeading: '您是如何了解到我们的？',
  lastQSubheading: '进入仪表盘前的最后一个小问题。',
  referralOptions: [
    { id: 'app_store', label: '应用商店搜索' },
    { id: 'google_search', label: 'Google 搜索' },
    { id: 'facebook_instagram', label: 'Facebook 或 Instagram' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'friend_colleague', label: '朋友或同事推荐' },
    { id: 'podcast', label: '播客' },
    { id: 'other', label: '其他' },
  ],
  finishSetupBtn: '完成设置',
  allSetTitle: '全部设置完成！',
  allSetSubtitle: '您的房产与 KeyCollect 工作区已准备就绪。',
  goToDashboardBtn: '前往我的仪表盘',
  noneSkipped: '暂已跳过',
};

const AR: OnboardingCopy = {
  ...EN,
  loginBtn: 'تسجيل الدخول',
  languageLabel: 'اللغة',
  lightMode: 'الوضع الفاتح',
  darkMode: 'الوضع الداكن',
  stepProperty: 'العقار',
  stepAccount: 'الحساب',
  stepIntegrations: 'التكاملات',
  stepFreeTrial: 'تجربة مجانية',
  stepLastQuestion: 'سؤال أخير',
  subStepAddress: 'العنوان',
  subStepTypeCurrency: 'النوع والعملة',
  subStepPhase: 'المرحلة',
  subStepDocuments: 'المستندات',
  subStepSave: 'حفظ',
  continueBtn: 'متابعة',
  backBtn: 'رجوع',
  skipBtn: 'تخطي',
  optionalTag: 'اختياري',
  requiredHint: 'أكمل الحقول المطلوبة للمتابعة',
  propHeading: 'أضف عقارك الأول',
  propSubheading: 'ابدأ بالأساسيات لتجهيز محفظتك العقارية من اليوم الأول.',
  addressCardTitle: 'أين يقع عقارك؟',
  addressCardSubtitle: 'أدخل اسم العقار وعنوانه وسنثبته مباشرة على الخريطة.',
  propertyNameLabel: 'اسم العقار',
  propertyNamePlaceholder: 'مثال: شقة وسط المدينة',
  propertyImageLabel: 'صورة العقار',
  uploadPhotoPrompt: 'اضغط لرفع صورة',
  uploadPhotoSub: 'JPG أو PNG عالية الدقة (اختياري)',
  locationLabel: 'تفاصيل الموقع',
  currentLocationBtn: 'موقعي الحالي',
  locatingText: 'جارٍ تحديد الموقع...',
  addressPlaceholder: 'أدخل العنوان أو المدينة أو المنطقة...',
  typeCurrencyTitle: 'نوع العقار والعملة',
  typeCurrencySubtitle: 'اختر فئة العقار والعملة المستخدمة لإدارته.',
  propertyTypeLabel: 'نوع العقار',
  propertyCurrencyLabel: 'عملة العقار',
  types: {
    apartment: 'شقة',
    house: 'منزل',
    office: 'مكتب',
    store: 'متجر',
    storage: 'مخزن',
    condo: 'شقة تمليك',
    land: 'أرض',
  },
  phaseTitle: 'ما هي مرحلتك الحالية؟',
  phaseSubtitle: 'أخبرنا بمرحلة العقار الحالية لنخصص أدوات الإدارة لك.',
  phasePlanLabel: 'تخطيط',
  phasePlanTag: 'الشراء والتخطيط',
  phasePlanDesc: 'البحث عن العقار، التمويل، التراخيص ومهام ما قبل الشراء.',
  phaseWorkLabel: 'عمل',
  phaseWorkTag: 'التجديد والتجهيز',
  phaseWorkDesc: 'أعمال التجديد، التنسيق مع المقاولين، والتأثيث.',
  phaseReadyLabel: 'جاهز',
  phaseReadyTag: 'التأجير والتشغيل',
  phaseReadyDesc: 'جاهز للمستأجرين أو الضيوف، تتبع الإيجار والفواتير ومزامنة التقويم.',
  docsTitle: 'رفع مستندات العقار',
  docsSubtitle: 'أرفق مخطط الطابق 2D أو الملفات المهمة الآن، أو تخطَّ هذه الخطوة لاحقاً.',
  floorPlanLabel: 'مخطط 2D ونموذج 3D',
  uploadFloorPlanTitle: 'رفع مخطط الطابق 2D',
  chooseFloorPlanBtn: 'اختر مخطط الطابق',
  uploadDocsLabel: 'رفع المستندات',
  uploadDocsTitle: 'عقود الإيجار أو الفواتير أو المستندات',
  saveTitle: 'مراجعة وحفظ العقار',
  saveSubtitle: 'كل شيء جاهز. احفظ تفاصيل عقارك وأنشئ حسابك في الخطوة التالية.',
  saveAndContinueBtn: 'حفظ والمتابعة إلى الحساب',
  previewTitle: 'معاينة مباشرة للعقار',
  previewSubtitle: 'تتحدث تلقائياً مع كل اختيار تقوم به',
  previewEmptyName: 'عقارك الأول',
  previewEmptyAddress: 'أدخل العنوان لعرضه على الخريطة',
  previewNoPhase: 'اختر المرحلة',
  previewProgressTitle: 'ملخص الإعداد',
  accountHeading: 'أنشئ حساب KeyCollect الخاص بك',
  accountSubheading: 'سيتم حفظ عقارك بأمان فور إنشاء الحساب.',
  accountAlreadyCreatedTitle: 'حسابك جاهز',
  accountAlreadyCreatedDesc: 'تم تسجيل دخولك وحفظ عقارك الأول بنجاح.',
  continueAsGuest: 'المتابعة كضيف',
  continueWithGoogle: 'المتابعة باستخدام Google',
  continueWithApple: 'المتابعة باستخدام Apple',
  orDivider: 'أو',
  emailLabel: 'البريد الإلكتروني',
  passwordLabel: 'كلمة المرور',
  createAccountCta: 'إنشاء الحساب وحفظ العقار',
  integrationsHeading: 'ربط منصات الحجز',
  integrationsSubheading: 'زامن تقويمات Airbnb و Booking.com و Agoda لتجنب الحجوزات المزدوجة.',
  connectedLabel: 'متصل',
  notConnectedLabel: 'غير متصل',
  configureSyncBtn: 'إعداد المزامنة',
  trialHeading: 'استمتع بجميع مزايا PRO مجاناً',
  trialSubheading: (days: number) =>
    days > 0
      ? `ابدأ بتجربة مجانية لمدة ${days} أيام لـ KeyCollect PRO — بدون بطاقة ائتمان اليوم.`
      : 'احصل على عقارات غير محدودة وأدوات الذكاء الاصطناعي مع KeyCollect PRO.',
  trialBadge: (days: number) => `تجربة مجانية ${days} أيام`,
  trialCardTitle: (days: number) => `تجربتك المجانية لـ PRO لمدة ${days} أيام جاهزة`,
  startFreeTrialBtn: (days: number) => `ابدأ التجربة المجانية (${days} أيام)`,
  orUpgradeNow: 'أو اشترك في PRO الآن',
  monthlyLabel: 'شهري',
  yearlyLabel: 'سنوي (وفر 20%)',
  perMonth: '/ شهرياً',
  subscribeProBtn: 'الاشتراك في PRO',
  lastQHeading: 'كيف سمعت عنا؟',
  lastQSubheading: 'سؤال سريع قبل فتح لوحة التحكم الخاصة بك.',
  referralOptions: [
    { id: 'app_store', label: 'البحث في App Store' },
    { id: 'google_search', label: 'بحث Google' },
    { id: 'facebook_instagram', label: 'فيسبوك أو إنستغرام' },
    { id: 'youtube', label: 'يوتيوب' },
    { id: 'friend_colleague', label: 'صديق أو زميل' },
    { id: 'podcast', label: 'بودكاست' },
    { id: 'other', label: 'أخرى' },
  ],
  finishSetupBtn: 'إنهاء الإعداد',
  allSetTitle: 'تم الإعداد بنجاح!',
  allSetSubtitle: 'عقارك ومساحة عمل KeyCollect جاهزان للإدارة.',
  goToDashboardBtn: 'الانتقال إلى لوحة التحكم',
  noneSkipped: 'تم التخطي حالياً',
};

export const ONBOARDING_COPY: Record<Language, OnboardingCopy> = {
  en: EN,
  he: HE,
  ru: RU,
  fr: FR,
  zh: ZH,
  ar: AR,
};

export function getOnboardingCopy(lang: Language): OnboardingCopy {
  return ONBOARDING_COPY[lang] || EN;
}
