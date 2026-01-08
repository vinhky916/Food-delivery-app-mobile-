import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // Add Firebase Authentication

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC7Gy5rE8IzaDy9C43CWztNqM47sDu0O8U",
  authDomain: "ltgiaodiendidong.firebaseapp.com",
  databaseURL: "https://ltgiaodiendidong-default-rtdb.firebaseio.com",
  projectId: "ltgiaodiendidong",
  storageBucket: "ltgiaodiendidong.firebasestorage.app",
  messagingSenderId: "390812791944",
  appId: "1:390812791944:web:80d49cb12f955bbbfcdb3d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Firestore
const db = getFirestore(app);
// Initialize Authentication
const auth = getAuth(app);

// Export để sử dụng trong các file khác
export { app, db, auth }; // Export auth