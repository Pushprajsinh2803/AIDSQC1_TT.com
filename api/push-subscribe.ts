import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';
import { saveSubscription } from './storage.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { subscription, batch } = req.body || {};

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: 'Invalid subscription payload' });
    }

    // 1. Save subscription to persistent cloud storage
    await saveSubscription(subscription, batch || 'All');

    // 2. Send immediate confirmation push to verify the phone receives FCM pushes
    try {
      const payload = JSON.stringify({
        title: '🔔 Cloud Reminders Connected!',
        body: '✅ Pre-class alarms will now ring on your phone even when the app is completely closed (like YouTube & WhatsApp)!',
        tag: 'cloud-connected',
        vibrate: [200, 100, 200],
        url: '/'
      });

      await webpush.sendNotification(subscription, payload);
    } catch (pushErr) {
      console.warn('Initial welcome push notification failed:', pushErr);
    }

    return res.status(200).json({ success: true, message: 'Subscribed to Cloud Web Push successfully' });
  } catch (err: any) {
    console.error('Subscription error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
