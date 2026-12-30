-- Run this once in your Supabase project's SQL Editor
-- (Dashboard -> SQL Editor -> New query -> paste all of this -> Run).
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / ON CONFLICT.

-- ---------------------------------------------------------------------
-- messages: contact-form submissions (written by the API route using
-- the service-role key, which bypasses RLS -- so no public write policy
-- is needed or created here).
-- ---------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  message text not null
);

alter table public.messages enable row level security;
-- No select/insert policy for anon/authenticated: only the service-role
-- key (used server-side in app/api/contact/route.ts) can read or write.
-- View submissions any time in the Supabase Table Editor, signed in as yourself.

-- ---------------------------------------------------------------------
-- projects: the "Selected work" grid. Edit rows directly in the Table
-- Editor to update your portfolio -- no code change or redeploy needed.
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  slug text primary key,
  "order" int not null,
  featured boolean not null default false,
  title text not null,
  description text not null,
  tags text[] not null default '{}',
  url text,
  detail text[] not null default '{}'
);

-- Upgrading an older copy of this table (created before the "detail"
-- column existed)? This adds it without touching your existing rows.
alter table public.projects add column if not exists detail text[] not null default '{}';

alter table public.projects enable row level security;
drop policy if exists "projects are publicly readable" on public.projects;
create policy "projects are publicly readable" on public.projects
  for select using (true);

insert into public.projects (slug, "order", featured, title, description, tags, url, detail) values
  ('videoselz-subscription', 1, true, 'Videoselz subscription launch', 'Owned pricing, billing architecture and launch of Videoselz''s first paid subscription plan, end to end, solo.', array['Shopify','Node.js','Billing'], null, array[
    'Defined the pricing and packaging strategy, then designed the subscription and billing architecture end to end -- leading the launch from concept to production, solo.',
    'Built custom Shopify Liquid templates for the merchant-facing storefront experience around the new plan.',
    'Integrated transactional email (Postmark) to support subscription billing and merchant communication workflows.'
  ]),
  ('metricmate', 2, false, 'MetricMate dashboard', 'Internal analytics dashboard tracking KPIs, merchant adoption and feature usage.', array['React','Data viz'], null, array[
    'Owned it end to end -- from data modeling and backend aggregation through to the frontend visualization layer.',
    'Tracks product KPIs, merchant adoption, feature usage and growth trends across the merchant base.',
    'Used by leadership to make data-backed strategic and product decisions.'
  ]),
  ('embedded-admin-app', 3, false, 'Embedded admin app', 'Custom React/Polaris UI components matching Shopify''s own design system.', array['React','Polaris'], null, array[
    'Authored custom React/Polaris UI components for the embedded Shopify admin app, keeping usability and visual consistency with Shopify''s own design system.',
    'Backed by bespoke Node.js microservices via Gadget for backend orchestration -- business logic, data processing and third-party integrations.'
  ]),
  ('cicd-automation', 4, false, 'CI/CD automation', 'Node.js scripts for deploys, migrations and nightly jobs -- 70% faster deploys, 85% less manual work.', array['Node.js','CI/CD'], null, array[
    'Developed and deployed Node.js automation scripts for CI/CD pipelines, data migrations and nightly reconciliation jobs.',
    'Cut deployment time by 70% and reduced manual intervention by 85%.'
  ]),
  ('destinify', 5, false, 'Destinify', 'Led a small team building a travel recommendation platform with search by preference.', array['Node','MongoDB','Lead'], null, array[
    'Led a small team as team lead, building a travel-destination recommendation platform.',
    'Designed and built a scalable Node.js/Express backend with MongoDB and JWT-based authentication.',
    'Created REST APIs and search features for country/city recommendations based on traveler preferences.'
  ]),
  ('aegismesh', 6, true, 'AegisMesh', 'Autonomous multi-agent incident-response & SRE mesh -- detects, diagnoses and remediates with no human in the loop by default.', array['Go','Python','FastAPI','MCP/A2A','Docker'], 'https://github.com/amiya2607/AegisMesh', array[
    'Built a polyglot, multi-agent system that detects, diagnoses, and remediates infrastructure incidents with no human in the loop by default, while keeping a human able to step in at any point.',
    'Go gateway for alert ingress/dedup and A2A-style agent orchestration, plus two Python/FastAPI agents (triage/root-cause-analysis and remediation) communicating over it.',
    'Go-based MCP-style JSON-RPC tool servers -- a read-only observability server and a privileged, token-gated remediation server.',
    'Ran the whole mesh end to end with Docker Compose against a real, fault-injectable sandbox service; validated with a DeepEval regression suite, a live pre-execution safety guardrail, and a full Go/Python unit-test suite.'
  ]),
  ('jewelry-shop-crm', 7, false, 'Jewelry Shop CRM', 'Live client project for a Raipur jewelry retailer -- centralized customer records in place of scattered manual tracking.', array['React','Supabase','TanStack Query'], 'https://saubhagya-ratna-boutique.vercel.app/login', array[
    'Built a customer relationship management system for a jewelry retail business (Saubhagya Ratna Boutique, Raipur, Chhattisgarh), replacing scattered manual tracking with a centralized record of customer data, transaction history, and follow-up schedules.',
    'Built the frontend as a React.js single-page application, with Supabase (PostgreSQL) as the backend for data storage and real-time APIs.',
    'Used TanStack Query to keep search and filter results in sync with the database, and designed a simplified, spreadsheet-like UI so non-technical shop staff could search, filter, and enter customer data with minimal training.'
  ])
on conflict (slug) do update set
  "order" = excluded."order",
  featured = excluded.featured,
  title = excluded.title,
  description = excluded.description,
  tags = excluded.tags,
  url = excluded.url,
  detail = excluded.detail;

-- Retired project (removed from the resume/site 2026-12-29) -- clean up
-- in case an earlier run of this file already inserted it.
delete from public.projects where slug = 'emotion-detection';

-- ---------------------------------------------------------------------
-- experience: the "Experience" timeline. Same idea -- edit rows directly.
-- ---------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  "order" int not null,
  "when" text not null,
  org text not null,
  role text not null,
  description text not null
);

alter table public.experience enable row level security;
drop policy if exists "experience is publicly readable" on public.experience;
create policy "experience is publicly readable" on public.experience
  for select using (true);

insert into public.experience ("order", "when", org, role, description)
select * from (values
  (1, 'Feb 2025 — Present', 'Videoselz (RealityShop)', 'Software Developer — Full Stack', 'Owned the end-to-end build of Videoselz''s first paid subscription plan -- pricing, billing architecture and launch. Built custom Shopify Liquid storefronts, React/Polaris admin UI and Node.js microservices via Gadget, plus the MetricMate analytics dashboard and CI/CD automation that cut deployment time by 70% and boosted organic traffic by 40% through SEO and Core Web Vitals work.'),
  (2, 'Jun — Jul 2023', 'CSPDCL, Raipur', 'Data Analyst — Data Management (Internship)', 'Analyzed AMR smart-meter data to catch usage anomalies -- improved billing accuracy by 15% and cut troubleshooting time by 25% through trend analysis and reporting.'),
  (3, '2024', 'Shri Shankaracharya Technical Campus', 'B.Tech, Computer Science (CSVTU) — 9.0 GPA', 'Bachelor''s degree in Computer Science.')
) as v("order", "when", org, role, description)
where not exists (select 1 from public.experience);

-- ---------------------------------------------------------------------
-- skills: the "Stack" ring. Same idea -- edit rows directly.
-- ---------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  "order" int not null,
  name text not null
);

alter table public.skills enable row level security;
drop policy if exists "skills are publicly readable" on public.skills;
create policy "skills are publicly readable" on public.skills
  for select using (true);

-- The full "Technical Skills" section of Amiya's resume, flattened into
-- one list -- every category (frontend, backend, data, devops,
-- integrations, core competencies), not a curated subset, so this table
-- and the homepage marquee never quietly disagree about what he lists.
-- Exploratory/not-yet-production tools (PyTorch, Hugging Face, LangChain,
-- vector DBs) are deliberately NOT here -- they're not on the resume,
-- and they're shown, clearly labeled "exploring, not production", on
-- /stack instead. Keep this in sync with lib/content.ts's seedSkills
-- and with resume updates.
insert into public.skills ("order", name)
select * from (values
  (1,'React'), (2,'Next.js'), (3,'TypeScript'), (4,'JavaScript'),
  (5,'Shopify Polaris'), (6,'Svelte'), (7,'HTML5'), (8,'CSS3'),
  (9,'Node.js'), (10,'Express.js'), (11,'GraphQL'), (12,'REST APIs'),
  (13,'JWT Auth'), (14,'Gadget'), (15,'GCP'), (16,'Python'),
  (17,'Golang'), (18,'Docker'), (19,'FastAPI'), (20,'MongoDB'),
  (21,'SQL'), (22,'SQLite'), (23,'PostgreSQL'), (24,'Power BI'),
  (25,'Git'), (26,'CI/CD'), (27,'Jest'), (28,'Playwright'),
  (29,'Sentry'), (30,'DeepEval'), (31,'Shopify'), (32,'Postmark'),
  (33,'HeyMantle'), (34,'JSON-LD'), (35,'SEO'), (36,'System Design'),
  (37,'Multi-Agent (MCP/A2A)'), (38,'API Design'), (39,'Data Visualization')
) as v("order", name)
where not exists (select 1 from public.skills);

-- Already ran this file before the skills list was broadened? Re-run
-- just this part to bring an existing table up to date:
-- delete from public.skills;
-- (then re-run the insert above)
