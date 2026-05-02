import { Client, Session } from '@heroiclabs/nakama-js';

const host = import.meta.env.VITE_NAKAMA_HOST || '127.0.0.1';
const port = import.meta.env.VITE_NAKAMA_PORT || '7350';
const key = import.meta.env.VITE_NAKAMA_KEY || 'defaultkey';
const useSSL = import.meta.env.VITE_NAKAMA_USE_SSL === 'true';

export const nakamaClient = new Client(key, host, port, useSSL);

const SESSION_KEY = 'nakama_session';
const REFRESH_KEY = 'nakama_refresh';

export async function getOrCreateSession(): Promise<Session> {
  const stored = localStorage.getItem(SESSION_KEY);
  const storedRefresh = localStorage.getItem(REFRESH_KEY) || '';
  if (stored) {
    try {
      const session = Session.restore(stored, storedRefresh);
      if (!session.isexpired(Date.now() / 1000)) {
        return session;
      }
    } catch (_) { /* invalid stored session */ }
  }

  let deviceId = localStorage.getItem('device_id');
  if (!deviceId) {
    deviceId = generateUUID();
    localStorage.setItem('device_id', deviceId);
  }

  const session = await nakamaClient.authenticateDevice(deviceId, true, `Player_${deviceId.slice(0, 6)}`);
  localStorage.setItem(SESSION_KEY, session.token);
  if (session.refresh_token) {
    localStorage.setItem(REFRESH_KEY, session.refresh_token);
  }
  return session;
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
