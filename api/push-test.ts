import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { subscription } = req.body || {};

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: 'Missing subscription' });
    }

    const payload = JSON.stringify({
      title: '🚨 [Cloud Push Test] 10m Countdown Bar',
      body: '[■■□□□□□□□□] 10m Remaining!\n📍 Room TEST-101 • Test Notification Verification\nLock screen alarm received from Google Cloud Push!',
      tag: `test-push-${Date.now()}`,
      vibrate: [200, 100, 200, 100, 200],
      url: '/'
    });

    await webpush.sendNotification(subscription, payload);

    return res.status(200).json({ success: true, message: 'Test notification delivered to device via Google Cloud Push!' });
  } catch (err: any) {
    console.error('Test push error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to send push' });
  }
}
