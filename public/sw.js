// Service Worker for PU Timetable Background & Lock Screen Notifications
const SW_VERSION = 'v1.0.0';
const activeTimers = new Map();

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Show a notification using the service worker registration (displays on phone lock screen & status bar)
function displayNotification(title, options = {}) {
  const defaultOptions = {
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [250, 100, 250, 100, 250],
    renotify: true,
    requireInteraction: false,
    silent: false,
    data: {
      url: '/',
      timestamp: Date.now()
    }
  };

  return self.registration.showNotification(title, {
    ...defaultOptions,
    ...options
  });
}

// Clear any existing scheduled timers
function clearAllTimers() {
  for (const timerId of activeTimers.values()) {
    clearTimeout(timerId);
  }
  activeTimers.clear();
}

// Schedule background alerts inside the service worker
function scheduleAlerts(alerts = []) {
  clearAllTimers();
  const now = Date.now();

  for (const alert of alerts) {
    const delay = alert.timestamp - now;
    // Only schedule if in future and within 24 hours
    if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
      const timerId = setTimeout(() => {
        displayNotification(alert.title, {
          body: alert.body,
          tag: alert.tag || `class-alert-${alert.timestamp}`,
          vibrate: alert.urgent ? [300, 150, 300, 150, 300] : [200, 100, 200],
          data: { url: alert.url || '/' }
        });
        activeTimers.delete(alert.id);
      }, delay);

      activeTimers.set(alert.id, timerId);
    }
  }
}

// Listen for messages from web application
self.addEventListener('message', (event) => {
  if (!event.data) return;

  const { type, payload } = event.data;

  if (type === 'SCHEDULE_ALERTS') {
    scheduleAlerts(payload?.alerts || []);
  }

  if (type === 'SHOW_NOTIFICATION') {
    displayNotification(payload.title, payload.options);
  }

  if (type === 'PING') {
    event.source?.postMessage({ type: 'PONG', version: SW_VERSION });
  }
});

// Listen for remote push notifications (Web Push)
self.addEventListener('push', (event) => {
  let title = 'PU Timetable Alert';
  let options = {
    body: 'A class is starting soon!',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200, 100, 200],
    data: { url: '/' }
  };

  if (event.data) {
    try {
      const data = event.data.json();
      title = data.title || title;
      options = { ...options, ...data };
    } catch {
      options.body = event.data.text() || options.body;
    }
  }

  event.waitUntil(displayNotification(title, options));
});

// Open and focus app when user taps the notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
