/**
 * Device Identifier Utility
 * Provides persistent, collision-resistant device identification for guest users
 * across sessions, localStorage, and cookie fallbacks.
 */

const DEVICE_ID_STORAGE_KEY = 'pg_device_id';
const DEVICE_ID_COOKIE_KEY = 'pg_device_id';

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') {
    return 'srv_node_device';
  }

  // 1. Try reading from localStorage
  try {
    const localVal = window.localStorage?.getItem(DEVICE_ID_STORAGE_KEY);
    if (localVal && typeof localVal === 'string' && localVal.trim().length >= 8) {
      return localVal.trim();
    }
  } catch (e) {
    // localStorage might be restricted
  }

  // 2. Try reading from cookies
  try {
    if (typeof document !== 'undefined' && document.cookie) {
      const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${DEVICE_ID_COOKIE_KEY}=([^;]+)`));
      if (match && match[1]) {
        const cookieVal = decodeURIComponent(match[1].trim());
        if (cookieVal.length >= 8) {
          try {
            window.localStorage?.setItem(DEVICE_ID_STORAGE_KEY, cookieVal);
          } catch {}
          return cookieVal;
        }
      }
    }
  } catch (e) {
    // cookie access failed
  }

  // 3. Generate a robust unique device identifier
  let randomHex = '';
  if (typeof window.crypto !== 'undefined' && typeof window.crypto.randomUUID === 'function') {
    randomHex = window.crypto.randomUUID().replace(/-/g, '');
  } else if (typeof window.crypto !== 'undefined' && typeof window.crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(4);
    window.crypto.getRandomValues(buf);
    randomHex = Array.from(buf).map(n => n.toString(16).padStart(8, '0')).join('');
  } else {
    randomHex = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  const timestamp = Date.now().toString(36);
  let screenResolution = '0x0';
  try {
    if (window.screen) {
      screenResolution = `${window.screen.width || 0}x${window.screen.height || 0}`;
    }
  } catch {}

  const generatedId = `dev_${timestamp}_${randomHex.slice(0, 16)}_${screenResolution}`.replace(/[^a-zA-Z0-9_]/g, '_');

  // Persist to localStorage
  try {
    window.localStorage?.setItem(DEVICE_ID_STORAGE_KEY, generatedId);
  } catch {}

  // Persist to cookie (valid for 2 years)
  try {
    if (typeof document !== 'undefined') {
      const maxAge = 2 * 365 * 24 * 60 * 60; // 2 years in seconds
      document.cookie = `${DEVICE_ID_COOKIE_KEY}=${encodeURIComponent(generatedId)}; max-age=${maxAge}; path=/; SameSite=Lax`;
    }
  } catch {}

  return generatedId;
}
