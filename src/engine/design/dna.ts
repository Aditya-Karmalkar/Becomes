import { THEME_PRESETS, type ThemePresetId } from "@/lib/themes";
import type { DesignDNA, SurfaceMode } from "@/engine/schemas/siteV2";

export interface ReferenceArtDirection {
  id: string;
  name: string;
  surfaces: SurfaceMode[];
  composition: string;
  heroStyle: DesignDNA["heroStyle"];
}

export const REFERENCE_ART_CATALOG: ReferenceArtDirection[] = [
  {
    id: "taskgo",
    name: "TaskGo",
    surfaces: ["marketing", "hybrid"],
    composition:
      "Centered concise outcome hero above a pale pastel-tinted stage holding a rich interactive workspace board and asymmetric feature vignettes.",
    heroStyle: "centered-beam",
  },
  {
    id: "paytio",
    name: "Paytio",
    surfaces: ["marketing", "hybrid"],
    composition:
      "Crisp white canvas, focused headline with two balanced actions, paired visual + product card panels, and dark high-contrast recommended pricing tier.",
    heroStyle: "split-showcase",
  },
  {
    id: "visitly",
    name: "Visitly",
    surfaces: ["workspace"],
    composition:
      "Warm clean operational shell leading immediately into time-slots/schedule filter bar, current-time indicator, semantic status badges, and record drawer/table.",
    heroStyle: "bento-spotlight",
  },
  {
    id: "dub",
    name: "Dub",
    surfaces: ["marketing", "hybrid", "docs"],
    composition:
      "Minimal top bar, plain medium-weight headline, interactive product tabs switching live workspace views inside a quiet grid stage.",
    heroStyle: "centered-beam",
  },
  {
    id: "mailum",
    name: "Mailum",
    surfaces: ["marketing", "hybrid"],
    composition:
      "Deep saturated accent hero banner overlaid onto white paper with layered product UI windows and contextual notifications.",
    heroStyle: "saturated-stage",
  },
  {
    id: "synvix",
    name: "Synvix",
    surfaces: ["marketing", "hybrid"],
    composition:
      "Floating pill navigation on crisp paper with converging Bezier integration splines connecting ecosystem nodes around the proposition.",
    heroStyle: "integration-network",
  },
  {
    id: "haven",
    name: "Haven",
    surfaces: ["marketing", "editorial"],
    composition:
      "Floating capsule header over serene wide scenic daylight horizon photography, calm centered display typography, white pill CTA.",
    heroStyle: "scenic-horizon",
  },
  {
    id: "magusd",
    name: "MagUSD",
    surfaces: ["marketing", "hybrid", "docs"],
    composition:
      "Deep night canvas with cobalt bottom horizon glow behind multi-language copyable SDK terminal fading into partner marks.",
    heroStyle: "shader-terminal",
  },
];

export function selectReferencesForSurface(
  surface: SurfaceMode,
  hintText: string
): ReferenceArtDirection[] {
  const lower = hintText.toLowerCase();
  const candidates = REFERENCE_ART_CATALOG.filter((r) => r.surfaces.includes(surface));
  const prioritized = candidates.sort((a, b) => {
    const score = (ref: ReferenceArtDirection) => {
      if (ref.id === "visitly" && /(schedul|care|clinic|calendar|appointment)/.test(lower)) return 5;
      if (ref.id === "synvix" && /(sync|integrat|connect|revops|publish|workflow)/.test(lower)) return 5;
      if (ref.id === "mailum" && /(email|inbox|security|cobalt)/.test(lower)) return 5;
      if (ref.id === "magusd" && /(sdk|api|developer|terminal|cli)/.test(lower)) return 5;
      if (ref.id === "haven" && /(architect|studio|calm|scenic|nature)/.test(lower)) return 5;
      if (ref.id === "dub" && /(link|analytics|attribution)/.test(lower)) return 5;
      return 1;
    };
    return score(b) - score(a);
  });
  return prioritized.slice(0, 3);
}

function parseHex(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatioHex(fgHex: string, bgHex: string): number | null {
  const fg = parseHex(fgHex);
  const bg = parseHex(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/** Extracts percentage lightness from `oklch(L% C H)` strings so we can guard polarity contrast deterministically. */
export function extractOklchLightness(color: string): number | null {
  const m = color.match(/oklch\(\s*([\d.]+)%/i);
  return m ? Number(m[1]) : null;
}

export function dnaFromPreset(
  presetKey: ThemePresetId,
  overrides?: Partial<DesignDNA>
): DesignDNA {
  const p = THEME_PRESETS[presetKey] ?? THEME_PRESETS["cobalt-sky"];
  const base: DesignDNA = {
    mode: p.mode,
    canvas: p.paper,
    paper2: p.paper2,
    surface: p.surface,
    raisedSurface: p.surface,
    text: p.ink,
    mutedText: p.inkMuted,
    subtleText: p.inkSubtle,
    border: p.rule,
    borderStrong: p.ruleStrong,
    accent: p.accent,
    accentHover: p.accentHover,
    accentSoft: p.accentSoft,
    accentBorder: p.accentBorder,
    accentForeground: p.accentInk,
    displayFont:
      p.fontMood === "editorial"
        ? "newsreader"
        : p.fontMood === "technical"
        ? "space-grotesk"
        : "jakarta",
    bodyFont: "dm-sans",
    monoFont: "jetbrains-mono",
    radiusStyle: "soft",
    backgroundStyle: p.backgroundStyle,
    density: "balanced",
    heroStyle: "centered-beam",
    visualConcept: "Crisp product-led SaaS presentation",
    referenceIds: [],
  };

  return ensureReadableDesignDNA({ ...base, ...overrides });
}

/** Guards polarity contrast so custom accent/canvas pairs never collapse text legibility. */
export function ensureReadableDesignDNA(dna: DesignDNA): DesignDNA {
  const canvasL = extractOklchLightness(dna.canvas);
  const textL = extractOklchLightness(dna.text);

  if (dna.mode === "light" && canvasL !== null && textL !== null && canvasL - textL < 55) {
    return {
      ...dna,
      canvas: THEME_PRESETS["cobalt-sky"].paper,
      text: THEME_PRESETS["cobalt-sky"].ink,
      mutedText: THEME_PRESETS["cobalt-sky"].inkMuted,
    };
  }
  if (dna.mode === "dark" && canvasL !== null && textL !== null && textL - canvasL < 55) {
    return {
      ...dna,
      canvas: THEME_PRESETS["dark-tech"].paper,
      text: THEME_PRESETS["dark-tech"].ink,
      mutedText: THEME_PRESETS["dark-tech"].inkMuted,
    };
  }
  return dna;
}
