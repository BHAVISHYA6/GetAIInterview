
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";


const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "getaiinterview-31675.firebaseapp.com",
  projectId: "getaiinterview-31675",
  storageBucket: "getaiinterview-31675.firebasestorage.app",
  messagingSenderId: "683289617339",
  appId: "1:683289617339:web:eabdb3edb0ab5c807e1a9e",
  measurementId: "G-V0M3NPH1WH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();

export { auth, provider };