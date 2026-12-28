"use client";

import { useEffect, useRef } from "react";
import { onRootChange } from "@/lib/theme";

type Particle = { flake: boolean; x: number; y: number; r: number; fall: number; drift: number; sway: number; phase: number; strength: number };

// Counts at 1440x900. They scale with the square root of the area, so a phone gets about half.
const FLAKES = 22;
const DUST = 34;
const MARGIN = 4;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function create(flake: boolean, width: number, height: number): Particle {
  return {
    flake,
    x: between(0, width),
    y: between(0, height),
    r: flake ? between(1.3, 2.8) : between(0.5, 1.1),
    fall: flake ? between(14, 32) : between(6, 16),
    drift: flake ? between(2, 7) : between(3, 9),
    sway: flake ? between(4, 10) : between(1, 3),
    phase: between(0, Math.PI * 2),
    strength: between(0.55, 1), // share of the colour token's alpha
  };
}

/** Quiet snow over the page and under the masthead. It draws nothing while off, hidden or still. */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let flakes: Particle[] = [];
    let dust: Particle[] = [];
    let colors = { flake: "", dust: "" };
    let frame = 0;
    let last = 0;
    let fade: ReturnType<typeof setTimeout> | undefined;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const clear = () => context.clearRect(0, 0, width, height);

    function dot({ x, y, phase, sway }: Particle, radius: number, alpha: number) {
      context!.globalAlpha = alpha;
      context!.beginPath();
      context!.arc(x + Math.sin(phase) * sway, y, radius, 0, Math.PI * 2);
      context!.fill();
    }

    function draw() {
      clear();
      context!.fillStyle = colors.dust;
      for (const p of dust) dot(p, p.r, p.strength);
      context!.fillStyle = colors.flake;
      // Two discs give a flake its soft edge.
      for (const p of flakes) {
        dot(p, p.r, p.strength * 0.45);
        dot(p, p.r * 0.65, p.strength * 0.65);
      }
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      for (const p of [...flakes, ...dust]) {
        p.y += p.fall * dt;
        p.x += p.drift * dt;
        p.phase += 0.7 * dt;
        if (p.y > height + MARGIN) {
          p.y = -MARGIN;
          p.x = between(0, width);
        }
        // The sway can carry a particle back, so it wraps once it is fully outside.
        if (p.x > width + p.sway + MARGIN) p.x = -p.sway - MARGIN;
      }
      draw();
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function update() {
      clearTimeout(fade);
      if (root.dataset.snow !== "on") {
        // globals.css fades the canvas first.
        fade = setTimeout(() => { stop(); clear(); }, still.matches ? 0 : 240);
        return;
      }
      const style = getComputedStyle(root);
      colors = { flake: style.getPropertyValue("--snow-flake"), dust: style.getPropertyValue("--snow-dust") };
      if (document.hidden || still.matches) {
        stop();
        draw();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function resize() {
      const [oldWidth, oldHeight] = [width, height];
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const scale = Math.min(Math.sqrt((width * height) / (1440 * 900)), 1.4);
      const fit = (list: Particle[], flake: boolean, count: number) =>
        Array.from({ length: Math.round(count * scale) }, (_, i) =>
          list[i] ? { ...list[i], x: (list[i].x * width) / oldWidth, y: (list[i].y * height) / oldHeight } : create(flake, width, height));
      flakes = fit(flakes, true, FLAKES);
      dust = fit(dust, false, DUST);
      update();
    }

    function onResize() {
      clearTimeout(settle);
      settle = setTimeout(resize, 150);
    }

    resize();
    const unsubscribe = onRootChange(update);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", update);
    still.addEventListener("change", update);
    return () => {
      stop();
      clearTimeout(fade);
      clearTimeout(settle);
      unsubscribe();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", update);
      still.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="snow pointer-events-none fixed inset-0 z-30 h-full w-full select-none" />;
}
