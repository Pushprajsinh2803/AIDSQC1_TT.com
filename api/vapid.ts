import webpush from 'web-push';

export const VAPID_PUBLIC_KEY = (process.env.VAPID_PUBLIC_KEY || '').trim();
export const VAPID_PRIVATE_KEY = (process.env.VAPID_PRIVATE_KEY || '').trim();
export const VAPID_SUBJECT = (process.env.VAPID_SUBJECT || '').trim();

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY && VAPID_SUBJECT) {
  try {
    webpush.setVapidDetails(
      VAPID_SUBJECT,
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );
  } catch (err) {
    console.warn('VAPID initialization error:', err);
  }
} else {
  console.warn('VAPID environment variables (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT) are not fully configured.');
}

export { webpush };
