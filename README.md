# CloudOpsDesk website

Source for https://cloudopsdesk.in: IT job support, interview preparation, training and certification guidance.

**Stack:** React 19, Vite 6, React Router 7, react-helmet-async, Tailwind CSS 3. Hosted on Vercel.

## Run locally

Prerequisite: Node.js 20 or newer.

```bash
npm install
npm run dev        # dev server
npm run build      # client build + SSR build + prerender every route to static HTML in dist/
npm run preview    # serve the built site
```

`npm run build` runs `scripts/prerender.mjs`, which renders each route to HTML and writes `dist/sitemap.xml`, so search engines get full HTML without running JavaScript.

## Branches and deploys

- Open pull requests against `SEO_Updations`.
- `SEO_Updations` is merged into `main`, and Vercel deploys `main` to production.

## Where things live

| Path | What |
|---|---|
| `pages/` | Page components |
| `data/landing/*.ts` | Content for the service, training, certification and interview landing pages (rendered by `pages/LandingPage.tsx`) |
| `data/blogPosts*.tsx` | Blog posts |
| `data/siteLinks.ts` | Navigation and footer links |
| `components/SEOHead.tsx` | Title, description, canonical URL and structured data per page |
| `vercel.json` | Redirects and security headers |
| `docs/audit/IMPLEMENTATION_REPORT.md` | Log of every SEO and site change |
| `admin/` | SEO Command Center at https://admin.cloudopsdesk.in (separate Vercel project; `/admin` redirects there). Setup: [docs/admin/SETUP.md](docs/admin/SETUP.md) |
| `docs/syndication/` | Blog posts prepared for dev.to and Hashnode, plus the posting calendar |

## Scripts

| Command | What it does |
|---|---|
| `npm run indexnow -- /path /path2` | Tells Bing and other IndexNow engines that pages changed (no arguments = every URL in the live sitemap). Not needed after normal deploys: the admin sends new and changed pages automatically after its daily crawl. |
| `npm run crosspost -- [--dry-run] [--publish] [--only devto\|hashnode] docs/syndication/<file>.md` | Cross-posts an article to dev.to and Hashnode with the canonical URL set to cloudopsdesk.in. Skips posts that already exist. See [docs/syndication/README.md](docs/syndication/README.md). |
| `python3 scripts/blog-to-markdown.py dist/blog/<slug>.html` | Converts a built blog post to Markdown for cross-posting. |

## Secrets

API keys for cross-posting go in `.env` at the repo root (copy `.env.example`):

```
DEVTO_API_KEY=
HASHNODE_TOKEN=
```

Dashboard keys live only in the `cloudopsdesk-admin` Vercel project (never in the website project); see [docs/admin/SETUP.md](docs/admin/SETUP.md). Locally, all keys sit in the git-ignored `.env` (template: `.env.example`).

`.env` is git-ignored. Never commit keys. These keys are only read by `scripts/crosspost.mjs` and are not included in the website build.
