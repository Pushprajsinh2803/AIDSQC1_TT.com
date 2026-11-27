// Service Worker for PU Timetable
const SW_VERSION = 'v1.3.0';
const activeTimers = new Map();

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  clearAllTimers();
  event.waitUntil(self.clients.claim());
});

// Show a high-priority reminder notification on lock screen & status bar
function displayNotification(title, options = {}) {
  const defaultOptions = {
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [300, 150, 300, 150, 300],
    renotify: true,
    requireInteraction: true,
    silent: false,
    tag: options.tag || `pu-alert-${Date.now()}`,
    actions: [
      { action: 'open', title: 'View Timetable' },
      { action: 'dismiss', title: 'Dismiss' }
    ],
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

// Pre-class 10m/5m reminder scheduling is disabled; clear any legacy timers
function scheduleAlerts() {
  clearAllTimers();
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

// Listen for remote push notifications (Web Push from Cloud Server)
self.addEventListener('push', (event) => {
  let title = 'PU Timetable Alert';
  let options = {
    body: 'Upcoming lecture starting soon.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200, 100, 200],
    renotify: true,
    requireInteraction: true,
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

  if (event.action === 'dismiss') {
    return;
  }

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
