import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
const firebaseConfig = {apiKey:"AIzaSyCkmkKSztADefqfSrb6md80nCDwuO7-iO0",authDomain:"trs-fashion.firebaseapp.com",projectId:"trs-fashion",storageBucket:"trs-fashion.firebasestorage.app",messagingSenderId:"995556508437",appId:"1:995556508437:web:3c9a8ee9dbe0c426549f1c"};
const app=initializeApp(firebaseConfig);
export const db=getFirestore(app);
export const auth=getAuth(app);