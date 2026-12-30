"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Full-bleed, fixed background: a single GPU-driven particle field whose
 * motion comes from curl noise (a divergence-free flow built from a 3D
 * simplex noise field) evaluated per-vertex in the vertex shader. Unlike a
 * CPU-animated point cloud, every particle's position is recomputed on the
 * GPU each frame from its own fixed seed + the current time, so a large
 * count (several thousand) costs almost nothing extra: there's no JS loop
 * over particles at all, just one draw call.
 *
 * Deliberately has no EffectComposer / bloom pass -- a from-scratch build
 * after an earlier scene's composer + clear-color pipeline turned out to
 * double-encode the clear color. Rendering straight with renderer.render()
 * sidesteps that whole class of bug, and additive-blended sprite points
 * give a soft glow on their own without any post-processing.
 */
export default function SceneBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frameId = 0;
    let disposed = false;

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setClearColor(0x0a0a0a, 1);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0a0a0a, 0.045);

      const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 60);
      camera.position.set(0, 0, 9.5);
      camera.lookAt(0, 0, 0);

      // Soft radial-gradient sprite -- gentle glow falloff per point
      // instead of a hard square, with no shader-side cost.
      function makeSprite() {
        const size = 128;
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const ctx = c.getContext("2d")!;
        const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.35, "rgba(255,255,255,.55)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      }
      const sprite = makeSprite();

      // Classic Ashima Arts 3D simplex noise (public domain), plus a curl
      // built from it via the standard finite-difference trick: taking the
      // "rotated gradient" of a scalar noise field gives a divergence-free
      // vector field, which is what makes the flow look like smoke/current
      // rather than particles just jittering in place.
      const NOISE_GLSL = `
        vec3 mod289(vec3 x){return x - floor(x/289.0)*289.0;}
        vec4 mod289(vec4 x){return x - floor(x/289.0)*289.0;}
        vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}
        float snoise(vec3 v){
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0,0.5,1.0,2.0);
          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;
          i = mod289(i);
          vec4 p = permute(permute(permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0))
                  + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                  + i.x + vec4(0.0, i1.x, i2.x, 1.0));
          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);
          vec4 x = x_ * ns.x + ns.yyyy;
          vec4 y = y_ * ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);
          vec4 s0 = floor(b0) * 2.0 + 1.0;
          vec4 s1 = floor(b1) * 2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
          p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }
        vec3 curl(vec3 p){
          float e = 0.12;
          float n1 = snoise(vec3(p.x, p.y + e, p.z));
          float n2 = snoise(vec3(p.x, p.y - e, p.z));
          float n3 = snoise(vec3(p.x + e, p.y, p.z));
          float n4 = snoise(vec3(p.x - e, p.y, p.z));
          float n5 = snoise(vec3(p.x, p.y, p.z + e));
          float n6 = snoise(vec3(p.x, p.y, p.z - e));
          float x = n1 - n2 - (n5 - n6);
          float y = n5 - n6 - (n3 - n4);
          float z = n3 - n4 - (n1 - n2);
          return normalize(vec3(x, y, z) + 1e-5);
        }
      `;

      function makeField(count: number, spread: number, size: number, brightness: number, freq: number, amp: number, parallax: number) {
        const basePos = new Float32Array(count * 3);
        const color = new Float32Array(count * 3);
        const seed = new Float32Array(count);
        const sizeAttr = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          // A flattened sphere-ish distribution reads better than a cube --
          // fewer particles wasted out in the corners of the frustum.
          const r = spread * Math.cbrt(Math.random());
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          basePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          basePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.62;
          basePos[i * 3 + 2] = r * Math.cos(phi) * 0.8;
          const b = brightness * (0.5 + Math.random() * 0.5);
          // A per-particle warm<->cool bias instead of flat near-white --
          // pure grey read as flat/generic against the dark field. Still
          // monochrome at heart (no hue swings), just a subtle temperature
          // split across the field for some visual depth.
          const warmth = Math.random();
          color[i * 3] = b * (0.93 + warmth * 0.1);
          color[i * 3 + 1] = b * 0.98;
          color[i * 3 + 2] = b * (1.04 - warmth * 0.1);
          seed[i] = Math.random() * 1000;
          sizeAttr[i] = size * (0.55 + Math.random() * 0.9);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(basePos, 3));
        geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
        geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
        geo.setAttribute("aSize", new THREE.BufferAttribute(sizeAttr, 1));

        const material = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.6) },
            uMouse: { value: new THREE.Vector2(0, 0) },
            uFreq: { value: freq },
            uAmp: { value: amp },
            uParallax: { value: parallax },
            uSprite: { value: sprite },
          },
          vertexShader: `
            attribute float aSize;
            attribute vec3 aColor;
            attribute float aSeed;
            uniform float uTime;
            uniform float uPixelRatio;
            uniform vec2 uMouse;
            uniform float uFreq;
            uniform float uAmp;
            uniform float uParallax;
            varying vec3 vColor;
            varying float vAlpha;
            ${NOISE_GLSL}
            void main(){
              vColor = aColor;
              vec3 pos = position;
              vec3 flowPos = pos * uFreq + vec3(0.0, 0.0, uTime * 0.045) + aSeed;
              vec3 flow = curl(flowPos);
              pos += flow * uAmp;
              pos.x += uMouse.x * uParallax;
              pos.y += -uMouse.y * uParallax * 0.7;
              vec4 mv = modelViewMatrix * vec4(pos, 1.0);
              gl_Position = projectionMatrix * mv;
              float dist = -mv.z;
              gl_PointSize = aSize * uPixelRatio * (300.0 / max(dist, 0.1));
              vAlpha = clamp(1.25 - dist / 15.0, 0.08, 1.0);
            }
          `,
          fragmentShader: `
            precision mediump float;
            varying vec3 vColor;
            varying float vAlpha;
            uniform sampler2D uSprite;
            void main(){
              vec4 tex = texture2D(uSprite, gl_PointCoord);
              if (tex.a < 0.02) discard;
              gl_FragColor = vec4(vColor, tex.a * vAlpha);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        const points = new THREE.Points(geo, material);
        return { points, material, geo };
      }

      const group = new THREE.Group();
      scene.add(group);

      // Two depth passes of the same flow field: a large, dim, slow-moving
      // backdrop and a sparser, brighter, faster foreground pass with more
      // cursor parallax -- gives the single system a sense of real depth
      // without a third draw call's worth of complexity.
      // Brightness raised and counts nudged up (modestly -- a larger first
      // pass measured real frame-rate cost stacked on top of the portrait
      // particle system running at the same time, see PortraitParticles.tsx)
      // from the original pass: with the hero's own background now letting
      // this show through (see .hero in globals.css), the field needed to
      // read as present behind large on-brand text, not just as a faint
      // texture glimpsed after scrolling past the hero.
      const back = makeField(4800, 7.5, 0.07, 0.52, 0.22, 1.1, 0.25);
      const front = makeField(1650, 5, 0.12, 1.0, 0.3, 1.6, 0.55);
      group.add(back.points, front.points);
      const fields = [back, front];

      // Soft, slow-drifting glow discs well behind the dust field -- plain
      // point-dust on flat black reads as sparse/generic ("cheap") at any
      // density; a little ambient atmosphere behind it is what actually
      // sells depth. Same additive sprite texture as the particles, just
      // scaled up hugely and barely-there in opacity, so it reads as soft
      // light pooling rather than a visible shape.
      const glowMat = (opacity: number, r: number, g: number, b: number) =>
        new THREE.SpriteMaterial({
          map: sprite,
          transparent: true,
          opacity,
          color: new THREE.Color(r, g, b),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          // SpriteMaterial defaults fog:true, and scene.fog (an ExpSquared
          // fog, added for the curl-noise fields' own depth cueing) mixes
          // anything placed this far back toward the near-black fog color
          // before it ever reaches additive blending -- that's why the
          // first two passes at this looked like nothing had changed:
          // the color was real, it was just being faded to ~15-30% of
          // itself by fog before compositing. These sprites are meant to
          // glow regardless of simulated distance, so they opt out of fog
          // entirely rather than fight it with ever-higher opacity.
          fog: false,
        });
      // A first pass tinted this near-white (barely off the dust's own
      // color) at low opacity -- against JPEG compression and a frame
      // already full of near-white dust, that reads as "slightly less
      // black," not as a nebula. Real color (a cool blue-violet pool and a
      // warm amber one, kept soft/diffuse rather than saturated) is what
      // actually registers as atmosphere instead of more dust, while
      // staying restrained enough not to fight the monochrome type.
      const glows = [
        { sprite: new THREE.Sprite(glowMat(0.13, 0.25, 0.32, 0.95)), pos: new THREE.Vector3(-4.5, 1.5, -14), scale: 22, speed: 0.06 },
        { sprite: new THREE.Sprite(glowMat(0.12, 0.95, 0.55, 0.28)), pos: new THREE.Vector3(4, -1.5, -17), scale: 26, speed: 0.045 },
        { sprite: new THREE.Sprite(glowMat(0.08, 0.55, 0.35, 0.85)), pos: new THREE.Vector3(0.5, 2.5, -20), scale: 19, speed: 0.08 },
      ];
      for (const g of glows) {
        g.sprite.position.copy(g.pos);
        g.sprite.scale.setScalar(g.scale);
        group.add(g.sprite);
      }

      function resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
      resize();
      window.addEventListener("resize", resize);

      const mouseT = { x: 0, y: 0 };
      const mouse = { x: 0, y: 0 };
      function onMouseMove(e: MouseEvent) {
        mouseT.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseT.y = (e.clientY / window.innerHeight) * 2 - 1;
      }
      window.addEventListener("mousemove", onMouseMove, { passive: true });

      function scrollProgress() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      }

      let paused = document.hidden;
      function onVisibility() {
        paused = document.hidden;
      }
      document.addEventListener("visibilitychange", onVisibility);

      const clock = new THREE.Clock();
      let simTime = 0;
      let autoAngle = 0;

      function animate() {
        frameId = requestAnimationFrame(animate);
        if (paused || disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const speedMul = reduced ? 0.1 : 1;

        simTime += dt * speedMul;
        mouse.x += (mouseT.x - mouse.x) * 0.05;
        mouse.y += (mouseT.y - mouse.y) * 0.05;

        autoAngle += dt * 0.02 * speedMul;
        const sp = scrollProgress();

        group.rotation.y = autoAngle + sp * 0.4;
        group.rotation.x = Math.sin(sp * Math.PI) * 0.05;
        group.position.y = -sp * 1.0;

        for (const f of fields) {
          (f.material.uniforms.uTime.value as number) = simTime;
          (f.material.uniforms.uMouse.value as THREE.Vector2).set(mouse.x, mouse.y);
        }
        for (const g of glows) {
          g.sprite.position.x = g.pos.x + Math.sin(simTime * g.speed) * 1.8;
          g.sprite.position.y = g.pos.y + Math.cos(simTime * g.speed * 0.8) * 1.4;
        }

        renderer.render(scene, camera);
      }
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("visibilitychange", onVisibility);
        fields.forEach((f) => {
          f.geo.dispose();
          f.material.dispose();
        });
        glows.forEach((g) => g.sprite.material.dispose());
        sprite.dispose();
        renderer.dispose();
      };
    } catch {
      if (canvas) canvas.style.display = "none";
      return undefined;
    }
  }, []);

  return <canvas id="gl" ref={canvasRef} aria-hidden="true" />;
}
