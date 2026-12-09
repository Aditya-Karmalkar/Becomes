"use client";

import { useEffect, useRef } from "react";
import type { SiteThemeSpec } from "@/lib/siteGenerator";

interface InteractiveGridBackgroundProps {
  pointerPos: { x: number; y: number } | null;
  backgroundStyle?: SiteThemeSpec["backgroundStyle"];
  themeKey?: string;
}

const STEP_X = 14;
const STEP_Y = 16;
const HOVER_RADIUS = 88;
const GRID_CELL = 80;

const DENSITY_GLYPHS = [" ", ".", ":", "-", "=", "+", "x", "X"];
const ACTIVE_GLYPHS = ["+", "x", "X", "=", ":", "*"];

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function InteractiveGridBackground({
  pointerPos,
  backgroundStyle = "ascii-grid",
  themeKey = "default",
}: InteractiveGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const styleRef = useRef<SiteThemeSpec["backgroundStyle"]>(backgroundStyle);
  const heatRef = useRef<Float32Array>(new Float32Array(0));
  const dimsRef = useRef<{ cols: number; rows: number }>({ cols: 0, rows: 0 });
  const reducedMotionRef = useRef(false);
  const paletteRef = useRef({
    accentRgb: "245, 93, 25",
    ruleRgb: "228, 224, 220",
    subtleRgb: "155, 148, 142",
  });

  useEffect(() => {
    pointerRef.current = pointerPos;
  }, [pointerPos]);

  useEffect(() => {
    styleRef.current = backgroundStyle;
  }, [backgroundStyle]);

  // Re-sample CSS custom properties whenever the live theme changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.closest("[data-theme-root]") || document.documentElement;
    const styles = getComputedStyle(host);
    const ruleColor = styles.getPropertyValue("--color-rule").trim() || "oklch(91% 0.007 42)";
    const inkSubtle = styles.getPropertyValue("--color-ink-subtle").trim() || "oklch(62% 0.01 42)";
    const accentColor = styles.getPropertyValue("--color-accent").trim() || "oklch(63% 0.21 38)";

    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const pCtx = probe.getContext("2d");
    if (!pCtx) return;

    const sampleColor = (cssColor: string): string => {
      pCtx.clearRect(0, 0, 1, 1);
      pCtx.fillStyle = cssColor;
      pCtx.fillRect(0, 0, 1, 1);
      const [r, g, b] = pCtx.getImageData(0, 0, 1, 1).data;
      return `${r}, ${g}, ${b}`;
    };

    paletteRef.current = {
      accentRgb: sampleColor(accentColor),
      ruleRgb: sampleColor(ruleColor),
      subtleRgb: sampleColor(inkSubtle),
    };
  }, [themeKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", handleMotionChange);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / STEP_X) + 1;
      const rows = Math.ceil(height / STEP_Y) + 1;
      dimsRef.current = { cols, rows };
      heatRef.current = new Float32Array(cols * rows);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    const scheduleNext = () => {
      if (isVisible && document.visibilityState === "visible") {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const draw = () => {
      if (!isVisible || document.visibilityState !== "visible") {
        rafId = 0;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const bgMode = styleRef.current;
      if (bgMode === "solid") {
        return;
      }

      const { accentRgb, ruleRgb, subtleRgb } = paletteRef.current;

      // 1. Faint architectural structural grid lines
      if (bgMode === "ascii-grid" || bgMode === "hairline-grid") {
        const gridCols = Math.ceil(width / GRID_CELL);
        const gridRows = Math.ceil(height / GRID_CELL);
        const gridOffsetX = Math.floor((width - gridCols * GRID_CELL) / 2);

        ctx.strokeStyle = `rgba(${ruleRgb}, 0.55)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let c = 0; c <= gridCols; c++) {
          const x = gridOffsetX + c * GRID_CELL + 0.5;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let r = 0; r <= gridRows; r++) {
          const y = r * GRID_CELL + 0.5;
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        if (bgMode === "hairline-grid") {
          return;
        }
      }

      // 2. Minute interactive elements (ASCII micro-glyphs or dot-matrix)
      const { cols, rows } = dimsRef.current;
      const heat = heatRef.current;
      const ptr = pointerRef.current;
      const decay = reducedMotionRef.current ? 1 : 0.055;

      if (ptr) {
        const minC = Math.max(0, Math.floor((ptr.x - HOVER_RADIUS) / STEP_X));
        const maxC = Math.min(cols - 1, Math.ceil((ptr.x + HOVER_RADIUS) / STEP_X));
        const minR = Math.max(0, Math.floor((ptr.y - HOVER_RADIUS) / STEP_Y));
        const maxR = Math.min(rows - 1, Math.ceil((ptr.y + HOVER_RADIUS) / STEP_Y));

        for (let r = minR; r <= maxR; r++) {
          const gy = r * STEP_Y + STEP_Y * 0.5;
          for (let c = minC; c <= maxC; c++) {
            const gx = c * STEP_X + STEP_X * 0.5;
            const dx = gx - ptr.x;
            const dy = gy - ptr.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < HOVER_RADIUS) {
              const strength = 1 - dist / HOVER_RADIUS;
              const idx = r * cols + c;
              const target = Math.pow(strength, 1.35);
              if (target > heat[idx]) {
                heat[idx] = target;
              }
            }
          }
        }
      }

      const restFont = '400 11px "JetBrains Mono", ui-monospace, monospace';
      const hoverFont = '700 12px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const elapsed = reducedMotionRef.current ? 0 : (performance.now() - startTime) * 0.001;
      const centerX = width * 0.5;
      const centerY = height * 0.42;

      for (let r = 0; r < rows; r++) {
        const baseY = r * STEP_Y + STEP_Y * 0.5;
        const normY = baseY / Math.max(1, height);

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const h = heat[idx];

          if (h > 0) {
            heat[idx] = Math.max(0, h - decay);
          }

          const baseX = c * STEP_X + STEP_X * 0.5;
          const normX = baseX / Math.max(1, width);
          const noise = hash2d(c, r);

          const phase = noise * Math.PI * 2 + c * 0.35 + r * 0.25;
          const driftX = reducedMotionRef.current ? 0 : Math.sin(elapsed * 1.4 + phase) * 2.4;
          const driftY = reducedMotionRef.current ? 0 : Math.cos(elapsed * 1.15 + phase * 1.3) * 2.4;
          const gx = baseX + driftX;
          const gy = baseY + driftY;

          const wave =
            Math.sin(normX * 7.2 + normY * 3.1 + elapsed * 0.35) * 0.16 +
            Math.cos(normX * 12.4 - normY * 5.0 - elapsed * 0.25) * 0.1;
          const verticalBias = Math.max(0, (normY - 0.12) * 0.95);

          const dxCenter = (gx - centerX) / (width * 0.32);
          const dyCenter = (gy - centerY) / (height * 0.34);
          const centerDist = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter);
          const centerMask = Math.min(1, Math.max(0.08, (centerDist - 0.3) * 1.1));

          const density = (verticalBias + wave + (noise - 0.5) * 0.25) * centerMask;

          if (bgMode === "dot-matrix") {
            if (h > 0.02) {
              const radius = h > 0.22 ? 2.2 : 1.4;
              ctx.fillStyle = `rgba(${accentRgb}, ${Math.min(1, 0.25 + h * 0.75)})`;
              ctx.beginPath();
              ctx.arc(gx, gy, radius, 0, Math.PI * 2);
              ctx.fill();
            } else if (centerMask > 0.12) {
              ctx.fillStyle = `rgba(${subtleRgb}, ${Math.min(0.28, 0.12 * centerMask)})`;
              ctx.beginPath();
              ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
              ctx.fill();
            }
            continue;
          }

          const glyphIndex = Math.min(
            DENSITY_GLYPHS.length - 1,
            Math.max(0, Math.floor(density * DENSITY_GLYPHS.length))
          );
          const restGlyph = DENSITY_GLYPHS[glyphIndex];

          if (h > 0.02) {
            const activeIdx = Math.floor((noise * 10 + h * 3 + elapsed * 2) % ACTIVE_GLYPHS.length);
            const glyph =
              restGlyph === " " ? (h > 0.28 ? ACTIVE_GLYPHS[activeIdx] : "·") : ACTIVE_GLYPHS[activeIdx];
            const alpha = Math.min(1, 0.22 + h * 0.78);
            ctx.font = h > 0.22 ? hoverFont : restFont;
            ctx.fillStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.fillText(glyph, gx, gy);
          } else if (restGlyph !== " ") {
            const baseAlpha = (0.1 + density * 0.22) * centerMask;
            if (baseAlpha > 0.04) {
              ctx.font = restFont;
              ctx.fillStyle = `rgba(${subtleRgb}, ${Math.min(0.32, baseAlpha)})`;
              ctx.fillText(restGlyph, gx, gy);
            }
          }
        }
      }

      scheduleNext();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && rafId === 0) {
          scheduleNext();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && isVisible && rafId === 0) {
        scheduleNext();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    scheduleNext();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      mq.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
