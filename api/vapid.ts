import webpush from 'web-push';

export const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BOyONHEHZvq2fl8zBXWagU-ABAhLodUmCIjxLUwi6PwumKNXnl1E7tQZaktkCahhm_d0cnQwDAvJfaj3ChxignY';
export const VAPID_PRIVATE_KEY = (process.env.VAPID_PRIVATE_KEY || '-32mySkf4BGcAiqDDALeFfHf17RJJ0iw7TEmOlDgYBY').trim();
export const VAPID_SUBJECT = (process.env.VAPID_SUBJECT || 'mailto:pushprajsinh@paruluniversity.ac.in').trim();

try {
  webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
} catch (err) {
  console.warn('VAPID initialization error:', err);
}

export { webpush };
