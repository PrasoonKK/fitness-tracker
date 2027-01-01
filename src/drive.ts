// Sync through the user's own Google Drive: one file in the app's hidden folder. The data goes straight
// between the phone and Drive; our small helper (helper/worker.js) only exchanges sign-in keys.
import { useSyncExternalStore } from 'react';
import { parseBackup, exportJson } from './backup';
import { adopt, current, onEdit, withLibrary } from './store';
import { merge } from './merge';

// Public by design: it only tells Google which app is asking.
const CLIENT_ID = '995312762639-indjg1b8su4a498m8h09j2n2obaanj32.apps.googleusercontent.com';
const HELPER = 'https://fitness-sync.prasoonkk-fitness.workers.dev/';
const STATE = 'fitness.signin';
const SESSION = 'fitness.google';
const NAME = 'fitness.google.name';
const FILE = 'data.json';

export type Status = { on: boolean; expired: boolean; text: string; name: string };

type Session = { token: string; expires: number; refresh?: string };
const session = (): Session | null => {
  try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
};

let status: Status = { on: false, expired: false, text: '', name: '' };
const listeners = new Set<() => void>();
function show(text: string) {
  const s = session();
  status = { on: !!s, expired: !!s && !s.refresh && s.expires <= Date.now(), text, name: (s && localStorage.getItem(NAME)) || '' };
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => (listeners.add(f), () => void listeners.delete(f));
export const useSyncStatus = () => useSyncExternalStore(subscribe, () => status);

export function signIn() {
  const state = crypto.randomUUID();
  localStorage.setItem(STATE, state);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname,
    response_type: 'code', access_type: 'offline', prompt: 'consent', scope: 'https://www.googleapis.com/auth/drive.appdata', state,
  }));
}

/** Stops syncing on this device. What is on the phone and in Drive stays. */
export function signOut() {
  localStorage.removeItem(SESSION);
  localStorage.removeItem(NAME);
  show('');
}

/** What Google sent back in the address: a code, a reason it failed, or null when this is a normal start. */
export function readReturn(search: string, saved: string | null): { code: string } | { problem: string } | null {
  const p = new URLSearchParams(search);
  if (!p.has('code') && !p.has('error')) return null;
  if (!saved) return { problem: 'Google came back to a different place than the one that asked.' };
  if (p.get('state') !== saved) return { problem: 'The reply did not match the request.' };
  if (p.has('error')) return { problem: 'Google said: ' + p.get('error') };
  return { code: p.get('code')! };
}

class Expired extends Error {}

const keep = (s: Session) => localStorage.setItem(SESSION, JSON.stringify(s));

async function ask(body: { code: string } | { refresh: string }) {
  const res = await fetch(HELPER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const got = await res.json();
  if (got.error === 'invalid_grant') throw new Expired();
  if (!res.ok) throw new Error('sign-in helper said ' + got.error);
  return { token: got.access_token as string, expires: Date.now() + got.expires_in * 1000, refresh: got.refresh_token as string | undefined };
}

async function call(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch('https://www.googleapis.com/' + path, { ...init, headers: { ...init.headers, Authorization: 'Bearer ' + token } });
  if (res.status === 401) throw new Expired();
  if (!res.ok) throw new Error('Drive answered ' + res.status);
  return res;
}

/** The Google account's name, for Profile. Drive gives it with the access we already have. */
async function learnName(token: string) {
  if (localStorage.getItem(NAME)) return;
  try {
    const name = (await (await call(token, 'drive/v3/about?fields=user(displayName)')).json()).user?.displayName;
    if (name && session()) localStorage.setItem(NAME, name);
  } catch { /* the name is only decoration */ }
}

async function round(token: string) {
  await learnName(token);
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

const SIGN_IN = 'Saved on this phone. Sign in again to sync.';

export async function sync(): Promise<void> {
  let s = session();
  if (!s) return;
  const stale = s.expires <= Date.now() + 60_000;
  if (stale && !s.refresh) return show(SIGN_IN);
  if (running) { again = true; return; }
  running = true;
  show('Syncing…');
  try {
    if (stale) {
      s = { ...(await ask({ refresh: s.refresh! })), refresh: s.refresh };
      if (!session()) return; // turned off meanwhile
      keep(s);
    }
    await round(s.token);
    if (session()) show('Synced at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  } catch (e) {
    if (!session()) return;
    if (e instanceof Expired) {
      // Drive refused a token: get a new one once. Google refused the renewal: only signing in helps.
      const retry = !stale && !!s!.refresh;
      keep({ token: '', expires: 0, refresh: retry ? s!.refresh : undefined });
      if (retry) again = true;
      show(retry ? 'Syncing…' : SIGN_IN);
    } else if (e instanceof TypeError) show('No connection. It will sync later.');
    else show(`Not synced: ${(e as Error).message}.`);
  } finally {
    running = false;
    if (again) { again = false; void sync(); }
  }
}

async function finishSignIn(code: string) {
  show('Signing in…');
  try {
    localStorage.removeItem(NAME); // may be a different account
    keep(await ask({ code }));
    await sync();
  } catch (e) {
    show('Sign-in did not finish. ' + (e instanceof TypeError ? 'No connection.' : (e as Error).message || 'Please try again.'));
  }
}

/** Once at start: take in Google's reply, then keep syncing. */
export function startSync() {
  const back = readReturn(location.search, localStorage.getItem(STATE));
  if (back) {
    localStorage.removeItem(STATE);
    history.replaceState(null, '', location.pathname);
  }
  show(back && 'problem' in back ? 'Sign-in did not finish. ' + back.problem : '');
  let timer = 0;
  onEdit(() => { clearTimeout(timer); timer = window.setTimeout(() => void sync(), 3000); });
  document.addEventListener('visibilitychange', () => void sync());
  addEventListener('online', () => void sync());
  if (back && 'code' in back) void finishSignIn(back.code);
  else void sync();
}
