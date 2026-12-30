import type { ExperienceItem } from "@/lib/content";
import RevealOnScroll from "./RevealOnScroll";

export default function Experience({ items }: { items: ExperienceItem[] }) {
  return (
    <section id="experience" className="wrap">
      <RevealOnScroll>
        <div className="shead">
          <div className="kicker">Experience</div>
          <h2>A brief log.</h2>
        </div>
        {items.map((item, i) => (
          <div className="xrow" key={`${item.org}-${item.when}`}>
            <div className="idx mono">{String(i + 1).padStart(2, "0")}</div>
            <div>
              <div className="when mono">{item.when}</div>
              <h3>{item.org}</h3>
              <span className="role">{item.role}</span>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </RevealOnScroll>
    </section>
  );
}
