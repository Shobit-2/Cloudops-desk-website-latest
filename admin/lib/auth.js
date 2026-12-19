// Password login with server-side sessions.
// - Session id: 32 random bytes in an HttpOnly, Secure, SameSite=Strict cookie; only its SHA-256 is stored.
// - CSRF: every state-changing request must send the session's token in the X-CSRF-Token header
//   and come from the same origin.
// - Brute force: at most 5 failed logins per IP and 20 overall per 15 minutes.
import crypto from 'node:crypto';
import { db, ensureSchema } from './db.js';
import { clientIp, cookie, fail } from './http.js';

const COOKIE = '__Host-cod_admin';
const SESSION_HOURS = 12;
const WINDOW_MIN = 15;
const MAX_PER_IP = 5;
const MAX_GLOBAL = 20;

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const hex = (s) => sha(s).toString('hex');
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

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
  await sql`INSERT INTO sessions (id_hash, csrf, expires_at) VALUES (${hex(id)}, ${csrf}, now() + make_interval(hours => ${SESSION_HOURS}))`;
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  return { status: 200, csrf, setCookie: sessionCookie(id, SESSION_HOURS * 3600) };
}

// Shared by login and by sensitive actions (saving API keys): rate-limited, constant-time.
// Returns null when the credentials are right, otherwise { status, error }.
async function checkPassword(request, username, password) {
  const sql = db();
  const ip = clientIp(request);
  const [{ ipFails, allFails }] = await sql`
    SELECT count(*) FILTER (WHERE ip = ${ip})::int AS "ipFails", count(*)::int AS "allFails"
    FROM login_attempts WHERE ok = false AND at > now() - make_interval(mins => ${WINDOW_MIN})`;
  if (ipFails >= MAX_PER_IP || allFails >= MAX_GLOBAL) {
    return { status: 429, error: `Too many failed attempts. Try again in ${WINDOW_MIN} minutes.` };
  }
  // Evaluate both comparisons so timing does not reveal which one failed.
  const okUser = safeEqual(username || '', process.env.ADMIN_USER || 'admin');
  const okPass = safeEqual(password || '', process.env.ADMIN_PASSWORD);
  const ok = okUser && okPass;
  await sql`INSERT INTO login_attempts (ip, ok) VALUES (${ip}, ${ok})`;
  await sql`DELETE FROM login_attempts WHERE at < now() - interval '7 days'`;
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600));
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
  const [row] = await db()`SELECT csrf, expires_at FROM sessions WHERE id_hash = ${hex(id)} AND expires_at > now()`;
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
