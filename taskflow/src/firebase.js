// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAg_uatOQ7-baNFL_p94nCkJ927SR2O1FQ",
  authDomain: "taskflow-mvp-e1ce3.firebaseapp.com",
  projectId: "taskflow-mvp-e1ce3",
  storageBucket: "taskflow-mvp-e1ce3.firebasestorage.app",
  messagingSenderId: "927455369103",
  appId: "1:927455369103:web:fc4e991fb7c967a6a35dfa"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);