"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Lifts a technique straight from the reference site's "what we do" list: as
// you scroll, whichever row sits nearest the vertical center of the
// viewport gets a quiet highlight, so the list feels alive even though
// nothing is being clicked. Deliberately NOT GSAP/ScrollTrigger here --
// this only ever needs "which row is closest to center right now", which a
// plain rAF-throttled scroll listener answers directly and more simply
// than wiring up one ScrollTrigger per row.
export default function ServiceList({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const rows = Array.from(el.querySelectorAll<HTMLElement>(".srow"));
    if (!rows.length) return undefined;

    let ticking = false;
    let activeRow: HTMLElement | null = null;

    const update = () => {
      ticking = false;
      const viewportCenter = window.innerHeight / 2;
      let closest: HTMLElement | null = null;
      let closestDist = Infinity;
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        // Skip rows nowhere near the viewport at all -- cheap early-out,
        // and keeps a row from "winning" by default when the whole list
        // has scrolled off screen.
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const rowCenter = rect.top + rect.height / 2;
        const dist = Math.abs(rowCenter - viewportCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closest = row;
        }
      }
      if (closest !== activeRow) {
        activeRow?.classList.remove("is-active");
        closest?.classList.add("is-active");
        activeRow = closest;
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      activeRow?.classList.remove("is-active");
    };
  }, []);

  return (
    <ol className="slist" ref={ref}>
      {children}
    </ol>
  );
}
