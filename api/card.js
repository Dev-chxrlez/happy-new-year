import { put, get, del } from '@vercel/blob';
import { createHash } from 'node:crypto';

/* A card is one sealed file cut into parts, because a function takes at most 4.5 MB at a time.
   The maker's browser invents a secret key. The card's address is a hash of it, so only the maker
   can write or delete the card, and there is no list of cards anywhere. */
const PARTS = 10, MAX = 4_100_000, DAYS = 60;
const say = (t, status) => new Response(JSON.stringify(t), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const idOf = key => createHash('sha256').update(key).digest('base64url').slice(0, 22);
const file = (id, n) => `cards/${id}/${n}`;
const keyOf = r => { const k = r.headers.get('x-key') || ''; return /^[\w-]{40,64}$/.test(k) ? k : null; };
const foreign = r => { const s = r.headers.get('sec-fetch-site'); return s && s !== 'same-origin'; };
const part = r => { const n = new URL(r.url, 'http://x').searchParams.get('n') ?? '0'; return /^\d$/.test(n) && +n < PARTS ? +n : -1; };

/* a light brake on floods from one address; each running copy of the function keeps its own count */
const seen = new Map();
function tooMany(r) {
  const ip = (r.headers.get('x-forwarded-for') || '').split(',')[0], now = Date.now();
  if (seen.size > 5000) seen.clear();
  const e = seen.get(ip);
  if (!e || now - e.t > 600_000) { seen.set(ip, { t: now, c: 1 }); return false; }
  return ++e.c > 60;
}

export async function POST(r) {
  const key = keyOf(r), n = part(r);
  if (foreign(r) || !key || n < 0) return say({ error: 'bad_request' }, 400);
  if (tooMany(r)) return say({ error: 'slow_down' }, 429);
  if (+(r.headers.get('content-length') || 0) > MAX) return say({ error: 'too_large' }, 413);
  const body = Buffer.from(await r.arrayBuffer());
  if (!body.length || body.length > MAX) return say({ error: 'too_large' }, 413);
  if (n === 0 && body.subarray(0, 4).toString() !== 'NYC1') return say({ error: 'bad_request' }, 400);
  const id = idOf(key);
  try {
    await put(file(id, n), body, { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/octet-stream', ttlDays: DAYS });
  } catch (e) {
    if (/already exists/i.test(e?.message || '')) return say({ id }, 200);
    console.error('put failed', e?.name, e?.message);
    return say({ error: 'storage' }, 503);
  }
  return say({ id }, 200);
}

export async function GET(r) {
  const id = new URL(r.url, 'http://x').searchParams.get('id') || '', n = part(r);
  if (!/^[\w-]{22}$/.test(id) || n < 0) return say({ error: 'bad_request' }, 400);
  try {
    const b = await get(file(id, n), { access: 'private' });
    if (!b || b.statusCode !== 200) return say({ error: 'gone' }, 404);
    return new Response(b.stream, { headers: { 'content-type': 'application/octet-stream', 'content-disposition': 'attachment', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=3600' } });
  } catch (e) {
    console.error('get failed', e?.name, e?.message);
    return say({ error: 'storage' }, 503);
  }
}

export async function DELETE(r) {
  const key = keyOf(r);
  if (foreign(r) || !key) return say({ error: 'bad_request' }, 400);
  try { await del(Array.from({ length: PARTS }, (_, n) => file(idOf(key), n))); }
  catch (e) { console.error('del failed', e?.name, e?.message); return say({ error: 'storage' }, 503); }
  return say({ ok: true }, 200);
}
