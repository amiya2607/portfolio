"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { site } from "@/lib/site";

// Split "AMIYA" into ["A","M","I","Y","A"] etc. for a per-letter kinetic
// reveal -- the technique the reference site uses for its own name/word
// during its preloader, done here with this site's actual name instead of
// borrowed text, and in its existing chrome-gradient (.grad-text) look
// rather than a new visual language.
const [FIRST, LAST] = site.name.toUpperCase().split(" ");

/**
 * Full-screen cover shown on first paint, before anything else -- visible
 * by default from CSS alone (see .preloader in globals.css), so it is
 * already correct in the server-rendered HTML with no JS required to reach
 * that state (same FOUC-safety approach as Hero.tsx's .hero-grid). JS here
 * only ever animates the letters in, then dismisses the whole thing once
 * fonts have loaded and a minimum, intentional-feeling duration has
 * elapsed -- never the other way around.
 *
 * Scroll is locked for the few hundred ms this is up so GSAP's ScrollTrigger
 * (set up by Hero.tsx in the same tick) can't measure the page against a
 * scroll position the user changed while the cover was still opaque.
 */
export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const letters = Array.from(el.querySelectorAll<HTMLElement>(".pl-letter"));
    const counter = { v: 0 };

    const dismiss = () => {
      document.documentElement.style.overflow = prevOverflow;
      const tl = gsap.timeline({
        onComplete: () => {
          el.style.display = "none";
        },
      });
      if (reduced) {
        tl.to(el, { opacity: 0, duration: 0.25, ease: "power1.out" });
      } else {
        tl.to(letters, { yPercent: -115, opacity: 0, duration: 0.5, stagger: 0.015, ease: "power3.in" }, 0)
          .to(".pl-meta, .pl-bar", { opacity: 0, duration: 0.3 }, 0)
          .to(el, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 0.25);
      }
    };

    const MIN_VISIBLE = reduced ? 450 : 2000;
    const MAX_WAIT = 4000;
    const start = performance.now();
    const fontsReady: Promise<unknown> =
      "fonts" in document ? document.fonts.ready : Promise.resolve();

    let dismissed = false;
    const safeDismiss = () => {
      if (dismissed) return;
      dismissed = true;
      dismiss();
    };

    Promise.race([
      fontsReady,
      new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
    ]).then(() => {
      const elapsed = performance.now() - start;
      const wait = Math.max(0, MIN_VISIBLE - elapsed);
      setTimeout(safeDismiss, wait);
    });
    // Belt-and-braces: never let a stuck fonts.ready promise (or a very
    // slow connection) hold the whole site hostage behind an opaque cover.
    const hardStop = setTimeout(safeDismiss, MAX_WAIT + 400);

    if (reduced) {
      gsap.set(letters, { yPercent: 0, opacity: 1 });
      if (fillRef.current) gsap.set(fillRef.current, { scaleX: 1 });
      if (countRef.current) countRef.current.textContent = "100";
      return () => {
        clearTimeout(hardStop);
        document.documentElement.style.overflow = prevOverflow;
      };
    }

    gsap.set(letters, { yPercent: 115, opacity: 0 });
    if (fillRef.current) gsap.set(fillRef.current, { scaleX: 0, transformOrigin: "left center" });

    const tl = gsap.timeline({ delay: 0.15 });
    tl.to(letters, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.035, ease: "power3.out" }, 0);
    if (fillRef.current) {
      tl.to(fillRef.current, { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0.1);
    }
    tl.to(
      counter,
      {
        v: 100,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(2, "0");
        },
      },
      0.1,
    );

    return () => {
      clearTimeout(hardStop);
      document.documentElement.style.overflow = prevOverflow;
      tl.kill();
    };
  }, []);

  return (
    <div className="preloader" ref={ref} aria-hidden="true">
      <noscript>
        <style>{`.preloader { display: none !important; }`}</style>
      </noscript>
      <div className="preloader-inner">
        <div className="pl-row">
          {FIRST.split("").map((ch, i) => (
            <span className="pl-letter grad-text" key={`f${i}`}>
              {ch}
            </span>
          ))}
        </div>
        <div className="pl-row">
          {LAST.split("").map((ch, i) => (
            <span className="pl-letter grad-text" key={`l${i}`}>
              {ch}
            </span>
          ))}
        </div>
        <div className="pl-meta mono">
          <span>{site.role.toUpperCase()}</span>
          <span>
            <span ref={countRef}>00</span>
          </span>
        </div>
        <div className="pl-bar">
          <div className="pl-bar-fill" ref={fillRef} />
        </div>
      </div>
    </div>
  );
}
