import { z } from "zod";
import type { GeneratedSiteSpec } from "@/lib/siteGenerator";
import { THEME_PRESETS } from "@/lib/themes";

export const MAX_TREE_DEPTH = 10;
export const MAX_NODES_PER_PAGE = 64;
export const MAX_PAGES_PER_SITE = 6;

export const surfaceModeSchema = z.enum([
  "marketing",
  "workspace",
  "hybrid",
  "commerce",
  "docs",
  "editorial",
  "interactive",
]);

export const compositionPathSchema = z.enum(["fast", "creative"]);

export const spacingKeySchema = z.enum(["none", "xs", "sm", "md", "lg", "xl", "section"]);
export const textRoleSchema = z.enum(["caption", "body", "title", "section", "display"]);
export const surfaceRoleSchema = z.enum(["canvas", "surface", "surfaceAlt", "accent", "transparent"]);
export const radiusKeySchema = z.enum(["none", "control", "panel"]);

export const intentContractSchema = z.object({
  primaryJob: z.string().min(4).max(200),
  surface: surfaceModeSchema,
  compositionPath: compositionPathSchema.default("fast"),
  singlePageOnly: z.boolean().default(false),
  requiredCapabilities: z.array(z.string().max(60)).max(8).default([]),
  unsupportedNote: z.string().max(220).optional(),
});

export type IntentContract = z.infer<typeof intentContractSchema>;

export const designContractSchema = z.object({
  direction: z.string().min(2).max(120),
  signature: z.string().min(2).max(180),
  palette: z.object({
    mode: z.enum(["light", "dark"]),
    canvas: z.string(),
    surface: z.string(),
    surfaceAlt: z.string(),
    text: z.string(),
    muted: z.string(),
    border: z.string(),
    borderStrong: z.string(),
    accent: z.string(),
    accentText: z.string(),
    accentSoft: z.string(),
    focus: z.string(),
  }),
  fonts: z.object({
    display: z
      .enum([
        "jakarta",
        "newsreader",
        "space-grotesk",
        "geist",
        "instrument-serif",
        "instrument-sans",
        "bricolage",
        "manrope",
        "fraunces",
        "ibm-plex",
      ])
      .default("geist"),
    body: z
      .enum(["dm-sans", "geist", "ibm-plex", "manrope", "instrument-sans"])
      .default("dm-sans"),
    mono: z.enum(["jetbrains-mono", "geist-mono"]).default("jetbrains-mono"),
  }),
  typeScale: z
    .object({
      caption: z.number().min(11).max(14),
      body: z.number().min(14).max(18),
      title: z.number().min(18).max(32),
      section: z.number().min(26).max(48),
      display: z.number().min(36).max(88),
    })
    .default({ caption: 12, body: 15, title: 22, section: 34, display: 56 }),
  spacing: z
    .object({
      xs: z.number().min(4).max(12),
      sm: z.number().min(10).max(20),
      md: z.number().min(16).max(32),
      lg: z.number().min(24).max(48),
      xl: z.number().min(36).max(72),
      section: z.number().min(56).max(128),
    })
    .default({ xs: 8, sm: 16, md: 24, lg: 32, xl: 48, section: 88 }),
  radius: z
    .object({
      none: z.literal(0).default(0),
      control: z.number().min(0).max(24),
      panel: z.number().min(0).max(32),
    })
    .default({ none: 0, control: 8, panel: 14 }),
  layout: z
    .object({
      maxWidth: z.number().min(680).max(1440).default(1200),
      readingWidth: z.number().min(520).max(780).default(680),
      density: z.enum(["airy", "balanced", "compact"]).default("balanced"),
    })
    .default({ maxWidth: 1200, readingWidth: 680, density: "balanced" }),
  motion: z
    .object({
      fast: z.number().default(120),
      normal: z.number().default(200),
      slow: z.number().default(300),
    })
    .default({ fast: 120, normal: 200, slow: 300 }),
  responsive: z
    .object({
      small: z.literal("stack").default("stack"),
      medium: z.literal("adapt").default("adapt"),
      large: z.literal("grid").default("grid"),
    })
    .default({ small: "stack", medium: "adapt", large: "grid" }),
});

export type DesignContract = z.infer<typeof designContractSchema>;

export const registeredComponentSchema = z.enum([
  "Section",
  "Container",
  "Grid",
  "Stack",
  "Split",
  "Cluster",
  "Heading",
  "Text",
  "Button",
  "Badge",
  "MetricFigure",
  "Card",
  "Divider",
  "InteractiveControl",
  "HeroStage",
  "ProductMockupStage",
  "MetricStrip",
  "FeatureBento",
  "WorkflowDiagram",
  "ComparisonBlock",
  "InteractiveTabs",
  "DataTableCrud",
  "KanbanBoard",
  "ScheduleTimeline",
  "DocsReader",
  "BillingView",
  "PricingSection",
  "CommerceCatalog",
  "OnboardingFlow",
  "FaqAccordion",
  "ContactForm",
  "CtaBand",
  "Footer",
]);

export type RegisteredComponent = z.infer<typeof registeredComponentSchema>;
export type SurfaceMode = z.infer<typeof surfaceModeSchema>;

export const designDNASchema = z.object({
  mode: z.enum(["light", "dark"]),
  canvas: z.string(),
  paper2: z.string(),
  surface: z.string(),
  raisedSurface: z.string(),
  text: z.string(),
  mutedText: z.string(),
  subtleText: z.string(),
  border: z.string(),
  borderStrong: z.string(),
  accent: z.string(),
  accentHover: z.string(),
  accentSoft: z.string(),
  accentBorder: z.string(),
  accentForeground: z.string(),
  displayFont: z
    .enum([
      "jakarta",
      "newsreader",
      "space-grotesk",
      "geist",
      "instrument-serif",
      "instrument-sans",
      "bricolage",
      "manrope",
      "fraunces",
      "ibm-plex",
    ])
    .default("geist"),
  bodyFont: z
    .enum(["dm-sans", "geist", "ibm-plex", "manrope", "instrument-sans"])
    .default("dm-sans"),
  monoFont: z.enum(["jetbrains-mono", "geist-mono"]).default("jetbrains-mono"),
  radiusStyle: z.enum(["sharp", "soft", "pill"]).default("soft"),
  backgroundStyle: z.enum(["ascii-grid", "dot-matrix", "hairline-grid", "solid"]).default("solid"),
  density: z.enum(["airy", "balanced", "compact"]).default("balanced"),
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
  visualConcept: z.string().default("Clean structured SaaS interface"),
  referenceIds: z.array(z.string()).max(3).default([]),
});

export type DesignDNA = z.infer<typeof designDNASchema>;

export const navItemV2Schema = z.object({
  id: z.string(),
  label: z.string(),
  path: z.string(),
  kind: z.enum(["page", "anchor"]).default("page"),
});

export const siteLogoSchema = z.object({
  mark: z.enum(["auto", "monogram", "triangle", "tiles", "none"]),
  text: z.string().trim().min(1).max(3).optional(),
});

export const layoutSpecSchema = z
  .object({
    columns: z.number().int().min(1).max(4).optional(),
    gap: z.enum(["sm", "md", "lg"]).optional(),
    paddingY: z.enum(["compact", "normal", "spacious"]).optional(),
    maxWidth: z.enum(["narrow", "default", "wide", "full"]).optional(),
    align: z.enum(["left", "center"]).optional(),
    ratio: z.enum(["equal", "content-first", "visual-first", "rail"]).optional(),
    edge: z.enum(["open", "rule", "frame"]).optional(),
    spacingKey: spacingKeySchema.optional(),
    surfaceRole: surfaceRoleSchema.optional(),
    radiusKey: radiusKeySchema.optional(),
    shadowKey: z.enum(["none", "subtle", "elevated"]).optional(),
  })
  .optional();

export interface UINode {
  id: string;
  type: RegisteredComponent;
  props: Record<string, unknown>;
  layout?: z.infer<typeof layoutSpecSchema>;
  datasetKey?: "records" | "metrics" | "products" | "docsSections" | "scheduleSlots";
  children?: UINode[];
}

export function resolveNodeLayout(node: Pick<UINode, "layout" | "props">): UINode["layout"] {
  if (node.layout) return node.layout;
  const legacyLayout = layoutSpecSchema.safeParse(node.props.layout);
  return legacyLayout.success ? legacyLayout.data : undefined;
}

export const uiNodeSchema: z.ZodType<UINode> = z.lazy(() =>
  z.object({
    id: z.string().min(1).max(64),
    type: registeredComponentSchema,
    props: z.record(z.string(), z.unknown()).default({}),
    layout: layoutSpecSchema,
    datasetKey: z
      .enum(["records", "metrics", "products", "docsSections", "scheduleSlots"])
      .optional(),
    children: z.array(uiNodeSchema).max(16).optional(),
  })
);

export const pageSpecV2Schema = z.object({
  id: z.string().min(1).max(48),
  path: z.string().min(1).max(80),
  title: z.string().min(1).max(80),
  surfaceType: surfaceModeSchema,
  description: z.string().max(240).optional(),
  chrome: z.enum(["quiet", "rail", "minimal"]).optional(),
  root: uiNodeSchema,
});

export type PageSpecV2 = z.infer<typeof pageSpecV2Schema>;

export const dataRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  owner: z.string().optional(),
  date: z.string().optional(),
  amount: z.string(),
  status: z.string(),
  stage: z.enum(["backlog", "in-progress", "review", "done"]).default("in-progress"),
  notes: z.string().optional(),
});

export type DataRecordV2 = z.infer<typeof dataRecordSchema>;

export const scheduleSlotSchema = z.object({
  id: z.string(),
  time: z.string(),
  assignee: z.string(),
  client: z.string(),
  task: z.string(),
  status: z.enum(["scheduled", "active", "completed", "attention"]).default("scheduled"),
  notes: z.string().optional(),
});

export type ScheduleSlotV2 = z.infer<typeof scheduleSlotSchema>;

export const datasetStoreV2Schema = z.object({
  demoDisclaimer: z.string().default("Illustrative demo workspace data"),
  records: z.array(dataRecordSchema).max(24).default([]),
  metrics: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        value: z.string(),
        delta: z.string().optional(),
        series: z.array(z.number()).max(12).optional(),
      })
    )
    .max(8)
    .default([]),
  products: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        price: z.number(),
        badge: z.string().optional(),
        description: z.string(),
        swatch: z.string().optional(),
        imagePrompt: z.string().optional(),
      })
    )
    .max(12)
    .default([]),
  docsSections: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        summary: z.string(),
        calloutKind: z.enum(["note", "warning", "danger"]).optional(),
        calloutText: z.string().optional(),
        codeTitle: z.string().optional(),
        codeSnippet: z.string().optional(),
      })
    )
    .max(8)
    .default([]),
  scheduleSlots: z.array(scheduleSlotSchema).max(24).default([]),
});

export type DatasetStoreV2 = z.infer<typeof datasetStoreV2Schema>;

export const qualityCheckSchema = z.object({
  id: z.string(),
  principle: z.string(),
  passed: z.boolean(),
  severity: z.enum(["error", "warning"]),
  detail: z.string(),
});

export type QualityCheckResult = z.infer<typeof qualityCheckSchema>;

export const diagnosticsV2Schema = z.object({
  requestId: z.string(),
  provider: z.string(),
  model: z.string(),
  stageLatenciesMs: z.record(z.string(), z.number()).default({}),
  tokenUsage: z
    .object({
      promptTokens: z.number().optional(),
      completionTokens: z.number().optional(),
      totalTokens: z.number().optional(),
    })
    .optional(),
  repairs: z.array(z.string()).default([]),
  qualityChecks: z.array(qualityCheckSchema).optional(),
  alternativeAttempted: z.boolean().optional(),
  discardReason: z.string().optional(),
  visualReferenceMode: z.enum(["text-only", "visual-first"]).optional(),
  referenceSources: z.array(z.string()).max(8).optional(),
  fallbackUsed: z.boolean().default(false),
  degradedReason: z.string().optional(),
  incompletePaths: z.array(z.string()).max(MAX_PAGES_PER_SITE).optional(),
});

export const siteSpecV2Schema = z.object({
  version: z.literal("2.0").default("2.0"),
  siteId: z.string(),
  revision: z.number().int().min(1).default(1),
  brandName: z.string().min(1).max(60),
  tagline: z.string().max(180),
  surfaceMode: surfaceModeSchema,
  compositionPath: compositionPathSchema.default("fast").optional(),
  intentContract: intentContractSchema.optional(),
  architecturePlan: z.string().max(500),
  designContract: designContractSchema.optional(),
  designDNA: designDNASchema,
  navigation: z.object({
    items: z.array(navItemV2Schema).min(1).max(6),
    logo: siteLogoSchema.optional(),
    primaryCtaLabel: z.string().min(1).max(40),
    primaryCtaPath: z.string().default("/app"),
  }),
  pages: z.array(pageSpecV2Schema).min(1).max(MAX_PAGES_PER_SITE),
  datasets: datasetStoreV2Schema,
  artDirectionId: z.string().optional(),
  seed: z.string().optional(),
  qualityScore: z.number().optional(),
  diagnostics: diagnosticsV2Schema.optional(),
  summary: z.string().optional(),
});

export type SiteSpecV2 = z.infer<typeof siteSpecV2Schema>;

export function normalizeRoutePath(raw: string): string {
  const cleaned = raw.trim().split("?")[0].split("#")[0];
  if (!cleaned || cleaned === "/") return "/";
  const withSlash = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return withSlash.replace(/\/+$/, "").toLowerCase();
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function validateTreeIntegrity(pages: PageSpecV2[]): string[] {
  const errors: string[] = [];
  const seenPaths = new Set<string>();

  for (const page of pages) {
    const normPath = normalizeRoutePath(page.path);
    if (seenPaths.has(normPath)) {
      errors.push(`Duplicate page path "${normPath}"`);
    }
    seenPaths.add(normPath);

    let count = 0;
    const seenNodeIds = new Set<string>();

    const walk = (node: UINode, depth: number) => {
      if (depth > MAX_TREE_DEPTH) {
        errors.push(`Page "${normPath}" exceeds max node depth (${MAX_TREE_DEPTH})`);
        return;
      }
      count++;
      if (count > MAX_NODES_PER_PAGE) {
        errors.push(`Page "${normPath}" exceeds max node count (${MAX_NODES_PER_PAGE})`);
        return;
      }
      if (seenNodeIds.has(node.id)) {
        errors.push(`Duplicate node id "${node.id}" on page "${normPath}"`);
      }
      seenNodeIds.add(node.id);

      for (const k of Object.keys(node.props)) {
        if (FORBIDDEN_KEYS.has(k)) {
          errors.push(`Forbidden prop key "${k}" in node "${node.id}"`);
        }
      }

      for (const child of node.children ?? []) {
        walk(child, depth + 1);
      }
    };

    walk(page.root, 1);
  }

  return errors;
}

/**
 * Adapts a legacy V1 GeneratedSiteSpec cleanly into a multi-page V2 SiteSpecV2.
 * Preserves compatibility while upgrading workspace/marketing navigation & CRUD datasets.
 */
export function v1ToV2Adapter(v1: GeneratedSiteSpec): SiteSpecV2 {
  const surfaceMode: SurfaceMode =
    v1.blueprint === "ecommerce-storefront"
      ? "commerce"
      : v1.blueprint === "saas-workspace"
      ? "workspace"
      : v1.blueprint === "editorial-portfolio"
      ? "editorial"
      : v1.sections?.includes("docs-layout")
      ? "docs"
      : v1.blueprint === "fintech-editorial" || v1.blueprint === "ai-platform" || v1.blueprint === "dark-developer"
      ? "hybrid"
      : "marketing";

  const preset = v1.theme ?? THEME_PRESETS["cobalt-sky"];

  const designDNA: DesignDNA = {
    mode: preset.mode,
    canvas: preset.paper,
    paper2: preset.paper2,
    surface: preset.surface,
    raisedSurface: preset.surface,
    text: preset.ink,
    mutedText: preset.inkMuted,
    subtleText: preset.inkSubtle,
    border: preset.rule,
    borderStrong: preset.ruleStrong,
    accent: preset.accent,
    accentHover: preset.accentHover,
    accentSoft: preset.accentSoft,
    accentBorder: preset.accentBorder,
    accentForeground: preset.accentInk,
    displayFont:
      preset.fontMood === "editorial"
        ? "newsreader"
        : preset.fontMood === "technical"
        ? "space-grotesk"
        : "jakarta",
    bodyFont: "dm-sans",
    monoFont: "jetbrains-mono",
    radiusStyle: preset.radiusStyle ?? "soft",
    backgroundStyle: preset.backgroundStyle ?? "solid",
    density: surfaceMode === "workspace" ? "compact" : "balanced",
    heroStyle: v1.heroStyle ?? "centered-beam",
    visualConcept: v1.layoutPlan ?? `${v1.brandName} cohesive web interface`,
    referenceIds: [],
  };

  const records: DataRecordV2[] = (v1.heroMockup?.rows ?? []).map((r, i) => ({
    id: `rec-${i + 1}`,
    name: r.name,
    category: v1.heroMockup?.sidebarItems?.[i % (v1.heroMockup.sidebarItems.length || 1)] ?? "Core",
    owner: ["Alex M.", "Priya K.", "Jordan R.", "Elena V."][i % 4],
    date: `2026-11-${String(12 + i).padStart(2, "0")}`,
    amount: r.amount,
    status: r.status,
    stage: (["backlog", "in-progress", "review", "done"] as const)[i % 4],
    notes: r.detail,
  }));

  const metrics = (v1.heroMockup?.metrics ?? []).map((m, i) => ({
    id: `met-${i + 1}`,
    label: m.label,
    value: m.value,
    delta: m.delta,
    series: i === 0 ? v1.heroMockup?.chartSeries : undefined,
  }));

  const homeChildren: UINode[] = [];

  if (surfaceMode === "workspace") {
    homeChildren.push(
      {
        id: "ws-metrics",
        type: "MetricStrip",
        datasetKey: "metrics",
        props: { title: v1.headline, subtitle: v1.subcopy },
      },
      {
        id: "ws-table",
        type: "DataTableCrud",
        datasetKey: "records",
        props: { title: v1.heroMockup?.title ?? "Operational Records", allowCreate: true },
      },
      {
        id: "ws-kanban",
        type: "KanbanBoard",
        datasetKey: "records",
        props: { title: "Workflow Board" },
      }
    );
  } else if (surfaceMode === "commerce") {
    homeChildren.push(
      {
        id: "shop-hero",
        type: "HeroStage",
        props: {
          headline: v1.headline,
          subcopy: v1.subcopy,
          primaryCta: v1.primaryCta,
          secondaryCta: v1.secondaryCta,
          badgeText: v1.announcementSpec?.title,
          heroVisualPrompt: v1.heroVisualPrompt,
        },
      },
      {
        id: "shop-catalog",
        type: "CommerceCatalog",
        datasetKey: "products",
        props: { title: "Collection" },
      },
      {
        id: "shop-cta",
        type: "CtaBand",
        props: {
          headline: v1.contrastBand?.headline ?? `Shop ${v1.brandName}`,
          subcopy: v1.contrastBand?.subcopy ?? v1.subcopy,
          ctaLabel: v1.primaryCta,
          targetPath: "/",
        },
      }
    );
  } else {
    homeChildren.push({
      id: "hero-main",
      type: "HeroStage",
      props: {
        headline: v1.headline,
        subcopy: v1.subcopy,
        primaryCta: v1.primaryCta,
        secondaryCta: v1.secondaryCta ?? (surfaceMode === "hybrid" ? "Open live demo" : undefined),
        badgeText: v1.announcementSpec?.title ?? v1.statusBadge?.label,
        heroVisualPrompt: v1.heroVisualPrompt,
        targetPath: surfaceMode === "hybrid" ? "/app" : "/pricing",
      },
    });

    homeChildren.push({
      id: "product-demo",
      type: "ProductMockupStage",
      datasetKey: "records",
      props: {
        title: v1.heroMockup?.title ?? `${v1.brandName} Workspace`,
        tabs: v1.heroMockup?.sidebarItems?.slice(0, 3) ?? ["Overview", "Activity", "Reports"],
      },
    });

    if (v1.features.length > 0) {
      homeChildren.push({
        id: "feature-bento",
        type: "FeatureBento",
        props: {
          title: v1.contrastBand?.headline ?? `Built for ${v1.brandName} workflows`,
          subcopy: v1.contrastBand?.subcopy ?? v1.subcopy,
          items: v1.features.map((f) => ({
            id: f.id,
            title: f.title,
            description: f.description,
            bullets: f.bullets,
            widgetTitle: f.widgetTitle,
            widgetItems: f.widgetItems,
          })),
        },
      });
    }

    if (v1.pricing) {
      homeChildren.push({
        id: "home-pricing",
        type: "PricingSection",
        props: { ...v1.pricing },
      });
    }

    if (v1.faqItems && v1.faqItems.length > 0) {
      homeChildren.push({
        id: "home-faq",
        type: "FaqAccordion",
        props: { heading: "Frequently asked questions", items: v1.faqItems },
      });
    }
  }

  homeChildren.push({
    id: "site-footer",
    type: "Footer",
    props: {
      brandName: v1.brandName,
      tagline: v1.subcopy,
    },
  });

  const pages: PageSpecV2[] = [
    {
      id: "page-home",
      path: "/",
      title: "Overview",
      surfaceType: surfaceMode === "workspace" ? "workspace" : surfaceMode === "commerce" ? "commerce" : "marketing",
      root: { id: "root-home", type: "Stack", props: {}, children: homeChildren },
    },
  ];

  const navItems: Array<{ id: string; label: string; path: string; kind: "page" | "anchor" }> = [
    { id: "nav-home", label: "Overview", path: "/", kind: "page" },
  ];

  if (surfaceMode === "hybrid" || surfaceMode === "docs") {
    pages.push({
      id: "page-app",
      path: "/app",
      title: "Interactive App",
      surfaceType: "workspace",
      root: {
        id: "root-app",
        type: "Stack",
        props: {},
        children: [
          {
            id: "app-metrics",
            type: "MetricStrip",
            datasetKey: "metrics",
            props: { title: `${v1.brandName} Live Console`, subtitle: "Demo workspace dataset — create, filter, or advance items live" },
          },
          {
            id: "app-kanban",
            type: "KanbanBoard",
            datasetKey: "records",
            props: { title: "Active Pipeline" },
          },
          {
            id: "app-table",
            type: "DataTableCrud",
            datasetKey: "records",
            props: { title: "All Records", allowCreate: true },
          },
        ],
      },
    });
    navItems.push({ id: "nav-app", label: "Live App", path: "/app", kind: "page" });
  }

  if (v1.pricing) {
    pages.push({
      id: "page-pricing",
      path: "/pricing",
      title: "Pricing",
      surfaceType: "marketing",
      root: {
        id: "root-pricing",
        type: "Stack",
        props: {},
        children: [
          {
            id: "pricing-main",
            type: "PricingSection",
            props: { ...v1.pricing },
          },
          ...(v1.faqItems && v1.faqItems.length > 0
            ? [
                {
                  id: "pricing-faq",
                  type: "FaqAccordion" as const,
                  props: { heading: "Pricing & Billing FAQ", items: v1.faqItems },
                },
              ]
            : []),
          {
            id: "pricing-footer",
            type: "Footer",
            props: { brandName: v1.brandName, tagline: v1.subcopy },
          },
        ],
      },
    });
    navItems.push({ id: "nav-pricing", label: "Pricing", path: "/pricing", kind: "page" });
  }

  if (v1.docsSpec) {
    pages.push({
      id: "page-docs",
      path: "/docs",
      title: "Documentation",
      surfaceType: "docs",
      root: {
        id: "root-docs",
        type: "Stack",
        props: {},
        children: [
          {
            id: "docs-reader",
            type: "DocsReader",
            datasetKey: "docsSections",
            props: { version: v1.docsSpec.version, brandName: v1.brandName },
          },
        ],
      },
    });
    navItems.push({ id: "nav-docs", label: "Docs", path: "/docs", kind: "page" });
  }

  return {
    version: "2.0",
    siteId: v1.id,
    revision: 1,
    brandName: v1.brandName,
    tagline: v1.subcopy,
    surfaceMode,
    architecturePlan: v1.layoutPlan ?? `${v1.brandName} adapted V2 multi-page architecture`,
    designDNA,
    navigation: {
      items: navItems,
      primaryCtaLabel: v1.primaryCta,
      primaryCtaPath: pages.some((p) => p.path === "/app") ? "/app" : pages[0].path,
    },
    pages,
    datasets: {
      demoDisclaimer: "Illustrative sample data generated for interactive preview",
      records,
      metrics,
      products: v1.products ?? [],
      docsSections: v1.docsSpec?.sections ?? [],
      scheduleSlots: [],
    },
    summary: v1.summary,
  };
}
