import type { CSSProperties } from "react";
import type { DesignContract, DesignDNA } from "@/engine/schemas/siteV2";

export function dnaToCssVars(dna: DesignDNA, contract?: DesignContract): CSSProperties {
  const radius =
    dna.radiusStyle === "sharp" ? "6px" : dna.radiusStyle === "pill" ? "20px" : "12px";

  const displayMap: Record<DesignDNA["displayFont"], string> = {
    jakarta: "var(--font-jakarta), sans-serif",
    newsreader: "var(--font-newsreader), Georgia, serif",
    "space-grotesk": "var(--font-space-grotesk), sans-serif",
    geist: "var(--font-geist), sans-serif",
    "instrument-serif": "var(--font-instrument-serif), Georgia, serif",
    "instrument-sans": "var(--font-instrument-sans), sans-serif",
    bricolage: "var(--font-bricolage), sans-serif",
    manrope: "var(--font-manrope), sans-serif",
    fraunces: "var(--font-fraunces), Georgia, serif",
    "ibm-plex": "var(--font-ibm-plex), sans-serif",
  };

  const bodyMap: Record<DesignDNA["bodyFont"], string> = {
    "dm-sans": "var(--font-dm-sans), system-ui, sans-serif",
    geist: "var(--font-geist), system-ui, sans-serif",
    "ibm-plex": "var(--font-ibm-plex), system-ui, sans-serif",
    manrope: "var(--font-manrope), system-ui, sans-serif",
    "instrument-sans": "var(--font-instrument-sans), system-ui, sans-serif",
  };

  const displayFont = displayMap[dna.displayFont] ?? displayMap.geist;
  const bodyFont = bodyMap[dna.bodyFont] ?? bodyMap["dm-sans"];
  const monoFont =
    dna.monoFont === "geist-mono"
      ? "var(--font-geist-mono), monospace"
      : "var(--font-jetbrains-mono), monospace";

  return {
    "--v2-canvas": dna.canvas,
    "--v2-paper2": dna.paper2,
    "--v2-surface": dna.surface,
    "--v2-raised": dna.raisedSurface,
    "--v2-text": dna.text,
    "--v2-muted": dna.mutedText,
    "--v2-subtle": dna.subtleText,
    "--v2-border": dna.border,
    "--v2-border-strong": dna.borderStrong,
    "--v2-accent": dna.accent,
    "--v2-accent-hover": dna.accentHover,
    "--v2-accent-soft": dna.accentSoft,
    "--v2-accent-border": dna.accentBorder,
    "--v2-accent-fg": dna.accentForeground,
    "--v2-radius": radius,
    "--v2-radius-control": `${contract?.radius?.control ?? (dna.radiusStyle === "sharp" ? 4 : dna.radiusStyle === "pill" ? 999 : 8)}px`,
    "--v2-radius-panel": `${contract?.radius?.panel ?? (dna.radiusStyle === "sharp" ? 6 : dna.radiusStyle === "pill" ? 22 : 14)}px`,
    "--v2-space-none": "0px",
    "--v2-space-xs": `${contract?.spacing?.xs ?? 8}px`,
    "--v2-space-sm": `${contract?.spacing?.sm ?? 16}px`,
    "--v2-space-md": `${contract?.spacing?.md ?? 24}px`,
    "--v2-space-lg": `${contract?.spacing?.lg ?? 32}px`,
    "--v2-space-xl": `${contract?.spacing?.xl ?? 48}px`,
    "--v2-space-section": `${contract?.spacing?.section ?? 84}px`,
    "--v2-type-caption": `${contract?.typeScale?.caption ?? 12}px`,
    "--v2-type-body": `${contract?.typeScale?.body ?? 15}px`,
    "--v2-type-title": `${contract?.typeScale?.title ?? 22}px`,
    "--v2-type-section": `${contract?.typeScale?.section ?? 34}px`,
    "--v2-type-display": `${contract?.typeScale?.display ?? 54}px`,
    "--v2-max-width": `${contract?.layout?.maxWidth ?? 1200}px`,
    "--v2-reading-width": `${contract?.layout?.readingWidth ?? 680}px`,
    "--v2-shadow-subtle":
      dna.mode === "dark"
        ? "0 1px 2px rgba(0, 0, 0, 0.45), 0 6px 16px -4px rgba(0, 0, 0, 0.35)"
        : "0 1px 2px rgba(15, 23, 42, 0.05), 0 4px 12px -2px rgba(15, 23, 42, 0.04)",
    "--v2-shadow-elevated":
      dna.mode === "dark"
        ? "0 2px 6px rgba(0, 0, 0, 0.55), 0 14px 32px -8px rgba(0, 0, 0, 0.5)"
        : "0 2px 4px rgba(15, 23, 42, 0.06), 0 12px 28px -6px rgba(15, 23, 42, 0.08)",
    "--v2-display-font": displayFont,
    "--v2-body-font": bodyFont,
    "--v2-mono-font": monoFont,
  } as CSSProperties;
}

export function dnaBackgroundPattern(dna: DesignDNA): CSSProperties {
  // Top atmospheric wash + subtle radial ambient tint so canvas feels crafted rather than blank white or boxy tiling
  const topWash =
    dna.mode === "dark"
      ? `radial-gradient(ellipse 90% 42% at 50% -4%, ${dna.accentSoft} 0%, transparent 72%)`
      : `radial-gradient(ellipse 95% 44% at 50% -6%, ${dna.accentSoft} 0%, transparent 70%)`;

  return {
    backgroundImage: topWash,
    backgroundRepeat: "no-repeat",
  };
}

export function heroBackdropPattern(dna: DesignDNA): CSSProperties {
  if (dna.backgroundStyle === "dot-matrix") {
    return {
      backgroundImage: `radial-gradient(${dna.borderStrong} 1px, transparent 1px)`,
      backgroundSize: "24px 24px",
      maskImage: "radial-gradient(ellipse 78% 72% at 50% 28%, black 22%, transparent 92%)",
      WebkitMaskImage: "radial-gradient(ellipse 78% 72% at 50% 28%, black 22%, transparent 92%)",
    };
  }
  if (dna.backgroundStyle === "hairline-grid" || dna.backgroundStyle === "ascii-grid") {
    return {
      backgroundImage: `linear-gradient(to right, ${dna.border} 1px, transparent 1px), linear-gradient(to bottom, ${dna.border} 1px, transparent 1px)`,
      backgroundSize: "48px 48px",
      maskImage: "radial-gradient(ellipse 82% 72% at 50% 26%, black 20%, transparent 92%)",
      WebkitMaskImage: "radial-gradient(ellipse 82% 72% at 50% 26%, black 20%, transparent 92%)",
    };
  }
  return {};
}

export function pillRadiusClass(dna: DesignDNA): string {
  if (dna.radiusStyle === "sharp") return "rounded-md";
  if (dna.radiusStyle === "pill") return "rounded-full";
  return "rounded-xl";
}

export function cardRadiusClass(dna: DesignDNA): string {
  if (dna.radiusStyle === "sharp") return "rounded-md";
  if (dna.radiusStyle === "pill") return "rounded-3xl";
  return "rounded-2xl";
}
