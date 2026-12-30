"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Resting position (where the particle "belongs", sampled from the image).
  tx: number;
  ty: number;
  // Current rendered position (eases toward the target, then idles around it).
  x: number;
  y: number;
  // Start position for the assemble-in animation.
  sx: number;
  sy: number;
  r: number;
  g: number;
  b: number;
  a: number;
  size: number;
  // Per-particle randomness so the field doesn't move in lockstep.
  delay: number;
  phaseX: number;
  phaseY: number;
  phaseA: number;
};

/**
 * Renders /portrait.png as a field of dust-like particles sampled from the
 * image's own pixels (position + color), instead of a flat <img>. On mount
 * the particles fly in from scattered start points and settle into the
 * portrait's silhouette; once settled they idle with a soft twinkle and
 * nudge away from the cursor. Colors come straight from the source image
 * (already recolored to the site's chrome gradient), so no extra gradient
 * math is needed here.
 *
 * Caller is expected to only mount this when motion is appropriate
 * (prefers-reduced-motion / narrow-viewport fallbacks stay on next/image).
 */
export default function PortraitParticles({ src, alt }: { src: string; alt: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let raf = 0;
    let startTime = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: -9999, y: -9999, active: false };

    const img = new Image();
    img.decoding = "async";
    let cancelled = false;

    function buildParticles() {
      const rect = container!.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = width + "px";
      canvas!.style.height = height + "px";
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample the image at a resolution fine enough to actually read facial
      // detail (eyes, hairline, jaw) rather than a coarse dot-matrix blob.
      // The source (/portrait.png) is 1440x1758, so there's real detail to
      // recover here -- the previous width/5 divisor was leaving most of it
      // on the table (roughly 90-100 columns for a typical hero width, i.e.
      // ~5px per sample). width/3.3 is a deliberately measured step up, not
      // the largest jump possible: an earlier pass at width/2.6 roughly
      // quadrupled the particle count and measured ~30fps in real Chrome
      // (a plain page in the same environment holds ~56fps), because every
      // particle needs its own fillStyle string (per-particle color, unlike
      // a single-color system) and that cost scales directly with count.
      // That per-particle fillRect cost is exactly what the Path2D-bucketed
      // render loop below replaced it with (one fillStyle+fill() per color
      // bucket, not per particle) -- so density can go meaningfully higher
      // than the original 2x pass without reintroducing that regression.
      // Re-verified live after raising this: still holding well above 30fps
      // with the Three.js background running at the same time.
      const cols = Math.min(230, Math.max(95, Math.round(width / 2.15)));
      const scale = cols / img.naturalWidth;
      const rows = Math.max(1, Math.round(img.naturalHeight * scale));

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      // Map the sampled grid onto the container, preserving aspect ratio
      // and anchoring to the bottom (matches the previous object-fit:
      // contain / object-position: center bottom placement).
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = width / height;
      let drawW: number, drawH: number;
      if (imgAspect > boxAspect) {
        drawW = width;
        drawH = width / imgAspect;
      } else {
        drawH = height;
        drawW = height * imgAspect;
      }
      const offsetX = (width - drawW) / 2;
      const offsetY = height - drawH; // bottom-anchored

      const next: Particle[] = [];
      const step = 1; // every sampled cell (already capped via `cols`)
      for (let yy = 0; yy < rows; yy += step) {
        for (let xx = 0; xx < cols; xx += step) {
          const i = (yy * cols + xx) * 4;
          const a = data[i + 3];
          if (a < 40) continue;
          const tx = offsetX + (xx / cols) * drawW;
          const ty = offsetY + (yy / rows) * drawH;
          const scatterR = 90 + Math.random() * 160;
          const angle = Math.random() * Math.PI * 2;
          next.push({
            tx,
            ty,
            x: tx,
            y: ty,
            sx: tx + Math.cos(angle) * scatterR,
            sy: ty + Math.sin(angle) * scatterR - 40,
            r: data[i],
            g: data[i + 1],
            b: data[i + 2],
            a: a / 255,
            // Smaller again now that density is up further: same-size dots
            // at this sampling rate would overlap into a blurred wash
            // rather than reading as finer detail.
            size: 0.85 + Math.random() * 0.85,
            delay: Math.random() * 0.5,
            phaseX: Math.random() * Math.PI * 2,
            phaseY: Math.random() * Math.PI * 2,
            phaseA: Math.random() * Math.PI * 2,
          });
        }
      }
      // Hard safety net: a very large/tall container (ultra-wide monitor,
      // future layout change) could otherwise push per-frame fillRect calls
      // high enough to visibly drop frames. Thin uniformly at random rather
      // than cropping, so the silhouette stays intact either way.
      const HARD_CAP = 30000;
      if (next.length > HARD_CAP) {
        for (let i = next.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
        next.length = HARD_CAP;
      }
      particles = next;
      startTime = performance.now();
    }

    function onPointerMove(e: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }
    function onPointerLeave() {
      pointer.active = false;
    }

    const ASSEMBLE_DUR = 1.1;
    const REPEL_RADIUS = 64;

    // At the particle counts needed for real facial detail (see buildParticles
    // above), the naive "fillStyle = `rgba(...)`; fillRect(...)" per particle
    // was the actual bottleneck -- not the per-particle math, but one state
    // change + one draw submission per particle, every frame. Measured in
    // real Chrome: ~39fps combined with the background running too, vs ~50fps
    // with this canvas disabled entirely (a plain page in the same
    // environment holds ~56fps), so this loop alone was costing roughly
    // 10fps. Colors here are already a narrow, recolored-to-chrome-gradient
    // palette (the portrait is near-monochrome), and alpha only needs ~20
    // perceptible steps for a dust-sized speck -- so quantizing both and
    // batching same-bucket particles into one shared Path2D turns thousands
    // of individual draw calls into a few dozen, at a visually identical
    // result (each particle still renders at its own precise, antialiased
    // sub-pixel position via ctx.rect() -- only the *bucketed* fillStyle is
    // an approximation, and dust this small doesn't show the difference).
    const buckets = new Map<string, { r: number; g: number; b: number; a: number; path: Path2D }>();

    function frame(now: number) {
      // Matches SceneBackground's own visibilitychange pause -- no sense
      // paying this loop's cost in a backgrounded tab.
      if (document.hidden) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const t = (now - startTime) / 1000;
      ctx!.clearRect(0, 0, width, height);
      buckets.clear();
      for (const p of particles) {
        // Assemble progress, eased, staggered per-particle.
        const local = Math.min(1, Math.max(0, (t - p.delay) / ASSEMBLE_DUR));
        const eased = 1 - Math.pow(1 - local, 3);
        let baseX = p.sx + (p.tx - p.sx) * eased;
        let baseY = p.sy + (p.ty - p.sy) * eased;

        // Idle shimmer once mostly assembled.
        const idle = eased;
        baseX += Math.sin(t * 0.9 + p.phaseX) * 1.4 * idle;
        baseY += Math.cos(t * 1.1 + p.phaseY) * 1.4 * idle;

        // Gentle repel from the cursor.
        if (pointer.active) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < REPEL_RADIUS && dist > 0.01) {
            const force = (1 - dist / REPEL_RADIUS) * 16;
            baseX += (dx / dist) * force;
            baseY += (dy / dist) * force;
          }
        }

        const twinkle = 0.75 + 0.25 * Math.sin(t * 1.6 + p.phaseA);
        const alpha = p.a * eased * twinkle;
        if (alpha <= 0.01) continue;
        const s = p.size * (0.85 + 0.15 * twinkle);

        // 20 alpha steps and ~13 levels/channel (rounded to a multiple of
        // 20) -- coarse enough to collapse thousands of near-duplicate
        // particles into a few dozen buckets, fine enough that no banding
        // is visible on dust this size.
        const aBucket = Math.round(alpha * 19);
        const rBucket = Math.round(p.r / 20) * 20;
        const gBucket = Math.round(p.g / 20) * 20;
        const bBucket = Math.round(p.b / 20) * 20;
        const key = `${rBucket}_${gBucket}_${bBucket}_${aBucket}`;
        let bucket = buckets.get(key);
        if (!bucket) {
          bucket = { r: rBucket, g: gBucket, b: bBucket, a: aBucket / 19, path: new Path2D() };
          buckets.set(key, bucket);
        }
        bucket.path.rect(baseX - s / 2, baseY - s / 2, s, s);
      }
      for (const bucket of buckets.values()) {
        ctx!.fillStyle = `rgba(${bucket.r},${bucket.g},${bucket.b},${bucket.a})`;
        ctx!.fill(bucket.path);
      }
      raf = requestAnimationFrame(frame);
    }

    let resizeTimer: ReturnType<typeof setTimeout>;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!cancelled) buildParticles();
      }, 250);
    }

    img.onload = () => {
      if (cancelled) return;
      buildParticles();
      raf = requestAnimationFrame(frame);
      window.addEventListener("resize", onResize);
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerleave", onPointerLeave);
    };
    img.src = src;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [src]);

  return (
    <div ref={containerRef} role="img" aria-label={alt} style={{ position: "absolute", inset: 0 }}>
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}
