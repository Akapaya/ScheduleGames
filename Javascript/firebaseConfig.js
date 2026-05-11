import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "dadosakapaya.firebaseapp.com",
  databaseURL: "https://schedulegames-2771e-default-rtdb.firebaseio.com/",
  projectId: "dadosakapaya",
  storageBucket: "dadosakapaya.appspot.com",
  messagingSenderId: "SEU_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);

export const database = getDatabase(app);