import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBiRpOmNyuatpUtIwxdb4sdG5oCzjFIKyQ",
  authDomain: "connect---app.firebaseapp.com",
  projectId: "connect---app",
  storageBucket: "connect---app.firebasestorage.app",
  messagingSenderId: "103805204548",
  appId: "1:103805204548:web:e5e81aa801f62fb8a22411",
  measurementId: "G-HCBNFEYF2F"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
