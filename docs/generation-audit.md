# Becomes — Baseline Generation & Controlled Experiments Audit (`docs/generation-audit.md`)

**Date:** 2026-12-06  
**Scope:** Reproducible codebase inventory, prompt/schema failure diagnosis, and controlled baseline experiments (Experiments A–F) executed prior to Phase B/C architectural changes.

---

## 1. Repository Baseline Audit (Measured File Counts & Architecture)

| Component / Legacy Artifact | Measured Size | Documented Claim vs Verified Code | Root Failure Mode Observed |
| :--- | :--- | :--- | :--- |
| `src/lib/designSkillsPrompt.ts` | `161` lines / `18,344` chars | 6 blueprints, 4 style families, 7 hero styles, 31 section keys, 20 themes | Injects ~4.5k+ tokens of layout, negative cliché bans, and 31 JSON schemas into every V1 transform request |
| `src/lib/layoutPromptsCatalog.ts` + `layout prompts.md` | `157` lines (`9,225` chars) + `355,134` chars | 105 precision layout recipes; runtime matches 14 regex recipes | Regex keyword matching injects bloated prose recipes alongside `designSkillsPrompt` |
| `src/lib/componentRegistry.ts` | `174` lines / `6,529` chars | 16 local entries + remote `registry.json` fetch from 4 URLs | Fires 4 external HTTP fetches on cache miss (1.8s timeout) when only statically bundled components can render |
| `src/lib/themes.ts` | `388` lines / `12,090` chars | 20 OKLCH theme presets | V1 only; V2 partially replaced this with 10 rigid `ART_DIRECTIONS` presets instead of custom per-site `DesignContract` |
| `src/components/SaasBlueprints.tsx` | `2,684` lines / `122,800` chars | V1 fixed blueprint renderer | Hardcoded SaaS landing slots |
| `src/app/api/transform/route.ts` | `1,236` lines | Routes `version: "v1"` (legacy) and `version: "v2"` (default from `HeroSection.tsx`) | Retains entire V1 branch; V2 passes through multi-provider router |
| `src/engine/prompts/v2Prompts.ts` | `245` lines / `14,752` chars total | Split across 4 stage builders (`Stage 1`, `Stage 2A`, `Stage 2B`, `Stage 3`) | `Stage 2A` example had `"children": []` until repaired; lacks `IntentContract` and creative primitive schemas |
| `src/engine/rendering/` | `HeroStageV2` (`1,251` lines), `MarketingComponentsV2` (`1,401` lines), `WorkspaceComponentsV2` (`1,491` lines), `CompositionalRenderer` (`485` lines) | 24 component enum (`Section`, `Grid`, `Split`, `Stack`, `Container` + 19 SaaS/app blocks) | `orchestrator.ts` forces `HeroStage` on `/` for non-workspace routes; zero atomic primitive nodes (`Heading`, `Text`, `MetricFigure`, `InteractiveControl`) for non-SaaS sites |

---

## 2. Controlled Experiments (Fixed 3 Briefs & Controlled Variables)

Fixed test briefs across experiments:
1. **`crm`:** *"Recruitment CRM for hiring managers with candidate search, stage filter, detail drawer, and record editing"*
2. **`saas`:** *"Product-led SaaS landing page for engineering teams to trace slow API endpoints"*
3. **`unconventional`:** *"An interactive museum of forgotten everyday sounds with clickable artifacts and audio-style visual exhibits"*

Control fixtures saved in `tests/fixtures/generation/`:
- [crm-control.json](../tests/fixtures/generation/crm-control.json) (`Rosterly`)
- [saas-landing-control.json](../tests/fixtures/generation/saas-landing-control.json) (`Spanline`)
- [unconventional-control.json](../tests/fixtures/generation/unconventional-control.json) (`Archive of Quiet Things`)

### Experiment A & E — Prompt Footprint & Call Strategy
- **V1 monolithic prompt (`DESIGN_SKILLS_SYSTEM_PROMPT` + matched CRM recipes):** `>21,000` chars before component registry summary; single `4500`-token call with `nemotron-3.5-bolt-e4b` drops complex schemas.
- **V2 3-call pipeline (`Stage 1` + `Stage 2A || Stage 2B`) in live `crm` test (`docs/screenshots/experiments/live-v2-crm-1440.png`):**
  - End-to-end latency observed: **`44,978ms`**, `source: "fallback"`, `model: "nvidia/nemotron-3.5-super-vl-120b-a12b"`.
  - Root cause discovered: `.env` configured `GEMINI_API_KEY` with `GEMINI_PRIMARY_MODEL=gemini-3.5-flash` first in `router.ts`. `gemini-3.5-flash` stalled `>22s` (active default thinking tokens + timeout) on each stage before `router.ts` fell back to NIM — adding `~22s+` overhead and tripping `attempts.length > 1` (`fallbackUsed: true`) even when NIM succeeded cleanly.
- **Single-call Decide+Build (`EXP_E_SINGLE_NIM` on `nemotron-3.5-super-vl-120b-a12b` with `enable_thinking: false`):**
  - Observed latency: **`5,150ms`**, valid JSON `true`, `213` prompt tokens, `660` completion tokens (`0` reasoning tokens).

### Experiment B — Hand-Designed Controls vs Live V2 Baseline (`1440px` & `390px` Chromium + Axe AA)

| Brief | Artifact | Overflow (`1440` / `390`) | Serious Axe Violations | Structural & Craft Verdict (Visual Inspection) |
| :--- | :--- | :---: | :---: | :--- |
| **`crm`** | Control (`Rosterly`) | `false` / `false` | `0` / `0` | Opens directly on workspace shell (`MetricStrip` + searchable/editable `DataTableCrud` + `/board` route). Immediate CRM usefulness with 0 SaaS landing fluff. |
| **`crm`** | Live V2 (`TalentFlow`) | `false` / `false` | `—` | **Failed intent classification:** Generated a 6-section SaaS marketing homepage (`HeroStage` -> `"Start Free Trial"` -> `WorkflowDiagram` 3->Hub->3 -> `"Spreadsheets vs TalentFlow"` -> CTA banner) AND fabricated competitor trust logos (`Greenhouse`, `Lever`, `Workable`, `BambooHR`, `Ashby`). |
| **`saas`** | Control (`Spanline`) | `false` / `false` | `0` / `0` | Matte-framed product window on faint hairline grid, 4-column unboxed capabilities (`01..04`), obsidian dark contrast comparison, zero fake logos/testimonials, working `/app` & `/docs`. |
| **`unconventional`** | Control (`Archive of Quiet Things`) | `false` / `false` | `0` / `0` | Clean serif exhibition layout, zero pricing; exposes V2 limitation: `InteractiveTabs` injects `"LIVE TELEMETRY"` / `"EXECUTION CURVE"` SaaS labels onto museum artifacts and requires `HeroStage`. |

### Experiment C — Provider & Model Comparison (Fixed Compact Decide+Compose Prompt, `sample size = 1` per cell)

Recorded in `docs/experiment-c-providers.json` across the 3 fixed briefs:

| Model / Provider | CRM (`latency / in->out tok / valid`) | SaaS (`latency / in->out tok / valid`) | Unconventional (`latency / in->out tok / valid`) | Key Diagnostic Finding |
| :--- | :---: | :---: | :---: | :--- |
| `gemini-3.5-flash` (configured primary) | Timeout (`22,030ms`) / `false` | Timeout (`22,003ms`) / `false` | `17,336ms` / `true` | Active thinking tokens cause truncation at low budgets and `>10-22s` timeouts on live structured JSON |
| `gemini-3.5-flash-lite` | `828ms` (`400 INVALID_ARGUMENT`) | — | — | Rejects `thinkingConfig.thinkingBudget`; `gemini-2.5-flash` returns `404` for new keys |
| `gemini-3.1-flash-lite-preview` | `2,043ms` / `288 -> 477` / `true` | `1,763ms` / `283 -> 435` / `true` | `11,299ms` / `285 -> 516` / `true` | Fast & reliable (`~1.8-2.0s` on structured SaaS/CRM) |
| `nvidia/nemotron-3.5-super-vl-120b-a12b` (`enable_thinking: false`) | `3,623ms` / `303 -> 382` / `true` | `4,804ms` / `298 -> 456` / `true` | `13,674ms` / `299 -> 687` / `true` | Strongest design nuance (`signature` & `direction`), zero reasoning token waste with flag set |
| `llama-3.3-70b-versatile` (Groq configured) | `461ms` (`404 model_not_found`) | `324ms` (`404`) | `276ms` (`404`) | Configured model ID does not exist / unauthorized on current Groq API key |
| `groq / openai/gpt-oss-120b` | `2,620ms` / `378 -> 914` / `true` | `2,366ms` / `373 -> 990` / `true` | `1,864ms` / `374 -> 752` / `true` | Very fast (~2.3s avg), higher reasoning output token usage, terse style descriptions |
| `groq / qwen/qwen3.8-27b` | **`2,039ms`** / `309 -> 818` / `true` | **`1,951ms`** / `304 -> 887` / `true` | **`2,186ms`** / `305 -> 999` / `true` | Consistently fastest (~2.06s across all 3) with detailed layout & interaction signatures |

### Experiment F — Deterministic Quality & Accessibility Checks
- Running Axe WCAG AA + overflow checks caught:
  - `<pre className="overflow-x-auto">` scrollable code blocks failing `scrollable-region-focusable` at `390px` (resolved via `tabIndex={0}` across `HeroStageV2`, `MarketingComponentsV2`, `WorkspaceComponentsV2`).
  - Hidden SaaS telemetry leaks inside editorial components (`InteractiveTabsV2` printing `"LIVE TELEMETRY"` / `"EXECUTION CURVE"`).
  - Unwanted `HeroStage` injection and generic `"workflow"`/`"spreadsheets vs X"` cloning on CRM app requests (`TalentFlow`).

---

## 3. Highest-Impact Architectural Actions (Next: Phase B & Phase C)

1. **Fix Free Provider Routing & Model Slugs Immediately:**
   - Default `NVIDIA NIM` (`nvidia/nemotron-3.5-super-vl-120b-a12b` primary, `lightning-30b` fast) or fast **`Groq` (`qwen/qwen3.8-27b` / `openai/gpt-oss-120b`)** ahead of broken/stalling `gemini-3.5-flash` (`gemini-3.1-flash-lite-preview` as fast Gemini option without `thinkingBudget` error), cutting `45s` stall down to `~2–6s` cleanly and removing bogus `fallbackUsed: true` tags!
2. **Introduce Compact `IntentContract` + Immutable `DesignContract` (`Phase B`):**
   - Separate **Decide** (extracts `IntentContract` — surface `workspace | marketing | editorial | interactive | commerce | docs | hybrid`, `singlePageOnly`, `primaryTask`, `requiredCapabilities`, `DesignContract` exact palette/fonts/scale/spacing/radius/signature + content entities BEFORE layout) from **Compose** (consumes ONLY semantic token enums like `surfaceRole`, `textRole`, `spacingKey`, `radiusKey`).
   - Stop forcing `HeroStage` or 3-page SaaS sites when `surface === "workspace"` (CRM opens directly onto interactive KPI strip + searchable/filterable `DataTableCrud` + detail view, like `Rosterly`!) or `singlePageOnly === true` or `surface === "interactive"`.
3. **Add Two-Path Composition (`Fast Path` vs `Creative Semantic Path`, `Phase C`):**
   - Keep fast blueprint components shared under the same `DesignContract` CSS variables (`[data-theme-root]`).
   - Add genuine **Creative Path** primitives (`Heading`, `Text`, `Button`, `Badge`, `MetricFigure`, `Card`, `Cluster`, `Divider`, `InteractiveControl` — supporting stateful calculators, interactive reveal/accordion stories, sortable/searchable audio/catalog cards!) so unconventional briefs like an interactive sound museum or meal split calculator compose authentically without marketing Hero/CTA scaffolding.
4. **Harden Quality Gate & Browser Verification (`Phase D`):**
   - Scrub real SaaS competitor logos (`Greenhouse`, `Lever`, `Stripe`, etc.) from generated `"trustLogos"`, strip SaaS telemetry labels from `"editorial"` / `"interactive"` surfaces (`InteractiveTabsV2`), keep V1 isolated as explicit fallback/legacy only (`route.ts`), and test `crm` detail drawer + interactive flows in Playwright.


---

## Verified Post-Upgrade Benchmark Comparison (`docs/verified-live-results.json`)

| Prompt Brief | Source / Model | Latency | Fallback | Brand & Path / Surface | Viewport & Axe AA (`1440px` / `390px`) | Functional Check |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- |
| Recruitment CRM (`crm`) | `nvidia-nim` (`nvidia/nemotron-3.5-super-vl-120b-a12b`) | `13,685 ms` (`S1: 3532ms`, `S2A: 9788ms`, `S2B: 6208ms`) | `false` | `Talentline` · `fast` / `workspace` (3 pages) | `0` overflow / `0` serious Axe at both widths | Opens on `MetricStrip` + `DataTableCrud`; `Details` edit drawer opens (`true`) |
| API Endpoint Tracer (`saas`) | `nvidia-nim` (`nvidia/nemotron-3.5-super-vl-120b-a12b`) | `26,280 ms` (`S1: 4580ms`, `S2A: 21601ms`, `S2B: 6329ms`) | `false` | `Tracepoint` · `fast` / `hybrid` (3 pages) | `0` overflow / `0` serious Axe at both widths | Coherent hero + workspace mockup + `FeatureBento` + dark `ComparisonBlock` |
| Meal Calculator (`calculator`) | `nvidia-nim` (`nvidia/nemotron-3.5-super-vl-120b-a12b`) | `17,957 ms` (`S1: 4022ms`, `S2A: 5656ms`, `S2B: 13852ms`) | `false` | `Kibble` · `creative` / `interactive` (1 page) | `0` overflow / `0` serious Axe at both widths | Opens directly on interactive `Portion Planner` calculator (`calcLiveUpdates: true`); zero SaaS bloat |
| Forgotten Sounds Museum (`museum`) | `nvidia-nim` (`nvidia/nemotron-3.5-super-vl-120b-a12b`) | `17,276 ms` (`S1: 7864ms`, `S2A: 9331ms`, `S2B: 6363ms`) | `false` | `Echo Archive` · `creative` / `interactive` (2 pages) | `0` overflow / `0` serious Axe at both widths | Dark-mode exhibit list (`reveal-list` + acoustic waveform visualizer + expandable guide) |

### Post-Final-Edit Checks Summary
- `pnpm lint`: `0` errors (`1` pre-existing `@next/next/no-img-element` warning in `src/components/ProductArtwork.tsx`).
- `pnpm test` (`vitest run`): `13/13` tests passed in `tests/unit/v2.test.ts`.
- `pnpm exec tsc --noEmit`: `0` TypeScript errors (`strict: true`).
- `pnpm build`: Clean production build (`next build`, static & dynamic routes compiled cleanly).
- `pnpm test:e2e`: `4/4` Playwright Chromium + Axe AA tests passed in `13.9s`.
- Live browser run (`scripts/verify-live-benchmark.mjs` against `next start -H 127.0.0.1 -p 3121`): `4/4` briefs passed with `fallbackUsed: false`, `0` console errors, `0` horizontal overflow, and `0` serious/critical Axe violations across `1440px` and `390px`.


---

## Experiment G: Controlled Cross-Model Comparison on Identical Fixed Spec & Datasets (`docs/experiment-g-models.json`)

Using identical fixed `Stage1Plan` (`Spanline`, hybrid SaaS with `/` + `/app`), immutable `DesignContract`, and `SAAS_PLATFORM_FIXTURE.datasets`:

| Provider / Model | Wall Latency | Stage 2A Latency | Fallback | Itemized Checks | Routes & Structure Produced |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `nvidia-nim` (`nvidia/nemotron-3.5-super-vl-120b-a12b`) | `11,687 ms` | `11,593 ms` | `false` | `10 / 10` (`0` failed) | `2` pages (`/` with 5 sections; `/app` with `MetricStrip`, `DataTableCrud`) |
| `groq` (`openai/gpt-oss-120b`) | `5,668 ms` | `5,654 ms` | `false` | `10 / 10` (`0` failed) | `1` page (`/` with `HeroStage`, `FeatureBento`, `Section` — omitted `/app`) |
| `gemini` (`gemini-3.1-flash-lite-preview`) | `4,508 ms` | `4,494 ms` | `false` | `10 / 10` (`0` failed) | `2` pages (`/` with 4 sections; `/app` with `MetricStrip`, `DataTableCrud`) |

**Finding:** All 3 free providers passed the 10 itemized structural/Refactoring UI hygiene checks cleanly (`10/10`), while route-level inspection showed `nvidia-nim` (`120B`) and `gemini-3.1-flash-lite-preview` preserved multi-page `/app` routes whereas `groq` (`gpt-oss-120b`) collapsed the output to 1 page on that hybrid prompt.

---

## Experiment H: Optional Visual-First vs Text-Only Generation (`docs/experiment-h-visual-first.json`)

Controlled comparison on fixed CRM workspace (`Rosterly`, `nvidia/nemotron-3.5-super-vl-120b-a12b`):

| Mode | Wall Latency | Image Gen Latency | Fallback | Itemized Checks | Outcome |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `text-only` (default) | `6,530 ms` | `0 ms` | `false` | `10 / 10` | Clean direct workspace output, zero repairs |
| `visual-first` (`flux.1-dev` + VL cue) | `21,594 ms` | `16,016 ms` (budget timeout) | `false` | `10 / 10` | Bounded image timeout skipped cue gracefully; Stage 2A succeeded (`5,565 ms`) without quality difference |

**Finding:** Keeping live visual-sketch generation strictly optional (`visualFirst: false` by default) avoids a `~3.3x` interactive latency penalty while curated text/structural reference cards in `design/references/` provide immediate zero-latency guidance.

---

## Post-Refactoring-UI Live 4-Brief Verification (`task-3152`, `docs/verified-live-results.json`)

- **All Unit (`14/14` in `tests/unit/v2.test.ts`), Lint (`0` errors), TypeScript (`0` errors), Build, and E2E (`4/4` in `13.5s`) checks passed.**
- **Live 4-Brief Chromium Run (`1440x900` & `390x844`):**
  - `crm` (`TalentWeave`): Triggered bounded discard-and-regenerate (`stage2Alternative: 3,646 ms`, adopted `groq` `openai/gpt-oss-120b`), `fallbackUsed: false`, `drawer: true`, `0` overflow / `0` serious Axe violations.
  - `saas` (`Tracepoint`): `nvidia-nim`, `11,682 ms`, `fallbackUsed: false`, `0` repairs, `0` overflow / `0` serious Axe violations.
  - `calculator` (`PantryShare`): `nvidia-nim`, `11,607 ms`, `fallbackUsed: false`, `creative` / `interactive` (`1` page), `calcLiveUpdates: true`, `0` overflow / `0` serious Axe violations.
  - `museum` (`Echo Archive`): `nvidia-nim`, `17,725 ms`, `fallbackUsed: false`, `creative` / `interactive` (`1` page), dark-mode clickable waveform exhibit cleanly centered inside readable container rails, `0` overflow / `0` serious Axe violations.

---

## Current SaaS Visual Quality Audit (2026-12-06)

This is a new focused browser observation; historical benchmark tables above are unchanged.

- **Observed issue:** A product-led API tracing site had a strong hero and live product preview, but repeated its KPI strip below the preview. The `/app` trace workspace was reachable and its endpoint filter narrowed records correctly.
- **Root cause:** The prompt used “editorial white-and-ink visual system.” The planner guardrail treated any occurrence of “editorial” as a request for an unconventional composition, bypassing SaaS page-role normalization and the strict component allow-list.
- **Change:** Creative-path detection now requires a site/composition phrase (for example, “editorial website”) or a composition word tied to an explicit experience/layout request. A style-only use of “editorial” retains the SaaS marketing page and `/app` workspace roles. Multi-page SaaS plans also receive one useful supporting section and a footer when missing; unrequested comparison blocks are removed.
- **Browser checks before this correction:** The new SaaS page had no horizontal overflow at `390`, `768`, `1024`, or `1440` CSS pixels. The workspace filter reduced the table to the matching endpoint. The repeated KPI section was visible and is now covered by a regression case.
- **Current verification:** See the current task report for tests run against this correction. Earlier audit results in this file describe prior code and are not evidence for this change.
- **Follow-up from user review:** A generated spend-management page still looked templated. Code review traced this to the Stage 1 prompt's hard-coded cobalt palette example, a model palette allowed to override the brief-selected light/dark mode, and a renderer that forced every light SaaS `ComparisonBlock` onto an obsidian band. Palette tokens now come from the brief-selected art direction unless a same-mode custom palette is supplied; finance briefs select a dedicated ink/paper/green reference cue; and unrequested comparisons are replaced with a feature section. Explicit contrast remains available as a component variant.
- **Second review finding:** The visible blue “Verdant” output came from the generic split hero rendering two unrelated KPI tiles and a recent-activity card, while its finance intent had fallen back to the treasury API fixture. Spend/card briefs now receive a distinct light spend-management fixture, and finance reference layouts render a centered offer, quiet grid, view switcher, and one broad product window. SaaS prompts also receive more explicit structural guidance for the same restrained reference language. The real Dub/FiscalPro identities and assets remain excluded.
