import type { VercelRequest, VercelResponse } from '@vercel/node';
import { webpush } from './vapid.js';
import { getSubscriptions, saveSubscription } from './storage.js';

interface BatchClass {
  id: 'QC 1.1' | 'QC 1.2';
  sub: string;
  room: string;
  teacher: string;
}

interface TimetableEntry {
  start: string; // e.g. "09:30"
  end: string;   // e.g. "10:25"
  subject: string;
  room?: string;
  teacher?: string;
  type?: 'Lecture' | 'Lab' | 'Break' | 'Self' | 'Holiday';
  batches?: BatchClass[];
}

// Complete timetable data for Section QC 1 (CSE-AIDS)
// Note: RECESS, LIBRARY/SELF STUDY, and HOLIDAYS are completely excluded from alert triggering.
const SCHEDULE: Record<string, TimetableEntry[]> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", room: "N-207", teacher: "Rajesh Narendra Salvi", type: "Lecture" },
    { start: "10:25", end: "11:20", subject: "EEE", room: "N-207", teacher: "Zankana Joshi", type: "Lecture" },
    // 11:20-12:20 RECESS & 12:20-14:10 LIBRARY & 14:10-14:30 RECESS are excluded
    { start: "14:30", end: "15:25", subject: "PE", room: "N-208", teacher: "Rahul Moud", type: "Lecture" },
    { start: "15:25", end: "16:20", subject: "WD", room: "N-208", teacher: "Banoth Ravindar", type: "Lecture" }
  ],
  tuesday: [
    // 09:30-11:20 LIBRARY & 11:20-12:20 RECESS are excluded
    { 
      start: "12:20", end: "14:10", subject: "WD Lab / EEE Lab", type: "Lab",
      room: "LAB-213 / A-226", teacher: "Banoth Ravindar / Zankana Joshi",
      batches: [
        { id: "QC 1.1", sub: "WD Lab", room: "LAB-213", teacher: "Banoth Ravindar" },
        { id: "QC 1.2", sub: "EEE Lab", room: "A-226", teacher: "Zankana Joshi" }
      ]
    },
    // 14:10-14:30 RECESS is excluded
    { start: "14:30", end: "15:25", subject: "WD", room: "N-207", teacher: "Banoth Ravindar", type: "Lecture" },
    { start: "15:25", end: "16:20", subject: "PPS", room: "N-207", teacher: "DR. SYED IBAD ALI", type: "Lecture" }
  ],
  wednesday: [], // Mid-week official holiday
  thursday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", room: "N-208", teacher: "Rajesh Narendra Salvi", type: "Lecture" },
    { start: "10:25", end: "11:20", subject: "EEE", room: "N-208", teacher: "Zankana Joshi", type: "Lecture" },
    // 11:20-12:20 RECESS is excluded
    { start: "12:20", end: "13:15", subject: "MIS 1", room: "N-208", teacher: "Rajesh Narendra Salvi", type: "Lecture" },
    { start: "13:15", end: "14:10", subject: "PPS", room: "N-208", teacher: "DR. SYED IBAD ALI", type: "Lecture" }
    // 14:10-14:30 RECESS & 14:30-16:20 LIBRARY are excluded
  ],
  friday: [
    { start: "09:30", end: "11:20", subject: "PCS", room: "N-207", teacher: "Mr Bhavesh Mishra", type: "Lecture" },
    // 11:20-12:20 RECESS is excluded
    { 
      start: "12:20", end: "14:10", subject: "PPS Lab / WD Lab", type: "Lab",
      room: "LAB-207 / LAB-208", teacher: "Dr. NILESH KUMAR JAIN / Banoth Ravindar",
      batches: [
        { id: "QC 1.1", sub: "PPS Lab", room: "LAB-207", teacher: "Dr. NILESH KUMAR JAIN" },
        { id: "QC 1.2", sub: "WD Lab", room: "LAB-208", teacher: "Banoth Ravindar" }
      ]
    },
    // 14:10-14:30 RECESS is excluded
    { start: "14:30", end: "15:25", subject: "WD", room: "N-208", teacher: "Banoth Ravindar", type: "Lecture" },
    { start: "15:25", end: "16:20", subject: "PPS", room: "N-208", teacher: "DR. SYED IBAD ALI", type: "Lecture" }
  ],
  saturday: [
    { 
      start: "09:30", end: "11:20", subject: "EEE Lab / PPS Lab", type: "Lab",
      room: "A-208 / LAB-206", teacher: "Zankana Joshi / Dr. NILESH KUMAR JAIN",
      batches: [
        { id: "QC 1.1", sub: "EEE Lab", room: "A-208", teacher: "Zankana Joshi" },
        { id: "QC 1.2", sub: "PPS Lab", room: "LAB-206", teacher: "Dr. NILESH KUMAR JAIN" }
      ]
    },
    // 11:20-12:20 RECESS is excluded
    { start: "12:20", end: "13:15", subject: "PE", room: "N-209", teacher: "Rahul Moud", type: "Lecture" },
    { start: "13:15", end: "14:10", subject: "MIS 1", room: "N-209", teacher: "Rajesh Narendra Salvi", type: "Lecture" },
    // 14:10-14:30 RECESS is excluded
    { start: "14:30", end: "15:25", subject: "PE", room: "N-208", teacher: "Rahul Moud", type: "Lecture" },
    { start: "15:25", end: "16:20", subject: "EEE", room: "N-208", teacher: "Zankana Joshi", type: "Lecture" }
  ],
  sunday: []
};

function format12H(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${m < 10 ? `0${m}` : m} ${ampm}`;
}

function isFirstOrThirdSaturday(date: Date): boolean {
  if (date.getUTCDay() !== 6) return false;
  const weekNum = Math.ceil(date.getUTCDate() / 7);
  return weekNum === 1 || weekNum === 3;
}

function resolveClassForSubscriber(item: TimetableEntry, subBatch: string = 'All') {
  if (!item.batches || item.batches.length === 0) {
    return {
      subject: item.subject,
      room: item.room || 'Campus',
      teacher: item.teacher || ''
    };
  }

  const norm = (subBatch || 'All').toUpperCase();
  if (norm === 'QC 1.1' || norm === '1.1') {
    const b = item.batches.find(x => x.id === 'QC 1.1') || item.batches[0];
    return { subject: b.sub, room: b.room, teacher: b.teacher };
  }
  if (norm === 'QC 1.2' || norm === '1.2') {
    const b = item.batches.find(x => x.id === 'QC 1.2') || item.batches[1];
    return { subject: b.sub, room: b.room, teacher: b.teacher };
  }

  return {
    subject: item.subject,
    room: item.batches.map(b => `${b.id}: ${b.room}`).join(' | '),
    teacher: item.batches.map(b => `${b.id}: ${b.teacher}`).join(' | ')
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  return res.status(200).json({
    success: true,
    disabled: true,
    message: '10-minute and 5-minute class reminders are disabled.',
  });

  try {
    // Current time in IST (UTC + 5:30)
    const nowUtc = new Date();
    const istTime = new Date(nowUtc.getTime() + (5.5 * 60 * 60 * 1000));
    
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayKey = dayNames[istTime.getUTCDay()];
    const currentMins = istTime.getUTCHours() * 60 + istTime.getUTCMinutes();
    const dateStr = istTime.toISOString().slice(0, 10);

    // 1. Holiday checks
    if (dayKey === 'sunday') {
      return res.status(200).json({ success: true, message: 'Sunday - College is closed today', istTime, dayKey });
    }
    if (dayKey === 'wednesday') {
      return res.status(200).json({ success: true, message: 'Wednesday Mid-Week Holiday - Alerts silenced', istTime, dayKey });
    }
    if (dayKey === 'saturday' && isFirstOrThirdSaturday(istTime)) {
      return res.status(200).json({ success: true, message: 'Official 1st/3rd Saturday Holiday - Alerts silenced', istTime, dayKey });
    }

    const todayClasses = SCHEDULE[dayKey] || [];
    const triggeredAlerts: Array<{ item: TimetableEntry; threshold: 10 | 5; timeStr: string }> = [];

    // 2. Detect upcoming classes for both 10m and 5m thresholds
    for (const c of todayClasses) {
      const [cH, cM] = c.start.split(':').map(Number);
      const classMins = cH * 60 + cM;
      const diffMins = classMins - currentMins;

      let threshold: 10 | 5 | null = null;
      // 10-minute alert window (diff between 9 and 11 minutes)
      if (diffMins >= 9 && diffMins <= 11) {
        threshold = 10;
      }
      // 5-minute alert window (diff between 4 and 6 minutes)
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
    const deadEndpoints: string[] = [];

    // 3. Dispatch high-urgency notifications to all registered subscribers
    for (const alert of triggeredAlerts) {
      const isUrgent = alert.threshold === 5;

      for (const sub of subscriptions) {
        const resolved = resolveClassForSubscriber(alert.item, sub.batch || 'All');
        const locationInfo = resolved.room ? `Room ${resolved.room}` : 'Campus';
        const teacherInfo = resolved.teacher ? ` • ${resolved.teacher}` : '';

        const payload = JSON.stringify({
          title: isUrgent 
            ? `⚡ Class in 5m: ${resolved.subject}`
            : `⏳ Class in 10m: ${resolved.subject}`,
          body: `${locationInfo}${teacherInfo} (${isUrgent ? `Starts in 5m at ${alert.timeStr}` : `Starts at ${alert.timeStr}`})`,
          tag: `class-${alert.item.start}-${alert.threshold}m-${dateStr}`,
          vibrate: isUrgent ? [300, 150, 300, 150, 300] : [200, 100, 200],
          requireInteraction: true,
          silent: false,
          url: '/'
        });

        try {
          await webpush.sendNotification({
            endpoint: sub.endpoint,
            keys: sub.keys
          }, payload, {
            urgency: 'high',
            TTL: 60 * 30 // 30 minutes TTL
          });
          sentCount++;
        } catch (err: any) {
          if (err?.statusCode === 410 || err?.statusCode === 404) {
            deadEndpoints.push(sub.endpoint);
          }
          console.warn('Failed to send push to subscriber:', sub.endpoint.slice(0, 30), err?.message);
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: `Sent ${sentCount} cloud push alerts`,
      triggeredAlerts: triggeredAlerts.map(a => ({ subject: a.item.subject, threshold: a.threshold, start: a.timeStr })),
      totalSubscribers: subscriptions.length
    });
  } catch (err: any) {
    console.error('Cron reminders error:', err);
    return res.status(500).json({ error: err?.message });
  }
}
