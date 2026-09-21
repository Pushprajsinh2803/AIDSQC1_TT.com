import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';
import { getSubscriptions } from './storage.js';

// Timetable data embedded for fast serverless execution
const SCHEDULE: Record<string, Array<{ start: string; end: string; subject: string; room?: string; teacher?: string }>> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", room: "N-207", teacher: "Rajesh Narendra Salvi" },
    { start: "10:25", end: "11:20", subject: "EEE", room: "N-207", teacher: "Zankana Joshi" },
    { start: "14:30", end: "15:25", subject: "PE", room: "N-208", teacher: "Rahul Moud" },
    { start: "15:25", end: "16:20", subject: "WD", room: "N-208", teacher: "Banoth Ravindar" }
  ],
  tuesday: [
    { start: "00:45", end: "01:30", subject: "Test Notification Class", room: "TEST-101", teacher: "Test Notification Verification" },
    { start: "12:20", end: "14:10", subject: "WD Lab / EEE Lab", room: "LAB-213 / A-226", teacher: "Banoth Ravindar / Zankana Joshi" },
    { start: "14:30", end: "15:25", subject: "WD", room: "N-207", teacher: "Banoth Ravindar" },
    { start: "15:25", end: "16:20", subject: "PPS", room: "N-207", teacher: "DR. SYED IBAD ALI" }
  ],
  thursday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", room: "N-208", teacher: "Rajesh Narendra Salvi" },
    { start: "10:25", end: "11:20", subject: "EEE", room: "N-208", teacher: "Zankana Joshi" },
    { start: "12:20", end: "13:15", subject: "MIS 1", room: "N-208", teacher: "Rajesh Narendra Salvi" },
    { start: "13:15", end: "14:10", subject: "PPS", room: "N-208", teacher: "DR. SYED IBAD ALI" }
  ],
  friday: [
    { start: "09:30", end: "11:20", subject: "PCS", room: "N-207", teacher: "Mr Bhavesh Mishra" },
    { start: "12:20", end: "14:10", subject: "PPS Lab / WD Lab", room: "LAB-207 / LAB-208", teacher: "Dr. NILESH KUMAR JAIN / Banoth Ravindar" },
    { start: "14:30", end: "15:25", subject: "WD", room: "N-208", teacher: "Banoth Ravindar" },
    { start: "15:25", end: "16:20", subject: "PPS", room: "N-208", teacher: "DR. SYED IBAD ALI" }
  ],
  saturday: [
    { start: "09:30", end: "11:20", subject: "EEE Lab / PPS Lab", room: "A-208 / LAB-206", teacher: "Zankana Joshi / Dr. NILESH KUMAR JAIN" },
    { start: "12:20", end: "13:15", subject: "PE", room: "N-209", teacher: "Rahul Moud" },
    { start: "13:15", end: "14:10", subject: "MIS 1", room: "N-209", teacher: "Rajesh Narendra Salvi" },
    { start: "14:30", end: "15:25", subject: "PE", room: "N-208", teacher: "Rahul Moud" },
    { start: "15:25", end: "16:20", subject: "EEE", room: "N-208", teacher: "Zankana Joshi" }
  ]
};

function format12H(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${m < 10 ? `0${m}` : m} ${ampm}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    // Current time in IST (UTC + 5:30)
    const nowUtc = new Date();
    const istTime = new Date(nowUtc.getTime() + (5.5 * 60 * 60 * 1000));
    
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayKey = dayNames[istTime.getUTCDay()];
    const currentMins = istTime.getUTCHours() * 60 + istTime.getUTCMinutes();

    const todayClasses = SCHEDULE[dayKey] || [];
    const triggeredAlerts: any[] = [];

    for (const c of todayClasses) {
      const [cH, cM] = c.start.split(':').map(Number);
      const classMins = cH * 60 + cM;
      const diffMins = classMins - currentMins;

      let threshold: 10 | 5 | null = null;
      // 10-minute window: diff between 9 and 11 minutes
      if (diffMins >= 9 && diffMins <= 11) {
        threshold = 10;
      }
      // 5-minute window: diff between 4 and 6 minutes
      else if (diffMins >= 4 && diffMins <= 6) {
        threshold = 5;
      }

      if (threshold) {
        triggeredAlerts.push({
          item: c,
          threshold,
          timeStr: format12H(c.start)
        });
      }
    }

    if (triggeredAlerts.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No upcoming class alerts in this time window',
        istTime: istTime.toISOString(),
        dayKey,
        currentMins
      });
    }

    const subscriptions = await getSubscriptions();
    let sentCount = 0;

    for (const alert of triggeredAlerts) {
      const isUrgent = alert.threshold === 5;
      const progressBar = isUrgent ? '[■■■■■□□□□□] 5m remaining (URGENT)' : '[■■□□□□□□□□] 10m remaining';
      
      const payload = JSON.stringify({
        title: isUrgent 
          ? `🚨 [5m Countdown Bar] ${alert.item.subject} • ${alert.timeStr}`
          : `⏳ [10m Countdown Bar] ${alert.item.subject} • ${alert.timeStr}`,
        body: `${progressBar}\n📍 Room ${alert.item.room || 'Campus'}${alert.item.teacher ? ` • 👤 ${alert.item.teacher}` : ''}\nClass begins at ${alert.timeStr}`,
        tag: `class-${alert.item.start}-${alert.threshold}m`,
        vibrate: isUrgent ? [200, 100, 200, 100, 200] : [150, 75, 150],
        url: '/'
      });

      for (const sub of subscriptions) {
        try {
          await webpush.sendNotification({
            endpoint: sub.endpoint,
            keys: sub.keys
          }, payload);
          sentCount++;
        } catch (err: any) {
          console.warn('Failed to send push to subscriber:', sub.endpoint, err?.message);
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: `Sent ${sentCount} cloud push alerts`,
      triggeredAlerts,
      totalSubscribers: subscriptions.length
    });
  } catch (err: any) {
    console.error('Cron reminders error:', err);
    return res.status(500).json({ error: err?.message });
  }
}
