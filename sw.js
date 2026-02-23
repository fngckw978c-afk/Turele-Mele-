/* ═══════════════════════════════════════════════
   Ture Mele — Service Worker
   Gestionează notificările programate pentru ture
═══════════════════════════════════════════════ */

const CACHE_NAME = 'ture-mele-v1';
const timers = [];

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Primește lista de notificări de la aplicație
self.addEventListener('message', e => {
  if (e.data?.type === 'SCHEDULE_NOTIFICATIONS') {
    // Anulăm toate timerele existente
    timers.forEach(t => clearTimeout(t));
    timers.length = 0;

    const notifications = e.data.notifications || [];
    const now = Date.now();

    notifications.forEach(notif => {
      const delay = notif.time - now;
      if (delay < 0) return; // deja trecut
      if (delay > 7 * 24 * 60 * 60 * 1000) return; // max 7 zile înainte

      const t = setTimeout(() => {
        self.registration.showNotification(notif.title, {
          body: notif.body,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: notif.tag,
          renotify: false,
          silent: false,
          data: { url: '/' }
        });
      }, delay);
      timers.push(t);
    });
  }

  if (e.data?.type === 'CANCEL_NOTIFICATIONS') {
    timers.forEach(t => clearTimeout(t));
    timers.length = 0;
  }
});

// Click pe notificare → deschide aplicația
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      if (clients.length > 0) {
        clients[0].focus();
      } else {
        self.clients.openWindow('/');
      }
    })
  );
});
