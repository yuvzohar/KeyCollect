import { Property } from '../types';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';

export const DEMO_PROPERTY_ID_PREFIX = 'prop-demo-';
export const DEMO_PROPERTY_NAME = 'Demo Property';
export const DEMO_PROPERTY_ADDRESS = '12 Park Lane NYC';
export const DEMO_PROPERTY_IMAGE = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750';

function relativeIsoDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

export function getDemoPropertyId(userId?: string): string {
  const cleanUid = (userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${DEMO_PROPERTY_ID_PREFIX}${cleanUid}`;
}

export function isDemoPropertyItem(property: any): boolean {
  if (!property) return false;
  return Boolean(
    property.isDemoProperty ||
    (property.id && String(property.id).startsWith(DEMO_PROPERTY_ID_PREFIX)) ||
    (property.name === DEMO_PROPERTY_NAME && property.address === DEMO_PROPERTY_ADDRESS)
  );
}

export function isDemoPropertyDeleted(userId?: string, isGuest?: boolean): boolean {
  if (isGuest || !userId || userId === 'guest') {
    return safeLocalStorageGetItem('demo_property_deleted_guest') === 'true';
  }
  return safeLocalStorageGetItem(`demo_property_deleted_${userId}`) === 'true';
}

export function markDemoPropertyDeleted(userId?: string, isGuest?: boolean): void {
  if (isGuest || !userId || userId === 'guest') {
    safeLocalStorageSetItem('demo_property_deleted_guest', 'true');
  } else {
    safeLocalStorageSetItem(`demo_property_deleted_${userId}`, 'true');
  }
}

/**
 * Creates a fresh, locale-aware onboarding demo property with relative due dates
 * anchored to today so sample items are never stale or overdue on day one.
 */
export function createOnboardingDemoProperty(userId?: string, explicitLang?: string): Property {
  const uid = userId || 'guest';
  const lang = explicitLang || safeLocalStorageGetItem('app_language') || 'en';
  const propId = getDemoPropertyId(uid);

  const localized =
    lang === 'he'
      ? {
          name: 'נכס לדוגמה — דירת גן',
          address: 'שדרות רוטשילד 42, תל אביב',
          currency: 'ILS (₪)',
          task1: 'בדיקת מזגן תקופתית',
          bill1: 'ועד בית ומים',
        }
      : lang === 'ar'
      ? {
          name: 'عقار تجريبي — شقة عصرية',
          address: 'شارع الشيخ زايد 18، دبي',
          currency: 'AED (د.إ)',
          task1: 'فحص التكييف الموسمي',
          bill1: 'فاتورة المياه والخدمات',
        }
      : {
          name: DEMO_PROPERTY_NAME,
          address: DEMO_PROPERTY_ADDRESS,
          currency: 'USD ($)',
          task1: 'Seasonal HVAC inspection',
          bill1: 'Monthly utilities & water',
        };

  return {
    id: propId,
    name: localized.name,
    address: localized.address,
    type: 'house',
    status: 'planning',
    currency: localized.currency,
    image: DEMO_PROPERTY_IMAGE,
    ownerId: uid,
    isUserCreated: true,
    isGenuine: true,
    isDemoProperty: true,
    createdAt: new Date().toISOString(),
    milestones: [],
    tasks: [
      {
        id: `${propId}-task-1`,
        name: localized.task1,
        dueDate: relativeIsoDate(4),
        completed: false,
        phase: 'planning',
      } as any,
    ],
    bills: [
      {
        id: `${propId}-bill-1`,
        name: localized.bill1,
        amount: 180,
        dueDate: relativeIsoDate(8),
        paid: false,
        status: 'Pending',
        category: 'Utilities',
        phase: 'planning',
      } as any,
    ],
    contacts: [],
    planningCompleted: false,
    workCompleted: false,
  };
}

/**
 * Ensures demo property is included for new users (both guests and signed up)
 * if show_onboarding_demo_property is true and user hasn't deleted it.
 * If show_onboarding_demo_property is false or user deleted it, filters it out.
 */
export function resolvePropertiesWithDemo(
  currentProperties: Property[],
  userId?: string,
  isGuest?: boolean,
  showDemo: boolean = true
): Property[] {
  const safeList = (currentProperties || []).filter(Boolean);
  if (!showDemo) {
    return safeList.filter(p => !isDemoPropertyItem(p));
  }
  const deleted = isDemoPropertyDeleted(userId, isGuest);
  if (deleted) {
    return safeList.filter(p => !isDemoPropertyItem(p));
  }
  if (safeList.some(p => isDemoPropertyItem(p))) {
    return safeList;
  }
  if (safeList.length === 0) {
    const demo = createOnboardingDemoProperty(userId || (isGuest ? 'guest' : undefined));
    return [demo];
  }
  return safeList;
}
