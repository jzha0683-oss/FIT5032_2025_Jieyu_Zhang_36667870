import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCxwawk-FHTIXwVMN9bYOn3AbEiFPCnQ1c",
  authDomain: "jieyu-zhang-lab.firebaseapp.com",
  projectId: "jieyu-zhang-lab",
  storageBucket: "jieyu-zhang-lab.firebasestorage.app",
  messagingSenderId: "250765071261",
  appId: "1:250765071261:web:c3cee435efa5063cb49574"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;