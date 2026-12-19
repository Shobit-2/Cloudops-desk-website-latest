import { authConfigured, currentSession } from '../../lib/auth.js';
import { dbConfigured } from '../../lib/db.js';
import { json, safe } from '../../lib/http.js';

export const GET = safe(async (request) => {
  if (!dbConfigured() || !authConfigured()) {
    return json({ signedIn: false, setup: { database: dbConfigured(), password: authConfigured() } });
  }
  const s = await currentSession(request);
  return json(s ? { signedIn: true, csrf: s.csrf, expiresAt: s.expires_at } : { signedIn: false });
});
