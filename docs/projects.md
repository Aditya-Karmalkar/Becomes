# Becomes — Generative Live Website Builder (`projects.md`)

**Becomes** is a live generative website and SaaS application builder built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS v4**, and **NVIDIA NIM** (`nvidia/nemotron-3.5-bolt-e4b` for structured UI synthesis and `black-forest-labs/flux.1-dev` for image generation).

Users enter a natural-language brief (or choose an example preset chip) on the initial hero canvas, and the entire page transforms in real time into a themed, multi-section website or web application — complete with interactive charts, code terminals, sortable data tables, billing usage meters, onboarding wizards, documentation layouts, e-commerce catalogs, or scroll-driven editorial stages. A persistent floating customization bar allows live follow-up edits with single-click undo history.

---

## 1. How the Project Works (End-to-End Flow)

```mermaid
flowchart TD
    A["User visits / (Home -> HeroSection)"] --> B["Enters prompt or clicks Preset Chip"]
    B --> C["POST /api/transform (mode: initial | edit)"]
    C --> D["Assemble System Prompt: DESIGN_SKILLS + Layout Matcher + Registry Context"]
    D --> E["NVIDIA NIM Chat Completion (response_format: json_object)"]
    E --> F["stripNulls + safeParseJson (with retry if invalid JSON)"]
    F --> G["Domain, StyleFamily, HeroStyle, Theme Preset & Field Sanitizers"]
    G --> H["Zod Validation (generatedSiteSchema.safeParse)"]
    H -->|Valid| I["Returns GeneratedSiteSpec (source: nvidia-nim)"]
    H -->|Invalid or Missing Key| J["generateFallbackSite() (source: fallback)"]
    I --> K["HeroSection updates siteSpec & CSS Variables on [data-theme-root]"]
    J --> K
    K --> L["SaasBlueprints dispatches Hero Architecture + Composable Sections"]
    L --> M["Async POST /api/image for heroBackdropUrl / ProductArtwork (Flux.1-dev)"]
```

### Step-by-Step Runtime Lifecycle

1. **Initial Landing Canvas (`src/app/page.tsx` → `src/components/HeroSection.tsx`)**
   - Renders the dark cobalt-horizon landing page (`becomes-landing`) with transparent navigation, frosted glass prompt composer card wrapped in `BorderBeam`, 5 clickable `EXAMPLE_PRESETS` chips (`Spend platform`, `Developer SDK`, `Design studio`, `Kids store`, `Client CRM`), and a `Generate` button (`ThinkingOrb` indicator when busy).
2. **Transform Request (`runTransform` in `HeroSection.tsx`)**
   - Sends `POST /api/transform` with `{ prompt, mode: "initial" | "edit", currentSpec }`.
   - In `"edit"` mode, the previous `siteSpec` is pushed onto the React `history[]` stack so the user can revert via the **Undo** button in the floating bottom customization bar.
3. **Server-Side AI Orchestration (`src/app/api/transform/route.ts`)**
   - Combines three prompt layers (System Design Skills + Dynamic Layout Recipe Matcher + Live Component Registry Catalog) and calls NVIDIA NIM via the `openai` SDK.
   - Cleans, coerces, sanitizes, and validates the response against `generatedSiteSchema` (`zod`).
4. **Live Theme Injection & Rendering (`HeroSection.tsx` → `SaasBlueprints.tsx`)**
   - `HeroSection` maps `spec.theme` tokens (`--color-paper`, `--color-paper-2`, `--color-surface`, `--color-ink`, `--color-ink-muted`, `--color-ink-subtle`, `--color-rule`, `--color-rule-strong`, `--color-accent`, `--color-accent-hover`, `--color-accent-soft`, `--color-accent-border`, `--color-accent-ink`), `--font-display`, and `--radius-*` directly onto `[data-theme-root]`.
   - Adaptive fixed header switches automatically based on `heroStyle`: floating pill capsule (`scenic-horizon`, `integration-network`), transparent light-ink overlay (`saturated-stage`, `shader-terminal`, dark themes), or frosted light bar.
   - `LiveText` animates changed copy by finding the common prefix, deleting stale characters, and typing updated characters smoothly.
5. **Asynchronous Imagery (`POST /api/image`)**
   - `ProductArtwork.tsx` (storefront cards) and `SaasBlueprints.tsx` (`scenic-horizon` or explicit `heroVisualPrompt` light heroes) fire non-blocking `POST /api/image` requests to NVIDIA NIM `black-forest-labs/flux.1-dev` with an in-memory LRU cache (`max 48 entries`) and fall back immediately to bespoke inline SVG illustrations or scenic CSS gradients if unavailable.

---

## 2. Prompts Given to the AI Model

Every `POST /api/transform` call builds a multi-part system prompt inside `src/app/api/transform/route.ts`:

```ts
content: `${DESIGN_SKILLS_SYSTEM_PROMPT}\n\n${layoutPromptContext}\n\n${registryContext}`
```

### Layer 1 — Core Design System & Anti-Slop Rules (`DESIGN_SKILLS_SYSTEM_PROMPT` in `src/lib/designSkillsPrompt.ts`)
Instructs the model acting as a principal product designer and frontend architect:
- **Surface Modes (`Persuade`, `Operate`, `Experience`)**:
  - *Persuade* (SaaS, fintech, devtools, AI platforms, retail): outcome headline under 8 words, problem subcopy in 10–15 words, real product UI or imagery above the fold.
  - *Operate* (CRMs, admin consoles, ops trackers): skip marketing fluff; lead with live KPIs, timeframe charts, and searchable records.
  - *Experience* (portfolios, design studios, cultural archives): editorial typography, hairline structure, omit pricing tables.
- **Anti-Slop & Copy Constraints**:
  - Bans generic AI clichés (`"Aura"`, `"LedgerFlow"`, `"Vantage"`, `"Lumine"`, `"Neone"`, `"Nexus"`, `"Acme"`, `"Curated"`, `"Elevate"`, `"Seamless"`, `"Revolutionize"`, `"Supercharge"`, `"Next-generation"`, `"All-in-one platform"`, `"Unlock the power of"`), emojis, dashes inside copy, and fabricated social proof.
  - Restricts `heroVisual: "fluid-orb"` strictly to AI, developer tools, tech, or digital studios (never e-commerce stores).
- **8-Part UI Prompt Architect (`layoutPlan`)**: Requires writing a dense 1–2 sentence `layoutPlan` before any other JSON field summarizing Product Context, Visual Direction, Layout Grid, Ordered Section Sequence, Real UI Component System, and Interaction/Motion.
- **4 Style Families**, **7 Hero Architectures**, **31 Section Keys**, **6 Domain Blueprints**, **20 Theme Preset Keys** (19 listed in `DESIGN_SKILLS_SYSTEM_PROMPT` + optional custom `theme` object), and the complete strict JSON schema.
- **Edit Mode Directive**: Guides the model when passed `{ mode: "edit", instruction, currentSpec }` to either apply surgical updates or pivot `blueprint` / `brandName` / `heroStyle` cleanly if the user requests a completely different business.

### Layer 2 — Dynamic Structural Layout Matcher (`getMatchingLayoutPromptContext(prompt)` in `src/lib/layoutPromptsCatalog.ts`)
Distills the **105 precision structural prompts** from `layout prompts.md` without overflowing the LLM context window:
- Prepends `LAYOUT_PROMPTS_CORE_RULES`: 1200–1360px container caps (640px for focused contact forms), 8px icon-text / 16px control spacing, single-line `whitespace-nowrap` table cells, `tabular-nums`, and strict 2-divider discipline on chart widgets (header + footer only).
- Matches `prompt` against regex patterns across 14 `LAYOUT_PROMPT_RECIPES` (`feature-grid`, `resource-cta`, `timeline`, `team-grid`, `social-proof`, `testimonials`, `newsletter`, `dashboard-widgets`, `contact-section`, `docs-layout`, `billing-portal`, `onboarding-wizard`, `site-footer`) and injects up to **5 tailored structural specs** for that exact prompt.

### Layer 3 — Live Registry Context (`getLiveRegistryContext()` in `src/lib/componentRegistry.ts`)
- Lists all **16 installed and re-skinned UI modules** (`@kibo-ui/*`, `@ui-layouts/*`, `@beui/*`, `@rare-ui/*`, `prompts-md/*`, `libraries-dev/*`) with import paths and usage guidance.
- Fetches live `registry.json` indexes from `@kibo-ui`, `@ui-layouts`, `@beui`, and `@rare-ui` (with a 1.8s timeout and 15-minute memory cache) so the model stays aware of available registry components.

### Layer 4 — Image Generation Prompting (`src/app/api/image/route.ts`)
Every visual request sent to `black-forest-labs/flux.1-dev` wraps the generated `heroVisualPrompt` or product `imagePrompt` with:
```txt
${prompt}. Clean natural daylight, crisp editorial composition, no overlaid text or watermarks.
```

---

## 3. How Output Generation & Validation Work (`POST /api/transform`)

1. **Input Validation**: Parses body against `requestSchema` (`prompt`: 1–3000 chars, `mode`: `"initial" | "edit"`, `currentSpec`: optional `GeneratedSiteSpec`).
2. **Model Selection & Call**:
   - Uses `NVIDIA_PRIMARY_MODEL` (`initial`) or `NVIDIA_FAST_MODEL` (`edit`), defaulting to `nvidia/nemotron-3.5-bolt-e4b` via `NVIDIA_BASE_URL` (`https://integrate.api.nvidia.com/v1`).
   - Sends `response_format: { type: "json_object" }`, `max_tokens: 4500`, `temperature: mode === "edit" ? 0.2 : 0.45`.
   - If `safeParseJson(rawText)` fails (after stripping `<think>...</think>` reasoning blocks, markdown fences, and trailing commas), performs **1 automatic retry** at `temperature: 0.2` before falling back.
3. **Null Stripping (`stripNulls`)**: Recursively converts `null`/`undefined` optional fields returned by the LLM into `undefined` so Zod `.optional()` schemas don't reject partial objects.
4. **Deterministic Coercion**:
   - `coerceBlueprint()`: Inspects prompt domain keywords (`ecommerce`, `portfolio`, `dark-developer`, `saas-workspace`, `fintech-editorial`, `ai-platform`) and prevents non-workspace prompts from mistakenly defaulting to `saas-workspace`.
   - `coerceStyleFamily()`: Routes `"modern white"` / `"light mode"` prompts to `modern-saas`, observability/trace prompts to `dark-tech`, brutalist prompts to `neo-brutal`, and portal/shutter/record-label prompts to `portal-editorial`.
   - `coerceHeroStyle`: Matches `"scenic-horizon"`, `"integration-network"`, `"saturated-stage"`, or `"shader-terminal"` when prompt signals match, otherwise honors the model's valid `heroStyle`.
   - `coercePreset()` & **Surface Locking**: Resolves one of 20 OKLCH presets in `THEME_PRESETS`, and locks `paper`, `paper2`, `surface`, `ink`, and `rule` to clean preset tokens unless the user explicitly asks for a custom background color (`explicitCustomSurface`).
5. **Per-Field Sanitizers**: Defensive normalization for `products`, `projects`, `features`, `tabItems`, `comparisonSpec`, `faqItems`, `problemSolution`, `processSteps`, `metricsGrid`, `eventStream`, `statementFold`, `blogPosts`, `featureGridItems`, `resourceCards`, `milestones`, `teamMembers`, `testimonials`, `newsletterSpec`, `contactInfo`, `dashboardWidget`, `docsSpec`, `billingSpec`, `onboardingSpec`, `pricing` (`tiers` + `comparisonRows`, automatically omitted for storefronts, portfolios, and workspace apps), and `heroMockup` (`metrics` string/object coercion, `rows`, `chartSeries`, `codeSnippet`).
6. **Final Schema Gate**: Validates `merged` with `generatedSiteSchema.safeParse(merged)`. Returns `{ spec: validated.data, source: "nvidia-nim", model }` on success, or `{ spec: domainBase, source: "fallback" }` on mismatch.

---

## 4. Tech Stack & External Services

### Core Packages (`package.json`)
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `16.4.6` | App Router framework (`cacheComponents` & `partialPrefetching` enabled, Turbopack dev/build) |
| `react` / `react-dom` | `19.3.0` | UI runtime |
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Utility-first CSS with CSS variable `@theme inline` token mapping |
| `openai` | `^7.65.0` | OpenAI-compatible client pointed at NVIDIA NIM API |
| `zod` | `^4.6.7` | Runtime schema validation (`generatedSiteSchema`, API request validation) |
| `motion` | `^14.14.0` | Scroll-linked parallax, split shutters, shared-layout tabs, odometer & spring physics |
| `recharts` | `^3.11.3` | Responsive grouped vertical bar charts with hover tooltips (`DashboardWidgetGridSection`) |
| `lucide-react` | `^1.84.0` | Clean consistent stroke icons across widgets, tables, docs, and sections |
| `radix-ui` | `^1.8.1` | Accessible primitive composition (`Slot` in `Button` / `Badge`) |
| `class-variance-authority` | `^0.7.1` | Variant styling (`buttonVariants`, `badgeVariants`) |
| `clsx` + `tailwind-merge` (`cn`) | `^2.1.1` / `^3.7.1` | Conditional class merging (`src/lib/utils.ts`) |
| `border-beam` | `^1.4.1` | Animated perimeter beam glow (`libraries.dev`) on composer cards, inputs & code terminals |
| `thinking-orbs` | `^0.3.2` | Dotted 3D-projection loading orb (`size={20}`) shown during live AI generation |

### Fonts Loaded (`src/app/layout.tsx`)
All served locally via `next/font/google` CSS variables:
- `--font-jakarta` (`Plus Jakarta Sans` 500/600/700) — default SaaS display face
- `--font-dm-sans` (`DM Sans` 400/500/600) — crisp body copy
- `--font-jetbrains-mono` (`JetBrains Mono` 400/500) — tabular metrics, timestamps, code blocks, trace IDs
- `--font-newsreader` (`Newsreader` 400/500/600) — editorial display & italic accent word highlights
- `--font-space-grotesk` (`Space Grotesk` 500/600/700) — technical / Brutalist display voice

### Environment Variables (`.env`)
| Variable | Role |
| :--- | :--- |
| `NVIDIA_API_KEY` | Bearer token for NVIDIA NIM chat & image endpoints |
| `NVIDIA_BASE_URL` | Base URL for OpenAI-compatible chat API (`https://integrate.api.nvidia.com/v1`) |
| `NVIDIA_PRIMARY_MODEL` | Primary Stage-2A generator (`nvidia/nemotron-3.5-super-vl-120b-a12b`) |
| `NVIDIA_FAST_MODEL` | Fast NIM fallback/edit model |
| `GEMINI_API_KEY`, `GEMINI_PRIMARY_MODEL`, `GEMINI_FAST_MODEL` | Secondary verified free-tier provider (`gemini-3.1-flash-lite-preview`) |
| `GROQ_API_KEY`, `GROQ_PRIMARY_MODEL`, `GROQ_FAST_MODEL` | Verified fast backup provider (`openai/gpt-oss-120b` / `qwen/qwen3.8-27b`) |
| `NVIDIA_IMAGE_GEN_MODEL` | Image model configuration (`black-forest-labs/flux.1-dev` used in `/api/image`) |
| `NVIDIA_CODE_MODEL`, `NVIDIA_IMAGE_EDIT_MODEL`, `NVIDIA_VISION_MODEL`, `NVIDIA_EMBED_MODEL`, `NVIDIA_RERANK_MODEL`, `NVIDIA_SAFETY_MODEL` | Configured auxiliary NVIDIA NIM model identifiers |

### Component Registries & MCP Servers
- **`components.json`**: shadcn `new-york` style (`rsc: true`, `cssVariables: true`) connected to 5 registries: `@beui`, `@rare-ui`, `@ui-layouts`, `@react-bits`, `@kibo-ui`.
- **`.mcp.json`**: Configures 4 Model Context Protocol servers for development tooling: `shadcn`, `devlibs` (`https://mcp.devlibraries.com/mcp`), `kibo-ui`, and `lightswind-ui`.

---

## 5. Complete Project Structure & File Reference

### Root Configuration & Reference Documents
- `package.json` / `pnpm-lock.yaml` / `pnpm-workspace.yaml` — Dependencies, build scripts (`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`), and pnpm `10.20.0` workspace lock.
- `next.config.ts` — Enables `cacheComponents: true`, `partialPrefetching: true`, and `@tailwindcss/turbopack` CSS loader rule.
- `tsconfig.json` — TypeScript `strict: true`, `@/*` path alias to `./src/*`, excludes reference folders (`Templates`, `ui-skills-main`, `skills-main`, `.agents`).
- `eslint.config.mjs` — ESLint 9 + Next.js core-web-vitals config.
- `components.json` / `.mcp.json` — Registry endpoints and MCP server definitions.
- `AGENTS.md` — Next.js 16 workspace instructions reminding agents to verify breaking API changes in local docs.
- `AI_GENERATION_GUIDE.md`, `components.md`, `prd and mvp.md`, `style.md`, `llms.txt`, `SKILL.md`, `README.md` — Architecture notes, UI skill guides, design system rules, and product specifications.
- `prompts.md` — Source specifications for the 4 signature design families (`portal-editorial`, `dark-tech`, `neo-brutal`, `modern-saas`) + Hallmark `<design-harness>`.
- `layout prompts.md` — Catalog of 105 layout prompts covering navbars, heroes, pricing, feature grids, timelines, teams, testimonials, newsletters, tables, Recharts dashboard widgets, docs, billing, onboarding, and e-commerce flows.
- `public/` — Static SVG icons (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
- `Templates/`, `skills-main/`, `ui-skills-main/`, `.agents/` — Local reference templates and installed agent skills (excluded from TypeScript build).

### `src/app/` — App Router & API Routes
| File | What It Does |
| :--- | :--- |
| `src/app/layout.tsx` | Configures all 5 Google Fonts, SEO/OpenGraph metadata, and root `<html>`/`<body>` layout. |
| `src/app/page.tsx` | Server entry rendering `<HeroSection />`. |
| `src/app/globals.css` | Tailwind v4 `@import` + `@theme inline`, root OKLCH design tokens, semantic status & code block tokens (`--color-code-bg`, `--color-status-ok/warn/danger`), dark obsidian-cobalt landing gradient, motion duration variables, and `focus-visible` accessibility rings. |
| `src/app/api/transform/route.ts` | Main AI generation & live-edit API endpoint calling NVIDIA NIM, applying prompt matching, registry context, JSON repair/retry, style/blueprint/theme coercion, field sanitization, and Zod validation. |
| `src/app/api/image/route.ts` | Image generation API endpoint calling NVIDIA NIM `flux.1-dev` (`1024x768`, `1024x1024`, or `1280x768`), caching base64 data URLs in memory and returning `{ fallback: true }` gracefully if unavailable. |

### `src/lib/` — Domain Schemas, Prompts, Themes & Utilities
| File | What It Does |
| :--- | :--- |
| `src/lib/siteGenerator.ts` | Defines Zod schemas (`siteThemeSchema`, `blueprintSchema`, `styleFamilySchema`, `heroStyleSchema`, `sectionKindSchema`, `generatedSiteSchema`, plus all 20+ section payload schemas), TypeScript types, `EXAMPLE_PRESETS`, and `generateFallbackSite(prompt)`. |
| `src/lib/designSkillsPrompt.ts` | Exports `DESIGN_SKILLS_SYSTEM_PROMPT` codifying the 8-part Architect Plan, anti-slop rules, domain mappings, 7 hero architectures, 31 sections, and JSON output schema. |
| `src/lib/layoutPromptsCatalog.ts` | Distills `layout prompts.md` into `LAYOUT_PROMPTS_CORE_RULES`, 14 `LAYOUT_PROMPT_RECIPES`, and `getMatchingLayoutPromptContext(prompt)`. |
| `src/lib/componentRegistry.ts` | Exports `INSTALLED_COMPONENT_CATALOG` (16 items) and async `getLiveRegistryContext()` with 15-minute cached registry lookups. |
| `src/lib/themes.ts` | Defines `ThemePresetId` and 20 `THEME_PRESETS` OKLCH palettes (`default`, `designprompts-cobalt`, `dark-tech`, `neo-brutal`, `portal-amber`, `cobalt-sky`, `emerald-craft`, `violet-studio`, `warm-terracotta`, `midnight-cobalt`, `ocean-depths`, `forest-canopy`, `tech-innovation`, `modern-minimalist`, `arctic-frost`, `golden-hour`, `botanical-garden`, `sunset-boulevard`, `desert-rose`, `midnight-galaxy`). |
| `src/lib/ease.ts` | Framer Motion / Motion easing curves (`EASE_OUT`, `EASE_DRAWER`) and spring presets (`SPRING_PRESS`, `SPRING_SWAP`, `SPRING_MOUSE`) adapted from `@beui/ease`. |
| `src/lib/utils.ts` | Tailwind class merge helper `cn()`. |
| `src/lib/hooks/use-hover-capable.ts` | Pointer-capability media query hook `(hover: hover) and (pointer: fine)` used by `TiltCard` to disable tilt on touch screens. |

### `src/components/` — Page Shell, Blueprint Engine & Visual Primitives
| File | What It Does |
| :--- | :--- |
| `src/components/HeroSection.tsx` | Top-level client state machine managing `prompt`, `followUp`, `siteSpec`, `history[]` undo stack, `isTransforming`, auto-hiding header behavior, adaptive transformed navbar (floating pill / transparent overlay / frosted light), landing hero composer, and bottom floating live-edit bar. |
| `src/components/SaasBlueprints.tsx` | Master site renderer: handles dedicated views (`EcommerceStorefront`, `EditorialPortfolio`, `SaasWorkspaceShell`) plus the modular SaaS engine supporting all 7 `heroStyle` architectures (`scenic-horizon`, `saturated-stage`, `integration-network`, `shader-terminal`, `split-showcase`, `bento-spotlight`, `centered-beam`), `EditorialHeadline`, macOS-chromed `HeroProductWindow` with vertical bar visualizer, `CodeTerminalWindow`, high-contrast dark `Recommended` pricing cards + comparison matrix, and dispatching all 31 composable sections. |
| `src/components/PromptsSections.tsx` | Implements 8 specialized interactive sections from `prompts.md`: `PortalScrollStage` (scroll-driven parting doors + `-webkit-text-stroke` index numeral), `EventStreamSection` (selectable trace waterfall), `BentoObservatorySection` (3-col checks, throughput bars, code diff), `MetricsBorderGrid`, `ProblemSolutionSection`, `ProcessStepsSection`, `BlogIndexSection`, and `ClosingBannerSection`. |
| `src/components/LayoutPromptSections.tsx` | Implements 13 layout sections distilled from `layout prompts.md` & Architect templates: `FeatureGridSection` (with micro-UI bento vignettes), `ResourceCtaGridSection`, `MilestoneTimelineSection`, `TeamGridSection`, `SocialProofStatsSection`, `TestimonialsCarouselSection`, `NewsletterSplitSection`, `DashboardWidgetGridSection` (540px Recharts grouped bar chart + searchable/sortable single-line DataTable + pagination), `ContactDirectorySection`, `FooterDirectorySection`, `DocsLayoutSection`, `BillingPortalSection` (threshold-colored usage meters + invoice status badges), and `OnboardingWizardSection` (4-step setup wizard with `scaleX` progress bar & `aria-live`). |
| `src/components/ProductArtwork.tsx` | Renders e-commerce product thumbnails: fires non-blocking `POST /api/image` requests when `imagePrompt` is provided, falling back cleanly to 7 domain-aware SVG studio motifs (`vessel`, `textile`, `paper`, `light`, `play`, `botanical`, `abstract`). |
| `src/components/SaasCharts.tsx` | Lightweight interactive SVG data visualizations (`SaasAreaChart` with smooth Bezier curves + hover inspect tooltip and `MiniSparkline`). |
| `src/components/LiveText.tsx` | Diffed typing/deleting inline text animator respecting `prefers-reduced-motion`. |
| `src/components/InteractiveGridBackground.tsx` | High-DPI `<canvas>` background renderer supporting `ascii-grid`, `dot-matrix`, `hairline-grid`, and `solid` patterns using live CSS theme colors and subtle ambient/cursor heat cells. |

### `src/components/ui/` — Re-Skinned UI Component Library
| File | Origin | Exports & Purpose |
| :--- | :--- | :--- |
| `animated-counter.tsx` | `@rare-ui/animated-counter` | `AnimatedCounter` — animated number transitions for pricing & KPI figures |
| `animated-tabs.tsx` | `@ui-layouts/tabs` | `TabsProvider`, `TabsBtn`, `TabsContent`, `useAnimatedTabs` — spring shared-layout tab switcher |
| `announcement.tsx` | `@kibo-ui/announcement` | `Announcement`, `AnnouncementTag`, `AnnouncementTitle` — hero launch pill |
| `badge.tsx` | shadcn + `cva` + Radix `Slot` | `Badge`, `badgeVariants` — `default`, `solid`, `secondary`, `outline` pills |
| `button.tsx` | shadcn + `cva` + Radix `Slot` | `Button`, `buttonVariants` — `default`, `outline`, `secondary`, `ghost`, `link` + `pill` size |
| `comparison.tsx` | `@kibo-ui/comparison` | `Comparison`, `ComparisonItem`, `ComparisonHandle` — interactive drag before/after slider |
| `faq.tsx` | `@rare-ui/faq` | `Faq` — spring-physics accordion Q&A cards |
| `fluid-orb.tsx` | `@rare-ui/fluid-orb` | `FluidOrb` — WebGL GLSL fractional Brownian motion shader orb for tech/AI/studio pages |
| `input.tsx` | shadcn | `Input` — tokenized single-line input control |
| `marquee.tsx` | `@ui-layouts/marquee` | `Marquee` — infinite continuous horizontal strip (logos, materials, disciplines) |
| `progressive-carousel.tsx` | `@ui-layouts/progressive-carousel` | `ProgressSlider`, `SliderContent`, `SliderWrapper`, `SliderBtnGroup`, `SliderBtn` — auto-advancing walkthrough slider |
| `scroll-motion.tsx` | Custom (`motion/react`) | `ScrollProgressBar`, `HeroEntrance`, `ScrollReveal`, `ParallaxFrame` |
| `scroll-progress.tsx` | `@rare-ui/scroll-progress` | `ScrollProgress` — floating corner progress ring & jump-to-section menu |
| `status.tsx` | `@kibo-ui/status` | `Status`, `StatusIndicator`, `StatusLabel` — animated ping status indicator (`online`, `offline`, `maintenance`, `degraded`) |
| `tilt-card.tsx` | `@beui/tilt-card` | `TiltCard` — pointer-reactive 3D spring perspective container (hover devices only) |

---

## 6. Supported Blueprints, Style Families, Hero Architectures & Sections

- **6 Domain Blueprints (`blueprintSchema`)**: `fintech-editorial`, `dark-developer`, `ai-platform`, `saas-workspace`, `ecommerce-storefront`, `editorial-portfolio`.
- **4 Style Families (`styleFamilySchema`)**: `modern-saas`, `dark-tech`, `neo-brutal`, `portal-editorial`.
- **7 Hero Architectures (`heroStyleSchema`)**: `centered-beam`, `scenic-horizon`, `saturated-stage`, `integration-network`, `split-showcase`, `bento-spotlight`, `shader-terminal`.
- **31 Composable Sections (`sectionKindSchema`)**: `marquee-strip`, `interactive-tabs`, `comparison-split`, `feature-splits`, `feature-grid`, `resource-cta`, `timeline`, `team-grid`, `social-proof`, `testimonials`, `newsletter`, `dashboard-widgets`, `contact-section`, `site-footer`, `docs-layout`, `billing-portal`, `onboarding-wizard`, `problem-solution`, `process-steps`, `metrics-grid`, `event-stream`, `bento-observatory`, `portal-stage`, `blog-index`, `store-catalog`, `portfolio-index`, `workspace-ops`, `contrast-band`, `closing-banner`, `faq`, `pricing`.

---

## 7. Becomes V2 Compositional Engine & Upgrade Architecture

Becomes V2 upgrades the in-place live website generator into a **Two-Path, surface-aware, stateful workspace, SaaS, and creative application engine** grounded by `DESIGN.md`, `docs/design-methodology.md`, and compact structural cards under `design/references/`, while preserving `/` as an instant live canvas with zero iframe sandbox.

### V2 Multi-Provider Routing (`.env`)
Ordered bounded fallback chain in `src/engine/providers/router.ts` (`["nvidia-nim", "groq", "gemini"]`):
- **`NVIDIA_PRIMARY_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b`**: Default Stage-1/Stage-2A model (`chat_template_kwargs: { enable_thinking: false }`).
- **`GROQ_PRIMARY_MODEL=openai/gpt-oss-120b` / `GROQ_FAST_MODEL=qwen/qwen3.8-27b`**: High-speed free-tier OpenAI-compatible backup (`src/engine/providers/groq.ts`).
- **`GEMINI_PRIMARY_MODEL=gemini-3.1-flash-lite-preview` / `GEMINI_FAST_MODEL=gemini-3.1-flash-lite-preview`**: Free-tier JSON-mode backup (`src/engine/providers/gemini.ts`).
- **`NVIDIA_IMAGE_GEN_MODEL=black-forest-labs/flux.1-dev`**: Context-aware image generation via `POST /api/image`.

### V2 Architecture & Directory Map (`src/engine/`)
| File | What It Does |
| :--- | :--- |
| `src/engine/schemas/siteV2.ts` | Zod schemas for `SiteSpecV2`, `IntentContract`, immutable `DesignContract`, `compositionPathSchema` (`"fast" \| "creative"`), recursive `UINode` (`MAX_TREE_DEPTH = 10`, `MAX_NODES_PER_PAGE = 64`, `MAX_PAGES_PER_SITE = 6`), Fast Path composites + 9 Creative Path primitives (`Container`, `Cluster`, `Heading`, `Text`, `Button`, `Badge`, `MetricFigure`, `Card`, `Divider`, `InteractiveControl`), and `v1ToV2Adapter`. |
| `src/engine/providers/` | `router.ts` (`callWithProviderFallback`), `nim.ts` (thinking-strip & JSON extraction), `groq.ts`, `gemini.ts`. |
| `src/engine/design/` | `contract.ts` (curated 6-card library selector `selectSingleReferenceCard`, pure-black ink softening, `buildVerifiedDesignContract` enforcing `culori` contrast >= `7.0:1` body text and >= `4.7:1` muted/accent text), `artDirections.ts`, `dna.ts`. |
| `src/engine/prompts/v2Prompts.ts` | Compact Decide -> Build -> Edit prompts: Stage-1 `IntentContract` + `DesignContract` planner (`buildStage1PlannerPrompt`), Stage-2A single-reference Fast/Creative page composer (`buildStage2PagesPrompt`), Stage-2B parallel dataset generator (`buildStage2DatasetsPrompt`), and Stage-3 scoped patch editor (`buildStage3EditPrompt`). |
| `src/engine/generation/` | `orchestrator.ts` (parallel Stage 2A/2B orchestration, bounded `maxAlternatives: 1` discard-and-regenerate, optional `visualFirst` experiment mode, empty placeholder pruning, workspace `DataTableCrud` enforcement, Creative non-SaaS recovery), `qualityLinter.ts` (10 itemized Refactoring UI & structural checks + `shouldDiscardAndRetry`), `seededData.ts`, `fixtures.ts` (`Visitly Care`, `ParcelOps`, `Ledgerline`, `Koto Objects`). |
| `src/engine/editing/patchEngine.ts` | Immutable semantic patch engine (`updateProps`, `updateDNA`, `addNode`, `removeNode`, `moveNode`, `updateNav`, `updateDataset`, `fullRegenerate`) with revision bumps and tree validation. |
| `src/engine/state/sessionStore.tsx` | Tab-isolated `sessionStorage` persistence (`becomes:v2:session:<tabId>`), `?route=` browser history navigation (`pushState` / `popstate`), undo/redo stacks, and interactive CRUD (`addRecord`, `updateRecord`, `deleteRecord`), Kanban, Scheduler, and Cart mutations. |
| `src/engine/rendering/` | `themeTokens.ts` (`dnaToCssVars`), `HeroStageV2.tsx`, `WorkspaceComponentsV2.tsx` (`DataTableCrud` with stage filters & interactive `Details` edit drawer, `KanbanBoard`, `ScheduleTimeline`, `DocsReader`, `BillingView`, `CommerceCatalog`, `OnboardingFlow`), `MarketingComponentsV2.tsx`, `PrimitiveComponentsV2.tsx` (`CalculatorWidget`, `RevealListWidget`, `QuestionToggleWidget`, typography & layout primitives), and `CompositionalRenderer.tsx`. |
| `src/engine/export/projectExporter.ts` | Client/server `fflate` ZIP bundler generating a standalone Next.js 16 + Tailwind project (`package.json`, `src/spec.json`, `src/components/SiteRenderer.tsx`) supporting both Fast Path sections and Creative Path primitives with zero secrets/diagnostics. |
| `src/app/dev/design-lab/` | Dev-only (`notFound()` in production unless `ENABLE_DESIGN_LAB="true"`) interactive gallery for inspecting all V2 surface fixtures. |

### Known Constraints & Rollback
- Free-tier provider endpoints (`NVIDIA NIM`, `Groq`, `Gemini AI Studio`) are intended for development and verification capacity; production scaling requires upgraded API quotas or dedicated inference.
- `POST /api/transform` accepts `version: "v2"` (default `"v1"` when omitted so V1 callers remain backward compatible). Rolling back `/` to V1 only requires pointing `HeroSection.tsx` back to `version: "v1"` and `<SaasBlueprints />`.

### Verification Suite
- `pnpm lint`: ESLint (`0 errors`).
- `pnpm test`: Vitest unit tests (`tests/unit/v2.test.ts`, `14` tests covering schemas, `DesignContract` tokens & contrast checks, Refactoring UI action hierarchy & pure-black softening, curated reference retrieval, Creative Path validation, adapters, patch mutations, and ZIP export sanitization).
- `pnpm test:e2e`: Playwright + `@axe-core/playwright` verification (`tests/e2e/becomes.spec.ts`, `4` deterministic E2E suites covering landing hero, multi-page navigation, CRUD, undo/redo, ZIP export, tab isolation, Creative Path interactive calculator, and `/dev/design-lab`).
- `scripts/verify-live-benchmark.mjs`: Live end-to-end Chromium verification across `crm`, `saas`, `calculator`, and `museum` briefs at `1440x900` and `390x844`.

