/**
 * Hybrid Notification Manager for Mobile (Android/iOS via Capacitor) & Web (PWA).
 * 
 * When running natively as an Android/iOS app:
 * - Uses @capacitor/local-notifications to register alerts directly into Android AlarmManager / iOS UserNotifications.
 * - These alarms are scheduled 14 days in advance into the OS kernel.
 * - They ring reliably at the exact second EVEN IF the app was never opened, swiped away, or phone was rebooted!
 * 
 * When running in Web / PWA:
 * - Gracefully falls back to the Web Notification API and Service Worker.
 */

import { Capacitor } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import { TimetableItem, BatchPreference, DayKey, ScheduleMode } from '../types';
import { DAYS, resolveItemForBatch, getScheduleForDate } from '../data/timetable';
import { resolveCourseSchedule } from '../data/programs';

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
let channelCreated = false;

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
 * Returns true if running as a native Android or iOS application
 */
export function isNativePlatform(): boolean {
  return typeof window !== 'undefined' && Capacitor.isNativePlatform();
}

/**
 * Sets up the high-importance Notification Channel on Android.
 * Essential for heads-up banners, sound, and lock-screen visibility.
 */
export async function setupNativeNotificationChannel(): Promise<void> {
  if (!isNativePlatform() || channelCreated) return;

  try {
    await LocalNotifications.createChannel({
      id: 'class-reminders',
      name: 'Class Reminders (Lectures & Labs)',
      description: 'Pre-class alerts 10 minutes and 5 minutes before lectures and laboratory sessions',
      importance: 5, // High priority (shows banner and plays alarm chime)
      visibility: 1, // Public visibility on lock screen
      vibration: true,
    });
    channelCreated = true;
  } catch (err) {
    console.warn('Native channel setup error:', err);
  }
}

/**
 * Registers the Web Service Worker (/sw.js) for browser PWA mode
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
 * Checks current notification permission status (Native or Web)
 */
export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined') return 'unsupported';

  if (isNativePlatform()) {
    // Synchronous probe from localStorage cache; actual check will happen asynchronously
    const cached = localStorage.getItem('pu_native_notif_granted');
    if (cached === 'true') return 'granted';
    if (cached === 'false') return 'denied';
    return 'default';
  }

  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Asynchronously checks native or web notification permission
 */
export async function checkNotificationPermissionAsync(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined') return 'unsupported';

  if (isNativePlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      if (status.display === 'granted') {
        localStorage.setItem('pu_native_notif_granted', 'true');
        return 'granted';
      }
      if (status.display === 'denied') {
        localStorage.setItem('pu_native_notif_granted', 'false');
        return 'denied';
      }
      return 'default';
    } catch {
      return 'unsupported';
    }
  }

  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/**
 * Requests native phone notification permission (Native Capacitor or Web)
 */
export async function requestPhoneNotificationPermission(userBatch?: BatchPreference): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined') return 'unsupported';

  // 1. Native Capacitor on Android/iOS
  if (isNativePlatform()) {
    try {
      const req = await LocalNotifications.requestPermissions();
      if (req.display === 'granted') {
        localStorage.setItem('pu_native_notif_granted', 'true');
        await setupNativeNotificationChannel();
        if (userBatch) {
          await scheduleNativeClassReminders(userBatch, 14);
        }
        return 'granted';
      }
      if (req.display === 'denied') {
        localStorage.setItem('pu_native_notif_granted', 'false');
        return 'denied';
      }
      return 'default';
    } catch (err) {
      console.error('Native notification permission request failed:', err);
      return 'unsupported';
    }
  }

  // 2. Web browser fallback
  if (!('Notification' in window)) {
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
 * Shows an immediate test notification (Native Capacitor or Web)
 */
export async function showPhoneSystemNotification(
  title: string,
  body: string,
  tag: string,
  urgent: boolean = false,
  classStartMs?: number
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  // 1. Native Android / iOS
  if (isNativePlatform()) {
    try {
      await setupNativeNotificationChannel();
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 100000) + 1,
            title,
            body,
            schedule: { at: new Date(Date.now() + 300), allowWhileIdle: true },
            channelId: 'class-reminders',
            extra: { tag, urgent }
          }
        ]
      });
      return true;
    } catch (err) {
      console.warn('Native notification trigger error:', err);
    }
  }

  // 2. Web browser fallback
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;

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

    new Notification(title, options);
    return true;
  } catch (err) {
    console.warn('System notification error:', err);
    return false;
  }
}

/**
 * Checks whether an item is a break, recess, library/self-study, or holiday
 * that should NEVER trigger class reminder notifications.
 */
export function isExemptFromClassAlerts(item?: { subject?: string; type?: string }): boolean {
  if (!item) return true;
  const sub = (item.subject || '').toUpperCase();
  const type = (item.type || '').toLowerCase();

  // Explicit type check
  if (type === 'break' || type === 'holiday' || type === 'self') return true;

  // Keyword check
  if (sub.includes('RECESS') || sub.includes('BREAK')) return true;
  if (sub.includes('LIBRARY') || sub.includes('SELF STUDY') || sub.includes('STUDY')) return true;
  if (sub.includes('HOLIDAY')) return true;

  return false;
}

/**
 * Builds the list of professional scheduled alerts for upcoming classes today (10m and 5m before start).
 * Recess breaks, library/self-study sessions, and holidays are completely excluded.
 */
export function buildTodayClassAlerts(
  dayKey: DayKey,
  userBatch: BatchPreference,
  referenceDate: Date = new Date(),
  customSchedule?: TimetableItem[]
): ScheduledAlert[] {
  const schedule = customSchedule || getScheduleForDate(dayKey, referenceDate);
  const alerts: ScheduledAlert[] = [];
  const nowMs = referenceDate.getTime();

  for (const item of schedule) {
    // Exclude break, recess, library/self-study, and holidays
    if (isExemptFromClassAlerts(item)) {
      continue;
    }

    const [startH, startM] = item.start.split(':').map(Number);
    const classStartTime = new Date(referenceDate);
    classStartTime.setHours(startH, startM, 0, 0);
    const classStartMs = classStartTime.getTime();

    const resolved = resolveItemForBatch(item, userBatch);
    const formattedTime = format12Hour(item.start);
    const locationInfo = resolved.room ? `📍 Room ${resolved.room}` : '📍 Campus';
    const teacherInfo = resolved.teacher ? ` • 👤 ${resolved.teacher}` : '';

    // 1. 10-Minute Alert
    const time10m = classStartMs - 10 * 60 * 1000;
    if (time10m > nowMs) {
      alerts.push({
        id: `${dayKey}-${item.start}-10m`,
        title: `⏳ Class in 10m: ${resolved.subject}`,
        body: `Room ${resolved.room || 'Campus'}${resolved.teacher ? ` • ${resolved.teacher}` : ''} (${formattedTime})`,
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
        title: `⚡ Class in 5m: ${resolved.subject}`,
        body: `Room ${resolved.room || 'Campus'}${resolved.teacher ? ` • ${resolved.teacher}` : ''} (${formattedTime})`,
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
 * Schedules native OS alarms for the upcoming 14 days directly with Android's AlarmManager / iOS.
 * These alarms survive when the app is swiped away, completely closed, or the phone was restarted!
 */
export async function scheduleNativeClassReminders(
  userBatch: BatchPreference,
  daysAhead: number = 14,
  scheduleMode: ScheduleMode = 'regular_qc1'
): Promise<number> {
  if (!isNativePlatform()) return 0;

  try {
    await setupNativeNotificationChannel();

    // 1. Clear any previously registered pending alerts to avoid duplicates
    const pending = await LocalNotifications.getPending();
    if (pending && pending.notifications && pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    const notifications: LocalNotificationSchema[] = [];
    const nowMs = Date.now();
    let idCounter = 1000;

    // 2. Loop across upcoming days to schedule kernel-level alarms
    for (let dayOffset = 0; dayOffset < daysAhead; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);

      const dayIdx = targetDate.getDay();
      // Skip Sundays
      if (dayIdx === 0) continue;

      const dayKey = DAYS[dayIdx];
      const schedule = resolveCourseSchedule(dayKey, targetDate, scheduleMode);

      // Skip holidays (e.g. Wednesday or 1st/3rd Saturday)
      if (schedule.length === 1 && schedule[0].type === 'Holiday') continue;

      for (let classIdx = 0; classIdx < schedule.length; classIdx++) {
        const item = schedule[classIdx];

        if (isExemptFromClassAlerts(item)) {
          continue;
        }

        const [startH, startM] = item.start.split(':').map(Number);
        const classStartTime = new Date(targetDate);
        classStartTime.setHours(startH, startM, 0, 0);
        const classStartMs = classStartTime.getTime();

        const resolved = resolveItemForBatch(item, userBatch);
        const formattedTime = format12Hour(item.start);
        const locationInfo = resolved.room ? `📍 Room ${resolved.room}` : '📍 Campus';
        const teacherInfo = resolved.teacher ? ` • 👤 ${resolved.teacher}` : '';

        // 10-Minute Alert
        const time10m = classStartMs - 10 * 60 * 1000;
        if (time10m > nowMs) {
          idCounter++;
          notifications.push({
            id: idCounter,
            title: `⏳ Class in 10m: ${resolved.subject}`,
            body: `Room ${resolved.room || 'Campus'}${resolved.teacher ? ` • ${resolved.teacher}` : ''} (${formattedTime})`,
            schedule: {
              at: new Date(time10m),
              allowWhileIdle: true, // Crucial for Android Doze mode: rings even in deep sleep!
            },
            channelId: 'class-reminders',
            extra: {
              subject: resolved.subject,
              room: resolved.room,
              start: item.start,
              threshold: 10,
            }
          });
        }

        // 5-Minute Alert
        const time5m = classStartMs - 5 * 60 * 1000;
        if (time5m > nowMs) {
          idCounter++;
          notifications.push({
            id: idCounter,
            title: `⚡ Class in 5m: ${resolved.subject}`,
            body: `Room ${resolved.room || 'Campus'}${resolved.teacher ? ` • ${resolved.teacher}` : ''} (${formattedTime})`,
            schedule: {
              at: new Date(time5m),
              allowWhileIdle: true, // Crucial for Android Doze mode: rings even in deep sleep!
            },
            channelId: 'class-reminders',
            extra: {
              subject: resolved.subject,
              room: resolved.room,
              start: item.start,
              threshold: 5,
            }
          });
        }
      }
    }

    // Schedule up to 64 alarms (iOS cap is 64, Android supports thousands)
    const batchToSchedule = notifications.slice(0, 64);
    if (batchToSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: batchToSchedule });
    }

    return batchToSchedule.length;
  } catch (err) {
    console.error('Failed to schedule native local notifications:', err);
    return 0;
  }
}

/**
 * Universal Sync Function:
 * - On Native (Android/iOS APK): Registers 14 days of alarms into the OS Alarm Clock.
 * - On Web (Chrome/Safari): Syncs today's alarms with the Service Worker.
 */
export async function syncAlertsWithServiceWorker(
  dayKey: DayKey,
  userBatch: BatchPreference,
  referenceDate: Date = new Date(),
  customSchedule?: TimetableItem[],
  scheduleMode: ScheduleMode = 'regular_qc1'
) {
  if (typeof window === 'undefined') return;

  // 1. Native Mobile App Route (AlarmManager)
  if (isNativePlatform()) {
    await scheduleNativeClassReminders(userBatch, 14, scheduleMode);
    return;
  }

  // 2. Web Browser Service Worker Route
  if (!('serviceWorker' in navigator)) return;

  const reg = await getServiceWorkerRegistration();
  if (!reg) return;

  const alerts = buildTodayClassAlerts(dayKey, userBatch, referenceDate, customSchedule);

  const activeWorker = reg.active || navigator.serviceWorker.controller;
  if (activeWorker) {
    activeWorker.postMessage({
      type: 'SCHEDULE_ALERTS',
      payload: { alerts }
    });
  }
}
