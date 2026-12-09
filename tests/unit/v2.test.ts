import { unzipSync, strFromU8 } from "fflate";
import { wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import {
  ART_DIRECTIONS,
  buildDnaFromArtDirection,
  clearFingerprintsForTests,
  selectArtDirection,
} from "@/engine/design/artDirections";
import { buildVerifiedDesignContract, listReferenceCards, selectSingleReferenceCard } from "@/engine/design/contract";
import { contrastRatioHex, ensureReadableDesignDNA, dnaFromPreset } from "@/engine/design/dna";
import { applyV2Patch } from "@/engine/editing/patchEngine";
import { buildExportFiles, buildExportZip, sanitizeSpecForExport } from "@/engine/export/projectExporter";
import {
  ALL_FIXTURES,
  FINTECH_TREASURY_FIXTURE,
  HOMECARE_SCHEDULER_FIXTURE,
  localizeFixtureToBrand,
  pickDomainFixtureForPrompt,
  SPEND_MANAGEMENT_FIXTURE,
  SAAS_PLATFORM_FIXTURE,
} from "@/engine/generation/fixtures";
import { lintAndCleanSiteSpec, shouldDiscardAndRetry } from "@/engine/generation/qualityLinter";
import { normalizePlanForRequest } from "@/engine/generation/planGuardrails";
import { composeProductOpening } from "@/engine/generation/productOpening";
import { siteAnchorAliases } from "@/engine/rendering/siteAnchors";
import { chromeTargets, fieldTarget } from "@/engine/editing/editTargets";
import { exactTextEdit } from "@/engine/editing/explicitEdit";
import { buildStage1PlannerPrompt, buildStage2DatasetsPrompt, buildStage2PagesPrompt } from "@/engine/prompts/v2Prompts";
import { synthesizeSeededDatasets } from "@/engine/generation/seededData";
import {
  checkDailySpendBudget,
  checkVisitorRateLimit,
  getCachedGeneration,
  recordDailySpend,
  resetGuardrailsForTests,
  setCachedGeneration,
} from "@/engine/guardrails";
import { extractSafeJson, stripNulls } from "@/engine/providers/nim";
import {
  MAX_TREE_DEPTH,
  normalizeRoutePath,
  siteSpecV2Schema,
  v1ToV2Adapter,
  validateTreeIntegrity,
  type UINode,
} from "@/engine/schemas/siteV2";
import { generateFallbackSite } from "@/lib/siteGenerator";

describe("Becomes V2 schemas, trees, contrast & adapters", () => {
  it("replaces one nested field and rejects edits to siblings or site-wide changes", () => {
    const spec = structuredClone(SAAS_PLATFORM_FIXTURE);
    spec.pages[0].root.children = [{
      id: "container", type: "Section", props: {},
      children: [
        { id: "exhibit", type: "ProductMockupStage", props: { demoViews: [{ title: "Before", label: "Review" }] } },
        { id: "button", type: "Button", props: { label: "Continue", path: "/" } },
      ],
    }];
    const pagePath = spec.pages[0].path;
    const targetId = fieldTarget("exhibit", "demoViews.0.title");
    const exact = exactTextEdit(spec, pagePath, targetId, 'Change the wording to "After"');
    expect(exact).toBeTruthy();
    const edited = applyV2Patch(spec, exact!, { pagePath, targetId });
    expect(edited.error).toBeUndefined();
    expect(edited.nextSpec.pages[0].root.children?.[0].children?.[0].props.demoViews)
      .toEqual([{ title: "After", label: "Review" }]);
    const rejected = applyV2Patch(spec, {
      summary: "Out of scope", operations: [...exact!.operations, { op: "updateProps", nodeId: "button", props: { label: "Changed" } }],
    }, { pagePath, targetId });
    expect(rejected.error).toBeTruthy();
    expect(rejected.nextSpec).toBe(spec);
    expect(applyV2Patch(spec, { summary: "Rebuild", operations: [{ op: "fullRegenerate" }] }, { pagePath, targetId }).error).toBeTruthy();
  });

  it("scopes logo and navigation item edits to separate header fields", () => {
    const spec = structuredClone(SAAS_PLATFORM_FIXTURE);
    const pagePath = spec.pages[0].path;
    const targetId = chromeTargets.logo;
    const exact = exactTextEdit(spec, pagePath, targetId, 'Use "PW"');
    const changed = applyV2Patch(spec, exact!, { pagePath, targetId });
    expect(changed.nextSpec.navigation.logo).toEqual({ mark: "monogram", text: "PW" });
    expect(changed.nextSpec.navigation.items).toEqual(spec.navigation.items);
    expect(changed.nextSpec.brandName).toBe(spec.brandName);
    const id = spec.navigation.items[0].id;
    const renamed = applyV2Patch(changed.nextSpec, {
      summary: "Renamed the link", operations: [{ op: "updateNavItem", id, label: "Product overview" }],
    }, { pagePath, targetId: "@nav:" + id });
    expect(renamed.nextSpec.navigation.items[0]).toEqual({ ...spec.navigation.items[0], label: "Product overview" });
    expect(renamed.nextSpec.navigation.logo).toEqual(changed.nextSpec.navigation.logo);
  });
  it("recovers common section and product anchors in an exported draft", () => {
    const fixture = structuredClone(SAAS_PLATFORM_FIXTURE);
    fixture.pages[0].root.children = [
      { id: "home-section-how-it-works", type: "Section", props: {} },
      { id: "transfer-demo", type: "ProductMockupStage", props: {} },
      { id: "inquiry-form", type: "ContactForm", props: {} },
    ];
    const [section, preview, contact] = fixture.pages[0].root.children;
    expect(siteAnchorAliases(section)).toBe("how-it-works");
    expect(siteAnchorAliases(preview)?.split(" ")).toContain("preview");
    expect(siteAnchorAliases(contact)?.split(" ")).toContain("request-demo");

    const files = buildExportFiles(fixture);
    const exported = JSON.parse(files["src/spec.json"]);
    expect(exported.pages[0].root.children[0].anchorAliases).toBe("how-it-works");
    expect(files["src/components/SiteRenderer.tsx"]).toContain('node.type === "ContactForm"');
  });
  it("moves an opening product exhibit out of a narrow copy stack", () => {
    const page = SAAS_PLATFORM_FIXTURE.pages[0];
    const preview: UINode = { id: "product-view", type: "ProductMockupStage", props: { presentation: "hero" } };
    const title: UINode = { id: "title", type: "Heading", props: { role: "display", text: "Route each transfer" } };
    const intro: UINode = {
      id: "intro",
      type: "Section",
      props: {},
      children: [{ id: "intro-copy", type: "Stack", props: { layout: { maxWidth: "narrow" } }, children: [title, preview] }],
    };
    const result = composeProductOpening({ ...page, path: "/", surfaceType: "marketing", root: { ...page.root, children: [intro] } }, "ParcelOps", "connections");
    const [copy, exhibit] = result.root.children?.[0]?.children ?? [];
    expect(copy?.children).toEqual([title]);
    expect(exhibit?.props.exhibit).toBe("connections");
  });
  it("localizes fallback fixtures completely to target brand without leaks", () => {
    const localized = localizeFixtureToBrand(
      SAAS_PLATFORM_FIXTURE,
      "Ramp",
      "Control corporate spend in real time."
    );
    const jsonText = JSON.stringify(localized);
    expect(localized.brandName).toBe("Ramp");
    expect(jsonText).not.toContain("ParcelOps");
    expect(jsonText).toContain("Ramp");
  });

  it("validates all canonical domain fixtures cleanly", () => {
    for (const fixture of ALL_FIXTURES) {
      const parsed = siteSpecV2Schema.safeParse(fixture);
      expect(parsed.success, `Fixture ${fixture.brandName} failed schema`).toBe(true);
      const treeErrors = validateTreeIntegrity(fixture.pages);
      expect(treeErrors).toEqual([]);
    }
  });

  it("normalizes routes consistently", () => {
    expect(normalizeRoutePath("")).toBe("/");
    expect(normalizeRoutePath("/")).toBe("/");
    expect(normalizeRoutePath("pricing/")).toBe("/pricing");
    expect(normalizeRoutePath("/App?foo=1#bar")).toBe("/app");
  });

  it("rejects duplicate node IDs and over-deep recursion trees", () => {
    const deep: UINode = { id: "leaf", type: "MetricStrip", props: {} };
    let cursor: UINode = deep;
    for (let i = 0; i <= MAX_TREE_DEPTH + 1; i++) {
      cursor = { id: `wrap-${i}`, type: "Stack", props: {}, children: [cursor] };
    }
    const errors = validateTreeIntegrity([
      {
        id: "p1",
        path: "/",
        title: "Home",
        surfaceType: "marketing",
        root: cursor,
      },
    ]);
    expect(errors.some((e) => e.includes("exceeds max node depth"))).toBe(true);

    const dupErrors = validateTreeIntegrity([
      {
        id: "p2",
        path: "/",
        title: "Home",
        surfaceType: "marketing",
        root: {
          id: "same-id",
          type: "Stack",
          props: {},
          children: [{ id: "same-id", type: "Footer", props: { brandName: "X", tagline: "Y" } }],
        },
      },
    ]);
    expect(dupErrors.some((e) => e.includes("Duplicate node id"))).toBe(true);
  });

  it("adapts legacy V1 specs cleanly to valid multi-page V2 specs", () => {
    const v1 = generateFallbackSite("Build an ecommerce ceramics shop");
    const v2 = v1ToV2Adapter(v1);
    expect(v2.version).toBe("2.0");
    expect(siteSpecV2Schema.safeParse(v2).success).toBe(true);
    expect(v2.pages.length).toBeGreaterThanOrEqual(1);
    expect(validateTreeIntegrity(v2.pages)).toEqual([]);
  });

  it("enforces contrast guardrails when canvas & text collide", () => {
    const broken = dnaFromPreset("cobalt-sky", {
      mode: "light",
      canvas: "oklch(20% 0.01 250)",
      text: "oklch(22% 0.01 250)",
    });
    const repaired = ensureReadableDesignDNA(broken);
    expect(repaired.canvas).not.toBe("oklch(20% 0.01 250)");
    expect(contrastRatioHex("#111827", "#ffffff")!).toBeGreaterThan(10);
  });

  it("extracts JSON safely from fenced/reasoning output and strips nulls", () => {
    const raw = `<think>reasoning here</think>\n\`\`\`json\n{"a": 1, "b": null, "c": [1, null, 2,],}\n\`\`\``;
    const parsed = extractSafeJson(raw);
    expect(parsed).toEqual({ a: 1, b: null, c: [1, null, 2] });
    expect(stripNulls(parsed)).toEqual({ a: 1, c: [1, 2] });
  });

  it("applies scoped patches immutably with revision bumps and dark/light switching", () => {
    const patched = applyV2Patch(SAAS_PLATFORM_FIXTURE, {
      summary: "Update hero headline & switch to dark",
      operations: [
        {
          op: "updateProps",
          pagePath: "/",
          nodeId: "hero-main",
          props: { headline: "Cut fulfillment handoff time" },
        },
        {
          op: "updateDNA",
          dna: { mode: "dark" },
        },
      ],
    });
    expect(patched.error).toBeUndefined();
    expect(patched.nextSpec.revision).toBe(SAAS_PLATFORM_FIXTURE.revision + 1);
    expect(patched.nextSpec.designDNA.mode).toBe("dark");
    const updatedHero = patched.nextSpec.pages[0].root.children?.[0];
    expect(updatedHero?.props.headline).toBe("Cut fulfillment handoff time");
    // Original fixture untouched
    expect(SAAS_PLATFORM_FIXTURE.designDNA.mode).toBe("light");
  });

  it("builds valid secret-free Next.js source ZIP archives", () => {
    const withDiag = {
      ...HOMECARE_SCHEDULER_FIXTURE,
      diagnostics: {
        requestId: "req-1",
        provider: "nvidia-nim",
        model: "nvidia/nemotron-3-ultra-550b-a55b",
        stageLatenciesMs: { stage1: 420 },
        repairs: [],
        fallbackUsed: false,
      },
    };
    const sanitized = sanitizeSpecForExport(withDiag);
    expect(sanitized.diagnostics).toBeUndefined();

    const files = buildExportFiles(withDiag);
    expect(Object.keys(files)).toContain("package.json");
    expect(Object.keys(files)).toContain("src/spec.json");
    expect(Object.keys(files)).toContain("src/components/SiteRenderer.tsx");
    expect(files["src/spec.json"]).not.toContain("nvidia-nim");
    expect(files["src/spec.json"]).not.toContain("NVIDIA_API_KEY");

    const zipBytes = buildExportZip(withDiag);
    const extracted = unzipSync(zipBytes);
    expect(Object.keys(extracted)).toContain("package.json");
    const pkg = JSON.parse(strFromU8(extracted["package.json"]));
    expect(pkg.name).toBe("visitly-care");
  });

  it("derives 10 WCAG AA art directions via culori with anti-repeat selection", () => {
    expect(ART_DIRECTIONS).toHaveLength(10);
    for (const dir of ART_DIRECTIONS) {
      const dna = buildDnaFromArtDirection(dir);
      expect(wcagContrast(dna.text, dna.canvas)).toBeGreaterThanOrEqual(4.5);
      expect(wcagContrast(dna.accentForeground, dna.accent)).toBeGreaterThanOrEqual(4.5);
    }

    clearFingerprintsForTests();
    const first = selectArtDirection("Expense cards and bill pay for small businesses", "hybrid", 0);
    const second = selectArtDirection("Expense cards and bill pay for small businesses", "hybrid", 1);
    expect(first.id).not.toBe(second.id);
  });

  it("generates reproducible domain datasets and scrubs AI cliché phrases cleanly", () => {
    const ds1 = synthesizeSeededDatasets("seed-abc", {
      entityNoun: "Dispatch",
      categories: ["Pipe", "Drain"],
      statuses: ["Active", "Done"],
      unitPrefix: "$",
      metricLabels: ["Active Jobs", "Total Revenue", "SLA", "Done"],
      tasks: ["Valve inspection"],
    }, { includeSchedule: true });
    const ds2 = synthesizeSeededDatasets("seed-abc", {
      entityNoun: "Dispatch",
      categories: ["Pipe", "Drain"],
      statuses: ["Active", "Done"],
      unitPrefix: "$",
      metricLabels: ["Active Jobs", "Total Revenue", "SLA", "Done"],
      tasks: ["Valve inspection"],
    }, { includeSchedule: true });
    expect(ds1.records).toEqual(ds2.records);
    expect(ds1.scheduleSlots.length).toBe(6);

    const dirtySpec = structuredClone(SAAS_PLATFORM_FIXTURE);
    dirtySpec.pages[0].root.children![0].props.headline = "Supercharge and unlock seamless workflows";
    const audited = lintAndCleanSiteSpec(dirtySpec);
    expect(audited.spec.pages[0].root.children![0].props.headline).not.toMatch(/supercharge|unlock|seamless/i);
    expect(audited.issues.length).toBeGreaterThanOrEqual(3);
  });

  it("enforces visitor rate limits, prompt caching, and daily spend caps", () => {
    resetGuardrailsForTests();
    expect(checkVisitorRateLimit("1.2.3.4", 2).allowed).toBe(true);
    expect(checkVisitorRateLimit("1.2.3.4", 2).allowed).toBe(true);
    expect(checkVisitorRateLimit("1.2.3.4", 2).allowed).toBe(false);

    setCachedGeneration("Plumbing Dispatch App", HOMECARE_SCHEDULER_FIXTURE, "plumbing truck");
    const cached = getCachedGeneration("  plumbing   dispatch app ");
    expect(cached?.spec.brandName).toBe("Visitly Care");

    process.env.DAILY_SPEND_CAP_USD = "0.10";
    expect(checkDailySpendBudget().allowed).toBe(true);
    recordDailySpend(0.15);
    expect(checkDailySpendBudget().allowed).toBe(false);
    delete process.env.DAILY_SPEND_CAP_USD;
  });

  it("verifies DesignContract contrast, scrubs fabricated real logos, and validates Creative Path schemas", () => {
    const verified = buildVerifiedDesignContract(ART_DIRECTIONS[0], {
      direction: "Quiet editorial calculation",
      signature: "Split meal share estimator",
      palette: {
        mode: "light",
        canvas: "#FFFFFF",
        surface: "#FFFFFF",
        surfaceAlt: "#F5F5F7",
        text: "#CCCCCC", // Intentionally low contrast — must be repaired >= 7:1
        muted: "#DDDDDD", // Intentionally low contrast — must be repaired >= 4.7:1
        border: "#E5E7EB",
        borderStrong: "#CBD5E1",
        accent: "#FACC15", // Bright yellow accent — accentText must flip to dark ink >= 4.7:1
        accentText: "#FFFFFF",
        accentSoft: "#FEF9C3",
        focus: "#FACC15",
      },
    });
    expect(wcagContrast(verified.contract.palette.text, verified.contract.palette.canvas)).toBeGreaterThanOrEqual(7);
    expect(wcagContrast(verified.contract.palette.muted, verified.contract.palette.surfaceAlt)).toBeGreaterThanOrEqual(4.7);
    expect(wcagContrast(verified.contract.palette.accentText, verified.contract.palette.accent)).toBeGreaterThanOrEqual(4.7);

    // Scrubs fabricated third-party logos in HeroStage
    const dirtyLogos = structuredClone(SAAS_PLATFORM_FIXTURE);
    const heroNode = dirtyLogos.pages[0].root.children!.find((n) => n.type === "HeroStage");
    heroNode!.props.trustLogos = ["Greenhouse", "Lever", "Stripe"];
    const auditedLogos = lintAndCleanSiteSpec(dirtyLogos);
    const cleanedHero = auditedLogos.spec.pages[0].root.children!.find((n) => n.type === "HeroStage");
    expect(cleanedHero?.props.trustLogos).toEqual([]);

    // Creative path schema & ZIP export support semantic primitives
    const creativeSpec = {
      ...structuredClone(SAAS_PLATFORM_FIXTURE),
      surfaceMode: "interactive" as const,
      compositionPath: "creative" as const,
      pages: [
        {
          id: "calc-home",
          path: "/",
          title: "Meal Split",
          surfaceType: "interactive" as const,
          root: {
            id: "calc-root",
            type: "Stack" as const,
            props: {},
            children: [
              {
                id: "calc-container",
                type: "Container" as const,
                props: {},
                layout: { maxWidth: "narrow" as const },
                children: [
                  { id: "h1", type: "Heading" as const, props: { text: "Split dinner in seconds", role: "display" } },
                  { id: "ctrl", type: "InteractiveControl" as const, props: { controlKind: "calculator", title: "Shared Meal" } },
                ],
              },
            ],
          },
        },
      ],
    };
    const parsedCreative = siteSpecV2Schema.safeParse(creativeSpec);
    expect(parsedCreative.success).toBe(true);
    const exportedFiles = buildExportFiles(creativeSpec);
    expect(exportedFiles["src/components/SiteRenderer.tsx"]).toContain("InteractiveControl");
  });

  it("enforces Refactoring UI rules, curated reference lookup & itemized discard criteria", () => {
    // 1. Curated reference library returns single tailored card per surface
    expect(listReferenceCards().length).toBe(7);
    expect(selectSingleReferenceCard("interactive", "meal split calculator").id).toBe("refactoring-ui-utility");
    expect(selectSingleReferenceCard("interactive", "forgotten sounds museum exhibit").id).toBe("haven-softwarehouse-editorial");
    expect(selectSingleReferenceCard("commerce", "ceramic homeware store").id).toBe("tactile-commerce-editorial");
    expect(selectSingleReferenceCard("hybrid", "corporate spend management and cards").id).toBe("palio-finance-marketing");

    // 2. Softens harsh optical #000000 black ink on light background
    const pureBlackCheck = buildVerifiedDesignContract(ART_DIRECTIONS[0], {
      palette: { mode: "light", canvas: "#FFFFFF", text: "#000000" },
    });
    expect(pureBlackCheck.contract.palette.text.toLowerCase()).not.toBe("#000000");
    const wrongModeCheck = buildVerifiedDesignContract(ART_DIRECTIONS[0], {
      palette: { mode: "dark", canvas: "#080B12", text: "#FFFFFF", accent: "#1E40AF" },
    });
    expect(wrongModeCheck.contract.palette.mode).toBe(ART_DIRECTIONS[0].mode);
    expect(wrongModeCheck.contract.palette.canvas).not.toBe("#080B12");

    // 3. Itemized 10-check linter demotes excessive primary buttons & flags critical failures
    const noisyActions = structuredClone(SAAS_PLATFORM_FIXTURE);
    noisyActions.pages[0].root.children = [
      { id: "b1", type: "Button", props: { label: "Primary 1", path: "/" } },
      { id: "b2", type: "Button", props: { label: "Primary 2", path: "/" } },
      { id: "b3", type: "Button", props: { label: "Primary 3", path: "/" } },
    ];
    const noisyAudit = lintAndCleanSiteSpec(noisyActions);
    expect(noisyAudit.checks.length).toBe(12);
    expect(noisyActions.pages[0].root.children![2].props.variant).not.toBe("secondary");
    expect(noisyAudit.spec.pages[0].root.children![2].props.variant).toBe("secondary");
    expect(noisyAudit.failedChecks.some((c) => c.id === "action-hierarchy")).toBe(true);

    // 4. Discard & retry triggers on singlePageOnly violation or fallback
    const badSinglePage = {
      ...structuredClone(SAAS_PLATFORM_FIXTURE),
      intentContract: {
        primaryJob: "Split a bill",
        surface: "interactive" as const,
        compositionPath: "creative" as const,
        singlePageOnly: true,
        requiredCapabilities: ["Calculate"],
      },
    };
    const singleAudit = lintAndCleanSiteSpec(badSinglePage);
    expect(singleAudit.hasCriticalFailures).toBe(true);
    expect(shouldDiscardAndRetry(singleAudit, false)).toBe(true);
  });

  it("keeps spend-management fallback distinct from treasury API demos", () => {
    expect(pickDomainFixtureForPrompt("Corporate spend management with employee cards and receipt matching").siteId)
      .toBe(SPEND_MANAGEMENT_FIXTURE.siteId);
    expect(pickDomainFixtureForPrompt("Treasury API for automated multi-currency cash sweeps").siteId)
      .toBe(FINTECH_TREASURY_FIXTURE.siteId);
    expect(SPEND_MANAGEMENT_FIXTURE.pages[0].root.children?.map((node) => node.type))
      .toEqual(["HeroStage", "FeatureBento", "Footer"]);
    expect(SPEND_MANAGEMENT_FIXTURE.designDNA.mode).toBe("light");
    expect(SPEND_MANAGEMENT_FIXTURE.designDNA.heroStyle).toBe("centered-beam");
    expect(SPEND_MANAGEMENT_FIXTURE.designDNA.backgroundStyle).toBe("hairline-grid");
  });

  it("removes fast-path components outside the page plan and reports missing planned components", () => {
    const offPlan = structuredClone(SAAS_PLATFORM_FIXTURE);
    const home = offPlan.pages.find((page) => page.path === "/")!;
    home.root.children!.push({
      id: "unrequested-calculator",
      type: "InteractiveControl",
      props: {
        controlKind: "calculator",
        title: "Shared Meal Split",
        subtitle: "Unrelated to endpoint tracing.",
      },
    });

    const plannedComponents = SAAS_PLATFORM_FIXTURE.pages
      .find((page) => page.path === "/")!
      .root.children!.map((node) => node.type);
    const aligned = lintAndCleanSiteSpec(offPlan, [
      { path: "/", components: plannedComponents },
    ]);

    expect(aligned.spec.pages.find((page) => page.path === "/")!.root.children)
      .not.toContainEqual(expect.objectContaining({ id: "unrequested-calculator" }));
    expect(aligned.checks.find((check) => check.id === "no-unplanned-components")?.detail)
      .toContain("InteractiveControl on /");
    expect(aligned.checks.find((check) => check.id === "planned-components-present")?.passed)
      .toBe(true);

    const missingPlanned = lintAndCleanSiteSpec(structuredClone(SAAS_PLATFORM_FIXTURE), [
      { path: "/", components: [...plannedComponents, "FaqAccordion"] },
    ]);
    expect(missingPlanned.hasCriticalFailures).toBe(true);
    expect(missingPlanned.checks.find((check) => check.id === "planned-components-present")?.detail)
      .toContain("FaqAccordion ×1 on /");
  });

  it("keeps an explicit SaaS landing request on a marketing-plus-workspace fast path", () => {
    const plan = {
      brandName: "Tracepoint",
      tagline: "Find slow API endpoints before they hit production.",
      surfaceMode: "marketing" as const,
      compositionPath: "creative" as const,
      singlePageOnly: true,
      presetId: "cobalt-sky" as const,
      heroStyle: "centered-beam" as const,
      displayFont: "geist" as const,
      radiusStyle: "soft" as const,
      backgroundStyle: "solid" as const,
      visualConcept: "A calm technical trace inspection workspace.",
      referenceIds: [],
      domainEntityNoun: "Traces",
      imageQuery: "",
      pages: [
        {
          id: "home",
          path: "/",
          title: "Overview",
          surfaceType: "marketing" as const,
          components: ["ComparisonBlock", "MetricStrip", "DataTableCrud", "InteractiveControl"],
        },
      ],
    };

    const normalized = normalizePlanForRequest(
      "Product-led SaaS landing page for engineering teams to trace slow API endpoints",
      plan
    );

    expect(normalized.surfaceMode).toBe("hybrid");
    expect(normalized.compositionPath).toBe("fast");
    expect(normalized.singlePageOnly).toBe(false);
    expect(normalized.pages[0].components).toContain("HeroStage");
    expect(normalized.pages[0].components).not.toContain("ComparisonBlock");
    expect(normalized.pages[0].components).toContain("FeatureBento");

    const noComparisonPlan = structuredClone(plan);
    const noComparison = normalizePlanForRequest(
      "Product-led SaaS landing page; do not add a comparison section",
      noComparisonPlan
    );
    expect(noComparison.pages[0].components).not.toContain("ComparisonBlock");
    expect(normalized.pages[0].components).not.toContain("DataTableCrud");
    expect(normalized.pages[0].components).not.toContain("InteractiveControl");
    expect(normalized.pages[1]).toMatchObject({
      path: "/app",
      surfaceType: "workspace",
      components: ["MetricStrip", "DataTableCrud"],
    });

    const editorialStyle = normalizePlanForRequest(
      "Product-led SaaS landing page for API performance tracing teams, with an editorial white-and-ink visual system",
      plan
    );
    expect(editorialStyle.compositionPath).toBe("fast");
    expect(editorialStyle.pages[0].components).not.toContain("MetricStrip");

    const focusedPlan = structuredClone(plan);
    focusedPlan.pages[0].components = ["HeroStage"];
    const focusedMarketing = normalizePlanForRequest(
      "SaaS landing page for a developer tool",
      focusedPlan
    );
    expect(focusedMarketing.pages[0].components).toEqual([
      "HeroStage",
      "FeatureBento",
      "Footer",
    ]);
    expect(buildStage2PagesPrompt("SaaS landing page for a developer tool", focusedMarketing).system)
      .toContain("never repeat or lightly rephrase the headline");
    expect(buildStage1PlannerPrompt("SaaS landing page for corporate cards and receipt matching").system)
      .toContain("Build a section recipe for this product");
    expect(buildStage2DatasetsPrompt("SaaS landing page for corporate cards and receipt matching", focusedMarketing).system)
      .toContain("Never repeat the stock merchants");

    const creative = normalizePlanForRequest(
      "An unconventional editorial website for a SaaS product",
      plan
    );
    expect(creative.compositionPath).toBe("creative");
  });
});
