import { wcagContrast } from "culori";
import type { QualityCheckResult, SiteSpecV2, UINode } from "@/engine/schemas/siteV2";

const BANNED_PHRASES: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /\bunlock\b/gi, replacement: "access" },
  { pattern: /\bempower\b/gi, replacement: "equip" },
  { pattern: /\bgame-changing\b/gi, replacement: "practical" },
  { pattern: /\bstreamline\b/gi, replacement: "simplify" },
  { pattern: /\bleverage\b/gi, replacement: "use" },
  { pattern: /\bcutting-edge\b/gi, replacement: "modern" },
  { pattern: /\bseamless(?:ly)?\b/gi, replacement: "direct" },
  { pattern: /\bsupercharge\b/gi, replacement: "accelerate" },
  { pattern: /\ball-in-one\b/gi, replacement: "unified" },
  { pattern: /\brevolutionary\b/gi, replacement: "distinct" },
  { pattern: /\bai-powered\b/gi, replacement: "automated" },
  { pattern: /\bhandcrafted excellence\b/gi, replacement: "small-batch studio" },
  { pattern: /\bworld-class\b/gi, replacement: "reliable" },
  { pattern: /\bnext-gen(?:eration)?\b/gi, replacement: "modern" },
  { pattern: /\blorem ipsum\b/gi, replacement: "sample domain overview" },
];

export interface QualityAuditResult {
  spec: SiteSpecV2;
  issues: string[];
  checks: QualityCheckResult[];
  failedChecks: QualityCheckResult[];
  hasCriticalFailures: boolean;
  score: number;
}

export interface PlannedPageComposition {
  path: string;
  components: readonly string[];
}

const STRUCTURAL_COMPONENTS = new Set([
  "Stack",
  "Section",
  "Container",
  "Grid",
  "Split",
  "Cluster",
]);

function enforcePlannedComposition(
  spec: SiteSpecV2,
  plannedPages: readonly PlannedPageComposition[]
): { unexpected: string[]; missing: string[] } {
  const unexpected: string[] = [];
  const missing: string[] = [];

  for (const page of spec.pages) {
    const plan = plannedPages.find((planned) => planned.path === page.path);
    if (!plan) continue;

    const remaining = new Map<string, number>();
    for (const type of plan.components) {
      if (!STRUCTURAL_COMPONENTS.has(type)) {
        remaining.set(type, (remaining.get(type) ?? 0) + 1);
      }
    }

    const trim = (node: UINode): UINode | null => {
      const isStructural = STRUCTURAL_COMPONENTS.has(node.type);
      if (!isStructural) {
        const count = remaining.get(node.type) ?? 0;
        if (count === 0) {
          unexpected.push(`${node.type} on ${page.path}`);
          return null;
        }
        remaining.set(node.type, count - 1);
      }

      const children = node.children?.map(trim).filter((child): child is UINode => child !== null);
      return { ...node, children };
    };

    const children = (page.root.children ?? []).map(trim).filter((node): node is UINode => node !== null);
    page.root = { ...page.root, children };

    for (const [type, count] of remaining) {
      if (count > 0) missing.push(`${type} ×${count} on ${page.path}`);
    }
  }

  return { unexpected, missing };
}

function scrubBannedStrings(value: unknown, issues: string[]): unknown {
  if (typeof value === "string") {
    let out = value;
    for (const rule of BANNED_PHRASES) {
      if (rule.pattern.test(out)) {
        issues.push(`Replaced banned phrase (${rule.pattern.source})`);
        out = out.replace(rule.pattern, rule.replacement);
      }
    }
    return out;
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrubBannedStrings(item, issues));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = scrubBannedStrings(v, issues);
    }
    return out;
  }
  return value;
}

const KNOWN_REAL_BRAND_LOGOS = new Set([
  "greenhouse",
  "lever",
  "workable",
  "bamboohr",
  "ashby",
  "stripe",
  "shopify",
  "github",
  "vercel",
  "netlify",
  "figma",
  "adobe",
  "canva",
  "dribbble",
  "behance",
  "salesforce",
  "hubspot",
  "homeadvisor",
  "angi",
  "yelp",
  "bbb",
  "medium",
  "pinterest",
  "flickr",
  "soundcloud",
  "bereal",
]);

function scrubFabricatedTrustLogos(spec: SiteSpecV2, issues: string[]) {
  for (const page of spec.pages) {
    const walk = (nodes: typeof page.root.children) => {
      if (!nodes) return;
      for (const node of nodes) {
        if (node.type === "HeroStage" && Array.isArray(node.props.trustLogos)) {
          const logos = node.props.trustLogos as string[];
          const hasRealThirdParty = logos.some((l) =>
            KNOWN_REAL_BRAND_LOGOS.has(String(l).trim().toLowerCase())
          );
          if (hasRealThirdParty) {
            node.props.trustLogos = [];
            issues.push("Removed unverified third-party company logos from trustLogos");
          }
        }
        walk(node.children);
      }
    };
    walk(page.root.children);
  }
}

function collectNodes(node: UINode, out: UINode[] = []): UINode[] {
  out.push(node);
  if (node.children) {
    for (const c of node.children) collectNodes(c, out);
  }
  return out;
}

function enforceSinglePrimaryActionPerPage(spec: SiteSpecV2): { demotedCount: number } {
  let demotedCount = 0;
  for (const page of spec.pages) {
    const allNodes = collectNodes(page.root);
    const primaryButtons = allNodes.filter(
      (n) => n.type === "Button" && n.props.variant !== "secondary" && n.props.variant !== "tertiary"
    );
    // Keep at most 2 primary buttons per page (or 1 primary per cluster), demoting excess to secondary
    if (primaryButtons.length > 2) {
      for (let i = 2; i < primaryButtons.length; i++) {
        primaryButtons[i].props.variant = "secondary";
        demotedCount++;
      }
    }
  }
  return { demotedCount };
}

/**
 * Itemized Refactoring UI & Structural Quality Linter:
 * Evaluates 10 explicit checks instead of relying exclusively on a scalar score.
 */
export function lintAndCleanSiteSpec(
  spec: SiteSpecV2,
  plannedPages?: readonly PlannedPageComposition[]
): QualityAuditResult {
  const copyIssues: string[] = [];
  const { designContract, ...content } = structuredClone(spec);
  const cleaned = { ...scrubBannedStrings(content, copyIssues) as SiteSpecV2, designContract };
  scrubFabricatedTrustLogos(cleaned, copyIssues);
  const { demotedCount } = enforceSinglePrimaryActionPerPage(cleaned);
  const compositionAudit = plannedPages
    ? enforcePlannedComposition(cleaned, plannedPages)
    : { unexpected: [], missing: [] };

  const checks: QualityCheckResult[] = [];

  // 1. WCAG AA body ink contrast
  const textContrast = wcagContrast(cleaned.designDNA.text, cleaned.designDNA.canvas);
  const bodyContrastOk = typeof textContrast !== "number" || textContrast >= 4.5;
  checks.push({
    id: "contrast-body",
    principle: "Refactoring UI / Accessibility Contrast",
    passed: bodyContrastOk,
    severity: "error",
    detail: bodyContrastOk
      ? `Body ink contrast ${typeof textContrast === "number" ? textContrast.toFixed(2) : "n/a"}:1 (>= 4.5:1)`
      : `Low body contrast (${Number(textContrast).toFixed(2)}:1)`,
  });

  // 2. WCAG AA CTA button contrast
  const ctaContrast = wcagContrast(cleaned.designDNA.accentForeground, cleaned.designDNA.accent);
  const ctaContrastOk = typeof ctaContrast !== "number" || ctaContrast >= 4.5;
  checks.push({
    id: "contrast-cta",
    principle: "Refactoring UI / Primary CTA Legibility",
    passed: ctaContrastOk,
    severity: "error",
    detail: ctaContrastOk
      ? `CTA contrast ${typeof ctaContrast === "number" ? ctaContrast.toFixed(2) : "n/a"}:1 (>= 4.5:1)`
      : `Low CTA button contrast (${Number(ctaContrast).toFixed(2)}:1)`,
  });

  // 3. Avoid pure optical black on light background
  const isPureBlackOnLight =
    cleaned.designDNA.mode === "light" &&
    /^#0{3,6}$/i.test(cleaned.designDNA.text.trim());
  checks.push({
    id: "no-pure-black-ink",
    principle: "Refactoring UI / Tonal Ink Restraint",
    passed: !isPureBlackOnLight,
    severity: "warning",
    detail: isPureBlackOnLight
      ? "Uses harsh #000000 ink on light background instead of slate charcoal"
      : "Uses calibrated non-pure-black body ink",
  });

  // 4. Headline brevity & hierarchy
  let longHeadlineDetail: string | null = null;
  for (const page of cleaned.pages) {
    const hero = (page.root.children ?? []).find((c) => c.type === "HeroStage");
    if (hero && typeof hero.props.headline === "string") {
      const words = hero.props.headline.trim().split(/\s+/).length;
      if (words > 12) {
        longHeadlineDetail = `Hero headline exceeds recommended brevity (${words} words)`;
      }
    }
  }
  checks.push({
    id: "headline-brevity",
    principle: "Refactoring UI / Scannable Hierarchy",
    passed: longHeadlineDetail === null,
    severity: "warning",
    detail: longHeadlineDetail ?? "Hero headlines concise (<= 12 words)",
  });

  // 5. Action hierarchy (single dominant primary action)
  checks.push({
    id: "action-hierarchy",
    principle: "Refactoring UI / Clear Primary vs Secondary Actions",
    passed: demotedCount === 0,
    severity: "warning",
    detail:
      demotedCount > 0
        ? `Demoted ${demotedCount} competing primary button(s) to secondary`
        : "Action hierarchy balanced (at most 2 primary buttons per route)",
  });

  // 6. Section variety (no consecutive identical sections)
  const dupSections: string[] = [];
  for (const page of cleaned.pages) {
    const children = page.root.children ?? [];
    for (let i = 1; i < children.length; i++) {
      if (children[i].type === children[i - 1].type && children[i].type !== "Section") {
        dupSections.push(`Consecutive identical section ${children[i].type} on ${page.path}`);
      }
    }
    const signature = (node: UINode): string => JSON.stringify([
      node.type, node.layout, node.children?.map(signature),
    ]);
    const bands = children.filter((child) => child.type === "Section");
    if (bands.length >= 3 && new Set(bands.map(signature)).size === 1) {
      dupSections.push(`Every section repeats the same layout on ${page.path}`);
    }
  }
  checks.push({
    id: "no-consecutive-duplicate-sections",
    principle: "Refactoring UI / Purposeful Section Rhythm",
    passed: dupSections.length === 0,
    severity: "warning",
    detail: dupSections[0] ?? "No adjacent duplicate sections",
  });

  // 7. No empty pages or literal placeholder headings
  let structuralPlaceholderDetail: string | null = null;
  for (const page of cleaned.pages) {
    const kids = page.root.children ?? [];
    if (kids.length === 0) {
      structuralPlaceholderDetail = `Empty root tree on ${page.path}`;
      break;
    }
    const allNodes = collectNodes(page.root);
    const badHeading = allNodes.find(
      (n) => n.type === "Heading" && String(n.props.text ?? "").trim().toLowerCase() === "section"
    );
    if (badHeading) {
      structuralPlaceholderDetail = `Literal placeholder heading "Section" on ${page.path}`;
      break;
    }
  }
  checks.push({
    id: "no-empty-or-placeholder-blocks",
    principle: "Content-First Architecture",
    passed: structuralPlaceholderDetail === null,
    severity: "error",
    detail: structuralPlaceholderDetail ?? "All routes contain non-empty domain blocks",
  });

  // 8. Single-page intent contract fidelity
  const singlePageViolation =
    Boolean(cleaned.intentContract?.singlePageOnly) && cleaned.pages.length > 1;
  checks.push({
    id: "single-page-honored",
    principle: "Intent Contract Restraint",
    passed: !singlePageViolation,
    severity: "error",
    detail: singlePageViolation
      ? `singlePageOnly requested but generated ${cleaned.pages.length} pages`
      : "Route count matches user intent contract",
  });

  // 9. Workspace surfaces open on real operational records, not HeroStage
  let workspaceViolation: string | null = null;
  if (cleaned.surfaceMode === "workspace") {
    const home = cleaned.pages.find((p) => p.path === "/") ?? cleaned.pages[0];
    const allHomeNodes = home ? collectNodes(home.root) : [];
    const hasHero = allHomeNodes.some((n) => n.type === "HeroStage");
    const hasTaskSurface = allHomeNodes.some(
      (n) =>
        n.type === "DataTableCrud" ||
        n.type === "KanbanBoard" ||
        n.type === "ScheduleTimeline" ||
        n.type === "MetricStrip"
    );
    if (hasHero || !hasTaskSurface) {
      workspaceViolation = hasHero
        ? "Workspace homepage contains SaaS HeroStage"
        : "Workspace homepage missing operational task component";
    }
  }
  checks.push({
    id: "workspace-task-immediate",
    principle: "Surface-Appropriate Opening",
    passed: workspaceViolation === null,
    severity: "error",
    detail: workspaceViolation ?? "Opening route fits operational/interactive surface",
  });

  // 10. Anti-slop & fabricated social-proof check
  checks.push({
    id: "anti-slop-copy-and-logos",
    principle: "Originality & Grounded Copy",
    passed: copyIssues.length === 0,
    severity: "warning",
    detail:
      copyIssues.length > 0
        ? `${copyIssues.length} copy/logo sanitization fix(es) applied`
        : "Zero cliché filler or unverified third-party logos",
  });

  checks.push({
    id: "no-unplanned-components",
    principle: "Planned Composition Integrity",
    passed: compositionAudit.unexpected.length === 0,
    severity: "warning",
    detail: compositionAudit.unexpected.length
      ? `Removed unplanned components: ${compositionAudit.unexpected.join(", ")}`
      : "Rendered component types follow the page plan",
  });

  checks.push({
    id: "planned-components-present",
    principle: "Required Page Capabilities",
    passed: compositionAudit.missing.length === 0,
    severity: "error",
    detail: compositionAudit.missing.length
      ? `Missing planned components: ${compositionAudit.missing.join(", ")}`
      : "All planned components are present",
  });

  const failedChecks = checks.filter((c) => !c.passed);
  const hasCriticalFailures = failedChecks.some((c) => c.severity === "error");
  const issues = [
    ...copyIssues,
    ...dupSections,
    ...(longHeadlineDetail ? [longHeadlineDetail] : []),
    ...(structuralPlaceholderDetail ? [structuralPlaceholderDetail] : []),
    ...(workspaceViolation ? [workspaceViolation] : []),
    ...(singlePageViolation ? [`singlePageOnly violated (${cleaned.pages.length} pages)`] : []),
    ...compositionAudit.unexpected.map((entry) => `Removed unplanned component ${entry}`),
    ...compositionAudit.missing.map((entry) => `Missing planned component ${entry}`),
    ...(!bodyContrastOk ? [`Low body contrast`] : []),
    ...(!ctaContrastOk ? [`Low CTA contrast`] : []),
  ];

  const penalty = failedChecks.reduce((acc, c) => acc + (c.severity === "error" ? 0.8 : 0.25), 0);
  const score = Number(Math.max(1.5, 5.0 - penalty).toFixed(2));

  return { spec: cleaned, issues, checks, failedChecks, hasCriticalFailures, score };
}

export function shouldDiscardAndRetry(audit: QualityAuditResult, fallbackUsed: boolean): boolean {
  if (fallbackUsed || audit.hasCriticalFailures) return true;
  return audit.failedChecks.length >= 3;
}
