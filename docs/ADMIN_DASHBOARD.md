# Search dashboard at /admin

https://cloudopsdesk.in/admin is a password-protected page showing Google Search data:
- clicks, impressions, click rate and average position;
- every page sorted by impressions, with change against the previous period;
- top searches;
- sitemap pages with no impressions;
- Google's index status per page (on demand).

It runs as one Vercel function (`api/admin.js`) with no dependencies. The page is never cached or indexed and is not linked from the site.

## One-time setup (about 15 minutes)

1. **Google Cloud:** go to https://console.cloud.google.com and create a project (e.g. "cloudopsdesk-dashboard"). Open APIs & Services → Library and enable **Google Search Console API**.
2. **Service account:** IAM & Admin → Service Accounts → Create. Give it no roles. Open it → Keys → Add key → JSON. A file downloads. Keep it safe and never commit it.
3. **Search Console:** go to Settings → Users and permissions → Add user. Paste the service account's e-mail (`...@...iam.gserviceaccount.com`) with **Full** permission.
4. **Vercel:** go to Project → Settings → Environment Variables (Production) and add:

   | Name | Value |
   |---|---|
   | `ADMIN_PASSWORD` | a long random password (16+ characters) |
   | `ADMIN_USER` | optional, default `admin` |
   | `GSC_CLIENT_EMAIL` | `client_email` from the JSON file |
   | `GSC_PRIVATE_KEY` | `private_key` from the JSON file (paste it as is, including the BEGIN/END lines) |
   | `GSC_SITE_URL` | the property exactly as Search Console shows it: `sc-domain:cloudopsdesk.in` for a domain property, or `https://cloudopsdesk.in/` for a URL-prefix property |

5. Redeploy. Open https://cloudopsdesk.in/admin; the browser asks for the user name and password.

Until `ADMIN_PASSWORD` is set, `/admin` returns 503 and shows no data.

## Notes

- Search data lags 2–3 days, and the latest days are provisional.
- The index check calls the URL Inspection API once per sitemap URL (about 95). The limit is 2,000 per day, so the check runs only when you click it, and results are kept for 6 hours.
- To revoke access, delete the key in Google Cloud or remove the user in Search Console. To change the password, update `ADMIN_PASSWORD` and redeploy.
