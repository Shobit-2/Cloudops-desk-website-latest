// AES-256-GCM with a key derived from AI_KEYS_SECRET. `aad` binds a ciphertext to its purpose.
import crypto from 'node:crypto';

export const secretboxAvailable = () => (process.env.AI_KEYS_SECRET || '').length >= 32;
const key = () => crypto.createHash('sha256').update(process.env.AI_KEYS_SECRET).digest();

export function seal(aad, text) {
  if (!secretboxAvailable()) throw new Error('Set AI_KEYS_SECRET (32+ characters) in Vercel first.');
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  c.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return { ciphertext: ct.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64') };
}

export function open(aad, { ciphertext, iv, tag }) {
  const d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(ciphertext, 'base64')), d.final()]).toString('utf8');
}
