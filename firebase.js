import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCnR2m07R58NntZZaVmsHHpz1KG35UKsmI",
  authDomain: "skilltrack-d8648.firebaseapp.com",
  projectId: "skilltrack-d8648",
  storageBucket: "skilltrack-d8648.firebasestorage.app",
  messagingSenderId: "970754077103",
  appId: "1:970754077103:web:6fed53f3431a1c8da43f5a"
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);