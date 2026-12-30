import type { Metadata } from "next";
import Link from "next/link";
import SceneBackground from "@/components/SceneBackground";
import SmoothScroll from "@/components/SmoothScroll";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Stack & tools",
  description: "The stack Amiya Soni builds with day to day, and what he's currently exploring.",
  alternates: { canonical: "/stack" },
};

const DAY_TO_DAY = [
  { k: "Frontend", v: "React, Next.js, TypeScript, JavaScript, Shopify Polaris, Svelte, HTML5, CSS3" },
  {
    k: "Backend",
    v: "Node.js, Express.js, GraphQL, REST APIs, JWT auth, Gadget, Python, Golang, FastAPI, Google Cloud Platform",
  },
  { k: "Data & analytics", v: "MongoDB, SQL, SQLite, PostgreSQL (via Supabase), Power BI" },
  { k: "DevOps & quality", v: "Git, CI/CD, Docker, Jest, Playwright, Sentry, DeepEval" },
  {
    k: "Platforms & systems",
    v: "Shopify (Liquid, Polaris, app ecosystem), Postmark, HeyMantle, JSON-LD / SEO tooling, multi-agent systems (MCP, A2A)",
  },
];

const EXPLORING = ["PyTorch", "Hugging Face", "LangChain", "Vector databases"];

export default function StackPage() {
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
              <span className="dot">●</span> Stack &amp; tools
            </div>
            <h1 className="title pd-title">What I actually build with.</h1>
            <p className="hero-sub">
              The production stack from {site.location.split(",")[0]} day to day, plus what I&apos;m
              currently picking up outside of work.
            </p>
          </RevealOnScroll>
        </section>

        <section className="wrap">
          <RevealOnScroll>
            <div className="shead">
              <div className="kicker">Day to day</div>
              <h2>Shipped with this, in production.</h2>
            </div>
            <div className="meta-row" style={{ flexDirection: "column", gap: 20 }}>
              {DAY_TO_DAY.map((g) => (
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
              <div className="kicker">Exploring</div>
              <h2>Picking up right now.</h2>
              <span className="tag">
                Not yet shipped in production -- learning these outside of work, not claiming hands-on
                experience here.
              </span>
            </div>
            <div className="pd-tags">
              {EXPLORING.map((t) => (
                <span key={t} className="pd-tag">
                  {t}
                </span>
              ))}
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <Footer />
    </>
  );
}
