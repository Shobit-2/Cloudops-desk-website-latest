# Website Bug Report: cloudopsdesk.in

**Date:** 8 December 2026

## How the site was tested

- **Every page (83 live, 85 in the fixed build) at three screen sizes:**
  - 390 × 844 mobile, with touch and an iPhone user agent;
  - 768 × 1024 tablet;
  - 1440 × 900 desktop.
  - Tool: headless Chrome via Puppeteer.
- **On each page:** HTTP status, sideways overflow, broken and distorted images, text under 12 px, console and JS errors, failed requests, LCP and CLS.
- **Interactive scripts:** desktop navigation and dropdown, theme toggle, cookie banner, mobile menu, quote form, 404 page, back navigation, anchors.
- **Hydration check:** a build with console output enabled, loaded on all 86 URLs.

**No real enquiries were sent.** The quote form was tested by intercepting `window.open`, so WhatsApp never opened.

Full raw results are in `COMPLETE_WEBSITE_AUDIT.xlsx`, on the "Browser QA (3 viewports)" and "Interactive tests" sheets.

Severity: **Critical** = breaks SEO or trust site-wide · **High** = visible bug or lost leads · **Medium** = degraded experience or accessibility · **Low** = polish.

---

### BUG-01 · High · Sideways scrolling on mobile. **Fixed**
- **URLs:** `/`, `/selenium-job-support`, `/blog/jenkins-pipeline-failures`, `/blog/devops-resume-guide`
- **Steps:**
  1. Open the homepage on a phone (390 px wide).
  2. Swipe left.
- **Actual:** the page is 501 px wide; the content shifts and a blank strip appears on the right.
- **Causes:**
  - decorative 500 px blurred circles (`w-[500px]`) in the CareerServices section, which had no `overflow-hidden`;
  - long unbreakable strings, e.g. `org.openqa.selenium.StaleElementReferenceException` and long inline code in two blog posts.
- **Fix:**
  - `overflow-hidden` on that section;
  - a site-wide `body { overflow-x: clip }` safety net;
  - `overflow-wrap: anywhere` for text and code inside `<main>`.
- **Verified:** all 85 pages tested at 360 px and 390 px; none scroll sideways.

### BUG-02 · Critical · Page content hidden from crawlers that don't run JavaScript. **Fixed**
- **URLs:** all.
- **Steps:**
  1. Run `curl -s https://cloudopsdesk.in/devops-job-support`.
  2. Inspect `<main>`.
- **Actual:** `<main>` contains only a "Loading page content" placeholder. The content sits in `<div hidden>` and a script swaps it in.
- **Fix:** inline rendering at build time (`entry-server.tsx`). See TECHNICAL_SEO_AUDIT.md §2.

### BUG-03 · Medium · Blank page when a page's code file fails to load. **Fixed**
- **URL seen:** `/resume-linkedin-optimization` (tablet run).
- **Steps:**
  1. Open any page on a slow or flaky connection, or keep a tab open across a new deploy.
  2. Navigate to another page.
- **Actual:** "Failed to fetch dynamically imported module …/ResumeLinkedInPage-*.js"; the page stays blank.
- **Fix:** `vite:preloadError` handler reloads the page once (`index.tsx`).

### BUG-04 · Medium · 404 page sends conflicting robots directives. **Fixed**
- **Steps:**
  1. Open `/this-page-does-not-exist`.
  2. View source.
- **Actual:** both `<meta name="robots" content="index, follow">` and `content="noindex, follow"` are present.
- **Fix:** removed the static tag from `index.html`; SEOHead emits exactly one.

### BUG-05 · Medium · Services dropdown ignores Escape, and its hidden links can still be reached with Tab. **Fixed**
- **Steps:**
  1. On desktop, hover "Services".
  2. Press Escape.
  3. Separately, Tab through the header with the dropdown closed.
- **Actual:** the dropdown stays open. When closed, its 90+ links are invisible but still receive focus. The button has no `aria-expanded`.
- **Fix:** Escape closes the dropdown (and the mobile menu); `aria-expanded`/`aria-haspopup` added; `visibility:hidden` when closed.

### BUG-06 · Medium · Mobile menu can't scroll. **Fixed**
- **Steps:**
  1. On a short phone (e.g. 667 px tall), open the menu.
  2. Expand "Services".
- **Actual:** the menu panel has `max-height: 800px; overflow: hidden`, so lower links (Contact, Get Started) can be cut off and cannot be scrolled to.
- **Fix:** height limited to the viewport with `overflow-y: auto`; the closed menu is invisible to keyboard and screen readers.

### BUG-07 · Medium · Buttons nested inside links (invalid HTML). **Fixed**
- **Where:** header "Get Started" (desktop and mobile), the 4 footer contact tiles, the homepage CareerServices CTA, the /about CTA and the /services CTA.
- **Actual:** `<a><button>…</button></a>`. Screen readers announce two controls, and keyboard focus lands twice.
- **Fix:** `Button as="span"` inside links. The /about CTA also did a full page reload (`<a href="/contact">`) and now uses client-side `<Link>`.

### BUG-08 · Medium · Logo isn't a link. **Fixed**
- **Actual:** the logo is a `<div onClick>`: not crawlable, not reachable by keyboard, and has no accessible name.
- **Fix:** `<Link to="/" aria-label="CloudOpsDesk home">`.

### BUG-09 · Medium · Leads were not tracked. **Fixed**
- **Actual:** clicks on WhatsApp, email and phone, and quote-form submissions, sent no analytics event. There was no way to see which pages or countries produce enquiries.
- **Fix:** GA4 `generate_lead` and Meta `Contact`/`Lead` events, which respect cookie consent. See TECHNICAL_SEO_AUDIT.md §8.

### BUG-10 · Low · The Meta Pixel misses page views after the first. **Fixed**
- **Steps:** with consent accepted, navigate between pages and watch Events Manager.
- **Actual:** only the first page view is recorded.
- **Fix:** PageView is sent on every route change.

### BUG-11 · Low · Text runs together in blog articles. **Fixed**
- **Examples:** "exit code 137 andOOMKilled", "-o pipefailmakes", 29 inline code snippets that started with a stray space.
- **Fix:** corrected in all 21 articles; a script now checks for run-together text.

### BUG-12 · Low · Inconsistent policy text. **Fixed**
- **Actual:** the Services FAQ promised a "full refund", while the Terms said fees are "non-refundable once the engagement has commenced".
- **Fix:** the FAQ now matches the Terms, and the Terms are a real `/terms` page.

### BUG-13 · Low · Colour contrast. **Partly fixed**
- **Fixed:** blog tag chips, blog date/read-time text and footer labels.
- **Still open:** white text on `sky-500` primary buttons is 2.8:1. Changing it needs a brand decision (recommend `sky-600` or darker).

### BUG-14 · Low · Text smaller than 12 px. Open, recommendation
- Many 10–11 px uppercase labels (badges, card eyebrows), hard to read on phones. Recommend a 12 px minimum.

---

## Tested and working (no bug found)

- Theme toggle switches dark mode, and the choice survives a reload.
- Cookie banner:
  - appears on the first visit;
  - Decline is stored as "denied";
  - it doesn't reappear;
  - it doesn't overlap the WhatsApp button on a 390 px screen.
- Quote form:
  - an empty submit is blocked ("Please select an item in the list");
  - a valid submit builds the correct `wa.me/919509100704?text=…` URL;
  - every field has a label.
- Unknown URLs return a real HTTP 404 with a noindex page.
- Back navigation works; the homepage cards' `/services#…` anchors exist.
- No broken or distorted images, and no failed asset requests (aside from network timeouts on my side during the live run).
- Dark mode: the toggle applies the dark background. Dark-mode contrast was not visually reviewed page by page, so that is open for a manual check.
- External links: 130 checked, all resolve (WhatsApp, LinkedIn, YouTube, Telegram, Facebook and the article references). Telegram was later removed by owner decision (C-07).

## Not testable from outside

- **WhatsApp delivery:** pressing send was deliberately not tested, to avoid fake leads.
- **Email delivery** to cloudopsdesk@gmail.com.
- **Payment flows:** none exist on the site.
- **Newsletter or booking:** none exist on the site. A booking link (e.g. Calendly) is suggested in CONTENT_GAP_ANALYSIS.md.
