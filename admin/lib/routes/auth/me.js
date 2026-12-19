import { authConfigured, currentSession } from '../../auth.js';
import { dbConfigured } from '../../db.js';
import { json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  if (!dbConfigured() || !authConfigured()) {
    return json({ signedIn: false, setup: { database: dbConfigured(), password: authConfigured() } });
  }
  const s = await currentSession(request);
  return json(s ? { signedIn: true, csrf: s.csrf, expiresAt: s.expires_at } : { signedIn: false });
});
