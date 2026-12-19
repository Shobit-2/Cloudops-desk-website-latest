// POST { provider, key, password } saves a key (encrypted); { provider, remove: true, password } deletes it.
// Needs the admin password again, so a stolen session cookie alone cannot replace keys.
import { confirmPassword, requireSession } from '../../auth.js';
import { fail, has, json, readJson, safe } from '../../http.js';
import { PROVIDERS } from '../../ai/providers.js';
import { encryptionAvailable, removeKey, saveKey } from '../../ai/keys.js';
import { db } from '../../db.js';

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const { provider, key, remove, password } = await readJson(request);
  if (!has(PROVIDERS, provider)) return fail(400, 'Unknown provider.');
  const bad = await confirmPassword(request, password);
  if (bad) return fail(bad.status, bad.error);
  if (remove) {
    await removeKey(provider);
  } else {
    if (!encryptionAvailable()) return fail(400, 'Set AI_KEYS_SECRET (32+ random characters) in Vercel first, or add the key as an environment variable instead.');
    if (typeof key !== 'string' || key.trim().length < 8 || key.length > 500 || /\s/.test(key.trim())) return fail(400, 'That does not look like an API key.');
    await saveKey(provider, key.trim());
  }
  // A new key gets a fresh start: clear any cooldown and the old test result.
  await db()`DELETE FROM ai_provider_state WHERE provider = ${provider}`;
  await db()`DELETE FROM ai_model_cooldowns WHERE provider = ${provider}`;
  return json({ ok: true });
});
