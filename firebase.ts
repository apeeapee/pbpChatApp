import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";

// Firebase Config dari kamu
const firebaseConfig = {
  apiKey: "AIzaSyAseOOHlObW4acWa-0O23nG6HjmM7gWvxM",
  authDomain: "chat-ee6cb.firebaseapp.com",
  projectId: "chat-ee6cb",
  storageBucket: "chat-ee6cb.firebasestorage.app",
  messagingSenderId: "201458933486",
  appId: "1:201458933486:web:52196dd33a1150e5939dff",
  measurementId: "G-5L834289DV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firestore Database
export const db = getFirestore(app);

// Collection "messages"
export const messagesCollection = collection(db, "messages");

// Export utilitas Firestore
export {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
};
