
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "AIzaSyCUdvLKNzNyqmhRuPGl3OW16QDK4G8j2-A",
    authDomain: "engineomda.firebaseapp.com",
    projectId: "engineomda",
    storageBucket: "engineomda.firebasestorage.app",
    messagingSenderId: "151196305319",
    appId: "1:151196305319:web:f146670c5edc4cd0339882"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    const title = payload.data?.title || payload.notification?.title || "OMDA Fansubs";
    const options = {
        body: payload.data?.body || payload.notification?.body || "Você recebeu uma nova notificação.",
        icon: "/assets/images/omda-icon-dark.png",
        data: {
            url: payload.data?.url || "https://omdafansubs.com.br/"
        }
    };

    self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const url = event.notification.data?.url || "https://omdafansubs.com.br/";

    event.waitUntil(clients.openWindow(url));
});
