import { db } from '../src/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function check() {
  console.log('--- CHECKING CONTACTS ---');
  const contactsSnap = await getDocs(collection(db, 'contacts'));
  console.log(`Total contacts in collection: ${contactsSnap.size}`);
  contactsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`Found in contacts: doc ID: ${d.id}`, data);
    }
  });

  console.log('--- CHECKING TENANTS ---');
  const tenantsSnap = await getDocs(collection(db, 'tenants'));
  console.log(`Total tenants in collection: ${tenantsSnap.size}`);
  tenantsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`Found in tenants: doc ID: ${d.id}`, data);
    }
  });

  console.log('--- CHECKING PROPERTIES ---');
  const propsSnap = await getDocs(collection(db, 'properties'));
  console.log(`Total properties in collection: ${propsSnap.size}`);
  propsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`Found in property: doc ID: ${d.id}, name: ${data.name}`);
      if (Array.isArray(data.contacts)) {
        data.contacts.forEach((c: any) => {
          if (JSON.stringify(c).toLowerCase().includes('asher') || JSON.stringify(c).toLowerCase().includes('4cs.com')) {
            console.log(`  -> embedded contact in property:`, c);
          }
        });
      }
    }
  });

  process.exit(0);
}

check().catch(err => {
  console.error(err);
  process.exit(1);
});
