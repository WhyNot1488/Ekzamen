// firebase-config.js

const firebaseConfig = {
  apiKey: "AIzaSyDRmkx_IcdOtJxKxlkn0oKzt_oYk_Asgec",
  authDomain: "ekzamen-24a8b.firebaseapp.com",
  projectId: "ekzamen-24a8b",
  storageBucket: "ekzamen-24a8b.firebasestorage.app",
  messagingSenderId: "840447831464",
  appId: "1:840447831464:web:078537b04ba7b50158c19d",
  measurementId: "G-FV5W1CTTX0"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();