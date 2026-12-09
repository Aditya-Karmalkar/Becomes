import { formatCss, oklch, wcagContrast } from "culori";
import type { DesignDNA, SurfaceMode } from "@/engine/schemas/siteV2";

export interface ArtDirectionSpec {
  id: string;
  name: string;
  description: string;
  mode: "light" | "dark";
  neutralHue: number;
  neutralChroma: number;
  accentHue: number;
  accentChroma: number;
  accentLightness: number;
  displayFont: DesignDNA["displayFont"];
  bodyFont: DesignDNA["bodyFont"];
  radiusStyle: DesignDNA["radiusStyle"];
  backgroundStyle: DesignDNA["backgroundStyle"];
  density: DesignDNA["density"];
  heroArchetypes: DesignDNA["heroStyle"][];
  domainAffinities: SurfaceMode[];
  keywords: RegExp;
}

export const ART_DIRECTIONS: ArtDirectionSpec[] = [
  {
    id: "soft-sky",
    name: "Soft Sky",
    description: "Airy violet-blue gradient horizon, 12/20px radii, full task-board crop",
    mode: "light",
    neutralHue: 252,
    neutralChroma: 0.008,
    accentHue: 258,
    accentChroma: 0.21,
    accentLightness: 0.54,
    displayFont: "bricolage",
    bodyFont: "dm-sans",
    radiusStyle: "soft",
    backgroundStyle: "solid",
    density: "balanced",
    heroArchetypes: ["centered-beam", "bento-spotlight"],
    domainAffinities: ["marketing", "hybrid"],
    keywords: /(task|project|team|workflow|hr|product|collab|workspace|plan)/i,
  },
  {
    id: "hairline-grid",
    name: "Hairline Grid",
    description: "Off-white, 1px guides, dot matrix texture, black primary, tight grotesk",
    mode: "light",
    neutralHue: 240,
    neutralChroma: 0.004,
    accentHue: 245,
    accentChroma: 0.02,
    accentLightness: 0.19,
    displayFont: "geist",
    bodyFont: "geist",
    radiusStyle: "sharp",
    backgroundStyle: "dot-matrix",
    density: "balanced",
    heroArchetypes: ["centered-beam", "split-showcase"],
    domainAffinities: ["marketing", "hybrid", "docs"],
    keywords: /(link|analytics|attribution|infra|developer|api|tool|metric|telemetry|trace)/i,
  },
  {
    id: "warm-ops",
    name: "Warm Ops",
    description: "Warm stone-greige canvas, high-clarity status colors, monospace times",
    mode: "light",
    neutralHue: 75,
    neutralChroma: 0.012,
    accentHue: 248,
    accentChroma: 0.16,
    accentLightness: 0.46,
    displayFont: "instrument-sans",
    bodyFont: "ibm-plex",
    radiusStyle: "soft",
    backgroundStyle: "solid",
    density: "compact",
    heroArchetypes: ["bento-spotlight", "split-showcase"],
    domainAffinities: ["workspace", "hybrid"],
    keywords: /(dispatch|schedule|plumb|care|nurse|clinic|crm|client|operations|fleet|field|service)/i,
  },
  {
    id: "glass-float",
    name: "Glass Float",
    description: "Cool silver-grey field with overlapping translucent notification cards",
    mode: "light",
    neutralHue: 230,
    neutralChroma: 0.01,
    accentHue: 254,
    accentChroma: 0.22,
    accentLightness: 0.52,
    displayFont: "manrope",
    bodyFont: "manrope",
    radiusStyle: "pill",
    backgroundStyle: "hairline-grid",
    density: "balanced",
    heroArchetypes: ["saturated-stage", "centered-beam"],
    domainAffinities: ["marketing", "hybrid"],
    keywords: /(inbox|email|message|chat|ai|assistant|support|comms)/i,
  },
  {
    id: "diagram-first",
    name: "Diagram First",
    description: "Crisp paper white dominated by SVG integration splines and clean brand marks",
    mode: "light",
    neutralHue: 220,
    neutralChroma: 0.004,
    accentHue: 222,
    accentChroma: 0.19,
    accentLightness: 0.48,
    displayFont: "space-grotesk",
    bodyFont: "dm-sans",
    radiusStyle: "soft",
    backgroundStyle: "solid",
    density: "balanced",
    heroArchetypes: ["integration-network"],
    domainAffinities: ["marketing", "hybrid"],
    keywords: /(sync|connect|integrat|revops|publish|pipeline|platform|creator|orbit|signal)/i,
  },
  {
    id: "photo-led",
    name: "Photo Led",
    description: "Lifestyle & portrait framing paired with grounded botanical/cobalt accents",
    mode: "light",
    neutralHue: 195,
    neutralChroma: 0.012,
    accentHue: 162,
    accentChroma: 0.16,
    accentLightness: 0.42,
    displayFont: "instrument-serif",
    bodyFont: "instrument-sans",
    radiusStyle: "pill",
    backgroundStyle: "solid",
    density: "airy",
    heroArchetypes: ["scenic-horizon", "split-showcase"],
    domainAffinities: ["marketing", "commerce", "hybrid"],
    keywords: /(ceramic|store|shop|handmade|health|photo|small business|bill pay|consumer|studio)/i,
  },
  {
    id: "editorial-serif",
    name: "Editorial Serif",
    description: "Expressive serif headlines, hairline rules, generous open whitespace",
    mode: "light",
    neutralHue: 55,
    neutralChroma: 0.014,
    accentHue: 28,
    accentChroma: 0.18,
    accentLightness: 0.47,
    displayFont: "fraunces",
    bodyFont: "dm-sans",
    radiusStyle: "sharp",
    backgroundStyle: "solid",
    density: "airy",
    heroArchetypes: ["scenic-horizon", "split-showcase"],
    domainAffinities: ["editorial", "commerce", "marketing"],
    keywords: /(portfolio|motion|designer|archive|architecture|ceramic|craft|journal|agency)/i,
  },
  {
    id: "dark-terminal",
    name: "Dark Terminal",
    description: "Near-black obsidian canvas with single signal trace accent and code IDE stage",
    mode: "dark",
    neutralHue: 245,
    neutralChroma: 0.012,
    accentHue: 212,
    accentChroma: 0.21,
    accentLightness: 0.64,
    displayFont: "space-grotesk",
    bodyFont: "ibm-plex",
    radiusStyle: "soft",
    backgroundStyle: "hairline-grid",
    density: "balanced",
    heroArchetypes: ["shader-terminal"],
    domainAffinities: ["marketing", "hybrid", "docs"],
    keywords: /(dark|trace|slow api|observability|sdk|cli|terminal|devops|telemetry|latency|debug)/i,
  },
  {
    id: "neo-brutal",
    name: "Neo Brutal",
    description: "Crisp ink borders, warm sandstone paper canvas, geometric display type",
    mode: "light",
    neutralHue: 82,
    neutralChroma: 0.011,
    accentHue: 25,
    accentChroma: 0.21,
    accentLightness: 0.49,
    displayFont: "bricolage",
    bodyFont: "space-grotesk" as never,
    radiusStyle: "sharp",
    backgroundStyle: "ascii-grid",
    density: "balanced",
    heroArchetypes: ["split-showcase", "bento-spotlight"],
    domainAffinities: ["marketing", "editorial", "commerce"],
    keywords: /(indie|event|brutal|playful|creative|design tool|community|craft)/i,
  },
  {
    id: "quiet-finance",
    name: "Quiet Finance",
    description: "Warm paper, near-black ink, restrained forest-green signals, and tabular figures",
    mode: "light",
    neutralHue: 65,
    neutralChroma: 0.008,
    accentHue: 156,
    accentChroma: 0.12,
    accentLightness: 0.39,
    displayFont: "instrument-sans",
    bodyFont: "ibm-plex",
    radiusStyle: "soft",
    backgroundStyle: "hairline-grid",
    density: "balanced",
    heroArchetypes: ["split-showcase", "centered-beam"],
    domainAffinities: ["marketing", "hybrid", "workspace"],
    keywords: /(fintech|expense|card|bill|treasury|ramp|spend|bank|accounting|payroll|legal|insurance)/i,
  },
];

// Keep bodyFont strictly within allowlisted DesignDNA bodyFont union
for (const dir of ART_DIRECTIONS) {
  if (!["dm-sans", "geist", "ibm-plex", "manrope", "instrument-sans"].includes(dir.bodyFont)) {
    dir.bodyFont = "dm-sans";
  }
}

export interface FingerprintRecord {
  directionId: string;
  hueBucket: number;
  heroStyle: DesignDNA["heroStyle"];
  displayFont: DesignDNA["displayFont"];
}

export type ArtDirectionPreferences = Partial<
  Pick<DesignDNA, "heroStyle" | "displayFont" | "radiusStyle" | "backgroundStyle">
>;

const RECENT_FINGERPRINTS: FingerprintRecord[] = [];

export function recordFingerprint(fp: FingerprintRecord) {
  RECENT_FINGERPRINTS.push(fp);
  if (RECENT_FINGERPRINTS.length > 6) {
    RECENT_FINGERPRINTS.shift();
  }
}

export function clearFingerprintsForTests() {
  RECENT_FINGERPRINTS.length = 0;
}

/**
 * Deterministic-yet-varied code selection from our 10 Art Directions.
 * Penalizes recently used directions, hue buckets, and fonts so repeated prompts stay visually fresh.
 */
export function selectArtDirection(
  prompt: string,
  surfaceMode: SurfaceMode,
  variationSeed = 0,
  preferences: ArtDirectionPreferences = {}
): ArtDirectionSpec {
  const lower = prompt.toLowerCase();
  const explicitDark = /\b(dark|night|obsidian|terminal)\b/.test(lower);
  const explicitLight = /\b(light|white|paper|editorial)\b/.test(lower);
  const devInfraContext = /(developer|sdk|cli|api|trace|latency|observability|terminal|devops|telemetry|debug|security)/.test(lower);

  const scored = ART_DIRECTIONS.map((dir) => {
    let score = 0;
    if (dir.domainAffinities.includes(surfaceMode)) score += 3;
    if (dir.keywords.test(lower)) score += 5;
    if (explicitDark && dir.mode === "dark") score += 8;
    if (explicitDark && dir.mode === "light") score -= 6;
    if (explicitLight && dir.mode === "light") score += 5;
    if (explicitLight && dir.mode === "dark") score -= 8;
    if (!explicitDark && !devInfraContext && dir.mode === "dark") score -= 6;
    if (/(crm|client|freelance|plumb|dispatch|fintech|expense|card|bill|ceramic|store|portfolio|motion)/.test(lower) && dir.mode === "light") {
      score += 2;
    }

    // Anti-repeat penalty against recent generations
    const recentSameDir = RECENT_FINGERPRINTS.filter((f) => f.directionId === dir.id).length;
    const hueBucket = Math.floor(dir.accentHue / 45);
    const recentSameHue = RECENT_FINGERPRINTS.filter((f) => f.hueBucket === hueBucket).length;
    score -= recentSameDir * 4 + recentSameHue * 1.5;

    const preferenceMatches = [
      !preferences.heroStyle || dir.heroArchetypes.includes(preferences.heroStyle),
      !preferences.displayFont || dir.displayFont === preferences.displayFont,
      !preferences.radiusStyle || dir.radiusStyle === preferences.radiusStyle,
      !preferences.backgroundStyle || dir.backgroundStyle === preferences.backgroundStyle,
    ].filter(Boolean).length;

    return { dir, score, preferenceMatches };
  }).sort((a, b) => b.score - a.score);

  const filtered =
    !explicitDark && !devInfraContext
      ? scored.filter((s) => s.dir.mode === "light")
      : explicitDark
      ? scored.filter((s) => s.dir.mode === "dark")
      : scored;
  const modePool = filtered.length > 0 ? filtered : scored;
  const hasPreferences = Object.values(preferences).some(Boolean);
  const maxPreferenceMatches = Math.max(...modePool.map((s) => s.preferenceMatches));
  // Stage 1's explicit design decisions outrank anti-repeat randomness. Keep variety among
  // directions that honor the most selected traits, then use the prompt score to order them.
  const pool = hasPreferences
    ? modePool.filter((s) => s.preferenceMatches === maxPreferenceMatches)
    : modePool;
  const top3 = pool.slice(0, 3);
  const picked = top3[Math.abs(variationSeed) % top3.length]?.dir ?? ART_DIRECTIONS[0];
  recordFingerprint({
    directionId: picked.id,
    hueBucket: Math.floor(picked.accentHue / 45),
    heroStyle: picked.heroArchetypes[0],
    displayFont: picked.displayFont,
  });
  return picked;
}

function toHexSafe(l: number, c: number, h: number): string {
  const color = oklch({ mode: "oklch", l, c, h });
  return formatCss(color);
}

/**
 * Generates an accessible OKLCH DesignDNA palette via `culori`, checking and auto-adjusting
 * lightness for both body text (`>= 4.5:1`) and primary accent buttons (`>= 4.5:1`).
 */
export function buildDnaFromArtDirection(
  dir: ArtDirectionSpec,
  overrides?: {
    hueShift?: number;
    heroStyle?: DesignDNA["heroStyle"];
    visualConcept?: string;
    referenceIds?: string[];
  }
): DesignDNA {
  const hueShift = Math.max(-30, Math.min(30, overrides?.hueShift ?? 0));
  const accentH = (dir.accentHue + hueShift + 360) % 360;
  const isDark = dir.mode === "dark";

  const canvasObj = oklch({
    mode: "oklch",
    l: isDark ? 0.11 : 0.988,
    c: dir.neutralChroma,
    h: dir.neutralHue,
  });
  const paper2Obj = oklch({
    mode: "oklch",
    l: isDark ? 0.15 : 0.96,
    c: dir.neutralChroma * 1.3,
    h: dir.neutralHue,
  });
  const surfaceObj = oklch({
    mode: "oklch",
    l: isDark ? 0.14 : 0.996,
    c: dir.neutralChroma * 0.5,
    h: dir.neutralHue,
  });

  let textL = isDark ? 0.97 : 0.17;
  let textObj = oklch({ mode: "oklch", l: textL, c: dir.neutralChroma * 1.5, h: dir.neutralHue });
  while (wcagContrast(textObj, canvasObj) < 7 && textL > 0.08 && textL < 0.99) {
    textL = isDark ? Math.min(0.99, textL + 0.02) : Math.max(0.08, textL - 0.02);
    textObj = oklch({ mode: "oklch", l: textL, c: dir.neutralChroma * 1.5, h: dir.neutralHue });
  }

  let accentL = dir.accentLightness;
  let accentObj = oklch({ mode: "oklch", l: accentL, c: dir.accentChroma, h: accentH });
  const whiteInk = oklch({ mode: "oklch", l: 0.99, c: 0.002, h: accentH });
  const darkInk = oklch({ mode: "oklch", l: 0.12, c: 0.01, h: accentH });

  const accentSoftL = isDark ? 0.21 : 0.95;
  const accentSoftC = Math.min(0.05, dir.accentChroma * 0.26);
  const accentSoftObj = oklch({ mode: "oklch", l: accentSoftL, c: accentSoftC, h: accentH });

  // Pick foreground ink polarity with higher contrast on accent and enforce >= 4.5:1
  // Also guarantee `accent` text over `accentSoft` background hits >= 4.7:1 on light surfaces
  const preferDarkInk = wcagContrast(darkInk, accentObj) > wcagContrast(whiteInk, accentObj);
  let fgObj = preferDarkInk ? darkInk : whiteInk;

  for (let step = 0; step < 12; step++) {
    const fgPass = wcagContrast(fgObj, accentObj) >= 4.7;
    const softPass = isDark
      ? wcagContrast(accentObj, accentSoftObj) >= 4.7
      : wcagContrast(accentObj, accentSoftObj) >= 4.7;
    if (fgPass && softPass) break;
    accentL = isDark ? Math.min(0.84, accentL + 0.03) : Math.max(0.24, accentL - 0.03);
    accentObj = oklch({ mode: "oklch", l: accentL, c: dir.accentChroma, h: accentH });
    fgObj = wcagContrast(darkInk, accentObj) >= wcagContrast(whiteInk, accentObj) ? darkInk : whiteInk;
  }

  let mutedL = isDark ? 0.74 : 0.42;
  let subtleL = isDark ? 0.66 : 0.46;
  while (!isDark && wcagContrast(oklch({ mode: "oklch", l: subtleL, c: dir.neutralChroma, h: dir.neutralHue }), paper2Obj) < 4.7 && subtleL > 0.25) {
    subtleL -= 0.02;
  }
  while (isDark && wcagContrast(oklch({ mode: "oklch", l: subtleL, c: dir.neutralChroma, h: dir.neutralHue }), paper2Obj) < 4.7 && subtleL < 0.85) {
    subtleL += 0.02;
  }
  if (!isDark && mutedL > subtleL) mutedL = subtleL - 0.03;

  return {
    mode: dir.mode,
    canvas: formatCss(canvasObj),
    paper2: formatCss(paper2Obj),
    surface: formatCss(surfaceObj),
    raisedSurface: formatCss(surfaceObj),
    text: formatCss(textObj),
    mutedText: toHexSafe(mutedL, dir.neutralChroma * 1.4, dir.neutralHue),
    subtleText: toHexSafe(subtleL, dir.neutralChroma, dir.neutralHue),
    border: toHexSafe(isDark ? 0.25 : 0.9, dir.neutralChroma, dir.neutralHue),
    borderStrong: toHexSafe(isDark ? 0.34 : 0.81, dir.neutralChroma * 1.5, dir.neutralHue),
    accent: formatCss(accentObj),
    accentHover: toHexSafe(
      isDark ? Math.min(0.86, accentL + 0.05) : Math.max(0.18, accentL - 0.05),
      dir.accentChroma,
      accentH
    ),
    accentSoft: formatCss(accentSoftObj),
    accentBorder: toHexSafe(isDark ? 0.45 : 0.74, Math.min(0.14, dir.accentChroma * 0.75), accentH),
    accentForeground: formatCss(fgObj),
    displayFont: dir.displayFont,
    bodyFont: dir.bodyFont,
    monoFont: "jetbrains-mono",
    radiusStyle: dir.radiusStyle,
    backgroundStyle: dir.backgroundStyle,
    density: dir.density,
    heroStyle: overrides?.heroStyle ?? dir.heroArchetypes[0],
    visualConcept: overrides?.visualConcept ?? dir.description,
    referenceIds: overrides?.referenceIds ?? [],
  };
}
