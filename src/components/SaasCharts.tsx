"use client";

import { useId, useState } from "react";

interface AreaChartProps {
  data: number[];
  height?: number;
  labels?: string[];
}

export function SaasAreaChart({
  data,
  height = 180,
  labels = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"],
}: AreaChartProps) {
  const gradId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const safeData = data.length >= 2 ? data : [24, 38, 34, 52, 48, 66, 74, 82];
  const width = 560;
  const padX = 12;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const minVal = Math.min(...safeData) * 0.82;
  const maxVal = Math.max(...safeData) * 1.08 || 100;
  const range = Math.max(1, maxVal - minVal);

  const coords = safeData.map((val, i) => {
    const x = padX + (i / (safeData.length - 1)) * innerW;
    const y = padY + innerH - ((val - minVal) / range) * innerH;
    return { x, y, val };
  });

  // Build smooth SVG path
  const linePath = coords
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${
    height - padY
  } L ${coords[0].x} ${height - padY} Z`;

  const activePoint = hoverIndex !== null ? coords[hoverIndex] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Trend area chart"
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal reference rules */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padY + innerH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="var(--color-rule)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          );
        })}

        {/* Area fill + primary curve */}
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.25"
          strokeLinecap="round"
        />

        {/* Hover guide + point */}
        {activePoint ? (
          <g>
            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={padY}
              y2={height - padY}
              stroke="var(--color-accent-border)"
              strokeWidth="1"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="5"
              fill="var(--color-surface)"
              stroke="var(--color-accent)"
              strokeWidth="2.5"
            />
          </g>
        ) : null}

        {/* Interactive hit columns */}
        {coords.map((pt, i) => {
          const colW = innerW / coords.length;
          return (
            <rect
              key={i}
              x={pt.x - colW / 2}
              y={0}
              width={colW}
              height={height}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIndex(i)}
            />
          );
        })}
      </svg>

      {/* X-axis labels & live hovered readout */}
      <div className="mt-[var(--space-xs)] flex items-center justify-between text-[length:var(--text-sm)] text-[var(--color-ink-subtle)]">
        <div className="flex gap-[var(--space-md)]">
          {coords.slice(0, 6).map((_, i) => (
            <span key={i}>{labels[i] ?? `P${i + 1}`}</span>
          ))}
        </div>
        <span className="font-medium tabular-nums text-[var(--color-ink)]">
          {activePoint ? `Value: ${activePoint.val}` : `Peak: ${Math.max(...safeData)}`}
        </span>
      </div>
    </div>
  );
}

export function MiniSparkline({ seed = 1 }: { seed?: number }) {
  const vals = [28, 36, 32, 48, 44, 61, 56, 72, 84].map((v, i) => {
    const offset = ((seed * 17 + i * 11) % 15) - 7;
    return Math.max(12, Math.min(92, v + offset));
  });
  const pts = vals
    .map((v, i) => `${(i / (vals.length - 1)) * 96},${28 - (v / 100) * 24}`)
    .join(" ");

  return (
    <svg
      width="96"
      height="28"
      viewBox="0 0 96 28"
      fill="none"
      aria-hidden="true"
      className="h-7 w-24 shrink-0"
    >
      <polyline
        points={pts}
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
