#!/usr/bin/env node
/**
 * One-time KeyCollect Admin migration & diagnostic script (zero npm dependencies).
 * Run in Google Cloud Shell:
 *   node scripts/migrate-firestore-uids.mjs
 *
 * What it does:
 * 1. Fetches all Firebase Auth users in KeyCollect (gen-lang-client-0185361582).
 * 2. Maps every legacy PropertyGenius UID -> new KeyCollect Auth UID by email
 *    across `users`, `registered_emails`, `sent_welcome_emails`, and `analytics_events`.
 * 3. Re-links `ownerId` / `userId` on all user collections (`properties`, `contacts`,
 *    `tenants`, `services`, `document_scans`, `standalone_files`) to the exact new UID,
 *    copies profile/integration docs, and removes stale auto-seeded Demo Properties
 *    for users who own real properties.
 * 4. Prints the live status/error of the latest Firebase App Hosting rollouts.
 */

import { execSync } from 'node:child_process';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0185361582';
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || 'ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7';
const APPHOSTING_LOCATION = process.env.APPHOSTING_LOCATION || 'us-east4';
const APPHOSTING_BACKEND = process.env.APPHOSTING_BACKEND || 'keycollect-aistudio';
const DRY_RUN = process.argv.includes('--dry-run');

function getAccessToken() {
  return execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
}

const TOKEN = getAccessToken();
const BASE_FS = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'x-goog-user-project': PROJECT_ID,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${url}: ${text.slice(0, 400)}`);
  }
  return json;
}

function strVal(field) {
  return typeof field?.stringValue === 'string' ? field.stringValue.trim() : '';
}

function docIdFromName(name) {
  return String(name || '').split('/').pop() || '';
}

async function listAuthUsers() {
  const users = [];
  let nextPageToken = '';
  do {
    const params = new URLSearchParams({ maxResults: '500' });
    if (nextPageToken) params.set('nextPageToken', nextPageToken);
    const url = `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts:batchGet?${params.toString()}`;
    const data = await apiFetch(url);
    if (Array.isArray(data?.users)) {
      users.push(...data.users);
    }
    nextPageToken = data?.nextPageToken || '';
  } while (nextPageToken);
  return users;
}

async function listCollectionDocs(collectionName, maxPages = 50) {
  const docs = [];
  let pageToken = '';
  let pages = 0;
  do {
    const params = new URLSearchParams({ pageSize: '300' });
    if (pageToken) params.set('pageToken', pageToken);
    const url = `${BASE_FS}/${collectionName}?${params.toString()}`;
    const data = await apiFetch(url);
    if (Array.isArray(data?.documents)) {
      docs.push(...data.documents);
    }
    pageToken = data?.nextPageToken || '';
    pages++;
  } while (pageToken && pages < maxPages);
  return docs;
}

async function patchDocFields(collectionName, docId, fieldsObj) {
  const fieldPaths = Object.keys(fieldsObj);
  const params = new URLSearchParams();
  for (const fp of fieldPaths) {
    params.append('updateMask.fieldPaths', fp);
  }
  const encodedId = encodeURIComponent(docId);
  const url = `${BASE_FS}/${collectionName}/${encodedId}?${params.toString()}`;
  const fields = {};
  for (const [k, v] of Object.entries(fieldsObj)) {
    if (typeof v === 'string') {
      fields[k] = { stringValue: v };
    } else if (typeof v === 'boolean') {
      fields[k] = { booleanValue: v };
    } else if (typeof v === 'number') {
      fields[k] = { integerValue: String(Math.trunc(v)) };
    }
  }
  if (DRY_RUN) return;
  await apiFetch(url, {
    method: 'PATCH',
    body: JSON.stringify({ fields }),
  });
}

async function deleteDoc(collectionName, docId) {
  if (DRY_RUN) return;
  const encodedId = encodeURIComponent(docId);
  await apiFetch(`${BASE_FS}/${collectionName}/${encodedId}`, { method: 'DELETE' });
}

function isDemoPropertyDoc(docId, fields) {
  const name = strVal(fields?.name);
  const address = strVal(fields?.address);
  return (
    fields?.isDemo?.booleanValue === true ||
    fields?.isDemoProperty?.booleanValue === true ||
    docId.startsWith('demo-property-') ||
    docId.startsWith('prop-demo-') ||
    (name === 'Demo Property' && address === '12 Park Lane NYC')
  );
}

async function main() {
  console.log(`\n=== KeyCollect Firestore UID Migration (${DRY_RUN ? 'DRY RUN' : 'LIVE'}) ===`);
  console.log(`Project: ${PROJECT_ID} | Database: ${DATABASE_ID}\n`);

  // 1. Load all current KeyCollect Auth users
  const authUsers = await listAuthUsers();
  const emailToNewUid = new Map();
  const newUidToEmail = new Map();
  for (const u of authUsers) {
    const email = (u.email || '').trim().toLowerCase();
    const uid = (u.localId || '').trim();
    if (email && uid) {
      emailToNewUid.set(email, uid);
      newUidToEmail.set(uid, email);
    }
  }
  console.log(`Found ${authUsers.length} Firebase Auth user(s) in KeyCollect (${emailToNewUid.size} with email):`);
  for (const [email, uid] of emailToNewUid.entries()) {
    console.log(`  - ${email} -> ${uid}`);
  }

  // 2. Discover all legacy PropertyGenius UID -> email mappings
  const oldUidToEmail = new Map();
  const registerLegacy = (uid, email, source) => {
    const cleanUid = (uid || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanUid || !cleanEmail || !cleanEmail.includes('@')) return;
    if (emailToNewUid.get(cleanEmail) === cleanUid) return; // already new UID
    if (!oldUidToEmail.has(cleanUid)) {
      oldUidToEmail.set(cleanUid, cleanEmail);
      console.log(`  [map:${source}] legacy UID ${cleanUid} -> ${cleanEmail}`);
    }
  };

  console.log('\nScanning identity collections for legacy UIDs...');
  const usersDocs = await listCollectionDocs('users');
  for (const d of usersDocs) {
    const uid = docIdFromName(d.name);
    const email = strVal(d.fields?.email) || strVal(d.fields?.userEmail);
    registerLegacy(uid, email, 'users');
    const claimedLegacy = strVal(d.fields?.legacyOwnerUid);
    if (claimedLegacy && email) registerLegacy(claimedLegacy, email, 'users.legacyOwnerUid');
  }

  const regEmailDocs = await listCollectionDocs('registered_emails');
  for (const d of regEmailDocs) {
    const email = strVal(d.fields?.email) || docIdFromName(d.name);
    registerLegacy(strVal(d.fields?.userId), email, 'registered_emails');
    registerLegacy(strVal(d.fields?.legacyUserId), email, 'registered_emails.legacyUserId');
  }

  const sentEmailDocs = await listCollectionDocs('sent_welcome_emails');
  for (const d of sentEmailDocs) {
    const email = strVal(d.fields?.email) || docIdFromName(d.name);
    registerLegacy(strVal(d.fields?.userId), email, 'sent_welcome_emails');
  }

  const analyticsDocs = await listCollectionDocs('analytics_events', 10);
  for (const d of analyticsDocs) {
    const paramsFields = d.fields?.params?.mapValue?.fields || {};
    const email = strVal(paramsFields.userEmail) || strVal(d.fields?.userEmail);
    const uid = strVal(paramsFields.userId) || strVal(d.fields?.userId);
    registerLegacy(uid, email, 'analytics_events');
  }

  // Build final oldUid -> newUid map
  const oldUidToNewUid = new Map();
  for (const [oldUid, email] of oldUidToEmail.entries()) {
    const newUid = emailToNewUid.get(email);
    if (newUid && newUid !== oldUid) {
      oldUidToNewUid.set(oldUid, { newUid, email });
    }
  }

  console.log(`\nResolved ${oldUidToNewUid.size} legacy UID -> KeyCollect UID mapping(s):`);
  for (const [oldUid, info] of oldUidToNewUid.entries()) {
    console.log(`  ${oldUid} -> ${info.newUid} (${info.email})`);
  }

  // 3. Re-link documents across all user-owned collections
  const now = new Date().toISOString();
  const collections = ['properties', 'contacts', 'tenants', 'services', 'document_scans', 'standalone_files'];
  const unmappedOwners = new Map();
  const usersWithRealProps = new Set();

  for (const col of collections) {
    const docs = await listCollectionDocs(col);
    let updatedCount = 0;
    for (const d of docs) {
      const docId = docIdFromName(d.name);
      const ownerId = strVal(d.fields?.ownerId);
      const userId = strVal(d.fields?.userId);
      const targetMapping = oldUidToNewUid.get(ownerId) || oldUidToNewUid.get(userId);

      if (targetMapping) {
        const patch = {
          ownerId: targetMapping.newUid,
          legacyOwnerId: ownerId || userId,
          updatedAt: now,
        };
        if (userId) {
          patch.userId = targetMapping.newUid;
        }
        await patchDocFields(col, docId, patch);
        updatedCount++;
        if (col === 'properties' && !isDemoPropertyDoc(docId, d.fields)) {
          usersWithRealProps.add(targetMapping.newUid);
        }
      } else if (col === 'properties') {
        const effectiveUid = ownerId || userId;
        if (newUidToEmail.has(effectiveUid)) {
          if (!isDemoPropertyDoc(docId, d.fields)) {
            usersWithRealProps.add(effectiveUid);
          }
        } else if (effectiveUid) {
          const propName = strVal(d.fields?.name) || docId;
          const list = unmappedOwners.get(effectiveUid) || [];
          list.push(propName);
          unmappedOwners.set(effectiveUid, list);
        }
      }
    }
    console.log(`[${col}] scanned ${docs.length} doc(s) -> re-linked ${updatedCount} doc(s)`);
  }

  // 4. Clean up auto-seeded Demo Property docs for any user who owns real properties
  const allPropsAfter = await listCollectionDocs('properties');
  let demoRemoved = 0;
  for (const d of allPropsAfter) {
    const docId = docIdFromName(d.name);
    const ownerId = strVal(d.fields?.ownerId);
    if (usersWithRealProps.has(ownerId) && isDemoPropertyDoc(docId, d.fields)) {
      await deleteDoc('properties', docId);
      demoRemoved++;
      console.log(`  Removed stale Demo Property ${docId} for ${newUidToEmail.get(ownerId) || ownerId}`);
    }
  }
  console.log(`Removed ${demoRemoved} stale Demo Property doc(s).`);

  // 5. Report any remaining unmapped property ownerIds (if any)
  if (unmappedOwners.size > 0) {
    console.log('\nUnmapped property ownerIds (no matching KeyCollect Auth account found):');
    for (const [uid, names] of unmappedOwners.entries()) {
      const legacyEmail = oldUidToEmail.get(uid) || 'unknown email';
      console.log(`  - ${uid} (${legacyEmail}): ${names.join(', ')}`);
    }
  } else {
    console.log('\nAll property ownerIds are mapped to active KeyCollect Auth users!');
  }

  // 6. Inspect Firebase App Hosting rollout status & exact error reason
  console.log('\n=== Firebase App Hosting Latest Rollouts ===');
  try {
    const rolloutsUrl = `https://firebaseapphosting.googleapis.com/v1beta/projects/${PROJECT_ID}/locations/${APPHOSTING_LOCATION}/backends/${APPHOSTING_BACKEND}/rollouts?pageSize=5`;
    const rolloutsData = await apiFetch(rolloutsUrl);
    for (const r of rolloutsData?.rollouts || []) {
      const id = docIdFromName(r.name);
      const state = r.state || 'UNKNOWN';
      const errMsg = r.error?.message || '';
      const createTime = r.createTime || '';
      console.log(`  - ${id} | state=${state} | created=${createTime}${errMsg ? ` | error=${errMsg}` : ''}`);
    }
  } catch (err) {
    console.log(`  Could not read App Hosting rollouts API: ${err.message}`);
  }
  console.log('\nDone.\n');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
