
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

// Note: These should be configured in your environment variables on Vercel
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "your-app.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "your-app",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "your-app.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: process.env.FIREBASE_APP_ID || "1:000000000000:web:000000000000"
};

const app = firebase.initializeApp(firebaseConfig);
export const auth = firebase.auth();
export const db = firebase.firestore();
export const googleProvider = new firebase.auth.GoogleAuthProvider();

export const signInWithGoogle = () => auth.signInWithPopup(googleProvider);
export const logout = () => auth.signOut();

export const getUserRef = (uid: string) => db.collection('users').doc(uid);

// Conversion to legacy Firebase v8/compat syntax to fix modular import errors
export const initUserStats = async (uid: string, email: string | null, displayName: string | null) => {
  const userRef = getUserRef(uid);
  const userSnap = await userRef.get();

  if (!userSnap.exists) {
    const defaultStats = {
      credits: 20,
      isPremium: false,
      lastDailyBonus: Date.now(),
      rewardAdsWatchedToday: 0,
      lastAdWatchDate: new Date().toISOString().split('T')[0],
      email,
      displayName,
      createdAt: Date.now()
    };
    await userRef.set(defaultStats);
    return defaultStats;
  }
  return userSnap.data();
};

// Use FieldValue.increment for v8/compat
export const updateCredits = async (uid: string, amount: number) => {
  const userRef = getUserRef(uid);
  await userRef.update({
    credits: firebase.firestore.FieldValue.increment(amount)
  });
};

export const updateUserField = async (uid: string, fields: any) => {
  const userRef = getUserRef(uid);
  await userRef.update(fields);
};

export { firebase };
