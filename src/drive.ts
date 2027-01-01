// Temporary sign-in test: does Google sign-in return to the installed iPhone app, and can it use its Drive folder?
// It writes one tiny test file, never the user's data, and does not keep the access token.

// Public by design: it only tells Google which app is asking.
const CLIENT_ID = '995312762639-indjg1b8su4a498m8h09j2n2obaanj32.apps.googleusercontent.com';
const STATE = 'fitness.signin';

export function signIn() {
  const state = crypto.randomUUID();
  localStorage.setItem(STATE, state);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname,
    response_type: 'token', scope: 'https://www.googleapis.com/auth/drive.appdata', state,
  }));
}

/** What Google sent back in the address: a token, a reason it failed, or null when this is a normal start. */
export function readReturn(hash: string, saved: string | null): { token: string } | { problem: string } | null {
  const p = new URLSearchParams(hash.slice(1));
  if (!p.has('access_token') && !p.has('error')) return null;
  if (!saved) return { problem: 'Google came back to a different place than the one that asked.' };
  if (p.get('state') !== saved) return { problem: 'The reply did not match the request.' };
  if (p.has('error')) return { problem: 'Google said: ' + p.get('error') };
  return { token: p.get('access_token')! };
}

async function tryDrive(token: string) {
  const call = async (url: string, init: RequestInit = {}) => {
    const res = await fetch('https://www.googleapis.com/' + url, { ...init, headers: { ...init.headers, Authorization: 'Bearer ' + token } });
    if (!res.ok) throw new Error('Drive answered ' + res.status);
    return res;
  };
  const found = await (await call('drive/v3/files?spaces=appDataFolder&q=name%3D%27test.json%27&fields=files(id)')).json();
  const id: string = found.files[0]?.id ?? (await (await call('drive/v3/files', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'test.json', parents: ['appDataFolder'] }),
  })).json()).id;
  const sent = new Date().toISOString();
  await call(`upload/drive/v3/files/${id}?uploadType=media`, { method: 'PATCH', body: sent });
  if (await (await call(`drive/v3/files/${id}?alt=media`)).text() !== sent) throw new Error('Drive returned something else');
}

/** Run once at start. Removes Google's reply from the address and returns what happened, if anything. */
export function finishSignIn(): Promise<string> | null {
  const back = readReturn(location.hash, localStorage.getItem(STATE));
  if (!back) return null;
  localStorage.removeItem(STATE);
  history.replaceState(null, '', location.pathname);
  const where = matchMedia('(display-mode: standalone)').matches ? 'in the installed app' : 'in the browser';
  if ('problem' in back) return Promise.resolve(`Not working (${where}). ${back.problem}`);
  return tryDrive(back.token).then(
    () => `Works (${where}). Signed in, then saved and read a test file in your Drive.`,
    (e: Error) => `Signed in (${where}), but Drive failed: ${e.message}.`,
  );
}

export const signInResult = typeof location === 'undefined' ? null : finishSignIn(); // no address to read in tests
