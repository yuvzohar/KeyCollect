import { Property, Tenant, MilestoneContact, SupplierService } from '../types';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';

export function getDefaultStarterProperties(userId: string = 'user-default'): {
  properties: Property[];
  tenants: Tenant[];
  contacts: MilestoneContact[];
  suppliers: SupplierService[];
} {
  const prop1Id = `sample-sunset-villa-${userId}`;
  const prop2Id = `sample-modern-loft-${userId}`;
  const prop3Id = `sample-storage-hub-${userId}`;

  const properties: Property[] = [
    {
      id: prop1Id,
      name: 'Sunset Heights Villa',
      address: '12 Park Lane NYC',
      type: 'house',
      currency: 'USD ($)',
      status: 'ready',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      ownerId: userId,
      planningCompleted: true,
      workCompleted: true,
      milestones: [
        {
          id: `m1-${prop1Id}`,
          name: 'Acquisition & Closing',
          notes: 'Completed deeds and title insurance transfer.',
          date: new Date('2026-06-15'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'planning'
        },
        {
          id: `m2-${prop1Id}`,
          name: 'Luxury Interior Renovation',
          notes: 'High-end hardwood floors, kitchen remodel, and smart lighting.',
          date: new Date('2026-07-20'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'work'
        },
        {
          id: `m3-${prop1Id}`,
          name: 'Active Tenant Leasing',
          notes: 'Long-term corporate tenant onboarded with guaranteed lease deposit.',
          date: new Date('2026-08-10'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'ready'
        }
      ],
      tasks: [
        { id: `t1-${prop1Id}`, milestoneId: `m2-${prop1Id}`, name: 'Smart Home & Security Installation', notes: 'Keypad access and cameras', completed: true, reminderDate: null, dueDate: new Date('2026-07-10'), phase: 'work' },
        { id: `t2-${prop1Id}`, milestoneId: `m2-${prop1Id}`, name: 'Designer Furnishing & Staging', notes: 'Living and master bedroom staged', completed: true, reminderDate: null, dueDate: new Date('2026-07-25'), phase: 'work' },
        { id: `t3-${prop1Id}`, milestoneId: `m3-${prop1Id}`, name: 'Premium Tenant Key Handover', notes: 'Signed lease checklist', completed: true, reminderDate: null, dueDate: new Date('2026-08-01'), phase: 'ready' }
      ],
      bills: [
        { id: `b1-${prop1Id}`, propertyId: prop1Id, name: 'Property Acquisition Tax', amount: 4500, date: '2026-06-18', category: 'Tax', status: 'Paid', phase: 'planning' },
        { id: `b2-${prop1Id}`, propertyId: prop1Id, name: 'Annual Homeowner Insurance', amount: 1200, date: '2026-07-01', category: 'Insurance', status: 'Paid', phase: 'planning' },
        { id: `b3-${prop1Id}`, propertyId: prop1Id, name: 'Landscaping & Pool Service', amount: 380, date: '2026-08-15', category: 'Maintenance', status: 'Pending', phase: 'ready' }
      ],
      contacts: [
        { id: `c1-${prop1Id}`, firstName: 'Robert', lastName: 'Vance', profession: 'Architect', company: 'Vance & Associates', phone: '+1 (212) 555-0192', email: 'vance@architects.ny', notes: 'Lead architectural designer', notified: false, phase: 'planning' },
        { id: `c2-${prop1Id}`, firstName: 'David', lastName: 'Miller', profession: 'General Contractor', company: 'Miller Contracting', phone: '+1 (212) 555-0843', email: 'david@millercontracting.com', notes: 'On-site general contractor', notified: false, phase: 'work' }
      ]
    },
    {
      id: prop2Id,
      name: 'Modern Downtown Loft',
      address: '450 Broadway St NYC',
      type: 'apartment',
      currency: 'USD ($)',
      status: 'work',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
      ownerId: userId,
      planningCompleted: true,
      workCompleted: false,
      milestones: [
        {
          id: `m1-${prop2Id}`,
          name: 'Permit & Architectural Review',
          notes: 'City approvals granted.',
          date: new Date('2026-07-01'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'planning'
        },
        {
          id: `m2-${prop2Id}`,
          name: 'Kitchen & Bathroom Modernization',
          notes: 'Plumbing roughed in, marble counters being installed.',
          date: new Date('2026-08-15'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'work'
        }
      ],
      tasks: [
        { id: `t1-${prop2Id}`, milestoneId: `m2-${prop2Id}`, name: 'Hardwood Flooring Polishing', notes: 'Oak stain and coat', completed: true, reminderDate: null, dueDate: new Date('2026-08-05'), phase: 'work' },
        { id: `t2-${prop2Id}`, milestoneId: `m2-${prop2Id}`, name: 'Custom Cabinetry & Countertops', notes: 'Quartz surface install', completed: false, reminderDate: null, dueDate: new Date('2026-08-20'), phase: 'work' }
      ],
      bills: [
        { id: `b1-${prop2Id}`, propertyId: prop2Id, name: 'Monthly HOA Community Fee', amount: 420, date: '2026-08-01', category: 'HOA', status: 'Paid', phase: 'work' },
        { id: `b2-${prop2Id}`, propertyId: prop2Id, name: 'Kitchen Renovation Materials', amount: 3600, date: '2026-08-12', category: 'Renovation', status: 'Pending', phase: 'work' }
      ],
      contacts: [
        { id: `c1-${prop2Id}`, firstName: 'Sarah', lastName: 'Levy', profession: 'Real Estate Broker', company: 'Prime Properties NYC', phone: '+1 (212) 555-7741', email: 'sarah.levy@primeproperties.com', notes: 'Exclusive leasing agent', notified: false, phase: 'ready' }
      ]
    },
    {
      id: prop3Id,
      name: 'Industrial Storage Hub',
      address: '80 Industrial Way Hadera',
      type: 'storage',
      currency: 'ILS (₪)',
      status: 'plan',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      ownerId: userId,
      planningCompleted: false,
      workCompleted: false,
      milestones: [
        {
          id: `m1-${prop3Id}`,
          name: 'Municipal Zoning & Site Survey',
          notes: 'Industrial zoning verified for e-commerce logistics.',
          date: new Date('2026-07-20'),
          documents: [],
          images: [],
          tasks: [],
          expenses: [],
          contacts: [],
          reminders: [],
          selectedContactIds: [],
          phase: 'planning'
        }
      ],
      tasks: [
        { id: `t1-${prop3Id}`, milestoneId: `m1-${prop3Id}`, name: 'Structural Engineering Report', notes: 'Soil and foundation test', completed: true, reminderDate: null, dueDate: new Date('2026-07-25'), phase: 'planning' },
        { id: `t2-${prop3Id}`, milestoneId: `m1-${prop3Id}`, name: 'Industrial Fence & Gate Supplier Quotes', notes: 'Security fence tender', completed: false, reminderDate: null, dueDate: new Date('2026-08-18'), phase: 'planning' }
      ],
      bills: [
        { id: `b1-${prop3Id}`, propertyId: prop3Id, name: 'Municipal Property Tax (Arnona)', amount: 3200, date: '2026-07-05', category: 'Tax', status: 'Paid', phase: 'planning' },
        { id: `b2-${prop3Id}`, propertyId: prop3Id, name: 'Engineering & Permit Consultation', amount: 2800, date: '2026-08-01', category: 'Legal', status: 'Pending', phase: 'planning' }
      ],
      contacts: [
        { id: `c1-${prop3Id}`, firstName: 'Yosi', lastName: 'Cohen', profession: 'Structural Engineer', company: 'Eng Solutions Ltd', phone: '+972-54-321-9876', email: 'yosi.cohen@eng-solutions.co.il', notes: 'Registered structural engineer', notified: false, phase: 'planning' }
      ]
    }
  ];

  const tenants: Tenant[] = [
    {
      id: `sample-tenant-1-${userId}`,
      propertyId: prop1Id,
      firstName: 'Alexander',
      lastName: 'Wright',
      email: 'alex.wright@techforward.io',
      phone: '+1 (212) 555-4421',
      address: '12 Park Lane NYC, Main Villa',
      notes: 'Corporate tech executive, 2-year lease agreement',
      title: 'Main Villa',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      bookingSource: 'Direct',
      paymentFrequency: 'Once',
      recurringDate: null,
      amount: '4500',
      paymentMethod: 'Bank',
      image: null,
      addToContacts: true
    },
    {
      id: `sample-tenant-2-${userId}`,
      propertyId: prop2Id,
      firstName: 'Sophia',
      lastName: 'Chen',
      email: 'sophia.chen@designhub.com',
      phone: '+1 (212) 555-8832',
      address: '450 Broadway St NYC, Loft 4B',
      notes: 'Creative director, spotless credit score',
      title: 'Loft 4B',
      startDate: '2026-09-15',
      endDate: '2027-09-14',
      bookingSource: 'AirBnb',
      paymentFrequency: 'Once',
      recurringDate: null,
      amount: '2800',
      paymentMethod: 'Debit Card',
      image: null,
      addToContacts: true
    }
  ];

  const contacts: MilestoneContact[] = [
    { id: `sample-contact-1-${userId}`, firstName: 'David', lastName: 'Miller', profession: 'General Contractor', company: 'Miller Contracting', phone: '+1 (212) 555-0843', email: 'david@millercontracting.com', notes: 'Renovation general contractor', notified: false, phase: 'work' },
    { id: `sample-contact-2-${userId}`, firstName: 'Sarah', lastName: 'Levy', profession: 'Real Estate Broker', company: 'Prime Properties NYC', phone: '+1 (212) 555-7741', email: 'sarah.levy@primeproperties.com', notes: 'Senior luxury listing broker', notified: false, phase: 'ready' },
    { id: `sample-contact-3-${userId}`, firstName: 'Yosi', lastName: 'Cohen', profession: 'Structural Engineer', company: 'Eng Solutions Ltd', phone: '+972-54-321-9876', email: 'yosi.cohen@eng-solutions.co.il', notes: 'Civil and structural engineering inspections', notified: false, phase: 'planning' }
  ];

  const suppliers: SupplierService[] = [
    { id: `sample-sup-1-${userId}`, name: 'Apex Plumbing & HVAC', category: 'Plumbing', phone: '+1 (212) 555-9001', email: 'support@apexplumbing.com', address: 'NYC Metro Area', propertyId: prop1Id },
    { id: `sample-sup-2-${userId}`, name: 'Metro Electric NYC', category: 'Electrician', phone: '+1 (212) 555-9002', email: 'service@metroelectric.com', address: 'Manhattan NY', propertyId: prop2Id },
    { id: `sample-sup-3-${userId}`, name: 'ProShield Security & CCTV', category: 'Security', phone: '+972-3-555-1234', email: 'contact@proshield.co.il', address: 'Industrial Zone Hadera', propertyId: prop3Id }
  ];

  return { properties, tenants, contacts, suppliers };
}

export function isSampleMockProperty(item: any): boolean {
  if (!item) return false;
  // If item is the onboarding demo property, explicitly never treat as mock
  if (item.isDemoProperty || (item.name === 'Demo Property' && item.address === '12 Park Lane NYC') || String(item.id || '').startsWith('prop-demo-')) return false;
  // If item is explicitly marked as user created, genuine, or imported, NEVER treat as mock!
  if (item.isUserCreated || item.isGenuine || item.imported) return false;

  const id = String(item.id || '');
  const propId = String(item.propertyId || '');
  const name = String(item.name || `${item.firstName || ''} ${item.lastName || ''}`).trim();
  const email = String(item.email || '').toLowerCase();

  // If item was created with a regular timestamp ID prop- or imported-, it is a real item
  if (id.startsWith('prop-') || id.startsWith('imported-') || id.startsWith('tenant-') && id.includes('-17')) {
    return false;
  }

  // Explicit ID matches for hardcoded legacy starter samples
  if (id.startsWith('sample-prop-') || id.startsWith('sample-tenant-') || id.startsWith('sample-contact-') || id.startsWith('sample-sup-')) return true;
  if (propId.startsWith('sample-prop-')) return true;

  // Legacy hardcoded mock items
  if (id === 'demo-1' || id === 'demo-2' || id === 'demo-3') return true;

  // Explicit mock person names / emails
  if (name.toLowerCase() === 'sophia chen' && email.includes('sophia.chen@designhub.com')) return true;
  if (name.toLowerCase() === 'alexander wright' && email.includes('alex.wright@techforward.io')) return true;
  if (name.toLowerCase() === 'david miller' && email.includes('david@millercontracting.com')) return true;
  if (name.toLowerCase() === 'sarah levy' && email.includes('sarah.levy@primeproperties.com')) return true;
  if (name.toLowerCase() === 'yosi cohen' && email.includes('yosi.cohen@eng-solutions.co.il')) return true;

  return false;
}

export const isSampleMockTenant = isSampleMockProperty;

export function purgeMockDataFromStorage(): void {
  try {
    if (typeof window === 'undefined') return;
    let storage: Storage | null = null;
    try {
      if ('localStorage' in window && window.localStorage) {
        storage = window.localStorage;
      }
    } catch (e) {}
    if (!storage) return;

    const keysToCheck: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && (
        key.startsWith('property_genius_data') || 
        key.startsWith('property_genius_tenants') ||
        key.startsWith('property_genius_contacts') ||
        key.startsWith('property_genius_services')
      )) {
        keysToCheck.push(key);
      }
    }

    for (const key of keysToCheck) {
      try {
        const raw = safeLocalStorageGetItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const cleaned = parsed.filter(p => !isSampleMockProperty(p));
            if (cleaned.length !== parsed.length) {
              if (cleaned.length > 0) {
                safeLocalStorageSetItem(key, JSON.stringify(cleaned));
              } else {
                safeLocalStorageRemoveItem(key);
              }
            }
          }
        }
      } catch {}
    }
  } catch (e) {
    console.warn("purgeMockDataFromStorage notice:", e);
  }
}

// Clean recovery engine that retrieves only genuine user-scoped data and never crosses user boundaries
export function recoverUserData(userId: string, _userEmail?: string): {
  properties: Property[];
  tenants: Tenant[];
  contacts: MilestoneContact[];
  suppliers: SupplierService[];
  recoveredFrom: string;
} {
  purgeMockDataFromStorage();

  const uid = (userId || '').trim();
  if (!uid) {
    return {
      properties: [],
      tenants: [],
      contacts: [],
      suppliers: [],
      recoveredFrom: 'none'
    };
  }

  const belongsToUser = (item: any): boolean => {
    if (!item || typeof item !== 'object') return false;
    if (isSampleMockProperty(item)) return false;
    // Allow only records explicitly belonging to this exact userId (or unscoped items saved inside this user's own scoped key)
    if (item.ownerId && item.ownerId !== uid) return false;
    if (!item.ownerId && item.userId && item.userId !== uid) return false;
    return true;
  };

  const readScopedList = <T>(keys: string[]): { items: T[]; key: string } => {
    for (const key of keys) {
      try {
        const raw = safeLocalStorageGetItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const valid = parsed.filter(belongsToUser) as T[];
            if (valid.length > 0) {
              return { items: valid, key };
            }
          }
        }
      } catch {}
    }
    return { items: [], key: 'none' };
  };

  // Strictly read ONLY user-scoped keys for this exact UID (never shared/unscoped keys or other UIDs)
  const propsResult = readScopedList<Property>([
    `property_genius_data_${uid}`,
    `property_genius_data_backup_${uid}`,
  ]);

  const tenantsResult = readScopedList<Tenant>([
    `property_genius_tenants_${uid}`,
  ]);

  const contactsResult = readScopedList<MilestoneContact>([
    `property_genius_contacts_${uid}`,
  ]);

  const suppliersResult = readScopedList<SupplierService>([
    `property_genius_suppliers_${uid}`,
  ]);

  return {
    properties: propsResult.items,
    tenants: tenantsResult.items,
    contacts: contactsResult.items,
    suppliers: suppliersResult.items,
    recoveredFrom: propsResult.key
  };
}
