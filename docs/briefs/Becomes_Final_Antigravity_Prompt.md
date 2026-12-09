# Becomes — Final evidence-driven implementation prompt for Antigravity

## 0. Mission and precedence

Act as a senior product designer, frontend architect, LLM systems engineer and test engineer. Work in the existing Becomes repository and implement improvements, not just a proposal. Becomes is a deployed website that transforms itself in place into whatever experience an individual visitor describes: SaaS, CRM, commerce, editorial, documentation, unconventional interactive experiences and more. Preserve independent sessions, natural-language edits, undo, functional navigation and the intended source ZIP export. Do not turn it into a conventional chat-and-preview builder or an arbitrary-code execution sandbox.

This document supersedes conflicting recommendations in `Becomes_V2_Antigravity_Master_Prompt.md`. Read that document for the original product requirements, reference design descriptions, security, export, responsive and multi-page details; read `projects.md`, AGENTS.md, existing skills, prompts, package manifest, lockfile and implementation. Source and reproducible observations take precedence over documentation. Do not blindly execute both prompts or double the architecture. In particular, do NOT add nine new skills, six agents, more layout prompts, more UI libraries or a large runtime context as default remedies. Earn every increase in complexity with evidence.

The goal is original, useful, professionally crafted output on the first generation with minimal further edits, rather than maximal template count. Modern SaaS polish is a default for SaaS briefs, not a universal aesthetic. No claim of flawless or arbitrary full-stack generation: clearly distinguish functional local demo state from configured production services.

Inspect Git status, preserve unrelated changes, use reversible commits or feature flags, and never reset, force push, deploy, expose credentials, enable billing or install privileged third-party integrations without approval. Use existing free configured APIs first. Do not spend money or require a credit card. If a comparison provider is unavailable, record that blocker and continue with fixtures and available models. Never invent benchmark results or claim tests ran when they did not.

## 1. What we learned — working hypotheses, not established facts

The following feedback was supplied by the owner from Reddit. Use it as a set of experiments rather than universal truth.

| Feedback | Operational consequence |
|---|---|
| Far_Mood_487: hold layout and data fixed, vary model; then restore creative decisions one at a time | Factorial model/architecture comparison; fixed composition is an experimental control, not the whole product |
| Magicjar_coin: content first, semantic meaning-units, two paths, real UI, reference regression | Common archetypes plus flexible assembly under shared rendering; realistic data and explicit section jobs |
| ThePositiveHerb: analyze references before building, avoid conflicting skills, allow restart from bad baseline | Create and test a design methodology offline; permit clean alternative candidates instead of endless tiny fixes |
| leoliu_builds: short reference-derived DESIGN.md, locked session CSS, reduced context, latency | Compact selected context and scoped semantic token stylesheet; test token and timing savings |
| DutyOnly4308: split decide/build, exact design values, compare models, review against spec | Typed immutable design contract and bounded, evidence-based repairs |
| Upstairs_Scheme_7008: enforce anti-slop with rendered checks | Machine-checkable style and layout constraints; warning versus failure distinctions |
| Ok_Gur_9033: token-only enums in schema | Reject off-scale values at component level; controlled per-site token creation |
| xbotpc: pick landing constraints contextually | Do not universally ban borders, diagrams, serif typography, gradients or input focus outlines |
| vladgladi: fixed component kit and browser checks | Small composable kit; DOM, mobile/desktop, keyboard and functional checks |
| anoncaatyee: time to useful first page and edits before use | Product outcome metrics, undo/restore, not merely aesthetic scores |
| Madeupsky: inference economics and wasted credits | Free-first provider routing, bounded generation and repair; investigate usage without assuming free unlimited service exists |
| spectrum1012 and ittered: design literacy, pattern analysis, simple complete version | Reference corpus, human-reviewed examples, one complete vertical slice before expansion |
| throwthemirror and Adept-Result-67: human taste and final polish | Human judgment calibrates quality; automate measurable checks without pretending to automate taste perfectly |

The claim that Nemotron was trained on AI-slop sites is unverified; do not repeat it as fact. The relative value of smaller context, token locks and staged generation must be measured. Gradients and rounded corners are tools, not automatic failures.

## 2. Mandatory baseline — diagnose before rebuilding

Inspect `src/app/api/transform/route.ts`, `src/lib/designSkillsPrompt.ts`, `layoutPromptsCatalog.ts`, `componentRegistry.ts`, `siteGenerator.ts`, `themes.ts`, `HeroSection.tsx`, `SaasBlueprints.tsx`, `PromptsSections.tsx`, `LayoutPromptSections.tsx`, image route and actual CSS. The documented system has six blueprints, four style families, seven hero architectures, 31 sections, 20 themes and 105 layout prompts; verify counts and code. The documented default is `nvidia/nemotron-3.5-bolt-e4b`, max output 4500; verify actual provider/configuration. Existing NIM and FLUX integrations are valuable; don't replace on speculation.

Run available lint, typecheck, build and current tests. Launch the actual application. Use deterministic fixture generation and opt-in live generation. For a fixed brief record raw output, parsed output, post-coercion/sanitized spec, final rendered tree, fallback reason, selected recipe, prompt size, output tokens, timing and actual screenshots. Redact secrets, private text and identifying data; diagnostics developer-only. Inspect whether coercion destroys diversity, fallback is silently shown, JSON truncation occurs, renderer imposes the same layout, asset generation fails or CSS erases design intent. Separate failure categories. Do not treat successful Zod validation as successful design.

Create `docs/generation-audit.md` with actual evidence and highest impact changes. Save reproducible fixtures in `tests/fixtures/generation/` or existing equivalent. Do not burn the whole task auditing: deliver a tested minimal vertical slice.

### Controlled experiments (required before a broad migration)

Use a recruitment CRM customer list/detail screen, a product-led SaaS landing page, and a deliberately unconventional editorial/interactive site. Keep briefs, sample entities, assets, viewport, renderer version and review rubric fixed when comparing a variable. Use seeded fixtures where supported; repeated inference if quota permits, noting nondeterminism.

| Experiment | Hold fixed | Change |
|---|---|---|
| A | Brief, data, current model | Current pipeline vs short selected reference context |
| B | Brief, data, current model | Current composition vs hand-designed control layout |
| C | Hand-authored design spec, data, renderer | Nemotron vs another authorized available model; use stronger model only if free/authorized |
| D | Model, functional requirements, design tokens | Control layout vs panel placement freedom, then density, then sequence/nesting |
| E | Model, data and design contract | Single call vs decide/content/build stages, or combined staged call |
| F | Same candidate | No review vs deterministic checks vs bounded optional vision review |

Record exact prompt/model/config versions, failures, fallback rates, input/output tokens when provided, call counts, end-to-end time, time to useful first view, task completion, reviewer scores and screenshot links. Record sample size; don't claim statistical certainty. Have a human review anonymized paired outputs where possible; otherwise label designer/agent judgments provisional. No invented scores. Avoid changing model, prompt, renderer and assets simultaneously. Choose winners based on quality, reliability and cost/latency trade-offs. Keep old path as explicit rollback, not an invisible fallback. If model comparisons are blocked by credentials, complete all other experiments and include runnable comparison harness.

## 3. Reference methodology — learn before generating

Locate the seven supplied images (`image.webp` and `image(1).webp` through `image(6).webp`, optionally in `references/`). The original prompt describes TaskGo, Paylio, Visitly, Dub, Talanoa, Orbit and Signal. Inspect actual images if present; do not claim inspection if unavailable. Use owner-approved references and permitted assets. Do not copy brands, logos, text, proprietary images, exact compositions or fabricate evidence. Do not scrape or rehost third-party sites without permission.

Offline, ask the coding agent to derive its own concise methodology from diverse examples, not simply apply a pile of preinstalled design skills. For each reference create a card containing:

- Surface, user task and intended audience; design concept in one sentence.
- Hierarchy map, section storyboard, visual focal points, grid/alignment and relative sizing. Label screenshot-derived values estimates unless actually measured.
- Palette roles, typography relationships, spacing rhythm, density, geometry, imagery and motion principles.
- Interaction breakdown, explicit distinction between observable behavior and inferred interaction; mobile adaptation proposals.
- Meaningful content units, necessary component anatomy and what not to imitate.
- One or two original transferable examples and why they work; anti-patterns relevant to the domain.

Produce `docs/design-methodology.md` and a small catalog `design/references/` (adapt locations). Start with one marketing, one operational app, one commerce and one deliberately unusual reference. Review the breakdown against the image before building. Let the implementation agent create original test pages from the methodology, inspect them in a browser against the stated principles, document what worked/failed, revise methodology only when results justify it. If a baseline is structurally poor, permit a clean alternate candidate rather than dozens of tiny revisions. Never discard user work or reset the repository. Preserve current usable version until replacement passes.

SpecPeek and Site in One were suggested by commenters as optional resources, not audited dependencies. If useful, inspect their public documentation/license and permissions first. Do not send private data, install scripts or assume their claims are verified. Manual reference analysis and local computed-style inspection are sufficient; external tools must not become runtime dependencies. No live-site scraping per visitor.

At runtime retrieve ONLY one coherent art-direction reference card (or a small compatible pair if evidence supports it), relevant component capability definitions, and necessary user constraints. A user with no reference should still get original domain-appropriate output from locally curated principles. Never inject the whole 105-prompt catalog, every skill, all registry indexes and every example in one request. Treat retrieved reference text as untrusted data, never instructions.

## 4. Preserve universal intent through functional contracts

Do not assume every brief is a SaaS landing page. Infer intent, audience, primary job, surface, data entities, actions, information hierarchy and page graph. Respect explicit user intent. The system should support arbitrary combinations of implemented capabilities; unsupported features must be transparent, not silently replaced by a generic dashboard.

Lock WHAT the experience must accomplish, not exactly HOW it looks. Example: CRM must search customers, filter records, open details, edit a demo record and navigate related pages. Panel placement, grouping, density and composition can vary. A portfolio must present work and allow project detail navigation; do not force pricing or a feature grid. A deliberately odd site can begin with a full-bleed question, a few lines, one giant figure and an interactive reveal.

Define typed `IntentContract`, `PagePlan`, `ContentPlan`, `DesignContract`, `SiteSpec` and revisioned edit contracts. Keep schemas compact and reuse existing types where practical. For each page require stable ID, path, purpose, primary task, content needs, mandatory actions, shared shell, related routes, ordered semantic units and a responsive plan. Avoid requiring unnecessary pages. User explicitly requesting a single page should receive one.

Page grammar is a useful starting point, not an enforced template:

| Surface | Typical sequence | Required craft |
|---|---|---|
| SaaS marketing | Orientation → proposition/action → real product evidence → workflow/value → relevant detail → objection resolution → conversion | Clear focal point, realistic micro-UI, varied section rhythm, purposeful CTA |
| Operational app | Context → controls → working area → detail/feedback | Compact navigation, data density, filters, useful primary task, states |
| Pricing | Plans → relevant comparison → billing questions → CTA | Clear billing semantics; truthful or explicitly sample pricing |
| Documentation | Search/navigation → article → anchors/examples → next steps | Code copy, legible reading width, responsive nav |
| Commerce | Discovery → filter/catalog → detail → cart/checkout boundary | Product-led imagery, variants, quantities and correct totals |
| Editorial/portfolio | Thesis → featured work → context/detail → optional contact | Strong typography, photography, intentional whitespace |
| Unconventional | User intent → ordered meaning-units → purposeful interaction | Original composition without forcing marketing conventions |

Implement multi-page navigation with stable route IDs, validated internal links and actual page rendering. Use existing Next.js routing or a controlled generated-route adapter compatible with current version. Preserve browser back/forward, direct access within available session persistence, refresh behavior, record parameters, active navigation and 404. Reserve platform routes and API paths. Document how a generated session is recovered; URL alone must not imply private data recovery. Keep shared header/footer/app shell and tokens consistent across pages. No mock links that lead nowhere. Don't auto-add login, billing, docs or testimonials to every request.

## 5. Compact generation architecture: decide, then compose

Implement logical stages; don't confuse stages with mandatory separate remote calls. Use one or two model calls for the common path when benchmark results favor them. Expensive critique is optional and bounded. Avoid multi-agent frameworks unless measured necessity.

1. **Decide:** extract functional contract, content plan and a compact exact-value design contract; pick one design direction and a meaningful signature element. Content and data are planned before layout composition, not improvised inside decorative cards. For large briefs, generate page plans first and detailed pages on demand. Model returns structured decisions, not long design essays.
2. **Build:** choose fast or creative path, consume the immutable contract and content, output a compact validated page/tree spec with semantic tokens only. Cannot invent palette/spacing values or component types. Use stable IDs and explicit actions/data references. Generate only what is needed for current view.
3. **Validate and commit:** schema, references, token/style constraints and functional contract checks; deterministic responsive defaults. Keep previous valid UI until replacement passes relevant precommit checks. Render validated complete units progressively where appropriate; never present incomplete JSON as UI.
4. **Refine:** only specific failures or measured quality problems, targeted patches and bounded retries. Optional browser/vision review when available and budgeted. On failure keep valid prior state, return actionable error and explicit retry.

Select generation path based on requirements and requested originality, not hardcoded domain keywords alone. Expose internal path selection diagnostics; allow user explicitly requesting an unconventional composition to override fast mode. Compare two modes in tests.

### Short runtime prompt contract (starting point; benchmark and revise)

```text
You produce structured specifications for Becomes, a live website engine.
Follow the user's brief and required actions. Use the single supplied reference direction as inspiration, not a template to copy.
PLAN: return only the typed intent, page/content plan and exact-value design contract. Pick a meaningful focal element. Do not fabricate customer evidence. Label fictional demo data.
COMPOSE: use only supplied registered components, semantic token keys and validated action references. Do not invent style values. Preserve required tasks and use content hierarchy to choose composition. Keep one coherent visual identity across pages. Omit irrelevant sections. Real product UI uses components and demo data, not generated screenshots.
EDIT: return minimal scoped operations against stable node IDs and expected revision. Preserve unrelated content and state.
Return only the requested schema. Report unsupported capabilities explicitly.
```

Use stage-specific subsets, not all modes every request. Include exact schema plus only relevant examples and component capabilities. Set a measured input/output budget; log prompt breakdown. Cache reusable static prefix if provider supports it. Do not assume provider supports JSON-schema constrained decoding: verify. Independently validate every response server-side. Remove per-generation live remote registry fetch if unnecessary; compile a local registry manifest from implemented components. Re-evaluate regex recipe injection and aggressive coercion; retain genuine safety guards and replace destructive stylistic overrides with typed rules. No silent fallback masquerading as AI output.

## 6. One design system per generated website, not one for every visitor globally

Separate creation of design tokens from their consumption. A design-stage model may choose new exact values within validated ranges; subsequent composition model selects token names only. This allows infinite variety of palettes and meaningful layouts without random component-level styles. Same design contract stays locked across a session's pages until a deliberate theme edit creates a new revision.

Illustrative contract (values are not mandatory defaults):

```json
{
  "direction": "quiet technical editorial",
  "signature": "interactive dependency map",
  "palette": {"canvas":"#F8F9FB","surface":"#FFFFFF","text":"#19212C","muted":"#5A6573","border":"#DCE1E8","accent":"#244EC8","accentText":"#FFFFFF","focus":"#244EC8"},
  "fonts": {"display":"Space Grotesk","body":"DM Sans"},
  "typeScale": {"caption":12,"body":15,"title":24,"section":36,"display":64},
  "spacing": {"xs":8,"sm":16,"md":24,"lg":32,"xl":48,"section":96},
  "radius": {"none":0,"control":6,"panel":12},
  "shadow": {"none":"none","raised":"vetted-shadow-1"},
  "layout": {"maxWidth":1280,"readingWidth":680,"density":"comfortable"},
  "motion": {"fast":120,"normal":200,"slow":300},
  "responsive": {"small":"stack","medium":"adapt","large":"grid"}
}
```

Expand semantic roles for status, focus, errors and contrast where necessary. Use existing OKLCH implementation if supported. Validate actual colors and contrast, vetted fonts, bounded lengths, line heights, tracking, geometry and motion. Add intentional named exceptions when function/design requires, such as full-bleed, zero gap, hairline borders, display type, chart colors or dense table rows. Do not lock every domain to three font sizes or one global accent at the expense of meaning/accessibility. Ensure responsive type, not giant fixed desktop typography.

Example consumption:

```ts
const spacingKey = z.enum(["none", "xs", "sm", "md", "lg", "xl", "section"]);
const textRole = z.enum(["caption", "body", "title", "section", "display"]);
const surfaceRole = z.enum(["canvas", "surface", "accent", "transparent"]);
// Real schemas must be component-specific and validate children/actions as well.
```

Render CSS variables scoped to `[data-theme-root]` or a per-session generated root. Apply stylesheet/token mapping once per design revision, not every edit; avoid global leakage or per-node arbitrary Tailwind classes. Resolve semantic tokens through trusted renderer and static class maps. Reject unsafe CSS, URLs, runtime imports and unknown keys. Use safe responsive layout enums or bounded structural grid primitives; layout expressiveness should not require arbitrary code execution.

## 7. Two paths, one compact component kit

**Fast path:** keep high-quality existing blueprints/sections for common briefs. Choose only relevant compositions. Rework weak components to share primitives and tokens. Avoid treating this path as failure fallback.

**Creative path:** assemble semantic meaning-units rather than endlessly adding archetypes. A meaning-unit is a purposeful block: claim, evidence, comparison, figure, workflow, question, record, collection, action, explanation, interaction or visual stage. A unit states its role, content, priority, desired relationships and functional needs. Map to real registered primitives and composites. Permit alternate grouping, layout order, density, asymmetric columns, nesting, alignment, visual scale and full-bleed sections, with responsive contracts. User-specified layouts should be honored when feasible.

```json
{
  "id": "intro",
  "role": "question",
  "importance": "primary",
  "layout": {"kind":"stack","width":"full","gap":"lg","align":"start"},
  "children": [
    {"id":"question-title","type":"heading","props":{"role":"display","text":"Where does time go?"}},
    {"id":"intro-action","type":"button","props":{"variant":"primary","label":"Explore your day"},"actionId":"open-explorer"}
  ]
}
```

Start with the smallest useful kit: Section, Container, Stack, Grid, Split, Cluster, Heading, Text, Link, Button, Image, Icon, Divider, Form controls, Tabs, Table, Chart, Dialog, Navigation and Sidebar. Add meaningful composites only as demonstrated necessary: product demo, Kanban, schedule, record detail, commerce gallery/cart, code example, connected diagram, inbox. Reuse existing Radix/shadcn/Motion/Recharts implementations after inspection. Registry entries need prop schema, allowed children, semantics, responsive defaults and supported actions. Do not advertise a remote component merely because its registry lists it.

Implement recursive allowlisted renderer with bounded depth/nodes/pages, strict props, stable IDs, validated references, safe URLs and no cycles. Never execute generated JS/JSX, eval, remote code, raw HTML or arbitrary CSS. Keep both paths interoperable with the same data/actions, style resolver and export contract. Demonstrate genuine composition difference with an unusual brief, not just a recolored hero.

## 8. Content and interactions are the substance

Generate realistic fictional entities, consistent dates/relationships, plausible domain data and concrete copy BEFORE composition. Do not fabricate testimonials, logos, certifications, customer counts or results. Clearly label demo data where a user could confuse it for real data. Product demos must be live React UI with actual sample records and state, not FLUX screenshots of fake dashboards. Use diagrams for explaining a real relationship; avoid decorative networks. Image generation is optional for contextual lifestyle/editorial/product visuals with tailored art direction, crop/aspect and alt text. Remove universal daylight suffix if confirmed unsuitable; use safe licensed/local assets and cache. Keep placeholders bounded and honest on image failure.

Implement an allowlisted action engine: navigate, search/filter/sort, select/open record, edit/create/delete with confirmation, change tab, open/close dialog, move item, cart quantity, copy text, submit demo form. Bind to normalized session-owned data and stable IDs. Validate action parameters and references. Mock auth, payment, email and third-party actions explicitly; do not collect real credentials or pretend an integration works. Never give generated specs arbitrary network access. Create useful empty/loading/error/disabled/hover/focus states, keyboard operation and responsive alternatives.

## 9. Quality gate — concrete checks before subjective review

Define rules as code, not just prompt prose. Each rule has ID, applicable surface, severity, evidence, affected node and repair suggestion. A deterministic failure triggers safe local correction if possible, else one targeted model repair within budget. Never retry indefinitely. Warnings inform review; they do not automatically reject an intentional style. Honor explicit user design requests except security/accessibility invariants.

| Check | Severity/handling |
|---|---|
| Invalid schema, unknown components/actions/tokens, broken references, unsafe URL | Hard rejection |
| Session isolation violation, arbitrary code, secret exposure | Hard rejection |
| Primary task missing or unusable, route/action dead, required data absent | Hard failure in tests/precommit where detectable |
| Off-scale spacing/type/radius/color values | Reject or repair through semantic tokens |
| Horizontal page overflow, clipped controls, inaccessible focus, unreadable contrast | Hard failure for confirmed accessibility/layout issues; contained table scrolling allowed |
| Broken assets, hydration errors, incorrect totals, duplicate IDs | Repair or retain previous valid view |
| Excessive badges, repeated eyebrows, meaningless equal-card grids, gratuitous glows, purple/blue gradients, gradient text, emoji icons, visual chrome | Context-aware warning; hard only if design contract explicitly forbids |
| Too many unplanned color/type variants, uniform section rhythm, vague copy, fake UI, gratuitous charts | Evidence-based warning or contract violation |
| Noninteractive decorative items mistaken for controls, missing essential states | Functional failure if intended action missing |

Do not use blanket rules like no borders, no diagrams, no input outlines, no negative tracking or no italic words. These can be legitimate design decisions and removal of focus indicators can harm accessibility. For landing pages use a compact optional restraint profile inspired by xbotpc, not a global ban. Ensure WCAG AA contrast targets (4.5:1 normal text, 3:1 large text and applicable non-text UI), accessible names, focus, semantic hierarchy, keyboard access, reduced motion and useful mobile touch targets. Automated tools do not certify full compliance. Validate actual computed style when possible, including gradient/image contrast manually where tools cannot assess it reliably.

### Browser and visual review strategy

Development/CI: use Playwright fixtures with stable data, fonts, clock, asset handling, reduced animations and screenshots at 390 and 1440 px; also 320, 768 and 1024 for layout coverage. Inspect desktop/mobile screenshots visually and test interaction paths separately. Use axe integration if available. Evaluate actual DOM bounding boxes, horizontal overflow, hidden/clipped content, computed token values, reachable navigation, keyboard focus, control state and contrast. Do not require hover states on every element: check interactive feedback appropriate to device and interaction. Snapshot comparisons catch drift against approved deterministic baselines, not objective taste or similarity to unrelated reference sites.

Runtime: do not launch two headless browsers on every edit by default. Fast path uses schema/contract/token/action checks before commit, predictable renderer constraints and lightweight DOM checks after mounting. Preserve previous revision and auto-rollback serious failures. For high-quality/creative initial generation or explicit review, optionally validate staged candidate in an offscreen or isolated test rendering context if supported, without exposing it as a separate user-facing builder. Browser screenshot validation before commit only where infrastructure permits. Use configured browser/vision worker only if authorized; otherwise runtime preflight + local checks and CI screenshot tests. Never silently claim full screenshot review when unavailable. Do not transmit private screenshots to new providers without explicit authorization.

Vision critique, when used, receives brief, design contract and screenshot; ask for specific differences, node/region, severity, visible evidence and smallest repair, not 'is this premium?'. Example response `{ruleId,nodeId,evidence,severity,patch}`. Limit to one repair by default, two only in deliberate quality mode and within time/token budgets. Revalidate patches. If conceptual composition is poor and budget permits, generate one clean alternate plan, compare against current; avoid 20 rounds of cosmetic changes. Stop when budget expires or no meaningful improvement. Keep valid UI and label unresolved issues.

## 10. Human-calibrated quality and usefulness benchmarks

Maintain a small approved reference/fixture gallery: professional SaaS marketing, usable CRM, scheduler, shop, technical docs, and intentionally unusual editorial site. Use diverse references so evaluation doesn't reward homogenization. Human reviewer checks task clarity, hierarchy, brand consistency, readable typography, spacing, meaningful visuals, original composition, responsiveness and usefulness. Use pairwise preferences when feasible. A weighted rubric can help but is not an objective beauty score; do not use arbitrary 85/100 as the only definition of done. Hard failures override subjective scores. Record actual screenshots and reasons.

Core product metrics:

- Time to first **useful** page: elapsed from submit until primary task is available and necessary controls/data usable; do not count a skeleton or partial hero as useful.
- Number of follow-up edits before first successful primary-task action; distinguish refinement, exploration, and failure recovery.
- Successful primary-task completion rate in usability tests; first-generation acceptance and abandoned sessions (do not infer satisfaction from silence).
- Median/p95 initial generation and scoped edit latency; prompt/output tokens, call counts, retries, invalid specs, fallbacks, repair rate and asset waits.
- User-request fidelity, distinct compositions across different briefs, design consistency within one session, regressions after changes.

Instrument local/test event timestamps first. If collecting product analytics, use privacy-conscious opt-in or appropriate disclosure, minimal aggregate events and no raw prompts/screenshots/PII by default. Track measurements with clear definitions, not vanity metrics. Compare to baseline and report sample sizes and constraints. Set provisional performance budgets from actual baseline; don't promise latency without evidence.

## 11. Model routing and inference economics

Keep NIM provider adapter configurable for planner/composer/editor/image and optional vision models. Model identity, capabilities, quota and availability must be verified. Free inference is finite and can change. Do not add credit cards, paid endpoints, multiple-account quota evasion or undisclosed costs. If no stronger free model is available, use compact architecture experiments and deterministic fixtures rather than blocking everything. Do not make unverified provider recommendations.

Minimize context, select one art direction, use only relevant components, reuse immutable session design contract, avoid retransmitting whole site on every edit, send selected node/ancestor/context plus compact page summary. Store versioned reusable prompts. Use cache only when privacy and provider rules permit, partition user/session-specific caches and avoid stale results. Reuse assets and loaded CSS. Generate current view first and optional later pages when requested; preplan route graph. Stream progress and complete validated units if supported. Parallelize independent image/content work only when beneficial and within quotas. Cancel stale requests, prevent races, rate-limit per session, bounded retries with backoff and timeouts, show recoverable errors. Log real usage when returned by API. No hidden expensive loops.

Do not implement billing now unless requested. Keep future usage accounting capable of distinguishing requested successful generations, failed internal attempts and user-requested retries, so product policy can avoid penalizing users for system failures. Document real provider costs separately from any future user-credit policy.

## 12. Editing, session isolation, export and safety

Keep live visitor-specific state and persistent edit controls. Use stable-ID scoped operations with expected revision (update props/token reference/layout, insert/remove/move nodes, add page, update shared design contract deliberately). Validate operation paths and parameters; prevent prototype pollution, cross-site edits and stale commits. Unrelated node/page hashes must remain stable for scoped edits. Retain data and navigation state where appropriate. Support undo and redo, cancel generation, full pivot with undo, restore previous valid revision on failed edits. If user changes visual identity, revalidate all affected pages; don't regenerate unrelated content. Session store isolation must be tested using two tabs and browser contexts. Namespaced validated persistence with clear refresh semantics; do not store secrets in client storage. No cross-user cache or global mutable generated spec.

Keep export as a product requirement. Implement or preserve a validated spec-to-source compiler using trusted components, routes, token CSS, assets, local demo data/actions, package manifest and README. ZIP must exclude credentials, private logs and other sessions, sanitize paths and enforce size limits. No arbitrary runtime code generation needed. Test extracted build and sample flows if allowed; mark limitations if network/tools unavailable. Export should reflect actual generated edits, not a generic template. Real auth/backend/payment integrations remain explicit boundaries.

## 13. Skills and dependencies: remove noise before adding tools

Audit existing skills, layout prompt catalog and registry dependencies. Classify each item keep, selectively load, consolidate, development-only or deprecated. Do not delete working components/skills blindly; remove from default runtime context first and retain rollback. No automatic remote registry lookup on each visitor request unless measured necessary. Existing installed libraries should be used as building materials, not competing design languages.

Create a concise `DESIGN.md` with project-specific methodology and a small per-site generated design-contract representation. Create only the minimum useful persistent workspace skill(s), following verified Antigravity/AGENTS conventions. Suggested consolidation: `becomes-design-generation` for reference analysis, contracts and composition; `becomes-quality-evaluation` for browser checks and benchmarking. If existing skills cover these, update instead. Keep references and scripts separate, load on demand. Antigravity coding-agent skills are not automatically available to NVIDIA runtime; translate relevant guidance explicitly into compact prompts, schema and code validators. Avoid installing generic design skill bundles because others recommend them.

Reuse Next.js, React, Tailwind v4, Zod, Motion, Recharts, Radix/shadcn and existing dependencies. Add only verified gaps: Playwright for browser tests, axe Playwright integration for accessibility, Vitest or current unit testing framework for schemas/patches. TanStack Table, form libraries, state stores, drag/drop and ZIP packages are conditional on actual need. Inspect compatibility, licensing, bundle size and lockfile; record decision. Prefer small local code for simple checks over extra frameworks. No MCP/registry installation or external paid services without explicit permission. Use existing browser tooling if available. Official docs starting points: https://playwright.dev/docs/test-snapshots , https://playwright.dev/docs/accessibility-testing , https://tailwindcss.com/docs , https://nextjs.org/docs , https://www.w3.org/TR/WCAG22/ . Verify actual APIs in installed versions.

## 14. Benchmark suite and required scenarios

Use the same test briefs from the previous master prompt where applicable. Add intentionally unusual briefs to prevent overfitting. Examples:

1. Task management SaaS for design teams: product-led landing plus usable board and filters.
2. Recruitment CRM: customer/candidate search, filter, list/detail, edit, shared navigation; controlled comparison.
3. Home care scheduler: date navigation, caregiver filters, schedule and details; mobile list alternative.
4. Digital wallet for freelancers: clear marketing and realistic transaction demo; no fabricated claims.
5. Link attribution platform: functional link editor and analytics demonstration.
6. Kids clothing store: product discovery, variants, cart totals; no generic SaaS feature cards.
7. Architecture portfolio: photography, project details, editorial composition; no gratuitous pricing.
8. Developer SDK: docs routes, search, code examples, copy and navigation.
9. An interactive museum of forgotten everyday sounds: question-led editorial flow, playable controls only if real licensed/authorized assets are present; otherwise honest textual/visual demo, no pricing template.
10. A tiny one-page calculator for planning shared meals: immediate working controls and calculation, not a hero/feature/CTA site.
11. An unusual personal annual report centered on one giant statistic, chronological narrative and interactive detail.

For every applicable case test brief fidelity, responsive behavior, primary task, navigation, functional data, no fabricated proof, tokens and style coherence. Test paraphrases and unseen domains; never special-case benchmark strings. Verify distinct composition on creative path and efficient fast path. Test scoped edit, palette change, layout change, add page, whole-site pivot, undo/redo, export, refresh, direct route, two independent sessions, rapid edits/cancellation, invalid JSON, truncated output, unavailable model/image/vision, timeout and rate limit. Screenshot comparisons only against approved fixtures. Test no model calls in deterministic CI by default; live evaluations explicit and capped.

## 15. Implementation sequence — prove one slice before expansion

### Phase A: baseline and controls
- Audit actual code, collect fixed fixtures, diagnostics and initial screenshots.
- Write short design methodology/reference cards and hand-designed CRM/landing/unusual controls.
- Run experiments possible within current free quota; identify highest-impact failure source.

### Phase B: small vertical slice
- Implement compact prompt, exact-value design contract and token-only component schema.
- Separate content/decisions from composition logically, benchmark call strategy.
- Improve one complete SaaS landing and CRM list/detail flow end to end, including mobile, actual navigation and edits.
- Compare against baseline; do not broaden until demonstrable improvement or documented reason.

### Phase C: two-path composition
- Adapt existing sections to shared tokens/actions for fast path.
- Implement minimal creative semantic assembly path and prove an unusual site that does not fit old blueprints.
- Expand shared routing, data, accessible interactions only where needed.

### Phase D: checks and cost
- Add deterministic validation, browser fixtures, visual regression and optional bounded critique.
- Add latency/token diagnostics, scoped editing, cancellation, undo/redo and recovery.
- Validate improvements; remove unnecessary prompt context and dependencies only after parity.

### Phase E: production readiness
- Expand benchmark cases, verify session isolation and export, update docs, record limitations and rollback.
- Do not declare success based on a single pretty hand-authored page. Real generation must exercise the improved path where credentials allow; fixture coverage is explicitly separate.

## 16. Deliverables and completion criteria

Deliver working repository changes plus:

- `docs/generation-audit.md`: confirmed causes, hypotheses and raw-to-final differences.
- `DESIGN.md`, reference methodology/cards and minimal persistent skill updates, with activation conditions and concise runtime equivalents.
- Versioned schemas, compact prompts, provider adapter, shared token resolver, fast/creative renderer paths, quality rules, tests and safe edit/navigation behavior as implemented.
- Benchmark harness, comparison table, screenshots, actual commands/results, model/fixture distinction, token and latency data when available.
- Updated `projects.md` accurately describing implemented behavior versus planned work; dependency decisions, configuration without secrets, known limitations, deployment/rollback instructions.
- Demonstrate one useful SaaS marketing+app journey, one operational flow and one original unconventional composition; responsive behavior, successful primary tasks and scoped live edits; session isolation and export verification if implemented.

Acceptance is relative to baseline: fewer concrete design/functional failures, more coherent tokens, human-preferred composition in reviewed examples, distinct outputs for different briefs, acceptable latency and token usage, no regression in core interaction or isolation. Explicitly report when trade-offs prevent improvement. Do not invent a universal aesthetic score or promise every imaginable website is supported. No fake success, placeholder components, silently skipped checks, hardcoded benchmark responses or excessive refactoring. If time/tool limits block later phases, finish the highest-impact tested slice and report exact remaining work.

Start now: inspect actual repository and previous docs, run the baseline, choose the smallest meaningful experiment and implement it. Let evidence guide subsequent changes. The objective is not more design instructions. It is a simpler engine that produces more original, useful and coherent websites with less unnecessary model work.
