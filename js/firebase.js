// Firebase configuration (provided by you)
const firebaseConfig = {
  apiKey: "AIzaSyBqu_g2fqo_awQg-ZP4CiSCEshBMtQP2zQ",
  authDomain: "doit-658b9.firebaseapp.com",
  databaseURL: "https://doit-658b9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "doit-658b9",
  storageBucket: "doit-658b9.firebasestorage.app",
  messagingSenderId: "699972186935",
  appId: "1:699972186935:web:1f7cd74e93c5106a96e0b2"
};

// Initialize Firebase (global `firebase` object from compat SDK)
firebase.initializeApp(firebaseConfig);

// Make auth and database available globally (optional but clean)
const auth = firebase.auth();
const database = firebase.database();