/**
 * Web Push Client Utility for Background Cloud Push Notifications.
 * Subscribes the device with Google FCM / Apple APNs via VAPID.
 */

export const VAPID_PUBLIC_KEY = 'BOyONHEHZvq2fl8zBXWagU-ABAhLodUmCIjxLUwi6PwumKNXnl1E7tQZaktkCahhm_d0cnQwDAvJfaj3ChxignY';

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Subscribes the device's browser to real Google Cloud Web Push.
 * This enables the server to wake up the phone and ring notifications even when Chrome is closed.
 */
export async function subscribeToCloudWebPush(userBatch: string = 'All', sendWelcome: boolean = false): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.warn('Web Push is not supported in this browser.');
    return false;
  }

  try {
    if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        console.warn('Notification permission not granted.');
        return false;
      }
    }

    const reg = await navigator.serviceWorker.ready;
    if (!reg) return false;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey,
      });
    }

    if (sub) {
      // Send the subscription to the backend
      const res = await fetch('/api/push-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          batch: userBatch,
          sendWelcome,
          userAgent: navigator.userAgent
        }),
      });

      if (res.ok) {
        localStorage.setItem('pu_web_push_subscribed', 'true');
        if (sendWelcome) {
          localStorage.setItem('pu_cloud_push_activated_sent', 'true');
        }
        console.log('✅ Successfully registered device for Cloud Web Push');
        return true;
      } else {
        const errorText = await res.text().catch(() => '');
        console.warn('Backend push-subscribe returned error:', res.status, errorText);
      }
    }
    return false;
  } catch (err) {
    console.warn('Failed to subscribe to Cloud Web Push:', err);
    return false;
  }
}

/**
 * Triggers an immediate test push from the cloud server to verify closed-app delivery.
 */
export async function sendTestCloudPush(threshold: 10 | 5 = 10): Promise<{ success: boolean; message?: string }> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return { success: false, message: 'Web Push is not supported on this device' };
  }

  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();

    if (!sub) {
      // Try to subscribe first
      const ok = await subscribeToCloudWebPush();
      if (!ok) {
        return { success: false, message: 'Notification permission not granted or push unavailable.' };
      }
    }

    const currentSub = await reg.pushManager.getSubscription();
    if (!currentSub) {
      return { success: false, message: 'Could not obtain push subscription token.' };
    }

    const res = await fetch('/api/push-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: currentSub.toJSON(), threshold }),
    });

    let data: any = {};
    try {
      data = await res.json();
    } catch {
      const text = await res.text().catch(() => '');
      return { success: false, message: `Server error (${res.status}): ${text.slice(0, 120)}` };
    }

    if (!res.ok) {
      return { success: false, message: data.error || data.message || `Push error (${res.status})` };
    }

    return { success: true, message: data.message || 'Push triggered!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Network error sending test push' };
  }
}
