"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function RevealOnScroll({
  children,
  className,
  style,
  stagger,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  // Optional CSS selector (e.g. ".wcard") for direct descendants to fade
  // in one-by-one instead of revealing the whole block as one unit.
  stagger?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = stagger ? Array.from(el.querySelectorAll<HTMLElement>(stagger)) : [el];
    if (reduced) {
      gsap.set(items, { opacity: 1, y: 0 });
      return undefined;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (stagger) gsap.set(items, { opacity: 0, y: 22 });
    const tween = gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      ease: "power3.out",
      stagger: stagger ? 0.08 : 0,
      scrollTrigger: { trigger: el, start: "top 90%" },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [stagger]);

  return (
    <div ref={ref} className={`${stagger ? "" : "reveal"}${className ? ` ${className}` : ""}`} style={style}>
      {children}
    </div>
  );
}
