import { db } from '../src/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function check() {
  const contactsSnap = await getDocs(collection(db, 'contacts'));
  contactsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`MATCH CONTACT: [${d.id}]`, JSON.stringify(data, null, 2));
    }
  });

  const tenantsSnap = await getDocs(collection(db, 'tenants'));
  tenantsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`MATCH TENANT: [${d.id}]`, JSON.stringify(data, null, 2));
    }
  });

  const propsSnap = await getDocs(collection(db, 'properties'));
  propsSnap.forEach(d => {
    const data = d.data();
    if (JSON.stringify(data).toLowerCase().includes('asher') || JSON.stringify(data).toLowerCase().includes('4cs.com')) {
      console.log(`MATCH PROPERTY: [${d.id}] ${data.name}`);
      if (Array.isArray(data.contacts)) {
        data.contacts.forEach((c: any) => {
          if (JSON.stringify(c).toLowerCase().includes('asher') || JSON.stringify(c).toLowerCase().includes('4cs.com')) {
            console.log(`  MATCH EMBEDDED CONTACT IN PROP:`, JSON.stringify(c, null, 2));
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
