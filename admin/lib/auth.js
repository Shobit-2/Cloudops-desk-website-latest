// Password login with server-side sessions.
// - Session id: 32 random bytes in an HttpOnly, Secure, SameSite=Strict cookie; only its SHA-256 is stored.
// - CSRF: every state-changing request must send the session's token in the X-CSRF-Token header
//   and come from the same origin.
// - Brute force: at most 5 failed logins per IP (IPv6 per /64) per 15 minutes. Each attempt is recorded before the
//   password is compared, so parallel requests cannot slip past the limit. Failures from everywhere together only slow
//   further failures down; they never block the right password (audit COD-001: no one can lock the owner out).
// - Changing ADMIN_PASSWORD ends every session.
import crypto from 'node:crypto';
import net from 'node:net';
import { db, ensureSchema } from './db.js';
import { clientIp, cookie, fail } from './http.js';

const COOKIE = '__Host-cod_admin';
const SESSION_HOURS = 12;
const WINDOW_MIN = 15;
const MAX_PER_IP = 5;
const SLOW_GLOBAL = 20; // after this many failures site-wide in the window, each failure waits longer

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const hex = (s) => sha(s).toString('hex');
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const pwTag = () => hex(`pw-tag:${process.env.ADMIN_PASSWORD}`).slice(0, 16);

// Rate-limit key: IPv4 as is, IPv6 by its /64 network (one client usually controls a whole /64).
// An IPv4-mapped IPv6 address (::ffff:1.2.3.4 or ::ffff:102:304) is that IPv4 client, bucketed alone (audit SEC-02).
export function ipBucket(ip) {
  ip = String(ip || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  const mapped = /^(?:0{0,4}:){0,4}:?(?:0{0,4}:)?ffff:(?:(\d{1,3}(?:\.\d{1,3}){3})|([0-9a-f]{1,4}):([0-9a-f]{1,4}))$/.exec(ip);
  if (mapped && net.isIPv6(ip)) {
    if (mapped[1]) return mapped[1];
    const a = parseInt(mapped[2], 16), b = parseInt(mapped[3], 16);
    return [a >> 8, a & 255, b >> 8, b & 255].join('.');
  }
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const full = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  return `${full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

export const authConfigured = () => Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 12);

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export async function login(request, { username, password }) {
  if (!authConfigured()) return { status: 503, error: 'Login is not configured: set ADMIN_PASSWORD (at least 12 characters).' };
  await ensureSchema();
  const sql = db();
  const check = await checkPassword(request, username, password);
  if (check) return check;
  const id = crypto.randomBytes(32).toString('base64url');
  const csrf = crypto.randomBytes(24).toString('base64url');
  await sql`INSERT INTO sessions (id_hash, csrf, expires_at, pw_tag) VALUES (${hex(id)}, ${csrf}, now() + make_interval(hours => ${SESSION_HOURS}), ${pwTag()})`;
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  return { status: 200, csrf, setCookie: sessionCookie(id, SESSION_HOURS * 3600) };
}

// Shared by login and by sensitive actions (saving API keys): rate-limited, constant-time.
// Returns null when the credentials are right, otherwise { status, error }.
async function checkPassword(request, username, password) {
  const sql = db();
  const ip = ipBucket(clientIp(request));
  // Record first, then count (this attempt included): concurrent requests all see each other.
  const [{ id }] = await sql`INSERT INTO login_attempts (ip, ok) VALUES (${ip}, false) RETURNING id`;
  const [{ ipFails, allFails }] = await sql`
    SELECT count(*) FILTER (WHERE ip = ${ip})::int AS "ipFails", count(*)::int AS "allFails"
    FROM login_attempts WHERE ok = false AND at > now() - make_interval(mins => ${WINDOW_MIN})`;
  if (ipFails > MAX_PER_IP) {
    await sql`DELETE FROM login_attempts WHERE id = ${id}`; // a blocked attempt doesn't extend the block
    return { status: 429, error: `Too many failed attempts from this network. Try again in ${WINDOW_MIN} minutes.` };
  }
  // Evaluate both comparisons so timing does not reveal which one failed.
  const okUser = safeEqual(username || '', process.env.ADMIN_USER || 'admin');
  const okPass = safeEqual(password || '', process.env.ADMIN_PASSWORD);
  const ok = okUser && okPass;
  if (ok) await sql`UPDATE login_attempts SET ok = true WHERE id = ${id}`;
  await sql`DELETE FROM login_attempts WHERE at < now() - interval '7 days'`;
  if (!ok) {
    await new Promise((r) => setTimeout(r, allFails > SLOW_GLOBAL ? 3000 : 600));
    return { status: 401, error: 'Wrong user name or password.' };
  }
  return null;
}

export async function confirmPassword(request, password) {
  await ensureSchema();
  const r = await checkPassword(request, process.env.ADMIN_USER || 'admin', password);
  return r && r.status === 401 ? { status: 403, error: 'Wrong password.' } : r;
}

export async function logout(request) {
  const id = cookie(request, COOKIE);
  if (id) {
    await ensureSchema();
    await db()`DELETE FROM sessions WHERE id_hash = ${hex(id)}`;
  }
  return sessionCookie('', 0);
}

export async function currentSession(request) {
  const id = cookie(request, COOKIE);
  if (!id || !authConfigured()) return null;
  await ensureSchema();
  const [row] = await db()`SELECT csrf, expires_at FROM sessions WHERE id_hash = ${hex(id)} AND expires_at > now() AND pw_tag = ${pwTag()}`;
  return row || null;
}

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  return origin === new URL(request.url).origin;
}

// Returns the session, or a Response to send back (401/403).
export async function requireSession(request, { write = false } = {}) {
  const session = await currentSession(request);
  if (!session) return fail(401, 'Not signed in.');
  if (write) {
    const token = request.headers.get('x-csrf-token') || '';
    if (!sameOrigin(request) || !safeEqual(token, session.csrf)) return fail(403, 'Request blocked (CSRF check failed). Reload the page and try again.');
  }
  return session;
}
