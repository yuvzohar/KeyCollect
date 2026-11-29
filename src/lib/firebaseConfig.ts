import appletFirebaseConfig from '../../firebase-applet-config.json';

export const firebaseConfig = {
  projectId: "gen-lang-client-0633551268",
  appId: "1:136530921628:web:fdf10f075af44d3dff8559",
  apiKey: "AIzaSyDEhdpp43E3uZBQjfdBBFzrlWOzkhIQsaM",
  authDomain: "gen-lang-client-0633551268.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7",
  storageBucket: "gen-lang-client-0633551268.firebasestorage.app",
  messagingSenderId: "136530921628",
  measurementId: "G-RZ0NQSE3FE",
  databaseURL: "https://gen-lang-client-0633551268-default-rtdb.europe-west1.firebasedatabase.app"
};

// Dedicated Firebase -> KeyCollect configuration for Google Analytics (GA4)
export const KEYCOLLECT_MEASUREMENT_ID =
  appletFirebaseConfig.measurementId || "G-RZ0NQSE3FE";

export const keyCollectAnalyticsConfig = {
  apiKey: appletFirebaseConfig.apiKey,
  authDomain: appletFirebaseConfig.authDomain,
  projectId: appletFirebaseConfig.projectId,
  storageBucket: appletFirebaseConfig.storageBucket,
  messagingSenderId: appletFirebaseConfig.messagingSenderId,
  appId: appletFirebaseConfig.appId,
  measurementId: KEYCOLLECT_MEASUREMENT_ID
};

export default firebaseConfig;
