import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, RefreshCw } from 'lucide-react';
import { requestFCMToken } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';

interface FCMSettingsPanelProps {
  userId: string;
  setActiveGlobalAlert: (alert: any) => void;
  playBipSound: () => void;
}

export function FCMSettingsPanel({ userId, setActiveGlobalAlert, playBipSound }: FCMSettingsPanelProps) {
  const [fcmToken, setFcmToken] = useState<string | null>(() => safeLocalStorageGetItem('fcm_token'));
  const [fcmPermission, setFcmPermission] = useState<string>(() => 
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [fcmRegistering, setFcmRegistering] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof Notification !== 'undefined') {
        setFcmPermission(Notification.permission);
      }
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleRegister = async () => {
    setFcmRegistering(true);
    try {
      const token = await requestFCMToken();
      if (typeof Notification !== 'undefined') {
        setFcmPermission(Notification.permission);
      }
      if (token) {
        setFcmToken(token);
        safeLocalStorageSetItem('fcm_token', token);
        playBipSound();
        setActiveGlobalAlert({
          id: 'fcm-success-' + Date.now(),
          title: 'Push Enabled',
          message: 'Device registered to receive push notifications sent from your Firebase console.',
          propertyName: 'Firebase Push',
          itemType: 'task'
        });
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        playBipSound();
        setActiveGlobalAlert({
          id: 'fcm-success-' + Date.now(),
          title: 'Push Enabled',
          message: 'Browser alerts and real-time Firebase notification sync are active.',
          propertyName: 'Notifications',
          itemType: 'task'
        });
      }
    } catch (err: any) {
      console.info("[FCM UI] Token request notice:", err?.message || err);
    } finally {
      setFcmRegistering(false);
    }
  };

  return (
    <div className="w-full p-5 bg-[#111812] hover:bg-[#152317] border border-[#2ece72]/30 hover:border-[#2ece72]/60 rounded-xl transition-all flex flex-col gap-4">
      {/* Title & Status Block */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#129c47]/10 rounded-lg flex items-center justify-center text-[#129c47] dark:text-[#2ece72]">
            <Bell size={20} className={fcmPermission === 'granted' ? 'animate-bounce' : ''} />
          </div>
          <div>
            <span className="block text-sm font-bold text-white font-sans">Firebase Cloud Messaging</span>
            <span className="block text-xs text-[#869486] font-sans">
              Receives push campaigns directly from your Firebase Console
            </span>
          </div>
        </div>
        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border flex items-center gap-1 ${
          fcmPermission === 'granted' 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
            : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${fcmPermission === 'granted' ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
          {fcmPermission === 'granted' ? 'Active' : 'Permission Required'}
        </span>
      </div>

      <div className="text-xs text-[#869486] bg-[#0f1510] p-3 rounded-lg border border-[#2ece72]/20 leading-relaxed font-sans flex items-start gap-2.5">
        <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
        <div>
          Push notifications and messages sent from your <strong className="text-white">Firebase Console (Cloud Messaging)</strong> will be received on this device.
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button
          onClick={handleRegister}
          disabled={fcmRegistering}
          className="w-full py-2.5 bg-[#129c47] hover:bg-[#0f853c] text-white font-bold text-xs rounded-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
        >
          {fcmRegistering ? (
            <>
              <RefreshCw size={14} className="animate-spin" />
              <span>Connecting to Firebase...</span>
            </>
          ) : (
            <>
              <Bell size={14} />
              <span>{fcmPermission === 'granted' ? 'Refresh Firebase Registration' : 'Allow Push Notifications'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
