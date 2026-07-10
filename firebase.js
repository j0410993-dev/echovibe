import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAWkVpQyVJllHvyoph6gVX1Kz8qV88zho8",
  authDomain: "familychat-25bac.firebaseapp.com",
  projectId: "familychat-25bac",
  storageBucket: "familychat-25bac.firebasestorage.app",
  messagingSenderId: "709314383399",
  appId: "1:709314383399:web:2534e99f49838c510bc802"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);

onAuthStateChanged(auth, (user) => {
  if (!user) {
    signInAnonymously(auth)
      .then(() => {
        console.log("Anonymous login successful");
      })
      .catch((error) => {
        console.error(error);
      });
  } else {
    console.log("User ID:", user.uid);
  }
});