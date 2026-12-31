// CloudOpsDesk admin schema. Idempotent: applied on first use in each function instance.
// Embedded as a JS string so Vercel bundles it with the functions.
export const SCHEMA = `

CREATE TABLE IF NOT EXISTS sessions (
  id_hash     text PRIMARY KEY,           -- sha256 of the cookie value; the raw id is never stored
  csrf        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  id          bigserial PRIMARY KEY,
  ip          text NOT NULL,
  ok          boolean NOT NULL,
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_at ON login_attempts (ip, at);

CREATE TABLE IF NOT EXISTS sync_runs (
  id          bigserial PRIMARY KEY,
  source      text NOT NULL,              -- gsc | ga | inspection | devto
  trigger     text NOT NULL,              -- cron | manual
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status      text NOT NULL DEFAULT 'running',  -- running | ok | warning (kept old data or stopped early) | error | skipped
  rows        integer,
  detail      text                        -- error message or note (never secrets)
);
CREATE INDEX IF NOT EXISTS sync_runs_source_started ON sync_runs (source, started_at DESC);

-- Google Search Console (actual data). One row per day; site totals come from a query with no page/query dimension.
CREATE TABLE IF NOT EXISTS gsc_site_daily (
  date date PRIMARY KEY, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  synced_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS gsc_page_daily (
  date date NOT NULL, page text NOT NULL, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  PRIMARY KEY (date, page)
);
CREATE TABLE IF NOT EXISTS gsc_query_daily (
  date date NOT NULL, query text NOT NULL, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  PRIMARY KEY (date, query)
);
-- Search Console breakdowns (actual data). Page x search keeps only searches Google reports (rare ones are anonymised).
CREATE TABLE IF NOT EXISTS gsc_segment_daily (
  date date NOT NULL, country text NOT NULL, device text NOT NULL, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  PRIMARY KEY (date, country, device)
);
CREATE TABLE IF NOT EXISTS gsc_page_query_daily (
  date date NOT NULL, page text NOT NULL, query text NOT NULL, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  PRIMARY KEY (date, page, query)
);
CREATE INDEX IF NOT EXISTS gsc_page_query_query ON gsc_page_query_daily (query, date);
-- Google account connected with OAuth (alternative to the service account). The refresh token is AES-256-GCM encrypted.
CREATE TABLE IF NOT EXISTS google_oauth (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1), email text, scopes text, ciphertext text NOT NULL, iv text NOT NULL, tag text NOT NULL,
  connected_at timestamptz NOT NULL DEFAULT now()
);
-- One-time OAuth state + PKCE verifier, valid 10 minutes.
CREATE TABLE IF NOT EXISTS google_oauth_states (state_hash text PRIMARY KEY, verifier text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());

-- Google Analytics 4 (actual data, consented visitors only).
CREATE TABLE IF NOT EXISTS ga_daily (
  date date PRIMARY KEY, users integer NOT NULL, new_users integer NOT NULL, sessions integer NOT NULL, engaged_sessions integer NOT NULL,
  page_views integer NOT NULL, leads integer NOT NULL, synced_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ga_source_daily (
  date date NOT NULL, source text NOT NULL, medium text NOT NULL, sessions integer NOT NULL, users integer NOT NULL, engaged_sessions integer NOT NULL, leads integer NOT NULL,
  PRIMARY KEY (date, source, medium)
);
CREATE TABLE IF NOT EXISTS ga_page_daily (
  date date NOT NULL, page text NOT NULL, views integer NOT NULL, users integer NOT NULL, leads integer NOT NULL,
  PRIMARY KEY (date, page)
);

-- URL Inspection results (Google's own answer). Append-only history; latest row per URL is the current status.
CREATE TABLE IF NOT EXISTS url_inspections (
  id bigserial PRIMARY KEY, url text NOT NULL, checked_at timestamptz NOT NULL DEFAULT now(),
  verdict text, coverage text, indexing_state text, robots_state text, page_fetch text,
  last_crawl timestamptz, google_canonical text, user_canonical text, in_sitemap boolean, error text
);
CREATE INDEX IF NOT EXISTS url_inspections_url_checked ON url_inspections (url, checked_at DESC);

-- dev.to article stats, one snapshot per day.
CREATE TABLE IF NOT EXISTS devto_daily (
  date date NOT NULL, article_id bigint NOT NULL, title text NOT NULL, url text NOT NULL, published boolean NOT NULL,
  published_at timestamptz, views integer, reactions integer NOT NULL, comments integer NOT NULL,
  PRIMARY KEY (date, article_id)
);
-- AI gateway
CREATE TABLE IF NOT EXISTS ai_settings (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ai_keys (
  provider text PRIMARY KEY, ciphertext text NOT NULL, iv text NOT NULL, tag text NOT NULL, last4 text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ai_models (
  provider text PRIMARY KEY, models jsonb NOT NULL, fetched_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ai_provider_state (
  provider text PRIMARY KEY, cooldown_until timestamptz, limits jsonb, limits_at timestamptz,
  last_test_at timestamptz, last_test_ok boolean, last_test_detail text
);
CREATE TABLE IF NOT EXISTS ai_requests (
  id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), task text NOT NULL, provider text NOT NULL, model text NOT NULL,
  status text NOT NULL, http_status integer, prompt_tokens integer, completion_tokens integer,
  cost_usd numeric(12,6), paid boolean NOT NULL DEFAULT false, latency_ms integer, detail text
);
CREATE INDEX IF NOT EXISTS ai_requests_at ON ai_requests (at);
CREATE TABLE IF NOT EXISTS ai_cache (
  hash text PRIMARY KEY, task text NOT NULL, provider text NOT NULL, model text NOT NULL, content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL
);
-- Technical audit (own crawler) and PageSpeed
CREATE TABLE IF NOT EXISTS crawl_runs (
  id bigserial PRIMARY KEY, started_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
  trigger text NOT NULL, scope text NOT NULL DEFAULT 'full', pages integer, links_checked integer, status text NOT NULL DEFAULT 'running', detail text
);
CREATE TABLE IF NOT EXISTS crawl_pages (
  url text PRIMARY KEY, run_id bigint NOT NULL, checked_at timestamptz NOT NULL DEFAULT now(),
  status integer, redirect_to text, ms integer, bytes integer, title text, description text, canonical text, robots text,
  x_robots text, h1_count integer, h1 text, words integer, internal_links integer, external_links integer, inlinks integer,
  images integer, images_no_alt integer, images_no_size integer, schema_types text[], schema_errors integer,
  og_image boolean, lang text, viewport boolean, in_sitemap boolean NOT NULL DEFAULT true, error text
);
CREATE TABLE IF NOT EXISTS audit_issues (
  key text PRIMARY KEY, rule text NOT NULL, severity text NOT NULL, url text NOT NULL, detail text,
  first_seen timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'open', resolved_at timestamptz, ignored_at timestamptz
);
CREATE INDEX IF NOT EXISTS audit_issues_url ON audit_issues (url);
CREATE TABLE IF NOT EXISTS psi_results (
  id bigserial PRIMARY KEY, url text NOT NULL, strategy text NOT NULL, checked_at timestamptz NOT NULL DEFAULT now(),
  score integer, lcp_ms integer, cls numeric(6,3), tbt_ms integer, fcp_ms integer, si_ms integer,
  field_lcp_ms integer, field_inp_ms integer, field_cls numeric(6,3), field_category text, error text
);
CREATE INDEX IF NOT EXISTS psi_results_url ON psi_results (url, checked_at DESC);

-- Migrations: columns added after a table was first created (CREATE TABLE IF NOT EXISTS never alters).
-- Sessions record which admin password they were created with, so changing ADMIN_PASSWORD signs every session out.
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS pw_tag text;
-- The Google consent flow is tied to the browser that started it (a SameSite=Lax cookie), see googleOauth.js.
ALTER TABLE google_oauth_states ADD COLUMN IF NOT EXISTS binding text;
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS content_inlinks integer; -- links from other pages' main content (menus and footer excluded)
-- AI spending (final audit AI-01, AI-02): a paid call reserves its maximum estimated cost before it is sent (status
-- 'reserved') and is settled to the real cost afterwards. When the real cost is unknown (no usage data, failure,
-- timeout), the estimate stays and cost_estimated is true.
ALTER TABLE ai_requests ADD COLUMN IF NOT EXISTS cost_estimated boolean NOT NULL DEFAULT false;
-- AI rate-limit cooldowns per provider and model (final audit AI-06). ai_provider_state.cooldown_until is kept for
-- account-wide limits only.
CREATE TABLE IF NOT EXISTS ai_model_cooldowns (
  provider text NOT NULL, model text NOT NULL, cooldown_until timestamptz NOT NULL, PRIMARY KEY (provider, model)
);
-- Final audit CR-04/08/11/06: the exact URL fetched, tag counts, sitemap lastmod and external images per page.
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS fetch_url text;
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS title_count integer;
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS desc_count integer;
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS canonical_count integer;
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS external_images integer;
-- IndexNow: fingerprint of each page's content (crawl.js) and the fingerprint last sent (sources/indexnow.js).
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS content_hash text;
CREATE TABLE IF NOT EXISTS indexnow_urls (url text PRIMARY KEY, hash text NOT NULL, submitted_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE crawl_pages ADD COLUMN IF NOT EXISTS lastmod text;

-- Phase 4: tasks (manual, and automatic from audit and index findings) and the content calendar.
CREATE TABLE IF NOT EXISTS tasks (
  id bigserial PRIMARY KEY,
  title text NOT NULL, detail text, url text,
  status text NOT NULL DEFAULT 'backlog',      -- backlog | todo | in_progress | done
  priority text NOT NULL DEFAULT 'medium',     -- high | medium | low
  due_date date,
  source text NOT NULL DEFAULT 'manual',       -- manual | audit | indexing | idea | check | ai
  origin_key text UNIQUE,                      -- one task per finding or suggestion, so repeats never duplicate
  finding_open boolean,                        -- automatic tasks: is the finding still in the latest data?
  auto_closed boolean NOT NULL DEFAULT false,  -- closed because the finding disappeared, not by hand
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS tasks_status ON tasks (status, due_date);
CREATE TABLE IF NOT EXISTS content_items (
  id bigserial PRIMARY KEY,
  title text NOT NULL, target_query text, url text,
  status text NOT NULL DEFAULT 'idea',         -- idea | planned | writing | review | published | optimize
  planned_date date, notes text,
  origin_key text UNIQUE,                      -- set when created from a suggestion
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
-- Phase 5. Search Console searches by country (keyword groups per country; actual data, rare searches anonymised by Google).
CREATE TABLE IF NOT EXISTS gsc_query_country_daily (
  date date NOT NULL, query text NOT NULL, country text NOT NULL, clicks integer NOT NULL, impressions integer NOT NULL, ctr double precision NOT NULL, position double precision NOT NULL,
  PRIMARY KEY (date, query, country)
);
-- GA4 breakdowns: dim = channel | country | device | landing | method | service (method and service: leads only).
CREATE TABLE IF NOT EXISTS ga_dim_daily (
  date date NOT NULL, dim text NOT NULL, value text NOT NULL,
  sessions integer, engaged_sessions integer, engagement_seconds double precision, leads integer NOT NULL DEFAULT 0,
  PRIMARY KEY (date, dim, value)
);
-- Small state notes from syncs, e.g. which GA custom dimensions are missing.
CREATE TABLE IF NOT EXISTS app_state (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
-- Phase 6. Competitors added by hand; their public sitemaps are read once a day.
CREATE TABLE IF NOT EXISTS competitors (
  id bigserial PRIMARY KEY, domain text NOT NULL UNIQUE, name text, notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  checked_at timestamptz,                      -- last attempt
  ok_at timestamptz,                           -- last successful check
  baseline_at timestamptz,                     -- first successful check: pages seen then are not "new"
  last_error text, sitemaps integer, truncated boolean
);
CREATE TABLE IF NOT EXISTS competitor_pages (
  competitor_id bigint NOT NULL REFERENCES competitors(id) ON DELETE CASCADE, url text NOT NULL,
  lastmod date, first_seen date NOT NULL, last_seen date NOT NULL,
  PRIMARY KEY (competitor_id, url)
);
-- Phase 6. Bing Webmaster Tools (free, actual Bing data). Query/page stats are weekly in Bing; links are a snapshot.
CREATE TABLE IF NOT EXISTS bing_site_daily (date date PRIMARY KEY, impressions integer NOT NULL, clicks integer NOT NULL, synced_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS bing_query_stats (
  date date NOT NULL, query text NOT NULL, impressions integer NOT NULL, clicks integer NOT NULL, impr_position double precision, click_position double precision,
  PRIMARY KEY (date, query)
);
CREATE TABLE IF NOT EXISTS bing_page_stats (
  date date NOT NULL, page text NOT NULL, impressions integer NOT NULL, clicks integer NOT NULL, impr_position double precision, click_position double precision,
  PRIMARY KEY (date, page)
);
CREATE TABLE IF NOT EXISTS bing_crawl_daily (
  date date PRIMARY KEY, crawled integer, errors integer, in_index integer, in_links integer, code_4xx integer, code_5xx integer, blocked_robots integer
);
CREATE TABLE IF NOT EXISTS bing_links (url text PRIMARY KEY, count integer NOT NULL, synced_at timestamptz NOT NULL DEFAULT now());

-- Certification voucher marketplace (cloudopsdesk.in/vouchers). No payments: the site collects enquiries and the
-- team sells by WhatsApp/phone. Categories and providers are seeded once (below); prices only ever come from the admin.
CREATE TABLE IF NOT EXISTS cert_categories (
  id serial PRIMARY KEY, slug text NOT NULL UNIQUE, name text NOT NULL, sort integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cert_providers (
  id serial PRIMARY KEY, slug text NOT NULL UNIQUE, name text NOT NULL, website_url text, sort integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vouchers (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  provider_id integer NOT NULL REFERENCES cert_providers(id) ON DELETE RESTRICT,
  category_id integer REFERENCES cert_categories(id) ON DELETE SET NULL,
  name text NOT NULL, exam_code text,
  short_description text, description text,
  region text,                               -- country / region applicability, e.g. "India", "Global"
  validity text, delivery text,
  availability text NOT NULL DEFAULT 'on_request' CHECK (availability IN ('available', 'limited', 'on_request', 'unavailable')),
  terms text, refund text, official_url text, image_url text,
  seo_title text, seo_description text,
  featured boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS vouchers_provider_code ON vouchers (provider_id, lower(exam_code)) WHERE exam_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS vouchers_category ON vouchers (category_id);
-- One price per voucher and currency. No row = "Request price". The original price is optional: without it no discount
-- is shown. A price past valid_until is not shown.
CREATE TABLE IF NOT EXISTS voucher_prices (
  voucher_id integer NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
  currency text NOT NULL CHECK (currency IN ('INR', 'USD')),
  original numeric(12,2) CHECK (original IS NULL OR original > 0),
  selling numeric(12,2) NOT NULL CHECK (selling > 0),
  valid_until date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (voucher_id, currency),
  CHECK (original IS NULL OR selling <= original)
);
CREATE TABLE IF NOT EXISTS support_packages (
  id serial PRIMARY KEY, slug text NOT NULL UNIQUE, name text NOT NULL,
  service text NOT NULL CHECK (service IN ('voucher', 'preparation', 'bundle', 'custom')),
  summary text, inclusions text[] NOT NULL DEFAULT '{}', price_note text,
  sort integer NOT NULL DEFAULT 0, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
-- Enquiry CRM. A customer is one phone number (digits with country code).
CREATE TABLE IF NOT EXISTS customers (
  id serial PRIMARY KEY, phone text NOT NULL UNIQUE, name text NOT NULL, email text, notes text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS enquiries (
  id bigserial PRIMARY KEY,
  ref text NOT NULL UNIQUE,                  -- COD-XXXXXX, shown to the customer and used in WhatsApp messages
  customer_id integer NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  name text NOT NULL, phone text NOT NULL, email text,
  voucher_id integer REFERENCES vouchers(id) ON DELETE SET NULL,
  certification text, exam_code text,        -- as chosen or typed, kept even if the voucher is later deleted
  service text CHECK (service IS NULL OR service IN ('voucher', 'preparation', 'bundle', 'custom')),
  shown_price text,                          -- the price the page displayed when the enquiry was sent
  message text, source_page text,
  consent_text text NOT NULL, consent_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'follow_up', 'interested', 'quote_shared', 'negotiation', 'converted', 'not_interested', 'closed')),
  assigned_to text, follow_up_on date,
  progress integer CHECK (progress IS NULL OR progress BETWEEN 1 AND 11),
  ip_hash text,                              -- salted hash, for rate limiting only; the address itself is not stored
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_customer ON enquiries (customer_id);
CREATE INDEX IF NOT EXISTS enquiries_status ON enquiries (status);
CREATE INDEX IF NOT EXISTS enquiries_ip ON enquiries (ip_hash, created_at);
-- History of every change: notes, status, assignment, follow-up date and progress.
CREATE TABLE IF NOT EXISTS enquiry_events (
  id bigserial PRIMARY KEY,
  enquiry_id bigint NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  kind text NOT NULL,                        -- created | note | status | assigned | follow_up | progress
  detail text, at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiry_events_enquiry ON enquiry_events (enquiry_id, at);

-- Seed categories, providers and the four support packages once. Deleting one later does not bring it back.
DO $seed$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM app_state WHERE key = 'voucher_seed_v1') THEN
    INSERT INTO cert_categories (slug, name, sort) VALUES
      ('cloud', 'Cloud Computing', 1), ('devops', 'DevOps and Infrastructure', 2), ('ai', 'AI and Generative AI', 3),
      ('security', 'Cybersecurity', 4), ('data', 'Data and Analytics', 5), ('project-management', 'Project Management', 6),
      ('enterprise', 'Enterprise Certifications', 7)
    ON CONFLICT (slug) DO NOTHING;
    INSERT INTO cert_providers (slug, name, sort) VALUES
      ('aws', 'AWS', 1), ('microsoft', 'Microsoft', 2), ('google-cloud', 'Google Cloud', 3), ('oracle', 'Oracle', 4),
      ('cncf', 'CNCF (Kubernetes)', 5), ('linux-foundation', 'Linux Foundation', 6), ('hashicorp', 'HashiCorp', 7),
      ('docker', 'Docker', 8), ('red-hat', 'Red Hat', 9), ('vmware', 'VMware', 10), ('databricks', 'Databricks', 11),
      ('comptia', 'CompTIA', 12), ('cisco', 'Cisco', 13), ('fortinet', 'Fortinet', 14), ('isc2', 'ISC2', 15),
      ('isaca', 'ISACA', 16), ('ec-council', 'EC-Council', 17), ('iapp', 'IAPP', 18), ('snowflake', 'Snowflake', 19),
      ('pmi', 'PMI', 20), ('scrum', 'Scrum', 21), ('prince2', 'PRINCE2', 22), ('salesforce', 'Salesforce', 23),
      ('servicenow', 'ServiceNow', 24), ('sap', 'SAP', 25), ('itil', 'ITIL', 26)
    ON CONFLICT (slug) DO NOTHING;
    INSERT INTO support_packages (slug, name, service, summary, inclusions, sort) VALUES
      ('voucher-only', 'Exam Voucher Only', 'voucher', 'The exam voucher at our quoted price, with help redeeming it and booking your exam.',
        ARRAY['Voucher redemption guidance', 'Exam registration assistance', 'Exam scheduling assistance'], 1),
      ('preparation', 'Certification Preparation', 'preparation', 'Structured preparation with a mentor for the exam you are taking.',
        ARRAY['Certification roadmap', 'One-to-one mentor guidance', 'Study planning', 'Syllabus walkthrough', 'Hands-on practical labs', 'Mock examinations', 'Practice assessments', 'Doubt-clearing sessions'], 2),
      ('voucher-preparation', 'Voucher + Preparation Support', 'bundle', 'The voucher plus preparation support, from study plan to exam day.',
        ARRAY['Everything in Exam Voucher Only', 'Everything in Certification Preparation', 'Career guidance after the exam'], 3),
      ('custom', 'Customized Support', 'custom', 'Tell us what you need, for one person or a team, and we will put a plan together.',
        ARRAY['Pick the services you need', 'Team and corporate enquiries'], 4)
    ON CONFLICT (slug) DO NOTHING;
    INSERT INTO app_state (key, value) VALUES ('voucher_seed_v1', 'true') ON CONFLICT (key) DO NOTHING;
  END IF;
END $seed$;
`;
