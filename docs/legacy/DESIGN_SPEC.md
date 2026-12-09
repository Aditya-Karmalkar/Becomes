# Becomes Design Specification (`DESIGN_SPEC.md`)

Derived from Parts 2–10 of `Becomes Design Upgrade Brief for Antigravity.md`.

## 1. Ten Design Principles
1. **Product-first hero:** Hero displays realistic domain UI (>=70% fidelity with real labels, statuses, numbers) or a purposeful concept diagram — never lone decorative orbs or empty gradients.
2. **One disciplined accent on a neutral ramp:** Color signals action and status, not filler gradients.
3. **Typography creates hierarchy:** Tight display tracking (`-0.02em` to `-0.04em`), max two weights per family, `text-wrap: balance`, `tabular-nums` on numbers, body measure under `70ch`.
4. **Structure as information:** 1px hairline dividers, column guides, and hierarchical radii (`control < card < shell`).
5. **Domain specificity:** Real entity nouns, units, times, locations, and mathematically consistent totals.
6. **Subtle depth:** Low-alpha stacked shadows; glassmorphism reserved only for overlapping floating cards.
7. **Mode-driven density:** Spacious marketing cadence (`96–128px` section spacing) vs dense operational app shell (`36–44px` rows, `13–14px` text).
8. **Purposeful imagery:** Art-directed photography/product visuals or SVG node diagrams with blurred fallback gradients — never blank boxes.
9. **Full interactive states:** `hover`, `focus-visible`, `active`, `disabled`, `loading`, and `empty` states; WCAG AA contrast; `prefers-reduced-motion` support.
10. **One memorable moment per page:** Everything else stays structured and calm.

## 2. Ten Code-Selected Art Directions (`src/engine/design/artDirections.ts`)
1. **Soft Sky:** Airy violet/sky gradient hero, soft `12/20px` radii, full task-board crop (`TaskGo`).
2. **Hairline Grid:** Off-white canvas, `1px` column guides, dot texture, crisp grotesk, black primary (`Dub`).
3. **Warm Ops:** Warm greige surface, sharp status colors, mono timestamps/IDs, dense schedule/CRM (`Visitly`).
4. **Glass Float:** Cool light grey, glass notification cards overlapping workspace window (`Talanoa`).
5. **Diagram First:** Crisp white canvas, SVG concept/connector diagram hero (`Orbit` / `Signal`).
6. **Photo Led:** Portrait/lifestyle split panels, high-contrast inverted pricing tier (`Paylio` / `Paytio`).
7. **Editorial Serif:** Serif display (`Newsreader` / `Fraunces`), hairline rules, text-led calm rhythm.
8. **Dark Terminal:** Near-black obsidian canvas, single signal accent, copyable terminal/traces (`MagUSD`).
9. **Neo Brutal:** High-contrast borders, bold flat tint blocks, sharp offsets.
10. **Quiet Finance:** Deep navy ink + warm paper contrast, serif numerals, restrained blue (`Ramp` / `Ledgerline`).

Selection executes deterministically in TypeScript (`selectArtDirection`) using domain keywords, tone hints, and an anti-repetition penalty against recent fingerprints (direction, hue bucket, display font, hero archetype).

## 3. Multi-Provider Fallback & Launch Guardrails
- **Ordered provider chain:** `Gemini` (when `GEMINI_API_KEY` is configured) -> `NVIDIA NIM` (`NVIDIA_API_KEY`) -> `Groq` (`GROQ_API_KEY`) -> localized domain baseline.
- **Launch guardrails (`src/engine/guardrails.ts`):** Per-visitor sliding-window rate limiter, TTL normalized prompt cache, and `DAILY_SPEND_CAP_USD` budget limiter.

## 4. Six Benchmark Test Prompts & Evaluation Rubric (1–5 scale)
Prompts:
1. Client CRM for a freelance designer (app)
2. Dispatch and scheduling for a plumbing company (operations dashboard)
3. Developer tool for tracing slow API requests (marketing, dark)
4. Online store for handmade ceramics (storefront)
5. Portfolio for a motion designer (portfolio)
6. Expense cards and bill pay for small businesses (fintech, photo led)

Rubric dimensions: Hierarchy, Hero Realism, Typography, Color Discipline, Spacing Rhythm, Content Specificity, Component Polish, Responsiveness (`1440px` / `768px` / `390px`), Motion Restraint, Distinctiveness.
