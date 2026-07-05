import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyB8t4PSr5EbYIVo6xTO9ASK9F8dt4hg2jc",
  authDomain: "sellyourscrap-53804.firebaseapp.com",
  projectId: "sellyourscrap-53804",
  storageBucket: "sellyourscrap-53804.firebasestorage.app",
  messagingSenderId: "742082110421",
  appId: "1:742082110421:web:b8467a2071f4451a67d35c",
  measurementId: "G-L4XYTERS56",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

isSupported().then((yes) => { if (yes) getAnalytics(app); });
