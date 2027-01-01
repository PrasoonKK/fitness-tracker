// Sign-in helper (Cloudflare Worker). It adds the Google client secret to a token request and passes
// the answer back. It stores and logs nothing, and never sees anyone's fitness data.
// CLIENT_SECRET is set in the Cloudflare dashboard, never in this repository.
const CLIENT_ID = '995312762639-indjg1b8su4a498m8h09j2n2obaanj32.apps.googleusercontent.com';
const APP = 'https://prasoonkk.github.io/fitness-tracker/';
const ORIGIN = new URL(APP).origin;

export default {
  async fetch(request, env) {
    const headers = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const reply = (status, body) => Response.json(body, { status, headers });
    if (request.headers.get('Origin') !== ORIGIN) return reply(403, { error: 'forbidden' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405, { error: 'post_only' });

    const { code, refresh } = await request.json().catch(() => ({}));
    const grant = typeof code === 'string' ? { grant_type: 'authorization_code', code, redirect_uri: APP }
      : typeof refresh === 'string' ? { grant_type: 'refresh_token', refresh_token: refresh } : null;
    if (!grant) return reply(400, { error: 'bad_request' });

    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', body: new URLSearchParams({ ...grant, client_id: CLIENT_ID, client_secret: env.CLIENT_SECRET }),
    });
    const got = await res.json();
    if (!res.ok) return reply(400, { error: got.error });
    return reply(200, { access_token: got.access_token, expires_in: got.expires_in, refresh_token: got.refresh_token });
  },
};
