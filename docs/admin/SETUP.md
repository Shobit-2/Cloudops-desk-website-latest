# SEO Command Center: setup (Phase 1)

The new dashboard lives in `admin/` and runs as its **own Vercel project** on **admin.cloudopsdesk.in**. The public website and the old `cloudopsdesk.in/admin` are not touched. The old page keeps working until the new one is confirmed, then it will redirect.

Do the steps in order. Prompts for Claude in Chrome are in quotes; do the **you** steps yourself.

## 1. Create the Vercel project (Claude in Chrome)

> In Vercel, create a new project from the GitHub repo Shobit-2/Cloudops-desk-website-latest. Set Root Directory to `admin`, Framework Preset to "Vite", and Production Branch to `SEO_Updations` (Settings → Git after creating, if it isn't offered during import). Name the project "cloudopsdesk-admin". Don't change anything in the existing cloudopsdesk.in project. Stop before the first deploy if it asks for environment variables, and tell me.

## 2. Add the database (Claude in Chrome)

> In the Vercel project "cloudopsdesk-admin", open Storage → Create Database → Neon (Postgres), free plan, region closest to Mumbai (e.g. "AWS ap-south-1" if offered, otherwise Singapore). Connect it to the cloudopsdesk-admin project for Production and Preview. Confirm that the project now has a DATABASE_URL environment variable. Don't show the value.

## 3. Environment variables

In **cloudopsdesk-admin** → Settings → Environment Variables, Production, all **Sensitive**:

| Name | Value | Who |
|---|---|---|
| `ADMIN_PASSWORD` | 20+ random characters (password manager) | **you** |
| `CRON_SECRET` | 32+ random characters (any password generator) | **you** |
| `GSC_CLIENT_EMAIL`, `GSC_PRIVATE_KEY`, `GSC_SITE_URL`, `GA4_PROPERTY_ID`, `DEVTO_API_KEY` | Same values as in the cloudopsdesk.in project | **you**: copy them across. Vercel can't reveal Sensitive values, so take them from where you saved them (the JSON key file for `GSC_PRIVATE_KEY`). |

Optional: `ADMIN_USER` (default `admin`).

### Google account sign-in (alternative to the service account)

Use this if the service account cannot be added in Search Console or GA4. The dashboard then reads both with the owner's Google account, read-only.

1. Google Cloud Console, project **cloudopsdesk-dashboard** → **Google Auth Platform**:
   - **Branding:** set the app name (e.g. "CloudOpsDesk SEO dashboard") and the support email.
   - **Audience:** set User type to External, then click **Publish app** so the status is "In production". In "Testing", Google expires the sign-in after 7 days.
2. **Clients** → Create client → **Web application**. Add this authorised redirect URI: `https://admin.cloudopsdesk.in/api/google/callback`. Copy the client ID and secret.
3. Add `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` to `.env` and to the cloudopsdesk-admin Vercel project (Production, Sensitive), then redeploy. `AI_KEYS_SECRET` must be set, because it encrypts the stored token.
4. In the dashboard, go to **Integrations** → **Connect Google account**. Sign in with the account that owns the Search Console property `sc-domain:cloudopsdesk.in` and GA4 property 567728049, and tick both permission boxes.
   - Google will show "Google hasn't verified this app", because the app is your own and unverified. Click **Advanced** → **Go to … (unsafe)**. This is expected for a private tool.
5. Click **Sync all now**.

How it works:
- The scopes are `webmasters.readonly` and `analytics.readonly`, plus your email address for display.
- The flow is authorization code with PKCE and a one-time state that is valid for 10 minutes.
- Only the refresh token is stored, AES-256-GCM encrypted. It is never sent to the browser.
- **Disconnect** revokes it at Google.
- When an account is connected it takes priority over the service account.
- If access is revoked or expires, the sync shows "Permission missing", with "Reconnect" in the detail.

### PageSpeed Insights (optional, free)

`PAGESPEED_API_KEY`: without it Google answers every PageSpeed request with 429.
1. Google Cloud Console → project **cloudopsdesk-dashboard** → APIs & Services → Library → enable **PageSpeed Insights API**.
2. APIs & Services → Credentials → Create credentials → API key. Edit it: API restrictions → Restrict key → **PageSpeed Insights API** only.
3. Add it to `.env` and to the cloudopsdesk-admin Vercel project (Production, Sensitive), then redeploy.

### Bing Webmaster Tools (optional, free)

`BING_WEBMASTER_API_KEY` turns on the Bing and Backlinks pages. Without it the Bing source shows "Not configured".
1. https://www.bing.com/webmasters → add cloudopsdesk.in. Importing from Google Search Console verifies it in one step.
2. Settings (top right) → **API access** → accept the terms → **API key** → **Generate API key**.
   - There is one key per Bing user, and it covers every site that user has verified.
   - Generating a new key invalidates the old one.
3. Add it to `.env` and to the cloudopsdesk-admin Vercel project (Production, Sensitive), then redeploy.
4. Optional: `BING_SITE_URL`, if the site is registered in Bing under a URL other than `https://cloudopsdesk.in/`.

Then press Sync now on Integrations → Bing Webmaster Tools, and check that it reports `ok`.

The free quota (25,000 requests a day) is far more than needed; the daily run tests a few pages.

### AI providers (optional)

The dashboard works fully without AI. To turn on the AI assistant, add any of these (Production, Sensitive):

| Name | Value |
|---|---|
| `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` | The free-tier keys created on 19 Dec 2026 |
| `OPENAI_API_KEY` | Optional. Paid: never used unless spending is allowed (below) |
| `AI_DEFAULT_PROVIDER` / `AI_FALLBACK_PROVIDER` | `groq` / `gemini` (order of the default route) |
| `AI_ALLOW_PAID_FALLBACK` | `false`. Set `true` only to allow **any** paid model (OpenAI, priced OpenRouter models) |
| `AI_MONTHLY_BUDGET_USD` | e.g. `10`. Paid calls stop when the month's estimated spend reaches it |
| `AI_KEYS_SECRET` | Optional, 32+ random characters. Lets you add or replace keys from the dashboard (stored encrypted) |
| `AI_PAID_PROVIDERS` | Optional. Comma list, e.g. `gemini`, if you later turn on billing for Groq or Gemini |
| `OLLAMA_BASE_URL` | Optional, local development only (e.g. `http://localhost:11434`) |

The spending variables are read from Vercel only, so nobody can change them from the dashboard. After deploying, open **AI providers** and click **Test connection** on each provider. That lists the models each key can really use and checks one tiny free request (paid providers are only listed, never charged).

## 4. Domain (Claude in Chrome)

> In the Vercel project "cloudopsdesk-admin" → Settings → Domains, add `admin.cloudopsdesk.in`. Show me the DNS record Vercel asks for. If the cloudopsdesk.in domain's DNS is managed by Vercel, it is added automatically; otherwise tell me which provider manages the DNS and the exact CNAME record to add, and wait for me.

## 5. Deploy and check

Redeploy the project (Deployments → latest → ⋯ → Redeploy). Then:
1. Open https://admin.cloudopsdesk.in and sign in.
2. Go to **Integrations** → **Sync all now**. The first Search Console sync backfills up to 16 months.
3. Each source shows **Connected**, **Permission missing** (service account not yet added in Search Console or Analytics), or the exact error.

After that, two cron jobs run daily: data sources at 02:30 UTC and the technical audit (crawler + PageSpeed) at 03:30 UTC (Vercel Hobby allows once a day per job).

## How the API is deployed

Vercel's Hobby plan allows at most 12 functions per deployment. The app therefore has a single function, `admin/api/router.js`: `vercel.json` rewrites every `/api/*` URL to it, and it dispatches to the handlers in `admin/lib/routes/`. Add new endpoints there and register them in the router's `ROUTES` table; never add files to `admin/api/`. A test fails if `admin/api/` holds more than one file.

`admin/postcss.config.js` is intentionally empty so the build never picks up the website's Tailwind config from the repo root.

## Security notes

- Login: password checked server-side; session cookie is `HttpOnly`, `Secure`, `SameSite=Strict`, 12 hours; only a hash of the session id is stored.
- Brute force: 5 failed logins per IP (20 overall) per 15 minutes, then blocked for 15 minutes.
- Every change (sync, re-check, sign-out) needs a CSRF token and a same-origin request.
- Strict Content-Security-Policy, `X-Frame-Options: DENY`, HSTS, `noindex` on every response, robots.txt disallows everything. robots.txt is not relied on for privacy: the data endpoints all require a session.
- Keys live only in Vercel env vars; the browser never receives them.

## Local development

Local and Vercel use the same variable names. Put them in the repo-root `.env` (template: `.env.example`); `npm run dev:api` reads it, then `admin/.env.local` for local-only overrides.

```bash
cd admin && npm install
docker run -d --name cod-admin-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=admin -p 55432:5432 postgres:16-alpine
DATABASE_URL=postgres://postgres:test@localhost:55432/admin npm test     # API tests (mocked Google)
npm run build && DATABASE_URL=postgres://postgres:test@localhost:55432/admin node tests/preview-server.mjs
# → http://localhost:4300, password: correct-horse-battery (mock data)
```
