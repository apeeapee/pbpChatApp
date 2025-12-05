import * as FileSystem from "expo-file-system";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
  uploadString, // optional jika pakai base64
} from "firebase/storage";

// Firebase Config dari kamu
const firebaseConfig = {
  apiKey: "AIzaSyAseOOHlObW4acWa-0O23nG6HjmM7gWvxM",
  authDomain: "chat-ee6cb.firebaseapp.com",
  projectId: "chat-ee6cb",
  storageBucket: "chat-ee6cb.appspot.com", // ← perbaiki ini
  messagingSenderId: "201458933486",
  appId: "1:201458933486:web:52196dd33a1150e5939dff",
  measurementId: "G-5L834289DV",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);
export const storage = getStorage(app);

// Collection "messages"
export const messagesCollection = collection(db, "messages");

// Upload via Blob (default)
export async function uploadImageBlob(path: string, blob: Blob) {
  const storageRef = ref(storage, path);
  const metadata = { contentType: (blob as any).type || "image/jpeg" };
  await uploadBytes(storageRef, blob, metadata);
  return getDownloadURL(storageRef);
}

// Upload via Base64 (fallback jika blob bermasalah di device tertentu)
export async function uploadImageBase64(uri: string, path: string) {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: "base64",
  });
  const storageRef = ref(storage, path);
  const metadata = { contentType: "image/jpeg" };
  await uploadString(storageRef, base64, "base64", metadata);
  return getDownloadURL(storageRef);
}

// Export utilitas Firestore
export {
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
};

export async function ensureAuth() {
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }
}

