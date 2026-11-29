import appletFirebaseConfig from '../../firebase-applet-config.json';

export const KEYCOLLECT_MEASUREMENT_ID =
  appletFirebaseConfig.measurementId || "G-RZ0NQSE3FE";

export const firebaseConfig = {
  apiKey: appletFirebaseConfig.apiKey,
  authDomain: appletFirebaseConfig.authDomain,
  projectId: appletFirebaseConfig.projectId,
  storageBucket: appletFirebaseConfig.storageBucket,
  messagingSenderId: appletFirebaseConfig.messagingSenderId,
  appId: appletFirebaseConfig.appId,
  measurementId: KEYCOLLECT_MEASUREMENT_ID,
  firestoreDatabaseId:
    appletFirebaseConfig.firestoreDatabaseId || "ai-studio-a3b4b3f0-6516-4172-b5de-0d9e11ef37a7"
};

export const keyCollectFirebaseConfig = firebaseConfig;
export const keyCollectAnalyticsConfig = firebaseConfig;

export default firebaseConfig;
