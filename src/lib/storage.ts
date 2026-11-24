/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Memory storage fallback when localStorage is blocked or unavailable
const inMemoryFallbackStore: Record<string, string> = {};

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
      return window.localStorage;
    }
  } catch (e) {}
  return null;
}

export function safeLocalStorageSetItem(key: string, value: string): boolean {
  try {
    const storage = getStorage();
    if (storage) {
      storage.setItem(key, value);
      return true;
    } else {
      inMemoryFallbackStore[key] = String(value);
      return true;
    }
  } catch (error: any) {
    const errorMsg = error?.message || '';
    
    // Check if it's a QuotaExceededError or typical browser sandbox storage limitation
    const isQuotaError = 
      error?.name === 'QuotaExceededError' ||
      error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      (error?.name === 'DOMException' && (errorMsg.toLowerCase().includes('setitem') || errorMsg.toLowerCase().includes('quota') || errorMsg.toLowerCase().includes('storage'))) ||
      error?.code === 22 ||
      error?.code === 1014 ||
      errorMsg.toLowerCase().includes('quota') ||
      errorMsg.toLowerCase().includes('setitem');

    if (isQuotaError) {
      console.warn(`[Storage Engine] Quota limit encountered while saving "${key}". Initiating safe reclamation...`);
      try {
        const storage = getStorage();
        if (!storage) {
          inMemoryFallbackStore[key] = String(value);
          return true;
        }

        // Step 1: Evict and prune other unrelated application keys running under the same sandbox domain/port
        const keysToKeep = [
          'app_language',
          'property_genius_pref_currency',
          'property_genius_pref_units',
          'property_genius_data',
          'property_genius_tenants',
          'property_genius_contacts',
          'property_genius_profile',
          'property_genius_auth',
          'property_genius_hide_calendar_sync',
          'hide_calendar_sync_banner',
          'property_genius_hide_tenants_radar',
          'hide_tenants_radar_banner',
          'property_genius_system_alerts'
        ];

        // Gather all keys first so we don't modify the index during iteration
        const allKeys: string[] = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k) allKeys.push(k);
        }

        let evictedCount = 0;
        for (const k of allKeys) {
          // If the key is not one of our crucial ones, or is heavy cached document data, evict it immediately to claim space back
          const isHeavyCached = 
            k.startsWith('pg_doc_data_') || 
            k.startsWith('pg_doc_name_') || 
            k.startsWith('pg_contract_cache_') || 
            k.startsWith('property_genius_data_backup') ||
            k.startsWith('property_genius_files_') ||
            k.startsWith('admob_mediation_') ||
            k.startsWith('propertygenius_designs');

          if (isHeavyCached || (!keysToKeep.includes(k) && !k.startsWith('property_genius_'))) {
            try {
              storage.removeItem(k);
              evictedCount++;
            } catch (evictErr) {}
          }
        }

        try {
          storage.removeItem('propertygenius_designs');
          storage.removeItem('property_genius_feedback');
        } catch (cleanErr) {}

        if (evictedCount > 0) {
          console.log(`[Storage Engine] Successfully evicted ${evictedCount} non-essential key(s) from shared domain.`);
        }

        storage.setItem(key, value);
        console.log(`[Storage Engine] Space successfully reclaimed. Key "${key}" survived.`);
        return true;
      } catch (innerError: any) {
        console.warn(`[Storage Engine Warning] Space saturated by browser boundaries. Preserving virtual state in React memory for "${key}"`);
        inMemoryFallbackStore[key] = String(value);
        return true;
      }
    } else {
      console.warn(`[Storage Engine Warning] localStorage write failed for key "${key}": ${errorMsg}`);
      inMemoryFallbackStore[key] = String(value);
      return true;
    }
  }
}

export function safeLocalStorageGetItem(key: string): string | null {
  try {
    const storage = getStorage();
    if (storage) {
      const val = storage.getItem(key);
      if (val !== null) return val;
    }
    return key in inMemoryFallbackStore ? inMemoryFallbackStore[key] : null;
  } catch (error) {
    console.warn(`[Storage Engine Warning] localStorage read failed for key "${key}":`, error);
    return key in inMemoryFallbackStore ? inMemoryFallbackStore[key] : null;
  }
}

export function safeLocalStorageRemoveItem(key: string): boolean {
  try {
    const storage = getStorage();
    if (storage) {
      storage.removeItem(key);
    }
    delete inMemoryFallbackStore[key];
    return true;
  } catch (error) {
    console.warn(`[Storage Engine Warning] localStorage remove failed for key "${key}":`, error);
    delete inMemoryFallbackStore[key];
    return false;
  }
}
