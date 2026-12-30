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
`;
