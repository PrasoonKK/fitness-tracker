// Sync through the user's own Google Drive: one file in the app's hidden folder. There is no server of ours.
// shortcut: without a server Google's access lasts about an hour, then the user taps to sign in again.
// The planned Cloudflare helper removes that.
import { useSyncExternalStore } from 'react';
import { parseBackup, exportJson } from './backup';
import { adopt, current, onEdit, withLibrary } from './store';
import { merge } from './merge';

// Public by design: it only tells Google which app is asking.
const CLIENT_ID = '995312762639-indjg1b8su4a498m8h09j2n2obaanj32.apps.googleusercontent.com';
const STATE = 'fitness.signin';
const SESSION = 'fitness.google';
const FILE = 'data.json';

export type Status = { on: boolean; expired: boolean; text: string };

const session = (): { token: string; expires: number } | null => {
  try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
};

let status: Status = { on: false, expired: false, text: '' };
const listeners = new Set<() => void>();
function show(text: string) {
  const s = session();
  status = { on: !!s, expired: !!s && s.expires <= Date.now(), text };
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => (listeners.add(f), () => void listeners.delete(f));
export const useSyncStatus = () => useSyncExternalStore(subscribe, () => status);

export function signIn() {
  const state = crypto.randomUUID();
  localStorage.setItem(STATE, state);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname,
    response_type: 'token', scope: 'https://www.googleapis.com/auth/drive.appdata', state,
  }));
}

/** Stops syncing on this device. What is on the phone and in Drive stays. */
export function signOut() {
  localStorage.removeItem(SESSION);
  show('');
}

/** What Google sent back in the address: a token, a reason it failed, or null when this is a normal start. */
export function readReturn(hash: string, saved: string | null): { token: string; seconds: number } | { problem: string } | null {
  const p = new URLSearchParams(hash.slice(1));
  if (!p.has('access_token') && !p.has('error')) return null;
  if (!saved) return { problem: 'Google came back to a different place than the one that asked.' };
  if (p.get('state') !== saved) return { problem: 'The reply did not match the request.' };
  if (p.has('error')) return { problem: 'Google said: ' + p.get('error') };
  return { token: p.get('access_token')!, seconds: Number(p.get('expires_in')) || 3600 };
}

class Expired extends Error {}

async function call(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch('https://www.googleapis.com/' + path, { ...init, headers: { ...init.headers, Authorization: 'Bearer ' + token } });
  if (res.status === 401) throw new Expired();
  if (!res.ok) throw new Error('Drive answered ' + res.status);
  return res;
}

async function round(token: string) {
  const query = new URLSearchParams({ spaces: 'appDataFolder', q: `name='${FILE}'`, orderBy: 'createdTime', fields: 'files(id)' });
  let id: string | undefined = (await (await call(token, 'drive/v3/files?' + query)).json()).files[0]?.id;
  const text = id ? await (await call(token, `drive/v3/files/${id}?alt=media`)).text() : '';
  if (text) {
    let theirs;
    try { theirs = parseBackup(text); } catch { throw new Error('the copy in your Drive could not be read, so nothing was changed'); }
    adopt((mine) => withLibrary(merge(mine, theirs)));
  }
  const next = exportJson(current());
  if (next === text || !session()) return;
  id ??= (await (await call(token, 'drive/v3/files', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FILE, parents: ['appDataFolder'] }),
  })).json()).id as string;
  await call(token, `upload/drive/v3/files/${id}?uploadType=media`, { method: 'PATCH', body: next });
}

let running = false;
let again = false;

export async function sync(): Promise<void> {
  const s = session();
  if (!s) return;
  if (s.expires <= Date.now()) return show('Saved on this phone. Sign in again to sync.');
  if (running) { again = true; return; }
  running = true;
  show('Syncing…');
  try {
    await round(s.token);
    if (session()) show('Synced at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  } catch (e) {
    if (!session()) return;
    if (e instanceof Expired) {
      localStorage.setItem(SESSION, JSON.stringify({ ...s, expires: 0 }));
      show('Saved on this phone. Sign in again to sync.');
    } else if (e instanceof TypeError) show('No connection. It will sync later.');
    else show(`Not synced: ${(e as Error).message}.`);
  } finally {
    running = false;
    if (again) { again = false; void sync(); }
  }
}

/** Once at start: take in Google's reply, then keep syncing. */
export function startSync() {
  const back = readReturn(location.hash, localStorage.getItem(STATE));
  if (back) {
    localStorage.removeItem(STATE);
    history.replaceState(null, '', location.pathname);
    if ('token' in back) localStorage.setItem(SESSION, JSON.stringify({ token: back.token, expires: Date.now() + back.seconds * 1000 }));
  }
  show(back && 'problem' in back ? 'Sign-in did not finish. ' + back.problem : '');
  let timer = 0;
  onEdit(() => { clearTimeout(timer); timer = window.setTimeout(() => void sync(), 3000); });
  document.addEventListener('visibilitychange', () => void sync());
  addEventListener('online', () => void sync());
  void sync();
}
