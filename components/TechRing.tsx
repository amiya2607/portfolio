import type { SkillItem } from "@/lib/content";
import RevealOnScroll from "./RevealOnScroll";

export default function TechRing({ skills }: { skills: SkillItem[] }) {
  // Three independently-scrolling rows instead of one -- a single long
  // row either crawls past too slowly to read or has to move fast enough
  // that nothing holds still long enough to register. Splitting round-robin
  // (not by thirds) spreads frontend/backend/data/devops pills evenly
  // across every row rather than clustering one category per row.
  // Every row uses the exact same pill size/weight/opacity -- only the
  // speed and direction differ row-to-row -- so the three rows read as
  // one consistent system in motion, not three different tile styles.
  const rows: SkillItem[][] = [[], [], []];
  skills.forEach((s, i) => rows[i % 3].push(s));

  const ROW_CONFIG = [
    { duration: 46, reverse: false },
    { duration: 38, reverse: true },
    { duration: 52, reverse: false },
  ];

  return (
    <section className="ring-section">
      <RevealOnScroll className="wrap">
        <div className="kicker" style={{ justifyContent: "center" }}>
          Stack
        </div>
      </RevealOnScroll>
      {/* Each animated row repeats its list to loop seamlessly, which would
          read out every name twice (three times over, across rows) to a
          screen reader -- hide the whole marquee as decorative and give the
          real, deduplicated content once, plainly, right after. */}
      <div className="marquee-stack" aria-hidden="true">
        {rows.map((row, i) => {
          const cfg = ROW_CONFIG[i];
          const loop = [...row, ...row];
          return (
            <div className="marquee" key={i}>
              <div
                className={`marquee-track${cfg.reverse ? " reverse" : ""}`}
                style={{ animationDuration: `${cfg.duration}s` }}
              >
                {loop.map((s, j) => (
                  <span key={`${s.name}-${j}`} className="marquee-pill">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only">{skills.map((s) => s.name).join(", ")}</p>
    </section>
  );
}
