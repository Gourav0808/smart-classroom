import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, collection } from 'firebase/firestore';

// Global variables provided by the canvas environment (required for Firestore setup)
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// --- Firestore Data Paths ---
export const getFacultyCollectionRef = (userId) => collection(db, `artifacts/${appId}/users/${userId}/faculty`);
export const getRoomCollectionRef = (userId) => collection(db, `artifacts/${appId}/users/${userId}/classrooms`);
export const getTimetableDocRef = (userId) => doc(db, `artifacts/${appId}/users/${userId}/timetable/current`);
export const getNotificationCollectionRef = (userId) => collection(db, `artifacts/${appId}/users/${userId}/notifications`);

/**
 * Handles user authentication (custom token or anonymous sign-in).
 */
export const authenticateUser = async () => {
  try {
    if (initialAuthToken) {
      await signInWithCustomToken(auth, initialAuthToken);
    } else {
      await signInAnonymously(auth);
    }
  } catch (error) {
    console.error("Firebase Auth Error:", error);
  }
};
