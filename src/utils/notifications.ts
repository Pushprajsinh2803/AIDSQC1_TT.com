/**
 * Background & Lock-Screen Notification Manager for Mobile & PC.
 * Communicates with the Service Worker to display native notifications on the phone's
 * lock screen and status bar (like WhatsApp and YouTube), even when the app is in the background.
 */

import { TimetableItem, BatchPreference, DayKey } from '../types';
import { TIMETABLE_DATA, DAYS, resolveItemForBatch } from '../data/timetable';

export interface ScheduledAlert {
  id: string;
  title: string;
  body: string;
  timestamp: number; // Unix timestamp in ms
  tag: string;
  urgent: boolean;
  url?: string;
}

let swRegistration: ServiceWorkerRegistration | null = null;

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
    const reg = await navigator.serviceWorker.ready;
    swRegistration = reg;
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
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await registerServiceWorker();
    }
    return perm;
  } catch (err) {
    console.error('Failed to request notification permission:', err);
    return 'unsupported';
  }
}

/**
 * Shows an immediate native system notification on phone lock screen / status bar / desktop
 */
export async function showPhoneSystemNotification(
  title: string,
  body: string,
  tag: string,
  urgent: boolean = false
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

interface ExtendedNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  vibrate?: number | number[];
}

  const options: ExtendedNotificationOptions = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag,
    renotify: true,
    requireInteraction: false,
    vibrate: urgent ? [300, 150, 300, 150, 300] : [200, 100, 200],
    data: { url: '/' }
  };

  try {
    const reg = await getServiceWorkerRegistration();
    if (reg && reg.showNotification) {
      await reg.showNotification(title, options);
      return true;
    }

    // Fallback for PC browser if SW not ready
    new Notification(title, options);
    return true;
  } catch (err) {
    console.warn('System notification error:', err);
    return false;
  }
}

/**
 * Builds the list of scheduled alerts for upcoming classes today (10m and 5m before start).
 * Recess breaks and holidays are completely excluded.
 */
export function buildTodayClassAlerts(
  dayKey: DayKey,
  userBatch: BatchPreference,
  referenceDate: Date = new Date()
): ScheduledAlert[] {
  const schedule = TIMETABLE_DATA[dayKey] || [];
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
    const locationInfo = resolved.room ? ` · Room ${resolved.room}` : '';
    const teacherInfo = resolved.teacher ? ` · ${resolved.teacher}` : '';

    // 1. 10-Minute Alert
    const time10m = classStartMs - 10 * 60 * 1000;
    if (time10m > nowMs) {
      alerts.push({
        id: `${dayKey}-${item.start}-10m`,
        title: `🔔 Class in 10 Minutes: ${resolved.subject}`,
        body: `Starts at ${item.start}${locationInfo}${teacherInfo}`,
        timestamp: time10m,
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
        title: `⚡ Hurry! Class in 5 Mins: ${resolved.subject}`,
        body: `Starts at ${item.start}${locationInfo}${teacherInfo}`,
        timestamp: time5m,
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
 * will trigger the lock-screen notifications at the exact scheduled seconds.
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
