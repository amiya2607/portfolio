import RevealOnScroll from "./RevealOnScroll";

// Every figure here is lifted straight from the resume / case-study detail
// already shown on /work/cicd-automation and in the Experience section --
// nothing new is being claimed, this just surfaces it earlier for anyone
// skimming the homepage.
const STATS = [
  { value: "70%", label: "Faster deploys", detail: "CI/CD automation, nightly jobs" },
  { value: "85%", label: "Less manual work", detail: "Reconciliation scripts replacing by-hand ops" },
  { value: "40%", label: "More organic traffic", detail: "Structured data, Core Web Vitals work" },
  { value: "Solo", label: "Subscription launch", detail: "Pricing, billing architecture to production" },
];

export default function ImpactStats() {
  return (
    <section className="wrap impact-section">
      <RevealOnScroll className="impact-row" stagger=".impact-card">
        {STATS.map((s) => (
          <div className="impact-card" key={s.label}>
            <div className="impact-value">{s.value}</div>
            <div className="impact-label">{s.label}</div>
            <div className="impact-detail">{s.detail}</div>
          </div>
        ))}
      </RevealOnScroll>
    </section>
  );
}
