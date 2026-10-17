import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';
import { saveSubscription } from './storage.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { subscription, batch, sendWelcome = false } = req.body || {};

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: 'Invalid subscription payload' });
    }

    // 1. Save subscription to persistent cloud storage
    await saveSubscription(subscription, batch || 'All');

    // 2. Only send single confirmation push if explicitly requested (not on app open)
    if (sendWelcome) {
      try {
        const payload = JSON.stringify({
          title: '🔔 Cloud Push Active',
          body: "You'll receive reminders 10m & 5m before each class, even when closed.",
          tag: 'cloud-active',
          vibrate: [150, 75, 150],
          url: '/'
        });

        await webpush.sendNotification(subscription, payload);
      } catch (pushErr) {
        console.warn('Initial welcome push notification failed:', pushErr);
      }
    }

    return res.status(200).json({ success: true, message: 'Subscribed to Cloud Web Push successfully' });
  } catch (err: any) {
    console.error('Subscription error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
