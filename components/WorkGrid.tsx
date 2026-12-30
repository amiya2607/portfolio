import type { Project } from "@/lib/content";
import RevealOnScroll from "./RevealOnScroll";
import TiltCard from "./TiltCard";

export default function WorkGrid({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className="wrap">
      <RevealOnScroll>
        <div className="shead">
          <div className="kicker">Selected work</div>
          <h2>Things I&apos;ve built.</h2>
          <span className="tag">{projects.length} highlights, pulled from real work</span>
        </div>
      </RevealOnScroll>
      <RevealOnScroll stagger=".wcard">
        <div className="wgrid">
          {projects.map((p, i) => (
            <TiltCard key={p.slug} href={`/work/${p.slug}`} className={`wcard${p.featured ? " lg" : ""}`}>
              <span className="idx">
                {String(i + 1).padStart(2, "0")}
                {p.featured ? " — Featured" : ""}
              </span>
              <h3>{p.title}</h3>
              <p className="desc">{p.description}</p>
              <span className="wtag">{p.tags.join(" · ")}</span>
              <span className="arrow">→</span>
            </TiltCard>
          ))}
        </div>
      </RevealOnScroll>
    </section>
  );
}
