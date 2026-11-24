import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Check, 
  RefreshCw, 
  Server, 
  ShieldCheck, 
  Sliders, 
  Zap, 
  AlertCircle,
  Clock,
  LogOut,
  Receipt,
  Mail,
  ChevronRight,
  Trash2
} from 'lucide-react';
import { 
  googleMailMcpService, 
  GoogleMailMcpConfig, 
  DetectedEmail,
  connectGoogleMailAccount,
  disconnectGoogleMailAccount,
  getCachedGmailAccessToken,
  GMAIL_MCP_CONFIG_CHANGED
} from '../services/googleMailMcpService';
import { auth } from '../lib/firebase';
import { GoogleMailIcon } from './GoogleMailNotificationBanner';
import { useLanguage } from '../lib/LanguageContext';
import { UserProfile } from '../types';

interface GoogleMailMcpSectionProps {
  userProfile?: UserProfile;
  onTriggerEmailAction?: (email: DetectedEmail) => void;
}

export function GoogleMailMcpSection({ userProfile, onTriggerEmailAction }: GoogleMailMcpSectionProps) {
  const { language, theme, isRTL } = useLanguage();
  const isHebrew = language === 'he';
  const isLight = theme === 'light';

  const [config, setConfig] = useState<GoogleMailMcpConfig>(() => googleMailMcpService.getConfig());
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);

  // Selection & Deletion states for Detected Billing & Payment Records
  const [selectedEmailIds, setSelectedEmailIds] = useState<string[]>([]);
  const [singleToDelete, setSingleToDelete] = useState<DetectedEmail | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState<boolean>(false);

  // Sync selected IDs when detectedEmails change
  useEffect(() => {
    const existingIds = new Set(config.detectedEmails.map(e => e.id));
    setSelectedEmailIds(prev => prev.filter(id => existingIds.has(id)));
  }, [config.detectedEmails]);

  const handleToggleSelect = (emailId: string) => {
    setSelectedEmailIds(prev => 
      prev.includes(emailId) ? prev.filter(id => id !== emailId) : [...prev, emailId]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedEmailIds.length === config.detectedEmails.length && config.detectedEmails.length > 0) {
      setSelectedEmailIds([]);
    } else {
      setSelectedEmailIds(config.detectedEmails.map(e => e.id));
    }
  };

  const executeSingleDeletion = (email: DetectedEmail) => {
    googleMailMcpService.deleteDetectedEmail(email.id);
    setConfig({ ...googleMailMcpService.getConfig() });
    setSelectedEmailIds(prev => prev.filter(id => id !== email.id));
    setSingleToDelete(null);
    setStatusMsg({
      type: 'success',
      text: isHebrew ? 'הרשומה נמחקה מרשימת הזיהויים' : 'Record removed from detected list'
    });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const executeBulkDeletion = () => {
    if (selectedEmailIds.length === 0) return;
    const count = selectedEmailIds.length;
    googleMailMcpService.deleteDetectedEmails(selectedEmailIds);
    setConfig({ ...googleMailMcpService.getConfig() });
    setSelectedEmailIds([]);
    setShowBulkDeleteConfirm(false);
    setStatusMsg({
      type: 'success',
      text: isHebrew ? `${count} רשומות נמחקו מרשימת הזיהויים` : `${count} records removed from detected list`
    });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const isGuest = Boolean(
    userProfile?.isGuest || 
    userProfile?.email === 'guest@propertygenius.ai' || 
    (!userProfile?.email && !config.connected)
  );

  // Ensure googleMailMcpService is scoped to the current user whenever userProfile changes
  useEffect(() => {
    const activeUid = auth?.currentUser?.uid || userProfile?.email || 'guest';
    const activeEmail = userProfile?.email || auth?.currentUser?.email || '';
    if (activeUid && activeUid !== 'guest') {
      googleMailMcpService.setUser(activeUid, activeEmail).then(() => {
        setConfig(googleMailMcpService.getConfig());
      });
    } else {
      setConfig(googleMailMcpService.getConfig());
    }
  }, [userProfile?.email]);

  // Sync state when config updates via storage or internal events
  useEffect(() => {
    const handleUpdate = () => {
      setConfig(googleMailMcpService.getConfig());
    };
    window.addEventListener('storage', handleUpdate);
    window.addEventListener(GMAIL_MCP_CONFIG_CHANGED, handleUpdate);
    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener(GMAIL_MCP_CONFIG_CHANGED, handleUpdate);
    };
  }, []);

  const handleToggleAgent = () => {
    if (!config.connected) {
      setStatusMsg({
        type: 'info',
        text: isHebrew 
          ? 'יש להתחבר תחילה לחשבון Google Mail כדי להפעיל את סוכן ה-AI.' 
          : 'Please connect your Google Mail account first before enabling the AI agent.'
      });
      return;
    }
    const updated = googleMailMcpService.updateConfig({
      aiAgentActive: !config.aiAgentActive
    });
    setConfig(updated);
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setStatusMsg(null);
    try {
      const { email } = await connectGoogleMailAccount();
      setConfig(googleMailMcpService.getConfig());
      setStatusMsg({
        type: 'success',
        text: isHebrew 
          ? `החיבור לחשבון Google (${email}) בוצע בהצלחה!` 
          : `Successfully connected to Google account (${email})!`
      });
    } catch (err: any) {
      const isClosedByUser = err?.code === 'auth/popup-closed-by-user' || err?.message?.includes('popup-closed-by-user') || err?.code === 'auth/cancelled-popup-request';
      if (isClosedByUser) {
        console.info('Google Mail authentication popup closed by user.');
        setStatusMsg({
          type: 'info',
          text: isHebrew 
            ? 'חלון ההתחברות נסגר. באפשרותך ללחוץ על ״התחבר״ שוב בכל עת.' 
            : 'Sign-in window was closed. You can click Connect again at any time.'
        });
      } else {
        console.warn('Google Mail authentication notice:', err?.message || err);
        const isPopupBlocked = err?.code === 'auth/popup-blocked' || err?.message?.includes('popup-blocked');
        const isAborted = err?.message?.includes('transaction was aborted') || err?.name === 'AbortError';

        let friendlyMsg = err?.message || (isHebrew ? 'שגיאה באימות חשבון Google' : 'Google Authentication failed');
        if (isPopupBlocked) {
          friendlyMsg = isHebrew 
            ? 'חלון האימות נחסם ע״י הדפדפן. אם אתה משתמש בפריוויו, פתח את האפליקציה בלשונית חדשה.' 
            : 'Google login popup was blocked. If running inside preview, please open the app in a new tab.';
        } else if (isAborted) {
          friendlyMsg = isHebrew 
            ? 'אחסון הדפדפן (IndexedDB) השהה את הפעולה. עברנו למצב זיכרון ישיר. אנא לחץ שוב על ״התחבר עם Google״.' 
            : 'Browser storage session was interrupted. Switched to direct session mode. Please click Connect Account again.';
        }

        setStatusMsg({
          type: 'error',
          text: friendlyMsg
        });
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnectGoogleMailAccount();
    setConfig(googleMailMcpService.getConfig());
    setStatusMsg({
      type: 'info',
      text: isHebrew ? 'חשבון Google Mail נותק בהצלחה.' : 'Google Mail account disconnected.'
    });
  };

  const handleScanNow = async () => {
    if (!config.connected) {
      setStatusMsg({
        type: 'info',
        text: isHebrew 
          ? 'אנא התחבר לחשבון ה-Google Mail שלך כדי לבצע סריקה.' 
          : 'Please connect your Google Mail account to perform a mailbox scan.'
      });
      return;
    }

    setIsScanning(true);
    setStatusMsg(null);

    // If token is missing from memory/storage, acquire fresh token
    if (!getCachedGmailAccessToken()) {
      try {
        await connectGoogleMailAccount();
        setConfig(googleMailMcpService.getConfig());
      } catch (authErr: any) {
        setIsScanning(false);
        const isClosed = authErr?.code === 'auth/popup-closed-by-user' || authErr?.message?.includes('popup-closed-by-user');
        if (!isClosed) {
          setStatusMsg({
            type: 'error',
            text: isHebrew ? 'דרוש אימות מחודש לצורך סריקה.' : 'Authentication required to scan mailbox.'
          });
        }
        return;
      }
    }

    try {
      const detected = await googleMailMcpService.performAiBackgroundScan(true);
      const updatedConfig = googleMailMcpService.getConfig();
      setConfig(updatedConfig);
      if (detected && detected.length > 0) {
        const first = detected[0];
        setStatusMsg({
          type: 'success',
          text: isHebrew 
            ? `זוהתה חשבונית / אישור תשלום: ${first.source} (${first.amount})` 
            : `Detected billing record: ${first.source} (${first.amount})`
        });
      } else if (updatedConfig.detectedEmails.length > 0) {
        setStatusMsg({
          type: 'success',
          text: isHebrew 
            ? `סריקת התיבה הושלמה: נמצאו ${updatedConfig.detectedEmails.length} רשומות תשלום וחשבוניות מעודכנות.` 
            : `Mailbox scan complete: Found ${updatedConfig.detectedEmails.length} property billing records up to date.`
        });
      } else {
        setStatusMsg({
          type: 'info',
          text: isHebrew 
            ? 'סריקת התיבה הושלמה: לא נמצאו חשבוניות או אישורי תשלום חדשים בהודעות האחרונות.' 
            : 'Mailbox scan complete: No pending property bills or payment confirmations found in recent messages.'
        });
      }
    } catch (e: any) {
      console.warn('[GoogleMailMcpSection] Mailbox scan notice:', e?.message || e);
      setConfig(googleMailMcpService.getConfig());
      const is403 = e?.status === 403 || e?.message?.includes('403');
      const is401 = e?.status === 401 || e?.message?.includes('401');
      setStatusMsg({
        type: 'error',
        text: is403
          ? (isHebrew 
              ? 'שגיאת הרשאה (403): גישת Gmail API נחסמה או שה-API אינו מופעל בפרויקט Google Cloud. אנא חבר מחדש את החשבון עם הרשאות מתאימות.'
              : 'Permission Error (403): Gmail API access forbidden or not enabled on Google Cloud. Please reconnect your account.')
          : is401
          ? (isHebrew ? 'תוקף ההתחברות פג. אנא התחבר מחדש לחשבון Google.' : 'Session expired. Please reconnect your Google account.')
          : (isHebrew ? `שגיאה בעת סריקת תיבת הדואר: ${e?.message || ''}` : `Error scanning mailbox: ${e?.message || ''}`)
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <section 
      id="gmail-integration-section"
      className={`rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden border transition-all ${
        isLight 
          ? 'bg-white border-[#d1dbd2] shadow-sm text-slate-900' 
          : 'bg-[#121a14] border-[#2ece72]/20 shadow-2xl text-white'
      }`} 
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Section Header */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b ${
        isLight ? 'border-slate-200' : 'border-white/5'
      } relative z-10`}>
        <div className="flex items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
            isLight ? 'bg-slate-100 border border-slate-200' : 'bg-white/10 border border-white/15'
          }`}>
            <GoogleMailIcon className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className={`text-xl md:text-2xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {isHebrew ? 'אינטגרציית שרת Google Mail MCP' : 'Google Mail MCP Server'}
              </h2>
              <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                config.connected 
                  ? (isLight ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#2ece72]/15 text-[#2ecc71] border border-[#2ece72]/30')
                  : (isLight ? 'bg-slate-100 text-slate-600 border border-slate-200' : 'bg-white/5 text-[#869486] border border-white/10')
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${config.connected ? 'bg-[#2ecc71] animate-pulse' : 'bg-slate-400'}`} />
                {config.connected ? (isHebrew ? 'מחובר' : 'Connected') : (isHebrew ? 'מנותק' : 'Disconnected')}
              </span>
            </div>
            <p className={`text-xs md:text-sm leading-relaxed mt-1 max-w-2xl ${
              isLight ? 'text-slate-600' : 'text-[#869486]'
            }`}>
              {isHebrew
                ? 'חיבור לחשבון ה-Google Mail שלך באמצעות שרת MCP. סוכן ה-AI של PropertyGenius רץ באופן רציף ברקע, בוחן הודעות דוא"ל, מזהה בקשות תשלום ואישורי חשבוניות, ומציג התראות לפעולה מיידית.'
                : 'Connect your Google Mail account via MCP server. The PropertyGenius AI background agent autonomously monitors emails for bill payment requests & payment confirmations, triggering immediate in-app and browser notifications.'}
            </p>
          </div>
        </div>

        {/* Auth Connect/Disconnect Button */}
        <div className="flex items-center gap-2 self-start md:self-center shrink-0">
          {config.connected ? (
            <button
              type="button"
              onClick={handleDisconnect}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-sm ${
                isLight 
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' 
                  : 'bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30'
              }`}
            >
              <LogOut size={15} />
              <span>{isHebrew ? 'נתק חשבון' : 'Disconnect'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isConnecting}
              onClick={handleConnect}
              className="bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50"
            >
              <GoogleMailIcon className="w-4 h-4" />
              <span>
                {isConnecting 
                  ? (isHebrew ? 'פותח אימות...' : 'Authenticating...') 
                  : (isHebrew ? 'התחבר עם Google' : 'Connect Account')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Guest Mode Notice */}
      {isGuest && !config.connected && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs ${
          isLight 
            ? 'bg-amber-50 border border-amber-200 text-amber-800' 
            : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
        }`}>
          <AlertCircle size={16} className="shrink-0" />
          <span>
            {isHebrew
              ? 'אתה מחובר כמשתמש אורח (Guest). כדי לאפשר לסוכן ה-AI לסרוק חשבוניות, עליך לחבר את חשבון ה-Google Mail שלך.'
              : 'You are currently logged in as a guest. To enable the AI background agent to monitor bills, please connect your Google Mail account.'}
          </span>
        </div>
      )}

      {/* Last Error Notice if any */}
      {!config.connected && config.lastError && !statusMsg && (
        <div className={`p-4 rounded-2xl flex items-start gap-3 text-xs ${
          isLight 
            ? 'bg-amber-50 border border-amber-200 text-amber-900' 
            : 'bg-amber-500/15 border border-amber-500/30 text-amber-200'
        }`}>
          <AlertCircle size={17} className="shrink-0 mt-0.5 text-amber-500" />
          <div className="space-y-1">
            <div className="font-bold">
              {isHebrew ? 'הודעת הרשאה של Google Mail:' : 'Google Mail Authorization Notice:'}
            </div>
            <div className="text-[11px] leading-relaxed opacity-90">
              {config.lastError}
            </div>
          </div>
        </div>
      )}

      {/* Status Alert Message */}
      {statusMsg && (
        <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in ${
          statusMsg.type === 'success'
            ? (isLight ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-[#2ece72]/15 border border-[#2ece72]/30 text-[#2ecc71]')
            : statusMsg.type === 'error'
            ? (isLight ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-rose-500/15 border border-rose-500/30 text-rose-300')
            : (isLight ? 'bg-sky-50 border border-sky-200 text-sky-800' : 'bg-sky-500/15 border border-sky-500/30 text-sky-300')
        }`}>
          <AlertCircle size={15} />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Status & Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
        {/* Account Info Card */}
        <div className={`rounded-2xl p-4 md:p-5 flex flex-col justify-between space-y-3 border transition-all ${
          isLight ? 'bg-[#f4f7f5] border-[#d8e2d9]' : 'bg-[#18231b] border-[#2ece72]/15'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-black uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
              {isHebrew ? 'חשבון מאומת' : 'Authenticated Account'}
            </span>
            <span className={`w-2 h-2 rounded-full ${config.connected ? 'bg-[#2ecc71]' : 'bg-slate-400'}`} />
          </div>
          <div>
            <div className={`text-sm md:text-base font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {config.connected && config.accountEmail ? config.accountEmail : (isHebrew ? 'לא מחובר' : 'Not Connected')}
            </div>
            <div className={`text-[11px] font-mono mt-0.5 ${
              config.connected ? (isLight ? 'text-emerald-700' : 'text-[#2ecc71]') : (isLight ? 'text-slate-500' : 'text-[#869486]')
            }`}>
              {config.connected ? 'OAuth 2.0 • Gmail MCP Active' : (isHebrew ? 'דרוש חיבור חשבון' : 'Authentication Required')}
            </div>
          </div>
          <div className={`text-[10px] flex items-center gap-1 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
            <Clock size={12} />
            <span>
              {isHebrew ? 'סנכרון אחרון:' : 'Last scan:'}{' '}
              {config.lastScanTimestamp ? new Date(config.lastScanTimestamp).toLocaleTimeString() : (isHebrew ? 'טרם נסרק' : 'Never')}
            </span>
          </div>
        </div>

        {/* AI Background Agent Card */}
        <div className={`rounded-2xl p-4 md:p-5 flex flex-col justify-between space-y-3 border transition-all ${
          isLight ? 'bg-[#f4f7f5] border-[#d8e2d9]' : 'bg-[#18231b] border-[#2ece72]/15'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
              isLight ? 'text-slate-500' : 'text-[#869486]'
            }`}>
              <Bot size={14} className={isLight ? 'text-emerald-600' : 'text-[#2ece72]'} />
              {isHebrew ? 'סוכן AI ברקע' : 'AI Background Agent'}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              config.aiAgentActive 
                ? (isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-[#2ece72]/20 text-[#2ecc71]')
                : (isLight ? 'bg-slate-200 text-slate-700' : 'bg-gray-500/20 text-gray-400')
            }`}>
              {config.aiAgentActive ? (isHebrew ? 'פעיל' : 'Active') : (isHebrew ? 'מושהה' : 'Paused')}
            </span>
          </div>
          <div>
            <div className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isHebrew ? 'סריקה אוטונומית ברקע' : 'Autonomous Bill Scanner'}
            </div>
            <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
              {isHebrew ? 'סורק ומנתח הודעות כל' : 'Examines emails every'}{' '}
              <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{config.scanIntervalSec}s</span>
            </p>
          </div>
          <button
            type="button"
            disabled={!config.connected}
            onClick={handleToggleAgent}
            className={`w-full py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 ${
              config.aiAgentActive
                ? (isLight ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' : 'bg-[#2ece72]/10 text-[#2ecc71] border border-[#2ece72]/30')
                : (isLight ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-white/10 text-white hover:bg-white/15')
            }`}
          >
            <Zap size={13} />
            <span>{config.aiAgentActive ? (isHebrew ? 'השהה סוכן AI' : 'Pause AI Agent') : (isHebrew ? 'הפעל סוכן AI' : 'Activate AI Agent')}</span>
          </button>
        </div>

        {/* Immediate Scan Card */}
        <div className={`rounded-2xl p-4 md:p-5 flex flex-col justify-between space-y-3 border transition-all ${
          isLight ? 'bg-[#f4f7f5] border-[#d8e2d9]' : 'bg-[#18231b] border-[#2ece72]/15'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-black uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
              {isHebrew ? 'סריקה מיידית' : 'Manual Scan'}
            </span>
            <Server size={14} className={isLight ? 'text-slate-400' : 'text-[#869486]'} />
          </div>
          <div className={`text-xs ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
            {isHebrew
              ? 'הפעל סריקה יזומה של תיבת ה-Gmail שלך כעת'
              : 'Trigger an immediate on-demand scan of your connected Gmail inbox'}
          </div>
          <button
            type="button"
            disabled={isScanning || !config.connected}
            onClick={handleScanNow}
            className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
            <span>{isScanning ? (isHebrew ? 'סורק כעת...' : 'Scanning Inbox...') : (isHebrew ? 'סרוק תיבה עכשיו' : 'Scan Mailbox Now')}</span>
          </button>
        </div>
      </div>

      {/* Detected Billing & Payment Records Section */}
      <div className={`border-t pt-5 ${isLight ? 'border-slate-200' : 'border-white/5'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Receipt size={16} className={isLight ? 'text-emerald-700' : 'text-[#2ece72]'} />
            <h3 className={`text-sm font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isHebrew ? 'חשבוניות ואישורי תשלום שזוהו בתיבה' : 'Detected Billing & Payment Records'}
            </h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              config.detectedEmails.length > 0 
                ? (isLight ? 'bg-emerald-100 text-emerald-800 font-black' : 'bg-[#2ece72]/20 text-[#2ecc71]')
                : (isLight ? 'bg-slate-100 text-slate-600' : 'bg-white/5 text-[#869486]')
            }`}>
              {config.detectedEmails.length}
            </span>
          </div>

          {config.detectedEmails.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Select All Checkbox Button */}
              <button
                type="button"
                onClick={handleToggleSelectAll}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedEmailIds.length === config.detectedEmails.length && config.detectedEmails.length > 0
                    ? (isLight ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-[#2ece72]/15 text-[#2ecc71] border-[#2ece72]/40')
                    : (isLight ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200' : 'bg-white/5 hover:bg-white/10 text-[#869486] hover:text-white border-white/10')
                }`}
                title={isHebrew ? 'בחר / בטל בחירת כל הרשומות' : 'Select or deselect all records'}
              >
                <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                  selectedEmailIds.length === config.detectedEmails.length && config.detectedEmails.length > 0
                    ? 'bg-[#2ecc71] border-[#2ecc71] text-black'
                    : selectedEmailIds.length > 0
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500'
                    : (isLight ? 'border-slate-400 bg-white' : 'border-white/30 bg-transparent')
                }`}>
                  {selectedEmailIds.length === config.detectedEmails.length && config.detectedEmails.length > 0 && (
                    <Check size={12} strokeWidth={3} />
                  )}
                  {selectedEmailIds.length > 0 && selectedEmailIds.length < config.detectedEmails.length && (
                    <div className="w-2 h-0.5 bg-current rounded" />
                  )}
                </div>
                <span>
                  {isHebrew ? 'בחר הכל' : 'Select All'} ({config.detectedEmails.length})
                </span>
              </button>

              {/* Bulk Delete Button when items selected */}
              {selectedEmailIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowBulkDeleteConfirm(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer bg-rose-500 hover:bg-rose-600 text-white shadow-sm active:scale-95 animate-in fade-in"
                >
                  <Trash2 size={13} />
                  <span>
                    {isHebrew ? `מחק נבחרים (${selectedEmailIds.length})` : `Delete Selected (${selectedEmailIds.length})`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {config.detectedEmails.length === 0 ? (
          <div className={`p-5 rounded-2xl border text-center space-y-2 ${
            isLight ? 'bg-[#f9fbf9] border-[#e1e9e2]' : 'bg-[#0f1711] border-white/5'
          }`}>
            <Mail size={24} className={`mx-auto opacity-40 ${isLight ? 'text-slate-500' : 'text-slate-400'}`} />
            <div className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {isHebrew ? 'טרם זוהו חשבוניות או אישורי תשלום' : 'No billing or payment emails detected yet'}
            </div>
            <p className={`text-[11px] max-w-md mx-auto leading-relaxed ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
              {isHebrew 
                ? 'סוכן ה-AI סורק את הדוא"ל עבור חשבוניות מנכסים (כגון ORBI Group בטומי, חברות חשמל ותשתיות, ודמי ניהול). כשתתקבל הודעה מתאימה, היא תופיע כאן מיידית.'
                : 'The AI agent monitors your Gmail for incoming property bills (such as ORBI Group Batumi, utility providers, management fees, and rent). Detected items will appear here for 1-click processing.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {config.detectedEmails.map((email) => {
              const isRequest = email.type === 'payment_request';
              const isSelected = selectedEmailIds.includes(email.id);

              return (
                <div 
                  key={email.id}
                  className={`p-4 rounded-2xl border transition-all flex items-start md:items-center gap-3.5 ${
                    isSelected
                      ? (isLight ? 'bg-emerald-50/70 border-emerald-300 shadow-xs' : 'bg-[#1b2b20] border-[#2ece72]/40 shadow-xs')
                      : (isLight 
                          ? 'bg-[#fcfdfc] hover:bg-white border-[#d8e2d9] shadow-xs' 
                          : 'bg-[#152018] hover:bg-[#1a271e] border-white/5')
                  }`}
                >
                  {/* Item selection checkbox */}
                  <button
                    type="button"
                    onClick={() => handleToggleSelect(email.id)}
                    className={`mt-0.5 md:mt-0 w-5 h-5 rounded-lg border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#2ecc71] border-[#2ecc71] text-black shadow-xs'
                        : (isLight ? 'border-slate-300 hover:border-slate-400 bg-white' : 'border-white/20 hover:border-white/40 bg-white/5')
                    }`}
                    aria-label={isSelected ? 'Deselect record' : 'Select record'}
                  >
                    {isSelected && <Check size={13} strokeWidth={3} />}
                  </button>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-1 min-w-0">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                          isRequest
                            ? (isLight ? 'bg-amber-100 text-amber-800' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30')
                            : (isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30')
                        }`}>
                          {isRequest 
                            ? (isHebrew ? 'בקשת תשלום / חשבונית' : 'Payment Request') 
                            : (isHebrew ? 'אישור תשלום / קבלה' : 'Payment Confirmation')}
                        </span>
                        <span className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                          {email.date}
                        </span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          email.status === 'processed'
                            ? (isLight ? 'bg-blue-50 text-blue-700' : 'bg-blue-500/15 text-blue-300')
                            : (isLight ? 'bg-slate-100 text-slate-600' : 'bg-white/5 text-[#869486]')
                        }`}>
                          {email.status === 'processed' 
                            ? (isHebrew ? 'שוייך לנכס' : 'Linked to Property') 
                            : (isHebrew ? 'ממתין לפעולה' : 'Pending Action')}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h4 className={`text-xs md:text-sm font-black truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          {email.source}
                        </h4>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                          isLight ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-[#2ece72]/15 text-[#2ecc71] border border-[#2ece72]/30'
                        }`}>
                          {email.amount}
                        </span>
                      </div>

                      <p className={`text-xs truncate font-medium ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                        {email.subject}
                      </p>

                      {email.snippet && (
                        <p className={`text-[11px] line-clamp-1 opacity-80 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                          {email.snippet}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      {/* Delete individual record button */}
                      <button
                        type="button"
                        onClick={() => setSingleToDelete(email)}
                        title={isHebrew ? 'מחק רשומה זו מרשימת הזיהויים' : 'Delete this record from detected list'}
                        className={`p-2 rounded-xl transition-all cursor-pointer border ${
                          isLight 
                            ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-transparent hover:border-rose-200' 
                            : 'text-[#869486] hover:text-red-400 hover:bg-red-500/10 border-transparent hover:border-red-500/20'
                        }`}
                        aria-label={isHebrew ? 'מחק' : 'Delete'}
                      >
                        <Trash2 size={16} />
                      </button>

                      {/* Link to Property / Update Record button */}
                      <button
                        type="button"
                        onClick={() => onTriggerEmailAction?.(email)}
                        className="bg-[#2ecc71] hover:bg-[#27ae60] text-[#052b12] px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                      >
                        <span>
                          {email.status === 'processed'
                            ? (isHebrew ? 'עדכן שיוך' : 'Update Record')
                            : (isHebrew ? 'שייך לנכס' : 'Link to Property')}
                        </span>
                        <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Advanced MCP Server Connection Settings (Collapsible) */}
      <div className={`border-t pt-4 ${isLight ? 'border-slate-200' : 'border-white/5'}`}>
        <button
          type="button"
          onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
          className={`flex items-center justify-between w-full text-xs font-black transition-colors cursor-pointer py-1 ${
            isLight ? 'text-slate-500 hover:text-slate-900' : 'text-[#869486] hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sliders size={14} />
            <span>{isHebrew ? 'הגדרות שרת MCP ופרוטוקול חיבור' : 'MCP Server Connection & Protocol Configuration'}</span>
          </span>
          <span className="text-[11px] font-mono opacity-80">{showAdvancedSettings ? '▲' : '▼'}</span>
        </button>

        {showAdvancedSettings && (
          <div className={`mt-4 p-5 rounded-2xl border space-y-4 animate-in fade-in ${
            isLight ? 'bg-[#f8faf9] border-[#d8e2d9]' : 'bg-[#0e1610] border-white/5'
          }`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-[11px] font-bold mb-1 ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  MCP Server Endpoint URL
                </label>
                <input
                  type="text"
                  value={config.serverUrl}
                  onChange={(e) => {
                    const updated = googleMailMcpService.updateConfig({ serverUrl: e.target.value });
                    setConfig(updated);
                  }}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-mono border focus:outline-none ${
                    isLight 
                      ? 'bg-white border-slate-300 text-slate-900 focus:border-[#2ecc71]' 
                      : 'bg-[#152018] border-white/10 text-white focus:border-[#2ece72]'
                  }`}
                  placeholder="https://gmail.googleapis.com/gmail/v1"
                />
              </div>

              <div>
                <label className={`block text-[11px] font-bold mb-1 ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  Transport Protocol
                </label>
                <select
                  value={config.protocol}
                  onChange={(e) => {
                    const updated = googleMailMcpService.updateConfig({ protocol: e.target.value as any });
                    setConfig(updated);
                  }}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs border focus:outline-none ${
                    isLight 
                      ? 'bg-white border-slate-300 text-slate-900 focus:border-[#2ecc71]' 
                      : 'bg-[#152018] border-white/10 text-white focus:border-[#2ece72]'
                  }`}
                >
                  <option value="http">Standard HTTP / JSON-RPC (Google APIs)</option>
                  <option value="sse">Server-Sent Events (SSE)</option>
                  <option value="stdio">stdio (Local Subprocess)</option>
                </select>
              </div>

              <div>
                <label className={`block text-[11px] font-bold mb-1 ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  Background Polling Frequency
                </label>
                <select
                  value={config.scanIntervalSec}
                  onChange={(e) => {
                    const updated = googleMailMcpService.updateConfig({ scanIntervalSec: parseInt(e.target.value, 10) });
                    setConfig(updated);
                  }}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs border focus:outline-none ${
                    isLight 
                      ? 'bg-white border-slate-300 text-slate-900 focus:border-[#2ecc71]' 
                      : 'bg-[#152018] border-white/10 text-white focus:border-[#2ece72]'
                  }`}
                >
                  <option value={30}>Every 30 seconds</option>
                  <option value={60}>Every 1 minute (Recommended)</option>
                  <option value={300}>Every 5 minutes</option>
                  <option value={900}>Every 15 minutes</option>
                </select>
              </div>

              <div>
                <label className={`block text-[11px] font-bold mb-1 ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  OAuth Client ID / Scope Status
                </label>
                <input
                  type="text"
                  readOnly
                  value="https://www.googleapis.com/auth/gmail.readonly"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-mono border opacity-75 select-all ${
                    isLight 
                      ? 'bg-slate-100 border-slate-300 text-slate-700' 
                      : 'bg-[#152018] border-white/10 text-slate-300'
                  }`}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Confirmation Alert Modal for Single Item Deletion */}
      <AnimatePresence>
        {singleToDelete && (
          <div className="fixed inset-0 z-[10100] flex items-center justify-center p-4" dir={isRTL ? 'rtl' : 'ltr'}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSingleToDelete(null)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className={`relative z-10 w-full max-w-md rounded-3xl p-6 md:p-7 shadow-2xl border transition-all text-center space-y-5 ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-900' 
                  : 'bg-[#121a14] border-white/10 text-white shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                isLight ? 'bg-rose-50 border border-rose-200 text-rose-600' : 'bg-red-500/15 border border-red-500/30 text-red-400'
              }`}>
                <Trash2 size={26} />
              </div>

              <div className="space-y-2">
                <h3 className={`text-lg font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {isHebrew ? 'מחיקת רשומת דוא"ל שזוהתה' : 'Delete Detected Email Record'}
                </h3>
                <div className={`text-xs leading-relaxed max-w-sm mx-auto ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  {isHebrew ? (
                    <>
                      האם אתה בטוח שברצונך למחוק את הרשומה מ-<span className="font-bold text-emerald-600 dark:text-[#2ecc71]">{singleToDelete.source}</span> ({singleToDelete.amount})?
                      <br />
                      <span className="block mt-2.5 p-2 rounded-xl text-[11px] bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
                        שים לב: הרשומה תוסר מרשימה זו בלבד. אם הרשומה כבר שוייכה לנכס, היא תישאר שמורה בנכס ובלוח הפיננסים.
                      </span>
                    </>
                  ) : (
                    <>
                      Are you sure you want to delete the record from <span className="font-bold text-emerald-600 dark:text-[#2ecc71]">{singleToDelete.source}</span> ({singleToDelete.amount})?
                      <br />
                      <span className="block mt-2.5 p-2 rounded-xl text-[11px] bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
                        Note: This item will only be deleted from this list. If it was already linked to a property, it will remain safely saved in the property expense list and financials.
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSingleToDelete(null)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                      : 'bg-white/5 hover:bg-white/10 text-[#869486] hover:text-white border border-white/10'
                  }`}
                >
                  {isHebrew ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => executeSingleDeletion(singleToDelete)}
                  className="flex-1 py-3 rounded-xl text-xs font-black transition-all cursor-pointer bg-rose-600 hover:bg-rose-700 text-white shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>{isHebrew ? 'כן, מחק' : 'Yes, Delete'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Confirmation Alert Modal for Bulk Items Deletion */}
      <AnimatePresence>
        {showBulkDeleteConfirm && (
          <div className="fixed inset-0 z-[10100] flex items-center justify-center p-4" dir={isRTL ? 'rtl' : 'ltr'}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBulkDeleteConfirm(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className={`relative z-10 w-full max-w-md rounded-3xl p-6 md:p-7 shadow-2xl border transition-all text-center space-y-5 ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-900' 
                  : 'bg-[#121a14] border-white/10 text-white shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                isLight ? 'bg-rose-50 border border-rose-200 text-rose-600' : 'bg-red-500/15 border border-red-500/30 text-red-400'
              }`}>
                <Trash2 size={26} />
              </div>

              <div className="space-y-2">
                <h3 className={`text-lg font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {isHebrew ? `מחיקת ${selectedEmailIds.length} רשומות נבחרות` : `Delete ${selectedEmailIds.length} Selected Records`}
                </h3>
                <div className={`text-xs leading-relaxed max-w-sm mx-auto ${isLight ? 'text-slate-600' : 'text-[#869486]'}`}>
                  {isHebrew ? (
                    <>
                      האם אתה בטוח שברצונך למחוק <span className="font-bold text-rose-600 dark:text-rose-400">{selectedEmailIds.length}</span> רשומות מרשימת הזיהויים?
                      <br />
                      <span className="block mt-2.5 p-2 rounded-xl text-[11px] bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
                        שים לב: הרשומות יימחקו מרשימה זו בלבד. כל הוצאה שכבר שוייכה לנכס תישאר שמורה בנכס ובלוח הפיננסים ללא שינוי.
                      </span>
                    </>
                  ) : (
                    <>
                      Are you sure you want to delete <span className="font-bold text-rose-600 dark:text-rose-400">{selectedEmailIds.length}</span> records from the detected list?
                      <br />
                      <span className="block mt-2.5 p-2 rounded-xl text-[11px] bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
                        Note: These records will only be removed from this detected list. Any expenses already linked to properties will remain safely stored and calculated across the app.
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkDeleteConfirm(false)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isLight 
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                      : 'bg-white/5 hover:bg-white/10 text-[#869486] hover:text-white border border-white/10'
                  }`}
                >
                  {isHebrew ? 'ביטול' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={executeBulkDeletion}
                  className="flex-1 py-3 rounded-xl text-xs font-black transition-all cursor-pointer bg-rose-600 hover:bg-rose-700 text-white shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>{isHebrew ? `מחק ${selectedEmailIds.length} רשומות` : `Delete ${selectedEmailIds.length} Records`}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
