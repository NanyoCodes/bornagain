
import { NextResponse } from 'next/server';

/**
 * @fileOverview Dynamic route to serve the Firebase Messaging Service Worker.
 * Required for push notifications to function correctly in production.
 */
export async function GET() {
  const script = `
importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyD9kYktgT6rSHdr5efM0cwHhIe61zf9ZeM",
  authDomain: "bornagainglobal.com",
  projectId: "studio-6220967431-56fe2",
  storageBucket: "studio-6220967431-56fe2.firebasestorage.app",
  messagingSenderId: "313468907372",
  appId: "1:313468907372:web:03150678a218e7f21d0d49"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title || 'Kingdom Alert';
  const notificationOptions = {
    body: payload.notification.body || 'A new update is available in the Kingdom Network.',
    icon: 'https://i.postimg.cc/QtNvtVgW/53615b5b-45e3-40cd-8ddf-0afceb74d114-removalai-preview.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
`;

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
