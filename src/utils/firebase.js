import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyDvw5UcRp15u_kzmZDMHzMbi-4yaMQYTFU",
  authDomain: "stock-keeper-b323e.firebaseapp.com",
  databaseURL: "https://stock-keeper-b323e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "stock-keeper-b323e",
  storageBucket: "stock-keeper-b323e.firebasestorage.app",
  messagingSenderId: "374868444069",
  appId: "1:374868444069:web:4432dc32d78298bf9fde4c",
  measurementId: "G-ZJ33MPMMRF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service to be used elsewhere
export const db = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);