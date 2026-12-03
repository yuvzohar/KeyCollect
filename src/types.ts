// Shared Application TypeScript Types & Interfaces

export type Screen = 
  | 'auth' 
  | 'splash' 
  | 'manager' 
  | 'calendar'
  | 'dashboard' 
  | 'add' 
  | 'detail' 
  | 'settings' 
  | 'tools' 
  | 'stats' 
  | 'contacts' 
  | 'design' 
  | 'add-milestone' 
  | 'add_milestone'
  | 'view-milestone' 
  | 'view_milestone'
  | 'add-tenant' 
  | 'add_tenant'
  | 'add-task' 
  | 'add_task'
  | 'add-bill' 
  | 'add_bill'
  | 'language-settings' 
  | 'language_settings'
  | 'account-settings' 
  | 'account_settings'
  | 'add-contact' 
  | 'add_contact'
  | 'add-expense' 
  | 'add_expense'
  | 'suppliers-services' 
  | 'suppliers_services'
  | 'integrations' 
  | 'notifications' 
  | 'reminders'
  | 'subscription'
  | 'general' 
  | 'advanced' 
  | 'support' 
  | 'about' 
  | 'billing' 
  | 'guides' 
  | 'blogs' 
  | 'blog-article'
  | 'blog_article'
  | string;

export type TransitionDirection = 'push' | 'push_back' | 'slide_up' | 'none';

export interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  status: string;
  image: string | null;
  currency?: string;
  ownerId?: string;
  milestones?: Milestone[];
  tasks?: MilestoneTask[];
  bills?: Bill[];
  contacts?: MilestoneContact[];
  planningCompleted?: boolean;
  workCompleted?: boolean;
  serviceIds?: string[];
  keyboxPin?: string;
  isUserCreated?: boolean;
  isGenuine?: boolean;
  imported?: boolean;
  isDemoProperty?: boolean;
  createdAt?: string;
  floorPlan?: PropertyFloorPlan;
  files?: PropertyFile[];
  calendarEvents?: CalendarCustomItem[];
  phaseHistory?: PropertyPhaseHistory;
  firestoreDocId?: string;
}

export interface PropertyPhaseHistory {
  planningStart?: string;
  planningEnd?: string;
  workStart?: string;
  workEnd?: string;
  readyStart?: string;
}

export type CalendarItemCategory =
  | 'milestone'
  | 'task'
  | 'expense'
  | 'income'
  | 'tenant_arrival'
  | 'event'
  | 'other';

export interface CalendarCustomItem {
  id: string;
  propertyId: string;
  type: 'event' | 'income' | 'other';
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  amount?: number;
  status: 'scheduled' | 'completed' | 'pending' | 'paid' | 'cancelled';
  notes?: string;
  phase?: 'planning' | 'work' | 'ready';
  createdAt?: string;
}

export type ExternalCalendarProvider =
  | 'ical_file'
  | 'ical_url'
  | 'google_calendar'
  | 'microsoft_outlook'
  | 'apple_icloud'
  | 'notion_calendar';

export type ExternalCalendarConnectionMode = 'ical_file' | 'ical_url' | 'mcp' | 'api_key';

export interface ExternalCalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  description?: string;
  location?: string;
  status?: 'scheduled' | 'cancelled';
}

export interface ExternalCalendarSource {
  id: string;
  name: string;
  provider: ExternalCalendarProvider;
  connectionMode: ExternalCalendarConnectionMode;
  sourceUrl?: string;
  mcpServerUrl?: string;
  hasApiKey?: boolean;
  fileName?: string;
  color: string;
  enabled: boolean;
  visible: boolean;
  lastSyncedAt: string;
  events: ExternalCalendarEvent[];
}

export interface HolidayCountryConfig {
  code: string; // ISO 3166-1 alpha-2 e.g. 'US', 'IL', 'GR'
  name: string;
  flag: string;
  enabled: boolean;
  visible: boolean;
}

export interface PropertyFile {
  id: string;
  name: string;
  size: number;
  type: string; // e.g. docx, pdf, txt, png, jpg, jpeg
  dataUrl?: string; // Base64
  url?: string;
  uploadedAt: string;
}

export interface FloorPlanFurniture {
  type: 'sofa' | 'bed' | 'table' | 'chairs' | 'kitchen-counter' | 'tv-unit' | 'toilet' | 'vanity' | 'wardrobe' | 'desk' | 'coffee-table' | 'plant' | string;
  x: number;
  z: number;
  rotation?: number;
}

export interface FloorPlanDoor {
  wall: 'north' | 'south' | 'east' | 'west';
  offset: number;
  width?: number;
}

export interface FloorPlanWindow {
  wall: 'north' | 'south' | 'east' | 'west';
  offset: number;
  width?: number;
}

export interface FloorPlanRoom {
  id: string;
  name: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  flooringType?: 'hardwood' | 'tile' | 'marble' | 'carpet' | 'concrete' | string;
  color?: string;
  doors?: FloorPlanDoor[];
  windows?: FloorPlanWindow[];
  furniture?: FloorPlanFurniture[];
}

export interface FloorPlanWall {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  thickness?: number;
  height?: number;
  type?: 'exterior' | 'interior';
}

export interface FloorPlan3DModelData {
  totalAreaSqM?: number;
  ceilingHeight?: number;
  buildingType?: string;
  rooms: FloorPlanRoom[];
  walls?: FloorPlanWall[];
  architecturalSummary?: string;
}

export interface PropertyFloorPlan {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  previewUrl?: string;
  uploadedAt: string;
  isValid: boolean;
  validationExplanation?: string;
  model3D?: FloorPlan3DModelData;
}

export interface Bill {
  id: string;
  propertyId: string;
  name: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Paid';
  category?: string;
  notes?: string;
  reminderDate?: string;
  notified?: boolean;
  attachments?: { id: string; name: string; type: string; url?: string }[];
  phase?: 'planning' | 'work' | 'ready';
  recurringInterval?: 'one-time' | 'weekly' | 'monthly' | '3-months' | '6-months' | 'yearly';
  recurringAmount?: number;
  createdAt?: string;
}

export interface AppDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  url: string;
}

export interface SupplierFile {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'text' | 'document';
  url?: string;
}

export interface SupplierService {
  id: string;
  name: string;
  category: string;
  details?: string;
  phone?: string;
  email?: string;
  address?: string;
  files?: SupplierFile[];
  propertyId?: string;
}

export interface TenantFile {
  id: string;
  name: string;
  size: number;
  type: string; // e.g. text/plain, application/pdf, image/png, application/zip
  dataUrl: string; // Base64
  url?: string;
  uploadedAt: string;
}

export interface Tenant {
  id: string;
  propertyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  title: string;
  startDate: string;
  endDate: string;
  bookingSource: string;
  paymentFrequency: 'Once' | 'Monthly' | 'Weekly' | 'Annual';
  recurringDate: string;
  amount: string;
  paymentMethod: 'Debit Card' | 'Bank' | 'Cash';
  image: string | null;
  addToContacts: boolean;
  files?: TenantFile[];
  ownerId?: string;
  createdAt?: string;
  firestoreDocId?: string;
}

export interface AppImage {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  url: string;
}

export interface MilestoneTask {
  id: string;
  name: string;
  notes: string;
  reminderDate: Date | null;
  dueDate: Date | null;
  completed: boolean;
  notified?: boolean;
  phase?: 'planning' | 'work' | 'ready';
  milestoneId?: string;
}

export interface MilestoneReminder {
  id: string;
  name: string;
  description: string;
  date: Date;
  notified?: boolean;
}

export interface MilestoneExpense {
  id: string;
  name: string;
  amount: number;
  details: string;
  date: string;
  createdAt?: string;
}

export interface MilestoneContact {
  id: string;
  firstName: string;
  lastName: string;
  profession: string;
  company: string;
  phone: string;
  email: string;
  notes: string;
  imageUrl?: string | null;
  notified: boolean;
  phase?: 'planning' | 'work' | 'ready';
}

export interface Milestone {
  id: string;
  name: string;
  notes: string;
  date: Date;
  documents: AppDocument[];
  images: AppImage[];
  tasks: MilestoneTask[];
  expenses: MilestoneExpense[];
  contacts: MilestoneContact[];
  reminders: MilestoneReminder[];
  selectedContactIds: string[];
  phase?: 'planning' | 'work' | 'ready';
}

export interface UserProfile {
  name: string;
  fullName?: string;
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
  welcomeEmailSent?: boolean;
  hubspotSynced?: boolean;
  hubspotCustomerId?: string;
  androidPromoShown?: boolean;
  demoPropertyDeleted?: boolean;
  referralSource?: string;
  referralSourceOther?: string;
  onboardingCompleted?: boolean;
  calendarViewMode?: 'month' | 'week' | 'day';
  externalCalendars?: ExternalCalendarSource[];
  holidayCountries?: HolidayCountryConfig[];
  hidePropertyCurrencyChangeAlert?: boolean;
}

export interface NavigationState {
  screen: Screen;
  currentScreen?: Screen;
  lastScreen?: Screen | null;
  direction?: TransitionDirection;
  selectedPropertyId?: string;
}

export interface CSVValidationResult {
  valid: boolean;
  headers: string[];
  rowCount: number;
  sampleRows: string[][];
  errors: string[];
  validExpensesCount: number;
}

export interface DropdownOption {
  value: string;
  label: string;
  icon?: any;
}

export interface SystemAlertItem {
  id: string;
  type: 'system';
  title: string;
  description: string;
  target?: string;
  date: Date | string;
  completed?: boolean;
  systemAlertKey?: string;
  isSystem: true;
  category?: string;
}
