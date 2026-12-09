# Becomes Design System & Methodology (`DESIGN.md`)

This document defines the runtime design architecture for **Becomes** (`/`). It separates **design decisions** (locked once per site revision) from **semantic composition** (token names only) so generated sites maintain consistent visual identity across routes without collapsing into uniform SaaS templates.

---

## 1. Core Principles

1. **Intent precedes aesthetic:** Classify surface mode (`marketing`, `workspace`, `commerce`, `editorial`, `docs`, `hybrid`, `interactive`) and required user tasks (`IntentContract`) before picking layout or chrome. Honor single-page requests without inventing extra routes.
2. **Content & data before boxes:** Synthesize realistic fictional entities, consistent quantities/totals, and explicit demo disclaimers prior to composing containers. Never fabricate customer logos, star ratings, or metrics.
3. **Immutable per-site `DesignContract`:** The Decide stage authors exact validated design tokens (`palette`, `fonts`, `typeScale`, `spacing`, `radius`, `shadow`, `layout`, `motion`, `signature`). The Compose stage consumes **token enum keys only** (`surfaceRole`, `textRole`, `spacingKey`, `radiusKey`). Scoped CSS variables apply cleanly to `[data-theme-root]`.
4. **Two composition paths, shared runtime:**
   - **Fast path:** Established curated section blocks (`HeroStage`, `MetricStrip`, `DataTableCrud`, `CommerceCatalog`, etc.) for clear SaaS, operational CRM/scheduler, docs, and retail briefs.
   - **Creative path:** Flexible assembly of atomic & semantic primitives (`Section`, `Container`, `Stack`, `Grid`, `Split`, `Cluster`, `Heading`, `Text`, `Button`, `Badge`, `MetricFigure`, `Card`, `Divider`, `InteractiveControl`) enabling question-led sites, single-stat annual reports, interactive calculators, or interactive exhibits without forcing a hero/bento/pricing/CTA stack.
5. **Context-calibrated restraint & Refactoring UI mechanics:** Do not globally ban borders, diagrams, serif type, or focus rings. Programmatically enforce Refactoring UI rules in tokens, components, and the 10-check quality linter:
   - Soften extreme optical `#000000` black on light surfaces (`#0F172A` charcoal slate).
   - Separate panels via whitespace, surface tint (`surfaceAlt`), and layered overhead shadows (`--v2-shadow-subtle`, `--v2-shadow-elevated`) instead of heavy border stacking.
   - Maintain a clear 3-tier action hierarchy (`primary` accent fill, `secondary` hairline outline, `tertiary` ghost link), enforcing `<= 2` primary buttons per page via automatic demotion.
   - Bound root-level primitives inside centered readable rails (`max-w-5xl px-5 sm:px-8`) so compositions never collide flush against viewport edges.
   - Record all 10 itemized checks (`qualityChecks[]`) and trigger bounded discard-and-regenerate (`max 1` alternative composition within strict latency budget) when critical structural checks fail or fallbacks trigger.

---

## 2. Per-Site `DesignContract` Representation

Every generated `SiteSpec` carries an explicit immutable `designContract` (compiled onto `[data-theme-root]` CSS variables):

```ts
{
  direction: string;            // Selected aesthetic direction (e.g., "quiet technical editorial")
  signature: string;            // Single purposeful focal moment (e.g., "interactive stage funnel" | "shared meal split calculator")
  palette: {
    mode: "light" | "dark";
    canvas: string;             // Primary ground (OKLCH/hex, contrast checked)
    surface: string;            // Elevated card/panel
    surfaceAlt: string;         // Subtle secondary band ground
    text: string;               // Primary ink (>= 7:1 on canvas)
    muted: string;              // Secondary copy (>= 4.7:1 on canvas/surfaceAlt)
    border: string;             // Quiet hairline rule
    borderStrong: string;       // Interactive control / emphasized card rule
    accent: string;             // Single primary action & selection hue
    accentText: string;         // High-contrast ink over accent (>= 4.7:1)
    accentSoft: string;         // Subtle tint for active nav / highlights
    focus: string;              // Keyboard focus ring color
    positive: string;           // Semantic success ink/surface
    warning: string;            // Semantic attention ink/surface
    danger: string;             // Semantic error ink/surface
  };
  fonts: {
    display: DisplayFontKey;
    body: BodyFontKey;
    mono: "jetbrains-mono" | "geist-mono";
  };
  typeScale: { caption: number; body: number; title: number; section: number; display: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number; section: number };
  radius: { none: 0; control: number; panel: number };
  shadow: { none: "none"; raised: string };
  layout: { maxWidth: number; readingWidth: number; density: "compact" | "balanced" | "airy" };
  motion: { fast: number; normal: number; slow: number };
  responsive: { small: "stack"; medium: "adapt"; large: "grid" };
}
```

### Semantic Consumption Enums (Compose Stage)
- `spacingKey`: `"none" | "xs" | "sm" | "md" | "lg" | "xl" | "section"`
- `textRole`: `"caption" | "body" | "title" | "section" | "display"`
- `surfaceRole`: `"canvas" | "surface" | "surfaceAlt" | "accent" | "transparent"`
- `radiusKey`: `"none" | "control" | "panel"`

No raw hex colors, arbitrary pixel utilities, or off-scale Tailwind classes are allowed in generated component trees.
