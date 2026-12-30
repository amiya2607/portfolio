import RevealOnScroll from "./RevealOnScroll";
import { site } from "@/lib/site";

export default function About() {
  return (
    <section id="about" className="wrap">
      <RevealOnScroll className="about">
        <div className="shead">
          <div className="kicker">About</div>
          <h2>Shipping production Shopify features, end to end.</h2>
        </div>
        <p>
          I&apos;m a full-stack developer comfortable across the whole stack —{" "}
          <strong>Shopify Liquid theming, React/Polaris UI, Node.js microservices via Gadget, and GraphQL/REST
          API design</strong> — with a focus on performance (Core Web Vitals, LCP) and on building internal
          tooling and data-driven dashboards that inform real product decisions.
        </p>
        <p>
          B.Tech in Computer Science from Shri Shankaracharya Technical Campus (CSVTU), 2024, with a 9.0 GPA.
          Currently at Videoselz (RealityShop), where I planned, built and led the launch of the product&apos;s
          first paid subscription plan solo — from pricing and billing architecture through to production.
        </p>
        <div className="meta-row">
          <div>
            <div className="k">Based in</div>
            <div className="v">{site.location}</div>
          </div>
          <div>
            <div className="k">Currently</div>
            <div className="v">Full‑Stack Developer @ Videoselz</div>
          </div>
          <div>
            <div className="k">Open to</div>
            <div className="v">India · Dubai · Singapore · Europe · Remote</div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
