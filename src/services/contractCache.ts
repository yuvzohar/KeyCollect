/**
 * High-Performance Contract Caching Service
 * Caches generated contracts locally in memory and localStorage for instant instant (0ms) access.
 */

const MEMORY_CACHE = new Map<string, { text: string; timestamp: number }>();
const CACHE_PREFIX = 'pg_contract_cache_v2_';
const MAX_CACHE_AGE_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function getContractCacheKey(params: {
  contractType: string;
  country: string;
  languages: string[];
  propertyId?: string;
  propertyName?: string;
}): string {
  const normType = (params.contractType || 'rent').toLowerCase().includes('sale') ? 'sale' : 'rent';
  const normCountry = (params.country || 'us').trim().toLowerCase().replace(/\s+/g, '_');
  const sortedLangs = [...(params.languages || ['en'])].sort().join('_');
  const prop = (params.propertyId || params.propertyName || 'generic').trim().toLowerCase().replace(/\s+/g, '_');
  return `${CACHE_PREFIX}${normType}_${normCountry}_${sortedLangs}_${prop}`;
}

export function getCachedContract(params: {
  contractType: string;
  country: string;
  languages: string[];
  propertyId?: string;
  propertyName?: string;
}): string | null {
  const key = getContractCacheKey(params);

  // 1. Check memory cache
  const mem = MEMORY_CACHE.get(key);
  if (mem && (Date.now() - mem.timestamp < MAX_CACHE_AGE_MS)) {
    return mem.text;
  }

  // 2. Check localStorage
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.text && (Date.now() - parsed.timestamp < MAX_CACHE_AGE_MS)) {
        MEMORY_CACHE.set(key, { text: parsed.text, timestamp: parsed.timestamp });
        return parsed.text;
      }
    }
  } catch (e) {
    // Ignore storage parse errors
  }

  return null;
}

export function setCachedContract(params: {
  contractType: string;
  country: string;
  languages: string[];
  propertyId?: string;
  propertyName?: string;
}, text: string): void {
  if (!text || text.trim().length < 50) return;
  const key = getContractCacheKey(params);
  const data = { text, timestamp: Date.now() };

  // Memory
  MEMORY_CACHE.set(key, data);

  // LocalStorage
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    // quota exceeded or disabled
  }
}

export function clearContractCache(): void {
  MEMORY_CACHE.clear();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch (e) {}
}
