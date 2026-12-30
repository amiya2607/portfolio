import { cache } from "react";
import { getPublicSupabase } from "./supabase";

export type Project = {
  slug: string;
  order: number;
  featured: boolean;
  title: string;
  description: string;
  tags: string[];
  url: string | null;
  detail: string[];
};

export type ExperienceItem = {
  order: number;
  when: string;
  org: string;
  role: string;
  description: string;
};

export type SkillItem = {
  order: number;
  name: string;
};

/**
 * Seed content, pulled directly from Amiya's resume. This is the
 * fallback used whenever Supabase isn't configured yet (e.g. first
 * local run, or before env vars are set in Vercel) so the site always
 * renders real content, never placeholders. Once Supabase is wired
 * up (see supabase/schema.sql), editing the `projects` / `experience`
 * tables in the Supabase dashboard takes over from this file -- no
 * code changes or redeploys needed for routine content edits.
 */
const seedProjects: Project[] = [
  {
    slug: "videoselz-subscription",
    order: 1,
    featured: true,
    title: "Videoselz subscription launch",
    description:
      "Owned pricing, billing architecture and launch of Videoselz's first paid subscription plan, end to end, solo.",
    tags: ["Shopify", "Node.js", "Billing"],
    url: null,
    detail: [
      "Defined the pricing and packaging strategy, then designed the subscription and billing architecture end to end -- leading the launch from concept to production, solo.",
      "Built custom Shopify Liquid templates for the merchant-facing storefront experience around the new plan.",
      "Integrated transactional email (Postmark) to support subscription billing and merchant communication workflows.",
    ],
  },
  {
    slug: "metricmate",
    order: 2,
    featured: false,
    title: "MetricMate dashboard",
    description:
      "Internal analytics dashboard tracking KPIs, merchant adoption and feature usage.",
    tags: ["React", "Data viz"],
    url: null,
    detail: [
      "Owned it end to end -- from data modeling and backend aggregation through to the frontend visualization layer.",
      "Tracks product KPIs, merchant adoption, feature usage and growth trends across the merchant base.",
      "Used by leadership to make data-backed strategic and product decisions.",
    ],
  },
  {
    slug: "embedded-admin-app",
    order: 3,
    featured: false,
    title: "Embedded admin app",
    description:
      "Custom React/Polaris UI components matching Shopify's own design system.",
    tags: ["React", "Polaris"],
    url: null,
    detail: [
      "Authored custom React/Polaris UI components for the embedded Shopify admin app, keeping usability and visual consistency with Shopify's own design system.",
      "Backed by bespoke Node.js microservices via Gadget for backend orchestration -- business logic, data processing and third-party integrations.",
    ],
  },
  {
    slug: "cicd-automation",
    order: 4,
    featured: false,
    title: "CI/CD automation",
    description:
      "Node.js scripts for deploys, migrations and nightly jobs -- 70% faster deploys, 85% less manual work.",
    tags: ["Node.js", "CI/CD"],
    url: null,
    detail: [
      "Developed and deployed Node.js automation scripts for CI/CD pipelines, data migrations and nightly reconciliation jobs.",
      "Cut deployment time by 70% and reduced manual intervention by 85%.",
    ],
  },
  {
    slug: "destinify",
    order: 5,
    featured: false,
    title: "Destinify",
    description:
      "Led a small team building a travel recommendation platform with search by preference.",
    tags: ["Node", "MongoDB", "Lead"],
    url: null,
    detail: [
      "Led a small team as team lead, building a travel-destination recommendation platform.",
      "Designed and built a scalable Node.js/Express backend with MongoDB and JWT-based authentication.",
      "Created REST APIs and search features for country/city recommendations based on traveler preferences.",
    ],
  },
  {
    slug: "aegismesh",
    order: 6,
    featured: true,
    title: "AegisMesh",
    description:
      "Autonomous multi-agent incident-response & SRE mesh -- detects, diagnoses and remediates with no human in the loop by default.",
    tags: ["Go", "Python", "FastAPI", "MCP/A2A", "Docker"],
    url: "https://github.com/amiya2607/AegisMesh",
    detail: [
      "Built a polyglot, multi-agent system that detects, diagnoses, and remediates infrastructure incidents with no human in the loop by default, while keeping a human able to step in at any point.",
      "Go gateway for alert ingress/dedup and A2A-style agent orchestration, plus two Python/FastAPI agents (triage/root-cause-analysis and remediation) communicating over it.",
      "Go-based MCP-style JSON-RPC tool servers -- a read-only observability server and a privileged, token-gated remediation server.",
      "Ran the whole mesh end to end with Docker Compose against a real, fault-injectable sandbox service; validated with a DeepEval regression suite, a live pre-execution safety guardrail, and a full Go/Python unit-test suite.",
    ],
  },
  {
    slug: "jewelry-shop-crm",
    order: 7,
    featured: false,
    title: "Jewelry Shop CRM",
    description:
      "Live client project for a Raipur jewelry retailer -- centralized customer records in place of scattered manual tracking.",
    tags: ["React", "Supabase", "TanStack Query"],
    url: "https://saubhagya-ratna-boutique.vercel.app/login",
    detail: [
      "Built a customer relationship management system for a jewelry retail business (Saubhagya Ratna Boutique, Raipur, Chhattisgarh), replacing scattered manual tracking with a centralized record of customer data, transaction history, and follow-up schedules.",
      "Built the frontend as a React.js single-page application, with Supabase (PostgreSQL) as the backend for data storage and real-time APIs.",
      "Used TanStack Query to keep search and filter results in sync with the database, and designed a simplified, spreadsheet-like UI so non-technical shop staff could search, filter, and enter customer data with minimal training.",
    ],
  },
];

const seedExperience: ExperienceItem[] = [
  {
    order: 1,
    when: "Feb 2025 — Present",
    org: "Videoselz (RealityShop)",
    role: "Software Developer — Full Stack",
    description:
      "Owned the end-to-end build of Videoselz's first paid subscription plan -- pricing, billing architecture and launch. Built custom Shopify Liquid storefronts, React/Polaris admin UI and Node.js microservices via Gadget, plus the MetricMate analytics dashboard and CI/CD automation that cut deployment time by 70% and boosted organic traffic by 40% through SEO and Core Web Vitals work.",
  },
  {
    order: 2,
    when: "Jun — Jul 2023",
    org: "CSPDCL, Raipur",
    role: "Data Analyst — Data Management (Internship)",
    description:
      "Analyzed AMR smart-meter data to catch usage anomalies -- improved billing accuracy by 15% and cut troubleshooting time by 25% through trend analysis and reporting.",
  },
  {
    order: 3,
    when: "2024",
    org: "Shri Shankaracharya Technical Campus",
    role: "B.Tech, Computer Science (CSVTU) — 9.0 GPA",
    description: "Bachelor's degree in Computer Science.",
  },
];

// The full "Technical Skills" section of Amiya's master resume, flattened
// into one list -- every category (frontend, backend, data, devops,
// integrations, core competencies), not a curated subset, so the homepage
// marquee and his resume never quietly disagree about what he lists.
// Exploratory/not-yet-production tools (PyTorch, Hugging Face, LangChain,
// vector DBs) are deliberately NOT here -- they're not on the resume, and
// they're shown, clearly labeled as "exploring, not production", on
// /stack instead. Keep this in sync with resume updates.
const seedSkills: SkillItem[] = [
  { order: 1, name: "React" },
  { order: 2, name: "Next.js" },
  { order: 3, name: "TypeScript" },
  { order: 4, name: "JavaScript" },
  { order: 5, name: "Shopify Polaris" },
  { order: 6, name: "Svelte" },
  { order: 7, name: "HTML5" },
  { order: 8, name: "CSS3" },
  { order: 9, name: "Node.js" },
  { order: 10, name: "Express.js" },
  { order: 11, name: "GraphQL" },
  { order: 12, name: "REST APIs" },
  { order: 13, name: "JWT Auth" },
  { order: 14, name: "Gadget" },
  { order: 15, name: "GCP" },
  { order: 16, name: "Python" },
  { order: 17, name: "Golang" },
  { order: 18, name: "Docker" },
  { order: 19, name: "FastAPI" },
  { order: 20, name: "MongoDB" },
  { order: 21, name: "SQL" },
  { order: 22, name: "SQLite" },
  { order: 23, name: "PostgreSQL" },
  { order: 24, name: "Power BI" },
  { order: 25, name: "Git" },
  { order: 26, name: "CI/CD" },
  { order: 27, name: "Jest" },
  { order: 28, name: "Playwright" },
  { order: 29, name: "Sentry" },
  { order: 30, name: "DeepEval" },
  { order: 31, name: "Shopify" },
  { order: 32, name: "Postmark" },
  { order: 33, name: "HeyMantle" },
  { order: 34, name: "JSON-LD" },
  { order: 35, name: "SEO" },
  { order: 36, name: "System Design" },
  { order: 37, name: "Multi-Agent (MCP/A2A)" },
  { order: 38, name: "API Design" },
  { order: 39, name: "Data Visualization" },
];

// Wrapped in React's cache() so a single request (layout + page both
// calling getProjects(), say) only hits Supabase once, not once per caller.
export const getProjects = cache(async (): Promise<Project[]> => {
  const supabase = getPublicSupabase();
  if (!supabase) return seedProjects;
  const { data, error } = await supabase
    .from("projects")
    .select("slug, order, featured, title, description, tags, url, detail")
    .order("order", { ascending: true });
  if (error || !data || data.length === 0) return seedProjects;
  return data as Project[];
});

export const getExperience = cache(async (): Promise<ExperienceItem[]> => {
  const supabase = getPublicSupabase();
  if (!supabase) return seedExperience;
  const { data, error } = await supabase
    .from("experience")
    .select("order, when, org, role, description")
    .order("order", { ascending: true });
  if (error || !data || data.length === 0) return seedExperience;
  return data as ExperienceItem[];
});

export const getSkills = cache(async (): Promise<SkillItem[]> => {
  const supabase = getPublicSupabase();
  if (!supabase) return seedSkills;
  const { data, error } = await supabase
    .from("skills")
    .select("order, name")
    .order("order", { ascending: true });
  if (error || !data || data.length === 0) return seedSkills;
  return data as SkillItem[];
});
