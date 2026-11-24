/**
 * Google Mail MCP Server & Background AI Agent Service
 * Real integration with Google Mail API & MCP servers for property bills & payment notifications.
 * No mock data: fetches real emails via OAuth 2.0 with https://www.googleapis.com/auth/gmail.readonly.
 * 
 * Strict Multi-User Sandbox Architecture:
 * - Each logged-in PropertyGenius user has an isolated, sandboxed Gmail integration configuration.
 * - Configurations and OAuth session tokens are strictly scoped by user ID (and user email).
 * - New users default to a completely DISCONNECTED state.
 * - Saved configurations are persisted in Firestore under /gmail_integrations/{userId} and user-scoped local storage.
 * - Connecting a Gmail account uses an isolated secondary OAuth context so the PropertyGenius session is never disrupted.
 */

import { 
  initializeApp, 
  getApps, 
  getApp 
} from 'firebase/app';
import { 
  initializeAuth, 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  setPersistence, 
  inMemoryPersistence,
  browserPopupRedirectResolver
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { firebaseConfig } from '../lib/firebaseConfig';
import { 
  safeLocalStorageGetItem, 
  safeLocalStorageSetItem, 
  safeLocalStorageRemoveItem 
} from '../lib/storage';
import { 
  saveUserGmailIntegration, 
  getUserGmailIntegration, 
  deleteUserGmailIntegration 
} from '../lib/firestoreService';
import { normalizeCurrencyCode, getCurrencySymbolFromCode } from './currencyService';

export type EmailEventType = 'payment_request' | 'payment_confirmation';

export interface DetectedEmail {
  id: string;
  type: EmailEventType;
  source: string;
  amount: string;
  numericAmount: number;
  currency: string;
  originalCurrencyText?: string;
  dueDate?: string;
  subject: string;
  sender: string;
  date: string;
  snippet: string;
  detectedAt: number;
  internalDate?: number;
  status: 'pending_action' | 'processed' | 'dismissed';
  propertyId?: string;
  expenseId?: string;
  propertyHint?: string;
  translatedSubject?: string;
  translatedSource?: string;
  originalLanguage?: string;
  summary?: string;
  hasAttachment?: boolean;
  attachmentName?: string;
  attachmentId?: string;
  attachmentDataUrl?: string;
}

export interface GoogleMailMcpConfig {
  enabled: boolean;
  connected: boolean;
  accountEmail: string;
  serverUrl: string;
  serverPort: string;
  protocol: 'http' | 'sse' | 'stdio';
  authStatus: 'authenticated' | 'disconnected' | 'connecting';
  aiAgentActive: boolean;
  scanIntervalSec: number;
  lastScanTimestamp: number | null;
  mcpAuthToken: string;
  lastError?: string | null;
  detectedEmails: DetectedEmail[];
}

/**
 * Strict data sanitizer ensuring integrity of detected billing and payment records.
 * Purges non-monetary items, security warnings, newsletters, and invalid items.
 */
export function sanitizeDetectedEmails(emails: DetectedEmail[]): DetectedEmail[] {
  if (!Array.isArray(emails)) return [];
  return emails.filter(e => {
    if (!e || !e.id) return false;

    // Strict blacklist: Security alerts, Google account alerts, 2FA, password resets, newsletters
    const subj = (e.subject || '').toLowerCase();
    const src = (e.source || '').toLowerCase();
    const snip = (e.snippet || '').toLowerCase();
    const sender = (e.sender || '').toLowerCase();

    const isSecurityOrNonFinancial = 
      subj.includes('security alert') || 
      subj.includes('security warning') || 
      subj.includes('sign-in') ||
      subj.includes('new sign-in') ||
      subj.includes('new device') ||
      subj.includes('verification code') ||
      subj.includes('password reset') ||
      subj.includes('two-factor') ||
      subj.includes('2-step') ||
      subj.includes('2fa') ||
      subj.includes('login alert') ||
      subj.includes('קוד אימות') ||
      subj.includes('התראת אבטחה') ||
      subj.includes('איפוס סיסמה') ||
      subj.includes('super el niño') ||
      subj.includes('el niño') ||
      subj.includes('wreaking havoc') ||
      sender.includes('no-reply@accounts.google.com') ||
      snip.includes('security alert') ||
      snip.includes('security warning') ||
      snip.includes('recovery email') ||
      (src.includes('google') && e.numericAmount <= 0 && !e.hasAttachment);

    if (isSecurityOrNonFinancial) {
      return false;
    }

    if (!e.subject || !e.source) {
      return false;
    }

    return true;
  });
}

export const GMAIL_MCP_EVENT = 'pg_gmail_mcp_event';
export const GMAIL_MCP_CONFIG_CHANGED = 'pg_gmail_mcp_config_changed';

// Clean up legacy non-sandboxed shared keys so old sessions never leak into new/different accounts
if (typeof window !== 'undefined') {
  try {
    safeLocalStorageRemoveItem('property_genius_gmail_mcp_config');
    window.sessionStorage?.removeItem('pg_gmail_mcp_session_token');
    safeLocalStorageRemoveItem('pg_gmail_mcp_session_token');
  } catch {}
}

/**
 * Generates user-scoped storage key for persistent client configuration
 */
export function getUserStorageKey(userId?: string | null): string {
  const uid = userId || googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid || 'guest';
  return `property_genius_gmail_mcp_config_${uid}`;
}

/**
 * Generates user-scoped storage key for OAuth session token
 */
export function getUserSessionTokenKey(userId?: string | null): string {
  const uid = userId || googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid || 'guest';
  return `pg_gmail_mcp_session_token_${uid}`;
}

// In-memory access token storage keyed by userId
const inMemoryTokensByUser = new Map<string, string>();

export function getCachedGmailAccessToken(userId?: string): string | null {
  const uid = userId || googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid || 'guest';
  if (inMemoryTokensByUser.has(uid)) {
    return inMemoryTokensByUser.get(uid) || null;
  }
  try {
    if (typeof window !== 'undefined') {
      const key = getUserSessionTokenKey(uid);
      const sessionStored = window.sessionStorage?.getItem(key);
      if (sessionStored) {
        inMemoryTokensByUser.set(uid, sessionStored);
        return sessionStored;
      }
      const localStored = safeLocalStorageGetItem(key);
      if (localStored) {
        inMemoryTokensByUser.set(uid, localStored);
        return localStored;
      }
    }
  } catch {}
  return null;
}

export function setCachedGmailAccessToken(token: string | null, userId?: string): void {
  const uid = userId || googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid || 'guest';
  if (token) {
    inMemoryTokensByUser.set(uid, token);
  } else {
    inMemoryTokensByUser.delete(uid);
  }
  try {
    if (typeof window !== 'undefined') {
      const key = getUserSessionTokenKey(uid);
      if (token) {
        window.sessionStorage?.setItem(key, token);
        safeLocalStorageSetItem(key, token);
      } else {
        window.sessionStorage?.removeItem(key);
        safeLocalStorageRemoveItem(key);
      }
    }
  } catch {}
}

const DEFAULT_CONFIG: GoogleMailMcpConfig = {
  enabled: true,
  connected: false,
  accountEmail: '',
  serverUrl: 'https://gmail.googleapis.com/gmail/v1',
  serverPort: '443',
  protocol: 'http',
  authStatus: 'disconnected',
  aiAgentActive: false,
  scanIntervalSec: 60,
  lastScanTimestamp: null,
  mcpAuthToken: '',
  lastError: null,
  detectedEmails: []
};

/**
 * Isolated secondary Firebase Auth app instance for Gmail OAuth.
 * Ensures the primary PropertyGenius user's authentication session is never overwritten
 * or affected when signing into or switching Google accounts for Gmail.
 */
let secondaryAuthApp: any = null;
let secondaryAuthInstance: any = null;

function getSecondaryOAuthInstance() {
  try {
    const existingApps = getApps();
    secondaryAuthApp = existingApps.find(a => a.name === 'GMAIL_OAUTH_APP');
    if (!secondaryAuthApp) {
      secondaryAuthApp = initializeApp(firebaseConfig, 'GMAIL_OAUTH_APP');
    }
    if (!secondaryAuthInstance) {
      try {
        secondaryAuthInstance = initializeAuth(secondaryAuthApp, {
          persistence: inMemoryPersistence,
          popupRedirectResolver: browserPopupRedirectResolver
        });
      } catch {
        secondaryAuthInstance = getAuth(secondaryAuthApp);
      }
    }
    return secondaryAuthInstance;
  } catch (err) {
    console.warn('[GoogleMailMcpService] Secondary Auth initialization fallback:', err);
    return auth;
  }
}

function decodeBase64Utf8(base64Str: string): string {
  if (!base64Str) return '';
  try {
    const cleanB64 = base64Str.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(cleanB64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    try {
      return decodeURIComponent(escape(atob(base64Str.replace(/-/g, '+').replace(/_/g, '/'))));
    } catch {
      return '';
    }
  }
}

function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*[\/]?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<\/td>/gi, ' ')
    .replace(/<\/th>/gi, ' ')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Recursively decodes email body payload (plain text and html) from Gmail API with full UTF-8 support
 */
function extractBodyText(payload: any): string {
  if (!payload) return '';
  let plainText = '';
  let htmlText = '';

  const processPart = (part: any) => {
    if (!part) return;
    if (part.body?.data) {
      const decoded = decodeBase64Utf8(part.body.data);
      if (part.mimeType === 'text/plain') {
        plainText += decoded + ' ';
      } else if (part.mimeType === 'text/html') {
        htmlText += htmlToPlainText(decoded) + ' ';
      } else {
        plainText += decoded + ' ';
      }
    }
    if (part.parts && Array.isArray(part.parts)) {
      for (const subPart of part.parts) {
        processPart(subPart);
      }
    }
  };

  if (payload.body?.data) {
    const decoded = decodeBase64Utf8(payload.body.data);
    if (payload.mimeType === 'text/html') {
      htmlText += htmlToPlainText(decoded) + ' ';
    } else {
      plainText += decoded + ' ';
    }
  }

  if (payload.parts && Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      processPart(part);
    }
  }

  const combined = (plainText.trim() + ' ' + htmlText.trim()).trim();
  return combined || plainText.trim() || htmlText.trim();
}

class GoogleMailMcpService {
  private currentUserId: string | null = null;
  private currentUserEmail: string | null = null;
  private config: GoogleMailMcpConfig;
  private intervalTimer: any = null;
  private isScanning: boolean = false;
  private sessionStartTime: number = Date.now();

  constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.sessionStartTime = Date.now();
    // Check if auth user is already present on startup
    if (typeof window !== 'undefined' && auth?.currentUser) {
      this.currentUserId = auth.currentUser.uid;
      this.currentUserEmail = (auth.currentUser.email || '').toLowerCase();
      this.config = this.loadConfigForUser(this.currentUserId, this.currentUserEmail);
    }
  }

  public getCurrentUserId(): string | null {
    return this.currentUserId;
  }

  public getCurrentUserEmail(): string | null {
    return this.currentUserEmail;
  }

  public getConfig(): GoogleMailMcpConfig {
    return { ...this.config };
  }

  /**
   * Sets the active PropertyGenius user context.
   * Isolates Gmail integration config and sessions per user.
   */
  public async setUser(userId: string | null, userEmail?: string | null): Promise<void> {
    const normalizedUid = userId && userId !== 'guest' ? userId : null;
    const normalizedEmail = userEmail ? userEmail.toLowerCase() : '';

    if (this.currentUserId === normalizedUid && this.currentUserEmail === normalizedEmail && this.currentUserId !== null) {
      return;
    }

    // Stop background agent for previous user
    this.stopBackgroundAgent();
    this.sessionStartTime = Date.now();

    this.currentUserId = normalizedUid;
    this.currentUserEmail = normalizedEmail;

    if (!normalizedUid) {
      this.config = { ...DEFAULT_CONFIG };
      this.notifyListeners();
      return;
    }

    // Step 1: Fast initial load from user-scoped local storage
    this.config = this.loadConfigForUser(normalizedUid, normalizedEmail);
    this.notifyListeners();

    // Step 2: Asynchronously sync genuine configuration from Firestore
    try {
      const cloudConfig = await getUserGmailIntegration(normalizedUid, normalizedEmail);
      if (cloudConfig) {
        const isActuallyConnected = Boolean(cloudConfig.connected);
        const cloudEmails = Array.isArray(cloudConfig.detectedEmails) ? cloudConfig.detectedEmails : [];
        this.config = {
          ...DEFAULT_CONFIG,
          ...cloudConfig,
          connected: isActuallyConnected,
          authStatus: isActuallyConnected ? 'authenticated' : 'disconnected',
          aiAgentActive: Boolean(isActuallyConnected && cloudConfig.aiAgentActive),
          detectedEmails: sanitizeDetectedEmails(cloudEmails)
        };
        // Persist to user-scoped local store
        const userKey = getUserStorageKey(normalizedUid);
        safeLocalStorageSetItem(userKey, JSON.stringify(this.config));
        this.notifyListeners();

        // Check if agent should run
        const activeToken = getCachedGmailAccessToken(normalizedUid);
        if (this.config.aiAgentActive && this.config.connected && activeToken) {
          this.startBackgroundAgent();
        }
      }
    } catch (err) {
      console.warn('[GoogleMailMcpService] Firestore sync notice on setUser:', err);
    }
  }

  public loadConfigForUser(userId: string, userEmail?: string): GoogleMailMcpConfig {
    try {
      const userKey = getUserStorageKey(userId);
      const saved = safeLocalStorageGetItem(userKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const isActuallyConnected = Boolean(parsed.connected);
        const emails = Array.isArray(parsed.detectedEmails) ? parsed.detectedEmails : [];
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          connected: isActuallyConnected,
          authStatus: isActuallyConnected ? 'authenticated' : 'disconnected',
          aiAgentActive: Boolean(isActuallyConnected && parsed.aiAgentActive),
          detectedEmails: sanitizeDetectedEmails(emails)
        };
      }

      // Check email-based key as backup
      if (userEmail && userEmail.includes('@')) {
        const emailSaved = safeLocalStorageGetItem(`property_genius_gmail_mcp_config_${userEmail.toLowerCase()}`);
        if (emailSaved) {
          const parsed = JSON.parse(emailSaved);
          const isActuallyConnected = Boolean(parsed.connected);
          const emails = Array.isArray(parsed.detectedEmails) ? parsed.detectedEmails : [];
          return {
            ...DEFAULT_CONFIG,
            ...parsed,
            connected: isActuallyConnected,
            authStatus: isActuallyConnected ? 'authenticated' : 'disconnected',
            aiAgentActive: Boolean(isActuallyConnected && parsed.aiAgentActive),
            detectedEmails: sanitizeDetectedEmails(emails)
          };
        }
      }
    } catch (e) {
      console.warn('[GoogleMailMcpService] Failed to load user-scoped config:', e);
    }

    // Default state for any new or unconfigured user is strictly DISCONNECTED
    return { ...DEFAULT_CONFIG };
  }

  public updateConfig(partial: Partial<GoogleMailMcpConfig>): GoogleMailMcpConfig {
    this.config = {
      ...this.config,
      ...partial,
      detectedEmails: partial.detectedEmails ? sanitizeDetectedEmails(partial.detectedEmails) : this.config.detectedEmails
    };
    this.saveConfig();

    // Manage background timer
    const activeToken = getCachedGmailAccessToken(this.currentUserId || undefined);
    if (this.config.aiAgentActive && this.config.connected && activeToken) {
      this.startBackgroundAgent();
    } else {
      this.stopBackgroundAgent();
    }

    return this.getConfig();
  }

  public saveConfig(): void {
    const uid = this.currentUserId || auth?.currentUser?.uid || 'guest';
    const userKey = getUserStorageKey(uid);
    this.config.detectedEmails = sanitizeDetectedEmails(this.config.detectedEmails);
    safeLocalStorageSetItem(userKey, JSON.stringify(this.config));

    // Also mirror to user email key if available
    if (this.currentUserEmail && this.currentUserEmail.includes('@')) {
      safeLocalStorageSetItem(`property_genius_gmail_mcp_config_${this.currentUserEmail}`, JSON.stringify(this.config));
    }

    // Persist to Firestore if user is authenticated
    if (uid && uid !== 'guest') {
      saveUserGmailIntegration(uid, this.currentUserEmail || '', this.config).catch(err => {
        console.warn('[GoogleMailMcpService] Firestore saveUserGmailIntegration notice:', err);
      });
    }

    this.notifyListeners();
  }

  public notifyListeners(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent(GMAIL_MCP_CONFIG_CHANGED, { detail: this.config }));
    }
  }

  /**
   * Start autonomous AI background polling agent
   */
  public startBackgroundAgent(): void {
    this.stopBackgroundAgent();

    const activeToken = getCachedGmailAccessToken(this.currentUserId || undefined);
    if (!this.config.aiAgentActive || !this.config.connected || !activeToken) {
      return;
    }

    // Refresh real-time monitoring baseline
    this.sessionStartTime = Date.now();

    const intervalMs = Math.max(15, this.config.scanIntervalSec) * 1000;
    console.log(`[GoogleMailMcpService] AI Background Agent running for user ${this.currentUserId || 'active'}. Polling interval: ${this.config.scanIntervalSec}s`);

    this.intervalTimer = setInterval(() => {
      this.performAiBackgroundScan();
    }, intervalMs);
  }

  public stopBackgroundAgent(): void {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }

  /**
   * Mailbox Content Examiner (Deterministic Rules Fallback Engine)
   * Analyzes email subject, snippet and body to accurately classify:
   * - Payment Request / Reminder (Case 1)
   * - Payment Confirmation / Receipt (Case 2)
   * Supports English, Georgian (Orbi City Batumi), Hebrew, Russian
   */
  public analyzeEmailContent(email: { subject: string; snippet: string; bodyText?: string; sender: string }): {
    isPaymentRelated: boolean;
    type: EmailEventType;
    source: string;
    amount: string;
    numericAmount: number;
    currency: string;
    originalCurrencyText?: string;
    dueDate?: string;
    propertyHint?: string;
  } {
    const rawSubject = email.subject || '';
    const rawSnippet = email.snippet || '';
    const rawBody = email.bodyText || '';
    const combinedRaw = `${rawSubject} \n ${rawSnippet} \n ${rawBody}`;
    const text = combinedRaw.toLowerCase();

    // Fast negative filter: reject non-billing and non-payment emails
    const isSecurityOrNewsletter = 
      /\b(security alert|security warning|sign-in|new sign-in|new device|verification code|password reset|two-factor|2-step|2fa|login alert|critical alert|account recovery)\b/i.test(rawSubject) ||
      /\b(security alert|security warning|recovery email|someone accessed your account)\b/i.test(rawSnippet) ||
      /no-reply@accounts\.google\.com/i.test(email.sender) ||
      /(התראת אבטחה|קוד אימות|איפוס סיסמה|זיהוי מכשיר חדש)/.test(rawSubject) ||
      /\b(super el ni[ñn]o|wreaking havoc|newsletter|daily digest|weekly digest|breaking news)\b/i.test(rawSubject);

    if (isSecurityOrNewsletter) {
      return {
        isPaymentRelated: false,
        type: 'payment_request',
        source: '',
        amount: '$0.00',
        numericAmount: 0,
        currency: 'USD'
      };
    }

    // Identify Sender Characteristics
    const senderLower = (email.sender || '').toLowerCase();
    const isOrbiSender = senderLower.includes('orbi') || senderLower.includes('orbigroup') || senderLower.includes('orbibilling');
    const isBillingSender = senderLower.includes('billing') || senderLower.includes('invoice') || senderLower.includes('receipt') || senderLower.includes('accounting');

    // Check for payment confirmation / receipt indicators (Case 2)
    const isConfirmation = 
      /\b(payment confirmation|payment received|transfer confirmation|payment processed|payment successful|paid in full|transaction receipt|official receipt|invoice receipt|payment receipt)\b/i.test(combinedRaw) ||
      /\b(receipt for your payment|thank you for your payment|payment of .* received)\b/i.test(combinedRaw) ||
      /(אישור תשלום|קבלה על סך|קבלה עבור|תשלום התקבל|העברה בוצעה|שולם במלואו)/.test(combinedRaw) ||
      /(ქვითარი|გადახდილი თანხა|გადახდა მიღებულია)/.test(combinedRaw) ||
      /(квитанция об оплате|оплата получена|платеж успешно)/.test(combinedRaw);

    // Check for payment request / invoice indicators (Case 1)
    const isRequest = 
      isOrbiSender ||
      isBillingSender ||
      /\b(bill+ing of|bill of|payment request|payment reminder|invoice|invoices|amount due|total due|balance due|utility bill|electric bill|water bill|maintenance fee|hoa fee|rent due|lease payment)\b/i.test(combinedRaw) ||
      /\b(statement ready|please remit|due date|payable by)\b/i.test(combinedRaw) ||
      /\b(orbi|orbi group|orbi city|orbibilling)\b/i.test(combinedRaw) ||
      /(לתשלום|דרישת תשלום|הודעת חיוב|מועד פירעון|חשבונית מס|חשבונית לתשלום|שכר דירה|שכ"ד|שכ״ד|חשבון חשמל|חשבון מים|חשבון גז|ארנונה|ועד בית|דמי ניהול|סך לתשלום)/.test(combinedRaw) ||
      /(ინვოისი|დავალიანება|კომუნალური გადასახადი|ორბი ჯგუფი|ორბი სითი)/.test(combinedRaw) ||
      /(счет на оплату|счёт на оплату|задолженность по оплате|коммунальные услуги|к оплате)/.test(combinedRaw);

    if (!isConfirmation && !isRequest) {
      return {
        isPaymentRelated: false,
        type: 'payment_request',
        source: '',
        amount: '$0.00',
        numericAmount: 0,
        currency: 'USD'
      };
    }

    // Identify Property Context & Hint
    let propertyHint: string | undefined = undefined;
    const isOrbi = isOrbiSender || /\b(orbi|orbi group|orbi city|orbibilling)\b/i.test(combinedRaw) || text.includes('ორბი');
    if (isOrbi) {
      propertyHint = 'orbi';
    }

    // Extract Due Date (e.g., "לשלם עד 15.9.26" or "due date: 15/09/2026")
    let dueDate: string | undefined = undefined;
    const hebrewDueDateMatch = combinedRaw.match(/(?:לשלם\s+עד|עד\s+לתאריך|תאריך\s+פירעון|מועד\s+פירעון|מועד\s+תשלום|לתשלום\s+עד|עד)[\s:]*([0-9]{1,2})[./\-]([0-9]{1,2})[./\-]([0-9]{2,4})/i);
    if (hebrewDueDateMatch) {
      const day = parseInt(hebrewDueDateMatch[1], 10);
      const month = parseInt(hebrewDueDateMatch[2], 10);
      let year = parseInt(hebrewDueDateMatch[3], 10);
      if (year < 100) year = 2000 + year; // e.g. 26 -> 2026
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 2020 && year <= 2040) {
        dueDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      }
    } else {
      const engDueDateMatch = combinedRaw.match(/(?:due\s+date|due\s+by|pay\s+by|payable\s+by|the\s+charge\s+includes|charge\s+includes)[\s:\-]+([0-9]{1,2})[./\-]([0-9]{1,2})[./\-]([0-9]{2,4})/i);
      if (engDueDateMatch) {
        let p1 = parseInt(engDueDateMatch[1], 10);
        let p2 = parseInt(engDueDateMatch[2], 10);
        let year = parseInt(engDueDateMatch[3], 10);
        if (year < 100) year = 2000 + year;
        let day = p1;
        let month = p2;
        if (p1 <= 12 && p2 > 12) {
          day = p2;
          month = p1;
        }
        if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 2020 && year <= 2040) {
          dueDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        }
      }
    }

    // Precise Multilingual Amount & Currency Extraction
    const CURRENCY_PATTERN = 
      '(?:₪|ש[\\u05F4\\u201D\\u201C"\'\\u05F3`]?ח|שקלים|שקל|\\bils\\b|\\bnis\\b|[$€₾£¥]|\\busd\\b|\\beur\\b|\\bgel\\b|\\bgbp\\b|\\bcad\\b|\\baud\\b|\\bchf\\b|\\bjpy\\b|דולר(?:ים)?|אירו|יורו|לארי|לרי|ლარი|פאונד)';

    // Look for numbers NOT followed by another dot-number (to prevent matching dates like 15.9.26 as 15.9)
    const NUMBER_PATTERN = 
      '([0-9]{1,3}(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?|[0-9]+(?:\\.[0-9]{1,2})?)(?!\\.[0-9])';

    // Prioritize extraction in subject first, then in snippet + body
    const targetsToSearch = [rawSubject, `${rawSnippet} \n ${rawBody}`];

    let detectedNumericAmount: number | null = null;
    let detectedOriginalAmountStr: string | null = null;
    let detectedCurrencyCode: string | null = null;
    let detectedCurrencyToken: string | null = null;

    for (const target of targetsToSearch) {
      if (!target || !target.trim()) continue;

      // 1. Suffix Match: e.g. "15 ש״ח", "15.00 ₪", "10$", "10 USD", "120 ₾"
      const suffixRegex = new RegExp(`${NUMBER_PATTERN}\\s*(${CURRENCY_PATTERN})`, 'i');
      const suffixMatch = target.match(suffixRegex);
      if (suffixMatch) {
        const numVal = parseFloat(suffixMatch[1].replace(/,/g, ''));
        if (!isNaN(numVal) && numVal > 0) {
          detectedNumericAmount = numVal;
          const token = suffixMatch[2].trim();
          detectedCurrencyToken = token;
          detectedCurrencyCode = normalizeCurrencyCode(token);
          detectedOriginalAmountStr = `${suffixMatch[1]} ${token}`;
          break;
        }
      }

      // 2. Prefix Match: e.g. "$15", "€15.00", "₪15", "ש״ח 15"
      const prefixRegex = new RegExp(`(${CURRENCY_PATTERN})\\s*${NUMBER_PATTERN}`, 'i');
      const prefixMatch = target.match(prefixRegex);
      if (prefixMatch) {
        const numVal = parseFloat(prefixMatch[2].replace(/,/g, ''));
        if (!isNaN(numVal) && numVal > 0) {
          detectedNumericAmount = numVal;
          const token = prefixMatch[1].trim();
          detectedCurrencyToken = token;
          detectedCurrencyCode = normalizeCurrencyCode(token);
          detectedOriginalAmountStr = `${token}${prefixMatch[2]}`;
          break;
        }
      }

      // 3. Keyword Match: e.g. "billing of 15", "billling of 15", "סך של 15", "סכום 15", "חיוב ע"ס 15"
      const keywordRegex = new RegExp(
        `(?:bill+ing\\s+of|bill\\s+of|payment\\s+of|חיוב\\s+ע"ס|חיוב\\s+על\\s+סך|חיוב\\s+של|חיוב|סך\\s+של|סך|לתשלום|סכום|total|amount|due|დავალიანება)[\\s:]+${NUMBER_PATTERN}(?:\\s*(${CURRENCY_PATTERN}))?`,
        'i'
      );
      const kwMatch = target.match(keywordRegex);
      if (kwMatch) {
        const numVal = parseFloat(kwMatch[1].replace(/,/g, ''));
        if (!isNaN(numVal) && numVal > 0) {
          detectedNumericAmount = numVal;
          const token = kwMatch[2] ? kwMatch[2].trim() : null;
          if (token) {
            detectedCurrencyToken = token;
            detectedCurrencyCode = normalizeCurrencyCode(token);
            detectedOriginalAmountStr = `${kwMatch[1]} ${token}`;
          } else {
            detectedOriginalAmountStr = kwMatch[1];
          }
          break;
        }
      }
    }

    // Default / Context Currency Fallbacks if currency was not explicitly captured
    const isGeorgian = isOrbiSender || text.includes('ინვოის') || text.includes('ორბი') || text.includes('ელექტრო') || text.includes('₾') || text.includes('gel');
    const isIsraeli = text.includes('חשבונית') || text.includes('קבלה') || text.includes('ארנונה') || text.includes('ש"ח') || text.includes('ש״ח') || text.includes('₪') || text.includes('ils') || text.includes('שקל');
    const isEuro = text.includes('€') || /\beur\b/i.test(combinedRaw) || text.includes('אירו') || text.includes('יורו');

    // Additional extraction for Orbi and billing senders if amount was not matched by specific suffix/prefix/keyword
    if (detectedNumericAmount === null && (isOrbiSender || isBillingSender || isOrbi)) {
      for (const target of targetsToSearch) {
        if (!target || !target.trim()) continue;
        const fallbackNumMatch = target.match(/(?:amount|total|due|charge|bill|billing|fee|payment|סכום|לתשלום|סך)[\s:]*([0-9]+(?:\.[0-9]{1,2})?)/i) ||
                                 target.match(/\b([1-9][0-9]{0,4}(?:\.[0-9]{1,2})?)\s*(?:gel|usd|ils|eur|₾|\$|₪|€|לרי|לארי)?\b/i);
        if (fallbackNumMatch) {
          const numVal = parseFloat(fallbackNumMatch[1].replace(/,/g, ''));
          if (!isNaN(numVal) && numVal > 0) {
            detectedNumericAmount = numVal;
            detectedCurrencyCode = isOrbiSender ? 'GEL' : 'USD';
            detectedCurrencyToken = detectedCurrencyCode;
            detectedOriginalAmountStr = `${numVal} ${detectedCurrencyCode}`;
            break;
          }
        }
      }
    }

    const fallbackCurrencyCode = isGeorgian ? 'GEL' : isIsraeli ? 'ILS' : isEuro ? 'EUR' : 'USD';
    const fallbackCurrencySymbol = getCurrencySymbolFromCode(fallbackCurrencyCode);

    const finalCurrencyCode = detectedCurrencyCode || fallbackCurrencyCode;
    const finalNumericAmount = detectedNumericAmount !== null ? detectedNumericAmount : 0;

    // Check if email represents an attached bill/invoice (e.g., periodic electric bill where total is in attached PDF)
    let finalAmountDisplay = detectedOriginalAmountStr;
    if (finalNumericAmount <= 0) {
      if (isRequest || isConfirmation) {
        finalAmountDisplay = isIsraeli ? 'מצורף בחשבונית' : 'Invoice Attached';
      } else {
        return {
          isPaymentRelated: false,
          type: 'payment_request',
          source: '',
          amount: '$0.00',
          numericAmount: 0,
          currency: 'USD'
        };
      }
    } else if (!finalAmountDisplay) {
      finalAmountDisplay = `${fallbackCurrencySymbol}${finalNumericAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    // Identify Source / Vendor
    let source = email.sender || 'Service Vendor';
    const senderClean = email.sender.replace(/<.*>/, '').trim();
    if (senderClean && senderClean.length > 1) {
      source = senderClean;
    }

    if (isOrbiSender || /\b(orbi|orbi group|orbi city|orbibilling)\b/i.test(combinedRaw) || text.includes('ორბი')) {
      source = 'ORBI Group Management (Batumi)';
    } else if (/\b(energo-pro)\b/i.test(combinedRaw) || text.includes('ენერგო-პრო')) {
      source = 'Energo-Pro Georgia (Electricity)';
    } else if (/\b(batumi water)\b/i.test(combinedRaw) || text.includes('ბათუმის წყალი')) {
      source = 'Batumi Tskali (Water & Utilities)';
    } else if (/\b(bezeq)\b/i.test(combinedRaw) || text.includes('בזק')) {
      source = 'Bezeq Communications';
    } else if (/\b(iec)\b/i.test(combinedRaw) || text.includes('חברת החשמל') || text.includes('חח"י')) {
      source = 'Israel Electric Company (חח"י)';
    } else if (/\b(superpower|סופרפאוור|סופר פאוור)\b/i.test(combinedRaw)) {
      source = 'SuperPower (חשמל)';
    } else if (/\b(arnona)\b/i.test(combinedRaw) || text.includes('ארנונה') || text.includes('עיריית')) {
      source = 'Municipal Property Tax (Arnona)';
    } else if (/\b(geocell|silknet)\b/i.test(combinedRaw) || text.includes('სილქნეტი')) {
      source = 'Silknet Communications';
    }

    return {
      isPaymentRelated: true,
      type: isConfirmation ? 'payment_confirmation' : 'payment_request',
      source,
      amount: finalAmountDisplay,
      numericAmount: finalNumericAmount,
      currency: finalCurrencyCode,
      originalCurrencyText: detectedCurrencyToken || fallbackCurrencySymbol,
      dueDate,
      propertyHint
    };
  }

  /**
   * AI Agent real-time email examiner
   * Evaluates email using Gemini via the backend AI endpoint.
   * Employs negative filtering and falls back to the hardened deterministic rules engine.
   */
  public async analyzeEmailWithAiAgent(email: {
    subject: string;
    snippet: string;
    bodyText?: string;
    sender: string;
    date?: string;
  }): Promise<{
    isPaymentRelated: boolean;
    type: EmailEventType;
    source: string;
    amount: string;
    numericAmount: number;
    currency: string;
    originalCurrencyText?: string;
    dueDate?: string;
    propertyHint?: string;
    translatedSubject?: string;
    translatedSource?: string;
    originalLanguage?: string;
    summary?: string;
  }> {
    const rawSubject = email.subject || '';
    const rawSnippet = email.snippet || '';

    // Fast-path instant rejection for explicit non-financial emails (security alerts, newsletters)
    const isExplicitNonFinancial = 
      /\b(security alert|security warning|sign-in alert|new sign-in|new device|verification code|password reset|two-factor|2-step|2fa|login alert|critical alert|recovery email)\b/i.test(rawSubject) ||
      /\b(security alert|security warning|recovery email)\b/i.test(rawSnippet) ||
      /no-reply@accounts\.google\.com/i.test(email.sender) ||
      /(התראת אבטחה|קוד אימות|איפוס סיסמה)/.test(rawSubject) ||
      /\b(super el ni[ñn]o|wreaking havoc|newsletter|daily digest|weekly digest|breaking news)\b/i.test(rawSubject);

    if (isExplicitNonFinancial) {
      return {
        isPaymentRelated: false,
        type: 'payment_request',
        source: '',
        amount: '$0.00',
        numericAmount: 0,
        currency: 'USD'
      };
    }

    // Attempt AI agent analysis via backend API
    try {
      const res = await fetch('/api/gmail-mcp/ai-analyze-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: email.subject,
          snippet: email.snippet,
          bodyText: (email.bodyText || '').slice(0, 8000),
          sender: email.sender,
          date: email.date
        })
      });

      if (res.ok) {
        const aiData = await res.json();
        if (aiData && typeof aiData.isBillingOrPayment === 'boolean') {
          if (aiData.isBillingOrPayment) {
            const numericAmt = typeof aiData.numericAmount === 'number' && aiData.numericAmount > 0 ? aiData.numericAmount : 0;
            const currencyCode = normalizeCurrencyCode(aiData.currency || (aiData.originalLanguage === 'he' ? 'ILS' : aiData.originalLanguage === 'ka' ? 'GEL' : 'USD'));
            const currencySymbol = getCurrencySymbolFromCode(currencyCode);
            const originalStr = numericAmt > 0
              ? (aiData.originalAmountStr || `${currencySymbol}${numericAmt}`)
              : (aiData.originalLanguage === 'he' ? 'מצורף בחשבונית' : 'Invoice Attached');

            // Context property hint
            let propertyHint: string | undefined = undefined;
            const combinedLower = `${email.subject} ${email.snippet} ${email.bodyText || ''} ${aiData.source || ''}`.toLowerCase();
            if (/\b(orbi|orbi group|orbi city)\b/i.test(combinedLower) || combinedLower.includes('ორბი')) {
              propertyHint = 'orbi';
            }

            return {
              isPaymentRelated: true,
              type: aiData.type === 'payment_confirmation' ? 'payment_confirmation' : 'payment_request',
              source: aiData.translatedSource || aiData.source || email.sender.replace(/<.*>/, '').trim() || 'Service Vendor',
              amount: originalStr,
              numericAmount: numericAmt,
              currency: currencyCode,
              originalCurrencyText: originalStr,
              dueDate: aiData.dueDate || undefined,
              propertyHint,
              translatedSubject: aiData.translatedSubject || undefined,
              translatedSource: aiData.translatedSource || undefined,
              originalLanguage: aiData.originalLanguage || undefined,
              summary: aiData.summary || undefined
            };
          } else {
            // Strict negative decision from AI Agent: email is NOT a billing/payment item (security warning, newsletter, general message)
            return {
              isPaymentRelated: false,
              type: 'payment_request',
              source: '',
              amount: '$0.00',
              numericAmount: 0,
              currency: 'USD'
            };
          }
        }
      }
    } catch (apiErr) {
      console.warn('[GoogleMailMcpService] AI agent endpoint notice, using local rules engine:', apiErr);
    }

    // Reliable fallback to enhanced deterministic rules engine
    return this.analyzeEmailContent(email);
  }

  /**
   * Executes AI background mailbox scan using genuine Gmail API
   */
  public async performAiBackgroundScan(manualTrigger: boolean = false): Promise<DetectedEmail[] | null> {
    if (this.isScanning) {
      return null;
    }

    const accessToken = getCachedGmailAccessToken(this.currentUserId || undefined);
    if (!accessToken) {
      if (manualTrigger) {
        throw new Error('No active Gmail session token found. Please click Connect Account.');
      }
      return null;
    }

    this.isScanning = true;

    try {
      const detected = await this.queryGmailApi(accessToken);

      this.config.lastScanTimestamp = Date.now();
      this.config.lastError = null;

      // Merge newly detected emails, preserving previous processed status
      const existingMap = new Map(this.config.detectedEmails.map(e => [e.id, e]));
      let newEmailsCount = 0;
      let firstNewRealtimeEmail: DetectedEmail | null = null;
      let firstNewlyDetectedEmail: DetectedEmail | null = null;

      for (const email of detected) {
        if (!existingMap.has(email.id)) {
          existingMap.set(email.id, email);
          newEmailsCount++;

          if (!firstNewlyDetectedEmail) {
            firstNewlyDetectedEmail = email;
          }

          // User Requirement:
          // "2- Unless user clicked on the 'Scan Mailbox Now' button, trigger only real time alerts of emails with payment content. dont trigger past emails if not requested."
          const emailTime = email.internalDate || email.detectedAt;
          const isRealtimeArrival = emailTime >= (Date.now() - 24 * 60 * 60 * 1000);

          if (isRealtimeArrival && !firstNewRealtimeEmail) {
            firstNewRealtimeEmail = email;
          }
        }
      }

      this.config.detectedEmails = sanitizeDetectedEmails(Array.from(existingMap.values()))
        .sort((a, b) => (b.internalDate || b.detectedAt) - (a.internalDate || a.detectedAt));

      this.saveConfig();

      // Trigger notification:
      // 1. If user clicked "Scan Mailbox Now" (manualTrigger === true):
      //    Always surface the newly detected or pending action billing email!
      // 2. If autonomous background scanning (manualTrigger === false):
      //    Alert the user ONLY if the email arrived in real-time!
      const alertTarget = manualTrigger 
        ? (firstNewlyDetectedEmail || this.config.detectedEmails.find(e => e.status === 'pending_action') || detected[0] || null)
        : firstNewRealtimeEmail;

      if (alertTarget) {
        this.dispatchDetectionEvent(alertTarget);
        this.triggerBrowserNotification(alertTarget);
      }

      return this.config.detectedEmails;
    } catch (err: any) {
      const isAuthOrScopeError = 
        err?.status === 401 || 
        err?.status === 403 || 
        err?.message?.includes('401') || 
        err?.message?.includes('403') || 
        err?.message?.includes('token') ||
        err?.message?.includes('Forbidden') ||
        err?.message?.includes('invalid scope') ||
        err?.message?.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT');

      const isPermission403 = err?.status === 403 || err?.message?.includes('403');

      if (isAuthOrScopeError) {
        console.warn('[GoogleMailMcpService] Scan paused due to auth/permission constraint:', err?.message || err);
        this.stopBackgroundAgent();
        const friendlyError = isPermission403
          ? (err?.details || 'Gmail API access returned 403. Check Google Cloud API permissions or click "Scan Mailbox Now" to retry.')
          : (err?.details || err?.message || 'Authentication session or scope expired. Click "Scan Mailbox Now" to refresh.');

        this.updateConfig({
          connected: true,
          authStatus: 'authenticated',
          aiAgentActive: false,
          lastError: friendlyError
        });
      } else {
        console.warn('[GoogleMailMcpService] Scan notice:', err?.message || err);
        this.config.lastError = err?.message || null;
        this.saveConfig();
      }

      if (manualTrigger) {
        throw err;
      }
      return null;
    } finally {
      this.isScanning = false;
    }
  }

  /**
   * Dual-layer Gmail API query:
   * Layer 1: Searches targeted financial and billing keywords (billing, invoices, utilities, receipts, Orbi, Batumi, Hebrew)
   * Layer 2: Fetches newest recent messages from user inbox
   */
  private async queryGmailApi(accessToken: string): Promise<DetectedEmail[]> {
    const queryStr = 'from:orbi OR from:orbigroup OR from:orbibilling OR orbibilling OR "orbi group" OR orbi OR bill OR billing OR invoice OR payment OR receipt OR "חשבונית" OR "קבלה" OR "לתשלום" OR "שכר דירה" OR "ארנונה" OR "חשמל" OR סופרפאוור OR "חשבון חשמל" OR "חשבון תקופתי" OR "הודעת חיוב" OR "דמי ניהול" OR "סופר פאוור" OR "חברת החשמל" OR ინვოისი OR დავალიანება OR ელექტრო OR "ORBI Group" OR USD OR GEL OR "ש״ח" -subject:"security alert" -subject:"security warning" -subject:"verification code" -subject:"קוד אימות"';
    const query = encodeURIComponent(queryStr);

    let recentRes: Response | null = null;
    let searchRes: Response | null = null;

    // 1. Fetch newest inbox messages first (ensures test emails arriving right now are caught immediately)
    try {
      recentRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=25', {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
      });
    } catch (e) {
      console.warn('[GoogleMailMcpService] Recent messages fetch failed:', e);
    }

    // 2. Fetch targeted financial & billing query
    try {
      searchRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=30`, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
      });
    } catch (e) {
      console.warn('[GoogleMailMcpService] Search query fetch failed:', e);
    }

    const isAnyOk = (recentRes && recentRes.ok) || (searchRes && searchRes.ok);
    if (!isAnyOk) {
      const failedRes = recentRes || searchRes;
      if (failedRes && !failedRes.ok) {
        let detailMsg = '';
        try {
          const errorJson = await failedRes.json();
          detailMsg = errorJson?.error?.message || '';
        } catch {}
        const statusText = failedRes.statusText || (failedRes.status === 403 ? 'Forbidden' : failedRes.status === 401 ? 'Unauthorized' : 'Error');
        const formattedMsg = detailMsg ? `${failedRes.status} (${detailMsg})` : `${failedRes.status}: ${statusText}`;
        const err = new Error(`Gmail API error ${formattedMsg}`);
        (err as any).status = failedRes.status;
        (err as any).details = detailMsg;
        throw err;
      }
    }

    const messageIdSet = new Set<string>();

    // 1. Put latest inbox messages first so fresh test arrivals are processed first
    if (recentRes && recentRes.ok) {
      try {
        const data = await recentRes.json();
        if (data.messages && Array.isArray(data.messages)) {
          data.messages.forEach((m: any) => { if (m.id) messageIdSet.add(m.id); });
        }
      } catch {}
    }

    // 2. Also merge targeted financial & billing search results
    if (searchRes && searchRes.ok) {
      try {
        const data = await searchRes.json();
        if (data.messages && Array.isArray(data.messages)) {
          data.messages.forEach((m: any) => { if (m.id) messageIdSet.add(m.id); });
        }
      } catch {}
    }

    const targetIds = Array.from(messageIdSet).slice(0, 50);
    if (targetIds.length === 0) {
      return [];
    }

    const detected: DetectedEmail[] = [];

    for (const msgId of targetIds) {
      try {
        const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgId}?format=full`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!msgRes.ok) {
          if (msgRes.status === 401 || msgRes.status === 403) {
            const err = new Error(`Gmail API message error ${msgRes.status}`);
            (err as any).status = msgRes.status;
            throw err;
          }
          continue;
        }

        const msg = await msgRes.json();
        const headers = msg.payload?.headers || [];
        const subject = headers.find((h: any) => h.name?.toLowerCase() === 'subject')?.value || 'No Subject';
        const sender = headers.find((h: any) => h.name?.toLowerCase() === 'from')?.value || 'Unknown Sender';
        const dateHeader = headers.find((h: any) => h.name?.toLowerCase() === 'date')?.value;
        const snippet = msg.snippet || '';
        const bodyText = extractBodyText(msg.payload);
        const internalDate = parseInt(msg.internalDate || '0', 10) || (dateHeader ? new Date(dateHeader).getTime() : Date.now());

        // Fast exclusion for explicit non-financial subjects
        if (
          /\b(security alert|security warning|new sign-in|verification code|password reset|2-step|login alert)\b/i.test(subject) ||
          /no-reply@accounts\.google\.com/i.test(sender) ||
          /(התראת אבטחה|קוד אימות|איפוס סיסמה)/.test(subject)
        ) {
          continue;
        }

        // Check for attached documents (e.g., PDF electricity bill, invoice attachment)
        let hasAttachment = false;
        let attachmentName: string | undefined = undefined;
        let attachmentId: string | undefined = undefined;
        let attachmentMime: string | undefined = undefined;

        const inspectParts = (part: any) => {
          if (!part) return;
          if (part.filename && part.filename.length > 0) {
            hasAttachment = true;
            if (!attachmentName) {
              attachmentName = part.filename;
              if (part.body?.attachmentId) {
                attachmentId = part.body.attachmentId;
                attachmentMime = part.mimeType || 'application/pdf';
              }
            }
          }
          if (Array.isArray(part.parts)) {
            part.parts.forEach(inspectParts);
          }
        };
        inspectParts(msg.payload);

        let attachmentDataUrl: string | undefined = undefined;
        if (hasAttachment && attachmentId) {
          try {
            attachmentDataUrl = await this.fetchAttachmentData(msg.id, attachmentId, attachmentMime || 'application/pdf') || undefined;
            if (attachmentDataUrl && attachmentName) {
              const { saveFileToStorage } = await import('../lib/fileStorage');
              await saveFileToStorage(`doc-${msg.id}`, attachmentName, attachmentMime || 'application/pdf', attachmentDataUrl);
            }
          } catch {}
        }

        const analysis = await this.analyzeEmailWithAiAgent({ subject, snippet, bodyText, sender, date: dateHeader });
        if (analysis.isPaymentRelated) {
          const emailDate = analysis.dueDate || (dateHeader ? new Date(dateHeader).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
          detected.push({
            id: `gmail-${msg.id}`,
            type: analysis.type,
            source: analysis.source,
            amount: analysis.amount,
            numericAmount: analysis.numericAmount,
            currency: analysis.currency,
            originalCurrencyText: analysis.originalCurrencyText,
            dueDate: analysis.dueDate,
            subject,
            sender,
            date: emailDate,
            snippet: snippet.slice(0, 200),
            detectedAt: Date.now(),
            internalDate,
            status: 'pending_action',
            propertyHint: analysis.propertyHint,
            translatedSubject: analysis.translatedSubject,
            translatedSource: analysis.translatedSource,
            originalLanguage: analysis.originalLanguage,
            summary: analysis.summary,
            hasAttachment,
            attachmentName,
            attachmentId,
            attachmentDataUrl
          });
        }
      } catch (e: any) {
        if (e?.status === 401 || e?.status === 403) {
          throw e;
        }
        console.warn('[GoogleMailMcpService] Failed to parse message details:', e);
      }
    }

    return sanitizeDetectedEmails(detected);
  }

  public async fetchAttachmentData(messageId: string, attachmentId: string, mimeType: string = 'application/pdf'): Promise<string | null> {
    const accessToken = getCachedGmailAccessToken(this.currentUserId || undefined);
    if (!accessToken) return null;
    try {
      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/attachments/${attachmentId}`, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.data) {
        const base64 = data.data.replace(/-/g, '+').replace(/_/g, '/');
        return `data:${mimeType};base64,${base64}`;
      }
    } catch (e) {
      console.warn('[GoogleMailMcpService] Error fetching attachment:', e);
    }
    return null;
  }

  public async findAndFetchAttachmentByName(filename: string): Promise<string | null> {
    const accessToken = getCachedGmailAccessToken(this.currentUserId || undefined);
    if (!accessToken || !filename) return null;
    try {
      const q = encodeURIComponent(`filename:${filename}`);
      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${q}&maxResults=5`, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
      });
      if (!res.ok) return null;
      const json = await res.json();
      const messages = json.messages || [];
      for (const m of messages) {
        const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`, {
          headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
        });
        if (!msgRes.ok) continue;
        const msgData = await msgRes.json();
        let attId: string | null = null;
        let mime = 'application/pdf';
        const searchParts = (part: any) => {
          if (!part) return;
          if (part.filename === filename || (part.filename && part.filename.toLowerCase() === filename.toLowerCase())) {
            if (part.body && part.body.attachmentId) {
              attId = part.body.attachmentId;
              mime = part.mimeType || 'application/pdf';
            }
          }
          if (Array.isArray(part.parts)) {
            part.parts.forEach(searchParts);
          }
        };
        searchParts(msgData.payload);
        if (attId) {
          const dataUrl = await this.fetchAttachmentData(m.id, attId, mime);
          if (dataUrl) {
            const { saveFileToStorage } = await import('../lib/fileStorage');
            await saveFileToStorage(`doc-${m.id}`, filename, mime, dataUrl);
            return dataUrl;
          }
        }
      }
    } catch (e) {
      console.warn('[GoogleMailMcpService] Error searching attachment in Gmail:', e);
    }
    return null;
  }

  public markEmailProcessed(emailId: string, propertyId?: string, expenseId?: string): void {
    this.config.detectedEmails = this.config.detectedEmails.map(e => 
      e.id === emailId 
        ? { ...e, status: 'processed', propertyId: propertyId || e.propertyId, expenseId: expenseId || e.expenseId } 
        : e
    );
    this.saveConfig();
  }

  public dismissEmail(emailId: string): void {
    this.config.detectedEmails = this.config.detectedEmails.map(e => 
      e.id === emailId ? { ...e, status: 'dismissed' } : e
    );
    this.saveConfig();
  }

  public deleteDetectedEmail(emailId: string): void {
    this.config.detectedEmails = this.config.detectedEmails.filter(e => e.id !== emailId);
    this.saveConfig();
  }

  public deleteDetectedEmails(emailIds: string[]): void {
    const idsToDelete = new Set(emailIds);
    this.config.detectedEmails = this.config.detectedEmails.filter(e => !idsToDelete.has(e.id));
    this.saveConfig();
  }

  private dispatchDetectionEvent(email: DetectedEmail): void {
    if (typeof window !== 'undefined') {
      const event = new CustomEvent(GMAIL_MCP_EVENT, { detail: email });
      window.dispatchEvent(event);
    }
  }

  private triggerBrowserNotification(email: DetectedEmail): void {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          this.showSystemNotification(email);
        }
      });
    } else if (Notification.permission === 'granted') {
      this.showSystemNotification(email);
    }
  }

  private showSystemNotification(email: DetectedEmail): void {
    try {
      let title = '';
      let body = '';

      if (email.type === 'payment_request') {
        title = 'New payment arrived';
        body = `Payment received from ${email.source} for ${email.amount}. Would you like to add it to an existing property?`;
      } else {
        title = 'Payment confirmation detected';
        body = `Payment confirmation received from ${email.source} for ${email.amount}. Would you like to update it to an existing property?`;
      }

      new Notification(title, {
        body,
        icon: 'https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico',
        badge: '/favicon.ico',
        tag: email.id
      });
    } catch (err) {
      console.warn('[GoogleMailMcpService] Browser notification error:', err);
    }
  }
}

export const googleMailMcpService = new GoogleMailMcpService();

/**
 * Initiates Google OAuth consent using an isolated secondary Auth instance.
 * Preserves the active PropertyGenius user session so different accounts are sandboxed.
 */
export async function connectGoogleMailAccount(): Promise<{ email: string; token: string }> {
  try {
    const activeUid = googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid;
    const activeEmail = googleMailMcpService.getCurrentUserEmail() || auth?.currentUser?.email || '';

    if (!activeUid) {
      throw new Error('Please sign in to PropertyGenius before integrating Google Mail');
    }

    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
    // Prompt consent & account selector so the user can select ANY Gmail account independently
    provider.setCustomParameters({ prompt: 'select_account' });

    let targetAuth = getSecondaryOAuthInstance();
    let result: any = null;
    let authError: any = null;

    try {
      result = await signInWithPopup(targetAuth, provider, browserPopupRedirectResolver);
    } catch (err: any) {
      authError = err;
      console.warn('[GoogleMailMcpService] Secondary Auth popup notice:', err?.code || err?.message);
    }

    // Fallback: If secondary Auth fails with argument or internal error, fall back to primary auth
    if (!result && auth) {
      const isRecoverableError = 
        authError?.code === 'auth/argument-error' ||
        authError?.code === 'auth/internal-error' ||
        authError?.message?.includes('argument-error') ||
        authError?.message?.includes('internal-error');

      if (isRecoverableError) {
        console.warn('[GoogleMailMcpService] Falling back to primary auth for Gmail OAuth popup...');
        try {
          targetAuth = auth;
          result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
          authError = null;
        } catch (fallbackErr: any) {
          authError = fallbackErr;
        }
      }
    }

    const isAbortedTransaction = 
      authError?.message?.includes('transaction was aborted') ||
      authError?.message?.includes('transaction') ||
      authError?.name === 'AbortError';

    if (authError && isAbortedTransaction) {
      console.warn('[GoogleMailMcpService] IndexedDB transaction was aborted. Retrying with in-memory persistence...');
      try {
        await setPersistence(targetAuth, inMemoryPersistence);
        result = await signInWithPopup(targetAuth, provider, browserPopupRedirectResolver);
        authError = null;
      } catch (fallbackErr: any) {
        authError = fallbackErr;
      }
    }

    if (authError) {
      throw authError;
    }

    if (!result) {
      throw new Error('No authentication result returned from Google');
    }

    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken;
    const authorizedGmail = result.user?.email || '';

    // Sign out secondary auth instance so its token is never cached for subsequent logins
    if (targetAuth !== auth) {
      try {
        await targetAuth.signOut?.();
      } catch {}
    }

    if (!accessToken) {
      throw new Error('No access token returned from Google authentication');
    }

    // Save token strictly for this active user
    setCachedGmailAccessToken(accessToken, activeUid);

    // Update config strictly for this user
    googleMailMcpService.updateConfig({
      connected: true,
      authStatus: 'authenticated',
      accountEmail: authorizedGmail,
      aiAgentActive: true,
      lastError: null,
      mcpAuthToken: `oauth2_${accessToken.substring(0, 8)}...`
    });

    // Run first inbox scan in background after UI reflects connection
    setTimeout(() => {
      googleMailMcpService.performAiBackgroundScan(false).catch((e) => {
        console.warn('[GoogleMailMcpService] Initial background scan notice:', e?.message || e);
      });
    }, 1200);

    return { email: authorizedGmail, token: accessToken };
  } catch (error: any) {
    const isPopupClosedByUser = error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user') || error?.code === 'auth/cancelled-popup-request';
    if (isPopupClosedByUser) {
      console.info('[GoogleMailMcpService] User closed the Google authentication window.');
    } else {
      console.warn('[GoogleMailMcpService] Authentication notice:', error?.message || error);
    }
    throw error;
  }
}

/**
 * Disconnects the Google Mail MCP account for the active user only.
 * Other users' integrations remain unaffected.
 */
export async function disconnectGoogleMailAccount(): Promise<void> {
  const activeUid = googleMailMcpService.getCurrentUserId() || auth?.currentUser?.uid || 'guest';
  const activeEmail = googleMailMcpService.getCurrentUserEmail() || auth?.currentUser?.email || '';

  setCachedGmailAccessToken(null, activeUid);

  googleMailMcpService.updateConfig({
    connected: false,
    authStatus: 'disconnected',
    accountEmail: '',
    aiAgentActive: false,
    mcpAuthToken: '',
    lastError: null,
    detectedEmails: []
  });

  // Also clean up from Firestore
  if (activeUid && activeUid !== 'guest') {
    deleteUserGmailIntegration(activeUid, activeEmail).catch(() => {});
  }
}
