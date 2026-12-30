"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function goTo(e: MouseEvent<HTMLAnchorElement>, id: string) {
    // Off the home page there's no matching section to scroll to here --
    // let the link do a real navigation to "/#id" instead of silently
    // doing nothing (or jumping to the top of whatever page we're on).
    if (!isHome) {
      setOpen(false);
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.1 });
    else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header>
        <Link
          href={isHome ? "#top" : "/"}
          className="brand"
          onClick={(e) => {
            setOpen(false);
            if (!isHome) return;
            e.preventDefault();
            if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.1 });
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <span className="brand-mark">AS</span>
          <span className="brand-text">Portfolio</span>
        </Link>
        <div className="status-line mono">
          <span className="blink">●</span>
          <span>Available for new roles</span>
          <span>·</span>
          <span>{clock}</span>
        </div>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <nav className={`nav-overlay${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="nav-main">
          <div className="nav-kicker">Menu</div>
          <ol>
            {LINKS.map((l) => (
              <li key={l.id}>
                <Link href={isHome ? `#${l.id}` : `/#${l.id}`} onClick={(e) => goTo(e, l.id)}>
                  <span className="nidx" aria-hidden="true" />
                  {l.label}
                </Link>
              </li>
            ))}
          </ol>
          <div className="nav-foot">
            <Link href="/resume" onClick={() => setOpen(false)}>
              Résumé
            </Link>
            <Link href="/stack" onClick={() => setOpen(false)}>
              Stack &amp; tools
            </Link>
            <a href={site.github} target="_blank" rel="noopener">
              GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
        <div className="nav-side">
          <div>
            <div className="k">Status</div>
            <div className="status mono">
              <span className="led" />
              Available for new roles
            </div>
          </div>
          <div>
            <div className="k">Based in</div>
            <div className="v">{site.location}</div>
          </div>
          <div>
            <div className="k">Open to</div>
            <div className="v">India · Dubai · Singapore · Europe · Remote</div>
          </div>
          <div>
            <div className="k">Get in touch</div>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
      </nav>
    </>
  );
}
