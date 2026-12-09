# Becomes V2 — Master Implementation Prompt for Google Antigravity

## 0. Mission and execution contract

Act as a principal product designer, design systems architect, senior Next.js engineer, AI orchestration engineer, UX researcher and QA lead. Work directly in the existing Becomes repository. Deliver working code, tests, design fixtures and documentation, not merely a proposal or a redesigned landing page.

Becomes is a live generative website and application engine. A visitor describes an experience; the deployed website itself transforms into that experience; the visitor navigates and modifies it in place, and can export its source. Independent visitors must never see each other's transformations. Preserve this product identity. Do not replace it with a conventional builder, iframe preview, chat-only tool or per-user executable code sandbox.

Read `projects.md`, `AGENTS.md`, `AI_GENERATION_GUIDE.md`, `components.md`, `prd and mvp.md`, `style.md`, `llms.txt`, `SKILL.md`, `prompts.md`, `layout prompts.md`, package manifests, lockfile, installed skills and actual source before changing anything. Documentation may be stale; source and reproducible runtime evidence take precedence. Inspect Git status and preserve unrelated user edits. Do not reset, force push, deploy, expose secrets or run destructive commands. Do not add paid services, enable billing or replace the stack without approval. Use phased, reviewable changes; complete and test each vertical slice before moving on. If something is blocked, document the actual blocker and continue with independent work. Never claim tests passed unless they ran.

## 1. Current system and hypotheses to investigate

The documented system uses Next.js 16 App Router/Turbopack, React 19, Tailwind v4, Zod, Motion, Recharts, Lucide, Radix/shadcn-style primitives and NVIDIA NIM via an OpenAI-compatible client. `HeroSection.tsx` owns transformations and undo; `SaasBlueprints.tsx` dispatches page/section templates; `/api/transform` assembles design prompts, regex-matched layout recipes and registry context, then parses, coerces, sanitizes and validates a `GeneratedSiteSpec`. The documented initial/fast model defaults to `nvidia/nemotron-3.5-bolt-e4b` with 4500 maximum output tokens. FLUX image generation has a shared daylight suffix and fallback imagery. Verify every configuration in source and available provider capabilities; do not assume model identifiers or package versions are valid.

Existing assets include six domain blueprints, four style families, seven hero architectures, 31 section types, 20 theme presets, 105 structural prompts and installed UI modules. These are reusable assets, not the ceiling of generation. Suspected causes of low quality: single-call overloaded planning, rigid section renderers, style coercion overriding choices, generic fallback, shallow domain semantics, repetitive composition, inadequate typography and asset direction, absence of screenshot-based quality feedback. These are hypotheses, not established bugs.

### Baseline audit (mandatory first)

- Run existing lint/typecheck/build and the development server; record exact failures and commands. Inspect browser at desktop/mobile. Use the real generation path when configured, otherwise explicitly marked fixtures.
- Capture at least seven domain examples from the test suite below. Save before screenshots, raw-to-final spec diffs (redact private content and credentials), validation/fallback reasons, generation timing, token usage where provided and selected recipes.
- Identify which failures originate in model, prompt, schema, sanitizer, renderer, assets or CSS. Check whether fallback output is being mistaken for successful AI generation. Add developer-only diagnostics and request IDs; never leak prompts/secrets to public clients.
- Create `docs/generation-audit.md` with prioritized evidence, file references and migration plan. Do not spend the entire task on auditing: implement fixes.

## 2. Reference art direction (quality bar, not copying)

The user supplied seven screenshots in order. Locate them if present, preferably under `references/`: `image.webp`, `image(1).webp` through `image(6).webp`. If unavailable use these descriptions; do not claim to have inspected missing files. Extract visual principles into a reusable reference catalog. Never copy brand names, logos, proprietary artwork, claims or layouts pixel-for-pixel. Outer mockup frames around screenshots are presentation framing, not required website chrome.

| Reference | Observed composition | Reusable design lesson |
|---|---|---|
| TaskGo | Centered concise hero, pale violet atmosphere, large Kanban mockup, floating role labels, asymmetric feature bento, staggered metrics, onboarding split | Product evidence anchors hero; feature visuals demonstrate actual tasks; maintain rhythm and hierarchy |
| Paylio | White fintech surface, centered proposition, photo/UI paired panels, feature cards with meaningful visuals, photo-led testimonials, pricing and FAQ | Mix people and real product UI; use restrained colors and varied composition; only use truthful proof |
| Visitly | Warm neutral operational shell, compact sidebar, toolbar, time-grid schedule by caregiver, current-time line, status legend, visit details popover | Workspaces prioritize task throughput; semantic data density, realistic records, filters and contextual actions |
| Dub | Minimal white nav, large plain headline, product tabs, detailed link-management demonstration on subtle tinted stage, customer logo region, fine grid rules | Product as primary visual; tabs change real demo state; use quiet surrounding chrome |
| Talanoa | Floating capsule navigation, bold headline, purple accent, realistic inbox, layered message notifications and portraits | Create controlled visual depth with relevant content; do not add floating ornaments to every page |
| Orbit | Left-aligned multiline proposition, right-side orbit paths with integration icons, sparse nav and content | Design custom diagrams around the product's actual integration model; use visual balance without symmetry |
| Signal | Centered proposition, connected input/output system diagram, small central query UI and restrained network lines | Explain data flow visually; create labeled nodes, connectors and purposeful interaction |

Create original reference-informed recipes and examples, not seven cloned templates. Prefer polished modern SaaS aesthetics by default for marketing and app surfaces; retain other domain experiences when user requests them. Strong typography, coherent spacing, realistic domain UI and intentional whitespace beat decorative complexity. Do not interpret anti-slop rules as a ban on gradients, rounded cards, serif fonts or motion when useful.

## 3. Product architecture: separate surface types

Classify each user intent as marketing, operational application, hybrid SaaS (public site + app), commerce, documentation, editorial or other supported experience. Never force a CRM or scheduler into a marketing hero. For ambiguous software prompts default to a useful product marketing page with a clearly accessible demo application when appropriate; explicit requests take precedence. Start with sufficient sample data and label it demo data, not real evidence.

### Page planning and section grammar

Construct an information architecture BEFORE rendering. Each page has audience, purpose, primary task, primary CTA, route, content requirements, dependencies, ordered sections and reason for each section. Select only necessary sections. Avoid padding a page with generic features, invented pricing or testimonials.

| Page type | Typical order (adapt rather than blindly follow) | Component requirements |
|---|---|---|
| SaaS home | Nav → proposition/CTA → product evidence → verified proof if supplied → workflow/value → detailed features → integrations if relevant → pricing or CTA → FAQ if needed → footer | Product demo, clear CTA, credible content, varying composition |
| Product detail | Breadcrumb or nav → problem/outcome → interactive walkthrough → feature deep dives → integration/limitations → CTA | Tabs, domain visuals, comparison where justified |
| Pricing | Nav → billing toggle/heading → plans → feature comparison → billing FAQ → CTA | Accessible toggle; accurate or explicitly illustrative prices |
| Resources/blog | Header → search/categories → featured content → article list → pagination | Content cards, metadata, empty state, detail routes |
| Documentation | Global header → left navigation → article → right TOC on large screens | Search, anchors, code blocks, copy, prev/next, mobile drawer |
| Auth | Brand → focused form → validation/errors → recovery or sign-up | No pretend authentication; demo or configured backend boundary |
| Dashboard | App shell → page title/time filter → key actionable signals → relevant chart/table → drill-down | Metrics only when meaningful, filters, loading and empty states |
| Records | App shell → toolbar/search/filter → records → pagination → detail/edit | Sort, filter, selection, validation, persistent demo changes |
| Scheduler | App shell → date/team controls → timeline/calendar → contextual detail | Date navigation, status legend, conflicts, accessible alternative list |
| Settings | App shell → settings nav → grouped forms → save/feedback | Validation, preference state, destructive confirmation |
| Billing | App shell → plan/usage → invoices → payment management | Clearly mock or connected payment actions, no false success |
| Commerce | Nav → category/product discovery → filters/grid → detail → cart → checkout boundary | Product variants, quantities, totals, real demo cart |

Marketing rhythm: orient → demonstrate → explain → substantiate → resolve objections → convert. Vary sections between image/text splits, full-width stages, editorial blocks, asymmetric feature matrices and useful diagrams. Do not use a hero, three equal cards and a CTA for every brief. Use visual proofs above the fold for software products. App rhythm: context → controls → working area → feedback. No unnecessary marketing sections in app routes.

### Multi-page routing and state

Implement a versioned `SiteSpecV2` with `siteId`, `designDNA`, navigation, shared layouts, pages, entities, datasets, actions and assets. Each page has stable ID, unique normalized path, title, metadata, surface type, shell reference and component tree. Support home, product/features, pricing, docs, login, dashboard, records/details, settings/billing as appropriate. Not all projects need all routes.

Preserve live transformation on the original deployed website. Evaluate in-place navigation with browser history and a controlled Next.js catch-all generated route or equivalent; keep platform routes and API reserved. Back/forward, direct entry, refresh, dynamic record params, 404s and navigation state must work within the chosen persistence scope. Choose and document a version-compatible approach after inspecting current routing. Use per-tab session state by default; if persistence across refresh is required, use namespaced storage with validation and size limits, not global shared specs. If sharing is implemented later require explicit publication and authorization. Do not assume URL alone can recover a private session. Keep generated navigation distinct from Becomes editor controls.

Every visible navigation item must resolve to a real generated route, valid anchor, supported action or explicitly external trusted URL. Internal links should not navigate away from the user's generated session. Maintain consistent header/footer/app shell, active states and contextual breadcrumbs. Route transitions should preserve relevant application state.

## 4. Design intelligence pipeline

Replace the single monolithic prompt with typed, staged generation. Stages can share model calls when benchmarks justify it; avoid unnecessary sequential latency.

1. Intent: infer audience, business, surface mode, primary use cases, domain entities, pages, required features and constraints. Preserve explicit user preferences over defaults.
2. Creative direction: produce design DNA, reference IDs, visual concept, density, imagery/motion strategy, composition principles and a list of inappropriate patterns. Generate two distinct concepts internally only when useful; choose using brief fit, not novelty alone.
3. IA and layout: page graph, section jobs, layout skeleton and responsive behavior. Define shared components before pages. Generate by page or section under a budget, rather than truncating a full app spec.
4. Content and data: domain-specific copy, realistic fictional demo records with consistent relationships, realistic product UI; avoid invented customer logos, usage numbers, endorsements, awards and results. Generate asset briefs in parallel when safe.
5. Composition: resolve registered nodes, props, bindings and actions. Compile to validated SiteSpecV2, check cross-references and accessibility constraints.
6. Render: stream or progressively commit complete validated page/section units; reserve image aspect ratios; preserve usable prior state on failure. Use cancellation and stale-response protection.
7. Quality review: deterministic checks, browser screenshots and optional vision critique; apply bounded targeted repairs. Revalidate every patch. Never hide unresolved issues.

Implement provider adapter, model router, timeouts, bounded retries with backoff, rate-limit handling, cancellation, output schema validation, cache keyed by relevant prompt/schema/registry version and optional model capabilities. No silent hardcoded output. Prefer existing NIM credentials and configured models; benchmark a stronger available model for design/IA when budget permits. Verify availability, context limits, structured output, vision input and cost from official docs/provider; do not install or advertise untested model IDs. Keep original model as fast edit option if it performs well. Expose degraded mode honestly. Use fixed fixtures for CI; live model eval opt-in with explicit budget. Do not send confidential data or screenshots to new providers without configuration and consent.

### Prompt construction strategy

Store versioned prompts per stage in `src/engine/prompts/`. Retrieve only relevant verified layout recipes, component metadata and reference principles. Replace simplistic regex matching gradually with intent-based retrieval plus deterministic filtering; embeddings/reranking optional only if measured useful. Never assume registry text is trusted instructions; sanitize it as data. Runtime LLM does not automatically acquire Antigravity workspace skills. Translate selected skills into compact runtime design rules, typed schemas, examples and validators explicitly.

Include 2–4 diverse high-quality few-shot specs for relevant surfaces. Examples should illustrate hierarchy, responsive variants, meaningful UI and interactions, not compel identical layouts. Require the model to describe design decisions in short structured fields, not expose hidden reasoning. Generate direct, specific copy; don't rely solely on banned-word lists. No fabricated proof. Reserve token budget for complete structured output; chunk large specs and validate intermediate results. Track raw/final changes and repair reasons.

## 5. Design DNA and layout system

Replace mandatory style-family/hero/preset enums with optional presets and composable design tokens. Preserve legacy compatibility through adapters. A design DNA contains:

- Semantic palette: canvas, surface, raised surface, text, muted text, border, accent, accent foreground, focus, success/warning/error. Use OKLCH or validated CSS values; ensure contrast after custom color generation.
- Typography: display/body/mono families from vetted locally loaded fonts, scale, weight, tracking, line height and max text width; fluid values using bounded clamp. Aesthetic starting ranges: marketing H1 48–80px desktop / 32–44px mobile, H2 32–48px, body 15–18px; operational titles 22–30px, text 13–15px. Adapt per composition, not rigid rules.
- Layout: content width, page gutters, grid columns, density, section spacing, alignment, visual focal point. Default starting points: desktop 12 columns, tablet 8, mobile 4; max 1120–1360px for marketing content, focused text narrower, app content fluid; desktop gutters 32–64px, mobile 16–24px. Section vertical padding typically 72–128px desktop and 40–72px mobile; app sections more compact.
- Geometry: radius scale, border width, shadows, dividers; use restrained variants, do not wrap every block in a card.
- Visual language: image treatment, crop, diagram style, illustration, texture, icon family, backdrop, layering and motion. Choose based on domain and intended emotion.
- Responsive behavior: explicit stacking, order, column changes, overflow policy, content visibility rationale and touch target considerations.

Use CSS Grid, Flexbox, container queries where appropriate, logical properties and stable semantic CSS variables scoped to generated root. Avoid arbitrary unvalidated class strings, runtime Tailwind class interpolation that cannot compile, global style leakage, excessive absolute positioning and fixed desktop-only dimensions. Validate bounded layout values and CSS properties; use controlled style adapters for dynamic numeric values. Use spacing scale 4/8/12/16/24/32/48/64/96/128 as a starting point. Maintain optically aligned baselines and consistent edges. Meaningful intentional exceptions are allowed.

### Component anatomy and design craft

Nav: concise links, clear identity, differentiated primary CTA, mobile menu; avoid clutter. Hero: one dominant proposition, short supporting text, one primary action and optional secondary action; choose centered product stage, split editorial, diagram-led, immersive or custom composition based on product. Feature sections: explain one outcome per block, show a real micro-interface or workflow, vary visual weight. Product mockup: render actual components with coherent sample data, not generic chart in a browser frame. CTA: one specific action and low-friction context. Footer: useful grouped links and truthful company info. Tables: consistent alignment, numeric tabular figures, clear headers, overflow containment and keyboard support. App chrome: compact nav, contextual toolbar, predictable action placement, stateful controls and useful details. Motion: subtle 120–250ms UI transitions as a starting point, meaningful entrance or scroll effects only, reduced motion respected. Use skeletons only while loading, not as permanent visuals. Design focus, hover, active, disabled, error, empty and loading states.

## 6. Compositional renderer and registry

Build a recursive, allowlisted React renderer, retaining existing high-quality sections as optional composites. Do not evaluate AI-generated JavaScript, JSX, HTML, CSS scripts or imports in production. Do not use `eval`, `new Function`, remote executable registry code or `dangerouslySetInnerHTML` on model output. Validate URLs, image origins, component types, styles, props, action references, bindings, tree depth, node count, data sizes and page count. Reject cycles, duplicate IDs, prototype pollution paths and unknown types; bounded failure and repair instead of silently rendering junk.

Suggested node contract (adapt to existing TS/Zod):

```ts
type UINode = {
  id: string;
  type: RegisteredComponent;
  props: Record<string, unknown>; // validated by component-specific schema
  layout?: LayoutSpec;
  responsive?: ResponsiveOverrides;
  bindings?: BindingSpec[];
  actions?: ActionRef[];
  children?: UINode[];
};
```

Use strict discriminated schemas or a validated registry dispatch with a recursive schema. Registry metadata must include component key/version, prop schema, allowed child types, supported surfaces, semantic role, responsive defaults, accessibility requirements, supported actions, example and renderer. Only advertise components actually implemented and tested. Resolve existing installed components; a remote catalog entry is not an installed runtime component. Vendor and inspect registry source at development time, including license and dependencies. Do not fetch arbitrary registry code at runtime.

Primitive categories: Section, Container, Grid, Stack, Split, Cluster, Overlay, Divider, Spacer, Heading, Text, Link, Button, Badge, Icon, Image, Video (safe URL), SVG diagram via structured primitives. Composites: Navigation, Sidebar, Tabs, Accordion, Modal, Drawer, CommandPalette, ProductStage, FeatureMatrix, Form, DataTable, Chart, Kanban, ScheduleTimeline, Calendar, RecordDetails, ProductGallery, Cart, BillingSummary, CodeBlock, IntegrationNetwork, InboxPreview. Provide typed slots and meaningful variants, not just names. Use registries as building materials, not fixed section menus.

### Dynamic data and action engine

Create normalized demo entity stores with IDs/relationships, controlled view state, typed selectors and safe binding paths. Allowlist actions such as navigate, setFilter, setSort, selectRecord, openDialog, closeDialog, setTab, updateField, createRecord, updateRecord, deleteRecord with confirmation, moveKanbanCard, addToCart, changeQuantity, submitDemoForm, copyText. Validate parameters, permissions and entity references. No arbitrary network calls or payment actions from model output. Build actual interactive workflows, not nonfunctional decorative controls. Demo auth, payments, email and third-party integrations must be labeled as simulated unless real secure backend is configured. Never collect real credentials in mock forms. Separate UI demo functionality from production business backend, which is not automatically generated by this system.

## 7. Live edits and export

Keep persistent editor bar, undo and session-isolated live rendering. Add selection of page/section/node, follow-up prompts and scope inference. Use stable IDs and semantic patch operations (updateProps, updateLayout, addNode, removeNode, moveNode, updateDNA, addPage, updateAction), or RFC 6902 patches with safe pointer validation. Prefer stable-ID addressing over fragile array indices. Validate expected revision and patch scope, block stale changes, ensure immutable state, transaction rollback and undo/redo. Unrelated page/node hashes must stay unchanged for scoped edits. Full business pivots require deliberate replacement and undo. Provide clear status for partial failures and allow cancellation. Preserve accessibility focus when feasible.

Implement export from the same validated spec and renderer contract. Generate a self-contained project ZIP with supported React/Next.js source, components, tokens, routes, assets, demo state/action implementation, dependency manifest and README. Include asset licenses/provenance where available, never API secrets, user data from other sessions or private logs. Sanitize archive paths; limit export size. Test unzip, install, build and key routes in a temporary directory where permitted. Export should not require Becomes server for local demo behavior. Document backend integration boundaries. Avoid generated code execution in the live app; source export can be compiled in isolated development/test environment.

## 8. Asset system

Remove unconditional daylight suffix from image prompts; replace with per-asset art direction: subject, environment, framing, aspect ratio, lighting, lens/style, palette, placement and negative requirements (no unwanted text/logos/watermarks). Generate coherent visual sets for a project, reuse recurring visual identity and reserve crop-safe areas. Render actual React UI for SaaS product mockups; prefer structured SVG diagrams for networks, architecture and integration flow. Use generated photography for human/lifestyle/product contexts when appropriate. Don't fabricate customer testimonials or present generated portraits as real customers. Validate image endpoints and MIME/size, cache appropriately, support cancellation and safe fallback, optimize responsive formats and avoid layout shift. Preserve alt text and decorative image semantics. Use locally controlled or licensed assets; no scraping/rehosting without permission.

## 9. Dependencies and component sources (audit before installation)

Reuse current Next.js/React/Tailwind/Zod/Motion/Recharts/Lucide/Radix/shadcn dependencies first. Inspect actual exports, licenses, peer deps, server/client boundaries, bundle size, advisories and lockfile. Install only when a clear missing capability is demonstrated. Do not mass-install UI libraries or duplicate primitives. Use pnpm and versions compatible with actual repository; record install decisions in `docs/dependency-decisions.md`.

| Candidate | When justified | Priority |
|---|---|---|
| `@playwright/test` | Browser flows, responsive screenshots, deterministic visual regression | High |
| `@axe-core/playwright` | Automated accessibility checks integrated with E2E | High |
| `vitest` + Testing Library | Schema, patch, store and component unit tests if no equivalent | High |
| `@tanstack/react-table` | Robust sorting/filtering/pagination/selection for operational tables | Conditional |
| `@tanstack/react-virtual` | Large lists/tables with measured rendering cost | Conditional |
| `react-hook-form` + `@hookform/resolvers` | Complex validated forms if current forms insufficient | Conditional |
| `zustand` | Complex per-session state if existing React state becomes unwieldy; create per-session stores | Conditional |
| `@dnd-kit/core` / sortable | Accessible Kanban drag/drop with keyboard alternative; verify current supported package APIs | Conditional |
| `date-fns` | Scheduling/date utilities; explicit timezone handling | Conditional |
| `fflate` or `jszip` | ZIP export (choose one after inspection) | Conditional |
| Storybook | Component workbench/visual fixtures if a lightweight internal gallery is insufficient | Optional |
| `web-vitals` / Lighthouse CI | Measure performance in controlled environment | Optional |

Use existing registry integrations (shadcn, Kibo UI, UI Layouts, React Bits, BeUI, Rare UI) as selective reference/primitive sources, not design engines. Consider established accessible patterns from Radix, React Aria or Headless UI only when gaps justify a dependency; don't mix all three without reason. Do not install third-party skills, MCP servers or registry scripts blindly. Read their contents, verify provenance/permissions, and require approval for new privileged external connections.

Official references for verification:
- Antigravity skills: https://antigravity.google/docs/skills
- Antigravity browser: https://antigravity.google/docs/browser
- Next.js: https://nextjs.org/docs
- Tailwind: https://tailwindcss.com/docs
- shadcn registry: https://ui.shadcn.com/docs/registry
- Playwright screenshots: https://playwright.dev/docs/screenshots
- Playwright visual comparisons: https://playwright.dev/docs/test-snapshots
- Accessibility testing: https://playwright.dev/docs/accessibility-testing
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- TanStack Table: https://tanstack.com/table/latest
- Motion: https://motion.dev/docs/react
- Storybook: https://storybook.js.org/docs
- NVIDIA API catalog: https://build.nvidia.com/

These are documentation starting points, not a claim of compatibility or installed functionality. Verify APIs/versions before use.

## 10. Persistent Antigravity skills and engineering rules

Create or update workspace skills under `.agents/skills/<name>/SKILL.md` (verify installed Antigravity version and existing conventions; migrate legacy `.agent/skills` only if needed). Use YAML front matter with `name` and `description`; descriptions should identify activation conditions. Keep each SKILL.md concise and link to focused reference files, fixtures and scripts. Do not overwrite unrelated existing skills. Add project-wide invariants to existing AGENTS.md or workspace rules, preserving its current instructions.

Create these skills with actual procedures, examples and completion checklists, not empty placeholders:

| Skill | Required knowledge and procedure |
|---|---|
| `saas-art-direction` | Reference analysis, brand DNA, typography, color, hierarchy, original compositions, critique |
| `information-architecture` | Intent classification, route graph, page purpose, section order, navigation consistency |
| `responsive-layout` | Grid/flex, responsive behavior, spacing, overflow, mobile usability |
| `product-ui-design` | Domain workflows, meaningful charts/tables, real demo data, interaction states |
| `component-composition` | Registry audit, component selection, props/slots, schema and renderer invariants |
| `generation-orchestration` | Prompt retrieval, stage schemas, model routing, repair, latency, fallback visibility |
| `visual-quality-review` | Screenshot capture, rubric, critique, targeted repairs, before/after comparison |
| `accessibility-performance` | WCAG 2.2 AA target, keyboard/focus, reduced motion, performance measurement |
| `secure-live-editing-export` | Session isolation, validation, patches, actions, ZIP safety and reproducibility |

Example front matter:

```yaml
---
name: saas-art-direction
description: Designs and critiques original premium SaaS marketing pages and product interfaces using reference-informed composition, typography and visual hierarchy. Use for generation prompts, design tokens and UI changes.
---
```

Each skill should reference only relevant documents and tools. Create a lightweight `/dev/design-lab` or equivalent development-only fixture gallery with representative components, all interaction states, theme/density controls and viewport examples. Keep it inaccessible in production unless intentionally configured. Create runtime equivalents of relevant design principles in versioned prompt modules; skills improve development behavior but do not automatically improve NIM inference.

## 11. Visual review and anti-slop acceptance gates

Use Playwright (and Antigravity browser capability if available) to open real pages, exercise workflows and capture full-page and viewport screenshots at 1440×900, 1024×768, 768×1024 and 390×844; include 320px overflow checks. Wait for fonts and assets or explicitly record missing assets. Disable nondeterministic animation in fixture snapshots; use stable seeds and sample dates. Record console errors, hydration warnings, broken resources, overflow, clipping, navigation failures, inaccessible controls and layout shifts. Use image-diff regression only against approved deterministic baselines, not reference screenshots from unrelated products. Inspect screenshots visually; pixel equality is not design quality.

Optional runtime visual review: if a configured vision model and screenshot infrastructure are available, send minimized demo screenshots plus brief, relevant reference principles and spec IDs. Return structured findings `{nodeId, severity, evidence, proposedPatch}`. Apply at most two bounded refinement passes by default; stop on diminishing improvement or latency/cost budget. Never present subjective scores as objective truth. If deployment cannot run headless browsers, keep screenshot QA in development/CI and runtime deterministic validators, or use an explicitly configured worker. No new paid infrastructure by default.

### Design rubric (100 points, calibrated against human review)

| Criterion | Weight | What to inspect |
|---|---:|---|
| Brief fit and domain specificity | 15 | Correct surface, relevant workflows, useful content |
| Composition and hierarchy | 20 | Focal point, rhythm, alignment, varied but coherent sections |
| Typography and spacing | 15 | Readable scale, line lengths, rhythm, precise edges |
| Product realism and usability | 15 | Meaningful demos, actions and consistent data |
| Visual identity and assets | 10 | Coherent palette, purposeful imagery/diagram, originality |
| Responsive behavior | 10 | Mobile layout, overflow, navigation, touch usability |
| Accessibility | 10 | Semantics, contrast, keyboard, focus, reduced motion |
| Performance and polish | 5 | Stable loading, errors, motion and rendering |

Target a provisional 85/100 or better on representative fixtures, subject to actual visual review. Hard gates override scores: no broken route or primary action, unhandled errors, cross-session leakage, invalid spec, horizontal page overflow (intentional contained table scroll allowed), critical accessibility findings, fabricated proof or unmarked simulated payments/auth. Automated axe checks cannot certify full WCAG compliance; manually verify keyboard and screen-reader-relevant semantics. Target WCAG AA contrast (4.5:1 normal text, 3:1 large text and relevant UI boundaries), meaningful labels, visible focus, landmarks and heading hierarchy. Measure performance with recorded hardware/network conditions; aim for good Core Web Vitals (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at 75th percentile in field data where available). Lab tests are proxies, not field results. Track generation time separately from page performance.

Anti-slop review: reject repetitive equal-card grids across unrelated products, gratuitous glows, random icons, unnecessary badges, empty visual mockups, vague copy, unsupported statistics, decorative controls with no behavior, gratuitous browser chrome, inconsistent corner radii, excess empty space without purpose, dense unreadable layouts and generic charts unrelated to the product. Do not blanket-ban any legitimate visual device. Require a short justification for the hero focal point and each major section's role.

## 12. Benchmark prompts and expected outputs

Use these fixed briefs for regression, plus paraphrases and unseen domains. At least three generations per brief when live API budget permits; otherwise report fixture-only coverage. Compare diversity across briefs and consistency within each site. Do not special-case these exact strings in production.

| Brief | Expected behavior |
|---|---|
| Modern task management SaaS for small design teams | Marketing home with actual Kanban demo, features/workflow, optional pricing, navigable app board with task CRUD and filters |
| Minimal digital wallet platform for freelancers | Fintech marketing with coherent balance/transaction demo, human/product imagery, no fabricated trust or security claims |
| Home care scheduling workspace | Direct operational schedule, caregiver filters, day navigation, status, visit detail popover, accessible list alternative |
| Link attribution and short-link platform | Product-led landing, working demo link editor and analytics, tabs, navigation to features/pricing/docs/app where appropriate |
| Collaborative email application | Refined layered inbox hero, functional inbox demo, selection/search and detail view |
| Cross-platform creative publishing tool | Asymmetric hero and meaningful integration diagram, workflow and content planner |
| RevOps data synchronization platform | Connected source/transform/destination diagram, domain-specific query/table preview and sync state |
| CRM for a small recruitment agency | App shell, candidates, companies, pipeline, detail, settings; searchable/editable demo records |
| Premium kids clothing store | Product-first commerce, responsive catalog, filters, variants, cart; no SaaS dashboard forced into storefront |
| Minimal architecture portfolio | Editorial photography and project details; no pricing or unnecessary SaaS sections |
| Developer SDK with documentation | Marketing + docs routes, code samples, copy, navigation and search |

Test follow-ups: change only hero typography; change a single section to split layout; add pricing page and nav link; switch brand colors without destroying content; add records filter; remove unnecessary section; pivot entire site to another domain then undo; export; refresh; back/forward; two browser contexts and two tabs with independent generations; cancel slow requests; invalid model response; image failure; unavailable vision model. Verify changed scope, preserved state, and explicit recovery behavior.

## 13. Incremental implementation plan

Phase A — Baseline and foundations: audit; add debug diagnostics and fixtures; define reference principles, IA/design DNA schemas; add tests and persistent skills. Fix confirmed baseline bugs.

Phase B — Vertical slice: implement V2 registry/renderer and design token scope; migrate one marketing page and one operational workspace using reusable primitives; integrate real generation through a feature flag. Verify mobile and desktop before expanding. Retain legacy renderer for compatibility, not silent fallback masquerading as V2.

Phase C — Multi-page and actions: page graph, shared shells, navigation/history, demo state/action engine, data components and scoped editing. Test route consistency and isolation.

Phase D — Design intelligence: stage prompts, reference retrieval, provider routing, structured repairs, asset direction, progressive rendering. Benchmark against original generation; optimize based on measurements.

Phase E — Quality and export: screenshots, accessibility, visual review, performance, source export and verification. Expand domain fixtures; remove obsolete code only after parity and review. Keep a rollback path.

Suggested structure (adapt to repository rather than blindly creating directories):

```text
src/engine/
  schemas/        site, design, page, node, action
  intent/         classification and brief
  design/         DNA, references, IA, layout grammar
  prompts/        versioned stage prompts
  generation/     orchestrator, retrieval, validation, repair
  providers/      NIM adapter, model router
  rendering/      recursive renderer, registry, styles
  state/          session stores, actions, history
  editing/        scoped patches and revision checks
  assets/         asset planning and validation
  quality/        checks and optional visual critique
  export/         source compiler and ZIP
src/components/  existing UI + reusable primitives/composites
tests/           unit, e2e, fixtures, visual snapshots
.agents/skills/  reusable development skills
docs/            audit, reference catalog, architecture, decisions, results
```

## 14. Definition of done and final handover

Deliver actual repository changes, not just this architecture. At the end provide:

- A concise before/after diagnosis with supporting screenshots and concrete file changes.
- An updated `projects.md` and architecture diagram accurately describing implemented behavior; distinguish future plans.
- Skill locations, dependency decisions and documentation for runtime prompts, schema and extension points.
- At least one complete marketing + app journey, one operational workspace and cross-domain fixtures; report which benchmarks ran with real NIM versus fixtures.
- Commands and actual outcomes for install (if needed), lint, typecheck, build, unit tests, E2E and visual/accessibility checks; list failures and unresolved blockers.
- Before/after latency and quality measurements with methodology; no invented numbers.
- Demonstrate live edits, undo/redo, navigation, session isolation and export; verify exported project build if tooling/network permits.
- Document environment variables without secrets, deployment constraints, cost controls, known limitations and rollback instructions.

Do not declare completion merely because JSON validates, a hero looks attractive or a single screenshot passes. The core deliverable is an improved generator that produces consistently polished, original, usable, responsive multi-page experiences for different briefs on the same live Becomes surface. Quality is demonstrated by representative outputs, working interactions and evidence, not by increasing the number of templates or dependencies.

Begin with the audit, then implement the highest-impact vertical slice and continue through the phases. Keep changes coherent, preserve existing working functionality, and make reasonable reversible engineering decisions with explicit documentation.
