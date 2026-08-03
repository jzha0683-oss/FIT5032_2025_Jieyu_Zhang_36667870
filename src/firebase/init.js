import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCI5MRDbvyiMki1DAKzg8uoaVxuSPRIiy4",
  authDomain: "fit5032-504403.firebaseapp.com",
  projectId: "fit5032-504403",
  storageBucket: "fit5032-504403.firebasestorage.app",
  messagingSenderId: "729615486023",
  appId: "1:729615486023:web:aa51016e3eb775db273562",
  measurementId: "G-SCZRN99C06"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;
