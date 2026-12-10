import { z } from "zod";
import {
  selectArtDirection,
  type ArtDirectionSpec,
} from "@/engine/design/artDirections";
import { buildVerifiedDesignContract } from "@/engine/design/contract";
import { selectReferencesForSurface } from "@/engine/design/dna";
import { applyV2Patch, patchPayloadSchema } from "@/engine/editing/patchEngine";
import { exactComponentEdit, exactTextEdit, selectedCopyPatch } from "@/engine/editing/explicitEdit";
import { readNodeTarget, listNodes, readTextField } from "@/engine/editing/editTargets";
import { watchEditPreview } from "@/engine/living/editPreview";
import { completedObjects } from "@/engine/living/lines";
import type { LivingProgress, ProviderAttemptEvent } from "@/engine/living/protocol";
import { FreeInferenceUnavailable, isFreeOnlyDeployment } from "@/engine/guardrails";
import { localizeFixtureToBrand, pickDomainFixtureForPrompt } from "@/engine/generation/fixtures";
import { selectLocalComposition } from "@/engine/generation/localComposition";
import { lintAndCleanSiteSpec, shouldDiscardAndRetry } from "@/engine/generation/qualityLinter";
import { normalizePlanForRequest } from "@/engine/generation/planGuardrails";
import { composeProductOpening } from "@/engine/generation/productOpening";
import { selectProductExhibit, type ProductExhibit } from "@/engine/design/productExhibit";
import { loadBuiltInReferenceImages, selectBuiltInReferences } from "@/engine/design/builtInReferences";
import { completeEnterpriseHomepage, composeSpendHomepage, isIntroOnlyHomepage } from "@/engine/generation/pageCompleteness";
import { synthesizeSeededDatasets } from "@/engine/generation/seededData";
import {
  buildStage1PlannerPrompt,
  buildStage2DatasetsPrompt,
  buildStage2PagesPrompt,
  buildStage3EditPrompt,
  type Stage1Plan,
} from "@/engine/prompts/v2Prompts";
import { generateVisualDesignCue } from "@/engine/providers/nim";
import { designModelChoices, type DesignModelChoice } from "@/engine/providers/designModelChoices";
import { callWithProviderFallback, type ProviderName, type RoutedModelCallResult } from "@/engine/providers/router";
import {
  compositionPathSchema,
  designContractSchema,
  intentContractSchema,
  layoutSpecSchema,
  MAX_PAGES_PER_SITE,
  normalizeRoutePath,
  pageSpecV2Schema,
  registeredComponentSchema,
  siteSpecV2Schema,
  surfaceModeSchema,
  validateTreeIntegrity,
  type DesignContract,
  type DesignDNA,
  type PageSpecV2,
  type SiteSpecV2,
  type UINode,
} from "@/engine/schemas/siteV2";
import { THEME_PRESETS, type ThemePresetId } from "@/lib/themes";

const stage1DesignContractSchema = z
  .object({
    direction: z.string().optional(),
    signature: z.string().optional(),
    palette: designContractSchema.shape.palette.partial().optional(),
    fonts: designContractSchema.shape.fonts.partial().optional(),
  })
  .optional();

const stage1PlanSchema = z.object({
  brandName: z.string().min(1).max(60),
  tagline: z.string().min(4).max(180),
  surfaceMode: surfaceModeSchema.default("hybrid"),
  compositionPath: compositionPathSchema.default("fast"),
  singlePageOnly: z.boolean().default(false),
  intentContract: intentContractSchema.partial().optional(),
  designContract: stage1DesignContractSchema,
  presetId: z.string().default("cobalt-sky"),
  heroStyle: z
    .enum([
      "centered-beam",
      "scenic-horizon",
      "saturated-stage",
      "integration-network",
      "split-showcase",
      "bento-spotlight",
      "shader-terminal",
    ])
    .default("centered-beam"),
  displayFont: z.string().default("geist"),
  radiusStyle: z.enum(["sharp", "soft", "pill"]).default("soft"),
  backgroundStyle: z.enum(["ascii-grid", "dot-matrix", "hairline-grid", "solid"]).default("solid"),
  visualConcept: z.string().max(260).default("Structured product-led SaaS design"),
  referenceIds: z.array(z.string()).max(3).default([]),
  domainEntityNoun: z.string().default("Records"),
  imageQuery: z.string().default("Minimal architectural product workspace"),
  pages: z
    .array(
      z.object({
        id: z.string().min(1),
        path: z.string().min(1),
        title: z.string().min(1),
        surfaceType: surfaceModeSchema.default("marketing"),
        components: z.array(registeredComponentSchema).min(1).max(10),
        sectionPlan: z
          .array(
            z.object({
              component: registeredComponentSchema,
              job: z.string().min(4).transform((text) => text.slice(0, 120)),
              composition: z.string().min(4).transform((text) => text.slice(0, 220)),
              content: z.string().min(4).transform((text) => text.slice(0, 220)),
              interaction: z.string().transform((text) => text.slice(0, 180)).optional(),
            })
          )
          .max(10)
          .optional(),
        acceptanceChecks: z.array(z.string().min(8).max(180)).max(5).optional(),
      })
    )
    .min(1)
    .max(MAX_PAGES_PER_SITE),
});

function resolvePreset(raw: string): ThemePresetId {
  return raw in THEME_PRESETS ? (raw as ThemePresetId) : "cobalt-sky";
}

function planText(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.filter((part): part is string => typeof part === "string").join(" ").trim() || undefined;
}

function buildFallbackPlanFromPrompt(prompt: string, fixture = pickDomainFixtureForPrompt(prompt)): Stage1Plan {
  const isUnconventional = /(calculator|meal|split|museum|sound|annual report|quiz|archive|timer)/i.test(prompt);
  return {
    brandName: fixture.brandName,
    tagline: fixture.tagline,
    surfaceMode: isUnconventional ? "interactive" : fixture.surfaceMode,
    compositionPath: isUnconventional ? "creative" : "fast",
    singlePageOnly: /(calculator|tiny one-page|single page|1-page)/i.test(prompt),
    presetId:
      fixture.siteId === "fixture-visitly-care"
        ? "portal-amber"
        : fixture.siteId === "fixture-ledgerline"
        ? "midnight-cobalt"
        : fixture.siteId === "fixture-koto-studio"
        ? "warm-terracotta"
        : "cobalt-sky",
    heroStyle: (fixture.designDNA.heroStyle ?? "centered-beam") as Stage1Plan["heroStyle"],
    displayFont: fixture.designDNA.displayFont as Stage1Plan["displayFont"],
    radiusStyle: fixture.designDNA.radiusStyle,
    backgroundStyle: fixture.designDNA.backgroundStyle,
    visualConcept: fixture.designDNA.visualConcept,
    referenceIds: fixture.designDNA.referenceIds,
    domainEntityNoun: "Records",
    imageQuery: "Crisp daylight desk workspace",
    pages: fixture.pages.map((p) => ({
      id: p.id,
      path: p.path,
      title: p.title,
      surfaceType: p.surfaceType,
      components: (p.root.children ?? []).map((c) => c.type),
    })),
  };
}

function ensureUniquePageNodes(page: PageSpecV2): PageSpecV2 {
  const seen = new Set<string>();
  const dedupe = (node: UINode, idx: number): UINode => {
    let id = node.id || `${node.type.toLowerCase()}-${idx}`;
    while (seen.has(id)) {
      id = `${id}-${seen.size + 1}`;
    }
    seen.add(id);
    return {
      ...node,
      id,
      children: node.children?.map((c, ci) => dedupe(c, ci)),
    };
  };
  return {
    ...page,
    path: normalizeRoutePath(page.path),
    root: dedupe(page.root, 0),
  };
}

const COMPONENT_ALIASES: Record<string, UINode["type"]> = {
  hero: "HeroStage",
  herostage: "HeroStage",
  productmockup: "ProductMockupStage",
  productmockupstage: "ProductMockupStage",
  metrics: "MetricStrip",
  metricstrip: "MetricStrip",
  stats: "MetricStrip",
  features: "FeatureBento",
  featuregrid: "FeatureBento",
  featurebento: "FeatureBento",
  bento: "FeatureBento",
  workflow: "WorkflowDiagram",
  workflowdiagram: "WorkflowDiagram",
  integrations: "WorkflowDiagram",
  comparison: "ComparisonBlock",
  comparisonblock: "ComparisonBlock",
  testimonials: "ComparisonBlock",
  socialproof: "ComparisonBlock",
  tabs: "InteractiveTabs",
  interactivetabs: "InteractiveTabs",
  datatable: "DataTableCrud",
  datatablecrud: "DataTableCrud",
  table: "DataTableCrud",
  kanban: "KanbanBoard",
  kanbanboard: "KanbanBoard",
  schedule: "ScheduleTimeline",
  scheduletimeline: "ScheduleTimeline",
  calendar: "ScheduleTimeline",
  docs: "DocsReader",
  docsreader: "DocsReader",
  billing: "BillingView",
  billingview: "BillingView",
  pricing: "PricingSection",
  pricingsection: "PricingSection",
  catalog: "CommerceCatalog",
  commercecatalog: "CommerceCatalog",
  products: "CommerceCatalog",
  onboarding: "OnboardingFlow",
  onboardingflow: "OnboardingFlow",
  faq: "FaqAccordion",
  faqaccordion: "FaqAccordion",
  contact: "ContactForm",
  contactform: "ContactForm",
  cta: "CtaBand",
  ctaband: "CtaBand",
  footer: "Footer",
  sitefooter: "Footer",
  stack: "Stack",
  section: "Section",
  container: "Container",
  grid: "Grid",
  split: "Split",
  cluster: "Cluster",
  heading: "Heading",
  text: "Text",
  button: "Button",
  badge: "Badge",
  metricfigure: "MetricFigure",
  card: "Card",
  divider: "Divider",
  interactivecontrol: "InteractiveControl",
};

const VALID_DATASET_KEYS = new Set([
  "records",
  "metrics",
  "products",
  "docsSections",
  "scheduleSlots",
]);

function coerceComponentType(raw: unknown): UINode["type"] | null {
  if (typeof raw !== "string") return "Section";
  const parsed = registeredComponentSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const norm = raw.toLowerCase().replace(/[^a-z]/g, "");
  return COMPONENT_ALIASES[norm] ?? null;
}

function coerceNode(raw: unknown, idx: number, prefix: string): UINode | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const mappedType = coerceComponentType(obj.type ?? obj.component);
  const childrenRaw = Array.isArray(obj.children) ? obj.children : undefined;
  const type: UINode["type"] | null =
    mappedType ?? (childrenRaw && childrenRaw.length > 0 ? "Container" : null);
  if (!type) return null;

  const idBase =
    typeof obj.id === "string" && obj.id.trim().length > 0
      ? obj.id.trim().slice(0, 60)
      : `${prefix}-${type.toLowerCase()}-${idx + 1}`;
  const props =
    obj.props && typeof obj.props === "object" && !Array.isArray(obj.props)
      ? (obj.props as Record<string, unknown>)
      : {};

  // Drop placeholder FeatureBento with zero items and literal "Section" headings
  if (type === "FeatureBento" && (!Array.isArray(props.items) || props.items.length === 0)) {
    return null;
  }
  if (type === "Heading" && String(props.text ?? "").trim().toLowerCase() === "section") {
    return null;
  }

  const datasetKey =
    typeof obj.datasetKey === "string" && VALID_DATASET_KEYS.has(obj.datasetKey)
      ? (obj.datasetKey as UINode["datasetKey"])
      : undefined;
  const children = childrenRaw
    ?.map((c, ci) => coerceNode(c, ci, idBase))
    .filter((c): c is UINode => c !== null)
    .slice(0, 16);
  const layout = layoutSpecSchema.safeParse(obj.layout ?? props.layout);

  return {
    id: idBase,
    type,
    props,
    ...(layout.success && layout.data ? { layout: layout.data } : {}),
    ...(datasetKey ? { datasetKey } : {}),
    ...(children && children.length > 0 ? { children } : {}),
  };
}

function coerceSurfaceType(raw: unknown, path: string): PageSpecV2["surfaceType"] {
  if (typeof raw === "string") {
    const parsed = surfaceModeSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    const lower = raw.toLowerCase();
    if (/(app|workspace|dashboard|billing|ledger|schedule|ops|admin)/.test(lower)) return "workspace";
    if (/(doc|api|sdk|reference)/.test(lower)) return "docs";
    if (/(shop|store|commerce|catalog)/.test(lower)) return "commerce";
    if (/(interactive|calculator|museum|exhibit|experiment|tool)/.test(lower)) return "interactive";
    if (/(editorial|blog|portfolio)/.test(lower)) return "editorial";
  }
  if (/\/(app|billing|roster|schedule|ledger)/.test(path)) return "workspace";
  if (/\/docs/.test(path)) return "docs";
  if (/\/shop/.test(path)) return "commerce";
  return "marketing";
}

function coerceRawPage(raw: unknown, idx: number): PageSpecV2 | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const path = normalizeRoutePath(typeof obj.path === "string" ? obj.path : idx === 0 ? "/" : `/page-${idx + 1}`);
  const id =
    typeof obj.id === "string" && obj.id.trim().length > 0
      ? obj.id.trim().slice(0, 44)
      : `page-${idx + 1}`;
  const title =
    typeof obj.title === "string" && obj.title.trim().length > 0
      ? obj.title.trim().slice(0, 76)
      : path === "/"
      ? "Overview"
      : path.slice(1);
  const surfaceType = coerceSurfaceType(obj.surfaceType, path);

  let rootNode: UINode | null = null;
  if (obj.root && typeof obj.root === "object") {
    rootNode = coerceNode(obj.root, 0, id);
  } else if (Array.isArray(obj.sections)) {
    const children = obj.sections
      .map((s, si) => coerceNode(s, si, id))
      .filter((n): n is UINode => n !== null);
    rootNode = { id: `root-${id}`, type: "Stack", props: {}, children };
  } else if (Array.isArray(obj.children)) {
    const children = obj.children
      .map((s, si) => coerceNode(s, si, id))
      .filter((n): n is UINode => n !== null);
    rootNode = { id: `root-${id}`, type: "Stack", props: {}, children };
  } else if (obj.type === "Stack") {
    rootNode = coerceNode(obj, 0, id);
  }

  if (!rootNode) return null;
  const chrome = pageSpecV2Schema.shape.chrome.safeParse(obj.chrome);
  return { id, path, title, surfaceType, root: rootNode, chrome: chrome.data };
}

function expandCompactPage(raw: unknown, index: number): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const page = raw as Record<string, unknown>;
  if (page.root || !Array.isArray(page.sections)) return raw;
  const prefix = `retry-${index + 1}`;
  const sections = page.sections.flatMap((value, sectionIndex): UINode[] => {
    if (!value || typeof value !== "object") return [];
    if ("type" in value || "component" in value) {
      const node = coerceNode(value, sectionIndex, prefix);
      return node ? [node] : [];
    }
    const id = `${prefix}-section-${sectionIndex + 1}`;
    const { heading, text, cards, blocks, align } = value as Record<string, unknown>;
    const children: UINode[] = [];
    if (typeof heading === "string" && heading.trim()) children.push({
      id: id + "-heading", type: "Heading", props: { text: heading, role: sectionIndex === 0 ? "display" : "section" },
    });
    if (typeof text === "string" && text.trim()) children.push({ id: id + "-copy", type: "Text", props: { text } });
    const cardNodes = Array.isArray(cards) ? cards.flatMap((card, cardIndex): UINode[] =>
      card && typeof card.title === "string" && typeof card.body === "string" && card.body.trim()
        ? [{ id: `${id}-card-${cardIndex + 1}`, type: "Card", props: { title: card.title, body: card.body } }] : []).slice(0, 4) : [];
    if (cardNodes.length) children.push({ id: id + "-grid", type: "Grid", props: {},
      layout: { columns: Math.min(cardNodes.length, 4) as 1 | 2 | 3 | 4 }, children: cardNodes });
    if (Array.isArray(blocks)) {
      for (const [blockIndex, block] of blocks.slice(0, 4).entries()) {
        const node = coerceNode(block, blockIndex, id);
        if (node) children.push(node);
      }
    }
    return children.length ? [{ id, type: "Section", props: {}, children: [{
      id: id + "-content", type: "Container", props: {},
      layout: align === "center" ? { align: "center" } : undefined, children,
    }] }] : [];
  }).slice(0, 10);
  return { ...page, root: { id: prefix + "-root", type: "Stack", props: {}, children: sections } };
}

function coerceDatasets(
  rawDs: Record<string, unknown>,
  fallbackDs: SiteSpecV2["datasets"]
): SiteSpecV2["datasets"] {
  const safeRecords = Array.isArray(rawDs.records)
    ? rawDs.records
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
        .slice(0, 24)
        .map((r, i) => {
          const stageStr = String(r.stage ?? "in-progress").toLowerCase();
          const stage = (["backlog", "in-progress", "review", "done"].includes(stageStr)
            ? stageStr
            : "in-progress") as "backlog" | "in-progress" | "review" | "done";
          return {
            id: typeof r.id === "string" && r.id ? r.id : `rec-${i + 1}`,
            name: String(r.name ?? `Item ${i + 1}`),
            category: String(r.category ?? "General"),
            owner: r.owner != null ? String(r.owner) : "Team",
            date: r.date != null ? String(r.date) : "2026-12-05",
            amount: r.amount != null ? String(r.amount) : "$0",
            status: String(r.status ?? "Active"),
            stage,
            notes: r.notes != null ? String(r.notes) : undefined,
          };
        })
    : [];

  const safeMetrics = Array.isArray(rawDs.metrics)
    ? rawDs.metrics
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
        .slice(0, 8)
        .map((m, i) => {
          const rawLabel = m.label != null ? String(m.label).trim() : "";
          const label =
            !rawLabel || /^metric\s*\d+$/i.test(rawLabel)
              ? fallbackDs.metrics[i]?.label ?? `Active ${i + 1}`
              : rawLabel;
          return {
            id: typeof m.id === "string" && m.id ? m.id : `met-${i + 1}`,
            label,
            value: String(m.value ?? fallbackDs.metrics[i]?.value ?? "0"),
            delta: m.delta != null ? String(m.delta) : undefined,
            series: Array.isArray(m.series)
              ? m.series.map(Number).filter(Number.isFinite).slice(0, 12)
              : undefined,
          };
        })
    : [];

  const safeSlots = Array.isArray(rawDs.scheduleSlots)
    ? rawDs.scheduleSlots
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
        .slice(0, 24)
        .map((s, i) => {
          const st = String(s.status ?? "scheduled").toLowerCase();
          const status = (["scheduled", "active", "completed", "attention"].includes(st)
            ? st
            : "scheduled") as "scheduled" | "active" | "completed" | "attention";
          return {
            id: typeof s.id === "string" && s.id ? s.id : `slot-${i + 1}`,
            time: String(s.time ?? "09:00 AM"),
            assignee: String(s.assignee ?? "Staff"),
            client: String(s.client ?? `Client ${i + 1}`),
            task: String(s.task ?? "Scheduled session"),
            status,
            notes: s.notes != null ? String(s.notes) : undefined,
          };
        })
    : [];

  const safeProducts = Array.isArray(rawDs.products)
    ? rawDs.products
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
        .slice(0, 12)
        .map((p, i) => ({
          id: typeof p.id === "string" && p.id ? p.id : `prd-${i + 1}`,
          name: String(p.name ?? `Product ${i + 1}`),
          category: String(p.category ?? "Collection"),
          price: Number(p.price) || 75,
          badge: p.badge != null ? String(p.badge) : undefined,
          description: String(p.description ?? "Precision-crafted product."),
          swatch: typeof p.swatch === "string" ? p.swatch : undefined,
        }))
    : [];

  const safeDocs = Array.isArray(rawDs.docsSections)
    ? rawDs.docsSections
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === "object"))
        .slice(0, 8)
        .map((d, i) => ({
          id: typeof d.id === "string" && d.id ? d.id : `doc-${i + 1}`,
          title: String(d.title ?? `Section ${i + 1}`),
          summary: String(d.summary ?? ""),
          calloutKind: (["note", "warning", "danger"].includes(String(d.calloutKind))
            ? String(d.calloutKind)
            : undefined) as "note" | "warning" | "danger" | undefined,
          calloutText: d.calloutText != null ? String(d.calloutText) : undefined,
          codeTitle: d.codeTitle != null ? String(d.codeTitle) : undefined,
          codeSnippet: d.codeSnippet != null ? String(d.codeSnippet) : undefined,
        }))
    : [];

  return {
    demoDisclaimer:
      typeof rawDs.demoDisclaimer === "string" && rawDs.demoDisclaimer.trim()
        ? rawDs.demoDisclaimer
        : "Illustrative workspace data — edits persist inside this browser tab.",
    records: safeRecords.length > 0 ? safeRecords : fallbackDs.records,
    metrics: safeMetrics.length > 0 ? safeMetrics : fallbackDs.metrics,
    products: safeProducts.length > 0 ? safeProducts : fallbackDs.products,
    docsSections: safeDocs.length > 0 ? safeDocs : fallbackDs.docsSections,
    scheduleSlots: safeSlots.length > 0 ? safeSlots : fallbackDs.scheduleSlots,
  };
}

const LEGACY_PAGE_SECTIONS = new Set<UINode["type"]>([
  "HeroStage", "FeatureBento", "WorkflowDiagram", "ComparisonBlock", "CtaBand",
]);

function usesLegacySection(node: UINode): boolean {
  return LEGACY_PAGE_SECTIONS.has(node.type) || Boolean(node.children?.some(usesLegacySection));
}

function buildRecoveryPage(plan: Stage1Plan, page: Stage1Plan["pages"][number], baseline: SiteSpecV2, enterprise: boolean): PageSpecV2 {
  const source = baseline.pages.find((candidate) => candidate.surfaceType === page.surfaceType);
  const docs = page.surfaceType === "docs" || /^(?:\/api|\/docs)(?:\/|$)/.test(page.path);
  const controls = (source?.root.children ?? []).filter(
    (node) => page.components.includes(node.type) && !usesLegacySection(node) && (!docs || node.type !== "DocsReader")
  );
  const title = page.path === "/" ? plan.brandName : page.title;
  const evaluation = enterprise && page.path === "/" && !docs
    ? [
        ["Platform architecture", "Map where requests enter, who approves them, and which system records the outcome."],
        ["Deployment questions", "Start with one team. Confirm the roles, integration boundaries, and review steps before expanding the rollout."],
      ].map(([heading, detail], i): UINode => ({
        id: `evaluation-${i}`, type: "Section", props: {}, children: [
          { id: `evaluation-title-${i}`, type: "Heading", props: { text: heading, role: "section" } },
          { id: `evaluation-copy-${i}`, type: "Text", props: { text: detail } },
        ],
      })) : [];
  const overview = !docs && !evaluation.length && ["marketing", "hybrid"].includes(page.surfaceType)
    ? (page.sectionPlan ?? []).slice(0, 4).map(({ job, content }, index): UINode => ({
        id: `recovery-overview-${index}`, type: "Section", props: {}, layout: { edge: "rule" }, children: [
          { id: `recovery-overview-title-${index}`, type: "Heading", props: { role: "section", text: job } },
          { id: `recovery-overview-copy-${index}`, type: "Text", props: { text: content } },
        ],
      })) : [];
  if (!docs && !evaluation.length && !overview.length && ["marketing", "hybrid"].includes(page.surfaceType)) {
    overview.push({
      id: "recovery-overview-0", type: "Section", props: {}, layout: { edge: "rule" }, children: [
        { id: "recovery-overview-title-0", type: "Heading", props: { role: "section", text: "Evaluate the workflow" } },
        { id: "recovery-overview-copy-0", type: "Text", props: { text: "Start with one representative task. Identify its inputs, who reviews it, and where the result should be saved." } },
      ],
    });
  }
  const docsContent: UINode[] = docs ? [{
    id: "recovery-api-guide", type: "Section", props: {}, layout: { edge: "rule" }, children: [
      { id: "recovery-api-heading", type: "Heading", props: { role: "section", text: "Integration checklist" } },
      { id: "recovery-api-description", type: "Text", props: { text: "Confirm authentication, required inputs, and expected responses before integrating. This starter does not define live API endpoints." } },
      { id: "recovery-api-errors", type: "Text", props: { text: "Document validation errors and retry behavior using the service’s actual contract, then test one request in a sandbox." } },
    ],
  }] : [];
  return {
    id: page.id,
    path: page.path,
    title,
    surfaceType: page.surfaceType,
    chrome: page.surfaceType === "workspace" ? "rail" : "quiet",
    root: {
      id: "recovery-root",
      type: "Stack",
      props: {},
      children: [{
        id: "recovery-intro",
        type: "Section",
        props: {},
        children: [{
          id: "recovery-content",
          type: "Container",
          layout: { maxWidth: "narrow", gap: "sm" },
          props: {},
          children: [
            { id: "recovery-title", type: "Heading", props: { role: "display", text: evaluation.length ? plan.tagline : title } },
            ...(evaluation.length ? [{
              id: "recovery-primary-action", type: "Button" as const,
              props: { label: "Explore the workflow", path: "#evaluation-0", variant: "primary" },
            }] : [{ id: "recovery-description", type: "Text" as const, props: { text: plan.tagline } }]),
          ],
        }],
      }, ...evaluation, ...overview, ...docsContent, ...controls],
    },
  };
}

function shellText(value: unknown, fallback: string, limit: number): string {
  const text = typeof value === "string" ? value.trim() : "";
  return text && text.length <= limit ? text : fallback;
}

function reconcileNavigationAndPages(
  rawSpec: Record<string, unknown>,
  plan: Stage1Plan,
  fallback: SiteSpecV2,
  repairs: string[],
  artDirection: ArtDirectionSpec,
  seed: string,
  allowIntroOnly: boolean,
  exhibit: ProductExhibit,
  enterprise: boolean,
): { spec: SiteSpecV2; usedFallbackPages: boolean; incompletePaths: string[] } {
  const refs =
    plan.referenceIds.length > 0
      ? plan.referenceIds
      : selectReferencesForSurface(plan.surfaceMode, `${plan.tagline} ${plan.visualConcept}`).map((r) => r.id);

  // Build immutable, contrast-verified per-site DesignContract + DesignDNA tokens
  const verifiedDesign = buildVerifiedDesignContract(artDirection, plan.designContract, {
    heroStyle: plan.heroStyle,
    displayFont: plan.designContract?.fonts?.display ?? plan.displayFont,
    radiusStyle: plan.radiusStyle,
    backgroundStyle: plan.backgroundStyle,
  });
  const designContract: DesignContract = verifiedDesign.contract;
  const designDNA: DesignDNA = {
    ...verifiedDesign.dna,
    visualConcept: plan.visualConcept,
    referenceIds: refs.slice(0, 3),
  };

  const rawPages = Array.isArray(rawSpec.pages) ? rawSpec.pages : [];
  const maxAllowedPages = plan.singlePageOnly ? 1 : MAX_PAGES_PER_SITE;
  const validPages: PageSpecV2[] = [];
  const plannedPages = [...new Map(plan.pages.map((page) => [page.path, page])).values()]
    .sort((a, b) => Number(b.path === "/") - Number(a.path === "/"))
    .slice(0, maxAllowedPages);
  const plannedByPath = new Map(plannedPages.map((page) => [page.path, page]));

  for (let i = 0; i < rawPages.length && validPages.length < maxAllowedPages; i++) {
    const coerced = coerceRawPage(rawPages[i], i);
    const parsedPage = coerced ? pageSpecV2Schema.safeParse(coerced) : null;
    if (parsedPage?.success && parsedPage.data.root.type === "Stack" &&
      parsedPage.data.root.children?.length && !usesLegacySection(parsedPage.data.root)) {
      const page = ensureUniquePageNodes(parsedPage.data);
      if (validateTreeIntegrity([page]).length > 0) continue;
      const planned = plannedByPath.get(page.path);
      if (!planned || validPages.some((candidate) => candidate.path === page.path)) continue;
      const candidate: PageSpecV2 = {
        ...page,
        surfaceType: planned.surfaceType,
        chrome: page.chrome ?? (planned.surfaceType === "workspace" ? "rail" : "quiet"),
      };
      if (!allowIntroOnly && isIntroOnlyHomepage(candidate)) {
        repairs.push("Homepage stopped after the introduction");
        continue;
      }
      validPages.push(candidate);
    } else {
      repairs.push(`Skipped unrecoverable page at index ${i}`);
    }
  }

  const incompletePaths = plannedPages.filter((page) => !validPages.some((candidate) => candidate.path === page.path)).map((page) => page.path);
  const usedFallbackPages = incompletePaths.length > 0;
  const pages = plannedPages.map((page, index) => {
    const composed = validPages.find((candidate) => candidate.path === page.path);
    const defaultHome = index === 0 && !plannedByPath.has("/");
    const recovered = composed ?? buildRecoveryPage(plan, defaultHome ? { ...page, path: "/" } : page, fallback, enterprise);
    if (!composed) repairs.push(`Incomplete composition for ${page.path}`);
    const routed = defaultHome ? { ...recovered, path: "/" } : recovered;
    const showcase = composed ? composeProductOpening(routed, plan.brandName, exhibit) : routed;
    return validateTreeIntegrity([showcase]).length === 0 ? showcase : routed;
  });

  const pagePaths = new Set(pages.map((p) => p.path));
  const rawNav = (rawSpec.navigation ?? {}) as Record<string, unknown>;
  const rawItems = Array.isArray(rawNav.items) ? rawNav.items : [];
  const navIds = new Set<string>();

  const navItems = pages.map((p, idx) => {
    const matched = rawItems.find((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object" && typeof item.path === "string" && normalizeRoutePath(item.path) === p.path));
    const preferredId = shellText(matched?.id, `nav-${idx + 1}`, 64);
    let id = preferredId;
    for (let suffix = 2; navIds.has(id); suffix++) id = `${preferredId.slice(0, 60)}-${suffix}`;
    navIds.add(id);
    return {
      id,
      label: shellText(matched?.label, p.title, 80),
      path: p.path,
      kind: "page" as const,
    };
  });

  const primaryCtaPathRaw =
    typeof rawNav.primaryCtaPath === "string" ? normalizeRoutePath(rawNav.primaryCtaPath) : "/app";
  const primaryCtaPath = pagePaths.has(primaryCtaPathRaw)
    ? primaryCtaPathRaw
    : pages[pages.length > 1 ? 1 : 0].path;
  const ctaPage = pages.find((page) => page.path === primaryCtaPath);
  const defaultCtaLabel = ctaPage && primaryCtaPath !== "/"
    ? shellText(`Open ${ctaPage.title}`, ctaPage.surfaceType === "workspace" ? "Open workspace" : "View page", 40)
    : "View overview";

  const isPlumbingOrField = /(plumb|hvac|field|dispatch|repair|tech|crew)/i.test(plan.tagline + " " + plan.brandName);
  const isHealthcare = /(care|caregiver|nurse|patient|clinic|elder)/i.test(plan.tagline + " " + plan.brandName);
  const rawDatasets = (rawSpec.datasets ?? {}) as Record<string, unknown>;
  const seededFallback = synthesizeSeededDatasets(
    seed,
    {
      entityNoun: plan.domainEntityNoun || "Items",
      categories: isPlumbingOrField
        ? ["Main Line", "Water Heater", "Drain Clearing", "Emergency Call"]
        : ["Core", "Priority", "Automated", "Reviewed"],
      statuses: isPlumbingOrField
        ? ["On Site", "En Route", "Scheduled", "Completed"]
        : ["Active", "In Review", "Verified", "Queued"],
      unitPrefix: /(fintech|expense|card|bill|treasury|ramp|spend)/i.test(plan.tagline) ? "$" : undefined,
      unitSuffix: isPlumbingOrField ? "hrs" : "hrs",
      metricLabels: isPlumbingOrField
        ? ["Open Dispatches", "Daily Revenue", "On-Time Arrival", "Completed Today"]
        : [`Active ${plan.domainEntityNoun || "Items"}`, "Verified Volume", "On-Time SLA", "Completed"],
      tasks: isPlumbingOrField
        ? ["Copper pipe pressure check", "Tankless heater install", "Hydro-jet sewer cleanout", "Backflow valve audit"]
        : ["Verification review", "Automated dispatch", "Client follow-up", "Threshold sync"],
    },
    { includeSchedule: plan.surfaceMode === "workspace" }
  );
  const mergedDatasets = coerceDatasets(rawDatasets, {
    ...seededFallback,
    products: fallback.datasets.products,
    docsSections: fallback.datasets.docsSections,
    scheduleSlots: isHealthcare
      ? fallback.datasets.scheduleSlots
      : seededFallback.scheduleSlots,
  });
  const hasGeneratedDocs = Array.isArray(rawDatasets.docsSections) && rawDatasets.docsSections.some((entry) =>
    entry && typeof entry.title === "string" && entry.title.trim() &&
    typeof entry.summary === "string" && entry.summary.trim());
  if (hasGeneratedDocs) {
    for (const page of pages) {
      if (page.root.id === "recovery-root" && page.root.children?.some((node) => node.id === "recovery-api-guide")) {
        page.root.children.push({ id: "recovery-docs-reader", type: "DocsReader", props: { title: page.title }, datasetKey: "docsSections" });
      }
    }
  }

  const candidate = {
    version: "2.0" as const,
    siteId: seed,
    revision: 1,
    artDirectionId: artDirection.id,
    seed,
    brandName: typeof rawSpec.brandName === "string" && rawSpec.brandName.trim().toLowerCase() === "becomes"
      ? plan.brandName : shellText(rawSpec.brandName, plan.brandName, 60),
    tagline: shellText(rawSpec.tagline, plan.tagline, 180),
    surfaceMode: plan.surfaceMode,
    compositionPath: plan.compositionPath,
    intentContract: plan.intentContract,
    architecturePlan: shellText(rawSpec.architecturePlan, plan.visualConcept, 500),
    designContract,
    designDNA,
    navigation: {
      items: navItems,
      primaryCtaLabel: shellText(rawNav.primaryCtaLabel, defaultCtaLabel, 40),
      primaryCtaPath,
    },
    pages,
    datasets: mergedDatasets,
    summary:
      typeof rawSpec.summary === "string" && rawSpec.summary.trim()
        ? rawSpec.summary.trim()
        : `Generated ${plan.brandName} (${plan.surfaceMode})`,
  };

  const parsed = siteSpecV2Schema.safeParse(candidate);
  if (parsed.success) {
    const treeErrors = validateTreeIntegrity(parsed.data.pages);
    if (treeErrors.length === 0) {
      return { spec: parsed.data, usedFallbackPages, incompletePaths };
    }
    repairs.push(...treeErrors);
  } else {
    repairs.push(`Dataset/spec repair triggered: ${parsed.error.issues[0]?.message ?? "schema"}`);
  }

  return {
    usedFallbackPages: true,
    incompletePaths,
    spec: {
      ...fallback,
      siteId: candidate.siteId,
      brandName: candidate.brandName,
      tagline: candidate.tagline,
      surfaceMode: candidate.surfaceMode,
      compositionPath: candidate.compositionPath,
      intentContract: candidate.intentContract,
      // The pages passed their own schema checks. Keep their planned component tree if only
      // the outer site spec failed validation, instead of replacing it with the same fixture.
      pages,
      navigation: candidate.navigation,
      datasets: mergedDatasets,
      designContract: candidate.designContract,
      designDNA: candidate.designDNA,
      summary: `Recovered ${candidate.brandName} from validated planned sections.`,
    },
  };
}

export async function generateSiteV2(params: {
  prompt: string;
  designDirection?: { title: string; guidance: string };
  designModel?: DesignModelChoice;
  referenceImages?: readonly string[];
  requestId: string;
  variationSeed?: number;
  preferredProviderOrder?: ProviderName[];
  fixedPlan?: Stage1Plan;
  fixedDatasets?: SiteSpecV2["datasets"];
  visualFirst?: boolean;
  maxAlternatives?: number;
  signal?: AbortSignal;
  progress?: LivingProgress;
}): Promise<{ spec: SiteSpecV2; imageQuery: string }> {
  const runStartedAt = Date.now();
  const stageLatenciesMs: Record<string, number> = {};
  const repairs: string[] = [];
  const siteSeed = `site-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const directionBrief = params.designDirection
    ? `\n\nUser-selected design direction: ${params.designDirection.title}. ${params.designDirection.guidance}\nApply it to the user's own subject and content. Preserve all explicitly requested routes, capabilities, and brand choices.`
    : "";
  const directionTitle = params.designDirection?.title;
  const enterprise = directionTitle === "Enterprise evaluation";
  const localComposition = selectLocalComposition(params.prompt);
  const spendEvaluationPreset = enterprise &&
    /^build a corporate spend management and corporate cards saas website (?:like ramp|for spendwell)\.?$/i.test(params.prompt.trim());
  const freeOnly = isFreeOnlyDeployment();
  let providerUnavailable: RoutedModelCallResult | undefined;
  const callGenerationModel = async (
    stage: ProviderAttemptEvent["stage"],
    options: Parameters<typeof callWithProviderFallback>[0],
  ) => {
    if (providerUnavailable) return providerUnavailable;
    try {
      return await callWithProviderFallback({
        ...options,
        onAttempt: (attempt) => params.progress?.({ type: "provider-attempt", requestId: params.requestId, stage, ...attempt }),
      });
    } catch (error) {
      if (!(error instanceof FreeInferenceUnavailable) ||
          (stage !== "datasets" && !localComposition && (!enterprise || error.status !== 429))) throw error;
      const unavailable: RoutedModelCallResult = { model: "deterministic-fallback", provider: "fallback", attempts: [], parsedJson: null,
        rawText: "", latencyMs: 0, fallbackUsed: true, httpStatus: error.status, errorReason: error.message };
      if (stage !== "datasets") providerUnavailable = unavailable;
      return unavailable;
    }
  };
  const planningReference = selectBuiltInReferences(params.prompt, directionTitle);
  const planningReferenceNote = `\n\nBuilt-in design direction: ${planningReference.guidance} Apply it where it fits the brief. Use the brief's subject, content, and requested routes.`;

  let plan: Stage1Plan;
  let s1FallbackUsed = false;
  let s1ErrorReason: string | undefined;

  if (params.fixedPlan) {
    plan = params.fixedPlan;
    stageLatenciesMs.stage1 = 0;
  } else {
    params.progress?.({ type: "phase", phase: "planning" });
    // Stage 1: Compact Information Architecture Plan (ordered multi-provider fast call)
    const s1Prompts = buildStage1PlannerPrompt(params.prompt);
    const s1Result = await callGenerationModel("planning", {
      role: "fast",
      system: s1Prompts.system,
      user: s1Prompts.user + directionBrief + planningReferenceNote,
      temperature: 0.35,
      // The planner now returns a compact section brief for every route, not only component names.
      maxTokens: 2400,
      timeoutMs: freeOnly ? 22_000 : 16_000,
      budgetMs: 27_000,
      signal: params.signal,
      preferredProviderOrder: params.preferredProviderOrder,
    });
    stageLatenciesMs.stage1 = s1Result.latencyMs;
    s1FallbackUsed = s1Result.fallbackUsed;
    s1ErrorReason = s1Result.errorReason;

    // Normalize component strings inside Stage 1 output before strict parse so 1 synonym never discards a good brand plan
    let rawS1Candidate = s1Result.parsedJson;
    if (rawS1Candidate && typeof rawS1Candidate === "object") {
      const obj = { ...(rawS1Candidate as Record<string, unknown>) };
      obj.surfaceMode = coerceSurfaceType(obj.surfaceMode, "/");
      obj.compositionPath = obj.compositionPath === "creative" ? "creative" : "fast";
      obj.visualConcept = planText(obj.visualConcept)?.slice(0, 260);
      obj.imageQuery = planText(obj.imageQuery);
      obj.domainEntityNoun = planText(obj.domainEntityNoun);
      if (obj.designContract && typeof obj.designContract === "object") {
        const contract = obj.designContract as Record<string, unknown>;
        obj.designContract = { ...contract, direction: planText(contract.direction), signature: planText(contract.signature) };
      }
      if (obj.intentContract && typeof obj.intentContract === "object") {
        const ic = obj.intentContract as Record<string, unknown>;
        obj.intentContract = {
          ...ic,
          surface: coerceSurfaceType(ic.surface ?? obj.surfaceMode, "/"),
          compositionPath: ic.compositionPath === "creative" ? "creative" : obj.compositionPath,
          primaryJob: planText(ic.primaryJob),
          unsupportedNote: planText(ic.unsupportedNote),
        };
      }
      if (Array.isArray(obj.pages)) {
        obj.pages = obj.pages
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
          .slice(0, MAX_PAGES_PER_SITE)
          .map((p, idx) => ({
            ...p,
            id: typeof p.id === "string" && p.id.trim() ? p.id.trim() : `page-${idx + 1}`,
            path: normalizeRoutePath(typeof p.path === "string" ? p.path : idx === 0 ? "/" : `/page-${idx + 1}`),
            title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : idx === 0 ? "Overview" : `Page ${idx + 1}`,
            surfaceType: coerceSurfaceType(p.surfaceType, typeof p.path === "string" ? p.path : "/"),
            sectionPlan: Array.isArray(p.sectionPlan) ? p.sectionPlan.flatMap((entry) => {
              if (!entry || typeof entry !== "object") return [];
              const job = planText(entry.job);
              const composition = planText(entry.composition);
              const content = planText(entry.content);
              if (!job || job.length < 4 || !composition || composition.length < 4 || !content || content.length < 4) return [];
              return [{ component: coerceComponentType(entry.component) ?? "Section", job, composition,
                content, interaction: planText(entry.interaction) }];
            }).slice(0, 10) : undefined,
            acceptanceChecks: Array.isArray(p.acceptanceChecks) ? p.acceptanceChecks
              .flatMap((entry) => typeof entry === "string" && entry.trim().length >= 8 ? [entry.trim().slice(0, 180)] : [])
              .slice(0, 5) : undefined,
            components: (() => {
              const mapped = Array.isArray(p.components)
                ? p.components.map((c) => coerceComponentType(c)).filter((c): c is UINode["type"] => c !== null)
                : [];
              return mapped.length > 0
                ? mapped.slice(0, 10)
                : obj.compositionPath === "creative"
                ? ["Container", "InteractiveControl"]
                : ["HeroStage"];
            })(),
          }));
      }
      rawS1Candidate = obj;
    }

    const s1Parsed = stage1PlanSchema.safeParse(rawS1Candidate);
    if (s1Parsed.success) {
      const intent = s1Parsed.data.intentContract;
      plan = {
        ...s1Parsed.data,
        intentContract: intent
          ? {
              primaryJob: intent.primaryJob ?? s1Parsed.data.tagline,
              surface: intent.surface ?? s1Parsed.data.surfaceMode,
              compositionPath: intent.compositionPath ?? s1Parsed.data.compositionPath,
              singlePageOnly: intent.singlePageOnly ?? s1Parsed.data.singlePageOnly,
              requiredCapabilities: intent.requiredCapabilities ?? [],
              unsupportedNote: intent.unsupportedNote,
            }
          : undefined,
        presetId: resolvePreset(s1Parsed.data.presetId),
        displayFont: s1Parsed.data.displayFont as Stage1Plan["displayFont"],
      };
      plan = normalizePlanForRequest(params.prompt, plan);
    } else {
      repairs.push(
        `Stage 1 fallback plan (${s1Result.errorReason ?? s1Parsed.error.issues.map((issue) => issue.path.join(".")).slice(0, 4).join(", ") ?? "invalid plan"})`
      );
      plan = buildFallbackPlanFromPrompt(params.prompt, localComposition);
      plan = normalizePlanForRequest(params.prompt, plan);
      const home = plan.pages.find((page) => page.path === "/");
      if (enterprise && home && ["marketing", "hybrid"].includes(home.surfaceType) &&
          !/\b(?:multi[- ]page|separate|routes|pricing|docs|documentation|dashboard|workspace|portal)\b/i.test(params.prompt)) {
        plan = { ...plan, surfaceMode: "marketing", singlePageOnly: true, pages: [{ ...home, surfaceType: "marketing" }] };
      }
    }
  }

  if (spendEvaluationPreset && !params.fixedPlan) {
    const home = plan.pages.find((page) => page.path === "/") ?? plan.pages[0];
    plan = {
      ...plan,
      surfaceMode: "marketing",
      singlePageOnly: true,
      intentContract: plan.intentContract && { ...plan.intentContract, surface: "marketing", singlePageOnly: true },
      pages: [{ ...home, path: "/", surfaceType: "marketing" }],
    };
  }

  // Optional Visual-First Experiment (strictly off by default to avoid extra latency)
  params.signal?.throwIfAborted();
  let visualCueNote: string | null = null;
  if (params.visualFirst && !freeOnly) {
    const visualCue = await generateVisualDesignCue(
      params.prompt,
      plan.visualConcept,
      plan.surfaceMode
    );
    stageLatenciesMs.visualImageGen = visualCue.imageGenMs;
    stageLatenciesMs.visualAnalysis = visualCue.visionMs;
    if (visualCue.cue) {
      visualCueNote = visualCue.cue;
    } else if (visualCue.errorReason) {
      repairs.push(`Visual-first cue skipped (${visualCue.errorReason})`);
    }
  }

  // Code selects art direction deterministically with anti-repeat fingerprint penalty
  const baseSeed = params.variationSeed ?? Math.floor(Math.random() * 997);
  const artDirectionPrompt = [
    params.prompt,
    plan.visualConcept,
    plan.designContract?.direction,
    plan.designContract?.signature,
  ].filter(Boolean).join(" ");
  const artPreferences = {
    heroStyle: plan.heroStyle,
    displayFont: plan.designContract?.fonts?.display ?? plan.displayFont,
    radiusStyle: plan.radiusStyle,
    backgroundStyle: plan.backgroundStyle,
  };
  const artDirection = selectArtDirection(artDirectionPrompt, plan.surfaceMode, baseSeed, artPreferences);

  const localizedFallback = localizeFixtureToBrand(
    localComposition ?? pickDomainFixtureForPrompt(`${params.prompt} ${plan.brandName}`),
    plan.brandName,
    plan.tagline
  );

  // Stage 2A (Pages + Nav) and Stage 2B (Domain Datasets or fixedDatasets) run IN PARALLEL
  const s2PagesPrompts = buildStage2PagesPrompt(params.prompt, plan);
  s2PagesPrompts.user += directionBrief;
  const homepage = plan.pages.find((page) => page.path === "/") ?? plan.pages[0];
  const referenceKit = selectBuiltInReferences(params.prompt, directionTitle, homepage?.surfaceType ?? plan.surfaceMode);
  const customImages = params.referenceImages?.length ? params.referenceImages : undefined;
  // Enterprise layouts already have a textual reference kit. Keep the default
  // request small while honoring screenshots explicitly supplied by the user.
  const referenceImages = providerUnavailable ? [] : customImages ?? ((enterprise || plan.pages.length > 1) && !params.designModel
    ? [] : await loadBuiltInReferenceImages(referenceKit.images));
  const selectedModel = params.designModel ?? (referenceImages.length ? "nemotron" : undefined);
  const compositionModel = selectedModel ? designModelChoices[selectedModel] : undefined;
  const pinnedComposition = Boolean(params.designModel);
  const compositionProviders: ProviderName[] | undefined = pinnedComposition ? ["nvidia-nim"] : params.preferredProviderOrder;
  const companionGuides = [...new Set(plan.pages.map((page) => page.surfaceType))]
    .filter((surface) => surface !== homepage?.surfaceType && surface !== "marketing" && surface !== "hybrid")
    .map((surface) => `${surface}: ${selectBuiltInReferences(params.prompt, directionTitle, surface).guidance}`);
  const referenceGuidance = [
    `\n\nBuilt-in design guidance for the primary route: ${referenceKit.guidance}`,
    ...companionGuides,
    "Use these observations to inform alignment, section placement, visual emphasis, and the placement of imagery. Preserve the brief and use original content.",
  ].join("\n");
  s2PagesPrompts.user += referenceGuidance;
  if (visualCueNote) {
    s2PagesPrompts.user = `${s2PagesPrompts.user}\n\nVisual-first study cue (compositional rhythm only): ${visualCueNote}`;
  }
  const s2DataPrompts = buildStage2DatasetsPrompt(params.prompt, plan);
  params.progress?.({ type: "phase", phase: "composing" });
  const compactEnterprise = enterprise && plan.pages.length === 1 && !referenceImages.length;
  const useSeededMarketingData = freeOnly && compactEnterprise && homepage?.surfaceType === "marketing";
  if (compactEnterprise) {
    s2PagesPrompts.user += "\nWrite the pages array first and complete the homepage before writing navigation and summary. Prioritize the opening, one product demonstration, platform architecture, and deployment questions. Keep each node's copy brief.";
  }
  const compositionTokens = compactEnterprise ? 4800 : selectedModel === "stepfun" || plan.pages.length > 1 ? 9000 : 6000;
  const allowIntroOnly = /\b(?:only (?:an? )?(?:intro|hero)|(?:intro|hero)[ -]only)\b/i.test(params.prompt);
  const exhibit = selectProductExhibit(params.prompt);
  let previewedBrace = -1;
  let pendingPages: unknown[] = [];
  const interruptedPageBatches: unknown[][] = [];

  const [s2PagesResult, s2DataResult] = await Promise.all([
    callGenerationModel("composition", {
      role: "primary",
      modelOverride: compositionModel,
      allowModelFallback: !pinnedComposition,
      referenceImages,
      system: s2PagesPrompts.system,
      user: s2PagesPrompts.user,
      temperature: 0.45,
      maxTokens: compositionTokens,
      timeoutMs: selectedModel && selectedModel !== "nemotron" ? 55_000 : referenceImages.length ? 40_000 : 30_000,
      budgetMs: enterprise ? 32_000 : 40_000,
      signal: params.signal,
      onText(buffer: string) {
          const closingBrace = buffer.lastIndexOf("}");
          if (closingBrace <= previewedBrace || !buffer.includes('"pages"')) return;
          previewedBrace = closingBrace;
          pendingPages = completedObjects(buffer, "pages").slice(0, MAX_PAGES_PER_SITE);
      },
      onStreamReset() {
          if (pendingPages.length && interruptedPageBatches.length < 4) interruptedPageBatches.push(pendingPages);
          previewedBrace = -1;
          pendingPages = [];
      },
      preferredProviderOrder: compositionProviders,
    }),
    (params.fixedDatasets || useSeededMarketingData
      ? Promise.resolve({
          provider: "fixed-benchmark" as const,
          model: "fixed",
          latencyMs: 0,
          fallbackUsed: false,
          parsedJson: { datasets: params.fixedDatasets },
          errorReason: undefined,
        })
      : callGenerationModel("datasets", {
          role: "fast",
          system: s2DataPrompts.system,
          user: s2DataPrompts.user,
          temperature: 0.35,
          maxTokens: 1800,
          timeoutMs: 18_000,
          budgetMs: 25_000,
          signal: params.signal,
          preferredProviderOrder: params.preferredProviderOrder,
        })),
  ]);
  stageLatenciesMs.stage2Pages = s2PagesResult.latencyMs;
  stageLatenciesMs.stage2Data = s2DataResult.latencyMs;
  params.signal?.throwIfAborted();
  params.progress?.({ type: "phase", phase: "validating" });

  const rawDatasetsObj =
    s2DataResult.parsedJson &&
    typeof s2DataResult.parsedJson === "object" &&
    !Array.isArray(s2DataResult.parsedJson)
      ? (s2DataResult.parsedJson as Record<string, unknown>)
      : {};

  const readComposition = (result: typeof s2PagesResult) =>
    result.parsedJson && typeof result.parsedJson === "object" && !Array.isArray(result.parsedJson)
      ? result.parsedJson as Record<string, unknown>
      : null;

  const assembleCandidate = (
    pagesResult: typeof s2PagesResult,
    dir: ArtDirectionSpec,
    localRepairs: string[],
    composition = readComposition(pagesResult),
  ) => {
    let usedFb = Boolean(s1FallbackUsed || pagesResult.fallbackUsed || s2DataResult.fallbackUsed);
    let reason: string | undefined =
      pagesResult.errorReason ?? s2DataResult.errorReason ?? s1ErrorReason;
    const reconciled = reconcileNavigationAndPages(
      { ...composition, datasets: params.fixedDatasets ?? rawDatasetsObj.datasets ?? rawDatasetsObj },
      plan,
      localizedFallback,
      localRepairs,
      dir,
      siteSeed,
      allowIntroOnly,
      exhibit,
      enterprise,
    );
    if (reconciled.usedFallbackPages) {
      usedFb = true;
      reason ??= "One or more page compositions were incomplete.";
    }
    return { spec: reconciled.spec, fallbackUsed: usedFb, degradedReason: reason, incompletePaths: reconciled.incompletePaths };
  };

  let firstAttempt = assembleCandidate(s2PagesResult, artDirection, repairs);
  let recoveredStreamPages: unknown[] | undefined;
  if (!s2PagesResult.parsedJson) {
    for (const pages of [...interruptedPageBatches, pendingPages]) {
      if (!pages.length) continue;
      const streamRepairs: string[] = [];
      const recovered = assembleCandidate(s2PagesResult, artDirection, streamRepairs, { pages });
      if (recovered.incompletePaths.length >= firstAttempt.incompletePaths.length) continue;
      firstAttempt = recovered;
      recoveredStreamPages = pages;
      repairs.splice(0, repairs.length, ...repairs.filter((repair) => !repair.startsWith("Incomplete composition for ")), ...streamRepairs);
    }
    if (recoveredStreamPages) repairs.push("Retained validated pages from an interrupted provider stream");
  }
  
  let audited = lintAndCleanSiteSpec(firstAttempt.spec);
  let chosenResult = s2PagesResult;
  let fallbackUsed = firstAttempt.fallbackUsed;
  let degradedReason = firstAttempt.degradedReason;
  let incompletePaths = firstAttempt.incompletePaths;
  let alternativeAttempted = false;
  let discardReason: string | undefined;

  // Bounded discard-and-regenerate (at most 1 retry) when critical checks fail within strict latency budget
  const allowAlternative = (params.maxAlternatives ?? 1) > 0;
  const compositionInterrupted = s2PagesResult.parsedJson === null &&
    /timeout|timed out|aborted|token limit/i.test(s2PagesResult.errorReason ?? "");
  const retryInterruptedPages = compositionInterrupted && incompletePaths.length > 0;
  const retryBudget = retryInterruptedPages
    ? Math.min(22_000, 75_000 - (Date.now() - runStartedAt))
    : Math.min(14_000, 55_000 - (Date.now() - runStartedAt));
  if (
    allowAlternative && retryBudget >= 8_000 && (!compositionInterrupted || retryInterruptedPages) && !providerUnavailable &&
    s2PagesResult.httpStatus !== 429 &&
    (!enterprise || retryInterruptedPages || (s2PagesResult.parsedJson !== null && Date.now() - runStartedAt < 26_000)) &&
    (incompletePaths.length > 0 ||
      (Date.now() - runStartedAt < 26_000 && shouldDiscardAndRetry(audited, s2PagesResult.fallbackUsed)))
  ) {
    alternativeAttempted = true;
    params.progress?.({ type: "phase", phase: "refining" });
    discardReason =
      audited.failedChecks[0]?.detail ??
      (fallbackUsed ? "Initial composition triggered fallback" : "Multiple quality checks failed");
    const altDirection = selectArtDirection(
      artDirectionPrompt,
      plan.surfaceMode,
      baseSeed + 17,
      artPreferences
    );
    const firstProvider = s2PagesResult.attempts[0]?.provider ?? s2PagesResult.provider;
    const altOrder: ProviderName[] | undefined =
      compositionProviders ??
      (firstProvider === "openrouter"
        ? ["nvidia-nim", "groq", "gemini", "openrouter"]
        : ["openrouter", "nvidia-nim", "groq", "gemini"]);

    const retryPaths = new Set(incompletePaths);
    const targeted = retryPaths.size > 0 && retryPaths.size < plan.pages.length;
    const retryPlan = targeted ? { ...plan, pages: plan.pages.filter((page) => retryPaths.has(page.path)) } : plan;
    const retryPrompt = targeted || retryInterruptedPages
      ? buildStage2PagesPrompt(params.prompt, retryPlan, retryInterruptedPages)
      : s2PagesPrompts;
    const completionInstruction = retryPaths.size
      ? "\n\nComplete each supplied route. A product homepage needs body content beyond a title, description, and footer. Use a product walkthrough or a substantive section grounded in the brief. Keep the response compact enough to finish every route."
      : "";
    let retryStreamPages: unknown[] = [];
    let retryBrace = -1;
    const altResult = await callGenerationModel("retry", {
      role: "primary",
      preferFastModel: retryInterruptedPages,
      modelOverride: compositionModel,
      allowModelFallback: !pinnedComposition,
      referenceImages: retryInterruptedPages ? [] : referenceImages,
      system: retryPrompt.system,
      user: retryPrompt.user + (retryInterruptedPages ? directionBrief : targeted ? directionBrief + referenceGuidance : "") + completionInstruction,
      temperature: retryInterruptedPages ? 0.3 : 0.55,
      maxTokens: retryInterruptedPages && retryPaths.size === 1 ? 3200 : targeted && retryPaths.size === 1 ? 6000 : compositionTokens,
      timeoutMs: 32_000,
      budgetMs: retryInterruptedPages ? retryBudget : Math.min(retryBudget, enterprise ? 12_000 : 14_000),
      signal: params.signal,
      ...(retryInterruptedPages ? {
        onText(buffer: string) {
          const closingBrace = buffer.lastIndexOf("}");
          if (closingBrace <= retryBrace || !buffer.includes('"pages"')) return;
          retryBrace = closingBrace;
          const pages = completedObjects(buffer, "pages").slice(0, MAX_PAGES_PER_SITE);
          if (pages.length >= retryStreamPages.length) retryStreamPages = pages;
        },
        onStreamReset() { retryBrace = -1; },
      } : {}),
      preferredProviderOrder: altOrder,
    });
    stageLatenciesMs.stage2Alternative = altResult.latencyMs;

    const altRepairs: string[] = [];
    let alternativeComposition = readComposition(altResult) ?? (retryStreamPages.length ? { pages: retryStreamPages } : null);
    if (retryInterruptedPages && alternativeComposition && Array.isArray(alternativeComposition.pages)) {
      alternativeComposition = { ...alternativeComposition, pages: alternativeComposition.pages.map(expandCompactPage) };
    }
    if (targeted && alternativeComposition && Array.isArray(alternativeComposition.pages)) {
      const first = readComposition(s2PagesResult);
      const originalPages = recoveredStreamPages ?? (Array.isArray(first?.pages) ? first.pages : []);
      const pathOf = (page: unknown) => {
        const path = (page as { path?: unknown } | null)?.path;
        return typeof path === "string" ? normalizeRoutePath(path) : "/";
      };
      alternativeComposition = {
        ...alternativeComposition,
        ...first,
        pages: [
          ...originalPages.filter((page) => !retryPaths.has(pathOf(page))),
          ...alternativeComposition.pages.filter((page) => retryPaths.has(pathOf(page))),
        ],
      };
    }
    const altAttempt = assembleCandidate(altResult, altDirection, altRepairs, alternativeComposition);
    const altAudit = lintAndCleanSiteSpec(altAttempt.spec);

    const firstErrors = audited.failedChecks.filter((c) => c.severity === "error").length;
    const altErrors = altAudit.failedChecks.filter((c) => c.severity === "error").length;
    const altIsBetter = altAttempt.incompletePaths.length < incompletePaths.length ||
      (altAttempt.incompletePaths.length === incompletePaths.length && (
      (!altAttempt.fallbackUsed && fallbackUsed) ||
      altErrors < firstErrors ||
      (altErrors === firstErrors && altAudit.failedChecks.length < audited.failedChecks.length)));

    if (altIsBetter) {
      audited = altAudit;
      chosenResult = altResult;
      fallbackUsed = altAttempt.fallbackUsed;
      degradedReason = altAttempt.degradedReason;
      incompletePaths = altAttempt.incompletePaths;
      repairs.push(`Discarded weak initial composition (${discardReason}); adopted alternative (${altResult.provider})`);
    } else {
      repairs.push(`Evaluated alternative composition (${altResult.provider}); kept initial composition`);
      for (const repair of altRepairs.filter((entry) => !entry.startsWith("Incomplete composition for ")).slice(0, 3)) {
        repairs.push(`Alternative composition: ${repair}`);
      }
      if (altResult.errorReason) repairs.push(`Alternative composition (${altResult.errorReason})`);
    }
  }

  if (localComposition && incompletePaths.length) {
    const missing = new Set(incompletePaths);
    const available = new Set(audited.spec.pages.map((page) => page.path));
    const paths = new Map<string, string>();
    const pages = audited.spec.pages.map((page) => {
      if (!missing.has(page.path)) return page;
      const source = localizedFallback.pages.find((source) => source.path === page.path && source.surfaceType === page.surfaceType) ??
        (page.surfaceType === "docs" ? localizedFallback.pages.find((source) => source.surfaceType === "docs") : undefined);
      if (!source) return page;
      paths.set(source.path, page.path);
      missing.delete(page.path);
      if (localComposition.brandName === "Spendwell" && page.path === "/") {
        return composeSpendHomepage(page, audited.spec.brandName, directionTitle === "Workflow story" ? "storyboard" : exhibit);
      }
      return { ...page, chrome: source.chrome ?? (page.surfaceType === "workspace" ? "rail" : "quiet"), root: structuredClone(source.root) };
    });
    if (missing.size === 0 && pages.every((page) => page.root.id !== "recovery-root")) {
      const prior = audited.spec;
      const existingDataKeys = new Set(prior.pages.filter((page) => !incompletePaths.includes(page.path))
        .flatMap((page) => listNodes(page.root).map((node) => node.datasetKey)));
      const datasets = { ...localizedFallback.datasets };
      for (const key of ["records", "metrics", "products", "docsSections", "scheduleSlots"] as const) {
        if (existingDataKeys.has(key)) Object.assign(datasets, { [key]: prior.datasets[key] });
      }
      for (const page of pages.filter((page) => incompletePaths.includes(page.path))) {
        const ids = new Set(listNodes(page.root).map((node) => node.id));
        const route = (value: unknown) => {
          if (typeof value !== "string") return undefined;
          const [rawPath, anchor] = value.split("#");
          const path = rawPath ? paths.get(rawPath) ?? rawPath : page.path;
          if (!available.has(path)) return undefined;
          if (anchor && path === page.path && !ids.has(anchor)) return undefined;
          return anchor ? `${rawPath ? path : ""}#${anchor}` : path;
        };
        for (const node of listNodes(page.root)) {
          const { props } = node;
          for (const field of ["path", "primaryCtaPath", "secondaryCtaPath"]) {
            if (typeof props[field] !== "string") continue;
            const destination = route(props[field]);
            if (destination) props[field] = destination;
            else {
              delete props[field];
              if (field !== "path") delete props[field.replace("Path", "Label")];
            }
          }
          if (node.type === "Footer" && Array.isArray(props.columns)) {
            props.columns = props.columns.map((column: { title: string; links: Array<{ label: string; path: string }> }) => ({
              ...column,
              links: column.links.flatMap((link) => {
                const path = route(link.path);
                return path ? [{ ...link, path }] : [];
              }),
            })).filter((column) => column.links.length);
          }
        }
      }
      const complete = {
        ...prior, pages, datasets,
        summary: "Your site is ready. It uses a built-in layout with editable sample content.",
      };
      if (enterprise) completeEnterpriseHomepage(complete, params.prompt);
      const candidate = lintAndCleanSiteSpec(complete);
      if (siteSpecV2Schema.safeParse(candidate.spec).success && validateTreeIntegrity(candidate.spec.pages).length === 0) {
        audited = candidate;
        incompletePaths = [];
        for (let i = repairs.length - 1; i >= 0; i--) {
          if (repairs[i].startsWith("Incomplete composition for ")) repairs.splice(i, 1);
        }
        repairs.push("Completed missing routes using the built-in domain composition");
      }
    }
  }

  const finalSpec = audited.spec;
  if (enterprise && !allowIntroOnly) completeEnterpriseHomepage(finalSpec, params.prompt);
  if (recoveredStreamPages && incompletePaths.length === 0 && chosenResult === s2PagesResult) {
    finalSpec.summary = "Opened the completed pages recovered from the interrupted model stream.";
  }
  params.signal?.throwIfAborted();
  finalSpec.qualityScore = audited.score;
  if (audited.issues.length > 0) {
    repairs.push(...audited.issues.slice(0, 5));
  }

  finalSpec.diagnostics = {
    requestId: params.requestId,
    provider: chosenResult.provider,
    model: chosenResult.model,
    stageLatenciesMs,
    tokenUsage: chosenResult.tokenUsage,
    repairs,
    qualityChecks: audited.checks,
    alternativeAttempted,
    discardReason,
    visualReferenceMode: (referenceImages.length && !(retryInterruptedPages && chosenResult !== s2PagesResult) && (
      chosenResult.provider === "openrouter" ||
      (chosenResult.provider === "nvidia-nim" && chosenResult.model === compositionModel)
    )) || visualCueNote ? "visual-first" : "text-only",
    referenceSources: customImages ? undefined : [...referenceKit.sites, ...referenceKit.images],
    fallbackUsed,
    degradedReason,
    incompletePaths,
  };

  return {
    spec: finalSpec,
    imageQuery: plan.imageQuery,
  };
}

export async function editSiteV2(params: {
  spec: SiteSpecV2;
  instruction: string;
  currentPath: string;
  selectedNodeId?: string;
  requestId: string;
  signal?: AbortSignal;
  progress?: LivingProgress;
}): Promise<{ spec: SiteSpecV2; fullRegenerated: boolean; error?: string }> {
  const scope = params.selectedNodeId ? { pagePath: params.currentPath, targetId: params.selectedNodeId } : undefined;
  const componentEdit = scope && exactComponentEdit(params.spec, scope.pagePath, scope.targetId, params.instruction);
  if (scope && componentEdit) {
    const applied = applyV2Patch(params.spec, componentEdit, { ...scope, targetId: readNodeTarget(scope.targetId).nodeId });
    return { spec: applied.nextSpec, fullRegenerated: false, error: applied.error };
  }
  const exact = scope && exactTextEdit(params.spec, scope.pagePath, scope.targetId, params.instruction);
  if (exact) {
    const applied = applyV2Patch(params.spec, exact, scope);
    return { spec: applied.nextSpec, fullRegenerated: false, error: applied.error };
  }
  const prompts = buildStage3EditPrompt({
    spec: params.spec,
    instruction: params.instruction,
    currentPath: params.currentPath,
    selectedNodeId: params.selectedNodeId,
  });
  params.progress?.({ type: "phase", phase: "editing" });

  const s3Result = await callWithProviderFallback({
    role: "fast",
    system: prompts.system,
    user: prompts.user,
    temperature: 0.25,
    maxTokens: 2000,
    timeoutMs: 14_000,
    budgetMs: 26_000,
    signal: params.signal,
    onAttempt: (attempt) => params.progress?.({ type: "provider-attempt", requestId: params.requestId, stage: "editing", ...attempt }),
    ...(params.progress ? watchEditPreview(params.spec, params.currentPath, params.selectedNodeId, params.progress) : {}),
  });
  params.signal?.throwIfAborted();
  params.progress?.({ type: "phase", phase: "validating" });

  const selectedPatch = selectedCopyPatch(s3Result.parsedJson, params.currentPath, params.selectedNodeId);
  if (selectedPatch && scope) {
    const operation = selectedPatch.operations[0];
    const page = params.spec.pages.find((candidate) => candidate.path === scope.pagePath);
    if (page && operation.op === "updateTextField") {
      const node = listNodes(page.root).find((candidate) => candidate.id === operation.nodeId);
      if (node && readTextField(node.props, operation.field) === operation.text) {
        return { spec: params.spec, fullRegenerated: false, error: "The wording stayed the same. Give a replacement or select Whole component to edit its style." };
      }
    }
  }
  const parsedPatch = patchPayloadSchema.safeParse(selectedPatch ?? s3Result.parsedJson);
  if (parsedPatch.success) {
    const applied = applyV2Patch(params.spec, parsedPatch.data, scope);
    if (applied.fullRegenerateRequested) {
      const rebuilt = await generateSiteV2({
        prompt: params.instruction,
        requestId: params.requestId,
        signal: params.signal,
        progress: params.progress,
      });
      return { spec: rebuilt.spec, fullRegenerated: true };
    }
    if (!applied.error) {
      applied.nextSpec.diagnostics = {
        requestId: params.requestId,
        provider: s3Result.provider,
        model: s3Result.model,
        stageLatenciesMs: { stage3: s3Result.latencyMs },
        tokenUsage: s3Result.tokenUsage,
        repairs: applied.repairs,
        fallbackUsed: s3Result.fallbackUsed,
      };
      return { spec: applied.nextSpec, fullRegenerated: false };
    }
    if (scope) return { spec: params.spec, fullRegenerated: false, error: applied.error };
  }

  if (scope && s3Result.provider === "fallback") {
    throw new FreeInferenceUnavailable(503, "The edit model did not respond. You can still enter an exact replacement, such as “Replace with Request a demo”.");
  }
  if (scope) return { spec: params.spec, fullRegenerated: false, error: "Could not apply that edit to the selection. Try a more specific instruction." };

  // Deterministic mode toggle fallback if user asked explicitly for dark/light
  const lower = params.instruction.toLowerCase();
  if (/\bdark mode\b|\bswitch to dark\b|\bmake it dark\b/.test(lower)) {
    const patched = applyV2Patch(params.spec, {
      summary: "Switched palette to dark mode",
      operations: [{ op: "updateDNA", dna: { mode: "dark" } }],
    });
    return { spec: patched.nextSpec, fullRegenerated: false };
  }
  if (/\blight mode\b|\bswitch to light\b|\bmake it light\b/.test(lower)) {
    const patched = applyV2Patch(params.spec, {
      summary: "Switched palette to light mode",
      operations: [{ op: "updateDNA", dna: { mode: "light" } }],
    });
    return { spec: patched.nextSpec, fullRegenerated: false };
  }

  return {
    spec: {
      ...params.spec,
      diagnostics: {
        requestId: params.requestId,
        provider: "nvidia-nim",
        model: s3Result.model,
        stageLatenciesMs: { stage3: s3Result.latencyMs },
        repairs: ["Edit parser fell back without destructive changes"],
        fallbackUsed: true,
        degradedReason: s3Result.errorReason ?? "Could not parse Stage 3 edit JSON",
      },
    },
    fullRegenerated: false,
  };
}
