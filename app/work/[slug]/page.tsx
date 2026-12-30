import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SceneBackground from "@/components/SceneBackground";
import SmoothScroll from "@/components/SmoothScroll";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";
import { getProjects } from "@/lib/content";
import { site } from "@/lib/site";

// Re-check Supabase-backed content hourly, same as the home page, so
// content-table edits show up without a redeploy.
export const revalidate = 3600;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${site.name}`,
      description: project.description,
      url: `${site.url}/work/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary",
      title: `${project.title} — ${site.name}`,
      description: project.description,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projects = await getProjects();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const project = projects[idx];
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    about: project.tags,
    url: `${site.url}/work/${project.slug}`,
    author: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SmoothScroll />
      <SceneBackground />
      <div className="grain" aria-hidden="true" />

      <SiteNav />

      <main id="main" tabIndex={-1}>
        <section className="hero wrap pd-hero">
          <RevealOnScroll>
            <Link href="/#work" className="pd-back">
              ← Selected work
            </Link>
            <div className="kicker" style={{ marginTop: 26 }}>
              <span className="dot">●</span>
              {String(idx + 1).padStart(2, "0")} {project.featured ? "— Featured" : ""}
            </div>
            <h1 className="title pd-title">{project.title}</h1>
            <p className="hero-sub">{project.description}</p>
            <div className="pd-tags">
              {project.tags.map((t) => (
                <span key={t} className="pd-tag">
                  {t}
                </span>
              ))}
            </div>
            {project.url && (
              <div className="hero-links">
                <a href={project.url} target="_blank" rel="noopener" className="pill solid">
                  {project.url.includes("github.com") ? "View on GitHub" : "Visit live"} ↗
                </a>
              </div>
            )}
          </RevealOnScroll>
        </section>

        {project.detail.length > 0 && (
          <section className="wrap">
            <RevealOnScroll>
              <div className="shead">
                <div className="kicker">The work</div>
                <h2>What I actually did.</h2>
              </div>
              <ul className="pd-bullets">
                {project.detail.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </RevealOnScroll>
          </section>
        )}

        <section className="wrap pd-pager">
          <RevealOnScroll>
            <div className="pd-pager-row">
              <Link href={`/work/${prev.slug}`} className="pd-pager-link">
                <span className="k">Previous</span>
                <span className="v">{prev.title}</span>
              </Link>
              <Link href={`/work/${next.slug}`} className="pd-pager-link right">
                <span className="k">Next</span>
                <span className="v">{next.title}</span>
              </Link>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <Footer />
    </>
  );
}
