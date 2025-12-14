import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Vérifiez que ces variables d'environnement sont correctes
const firebaseConfig = {
  apiKey: "AIzaSyCrm3egMrSjx8OnfZ8EIQL8nH1AjgLxHcw",
  authDomain: "permis-rh.firebaseapp.com",
  databaseURL: "https://permis-rh-default-rtdb.firebaseio.com",
  projectId: "permis-rh",
  storageBucket: "permis-rh.firebasestorage.app",
  messagingSenderId: "32486985055",
  appId: "1:32486985055:web:54ce92c82d66539aa1baea",
  measurementId: "G-28WD4S54KJ"
};

console.log('Firebase config loaded:', {
  projectId: firebaseConfig.projectId,
  databaseURL: firebaseConfig.databaseURL
});

// Initialiser Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;