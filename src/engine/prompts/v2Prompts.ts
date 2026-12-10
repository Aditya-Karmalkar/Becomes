import { selectSingleReferenceCard } from "@/engine/design/contract";
import { chromeTargets, listNodes, readNodeTarget, readTextField } from "@/engine/editing/editTargets";
import type { DesignContract, IntentContract, SiteSpecV2, SurfaceMode } from "@/engine/schemas/siteV2";
import { THEME_PRESETS } from "@/lib/themes";

export type Stage1DesignContractInput = Partial<Omit<DesignContract, "palette" | "fonts">> & {
  palette?: Partial<DesignContract["palette"]>;
  fonts?: Partial<DesignContract["fonts"]>;
};

export interface Stage1Plan {
  brandName: string;
  tagline: string;
  surfaceMode: SurfaceMode;
  compositionPath: "fast" | "creative";
  singlePageOnly: boolean;
  intentContract?: IntentContract;
  designContract?: Stage1DesignContractInput;
  presetId: keyof typeof THEME_PRESETS;
  heroStyle: SiteSpecV2["designDNA"]["heroStyle"];
  displayFont: SiteSpecV2["designDNA"]["displayFont"];
  radiusStyle: SiteSpecV2["designDNA"]["radiusStyle"];
  backgroundStyle: SiteSpecV2["designDNA"]["backgroundStyle"];
  visualConcept: string;
  referenceIds: string[];
  domainEntityNoun: string;
  imageQuery: string;
  pages: Array<{
    id: string;
    path: string;
    title: string;
    surfaceType: SurfaceMode;
    components: string[];
    sectionPlan?: Array<{
      component: string;
      job: string;
      composition: string;
      content: string;
      interaction?: string;
    }>;
    acceptanceChecks?: string[];
  }>;
}

/** Stage 1 (Decide): Compact IntentContract + Content & Per-Site DesignContract Planner. */
export function buildStage1PlannerPrompt(userPrompt: string): {
  system: string;
  user: string;
} {
  const system = [
    "You produce compact architectural plans for Becomes, a live website & application engine.",
    "Return ONLY valid JSON. No markdown fences or prose.",
    "Follow the user's brief and required actions strictly:",
    `- "surfaceMode": "workspace" (CRMs, dashboards, schedulers, trackers), "marketing" (product landing), "hybrid" (SaaS software landing + "/app" dashboard), "commerce" (shop/catalog), "docs" (API/SDK documentation), "editorial" (portfolios, essays, publications), "interactive" (interactive museums, artifact archives, calculators, planners, games, exhibits).`,
    `- For a SaaS/software marketing website, use "marketing" by default and compose the full product story on "/". Show the real product as a coherent UI demonstration within the page. Choose "hybrid" and add "/app" only when the user explicitly asks for both a marketing website and a separate usable application/workspace. A product UI preview does not imply a separate app route. For museums, artifact archives, calculators, planners, and unconventional exhibits, use "interactive" + "creative".`,
    "For a workspace, choose the control that serves the primary task: schedule, board, records, onboarding, or billing. Place supporting information around the task as needed.",
    `- For an explicitly requested hybrid SaaS site, keep "/" a focused marketing page and put operational tables/KPIs on a linked app route. For marketing-only sites, keep the product UI demonstration inside "/" and never invent a separate app route. Include a calculator only when the user requests a calculation tool.`,
    "For each route describe the content and composition independently. Use Section for editorial compositions instead of HeroStage, FeatureBento, WorkflowDiagram, ComparisonBlock, or CtaBand. Use component names for capabilities and use Section, Split, Grid, or Stack to describe original arrangements.",
    `- Plan each page as a short creative brief, not just a component inventory. Add "sectionPlan" in the exact rendered order. For each section, identify its registered "component", unique "job" (what this section contributes that no other section does), "composition" (what the visitor sees and how the space is arranged), "content" (specific product nouns, evidence, and copy angle), and optional "interaction" (a useful, implementable behavior). Keep each field compact but concrete; choose the section count from the actual content and task. List the functional components needed for datasets alongside structural sections.`,
    `- Add 2-5 "acceptanceChecks" per page. Make them observable and tied to this brief: what is clear in the first screen, which real product mechanism the main visual demonstrates, what actually changes on interaction, and how the layout adapts to a phone. Avoid vague checks like "looks polished" and implementation minutiae like fixed pixel coordinates.`,
    `- Treat the sample website prompts as a method for precision, not a mandate to reproduce their one-off HTML, exact pixel measurements, arbitrary asset URLs, fake customers, or advanced shader effects. Translate the user's own visual thesis and product workflow into semantic compositions the current component system can render. Only specify complex motion or custom effects when they materially explain this product and can be represented by available components.`,
    `- A section plan is not a license to invent content: use logos, testimonials, metrics, customer claims, and named integrations only when supplied by the user or clearly marked as illustrative product data. Prefer an honest UI demonstration over fabricated social proof.`,
    `- Give each section a different job and concrete domain nouns from the request. The workspace must use the requested records and terminology. Avoid generic repeated headings such as "Core capabilities", "Make every purchase easier", or "Recent activity" unless the brief directly calls for them.`,
    `- Preserve the user's exact product category and primary job in the brand, hero, and feature copy. Do not reframe an expense/card-management product as treasury infrastructure, a ledger API, or another adjacent category unless the brief asks for it.`,
    `- "compositionPath": "fast" for clear SaaS marketing, workspace apps, stores, and docs; "creative" for calculators, interactive museums/sound exhibits, archives, question-led stories, or unconventional experiences.`,
    `- "singlePageOnly": true only when the user explicitly requires exactly one page. Even when false, do not invent routes: a landing-page brief defaults to its one requested marketing route; add pricing, docs, or application routes only when requested or necessary for the stated product task.`,
    `- Pick an original domain brand name (never use generic placeholder suffixes unless user asked for them).`,
    `- "designContract.direction" and "signature" must describe an art direction specific to this product and audience. Palette and font overrides are optional; when omitted, let the selected art direction supply them. Never inherit a default cobalt palette or generic SaaS visual recipe.`,
    `- Choose the page's visual system as deliberately as its content: name the material, typography character, palette logic, spatial rhythm, and one signature device. Use the chosen reference card as an active layout cue. Avoid stacks of rounded metric cards and automatic dark comparison bands.`,
    "Translate references into composition, surface treatment, and pacing. Choose the dominant visual and the next distinct section for this specific brief.",
    `- Do NOT fabricate customer logos, star ratings, or fake testimonials.`,
  ].join("\n");

  const user = [
    `User brief: """${userPrompt.trim()}"""`,
    "Return JSON:",
    `{
  "brandName": "Original grounded brand name",
  "tagline": "Specific 6-14 word positioning line",
  "surfaceMode": "workspace|marketing|hybrid|commerce|docs|editorial|interactive",
  "compositionPath": "fast|creative",
  "singlePageOnly": false,
  "intentContract": {
    "primaryJob": "Core task the visitor can complete immediately",
    "surface": "same as surfaceMode",
    "compositionPath": "fast|creative",
    "singlePageOnly": false,
    "requiredCapabilities": ["Search & filter", "Edit demo record"],
    "unsupportedNote": "Optional note if a live backend integration is mocked locally"
  },
  "designContract": {
    "direction": "Specific material, typography, palette logic, and spatial rhythm for this product",
    "signature": "One original visual or interactive device tied to the product"
  },
  "heroStyle": "centered-beam",
  "displayFont": "geist",
  "radiusStyle": "soft",
  "backgroundStyle": "solid",
  "visualConcept": "One sentence describing layout rhythm",
  "domainEntityNoun": "Plural noun (e.g. Candidates, Artifacts, Meals, Traces)",
  "imageQuery": "Concrete editorial photograph subject if applicable",
  "pages": [
    { "id": "home", "path": "/", "title": "Overview", "surfaceType": "marketing", "components": ["Registered components needed by this page, in render order"], "sectionPlan": [{ "component": "Section", "job": "Make the product's core outcome immediately clear", "composition": "Quiet navigation above a concise centered proposition; one broad product view beneath", "content": "Name the workflow and show a credible record from this domain", "interaction": "View tabs switch the product preview when distinct views matter" }], "acceptanceChecks": ["The first screen states who the product helps and shows its main workflow", "Preview tabs change the visible product state", "On a phone, copy remains ahead of the product preview"] }
  ]
}`,
  ].join("\n\n");

  return { system, user };
}

function functionalComponentContracts(include?: ReadonlySet<string>): string {
  const contracts: Record<string, string> = {
    ProductMockupStage:
      `ProductMockupStage props: { heading, subcopy?, windowTitle, presentation?: "hero", exhibit?: "connections" | "storyboard" | "spotlight" | "window", demoViews: [{ label, title, status, detail, fields: [{label, value}] }] }. Use connections for routing or connected data, storyboard for coordinated project or team moments, spotlight for a mobile product where one focal screen matters, and window for a desktop interface. Provide 2–4 clickable views with 2–5 fields each. Carry one concrete illustrative case across the views and give each step a distinct state and domain-specific detail. This preview uses its own scenario, separate from the workspace dataset.`,
    MetricStrip:
      `MetricStrip props: { title, subtitle } + datasetKey: "metrics"`,
    InteractiveTabs:
      `InteractiveTabs props: { eyebrow?, heading, metricLabel?, tabs: [{ id, label, title, description, bullets: string[3], previewMetric? }] }`,
    DataTableCrud:
      `DataTableCrud props: { title, subtitle?, entityLabel, allowCreate: true, searchPlaceholder } + datasetKey: "records"`,
    KanbanBoard:
      `KanbanBoard props: { title, subtitle? } + datasetKey: "records"`,
    ScheduleTimeline:
      `ScheduleTimeline props: { title, subtitle?, dateLabel } + datasetKey: "scheduleSlots"`,
    DocsReader:
      `DocsReader props: { brandName, version, intro } + datasetKey: "docsSections"`,
    BillingView:
      `BillingView props: { planName, planPrice, cycleLabel, usageMeters: [{ label, used, limit, unit }], invoices: [{ id, date, amount, status: "paid"|"pending"|"failed" }], paymentMethod }`,
    PricingSection:
      `PricingSection props: { eyebrow?, heading, subheading?, annualDiscountLabel, tiers: [{ name, monthlyPrice, annualPrice, description, features: string[4], ctaLabel, highlighted?: boolean }] }`,
    CommerceCatalog:
      `CommerceCatalog props: { heading, subheading } + datasetKey: "products"`,
    OnboardingFlow:
      `OnboardingFlow props: { heading, subheading, steps: [{ id, title, prompt, fieldLabel, placeholder }] }`,
    FaqAccordion:
      `FaqAccordion props: { heading, items: [{ q, a }] }`,
    ContactForm:
      `ContactForm props: { heading, subheading?, submitLabel, companySizes: string[] }`,
    Footer:
      `Footer props: { brandName, tagline, columns: [{ title, links: [{ label, path }] }] }`,
  };

  return Object.entries(contracts).filter(([type]) => !include || include.has(type)).map(([, contract]) => contract).join("\n");
}

const CREATIVE_PRIMITIVE_CONTRACTS = `Creative Path Semantic Primitives (compose flexibly without forcing HeroStage or SaaS marketing banners):
- Container: layout: { maxWidth: "narrow"|"default"|"wide", spacingKey: "xs"|"sm"|"md"|"lg"|"xl"|"section" }, children: [...]
- Stack / Split / Grid: layout: { columns?: 1|2|3|4, surfaceRole?: "canvas"|"surface"|"surfaceAlt"|"accent"|"transparent", radiusKey?: "none"|"control"|"panel" }, children: [...]
- Cluster: horizontal wrap row for Badge / Button groups, children: [...]
- Badge: props: { label }
- Heading: props: { text, role: "display"|"section"|"title", align?: "left"|"center" }
- Text: props: { text, role?: "body"|"caption", muted?: boolean, align?: "left"|"center" }
- Button: props: { label, path, variant?: "primary"|"secondary", tone?: "forest"|"ink", corner?: "pill"|"square"|"soft" }
- MetricFigure: props: { label, value, context? }
- Card: props: { title?, meta?, body? }, layout?: { surfaceRole?, radiusKey? }, children?: [...]
- Divider: props: {}
- InteractiveControl:
  * Interactive Exhibit / Collection List (use for interactive museums, sound/artifact archives, clickable exhibits, guides, and step explorers): props: { controlKind: "reveal-list", showWaveform?: boolean (true ONLY for sound/audio/acoustic topics), items: [{ id, title, meta?, detail, assetNote? }] }
  * Numeric Split / Math Calculator (ONLY for portion/meal/budget/cost math calculators — NEVER use for museums or non-numeric exhibits): props: { controlKind: "calculator", title, subtitle, primaryLabel, secondaryLabel, multiplierLabel, unitPrefix, defaultPrimary: number, defaultCount: number, defaultPct: number } (NEVER place a static MetricFigure with 0 or placeholder totals above/below the calculator — it computes live totals itself)
  * Expandable Question/Essay Reveal: props: { controlKind: "question-toggle", question, answer }
- Plus DataTableCrud (datasetKey: "records"), InteractiveTabs, FaqAccordion (only when >= 2 Q&As exist), Footer when genuinely relevant.
- Do NOT put dead Button cards whose only action links back to "/"; use InteractiveControl ("reveal-list" or "question-toggle") so visitors actually inspect details when clicking items.`;

/** Stage 2A (Build): Compact single-reference multi-page or creative primitive composer. */
export function buildStage2PagesPrompt(
  userPrompt: string,
  plan: Stage1Plan,
  compact = false,
): { system: string; user: string } {
  const refCard = selectSingleReferenceCard(plan.surfaceMode, `${userPrompt} ${plan.visualConcept}`);
  if (compact) {
    const components = new Set(plan.pages.flatMap((page) => [
      ...page.components, ...(page.sectionPlan ?? []).map((section) => section.component),
    ]));
    return {
      system: [
        'Compose an original, responsive website for Becomes. Return only {"pages":[...]} with every supplied route in order.',
        'Each page has id, path, title, surfaceType, and root: {id,type:"Stack",props:{},children:[...]}. Every node has a unique id, type, and props.',
        "Use sibling Sections for the primary action and brief-required supporting content. Group copy inside a Container. Use Heading with text and role, Text with text, Card with title and body, and Button with label and an existing route or #section-id.",
        'Use layout.align for left or center and layout.maxWidth for narrow, default, or wide. Keep one content rail per section and preserve the mobile reading order in children.',
        "Finish each page's full tree before starting the next. Keep optional details short and omit navigation, summaries, decorative nodes, and invented claims. Preserve the user's brand, required interactions, and named content.",
        "Use only planned working components with these contracts. Avoid legacy HeroStage, FeatureBento, ComparisonBlock, WorkflowDiagram, and CtaBand.",
        functionalComponentContracts(components),
        components.has("InteractiveControl") ? CREATIVE_PRIMITIVE_CONTRACTS : "",
      ].filter(Boolean).join("\n"),
      user: [
        "Brief: " + userPrompt.trim(),
        "Brand: " + plan.brandName,
        "Visual direction: " + (plan.designContract?.direction ?? plan.visualConcept),
        "Routes: " + JSON.stringify(plan.pages.map(({ id, path, title, surfaceType, components, sectionPlan }) => ({
          id, path, title, surfaceType, components,
          sections: sectionPlan?.map(({ job, content, interaction }) => ({ job, content, interaction })),
        }))),
      ].join("\n"),
    };
  }
  const system = [
    "Compose an original, responsive website for Becomes. Return JSON only: { brandName, tagline, architecturePlan, navigation, pages, summary }.",
    "Every planned route needs { id, path, title, surfaceType, chrome, root: { id, type: 'Stack', props: {}, children: [...] } }. Use only planned routes. Choose chrome per page: quiet (horizontal navigation), rail (sidebar), or minimal (unobtrusive masthead).",
    "Write pages as the first JSON property. Complete each page object before starting the next route. On a product homepage, deliver the product explanation or demonstration called for in the brief as well as the introduction. Keep navigation and footer copy concise.",
    "The plan specifies page jobs and their reading order. Build each job as a sibling Section in that order. A Section owns its vertical spacing and uses one Container as its content rail, with Stack, Split, or Grid inside as needed. Use the default rail consistently across neighboring sections. Use narrow for a deliberate reading column and wide only when the visual needs it. Use unique kebab-case ids and keep each page under 64 nodes.",
    "Lead with the visitor's primary task or proposition. Put the visual or working control that explains it in the same section or the next one. Keep full interfaces (tables, dashboards, boards, catalogs, and docs readers) in their own full-width row. Use splits for compact visuals or short secondary content. Place support content after the main task or explanation, and an optional footer last.",
    "When a software homepage uses ProductMockupStage, place it inside the opening Section as a sibling immediately after the headline and actions group, with presentation='hero'. Give the demo the full content rail and keep only the copy in a narrow stack. Use the headline for a concrete product outcome and show the interface before introducing a second section heading. If the preview already demonstrates a workflow, spend the next section answering a different visitor question instead of repeating the same steps in generic cards.",
    "Lay out the page through node.layout: maxWidth narrow/default/wide/full, gap sm/md/lg, paddingY compact/normal/spacious, align left/center, and edge open/rule/frame. Use Split for two complementary children with ratio equal/content-first/visual-first/rail. Use Grid for peer items and set columns 1–4 to fit the item count. Keep a headline, its supporting text, and its actions together in one aligned group. An in-page button path must use the exact Section node ID as its fragment. Set surfaceRole canvas/surface/surfaceAlt/accent/transparent when it supports the content and put the mobile reading order in the child order.",
    "Use the existing functional controls only where the brief benefits from them. Their placement comes from your node tree. Never output HeroStage, FeatureBento, WorkflowDiagram, ComparisonBlock or CtaBand. Compose introductions, comparisons, workflows and closing sections with headings, text, rules, columns, and working controls.",
    "A product page may open with an outcome and a product demonstration. A workspace opens on its primary task, with data and controls placed around that task. Docs organize material for retrieval and examples. Commerce leads with items and buying decisions. Editorial leads with the story or work. Interactive pages surface the action early. Use these as intent cues rather than required sequences.",
    "If the brief or references call for a photographic or atmospheric background, choose one place for it per page. For a software preview, prefer ProductMockupStage.props.imagePrompt so the image sits behind the product frame and the headline stays on a calm surface. For a photo-led page, use Section.props.imagePrompt. Describe subject, light, color and composition in at most 600 characters. Keep text, logos, and product UI out of the image and render those as page elements.",
    "Use only content supported by the brief or clearly fictional data in a demo control. Never fabricate customer logos, quotes, or performance claims. Include buttons only when they navigate to a generated route or a same-page #section-id. Use one display Heading as the page title unless a functional module already supplies the title.",
    "Reference direction: " + refCard.briefSummary,
    CREATIVE_PRIMITIVE_CONTRACTS,
    functionalComponentContracts(),
  ].join("\n\n");
  const user = [
    "Brief: " + userPrompt.trim(),
    "Plan: " + JSON.stringify({
      brandName: plan.brandName,
      tagline: plan.tagline,
      primaryJob: plan.intentContract?.primaryJob,
      direction: plan.designContract?.direction,
      signature: plan.designContract?.signature,
      pages: plan.pages,
    }),
  ].join("\n\n");

  return { system, user };
}

/** Stage 2B: Focused domain dataset generator executed in parallel with Stage 2A. */
export function buildStage2DatasetsPrompt(
  userPrompt: string,
  plan: Stage1Plan
): { system: string; user: string } {
  const needsSchedule = plan.pages.some((p) => p.components.includes("ScheduleTimeline"));
  const needsProducts = plan.pages.some((p) => p.components.includes("CommerceCatalog"));
  const needsDocs = plan.pages.some((p) => p.surfaceType === "docs" || /^(?:\/api|\/docs)(?:\/|$)/.test(p.path) || p.components.includes("DocsReader"));

  const system = [
    "You are Becomes Stage-2B Domain Data Synthesizer.",
    "Emit ONLY a single valid JSON object representing `datasets` for this application.",
    "Use realistic, cohesive fictional domain names, numbers, dates, and categories matching the brand and prompt. Never repeat the stock merchants, people, metrics, sample transactions, or labels from a fallback fixture.",
  ].join("\n");

  const user = [
    `Brand: ${plan.brandName} — ${plan.tagline}`,
    `User prompt: """${userPrompt.trim()}"""`,
    `Generate:
- demoDisclaimer: short honest note stating these are illustrative preview records
- metrics: 4 KPI items [{ id, label, value, delta, series: number[6] }]
- records: 5 domain "${plan.domainEntityNoun}" items [{ id, name, category, owner, date, amount, status, stage ("backlog"|"in-progress"|"review"|"done"), notes }]
- scheduleSlots: ${needsSchedule ? '5 time slots [{ id, time, assignee, client, task, status ("scheduled"|"active"|"completed"|"attention"), notes }]' : "[]"}
- products: ${needsProducts ? '4 products [{ id, name, category, price (number), badge, description, swatch (hex) }]' : "[]"}
- docsSections: ${needsDocs ? '3 technical docs sections [{ id, title, summary, calloutKind ("note"|"warning"|"danger"), calloutText, codeTitle, codeSnippet }]' : "[]"}`,
    "Additional data rules: use the product's real nouns and workflow from the prompt; give every record a distinct plausible name and notes that demonstrate the requested job. Do not use generic cloud vendors or people unless requested.",
  ].join("\n\n");

  return { system, user };
}

export function buildStage3EditPrompt(params: {
  spec: SiteSpecV2;
  instruction: string;
  currentPath: string;
  selectedNodeId?: string;
}): { system: string; user: string } {
  const currentPage =
    params.spec.pages.find((p) => p.path === params.currentPath) ?? params.spec.pages[0];

  const pageNodes = listNodes(currentPage.root);
  const selection = params.selectedNodeId ? readNodeTarget(params.selectedNodeId) : undefined;
  const selected = pageNodes.find((node) => node.id === selection?.nodeId);
  if (selected && selection?.field) {
    const field = selection.field;
    return {
      system: [
        'Rewrite one website text field. Return only JSON with "text" (the complete replacement) and "summary" (what changed).',
        "Preserve portions of the original text the instruction does not ask you to change.",
        "If the instruction cannot be fulfilled with wording alone, return the original text.",
      ].join("\n"),
      user: JSON.stringify({
        instruction: params.instruction.trim(),
        currentText: readTextField(selected.props, field),
      }),
    };
  }
  const compactNodes = pageNodes.slice(0, 80).map((n) => ({
    id: n.id,
    type: n.type,
    heading:
      typeof n.props.headline === "string"
        ? n.props.headline
        : typeof n.props.heading === "string"
        ? n.props.heading
        : typeof n.props.text === "string"
        ? n.props.text.slice(0, 80)
        : typeof n.props.title === "string"
        ? n.props.title
        : undefined,
  }));

  const system = [
    "You are Becomes Stage-3 Precision Editor.",
    "Interpret the user's follow-up edit and return ONLY valid JSON describing scoped patch operations against the current SiteSpecV2.",
    "Preserve existing sections, brand, and data unless explicitly asked to replace the site.",
    'A selected Button supports per-button tone ("forest", "ink") and corner ("pill", "square", "soft") in updateProps. Preserve its existing label and destination during style edits unless separately requested.',
    'Use updateLayout for spacing, alignment, columns, section padding, or width. For example, make a section compact with {"op":"updateLayout","nodeId":"the-selected-section-id","layout":{"paddingY":"compact"}}. Text edits address content, never layout tokens.',
    "Allowed operations in `operations` array:",
    `1. { "op": "updateProps", "pagePath": "/...", "nodeId": "...", "props": { ...partialOrUpdatedProps } }`,
    `2. { "op": "updateDNA", "dna": { ...partialDesignDNAFields } }`,
    `3. { "op": "addNode", "pagePath": "/...", "index": number, "node": { "id": "...", "type": "...", "props": {...}, "datasetKey"?: "..." } }`,
    `4. { "op": "removeNode", "pagePath": "/...", "nodeId": "..." }`,
    `5. { "op": "moveNode", "pagePath": "/...", "nodeId": "...", "toIndex": number } (position among siblings)`,
    `6. { "op": "updateNav", "brandName"?: string, "tagline"?: string, "primaryCtaLabel"?: string, "primaryCtaPath"?: string, "items"?: [{id,label,path,kind}], "logo"?: { "mark": "auto" | "monogram" | "triangle" | "tiles" | "none", "text"?: "1–3 characters" } }`,
    `7. { "op": "updateDataset", "records"?: [...], "metrics"?: [...], "products"?: [...], "scheduleSlots"?: [...], "docsSections"?: [...] }`,
    `8. { "op": "fullRegenerate" }  — ONLY if the user explicitly asks to switch to a completely different product/company.`,
    `9. { "op": "updateLayout", "nodeId": "...", "layout": { "align"?: "left" | "center", "gap"?: "sm" | "md" | "lg", "paddingY"?: "compact" | "normal" | "spacious", "maxWidth"?: "narrow" | "default" | "wide" | "full", "columns"?: number, "surfaceRole"?: "canvas" | "surface" | "surfaceAlt" | "accent" | "transparent" } }`,
    `10. { "op": "updateNavItem", "id": "...", "label"?: "...", "path"?: "existing route" }`,
    `11. { "op": "updatePageTitle", "pagePath": "/...", "title": "..." }`,
    `12. { "op": "updateTextField", "nodeId": "...", "field": "exact dotted field path", "text": "replacement text" }`,
    "For an explicitly selected node, operate only on that node or its descendants, and supply parentId when adding into a container. When a single text field is selected, use updateTextField with that exact field path. A selected navigation link allows its label or destination to change. For navbar changes use the existing link IDs and existing routes. No site-wide changes or regeneration when a target is selected.",
    `Chrome targets: ${JSON.stringify(chromeTargets)}. Use updateNav with brandName for the wordmark, logo for the mark, or primaryCtaLabel/primaryCtaPath for the header button. Use updatePageTitle for the page title.`,
  ].join("\n");

  const user = [
    `Current brand: ${params.spec.brandName} (${params.spec.surfaceMode}, path=${params.spec.compositionPath ?? "fast"})`,
    `Active page path: ${currentPage.path}`,
    params.selectedNodeId ? `Selected target: ${params.selectedNodeId}` : "Pick the matching nodeId.",
    selected ? `Selected node and descendants: ${JSON.stringify(selected).slice(0, 6500)}` : "",
    selection?.field ? `Edit only the ${selection.field} property of node ${selection.nodeId}.` : "",
    `Current page title: ${currentPage.title}. Site navigation: ${JSON.stringify(params.spec.navigation)}`,
    `Current DesignDNA: mode=${params.spec.designDNA.mode}, accent=${params.spec.designDNA.accent}, displayFont=${params.spec.designDNA.displayFont}, heroStyle=${params.spec.designDNA.heroStyle}`,
    `Current page sections:\n${JSON.stringify(compactNodes, null, 2)}`,
    `Edit instruction: """${params.instruction.trim()}"""`,
    `Return JSON:\n{\n  "summary": "1-sentence change summary",\n  "operations": [ ... ]\n}`,
  ].join("\n\n");

  return { system, user };
}
