import { safeLocalStorageGetItem, safeLocalStorageSetItem } from './storage';

export const REMINDER_VOICES = {
  task: '/sounds/youve_got_a_task.mp3',
  bill: '/sounds/bill_is_due_soon.mp3',
  milestone: '/sounds/new_milestone_coming_up_v1.mp3',
  default: '/sounds/youve_got_a_genius_reminder.mp3'
} as const;

export type ReminderVoiceType = 
  | 'task' 
  | 'bill' 
  | 'expense' 
  | 'milestone' 
  | 'milestone_reminder' 
  | 'default' 
  | 'tenant'
  | 'other'
  | string;

export const NOTIFICATION_VOICE_STORAGE_KEY = 'notificationVoiceEnabled';

/**
 * Returns whether Notification Voice is enabled.
 * Default is true (ON) per requirements.
 */
export function isReminderVoiceEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = safeLocalStorageGetItem(NOTIFICATION_VOICE_STORAGE_KEY);
  // Default is ON, so only false if explicitly set to 'false'
  return stored !== 'false';
}

/**
 * Toggles or sets Notification Voice enabled state.
 */
export function setReminderVoiceEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  safeLocalStorageSetItem(NOTIFICATION_VOICE_STORAGE_KEY, String(enabled));
  window.dispatchEvent(new CustomEvent('notification-voice-change', { detail: { enabled } }));
}

/**
 * Determines which voice sound to use based on the reminder type, title, and body.
 */
export function getReminderVoiceUrl(
  type?: string,
  title?: string,
  message?: string
): string {
  const normType = (type || '').toLowerCase();
  const normTitle = (title || '').toLowerCase();
  const normMessage = (message || '').toLowerCase();
  const combined = `${normType} ${normTitle} ${normMessage}`;

  // 1. Task reminder -> youve_got_a_task.mp3
  if (normType === 'task' || combined.includes('task') || combined.includes('to-do') || combined.includes('todo')) {
    return REMINDER_VOICES.task;
  }

  // 2. Bill / expense reminder -> bill_is_due_soon.mp3
  if (
    normType === 'bill' || 
    normType === 'expense' || 
    combined.includes('bill') || 
    combined.includes('expense') || 
    combined.includes('due') || 
    combined.includes('invoice') || 
    combined.includes('payment')
  ) {
    return REMINDER_VOICES.bill;
  }

  // 3. Milestone reminder -> new_milestone_coming_up_v1.mp3
  if (
    normType === 'milestone' || 
    normType === 'milestone_reminder' || 
    combined.includes('milestone')
  ) {
    return REMINDER_VOICES.milestone;
  }

  // 4. Default for any other reminder -> youve_got_a_genius_reminder.mp3
  return REMINDER_VOICES.default;
}

// Pre-cached audio elements for low-latency playback
const audioCache = new Map<string, HTMLAudioElement>();

function getOrCreateAudio(url: string): HTMLAudioElement {
  if (!audioCache.has(url)) {
    const audio = new Audio(url);
    audio.preload = 'auto';
    audioCache.set(url, audio);
  }
  return audioCache.get(url)!;
}

/**
 * Plays the appropriate reminder voice sound.
 */
export function playReminderVoice(
  type?: ReminderVoiceType,
  options?: { 
    title?: string; 
    message?: string; 
    force?: boolean; 
    volume?: number;
  }
): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;

  // Check if voice reminders are enabled (unless forced)
  if (!options?.force && !isReminderVoiceEnabled()) {
    return null;
  }

  try {
    const primaryUrl = getReminderVoiceUrl(type, options?.title, options?.message);
    const audio = new Audio(primaryUrl);
    audio.volume = typeof options?.volume === 'number' ? options.volume : 1.0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(err => {
        // If /sounds/... fails or was blocked, attempt fallback to root /...
        if (primaryUrl.startsWith('/sounds/')) {
          const fallbackUrl = primaryUrl.replace('/sounds/', '/');
          const fallbackAudio = new Audio(fallbackUrl);
          fallbackAudio.volume = audio.volume;
          fallbackAudio.play().catch(fallbackErr => {
            console.debug('[ReminderVoice] Playback deferred until user interaction:', fallbackErr.message);
          });
        } else {
          console.debug('[ReminderVoice] Playback error:', err.message);
        }
      });
    }

    return audio;
  } catch (err) {
    console.warn('[ReminderVoice] Failed to play reminder voice:', err);
    return null;
  }
}

/**
 * Listen for service worker background messages to play reminder voices
 */
export function initReminderVoiceBackgroundListener(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleMessage = (data: any) => {
    if (!data) return;
    if (data.type === 'PLAY_REMINDER_VOICE' || data.type === 'FCM_BG_MESSAGE') {
      const itemType = data.itemType || data.payload?.data?.itemType || data.payload?.data?.type;
      const title = data.title || data.payload?.notification?.title || data.payload?.data?.title;
      const message = data.message || data.payload?.notification?.body || data.payload?.data?.body;
      playReminderVoice(itemType, { title, message });
    }
  };

  // 1. BroadcastChannel listener
  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel('fcm_broadcast_channel');
    bc.onmessage = (event) => {
      handleMessage(event.data);
    };
  } catch {
    // BroadcastChannel unsupported or blocked
  }

  // 2. Service Worker message listener
  const swHandler = (event: MessageEvent) => {
    handleMessage(event.data);
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', swHandler);
  }

  return () => {
    if (bc) {
      try { bc.close(); } catch {}
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.removeEventListener('message', swHandler);
    }
  };
}
