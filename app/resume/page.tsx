import type { Metadata } from "next";
import Link from "next/link";
import SceneBackground from "@/components/SceneBackground";
import SmoothScroll from "@/components/SmoothScroll";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";
import { site } from "@/lib/site";

// Static -- this is the same content as resume.pdf, just as real,
// indexable HTML: a PDF's text is far less reliably crawled by Google and
// by the ATS tooling recruiters run resumes through.
export const metadata: Metadata = {
  title: "Résumé",
  description: site.description,
  alternates: { canonical: "/resume" },
  openGraph: {
    title: `Résumé — ${site.name}`,
    description: site.description,
    url: `${site.url}/resume`,
    type: "profile",
  },
  twitter: {
    card: "summary",
    title: `Résumé — ${site.name}`,
    description: site.description,
  },
};

const SKILL_GROUPS = [
  { k: "Frontend", v: "React, Next.js, TypeScript, JavaScript, Shopify Polaris, Svelte, HTML5, CSS3" },
  {
    k: "Backend",
    v: "Node.js, Express.js, GraphQL, REST APIs, JWT Authentication, Gadget, GCP, Python, Golang, Docker, FastAPI",
  },
  { k: "Database & analytics", v: "MongoDB, SQL, SQLite, PostgreSQL (via Supabase), Power BI" },
  { k: "DevOps & tools", v: "Git, CI/CD, Jest, Playwright, Sentry, DeepEval" },
  { k: "Integrations", v: "Shopify, Postmark, HeyMantle, JSON-LD, SEO optimization" },
  {
    k: "Core competencies",
    v: "System Design, Multi-Agent Systems (MCP, A2A), Performance Optimization, API Design, Full-Stack Development, Data Visualization",
  },
];

const EXPERIENCE = [
  {
    when: "Feb 2025 — Present",
    org: "Videoselz (RealityShop)",
    role: "Software Developer — Full Stack",
    bullets: [
      "Owned the end-to-end planning, development and launch of Videoselz's first paid subscription plan -- defining pricing and packaging strategy, designing the subscription and billing architecture, and leading the launch from concept to production.",
      "Architected and implemented end-to-end full-stack solutions on Shopify: designed and built custom Liquid templates for merchant-facing storefront experiences.",
      "Authored custom React/Polaris UI components for the embedded Shopify admin app, keeping usability and visual consistency with Shopify's own design system.",
      "Built and integrated bespoke Node.js microservices via Gadget for backend orchestration, handling business logic, data processing and third-party integrations.",
      "Built and owned an internal analytics dashboard (MetricMate) end-to-end -- from data modeling and backend aggregation to frontend visualization -- tracking product KPIs, merchant adoption, feature usage and growth trends.",
      "Developed and deployed Node.js automation scripts for CI/CD pipelines, data migrations and nightly reconciliation jobs -- reducing manual intervention by 85% and cutting deployment time by 70%.",
      "Configured platform-level SEO: structured data (JSON-LD), dynamic meta-tag injection and performance work (critical-CSS, lazy loading) that boosted organic traffic by 40%.",
      "Provided Level 2/3 technical support for enterprise clients, troubleshooting REST/GraphQL integration issues and custom-app deployment failures under tight SLAs.",
      "Continuously optimized Core Web Vitals (LCP, render-blocking resources) for UX, SEO ranking and product stability.",
      "Integrated third-party services including billing systems and Postmark for transactional email, supporting subscription billing and merchant communication.",
    ],
  },
  {
    when: "Jun — Jul 2023",
    org: "CSPDCL, Raipur",
    role: "Data Analyst — Data Management (Internship)",
    bullets: [
      "Analyzed AMR (Automated Meter Reading) smart-meter data to catch usage anomalies -- improving billing accuracy by 15% and cutting troubleshooting time by 25% through trend analysis and reporting.",
    ],
  },
];

const PROJECTS = [
  {
    name: "Destinify (Team Lead)",
    detail:
      "Led a small team building a travel-destination recommendation platform. Designed and built a scalable Node.js/Express backend with MongoDB and JWT-based authentication, and REST APIs and search features for country/city recommendations based on traveler preferences.",
  },
  {
    name: "Jewelry Shop CRM -- Saubhagya Ratna Boutique (Live Site)",
    detail:
      "Live client project for a jewelry retailer in Raipur, Chhattisgarh: a CRM replacing scattered manual tracking with a centralized record of customer data, transaction history and follow-up schedules. React.js SPA frontend, Supabase (PostgreSQL) backend, TanStack Query for sync, and a spreadsheet-like UI so non-technical staff could use it with minimal training.",
  },
  {
    name: "AegisMesh -- Autonomous Multi-Agent Incident Response & SRE Mesh (GitHub)",
    detail:
      "A polyglot, multi-agent system that detects, diagnoses and remediates infrastructure incidents with no human in the loop by default. Go gateway for alert ingress and A2A-style agent orchestration, two Python/FastAPI agents (triage/root-cause-analysis and remediation), and Go-based MCP-style JSON-RPC tool servers -- a read-only observability server and a privileged, token-gated remediation server. Run end to end with Docker Compose against a real, fault-injectable sandbox, validated with a DeepEval regression suite plus a live safety guardrail and a full Go/Python unit-test suite.",
  },
];

export default function ResumePage() {
  return (
    <>
      <SmoothScroll />
      <SceneBackground />
      <div className="grain" aria-hidden="true" />

      <SiteNav />

      <main id="main" tabIndex={-1}>
        <section className="hero wrap pd-hero">
          <RevealOnScroll>
            <Link href="/" className="pd-back">
              ← Home
            </Link>
            <div className="kicker" style={{ marginTop: 26 }}>
              <span className="dot">●</span> Résumé
            </div>
            <h1 className="title pd-title">{site.name}</h1>
            <p className="hero-sub">
              Full-stack developer -- React, TypeScript, Node.js and the Shopify app ecosystem -- owning
              initiatives end to end, from architecture through launch.
            </p>
            <div className="hero-links">
              <a href="/resume.pdf" download className="pill solid">
                Download PDF ↓
              </a>
              <a href={`mailto:${site.email}`} className="pill">
                {site.email}
              </a>
              <a href={site.github} target="_blank" rel="noopener" className="pill">
                GitHub
              </a>
              <a href={site.linkedin} target="_blank" rel="noopener" className="pill">
                LinkedIn
              </a>
            </div>
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Summary</div>
              <h2>Ships production features end to end.</h2>
            </div>
            <p style={{ maxWidth: "68ch", color: "var(--muted)", fontSize: 15 }}>
              Full-stack software developer with hands-on experience building and scaling production features
              across React, TypeScript, Node.js and the Shopify app ecosystem. Owns initiatives end-to-end --
              from architecture and planning through implementation, testing and launch -- including a new
              revenue-generating subscription product built and shipped solo. Comfortable operating across
              the stack: Shopify Liquid theming, React/Polaris UI development, Node.js microservices via
              Gadget, GraphQL/REST API design, and performance-focused frontend engineering (Core Web Vitals,
              Largest Contentful Paint). Strong track record building internal tooling and data-driven
              dashboards that inform product and business decisions, alongside CI/CD automation, SEO strategy
              and enterprise-level technical support in fast-paced startup environments.
            </p>
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Skills</div>
              <h2>What I work with.</h2>
            </div>
            <div className="meta-row" style={{ flexDirection: "column", gap: 20 }}>
              {SKILL_GROUPS.map((g) => (
                <div key={g.k}>
                  <div className="k">{g.k}</div>
                  <div className="v">{g.v}</div>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Experience</div>
              <h2>Where I've worked.</h2>
            </div>
            {EXPERIENCE.map((item, i) => (
              <div className="xrow" key={item.org}>
                <div className="idx mono">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <div className="when mono">{item.when}</div>
                  <h3>{item.org}</h3>
                  <span className="role">{item.role}</span>
                  <ul className="pd-bullets" style={{ marginTop: 14 }}>
                    {item.bullets.map((b, j) => (
                      <li key={j}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Projects</div>
              <h2>Outside of work.</h2>
            </div>
            {PROJECTS.map((p, i) => (
              <div className="xrow" key={p.name}>
                <div className="idx mono">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.detail}</p>
                </div>
              </div>
            ))}
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Education</div>
              <h2>B.Tech, Computer Science.</h2>
            </div>
            <div className="xrow">
              <div className="idx mono">01</div>
              <div>
                <h3>Shri Shankaracharya Technical Campus (CSVTU)</h3>
                <span className="role">B.Tech, Computer Science -- 9.0 GPA -- 2024</span>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <Footer />
    </>
  );
}
