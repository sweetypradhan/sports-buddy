// src/services/firebase.js

// ------------------------------
// Firebase Core Imports
// ------------------------------
import { initializeApp } from "firebase/app";             // Initialize Firebase app
import { getAuth } from "firebase/auth";                 // Firebase Authentication
import { getFirestore, serverTimestamp } from "firebase/firestore"; // Firestore DB & timestamp helper
import { getStorage } from "firebase/storage";           // Firebase Storage for files

// ------------------------------
// Firebase Configuration
// ------------------------------
// Replace these values with your Firebase project settings
const firebaseConfig = {
  apiKey: "AIzaSyAVbuGkCIsEasr28EDQTYxFAlOUf2Xrxyk",
  authDomain: "sports-4b304.firebaseapp.com",
  projectId: "sports-4b304",
  storageBucket: "sports-4b304.appspot.com",   
  messagingSenderId: "732552452766",
  appId: "1:732552452766:web:e2a6d983782ad8af4ef98f",
  measurementId: "G-SMPVVE71D6"
};

// ------------------------------
// Initialize Firebase App
// ------------------------------
const app = initializeApp(firebaseConfig);

// ------------------------------
// Export Firebase Services
// ------------------------------
// Auth for user login, signup, and social authentication
export const auth = getAuth(app);

// Firestore database instance for storing structured data
export const db = getFirestore(app);

// Storage for uploading and retrieving media files
export const storage = getStorage(app);

// Timestamp helper for server-side timestamps in Firestore
export const timestamp = serverTimestamp; 

export default app;
