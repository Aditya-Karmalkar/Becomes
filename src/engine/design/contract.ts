import { formatCss, oklch, parse, wcagContrast } from "culori";
import {
  buildDnaFromArtDirection,
  type ArtDirectionPreferences,
  type ArtDirectionSpec,
} from "@/engine/design/artDirections";
import type { DesignContract, DesignDNA, SurfaceMode } from "@/engine/schemas/siteV2";

export interface ReferenceCardSummary {
  id: string;
  surfaces: SurfaceMode[];
  briefSummary: string;
}

const REFERENCE_CARDS: ReferenceCardSummary[] = [
  {
    id: "dub-marketing",
    surfaces: ["marketing", "hybrid", "docs"],
    briefSummary:
      "Structural style cue only: keep navigation quiet; set one concise outcome headline and its explanation in a centered, generous hero; use a faint drafting grid; place compact, useful view tabs directly above one broad, matte-framed live product UI; let the product window lead into a calm proof section. Use one restrained accent and hairline dividers. Never reproduce its brand, copy, logos, or exact artwork.",
  },
  {
    id: "kito-fiscalpro-app",
    surfaces: ["workspace", "hybrid"],
    briefSummary:
      "Reference inspiration (structural only, never copy text/brands): operational clarity first — grouped left sidebar, search filter bar, compact 4-KPI tabular strip, clean single-line status table, or 4-column unboxed feature continuity.",
  },
  {
    id: "magusd-agentlab-dev",
    surfaces: ["marketing", "hybrid", "docs"],
    briefSummary:
      "Reference inspiration (structural only, never copy text/brands): technical precision with copyable SDK blocks and trace waterfalls, punctuated by high-contrast dark contrast sections on light pages.",
  },
  {
    id: "haven-softwarehouse-editorial",
    surfaces: ["editorial", "interactive"],
    briefSummary:
      "Reference inspiration (structural only, never copy text/brands): calm open negative space around expressive display typography, clickable exhibit panels or expandable numbered strips without SaaS pricing bloat.",
  },
  {
    id: "refactoring-ui-utility",
    surfaces: ["interactive", "workspace", "marketing"],
    briefSummary:
      "Refactoring UI utility craft (never copy brands): immediate interactive task focus, hierarchy by de-emphasizing labels, proximity over extra borders, tabular figures, layered subtle shadow depth, one primary action with secondary/tertiary peers.",
  },
  {
    id: "tactile-commerce-editorial",
    surfaces: ["commerce", "editorial"],
    briefSummary:
      "Calm gallery & commerce rhythm (never copy brands): generous whitespace, subtle surface separation over noisy outlines, clean tabular pricing/metadata, and clear single-primary actions without badge clutter.",
  },
  {
    id: "palio-finance-marketing",
    surfaces: ["marketing", "hybrid"],
    briefSummary:
      "Structural style cue only: quiet compact navigation; centered concise finance proposition and two restrained actions; a faint paper grid; an optional tonal or photographic stage behind one wide, believable finance workspace; then a tight feature row separated with hairline rules. Keep ink-first typography, tabular numbers, and one muted green signal. Never reproduce the reference brands, copy, figures, logos, or exact artwork. Avoid KPI tile piles, nested rounded cards, fake customer walls, and automatic dark comparison bands.",
  },
];

export function listReferenceCards(): ReferenceCardSummary[] {
  return [...REFERENCE_CARDS];
}

/**
 * Selects AT MOST ONE concise reference methodology card tailored to the classified surface & prompt.
 */
export function selectSingleReferenceCard(surface: SurfaceMode, hint: string): ReferenceCardSummary {
  const lower = hint.toLowerCase();
  if (surface === "commerce") {
    return REFERENCE_CARDS[5];
  }
  if (
    (surface === "marketing" || surface === "hybrid") &&
    /\b(fintech|spend management|expense management|corporate cards|banking|wallet|money transfer|accounting|payroll)\b/.test(lower)
  ) {
    return REFERENCE_CARDS[6];
  }
  if (surface === "interactive") {
    return /(museum|archive|sound|audio|exhibit|gallery|story|report)/.test(lower)
      ? REFERENCE_CARDS[3]
      : REFERENCE_CARDS[4];
  }
  if (surface === "workspace") {
    return /(calculator|estimator|planner|budget)/.test(lower) ? REFERENCE_CARDS[4] : REFERENCE_CARDS[1];
  }
  if (surface === "editorial") {
    return REFERENCE_CARDS[3];
  }
  if (/(api|sdk|trace|cli|terminal|devops|telemetry|debug)/.test(lower)) {
    return REFERENCE_CARDS[2];
  }
  return REFERENCE_CARDS[0];
}

function safeColorOrDefault(raw: string | undefined, fallbackHex: string): string {
  if (!raw || typeof raw !== "string") return fallbackHex;
  const trimmed = raw.trim().toLowerCase();
  // Refactoring UI: avoid pure optical #000000 black on light surfaces; replace with slate charcoal
  if (trimmed === "#000" || trimmed === "#000000") {
    return "#0F172A";
  }
  const parsed = parse(raw.trim());
  return parsed ? formatCss(parsed) : fallbackHex;
}

function enforceContrastHex(fgRaw: string, bgRaw: string, minRatio: number, isDarkBg: boolean): string {
  const bg = parse(bgRaw) ?? oklch({ mode: "oklch", l: isDarkBg ? 0.11 : 0.98, c: 0.005, h: 240 });
  const fgParsed = parse(fgRaw);
  let fgOklch = fgParsed ? oklch(fgParsed) : oklch({ mode: "oklch", l: isDarkBg ? 0.96 : 0.16, c: 0.01, h: 240 });
  if (!fgOklch) return isDarkBg ? "#F8FAFC" : "#111827";

  for (let i = 0; i < 16; i++) {
    const ratio = wcagContrast(fgOklch, bg);
    if (typeof ratio === "number" && ratio >= minRatio) {
      return formatCss(fgOklch);
    }
    fgOklch = {
      ...fgOklch,
      l: isDarkBg ? Math.min(0.985, (fgOklch.l ?? 0.5) + 0.04) : Math.max(0.08, (fgOklch.l ?? 0.5) - 0.04),
    };
  }
  return isDarkBg ? "#F8FAFC" : "#111827";
}

/**
 * Builds an immutable, contrast-verified DesignContract from Decide-stage custom tokens
 * anchored by an ArtDirection baseline when partial fields are omitted.
 */
export function buildVerifiedDesignContract(
  baseDirection: ArtDirectionSpec,
  rawContract?: Partial<Omit<DesignContract, "palette" | "fonts">> & {
    palette?: Partial<DesignContract["palette"]>;
    fonts?: Partial<DesignContract["fonts"]>;
  },
  preferences: ArtDirectionPreferences = {}
): { contract: DesignContract; dna: DesignDNA } {
  const baseDna = {
    ...buildDnaFromArtDirection(baseDirection, { heroStyle: preferences.heroStyle }),
    ...(preferences.displayFont ? { displayFont: preferences.displayFont } : {}),
    ...(preferences.radiusStyle ? { radiusStyle: preferences.radiusStyle } : {}),
    ...(preferences.backgroundStyle ? { backgroundStyle: preferences.backgroundStyle } : {}),
  };
  const proposedPalette = rawContract?.palette;
  const mode = baseDna.mode;
  // Palette direction comes from the brief-selected art direction. Ignore the model's
  // entire palette when its mode conflicts, so a light finance brief cannot turn dark-terminal.
  const rawPal = !proposedPalette?.mode || proposedPalette.mode === mode ? proposedPalette : undefined;
  const isDark = mode === "dark";

  const canvas = safeColorOrDefault(rawPal?.canvas, baseDna.canvas);
  const surface = safeColorOrDefault(rawPal?.surface, baseDna.surface);
  const surfaceAlt = safeColorOrDefault(rawPal?.surfaceAlt, baseDna.paper2);
  const text = enforceContrastHex(safeColorOrDefault(rawPal?.text, baseDna.text), canvas, 7.0, isDark);
  const muted = enforceContrastHex(safeColorOrDefault(rawPal?.muted, baseDna.mutedText), surfaceAlt, 4.7, isDark);
  const accent = safeColorOrDefault(rawPal?.accent, baseDna.accent);

  const accentOklch = oklch(parse(accent) ?? parse(baseDna.accent)!);
  const accentIsDark = (accentOklch?.l ?? 0.5) < 0.62;
  const accentText = enforceContrastHex(
    safeColorOrDefault(rawPal?.accentText, baseDna.accentForeground),
    accent,
    4.7,
    accentIsDark
  );

  const accentSoft = safeColorOrDefault(rawPal?.accentSoft, baseDna.accentSoft);
  const border = safeColorOrDefault(rawPal?.border, baseDna.border);
  const borderStrong = safeColorOrDefault(rawPal?.borderStrong, baseDna.borderStrong);
  const focus = accent;

  const direction = rawContract?.direction?.trim();
  const signature = rawContract?.signature?.trim();
  const contract: DesignContract = {
    direction: (direction && direction.length >= 2 ? direction : baseDirection.description).slice(0, 120).trimEnd(),
    signature: (signature && signature.length >= 2 ? signature : "Interactive focal workflow").slice(0, 180).trimEnd(),
    palette: {
      mode,
      canvas,
      surface,
      surfaceAlt,
      text,
      muted,
      border,
      borderStrong,
      accent,
      accentText,
      accentSoft,
      focus,
    },
    fonts: {
      display: rawContract?.fonts?.display ?? baseDna.displayFont,
      body: rawContract?.fonts?.body ?? baseDna.bodyFont,
      mono: rawContract?.fonts?.mono ?? baseDna.monoFont,
    },
    typeScale: rawContract?.typeScale ?? {
      caption: 12,
      body: 15,
      title: 22,
      section: 34,
      display: 54,
    },
    spacing: rawContract?.spacing ?? {
      xs: 8,
      sm: 16,
      md: 24,
      lg: 32,
      xl: 48,
      section: 84,
    },
    radius: rawContract?.radius ?? {
      none: 0,
      control: baseDna.radiusStyle === "sharp" ? 4 : baseDna.radiusStyle === "pill" ? 20 : 8,
      panel: baseDna.radiusStyle === "sharp" ? 6 : baseDna.radiusStyle === "pill" ? 22 : 14,
    },
    layout: rawContract?.layout ?? {
      maxWidth: 1200,
      readingWidth: 680,
      density: baseDna.density,
    },
    motion: rawContract?.motion ?? { fast: 120, normal: 200, slow: 300 },
    responsive: { small: "stack", medium: "adapt", large: "grid" },
  };

  const dna: DesignDNA = {
    ...baseDna,
    mode: contract.palette.mode,
    canvas: contract.palette.canvas,
    paper2: contract.palette.surfaceAlt,
    surface: contract.palette.surface,
    raisedSurface: contract.palette.surface,
    text: contract.palette.text,
    mutedText: contract.palette.muted,
    subtleText: contract.palette.muted,
    border: contract.palette.border,
    borderStrong: contract.palette.borderStrong,
    accent: contract.palette.accent,
    accentHover: contract.palette.accent,
    accentSoft: contract.palette.accentSoft,
    accentBorder: contract.palette.borderStrong,
    accentForeground: contract.palette.accentText,
    displayFont: contract.fonts.display,
    bodyFont: contract.fonts.body,
    monoFont: contract.fonts.mono,
    density: contract.layout.density,
  };

  return { contract, dna };
}
