import fs from 'fs';
import path from 'path';

export interface StoredSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  batch?: string;
  createdAt: number;
}

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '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';
const REPO = 'Pushprajsinh2803/AIDSQC1_TT.com';
const FILE_PATH = 'data/push-subscriptions.json';
const TMP_FILE = path.join('/tmp', 'push-subscriptions.json');

/**
 * Loads all active push subscriptions.
 */
export async function getSubscriptions(): Promise<StoredSubscription[]> {
  // 1. Try memory / /tmp cache first for fast response
  try {
    if (fs.existsSync(TMP_FILE)) {
      const data = fs.readFileSync(TMP_FILE, 'utf8');
      const list = JSON.parse(data);
      if (Array.isArray(list) && list.length > 0) return list;
    }
  } catch (e) {
    // ignore
  }

  if (!GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN is not configured in environment variables.');
    return [];
  }

  // 2. Fallback to GitHub persistent file
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      headers: {
        'User-Agent': 'Vercel-Serverless',
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (res.ok) {
      const json = await res.json();
      const content = Buffer.from(json.content, 'base64').toString('utf8');
      const list: StoredSubscription[] = JSON.parse(content);
      // Cache to /tmp
      try {
        fs.writeFileSync(TMP_FILE, JSON.stringify(list, null, 2));
      } catch {}
      return list;
    }
  } catch (err) {
    console.error('Failed to read subscriptions from GitHub:', err);
  }

  return [];
}

/**
 * Adds or updates a push subscription and persists it.
 */
export async function saveSubscription(sub: any, batch: string = 'All'): Promise<void> {
  if (!sub || !sub.endpoint) return;

  const current = await getSubscriptions();
  const filtered = current.filter(s => s.endpoint !== sub.endpoint);
  
  const newEntry: StoredSubscription = {
    endpoint: sub.endpoint,
    keys: sub.keys,
    batch,
    createdAt: Date.now()
  };

  filtered.push(newEntry);

  // Write to /tmp immediately
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(filtered, null, 2));
  } catch {}

  // Sync to GitHub in background
  if (!GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN is not configured in environment variables; skipping GitHub sync.');
    return;
  }

  try {
    const getRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      headers: {
        'User-Agent': 'Vercel-Serverless',
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
      }
    });

    let sha = '';
    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
    }

    const encoded = Buffer.from(JSON.stringify(filtered, null, 2)).toString('base64');
    await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: {
        'User-Agent': 'Vercel-Serverless',
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'chore: update push subscriptions [skip ci]',
        content: encoded,
        ...(sha ? { sha } : {})
      })
    });
  } catch (err) {
    console.warn('Could not sync subscriptions to GitHub:', err);
  }
}
