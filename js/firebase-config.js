import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAFuunmeGkcaotNpzu5pxjrhtzoOhH3H4M",
    authDomain: "craft-599ec.firebaseapp.com",
    projectId: "craft-599ec",
    storageBucket: "craft-599ec.firebasestorage.app",
    messagingSenderId: "229570021189",
    appId: "1:229570021189:web:1a696e450438ed978ba02c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
