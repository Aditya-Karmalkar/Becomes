# Reference Design Methodology (`docs/design-methodology.md`)

Runtime AI models generate generic layouts when given 20+ presets or 105 layout prompts at once. Instead, Becomes distills **offline visual teardowns** of directly inspected reference screenshots into concise **one-card art directions** in `src/engine/design/contract.ts`. At runtime, **only one compatible reference card** (or none for unconventional user-led briefs) is provided as structural inspiration—treated strictly as reference data, never brand copy to imitate.

---

## Cross-Cutting Visual Findings (Observed Directly From Inspected Screenshots)

All pixel proportions listed in reference cards below are visual estimates derived from the user-supplied screenshots unless noted as DOM-measured.

1. **Product Framing Over Empty White Space (`Dub`, `FiscalPro`, `Kito`, `AgentLab`):**
   - Strong SaaS marketing pages avoid dropping raw gray-bordered boxes directly onto flat white voids. Instead, they anchor the UI inside a subtle matte atmospheric tray (`Dub` mint-tinted tray + top view pills; `FiscalPro` photo/tonal frame with subtle hairline upper canvas grid) or contrast the bright app window against a dark fluted stage (`Kito`).
2. **Controlled Section Rhythm (`AgentLab`, `Genius`, `The Software House`):**
   - Uniform stacks of bordered Bento boxes read as AI templates. Real flagships vary surface weight: crisp `4-column borderless rules` (`FiscalPro`), a single **obsidian contrast section** inside a light page (`AgentLab` "The Problem", `Genius` bottom bar), or interactive accordion outcome strips (`The Software House`).
3. **Calm Chrome, One Focal Richness (`Haven`, `TaskGo`):**
   - Navigation stays restrained (`brand mark + 3–5 concise text links + 1 solid action`). Badges like `Pro`, `Beta`, and `New` inside feature cards create artificial noise and are omitted unless tied to real release/pricing tiers.
   - Section eyebrows and metadata use plain sentence case rather than `ALL CAPS TRACKED` labels.
4. **Surface-Appropriate Composition:**
   - **Operational CRMs & Schedulers** open cleanly into controls, filters, table/schedule rows, and record details rather than marketing hero banners (`Kito` Settings window anatomy, `Cryospheric` console).
   - **Editorial / Unconventional Sites** drop marketing hero/feature/pricing/CTA molds completely when the brief calls for a calm scene (`Haven`) or a bespoke interactive tool/narrative.
5. **Treat Style and Site Type Separately:**
   - A visual direction such as “editorial white-and-ink” describes the look of a SaaS page; it does not turn the brief into an editorial site. Reserve the creative path for explicit requests for an unconventional/editorial site, narrative, exhibit, or composition. SaaS pages keep the product-led hero and linked workspace while adopting the requested visual language.
6. **Give SaaS Pages a Useful Second Beat:**
   - For a multi-page SaaS brief, pair the hero/product proof with one supporting section (`FeatureBento`, `WorkflowDiagram`, comparison, tabs, pricing, or FAQ) and a footer. Keep any existing planned support section; do not pad the homepage with repeated metric strips or duplicate the app table.
7. **Choose Reference Cues by Product Domain:**
   - A spend-management brief should use the financial product references as its layout cue. Avoid applying developer-tool contrast sections to finance pages. Dark bands and attached callout strips are deliberate reference details, not universal hero furniture.

---

## Reference Catalog Index (`src/engine/design/contract.ts`)

| Card | Reference Subject | Surface | Transferable Device | Strict Anti-Copy Rule |
| :--- | :--- | :--- | :--- | :--- |
| `dub-marketing` | `Dub` | SaaS Marketing | Faint drafting grid, concise hero, view switcher, matte-framed app UI | Never copy Dub copy or its logo wall |
| `kito-fiscalpro-app` | `Kito` + `FiscalPro` | SaaS + App UI | Workspace sidebar, search, KPI strip, clean table, hairline feature row | Never copy brand copy or sample financial figures |
| `magusd-agentlab-dev` | `AgentLab` + `MagUSD` | Dark / Contrast SaaS | Night technical stage and intentional contrast section | Never apply dark terminal styling outside developer briefs |
| `haven-softwarehouse-editorial` | `Haven` + `The Software House` | Editorial / Museum | Calm centerpiece and expandable numbered outcome strips | Never reuse reference imagery or force SaaS sections onto editorial briefs |
| `refactoring-ui-utility` | `Refactoring UI` Utility Craft | Interactive / Workspace | De-emphasized labels, proximity, tabular figures, subtle depth | Never preface utility tools with marketing heroes or pricing tables |
| `tactile-commerce-editorial` | Calm Product Gallery | Commerce / Catalog | Generous whitespace, tonal surfaces, proportional metadata | Never reuse sample products or placeholder prices |
| `palio-finance-marketing` | `Palio` + `FiscalPro` | Finance SaaS | Ink on paper, coherent spend product proof, restrained green, editorial feature rows | Never copy brands, product copy, or finance imagery |

For SaaS output inspired by these references, preserve the shared composition rules: compact navigation; a concise proposition with one clear primary action; a quiet paper or grid canvas; one large product interface that feels like the actual tool; and feature proof arranged with whitespace and hairline dividers. Finance marketing uses tabular figures and a muted green signal. Do not add separate floating KPI cards around the hero, invented customer walls, or a dark comparison band unless the brief calls for them. The implementation uses the structure and restraint of the references without reusing their logos, copy, imagery, or exact layouts.
