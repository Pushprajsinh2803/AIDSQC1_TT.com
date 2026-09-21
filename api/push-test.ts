import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { subscription, threshold = 10 } = req.body || {};

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: 'Missing subscription' });
    }

    const isUrgent = Number(threshold) === 5;

    // Clean, sleek, non-bulky format
    const payload = JSON.stringify({
      title: isUrgent 
        ? '⚡ Class in 5m: Test Lecture' 
        : '⏳ Class in 10m: Test Lecture',
      body: 'Room TEST-101 • Test Notification Verification',
      tag: `test-push-${threshold}m`,
      vibrate: isUrgent ? [250, 100, 250] : [150, 75, 150],
      url: '/'
    });

    await webpush.sendNotification(subscription, payload);

    return res.status(200).json({ success: true, message: 'Test notification delivered to device via Google Cloud Push!' });
  } catch (err: any) {
    console.error('Test push error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to send push' });
  }
}
