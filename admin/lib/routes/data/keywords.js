// GET ?days=28&country=ind: keyword groups from real Search Console searches (country optional, ISO 3166 alpha-3).
import { requireSession } from '../../auth.js';
import { keywordGroups } from '../../keywords.js';
import { periodFrom } from '../../queries.js';
import { fail, json, safe } from '../../http.js';

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  const country = new URL(request.url).searchParams.get('country') || null;
  if (country && !/^[a-z]{3}$/.test(country)) return fail(400, 'Country must be a three-letter code, e.g. ind.');
  return json(await keywordGroups(periodFrom(request.url), country));
});
