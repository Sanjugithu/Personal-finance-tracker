import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCVXi8G_holPCzncLA0ePbftdhSeUZZROc",
  authDomain: "personal-finance-tracker-5e046.firebaseapp.com",
  projectId: "personal-finance-tracker-5e046",
  storageBucket: "personal-finance-tracker-5e046.firebasestorage.app",
  messagingSenderId: "146464214845",
  appId: "1:146464214845:web:165035957b382a49153f54"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
