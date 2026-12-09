import { z } from "zod";
import { THEME_PRESETS } from "./themes";

export const siteThemeSchema = z.object({
  mode: z.enum(["light", "dark"]),
  paper: z.string(),
  paper2: z.string(),
  surface: z.string(),
  ink: z.string(),
  inkMuted: z.string(),
  inkSubtle: z.string(),
  rule: z.string(),
  ruleStrong: z.string(),
  accent: z.string(),
  accentHover: z.string(),
  accentSoft: z.string(),
  accentBorder: z.string(),
  accentInk: z.string(),
  backgroundStyle: z.enum(["ascii-grid", "dot-matrix", "hairline-grid", "solid"]),
  fontMood: z.enum(["saas", "editorial", "technical"]).default("saas"),
  radiusStyle: z.enum(["sharp", "soft", "pill"]).optional(),
});

export const blueprintSchema = z.enum([
  "fintech-editorial",
  "dark-developer",
  "ai-platform",
  "saas-workspace",
  "ecommerce-storefront",
  "editorial-portfolio",
]);

export const productItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  price: z.number(),
  badge: z.string().optional(),
  description: z.string(),
  swatch: z.string().optional(),
  imagePrompt: z.string().optional(),
});

export const portfolioProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  client: z.string(),
  year: z.string(),
  discipline: z.string(),
  summary: z.string(),
  outcome: z.string(),
});

export const heroMockupSchema = z.object({
  title: z.string(),
  sidebarItems: z.array(z.string()).min(1).max(6),
  metrics: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        delta: z.string(),
      })
    )
    .min(1)
    .max(4),
  rows: z
    .array(
      z.object({
        name: z.string(),
        detail: z.string(),
        amount: z.string(),
        status: z.string(),
      })
    )
    .min(1)
    .max(6),
  chartSeries: z.array(z.number()).optional(),
  codeSnippet: z
    .object({
      typescript: z.string(),
      python: z.string(),
      curl: z.string(),
    })
    .optional(),
});

export const featureSplitSchema = z.object({
  id: z.string(),
  eyebrow: z.string().optional(),
  title: z.string(),
  description: z.string(),
  bullets: z.array(z.string()).min(1).max(5),
  widgetKind: z.enum(["approvals", "workflow", "chart", "code"]),
  widgetTitle: z.string(),
  widgetItems: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      value: z.string(),
      status: z.string(),
    })
  ),
});

export const pricingTierSchema = z.object({
  name: z.string(),
  monthlyPrice: z.string(),
  annualPrice: z.string(),
  description: z.string(),
  features: z.array(z.string()).min(1).max(6),
  cta: z.string(),
  highlighted: z.boolean().default(false),
});

export const styleFamilySchema = z.enum([
  "modern-saas",
  "dark-tech",
  "neo-brutal",
  "portal-editorial",
]);

export const heroStyleSchema = z.enum([
  "split-showcase",
  "centered-beam",
  "shader-terminal",
  "bento-spotlight",
  "scenic-horizon",
  "saturated-stage",
  "integration-network",
]);

export const sectionKindSchema = z.enum([
  "marquee-strip",
  "interactive-tabs",
  "comparison-split",
  "feature-splits",
  "feature-grid",
  "resource-cta",
  "timeline",
  "team-grid",
  "social-proof",
  "testimonials",
  "newsletter",
  "dashboard-widgets",
  "contact-section",
  "site-footer",
  "docs-layout",
  "billing-portal",
  "onboarding-wizard",
  "problem-solution",
  "process-steps",
  "metrics-grid",
  "event-stream",
  "bento-observatory",
  "portal-stage",
  "blog-index",
  "store-catalog",
  "portfolio-index",
  "workspace-ops",
  "contrast-band",
  "closing-banner",
  "faq",
  "pricing",
]);

export const featureGridItemSchema = z.object({
  title: z.string(),
  description: z.string(),
  icon: z.string().optional(),
});

export const resourceCardSchema = z.object({
  title: z.string(),
  description: z.string(),
  featured: z.boolean().optional(),
});

export const milestoneSchema = z.object({
  date: z.string(),
  title: z.string(),
  description: z.string(),
  linkLabel: z.string().optional(),
});

export const teamMemberSchema = z.object({
  name: z.string(),
  role: z.string(),
  department: z.string().optional(),
  email: z.string().optional(),
});

export const testimonialSchema = z.object({
  title: z.string().optional(),
  quote: z.string(),
  author: z.string(),
  role: z.string(),
  rating: z.number().optional(),
});

export const newsletterSpecSchema = z.object({
  badge: z.string().optional(),
  title: z.string(),
  subcopy: z.string(),
  ctaLabel: z.string().optional(),
  benefits: z.array(z.string()).max(3).optional(),
});

export const contactInfoSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  mode: z.enum(["form", "directory"]).optional(),
  generalEmail: z.string().optional(),
  enquiriesEmail: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
});

export const docsSpecSchema = z.object({
  version: z.string(),
  sections: z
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
    .min(2)
    .max(6),
});

export const billingSpecSchema = z.object({
  planName: z.string(),
  planPrice: z.string(),
  renewalDate: z.string(),
  cardSummary: z.string().optional(),
  usageMeters: z
    .array(
      z.object({
        label: z.string(),
        used: z.number(),
        limit: z.number(),
        unit: z.string().optional(),
      })
    )
    .min(1)
    .max(4),
  invoices: z
    .array(
      z.object({
        id: z.string(),
        date: z.string(),
        amount: z.string(),
        status: z.enum(["paid", "pending", "failed"]),
      })
    )
    .min(1)
    .max(6),
});

export const onboardingSpecSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  workspacePlaceholder: z.string().optional(),
  integrations: z.array(z.string()).min(3).max(6),
});

export const dashboardWidgetSchema = z.object({
  metricValue: z.string(),
  metricLabel: z.string(),
  delta: z.string(),
  secondaryLeft: z.string().optional(),
  secondaryRight: z.string().optional(),
  series: z
    .array(
      z.object({
        day: z.string(),
        primary: z.number(),
        secondary: z.number(),
      })
    )
    .min(3)
    .max(7),
});

export const problemSolutionSchema = z.object({
  title: z.string().optional(),
  problemTitle: z.string(),
  problems: z.array(z.string()).min(1).max(5),
  solutionTitle: z.string(),
  solutions: z.array(z.string()).min(1).max(5),
});

export const processStepSchema = z.object({
  step: z.string(),
  title: z.string(),
  detail: z.string(),
});

export const metricCellSchema = z.object({
  value: z.string(),
  unit: z.string().optional(),
  label: z.string(),
});

export const eventStreamSchema = z.object({
  title: z.string().optional(),
  traceId: z.string(),
  duration: z.string(),
  events: z
    .array(
      z.object({
        id: z.string(),
        span: z.string(),
        detail: z.string(),
        startPct: z.number(),
        widthPct: z.number(),
        status: z.enum(["ok", "warn", "active"]),
      })
    )
    .min(1)
    .max(6),
});

export const statementFoldSchema = z.object({
  label: z.string(),
  statement: z.string(),
  highlight: z.string(),
  indexNumeral: z.string(),
});

export const blogPostSchema = z.object({
  title: z.string(),
  category: z.string(),
  date: z.string(),
  summary: z.string(),
});

export const tabItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  headline: z.string(),
  detail: z.string(),
  metricLabel: z.string().optional(),
  metricValue: z.string().optional(),
});

export const comparisonSpecSchema = z.object({
  title: z.string().optional(),
  leftLabel: z.string(),
  leftTitle: z.string(),
  leftPoints: z.array(z.string()).min(1).max(4),
  rightLabel: z.string(),
  rightTitle: z.string(),
  rightPoints: z.array(z.string()).min(1).max(4),
});

export const faqItemSchema = z.object({
  id: z.string(),
  question: z.string(),
  answer: z.string(),
});

export const generatedSiteSchema = z.object({
  id: z.string(),
  layoutPlan: z.string().optional(),
  styleFamily: styleFamilySchema.optional(),
  blueprint: blueprintSchema.default("fintech-editorial"),
  heroStyle: heroStyleSchema.optional(),
  sections: z.array(sectionKindSchema).optional(),
  componentsUsed: z.array(z.string()).optional(),
  themePreset: z.string().optional(),
  heroVisual: z.enum(["auto", "fluid-orb"]).optional(),
  heroVisualPrompt: z.string().optional(),
  brandName: z.string(),
  userRole: z.string().optional(),
  navItems: z.array(z.string()).min(1).max(6),
  announcement: z.string().optional(),
  announcementSpec: z
    .object({
      tag: z.string(),
      title: z.string(),
    })
    .optional(),
  statusBadge: z
    .object({
      state: z.enum(["online", "offline", "maintenance", "degraded"]),
      label: z.string(),
    })
    .optional(),
  headline: z.string(),
  subcopy: z.string(),
  primaryCta: z.string(),
  secondaryCta: z.string().optional(),
  emailPlaceholder: z.string().optional(),
  partnerNames: z.array(z.string()).optional(),
  theme: siteThemeSchema,
  heroMockup: heroMockupSchema,
  products: z.array(productItemSchema).optional(),
  projects: z.array(portfolioProjectSchema).optional(),
  tabItems: z.array(tabItemSchema).optional(),
  comparisonSpec: comparisonSpecSchema.optional(),
  faqItems: z.array(faqItemSchema).optional(),
  problemSolution: problemSolutionSchema.optional(),
  processSteps: z.array(processStepSchema).optional(),
  metricsGrid: z.array(metricCellSchema).optional(),
  eventStream: eventStreamSchema.optional(),
  statementFold: statementFoldSchema.optional(),
  blogPosts: z.array(blogPostSchema).optional(),
  featureGridItems: z.array(featureGridItemSchema).optional(),
  resourceCards: z.array(resourceCardSchema).optional(),
  milestones: z.array(milestoneSchema).optional(),
  teamMembers: z.array(teamMemberSchema).optional(),
  testimonials: z.array(testimonialSchema).optional(),
  newsletterSpec: newsletterSpecSchema.optional(),
  contactInfo: contactInfoSchema.optional(),
  dashboardWidget: dashboardWidgetSchema.optional(),
  docsSpec: docsSpecSchema.optional(),
  billingSpec: billingSpecSchema.optional(),
  onboardingSpec: onboardingSpecSchema.optional(),
  features: z.array(featureSplitSchema).min(1).max(4),
  contrastBand: z
    .object({
      headline: z.string(),
      subcopy: z.string(),
      pillars: z
        .array(
          z.object({
            title: z.string(),
            detail: z.string(),
          })
        )
        .min(1)
        .max(4),
    })
    .optional(),
  pricing: z
    .object({
      title: z.string(),
      subtitle: z.string(),
      tiers: z.array(pricingTierSchema).min(1).max(4),
      comparisonRows: z
        .array(
          z.object({
            feature: z.string(),
            values: z.array(z.boolean()).min(2).max(4),
          })
        )
        .max(8)
        .optional(),
    })
    .optional(),
  summary: z.string().optional(),
});

export type BlueprintKind = z.infer<typeof blueprintSchema>;
export type StyleFamilyKind = z.infer<typeof styleFamilySchema>;
export type HeroStyleKind = z.infer<typeof heroStyleSchema>;
export type SectionKind = z.infer<typeof sectionKindSchema>;
export type ProblemSolutionSpec = z.infer<typeof problemSolutionSchema>;
export type ProcessStepSpec = z.infer<typeof processStepSchema>;
export type MetricCellSpec = z.infer<typeof metricCellSchema>;
export type EventStreamSpec = z.infer<typeof eventStreamSchema>;
export type StatementFoldSpec = z.infer<typeof statementFoldSchema>;
export type BlogPostSpec = z.infer<typeof blogPostSchema>;
export type FeatureGridItemSpec = z.infer<typeof featureGridItemSchema>;
export type ResourceCardSpec = z.infer<typeof resourceCardSchema>;
export type MilestoneSpec = z.infer<typeof milestoneSchema>;
export type TeamMemberSpec = z.infer<typeof teamMemberSchema>;
export type TestimonialSpec = z.infer<typeof testimonialSchema>;
export type NewsletterSpec = z.infer<typeof newsletterSpecSchema>;
export type ContactInfoSpec = z.infer<typeof contactInfoSchema>;
export type DashboardWidgetSpec = z.infer<typeof dashboardWidgetSchema>;
export type DocsSpec = z.infer<typeof docsSpecSchema>;
export type BillingSpec = z.infer<typeof billingSpecSchema>;
export type OnboardingSpec = z.infer<typeof onboardingSpecSchema>;
export type SiteThemeSpec = z.infer<typeof siteThemeSchema>;
export type ProductItemSpec = z.infer<typeof productItemSchema>;
export type PortfolioProjectSpec = z.infer<typeof portfolioProjectSchema>;
export type HeroMockupSpec = z.infer<typeof heroMockupSchema>;
export type FeatureSplitSpec = z.infer<typeof featureSplitSchema>;
export type TabItemSpec = z.infer<typeof tabItemSchema>;
export type ComparisonSpec = z.infer<typeof comparisonSpecSchema>;
export type FaqItemSpec = z.infer<typeof faqItemSchema>;
export type GeneratedSiteSpec = z.infer<typeof generatedSiteSchema>;

export const DEFAULT_LIGHT_THEME: SiteThemeSpec = THEME_PRESETS.default;

export const EXAMPLE_PRESETS: Array<{
  id: string;
  label: string;
  prompt: string;
}> = [
  {
    id: "ramp",
    label: "Spend platform",
    prompt:
      "Build a corporate spend management and corporate cards SaaS website like Ramp.",
  },
  {
    id: "magusd",
    label: "Developer SDK",
    prompt:
      "Build a dark treasury and stablecoin developer SDK website like MagUSD with code terminal.",
  },
  {
    id: "portfolio",
    label: "Design studio",
    prompt:
      "Create an editorial portfolio website for an independent product design studio with case studies and commission index.",
  },
  {
    id: "kids-shop",
    label: "Kids store",
    prompt:
      "Build a cheerful e-commerce storefront for kids toys, organic apparel, and storybooks.",
  },
  {
    id: "crm",
    label: "Client CRM",
    prompt:
      "Build a freelance client CRM web app with live project tracking and invoices.",
  },
];

export function generateFallbackSite(prompt: string): GeneratedSiteSpec {
  const lower = prompt.toLowerCase();
  const isEcommerce =
    lower.includes("ecommerce") ||
    lower.includes("e-commerce") ||
    lower.includes("shop") ||
    lower.includes("store") ||
    lower.includes("kids") ||
    lower.includes("toy") ||
    lower.includes("clothing") ||
    lower.includes("shoes");
  const isPortal =
    !isEcommerce &&
    (lower.includes("portal") ||
      lower.includes("record label") ||
      lower.includes("shutter") ||
      lower.includes("festival") ||
      lower.includes("exhibition"));
  const isBrutal =
    !isEcommerce &&
    !isPortal &&
    (lower.includes("brutal") ||
      lower.includes("neo-brutal") ||
      lower.includes("hard shadow"));
  const isPortfolio =
    !isEcommerce &&
    !isBrutal &&
    (isPortal ||
      lower.includes("portfolio") ||
      lower.includes("studio") ||
      lower.includes("agency") ||
      lower.includes("architect") ||
      lower.includes("designer") ||
      lower.includes("photographer") ||
      lower.includes("editorial"));
  const isDev =
    !isEcommerce &&
    !isPortfolio &&
    !isBrutal &&
    (lower.includes("sdk") ||
      lower.includes("api") ||
      lower.includes("developer") ||
      lower.includes("observability") ||
      lower.includes("telemetry") ||
      lower.includes("dark") ||
      lower.includes("magusd"));
  const isWorkspace =
    !isEcommerce &&
    !isPortfolio &&
    !isBrutal &&
    (lower.includes("crm") ||
      lower.includes("dashboard") ||
      lower.includes("tracker") ||
      lower.includes("booking"));

  if (isPortfolio) {
    const portalPreset = isPortal ? "portal-amber" : "forest-canopy";
    return {
      id: `${isPortal ? "portal" : "portfolio"}-${Date.now()}`,
      styleFamily: isPortal ? "portal-editorial" : "modern-saas",
      blueprint: "editorial-portfolio",
      themePreset: portalPreset,
      sections: isPortal
        ? ["portal-stage", "feature-splits", "blog-index", "closing-banner"]
        : ["portal-stage", "feature-splits", "blog-index"],
      heroVisual: "fluid-orb",
      brandName: isPortal ? "Echo Chamber Press" : "Marginalia Studio",
      navItems: isPortal
        ? ["Releases", "Roster", "Dispatches", "Subscribe"]
        : ["Index", "Practice", "Notes", "Commission"],
      headline: isPortal
        ? "Atmospheric sound and archival editions"
        : "Software and editorial systems built to endure",
      subcopy: isPortal
        ? "Limited-run pressings, live room sessions, and seasonal catalogue drops curated with care."
        : "An independent design practice crafting digital products, type systems, and working interfaces.",
      primaryCta: isPortal ? "Explore catalogue" : "Commission a project",
      theme: { ...THEME_PRESETS[portalPreset], radiusStyle: "sharp" },
      statementFold: {
        label: isPortal ? "Archive Note" : "Manifesto",
        statement: "Built slowly with sharp typography and zero disposable noise.",
        highlight: "Edition 01 — 2026 Catalogue",
        indexNumeral: "01",
      },
      blogPosts: [
        {
          title: "Field Recordings from Reykjavik",
          category: "Release",
          date: "Nov 2026",
          summary: "Limited 180g pressing with letterpress sleeve notes.",
        },
        {
          title: "Autumn Residency Sessions",
          category: "Dispatch",
          date: "Oct 2026",
          summary: "Four live tape performances mastered straight to lacquer.",
        },
        {
          title: "Catalogue Index & Press Notes",
          category: "Archive",
          date: "Sep 2026",
          summary: "Complete discography, liner essays, and tour dates.",
        },
      ],
      heroMockup: {
        title: "Selected Works",
        sidebarItems: ["Index", "Practice", "Notes"],
        metrics: [
          { label: "Practice", value: "Zurich & Remote", delta: "Est. 2021" },
          { label: "Availability", value: "Q3 Open", delta: "2 slots" },
        ],
        rows: [
          { name: "Fieldwork Reader", detail: "Editorial reading app", amount: "2026", status: "Shipped" },
          { name: "Ledger Foundry", detail: "Type specimen & store", amount: "2025", status: "Shipped" },
        ],
      },
      projects: [
        {
          id: "pr1",
          title: "Fieldwork Reading Engine",
          client: "Fieldwork Press",
          year: "2026",
          discipline: "Product & Typography",
          summary:
            "Designed a distraction-free longform reader with marginalia annotations, fluid optical sizing, and offline sync.",
          outcome: "Adopted across 14 independent publications",
        },
        {
          id: "pr2",
          title: "Kestrel Treasury Interface",
          client: "Kestrel Financial",
          year: "2025",
          discipline: "Design System",
          summary:
            "Re-skinned a fragmented enterprise finance portal around hairline tables, tabular figures, and instant keyboard navigation.",
          outcome: "Cut approval turnaround from days to minutes",
        },
        {
          id: "pr3",
          title: "Atelier Mono Specimen",
          client: "Atelier Type",
          year: "2025",
          discipline: "Web & Identity",
          summary:
            "Interactive variable-font specimen and direct licensing checkout built without heavy marketing chrome.",
          outcome: "Featured on Fonts In Use & SiteInspire",
        },
        {
          id: "pr4",
          title: "Oriel Architecture Archive",
          client: "Oriel Associates",
          year: "2024",
          discipline: "Digital Archive",
          summary:
            "Indexed twenty years of civic architectural drawings into a fast, searchable monograph.",
          outcome: "420+ archival drawings indexed",
        },
      ],
      features: [
        {
          id: "port-feat-1",
          title: "Design directly in the medium",
          description:
            "We skip static slide decks and prototype directly in React and CSS so spacing, motion, and typography hold up on real screens.",
          bullets: [
            "Dedicated senior design and frontend engineering",
            "Single cohesive token system across web and app",
            "Accessible keyboard and reduced-motion baselines built in",
          ],
          widgetKind: "approvals",
          widgetTitle: "Studio rhythm",
          widgetItems: [
            { id: "sr1", label: "Week 1 — Discovery & style spec", value: "Direction", status: "Done" },
            { id: "sr2", label: "Weeks 2–3 — Interactive prototypes", value: "Browser", status: "Active" },
            { id: "sr3", label: "Week 4 — Production handoff", value: "Source", status: "Scheduled" },
          ],
        },
      ],
      contrastBand: {
        headline: "Fewer layers. Clearer hierarchy. Quiet confidence.",
        subcopy:
          "Every engagement starts with a one-page style constitution before a single component is placed.",
        pillars: [
          { title: "One typeface voice", detail: "Editorial serif display paired with restrained geometric body." },
          { title: "Hairline structure", detail: "1px borders and generous whitespace replace heavy drop shadows." },
          { title: "Direct ownership", detail: "Clean source code and tokens handed straight to your team." },
        ],
      },
      summary: "Built editorial design studio portfolio",
    };
  }

  if (isEcommerce) {
    return {
      id: `store-${Date.now()}`,
      blueprint: "ecommerce-storefront",
      themePreset: "sunset-boulevard",
      brandName: "Tinkerwood",
      navItems: ["Shop all", "Toys", "Apparel", "Books"],
      headline: "Wooden toys and organic basics for childhood",
      subcopy:
        "Durable solid-wood blocks, combed cotton overalls, and picture books tested for ages 1 to 10.",
      primaryCta: "Browse catalog",
      heroVisualPrompt:
        "Editorial sunlit tabletop flatlay of painted wooden rainbow blocks and folded cotton knitwear, soft window shadow",
      theme: { ...THEME_PRESETS["sunset-boulevard"], radiusStyle: "pill" },
      heroMockup: {
        title: "Storefront",
        sidebarItems: ["All", "Toys", "Apparel", "Books"],
        metrics: [
          { label: "Materials", value: "FSC Wood & Cotton", delta: "Tested safe" },
          { label: "Dispatch", value: "Ships in 24h", delta: "Free over $50" },
        ],
        rows: [
          { name: "Wooden Block Castle", detail: "Ages 2–6 · 48 pieces", amount: "$44", status: "In stock" },
          { name: "Organic Cotton Playsuit", detail: "Ages 1–4 · Mustard", amount: "$34", status: "In stock" },
        ],
      },
      products: [
        {
          id: "p1",
          name: "Rainbow Stacker Arch",
          category: "Toys",
          price: 38,
          badge: "Ages 1–5",
          description: "Smooth solid beechwood arches finished with non-toxic water-based dyes.",
          imagePrompt:
            "Minimal studio photograph of a colorful wooden rainbow stacking toy on warm cream linen, soft afternoon daylight",
        },
        {
          id: "p2",
          name: "Sunbeam Cotton Overalls",
          category: "Apparel",
          price: 42,
          badge: "Organic",
          description: "Breathable GOTS-certified cotton twill built for playground durability.",
        },
        {
          id: "p3",
          name: "The Little Fox Atlas",
          category: "Books",
          price: 24,
          badge: "Hardcover",
          description: "Illustrated bedtime geography storybook with fold-out animal maps.",
        },
        {
          id: "p4",
          name: "Builder Magnetic Tiles",
          category: "Toys",
          price: 54,
          badge: "Best seller",
          description: "42 geometric translucent tiles designed for early spatial play.",
        },
        {
          id: "p5",
          name: "Cloud Knit Cardigan",
          category: "Apparel",
          price: 48,
          description: "Soft combed-cotton knit sweater with easy wooden button closures.",
        },
      ],
      features: [
        {
          id: "store-feat-1",
          title: "Safe materials tested for everyday play",
          description:
            "Every toy and garment is crafted without harsh dyes, small detachable hazards, or synthetic coatings.",
          bullets: [
            "Non-toxic plant and water-based finishes",
            "GOTS-certified organic cotton fabrics",
            "Rounded edges and durable heirloom joinery",
          ],
          widgetKind: "approvals",
          widgetTitle: "Quality checklist",
          widgetItems: [
            { id: "q1", label: "Child-safe dye verification", value: "Passed", status: "Approved" },
            { id: "q2", label: "Organic textile certification", value: "100%", status: "Approved" },
            { id: "q3", label: "Drop & durability test", value: "Grade A", status: "Approved" },
          ],
        },
      ],
      contrastBand: {
        headline: "Built to pass down, not outgrow in a season",
        subcopy:
          "Simple gifts, lasting materials, and hassle-free exchanges as little ones grow.",
        pillars: [
          { title: "30-day play guarantee", detail: "Easy returns or size swaps with prepaid shipping." },
          { title: "Plastic-free packaging", detail: "Shipped in recyclable kraft boxes ready for gifting." },
          { title: "Matched by age", detail: "Every item clearly labeled for developmental stages." },
        ],
      },
      summary: "Built kids e-commerce storefront",
    };
  }

  const blueprint: BlueprintKind = isDev
    ? "dark-developer"
    : isWorkspace
    ? "saas-workspace"
    : "fintech-editorial";

  const styleFamily: StyleFamilyKind = isDev
    ? "dark-tech"
    : isBrutal
    ? "neo-brutal"
    : "modern-saas";

  const themePreset = isDev
    ? "dark-tech"
    : isBrutal
    ? "neo-brutal"
    : "cobalt-sky";

  const theme = isDev
    ? { ...THEME_PRESETS["dark-tech"], radiusStyle: "sharp" as const }
    : isBrutal
    ? { ...THEME_PRESETS["neo-brutal"], radiusStyle: "soft" as const }
    : { ...THEME_PRESETS.default, radiusStyle: "soft" as const };

  return {
    id: `site-${Date.now()}`,
    styleFamily,
    blueprint,
    themePreset,
    sections: isDev
      ? ["event-stream", "bento-observatory", "metrics-grid", "feature-splits", "pricing"]
      : isBrutal
      ? ["problem-solution", "process-steps", "feature-splits", "pricing"]
      : ["marquee-strip", "feature-splits", "comparison-split", "pricing"],
    heroVisual: isDev ? "fluid-orb" : "auto",
    brandName: isDev ? "MagSDK" : isBrutal ? "TaskForge" : isWorkspace ? "ClientDesk" : "Vantage",
    userRole: "Workspace Owner",
    navItems: isDev
      ? ["Product", "Docs", "Customers", "Pricing"]
      : isWorkspace
      ? ["Overview", "Clients", "Projects", "Invoices"]
      : ["Platform", "Solutions", "Customers", "Pricing"],
    headline: isDev
      ? "Programmable treasury built for modern apps"
      : isBrutal
      ? "Ship work without the busywork"
      : isWorkspace
      ? "Run client projects and billing in one place"
      : "Time is money. Save both.",
    subcopy:
      "Easy-to-use workflows, real-time controls, and automated reporting built for teams that move fast.",
    primaryCta: isDev ? "Get API keys" : isWorkspace ? "New client" : "Start for free",
    emailPlaceholder: isDev || isWorkspace ? undefined : "What's your work email?",
    partnerNames: ["Northwind", "Kestrel", "Harbor", "Verve", "Foundry", "Loomis"],
    theme,
    heroMockup: {
      title: isDev ? "Treasury SDK Console" : isWorkspace ? "Active Client Retainers" : "Live Spend & Approvals",
      sidebarItems: ["Overview", "Transactions", "Approvals", "Policies", "Settings"],
      metrics: [
        { label: isWorkspace ? "Active retainers" : "Monthly volume", value: isWorkspace ? "14" : "$148,420", delta: "+12.4%" },
        { label: isWorkspace ? "Open invoices" : "Active rules", value: isWorkspace ? "$18,400" : "24", delta: "On track" },
        { label: "Time saved", value: "18 hrs", delta: "Per week" },
      ],
      rows: [
        { name: "Northwind Studio", detail: "Brand & web retainer", amount: "$6,400", status: "Approved" },
        { name: "Kestrel Labs", detail: "Product sprint — Phase 2", amount: "$4,800", status: "Active" },
        { name: "Harbor Logistics", detail: "Portal redesign", amount: "$3,200", status: "Pending" },
        { name: "Verve Commerce", detail: "Checkout optimization", amount: "$5,500", status: "Approved" },
      ],
      chartSeries: [32, 38, 35, 49, 54, 63, 61, 78, 86, 94],
      codeSnippet: {
        typescript: `import { TreasuryClient } from '@magsdk/core';\n\nconst client = new TreasuryClient({\n  apiKey: process.env.MAG_API_KEY,\n  environment: 'production',\n});\n\nconst transfer = await client.sweeps.create({\n  sourceAccount: 'acct_operating',\n  amount: '25000.00',\n  currency: 'USD',\n});`,
        python: `from magsdk import TreasuryClient\n\nclient = TreasuryClient(api_key="mag_live_...")\n\ntransfer = client.sweeps.create(\n    source_account="acct_operating",\n    amount="25000.00",\n    currency="USD",\n)`,
        curl: `curl https://api.magsdk.dev/v1/sweeps \\\n  -H "Authorization: Bearer $MAG_API_KEY" \\\n  -d '{"source_account":"acct_operating","amount":"25000.00"}'`,
      },
    },
    features: [
      {
        id: "feat-1",
        title: "Automate approvals before spend happens",
        description:
          "Route requests to the right owner automatically with programmable thresholds and instant Slack or email sign-off.",
        bullets: [
          "Custom policy thresholds by department or vendor",
          "One-click approval routing with full audit trail",
          "Automatic receipt matching and ledger sync",
        ],
        widgetKind: "approvals",
        widgetTitle: "Pending approval queue",
        widgetItems: [
          { id: "a1", label: "Figma Organization Renewal", value: "$1,440", status: "Needs review" },
          { id: "a2", label: "Vercel Pro Team Seats", value: "$420", status: "Auto-approved" },
          { id: "a3", label: "Linear Enterprise Upgrade", value: "$2,100", status: "Needs review" },
        ],
      },
      {
        id: "feat-2",
        title: "Real-time visibility across every team",
        description:
          "Spot budget drift weeks before month-end close with live category breakdowns and variance alerts.",
        bullets: [
          "Live burn and forecast tracking by cost center",
          "Instant anomaly alerts when spend spikes",
          "Close books faster with clean CSV & ERP exports",
        ],
        widgetKind: "chart",
        widgetTitle: "Department velocity",
        widgetItems: [
          { id: "c1", label: "Engineering", value: "$48,200", status: "-4.2% vs plan" },
          { id: "c2", label: "Marketing", value: "$31,450", status: "On budget" },
          { id: "c3", label: "Operations", value: "$19,800", status: "-8.1% vs plan" },
        ],
      },
    ],
    contrastBand: {
      headline: "Built for teams that refuse manual busywork",
      subcopy:
        "Replace fragmented spreadsheets, delayed reimbursements, and brittle approval chains with one unified operating layer.",
      pillars: [
        { title: "Minutes to deploy", detail: "Connect your ledger and issue virtual controls in a single afternoon." },
        { title: "Programmable policies", detail: "Every card, transfer, and invoice follows the rules you define." },
        { title: "Audit-ready records", detail: "Every approval, receipt, and export is timestamped automatically." },
      ],
    },
    pricing: {
      title: "Transparent pricing that scales with your team",
      subtitle: "Start free and upgrade only when your organization needs advanced controls.",
      tiers: [
        {
          name: "Starter",
          monthlyPrice: "$0",
          annualPrice: "$0",
          description: "Core workflows and visibility for early teams.",
          features: ["Up to 10 team members", "Automated receipt capture", "Standard CSV exports"],
          cta: "Start for free",
          highlighted: false,
        },
        {
          name: "Plus",
          monthlyPrice: "$15",
          annualPrice: "$12",
          description: "Per user / month with multi-step approvals and ERP sync.",
          features: ["Unlimited approval workflows", "NetSuite & QuickBooks sync", "Custom role permissions", "Priority support"],
          cta: "Start 14-day trial",
          highlighted: true,
        },
        {
          name: "Enterprise",
          monthlyPrice: "Custom",
          annualPrice: "Custom",
          description: "Dedicated onboarding, SLA guarantees, and multi-entity controls.",
          features: ["Multi-entity consolidation", "SAML SSO & SCIM", "Dedicated solutions engineer"],
          cta: "Contact sales",
          highlighted: false,
        },
      ],
    },
    summary: "Built bespoke SaaS experience",
  };
}
