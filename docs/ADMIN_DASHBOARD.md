# Dashboard at /admin

https://cloudopsdesk.in/admin is a password-protected page with all CloudOpsDesk activity in one place.

**Activity across platforms**
- Google Analytics: people on the site now, daily visitors, most viewed pages, and visits by platform (LinkedIn, Facebook, dev.to, Hashnode, Quora, YouTube, ChatGPT and other AI tools, Google, direct).
- dev.to: views, reactions and comments per article.
- YouTube: subscribers, total views, views per video.
- Facebook Page: followers, plus reactions, comments and shares per post.
- Not connected (no usable API): LinkedIn, Hashnode, Quora and Google Business Profile. Their visitors still show in the Google Analytics "by platform" table.

**Google Search**
- Clicks, impressions, click rate and average position.
- Every page sorted by impressions, with change against the previous period.
- Top searches, and sitemap pages with no impressions.
- Google's index status per page (on demand).

Each panel works on its own: a platform without keys shows "not connected", and the rest of the dashboard still loads.

It runs as one Vercel function (`api/admin.js`) with no dependencies. The page is never cached or indexed and is not linked from the site.

## One-time setup (about 30 minutes; steps 5–8 are optional)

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

5. **Google Analytics:** in Google Cloud, enable **Google Analytics Data API** in the same project. In Analytics, go to Admin → Property access management → **+** → add the same service account e-mail as **Viewer**. Then, in Admin → Property settings, copy the numeric **Property ID** and add it in Vercel as `GA4_PROPERTY_ID`.
6. **dev.to:** add `DEVTO_API_KEY` in Vercel (the same key as in `.env`).
7. **YouTube:** in Google Cloud, enable **YouTube Data API v3**, then Credentials → Create credentials → API key. Restrict the key to YouTube Data API v3 and add it as `YOUTUBE_API_KEY`. `YOUTUBE_HANDLE` defaults to `@cloudopsdesk`.
8. **Facebook (optional):**
   1. At https://developers.facebook.com create an app (type "Business").
   2. In Graph API Explorer, pick the app and generate a user token with `pages_show_list` and `pages_read_engagement`.
   3. In Access Token Debugger, click **Extend** to get a long-lived token.
   4. In Graph API Explorer, call `GET /me/accounts` with that token. Copy the CloudOpsDesk page's `id` and `access_token`. A page token obtained this way does not expire.
   5. Add them in Vercel as `FB_PAGE_ID` and `FB_PAGE_TOKEN`.
9. Redeploy. Open https://cloudopsdesk.in/admin; the browser asks for the user name and password.

Until `ADMIN_PASSWORD` is set, `/admin` returns 503 and shows no data.

## Notes

- Platform data is cached for 10 minutes. Google Analytics only counts visitors who accept cookies, so it shows fewer visitors than really came.

- Search data lags 2–3 days, and the latest days are provisional.
- The index check calls the URL Inspection API once per sitemap URL (about 95). The limit is 2,000 per day, so the check runs only when you click it, and results are kept for 6 hours.
- To revoke access, delete the key in Google Cloud or remove the user in Search Console. To change the password, update `ADMIN_PASSWORD` and redeploy.
