import RevealOnScroll from "./RevealOnScroll";
import ServiceList from "./ServiceList";

type Service = {
  title: string;
  description: string;
};

// Drawn directly from what's already stated elsewhere on the site (About,
// impact stats) -- a numbered "what I do" list, not a separate claim about
// capabilities, so it stays honest rather than inventing a services menu.
const SERVICES: Service[] = [
  {
    title: "Shopify app development",
    description:
      "End-to-end Shopify apps -- Liquid theming, embedded React/Polaris UI, and Node.js microservices built on Gadget.",
  },
  {
    title: "API & backend architecture",
    description: "GraphQL and REST API design for production integrations, built to hold up at real merchant scale.",
  },
  {
    title: "Performance engineering",
    description:
      "Core Web Vitals and LCP-focused optimization work that shipped roughly 70% faster deploys in production.",
  },
  {
    title: "Product & billing systems",
    description:
      "Planned, built and led a solo launch of a subscription product -- pricing, billing architecture, through to production.",
  },
];

export default function Services() {
  return (
    <section id="services" className="wrap">
      <RevealOnScroll>
        <div className="shead">
          <div className="kicker">What I do</div>
          <h2>Where I actually help.</h2>
        </div>
      </RevealOnScroll>
      <RevealOnScroll stagger=".srow">
        <ServiceList>
          {SERVICES.map((s, i) => (
            <li key={s.title}>
              <div className="srow">
                <span className="sidx mono">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </div>
                <span className="sarrow">↗</span>
              </div>
            </li>
          ))}
        </ServiceList>
      </RevealOnScroll>
    </section>
  );
}
