import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SAAS_PLATFORM_FIXTURE, HOMECARE_SCHEDULER_FIXTURE } from "@/engine/generation/fixtures";
import { generateSiteV2 } from "@/engine/generation/orchestrator";
import type { Stage1Plan } from "@/engine/prompts/v2Prompts";
import type { ProviderName } from "@/engine/providers/router";

function loadDotEnv() {
  const envPath = path.resolve(".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const FIXED_SAAS_PLAN: Stage1Plan = {
  brandName: "Spanline",
  tagline: "Pinpoint slow API handlers across every service deploy.",
  surfaceMode: "hybrid",
  compositionPath: "fast",
  singlePageOnly: false,
  intentContract: {
    primaryJob: "Inspect API endpoint latency regressions and inspect trace records",
    surface: "hybrid",
    compositionPath: "fast",
    singlePageOnly: false,
    requiredCapabilities: ["Latency trace overview", "Live trace table"],
  },
  designContract: {
    direction: "Precision architectural engineering tool with faint canvas grid",
    signature: "Endpoint trace table inside matte frame",
    palette: {
      mode: "light",
      canvas: "#FAFAFB",
      surface: "#FFFFFF",
      surfaceAlt: "#F2F4F7",
      text: "#0F172A",
      muted: "#475569",
      border: "#E2E8F0",
      borderStrong: "#CBD5E1",
      accent: "#1D4ED8",
      accentText: "#FFFFFF",
      accentSoft: "#EFF6FF",
      focus: "#1D4ED8",
    },
    fonts: { display: "geist", body: "dm-sans", mono: "jetbrains-mono" },
  },
  presetId: "cobalt-sky",
  heroStyle: "centered-beam",
  displayFont: "geist",
  radiusStyle: "soft",
  backgroundStyle: "hairline-grid",
  visualConcept: "Crisp architectural grid above restrained data blocks",
  referenceIds: ["dub-marketing"],
  domainEntityNoun: "Traces",
  imageQuery: "Clean server monitoring engineering desk",
  pages: [
    {
      id: "home",
      path: "/",
      title: "Overview",
      surfaceType: "marketing",
      components: ["HeroStage", "FeatureBento", "ComparisonBlock", "CtaBand", "Footer"],
    },
    {
      id: "app",
      path: "/app",
      title: "Live Traces",
      surfaceType: "workspace",
      components: ["MetricStrip", "DataTableCrud"],
    },
  ],
};

describe("Controlled Model & Visual-First Experiments", () => {
  it("Experiment G: compares NIM vs Groq vs Gemini under identical DesignContract & datasets", async () => {
    const providers: ProviderName[] = ["nvidia-nim", "groq", "gemini"];
    const results: Array<Record<string, unknown>> = [];

    for (const provider of providers) {
      const t0 = Date.now();
      const out = await generateSiteV2({
        prompt: "Product-led SaaS landing page for engineering teams to trace slow API endpoints",
        requestId: `bench-g-${provider}`,
        variationSeed: 42,
        preferredProviderOrder: [provider],
        fixedPlan: FIXED_SAAS_PLAN,
        fixedDatasets: SAAS_PLATFORM_FIXTURE.datasets,
        maxAlternatives: 0,
      });
      const checks = out.spec.diagnostics?.qualityChecks ?? [];
      const failedChecks = checks.filter((c) => !c.passed).map((c) => ({ id: c.id, severity: c.severity, detail: c.detail }));
      results.push({
        requestedProvider: provider,
        actualProvider: out.spec.diagnostics?.provider,
        model: out.spec.diagnostics?.model,
        wallMs: Date.now() - t0,
        stage2PagesMs: out.spec.diagnostics?.stageLatenciesMs?.stage2Pages,
        fallbackUsed: out.spec.diagnostics?.fallbackUsed ?? false,
        degradedReason: out.spec.diagnostics?.degradedReason,
        checksPassed: checks.filter((c) => c.passed).length,
        checksTotal: checks.length,
        failedChecks,
        pageCount: out.spec.pages.length,
        pages: out.spec.pages.map((p) => ({ path: p.path, childTypes: (p.root.children ?? []).map((n) => n.type) })),
      });
    }

    fs.writeFileSync("docs/experiment-g-models.json", JSON.stringify(results, null, 2));
    expect(results.length).toBe(3);
  });

  it("Experiment H: evaluates optional visual-first vs text-only generation latency and checks", async () => {
    const fixedCrmPlan: Stage1Plan = {
      brandName: "Rosterly",
      tagline: "Track engineering candidates cleanly across hiring stages.",
      surfaceMode: "workspace",
      compositionPath: "fast",
      singlePageOnly: false,
      intentContract: {
        primaryJob: "Search and filter candidates and edit candidate details",
        surface: "workspace",
        compositionPath: "fast",
        singlePageOnly: false,
        requiredCapabilities: ["Search filter", "Details drawer"],
      },
      designContract: FIXED_SAAS_PLAN.designContract,
      presetId: "cobalt-sky",
      heroStyle: "centered-beam",
      displayFont: "geist",
      radiusStyle: "soft",
      backgroundStyle: "solid",
      visualConcept: "Compact operational workspace opening directly on KPIs and candidate rows",
      referenceIds: ["kito-fiscalpro-app"],
      domainEntityNoun: "Candidates",
      imageQuery: "Clean studio desk operational monitor",
      pages: [
        {
          id: "home",
          path: "/",
          title: "Candidates",
          surfaceType: "workspace",
          components: ["MetricStrip", "DataTableCrud"],
        },
      ],
    };

    const modes = [false, true] as const;
    const visualResults: Array<Record<string, unknown>> = [];

    for (const visualFirst of modes) {
      const t0 = Date.now();
      const out = await generateSiteV2({
        prompt: "Recruitment CRM for hiring managers with candidate search and detail editing",
        requestId: `bench-h-${visualFirst ? "visual" : "text"}`,
        variationSeed: 77,
        preferredProviderOrder: ["nvidia-nim"],
        fixedPlan: fixedCrmPlan,
        fixedDatasets: HOMECARE_SCHEDULER_FIXTURE.datasets,
        visualFirst,
        maxAlternatives: 0,
      });
      const checks = out.spec.diagnostics?.qualityChecks ?? [];
      visualResults.push({
        mode: out.spec.diagnostics?.visualReferenceMode,
        wallMs: Date.now() - t0,
        stageLatenciesMs: out.spec.diagnostics?.stageLatenciesMs,
        fallbackUsed: out.spec.diagnostics?.fallbackUsed ?? false,
        checksPassed: checks.filter((c) => c.passed).length,
        checksTotal: checks.length,
        failedChecks: checks.filter((c) => !c.passed).map((c) => c.id),
        repairs: out.spec.diagnostics?.repairs,
      });
    }

    fs.writeFileSync("docs/experiment-h-visual-first.json", JSON.stringify(visualResults, null, 2));
    expect(visualResults.length).toBe(2);
  });
});
