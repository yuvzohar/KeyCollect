// Firebase Cloud Messaging Service Worker (Production Ready)
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// App-level Firebase configuration
const firebaseConfig = {
  projectId: "gen-lang-client-0633551268",
  appId: "1:136530921628:web:fdf10f075af44d3dff8559",
  apiKey: "AIzaSyDEhdpp43E3uZBQjfdBBFzrlWOzkhIQsaM",
  authDomain: "gen-lang-client-0633551268.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7",
  storageBucket: "gen-lang-client-0633551268.firebasestorage.app",
  messagingSenderId: "136530921628",
  measurementId: "G-NETH94SMYD",
  databaseURL: "https://gen-lang-client-0633551268-default-rtdb.europe-west1.firebasedatabase.app"
};

try {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  
  if (typeof firebase.messaging === 'function' && typeof firebase.messaging.isSupported === 'function') {
    if (firebase.messaging.isSupported()) {
      const messaging = firebase.messaging();

      // Handle Background Push Notifications from Firebase Console
      messaging.onBackgroundMessage((payload) => {
        console.log('[firebase-messaging-sw.js] Received Firebase push message:', payload);
        
        // Forward the notification to open tabs
        try {
          const bc = new BroadcastChannel('fcm_broadcast_channel');
          bc.postMessage({ type: 'FCM_BG_MESSAGE', payload });
          setTimeout(() => bc.close(), 1000);
        } catch (e) {
          console.warn('[firebase-messaging-sw.js] BroadcastChannel notice:', e);
        }

        const notificationTitle = payload.notification?.title || payload.data?.title || 'KeyCollect Notification';
        const notificationBody = payload.notification?.body || payload.data?.body || 'You have a new update from KeyCollect.';
        
        // Determine voice sound for reminder
        const itemType = (payload.data?.itemType || payload.data?.type || '').toLowerCase();
        const combined = `${itemType} ${notificationTitle} ${notificationBody}`.toLowerCase();
        let voiceSoundUrl = '/sounds/youve_got_a_genius_reminder.mp3';
        if (itemType === 'task' || combined.includes('task')) {
          voiceSoundUrl = '/sounds/youve_got_a_task.mp3';
        } else if (itemType === 'bill' || itemType === 'expense' || combined.includes('bill') || combined.includes('expense') || combined.includes('due')) {
          voiceSoundUrl = '/sounds/bill_is_due_soon.mp3';
        } else if (itemType === 'milestone' || itemType === 'milestone_reminder' || combined.includes('milestone')) {
          voiceSoundUrl = '/sounds/new_milestone_coming_up_v1.mp3';
        }

        const notificationOptions = {
          body: notificationBody,
          icon: payload.notification?.icon || payload.data?.icon || '/assets/aistudio/app-icon_91392580.png',
          badge: '/assets/aistudio/app-icon_91392580.png',
          sound: voiceSoundUrl,
          silent: false,
          data: {
            ...(payload.data || {}),
            voiceSound: voiceSoundUrl,
            itemType: itemType || 'default'
          },
          actions: [
            { action: 'open', title: 'Open KeyCollect' }
          ]
        };

        // Notify open window clients to process payload and play the reminder voice
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
          for (const client of clients) {
            client.postMessage({
              type: 'FCM_BG_MESSAGE',
              payload
            });
            client.postMessage({
              type: 'PLAY_REMINDER_VOICE',
              itemType,
              title: notificationTitle,
              message: notificationBody,
              voiceSoundUrl
            });
          }
        });

        return self.registration.showNotification(notificationTitle, notificationOptions);
      });

      console.log('[firebase-messaging-sw.js] FCM messaging background listener initialized.');
    }
  }
} catch (err) {
  // Silently ignore in environments where FCM background messaging is unsupported
}

// Handle notification click to focus or open window
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          client.postMessage({
            type: 'FCM_NOTIFICATION_CLICK',
            data: notifData
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
    })
  );
});
