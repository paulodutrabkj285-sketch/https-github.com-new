// Worker do painel, sem cache de dados ou interferência na portaria e no checkout.
importScripts("https://www.gstatic.com/firebasejs/12.12.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.12.1/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyBZNSjCBVEXGHHioabuw7llkfQveaQ5QuA",
  authDomain: "project-23415fac-67ed-4359-b4f.firebaseapp.com",
  projectId: "project-23415fac-67ed-4359-b4f",
  storageBucket: "project-23415fac-67ed-4359-b4f.firebasestorage.app",
  messagingSenderId: "702299985934",
  appId: "1:702299985934:web:b88c0206f9099c2652c45f"
});
firebase.messaging();
