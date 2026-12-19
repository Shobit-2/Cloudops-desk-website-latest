// API keys: from the dashboard (AES-256-GCM encrypted in Postgres) or from env vars. Never sent to the browser.
import crypto from 'node:crypto';
import { db, ensureSchema } from '../db.js';
import { PROVIDERS } from './providers.js';

export const encryptionAvailable = () => (process.env.AI_KEYS_SECRET || '').length >= 32;
const encKey = () => crypto.createHash('sha256').update(process.env.AI_KEYS_SECRET).digest();

export async function saveKey(provider, key) {
  if (!encryptionAvailable()) throw new Error('Set AI_KEYS_SECRET (32+ characters) in Vercel to store keys from the dashboard.');
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', encKey(), iv);
  c.setAAD(Buffer.from(provider));
  const ct = Buffer.concat([c.update(key, 'utf8'), c.final()]);
  await ensureSchema();
  await db()`INSERT INTO ai_keys (provider, ciphertext, iv, tag, last4) VALUES (${provider}, ${ct.toString('base64')}, ${iv.toString('base64')}, ${c.getAuthTag().toString('base64')}, ${key.slice(-4)})
    ON CONFLICT (provider) DO UPDATE SET ciphertext = EXCLUDED.ciphertext, iv = EXCLUDED.iv, tag = EXCLUDED.tag, last4 = EXCLUDED.last4, updated_at = now()`;
}

export async function removeKey(provider) {
  await ensureSchema();
  await db()`DELETE FROM ai_keys WHERE provider = ${provider}`;
}

// { key, source: 'dashboard' | 'env' | null, last4 }
export async function getKey(provider) {
  await ensureSchema();
  const [row] = await db()`SELECT * FROM ai_keys WHERE provider = ${provider}`;
  if (row && encryptionAvailable()) {
    try {
      const d = crypto.createDecipheriv('aes-256-gcm', encKey(), Buffer.from(row.iv, 'base64'));
      d.setAAD(Buffer.from(provider));
      d.setAuthTag(Buffer.from(row.tag, 'base64'));
      const key = Buffer.concat([d.update(Buffer.from(row.ciphertext, 'base64')), d.final()]).toString('utf8');
      return { key, source: 'dashboard', last4: row.last4 };
    } catch {
      console.error(`[ai] stored key for ${provider} could not be decrypted (AI_KEYS_SECRET changed?)`);
    }
  }
  const env = process.env[PROVIDERS[provider].env];
  if (env) return { key: env, source: 'env', last4: env.slice(-4) };
  return { key: null, source: null, last4: null };
}

export async function providerReady(provider) {
  const p = PROVIDERS[provider];
  if (!p || !p.base()) return { ready: false };
  const k = await getKey(provider);
  return { ready: Boolean(k.key || p.keyOptional), ...k };
}
