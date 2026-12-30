"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/lib/site";
import PortraitParticles from "@/components/PortraitParticles";

// useLayoutEffect is what closes the SSR -> hydration flash (see below), but
// React logs a "does nothing on the server" warning if it's used in a
// component the server also renders -- harmless, but noisy. It's a no-op on
// the server either way, so fall back to useEffect there and skip the warning.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // Whether to swap the flat portrait image for the particle-field version.
  // Decided client-side (after mount) so reduced-motion / narrow-viewport
  // visitors keep the plain, static image with zero extra work.
  const [useParticles, setUseParticles] = useState(false);

  // useLayoutEffect, not useEffect: it runs synchronously after the DOM is
  // updated but before the browser paints, which is what lets the "grid
  // starts hidden" trick in globals.css work. useEffect runs *after* paint
  // -- on a fresh load that gap was long enough to show the fully-resolved,
  // un-animated hero (normal-size name, full-opacity photo) for one frame
  // before snapping backward into the animation's actual start pose.
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Below this width the giant kinetic word doesn't have room to do
    // anything interesting, and a scroll-pin on a short mobile viewport
    // (whose address bar resizes it) is more trouble than it's worth --
    // both get the same simple "settled" state as reduced-motion instead.
    const narrow = window.matchMedia("(max-width: 860px)").matches;
    setUseParticles(!reduced && !narrow);

    gsap.registerPlugin(ScrollTrigger);

    // Everything below runs inside a gsap.context() rather than being set
    // up and torn down by hand. Next's dev mode runs this effect twice in
    // a row (React Strict Mode: mount -> cleanup -> mount) to flush out
    // exactly this class of bug -- and it did: with a plain `tl.kill()` in
    // the cleanup, the *first* invocation's font-size tween left a stale
    // PropTween on the heading that silently absorbed the *second*
    // invocation's tween of the same property, so the headline's inline
    // font-size got set once on mount and then never moved again no
    // matter how far the page scrolled (opacity/transform tweens on the
    // other elements were unaffected -- only the plain CSS property
    // collided). ctx.revert() fully undoes every tween, timeline and
    // ScrollTrigger (pin included) created inside the context, so the
    // second invocation always starts from a genuinely clean slate.
    const ctx = gsap.context(() => {
      const kineticHeading = el.querySelector<HTMLElement>("h1.hero-kinetic");
      const portrait = el.querySelector<HTMLElement>(".hero-portrait-wrap");
      const revealTargets = el.querySelectorAll<HTMLElement>(".hero-reveal");
      const kickerEl = el.querySelector<HTMLElement>(".hero-kicker");

      // The kinetic headline's resting font-size, read from its own CSS
      // clamp() rather than hardcoded, so the oversized->resolved animation
      // still respects the responsive sizing defined in globals.css.
      const cssRestingSize = kineticHeading ? parseFloat(getComputedStyle(kineticHeading).fontSize) : 0;
      // The clamp()'d CSS size (up to 148px) assumes the full name fits on
      // one nowrap line inside the text column -- true on a narrow column,
      // false on a wide one. Measured live: at a 1536px window the column
      // is ~649px wide but "Amiya Soni" at 148px renders ~1011px wide, so
      // the heading was *already* overlapping the portrait at its plain
      // resting size, with no animation involved at all. The oversized-
      // intro clamp added earlier only capped the 1.6x *peak*, floored at
      // this same resting size -- so once the resting size itself didn't
      // fit, that floor silently defeated the clamp and the overlap kept
      // happening exactly as reported. Fixing this means the resting size
      // itself has to yield to the column, not just the oversized peak.
      let restingSize = cssRestingSize;
      const copyEl = el.querySelector<HTMLElement>(".hero-copy");
      if (kineticHeading && cssRestingSize && copyEl) {
        const cs = getComputedStyle(kineticHeading);
        const leftOffset = kineticHeading.getBoundingClientRect().left;
        const copyRight = copyEl.getBoundingClientRect().right;
        const availableWidth = copyRight - leftOffset - 8;
        const text = kineticHeading.textContent || "";
        const canvas = document.createElement("canvas");
        const measureCtx = canvas.getContext("2d");
        if (measureCtx && text && availableWidth > 0) {
          measureCtx.font = `${cs.fontWeight} ${cssRestingSize}px ${cs.fontFamily}`;
          const measured = measureCtx.measureText(text).width;
          if (measured > availableWidth) {
            restingSize = cssRestingSize * (availableWidth / measured);
          }
        }
      }

      if (reduced || narrow) {
        gsap.set(kickerEl, { opacity: 1, y: 0 });
        if (kineticHeading) gsap.set(kineticHeading, { fontSize: restingSize + "px" });
        gsap.set(portrait, { opacity: 1, scale: 1, y: 0 });
        gsap.set(revealTargets, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(kickerEl, { opacity: 0, y: 18 });
      // Animated via font-size, not transform:scale. A scaled, gradient
      // (background-clip:text) heading loses fidelity in Chromium the
      // farther a glyph sits from the transform-origin -- it's the same
      // rendering bug that detached the "i" dot, just showing up here as
      // the tail of the name visibly fading out. Real font-size has none
      // of that: no transform on the gradient element at all.
      //
      // But a real font-size has a real layout width, and body has
      // overflow-x:hidden (keeps decorative/background elements from adding
      // a horizontal scrollbar) -- so on a wide window the naive 1.6x
      // multiplier can genuinely be wider than the viewport and get hard
      // clipped at the right edge, no fade, just gone. Measure the actual
      // text run at that size and dial the multiplier back if it would
      // overflow, instead of hardcoding a fixed scale.
      //
      // Critically, the limit here is the *text column's own* right edge
      // (.hero-copy), not window.innerWidth. The hero is a two-column grid
      // (copy | portrait) -- capping only against the full viewport let the
      // oversized heading grow wide enough to cross the gap and sit on top
      // of the portrait column, which is the exact "my name is on top of my
      // face" bug reported twice now. Measuring against the column that
      // actually contains the heading keeps it inside its own lane at every
      // viewport width, however wide the window gets.
      // restingSize is already column-safe at this point (see above), so
      // the Math.max floor below is now doing its intended job -- stopping
      // the intro from shrinking *smaller* than the settled state -- rather
      // than accidentally defeating the whole clamp, as it did when
      // restingSize itself could still overflow.
      let oversizedSize = restingSize * 1.6;
      if (kineticHeading && restingSize && copyEl) {
        const cs = getComputedStyle(kineticHeading);
        const leftOffset = kineticHeading.getBoundingClientRect().left;
        const copyRight = copyEl.getBoundingClientRect().right;
        const availableWidth = copyRight - leftOffset - 8; // small safety margin, stays inside the column
        const text = kineticHeading.textContent || "";
        const canvas = document.createElement("canvas");
        const measureCtx = canvas.getContext("2d");
        if (measureCtx && text && availableWidth > 0) {
          measureCtx.font = `${cs.fontWeight} ${oversizedSize}px ${cs.fontFamily}`;
          const measured = measureCtx.measureText(text).width;
          if (measured > availableWidth) {
            oversizedSize = Math.max(restingSize, oversizedSize * (availableWidth / measured));
          }
        }
      }
      if (kineticHeading) gsap.set(kineticHeading, { fontSize: oversizedSize + "px" });
      gsap.set(portrait, { opacity: 0, scale: 0.86, y: 50 });
      gsap.set(revealTargets, { opacity: 0, y: 22 });

      const intro = gsap.timeline({ delay: 0.1 });
      intro.to(kickerEl, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" });

      // Pinned, scrubbed resolve: the giant name shrinks into place while the
      // portrait and supporting copy settle in, all tied directly to scroll
      // position rather than time, mirroring the reference site's kinetic
      // pinned headline.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          // A function (not a plain string) so it's re-measured against the
          // current viewport on resize/refresh rather than fixed at mount.
          end: () => "+=" + window.innerHeight * 0.9,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      });
      if (kineticHeading) tl.to(kineticHeading, { fontSize: restingSize + "px", ease: "none" }, 0);
      tl.to(portrait, { opacity: 1, scale: 1, y: 0, ease: "none" }, 0.05)
        .to(revealTargets, { opacity: 1, y: 0, stagger: 0.08, ease: "none" }, 0.45);
    }, el);

    // Everything above has now been posed (whichever branch ran). Reveal
    // the grid in this same synchronous pass -- still before paint -- so
    // the very first frame anyone sees is already correct, never the raw
    // unstyled one.
    const grid = el.querySelector<HTMLElement>(".hero-grid");
    if (grid) grid.style.opacity = "1";

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="kicker hero-kicker">
            <span className="dot">●</span> Full&#8209;stack developer — {site.location}
          </div>
          <div className="hero-kinetic-wrap">
            <h1 className="hero-kinetic grad-text">{site.name}</h1>
          </div>
          <p className="hero-role hero-reveal">
            <b>Full-stack engineer</b> who ships end to end.
          </p>
          <p className="hero-sub hero-reveal">
            I build and scale production features across <b>React, TypeScript, Node.js</b> and the Shopify app
            ecosystem — owning initiatives from architecture through launch, including a revenue-generating
            subscription product I built and shipped solo.
          </p>
          <div className="hero-links hero-reveal">
            <a href="#work" className="pill solid">
              Selected work
            </a>
            <a href="/resume.pdf" className="pill" download>
              Download resume
            </a>
            <a href="#contact" className="pill">
              Say hello
            </a>
          </div>
        </div>
        <div className="hero-portrait-wrap">
          <Image
            src="/portrait.png"
            alt={`Illustrated portrait of ${site.name}`}
            fill
            priority
            sizes="(max-width: 860px) 70vw, 36vw"
            style={{
              objectFit: "contain",
              objectPosition: "center bottom",
              opacity: useParticles ? 0 : 1,
              transition: "opacity .3s",
            }}
          />
          {useParticles && (
            <PortraitParticles src="/portrait.png" alt={`Illustrated portrait of ${site.name}`} />
          )}
        </div>
      </div>
    </section>
  );
}
