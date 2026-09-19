/**
 * Background & Lock-Screen Notification Manager for Mobile & PC.
 * Formats professional academic alerts with live timers, clean room and faculty
 * metadata, and native system action triggers.
 */

import { TimetableItem, BatchPreference, DayKey } from '../types';
import { TIMETABLE_DATA, resolveItemForBatch, getScheduleForDate } from '../data/timetable';

export interface ScheduledAlert {
  id: string;
  title: string;
  body: string;
  timestamp: number; // Trigger time (Unix ms)
  classStartMs: number; // Actual class start time for OS timer display
  tag: string;
  urgent: boolean;
  url?: string;
}

interface ExtendedNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  vibrate?: number | number[];
  actions?: Array<{ action: string; title: string; icon?: string }>;
  timestamp?: number;
}

let swRegistration: ServiceWorkerRegistration | null = null;

/**
 * Converts 24-hour time "09:30" or "14:30" to professional 12-hour string "9:30 AM" or "2:30 PM"
 */
export function format12Hour(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${m < 10 ? `0${m}` : m} ${ampm}`;
}

/**
 * Registers the Service Worker (/sw.js)
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    swRegistration = reg;
    return reg;
  } catch (err) {
    console.error('Service worker registration failed:', err);
    return null;
  }
}

/**
 * Gets the active service worker registration
 */
export async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (swRegistration) return swRegistration;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;

  try {
    const readyPromise = navigator.serviceWorker.ready;
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000));
    const reg = await Promise.race([readyPromise, timeoutPromise]);
    if (reg) {
      swRegistration = reg;
    }
    return reg;
  } catch {
    return null;
  }
}

/**
 * Checks current notification permission status
 */
export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Requests native phone notification permission
 */
export async function requestPhoneNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  try {
    let perm: NotificationPermission;
    try {
      const p = Notification.requestPermission();
      if (p && typeof p.then === 'function') {
        perm = await p;
      } else {
        perm = await new Promise<NotificationPermission>((resolve) => {
          Notification.requestPermission((result) => resolve(result));
        });
      }
    } catch {
      perm = await new Promise<NotificationPermission>((resolve) => {
        Notification.requestPermission((result) => resolve(result));
      });
    }

    if (perm === 'granted') {
      registerServiceWorker().catch(() => {});
    }
    return perm;
  } catch (err) {
    console.error('Failed to request notification permission:', err);
    return 'unsupported';
  }
}

/**
 * Shows a professional native system notification with countdown timer and room info
 */
export async function showPhoneSystemNotification(
  title: string,
  body: string,
  tag: string,
  urgent: boolean = false,
  classStartMs?: number
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const options: ExtendedNotificationOptions = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag,
    timestamp: classStartMs || Date.now(),
    renotify: true,
    requireInteraction: false,
    vibrate: urgent ? [200, 100, 200, 100, 200] : [150, 75, 150],
    data: { url: '/' },
    actions: [
      { action: 'open', title: '📍 View Class Details' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };

  try {
    const reg = await getServiceWorkerRegistration();
    if (reg && reg.showNotification) {
      await reg.showNotification(title, options);
      return true;
    }

    // Fallback for PC desktop if SW not ready
    new Notification(title, options);
    return true;
  } catch (err) {
    console.warn('System notification error:', err);
    return false;
  }
}

/**
 * Builds the list of professional scheduled alerts for upcoming classes today (10m and 5m before start).
 * Recess breaks and holidays are completely excluded.
 */
export function buildTodayClassAlerts(
  dayKey: DayKey,
  userBatch: BatchPreference,
  referenceDate: Date = new Date()
): ScheduledAlert[] {
  const schedule = getScheduleForDate(dayKey, referenceDate);
  const alerts: ScheduledAlert[] = [];
  const nowMs = referenceDate.getTime();

  for (const item of schedule) {
    // Exclude break, recess, and holidays
    if (
      item.type === 'Break' ||
      item.type === 'Holiday' ||
      item.subject.toUpperCase().includes('RECESS')
    ) {
      continue;
    }

    const [startH, startM] = item.start.split(':').map(Number);
    const classStartTime = new Date(referenceDate);
    classStartTime.setHours(startH, startM, 0, 0);
    const classStartMs = classStartTime.getTime();

    const resolved = resolveItemForBatch(item, userBatch);
    const formattedTime = format12Hour(item.start);
    const locationInfo = resolved.room ? `📍 Room ${resolved.room}` : '📍 Campus';
    const teacherInfo = resolved.teacher ? `  •  👤 ${resolved.teacher}` : '';

    // 1. 10-Minute Alert
    const time10m = classStartMs - 10 * 60 * 1000;
    if (time10m > nowMs) {
      alerts.push({
        id: `${dayKey}-${item.start}-10m`,
        title: `${resolved.subject} • Starts in 10 mins (${formattedTime})`,
        body: `${locationInfo}${teacherInfo}\n⏳ Class begins at ${formattedTime}`,
        timestamp: time10m,
        classStartMs,
        tag: `class-${item.start}-10m`,
        urgent: false,
        url: '/'
      });
    }

    // 2. 5-Minute Alert
    const time5m = classStartMs - 5 * 60 * 1000;
    if (time5m > nowMs) {
      alerts.push({
        id: `${dayKey}-${item.start}-5m`,
        title: `${resolved.subject} • Starts in 5 mins (${formattedTime})`,
        body: `${locationInfo}${teacherInfo}\n⏱️ Class begins at ${formattedTime}`,
        timestamp: time5m,
        classStartMs,
        tag: `class-${item.start}-5m`,
        urgent: true,
        url: '/'
      });
    }
  }

  return alerts;
}

/**
 * Sends scheduled alerts to the Service Worker so the phone's background worker
 * triggers the lock-screen notifications at the exact scheduled seconds.
 */
export async function syncAlertsWithServiceWorker(
  dayKey: DayKey,
  userBatch: BatchPreference,
  referenceDate: Date = new Date()
) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  const reg = await getServiceWorkerRegistration();
  if (!reg) return;

  const alerts = buildTodayClassAlerts(dayKey, userBatch, referenceDate);

  const activeWorker = reg.active || navigator.serviceWorker.controller;
  if (activeWorker) {
    activeWorker.postMessage({
      type: 'SCHEDULE_ALERTS',
      payload: { alerts }
    });
  }
}
