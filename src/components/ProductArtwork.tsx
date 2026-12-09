"use client";

import { useEffect, useState } from "react";

interface ProductArtworkProps {
  title: string;
  category: string;
  imagePrompt?: string;
  compact?: boolean;
  index?: number;
  className?: string;
}

const ACCENT_PALETTES = [
  { bg: "color-mix(in srgb, var(--color-paper-2) 85%, var(--color-accent) 15%)", tone: "var(--color-accent)" },
  { bg: "color-mix(in srgb, var(--color-paper-2) 92%, var(--color-ink) 8%)", tone: "var(--color-ink)" },
  { bg: "var(--color-accent-soft)", tone: "var(--color-accent)" },
  { bg: "var(--color-paper-2)", tone: "var(--color-ink-muted)" },
];

type MotifKind = "vessel" | "textile" | "paper" | "light" | "botanical" | "play" | "abstract";

function resolveMotif(category: string, title: string): MotifKind {
  const s = `${category} ${title}`.toLowerCase();
  if (/(mug|cup|ceramic|kitchen|coffee|tea|drink|bowl|plate|roast)/.test(s)) return "vessel";
  if (/(textile|linen|cotton|apparel|knit|sweater|shirt|overalls|blanket|throw|wear|cloth)/.test(s)) return "textile";
  if (/(book|stationery|journal|paper|notebook|print|atlas|story|card)/.test(s)) return "paper";
  if (/(lamp|light|candle|fragrance|scent|glow|amber)/.test(s)) return "light";
  if (/(toy|block|kid|game|wood|puzzle|play|tent)/.test(s)) return "play";
  if (/(plant|garden|organic|leaf|soil|herb|seed)/.test(s)) return "botanical";
  return "abstract";
}

function StudioIllustration({
  title,
  category,
  compact,
  index = 0,
}: {
  title: string;
  category: string;
  compact?: boolean;
  index?: number;
}) {
  const palette = ACCENT_PALETTES[index % ACCENT_PALETTES.length];
  const motif = resolveMotif(category, title);

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden select-none"
      style={{ background: palette.bg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 280"
        width="400"
        height="280"
        className="h-full w-full object-cover"
        fill="none"
      >
        {/* Soft studio daylight shadow beam */}
        <path
          d="M0 0 L240 0 L150 280 L0 280 Z"
          fill="var(--color-paper)"
          fillOpacity="0.45"
        />
        <line
          x1="0"
          y1="216"
          x2="400"
          y2="216"
          stroke="var(--color-rule-strong)"
          strokeWidth="1"
          strokeOpacity="0.65"
        />

        {motif === "vessel" ? (
          <g transform="translate(132, 74)">
            <ellipse cx="64" cy="144" rx="54" ry="8" fill="var(--color-ink)" fillOpacity="0.09" />
            <path
              d="M96 42 C122 42 126 88 96 92"
              stroke="var(--color-ink)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeOpacity="0.82"
            />
            <path
              d="M22 24 L100 24 L94 126 C93 136 84 142 61 142 C38 142 29 136 28 126 Z"
              fill={palette.tone}
            />
            <path
              d="M28 84 L94 84 L94 126 C93 136 84 142 61 142 C38 142 29 136 28 126 Z"
              fill="var(--color-paper)"
              fillOpacity="0.28"
            />
            <ellipse cx="61" cy="24" rx="39" ry="7" fill="var(--color-paper)" fillOpacity="0.55" />
          </g>
        ) : null}

        {motif === "textile" ? (
          <g transform="translate(115, 76)">
            <rect x="18" y="88" width="144" height="48" rx="10" fill={palette.tone} fillOpacity="0.9" />
            <rect x="28" y="54" width="128" height="44" rx="10" fill="var(--color-surface)" stroke="var(--color-rule-strong)" strokeWidth="1.5" />
            <rect x="40" y="24" width="110" height="38" rx="8" fill={palette.tone} fillOpacity="0.45" />
            <path d="M52 136 V148 M64 136 V148 M76 136 V148 M130 136 V148 M142 136 V148" stroke="var(--color-ink-muted)" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : null}

        {motif === "paper" ? (
          <g transform="translate(122, 60)">
            <rect x="22" y="18" width="114" height="146" rx="6" fill="var(--color-ink)" fillOpacity="0.08" />
            <rect x="14" y="10" width="114" height="146" rx="6" fill="var(--color-surface)" stroke="var(--color-rule-strong)" strokeWidth="1.5" />
            <rect x="14" y="10" width="16" height="146" rx="3" fill={palette.tone} />
            <line x1="46" y1="48" x2="106" y2="48" stroke="var(--color-ink)" strokeWidth="2.5" strokeOpacity="0.65" />
            <line x1="46" y1="64" x2="92" y2="64" stroke="var(--color-ink-muted)" strokeWidth="1.5" />
            <circle cx="78" cy="112" r="18" fill={palette.tone} fillOpacity="0.22" stroke={palette.tone} strokeWidth="1.5" />
          </g>
        ) : null}

        {motif === "light" ? (
          <g transform="translate(132, 56)">
            <ellipse cx="68" cy="48" rx="52" ry="44" fill={palette.tone} fillOpacity="0.16" />
            <path d="M36 92 L50 42 H86 L100 92 Z" fill={palette.tone} />
            <line x1="68" y1="92" x2="68" y2="152" stroke="var(--color-ink)" strokeWidth="4" />
            <rect x="42" y="150" width="52" height="10" rx="5" fill="var(--color-ink)" fillOpacity="0.85" />
          </g>
        ) : null}

        {motif === "play" ? (
          <g transform="translate(110, 68)">
            <path d="M24 148 A66 66 0 0 1 156 148" stroke={palette.tone} strokeWidth="18" strokeLinecap="round" />
            <path d="M48 148 A42 42 0 0 1 132 148" stroke="var(--color-ink)" strokeWidth="16" strokeLinecap="round" strokeOpacity="0.72" />
            <path d="M72 148 A18 18 0 0 1 108 148" stroke="var(--color-surface)" strokeWidth="14" strokeLinecap="round" />
            <circle cx="156" cy="54" r="18" fill={palette.tone} fillOpacity="0.8" />
          </g>
        ) : null}

        {motif === "botanical" || motif === "abstract" ? (
          <g transform="translate(124, 62)">
            <circle cx="76" cy="84" r="56" fill={palette.tone} fillOpacity="0.18" />
            <rect x="44" y="36" width="64" height="110" rx="32" fill={palette.tone} fillOpacity="0.88" />
            <circle cx="102" cy="52" r="22" fill="var(--color-surface)" stroke="var(--color-rule-strong)" strokeWidth="1.5" />
          </g>
        ) : null}
      </svg>

      {!compact ? (
        <span className="pointer-events-none absolute right-[var(--space-md)] bottom-[var(--space-sm)] rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-surface)]/90 px-[var(--space-sm)] py-[2px] text-[0.75rem] font-medium text-[var(--color-ink-muted)]">
          {category}
        </span>
      ) : null}
    </div>
  );
}

export function ProductArtwork({
  title,
  category,
  imagePrompt,
  compact = false,
  index = 0,
  className = "",
}: ProductArtworkProps) {
  const [loadedImage, setLoadedImage] = useState<{ key: string; url: string } | null>(null);
  const imageUrl = imagePrompt && !compact && loadedImage?.key === imagePrompt ? loadedImage.url : null;

  useEffect(() => {
    if (!imagePrompt || compact) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    fetch("/api/image", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: imagePrompt, width: 1024, height: 768 }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { dataUrl?: string } | null) => {
        if (!cancelled && data?.dataUrl) {
          setLoadedImage({ key: imagePrompt, url: data.dataUrl });
        }
      })
      .catch(() => {
        // Silent fallback to vector studio composition
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [imagePrompt, compact]);

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          width={1024}
          height={768}
          className="h-full w-full object-cover"
        />
      ) : (
        <StudioIllustration
          title={title}
          category={category}
          compact={compact}
          index={index}
        />
      )}
    </div>
  );
}
