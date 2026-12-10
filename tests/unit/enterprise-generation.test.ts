import { afterEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/transform/route";
import { LIVING_STREAM, readLivingResponse } from "@/engine/living/protocol";
import { callWithProviderFallback } from "@/engine/providers/router";
import { applyV2Patch } from "@/engine/editing/patchEngine";
import { exactTextEdit } from "@/engine/editing/explicitEdit";
import { editableCopyFields, fieldTarget } from "@/engine/editing/editTargets";
import { SAAS_PLATFORM_FIXTURE } from "@/engine/generation/fixtures";
import { FreeInferenceUnavailable } from "@/engine/guardrails";
import { completeEnterpriseHomepage } from "@/engine/generation/pageCompleteness";
import { listNodes } from "@/engine/editing/editTargets";
import { siteSpecV2Schema } from "@/engine/schemas/siteV2";

vi.mock("@/engine/providers/router", () => ({ callWithProviderFallback: vi.fn() }));

const brief = "Build a corporate spend management and corporate cards SaaS website like Ramp.";

it("keeps a completed demo and fills missing sections and dead CTA destinations", () => {
  const spec = structuredClone(SAAS_PLATFORM_FIXTURE);
  spec.pages = spec.pages.slice(0, 1);
  spec.pages[0].root.children = [{ id: "opening", type: "Section", props: {}, children: [
    { id: "demo", type: "ProductMockupStage", props: {} },
    { id: "cta", type: "Button", props: { label: "Request demo", path: "/" } },
    { id: "docs", type: "Button", props: { label: "View docs", path: "/docs" } },
  ] }];
  completeEnterpriseHomepage(spec, brief);
  completeEnterpriseHomepage(spec, brief);
  expect(siteSpecV2Schema.safeParse(spec).success).toBe(true);
  const nodes = listNodes(spec.pages[0].root);
  expect(nodes.filter((node) => node.id === "platform-architecture")).toHaveLength(1);
  expect(nodes.some((node) => node.id === "demo")).toBe(true);
  expect(nodes.find((node) => node.id === "cta")?.props.path).toBe("#evaluation-contact");
  expect(nodes.find((node) => node.id === "docs")?.props.path).toBe("#deployment-and-integrations");
  expect(nodes.some((node) => node.type === "FaqAccordion")).toBe(true);
});
const page = {
  id: "home", path: "/", title: "Platform architecture", surfaceType: "marketing",
  root: {
    id: "root", type: "Stack", props: {},
    children: [{
      id: "architecture", type: "Section", props: {},
      children: [
        { id: "heading", type: "Heading", props: { text: "Control card spend before it hits the books", role: "display" } },
        { id: "content", type: "Card", props: { title: "Review limits and approvals", body: "Set spending rules and route exceptions to finance." } },
      ],
    }, {
      id: "deployment", type: "Section", props: {},
      children: [
        { id: "deployment-heading", type: "Heading", props: { text: "Deployment questions", role: "section" } },
        { id: "deployment-copy", type: "Text", props: { text: "Start with one team and adjust card rules after review." } },
      ],
    }],
  },
};

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it.each([false, true])("retries the timed-out Enterprise homepage (free-only: %s)", async (freeOnly) => {
  vi.stubEnv("BECOMES_FREE_ONLY", freeOnly ? "1" : "0");
  let now = Date.now();
  vi.spyOn(Date, "now").mockImplementation(() => now);
  const calls = vi.mocked(callWithProviderFallback);
  calls.mockImplementation(async ({ system, maxTokens, onText, onStreamReset }) => {
    const isComposition = system.includes("Compose an original");
    const isData = system.includes("Stage-2B");
    if (isComposition && maxTokens !== 3200) now += 32_013;
    else if (!isComposition && !isData) now += 12_012;
    if (isComposition && maxTokens === 3200 && freeOnly) {
      const compact = { path: "/", title: "Spend overview", sections: [
        { heading: "Control card spend", text: "Set the rules before your corporate cards are used.", align: "center" },
        { heading: "Review exceptions", text: "Send purchases beyond the agreed limit to the correct reviewer.",
          cards: [{ title: "Approval policy", body: "Route exceptions to the person who owns the budget." }] },
      ] };
      onText?.('{"pages":[' + JSON.stringify(compact) + '],"unfinished"');
      onStreamReset?.();
    }
    const parsedJson = isComposition
      ? maxTokens === 3200 && !freeOnly ? { pages: [page] } : null
      : isData ? { datasets: {} }
      : { brandName: "Ledgerline", tagline: "Set spending policies directly on corporate cards.",
          singlePageOnly: true, surfaceMode: "marketing",
          pages: [{ id: "home", path: "/", title: "Overview", surfaceType: "marketing", components: ["Section"] }] };
    return { provider: parsedJson ? "openrouter" : "fallback", model: "mock:free",
      attempts: parsedJson ? [] : [{ provider: "openrouter", model: "mock:free", latencyMs: 30_000, ok: false }],
      rawText: "", parsedJson, latencyMs: 1, fallbackUsed: !parsedJson,
      errorReason: parsedJson ? undefined : "openrouter: The operation was aborted due to timeout; nvidia-nim: The operation was aborted due to timeout" };
  });
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt: brief, skipCache: true }) }));
  expect(response.status).toBe(200);
  const { spec } = await response.json();
  expect(spec.diagnostics).toMatchObject({ alternativeAttempted: true, incompletePaths: [] });
  expect(spec.pages[0].root.id).toBe(freeOnly ? "retry-1-root" : "root");
  if (freeOnly) expect(listNodes(spec.pages[0].root)).toEqual(expect.arrayContaining([
    expect.objectContaining({ type: "Card", props: expect.objectContaining({ title: "Approval policy" }) }),
  ]));
  expect(calls).toHaveBeenCalledTimes(freeOnly ? 3 : 4);
  expect(calls.mock.lastCall?.[0]).toMatchObject({
    role: "primary", preferFastModel: true, maxTokens: 3200, referenceImages: [], budgetMs: 22_000,
    system: expect.stringContaining('Return only {"pages":[...]}'),
    preferredProviderOrder: ["nvidia-nim", "groq", "gemini", "openrouter"],
  });
  expect(calls.mock.lastCall?.[0].system).not.toContain("CommerceCatalog props");
});

it("keeps an Enterprise plan and retries composition when optional datasets hit quota", async () => {
  const apiPage = { ...page, id: "docs", path: "/docs", title: "Integration guide", surfaceType: "docs" };
  const calls = vi.mocked(callWithProviderFallback);
  calls.mockImplementation(async ({ system, preferFastModel }) => {
    if (system.includes("Stage-2B")) throw new FreeInferenceUnavailable(429, "Dataset quota exhausted");
    const isComposition = system.includes("Compose an original");
    const parsedJson = isComposition
      ? preferFastModel ? { pages: [page, apiPage] } : null
      : { brandName: "Ledgerline", tagline: "Control corporate card spend.", surfaceMode: "marketing",
          visualConcept: ["Editorial navigation", "Calm evergreen palette"],
          pages: [{ id: "home", path: "/", title: "Overview", surfaceType: "marketing", components: ["Section"],
            sectionPlan: [{ component: "Section", job: "Explain controls", composition: "A clear introduction", content: ["Review card limits", "Follow approvals"] }] },
            { id: "docs", path: "/docs", title: "Integration guide", surfaceType: "docs", components: ["Section"] }],
        };
    return { provider: parsedJson ? "cloudflare" : "fallback", model: "test", attempts: [], rawText: "", parsedJson,
      latencyMs: 1, fallbackUsed: !parsedJson, errorReason: parsedJson ? undefined : "Cloudflare timed out" };
  });
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    headers: { "x-forwarded-for": "dataset-quota-regression" },
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt: brief + " Include documentation.", skipCache: true }) }));
  expect(response.status).toBe(200);
  const { spec } = await response.json();
  expect(spec.brandName).toBe("Ledgerline");
  expect(spec.diagnostics).toMatchObject({ provider: "cloudflare", alternativeAttempted: true, incompletePaths: [] });
  expect(spec.pages.map(({ path }: { path: string }) => path)).toEqual(["/", "/docs"]);
  expect(spec.diagnostics.repairs).not.toEqual(expect.arrayContaining([expect.stringContaining("Stage 1 fallback plan")]));
  expect(calls.mock.lastCall?.[0].user).toContain("Review card limits Follow approvals");
});

it.each([
  { items: [{ id: "overview", label: "Overview", path: "/" }], primaryCtaLabel: "Review the Enterprise architecture and deployment requirements" },
  { items: [{ id: 42, label: 99, path: "/" }], primaryCtaLabel: "" },
])("commits the Enterprise evaluation site with a valid navigation block", async (navigation) => {
  vi.mocked(callWithProviderFallback).mockImplementation(async ({ system }) => {
    const parsedJson = system.includes("Stage-2B")
      ? { datasets: {} }
      : system.includes("Compose an original")
        ? { brandName: "Ledgerline", pages: [page], navigation }
        : {
            brandName: "Ledgerline", tagline: "Set spending policies directly on corporate cards.", surfaceMode: "marketing",
            designContract: { direction: "lorem ipsum ".repeat(22), signature: "A".repeat(200) },
            pages: [{ id: "home", path: "/", title: page.title, surfaceType: "marketing", components: ["Section", "Card"],
              sectionPlan: [{ component: "InventedArchitectureDiagram", job: "Show the architecture", composition: "An architecture diagram", content: "Explain the platform. ".repeat(20) }] }],
          };
    return { provider: "openrouter", model: "mock:free", attempts: [], rawText: "", parsedJson, latencyMs: 1, fallbackUsed: false };
  });
  const transaction = "enterprise-regression";
  const response = await POST(new Request("http://localhost/api/transform", {
    method: "POST",
    headers: { Accept: LIVING_STREAM, "X-Becomes-Transaction": transaction },
    body: JSON.stringify({ mode: "initial", version: "v2", directionId: "software-enterprise", prompt: brief, skipCache: true }),
  }));

  const site = await readLivingResponse(response, { revision: 0, transaction }, () => {});
  expect(site.brandName).toBe("Ledgerline");
  expect(site.designContract?.direction.length).toBeLessThanOrEqual(120);
  expect(site.designContract?.signature.length).toBeLessThanOrEqual(180);
  expect(site.diagnostics?.repairs).not.toEqual(expect.arrayContaining([expect.stringContaining("Stage 1 fallback plan")]));
  expect(site.navigation.primaryCtaLabel.length).toBeGreaterThan(0);
  expect(site.navigation.primaryCtaLabel.length).toBeLessThanOrEqual(40);
  expect(typeof site.navigation.items[0].label).toBe("string");
  expect(site.pages[0].root.children?.map((section) => section.id)).toEqual(
    expect.arrayContaining(["architecture", "deployment"]),
  );
});

it.each([
  { prompt: "Build a SaaS site for restaurant energy monitoring.", path: "/", surface: "marketing" },
  { prompt: "Build a site for energy monitoring with a compliance handbook", path: "/docs", surface: "docs" },
])("withholds the Enterprise output after a timeout on $surface", async ({ prompt, path, surface }) => {
  vi.mocked(callWithProviderFallback).mockImplementation(async ({ system }) => {
    const parsedJson = system.includes("Compose an original") ? null : system.includes("Stage-2B") ? { datasets: {} } : {
      brandName: "Ledgerline", tagline: "Set spending policies directly on corporate cards.", singlePageOnly: true,
      surfaceMode: surface, pages: [{ id: "home", path, title: "Overview", surfaceType: surface, components: ["Section"] }],
    };
    return { provider: parsedJson ? "openrouter" : "fallback", model: "mock:free", attempts: [], rawText: "", parsedJson,
      latencyMs: 1, fallbackUsed: !parsedJson, errorReason: parsedJson ? undefined : "Provider timed out" };
  });
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    headers: surface === "docs" ? { Accept: LIVING_STREAM, "X-Becomes-Transaction": "unfinished-docs" } : undefined,
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt, skipCache: true }) }));
  if (surface === "docs") {
    const events = (await response.text()).trim().split("\n").map((line) => JSON.parse(line).event);
    expect(events.at(-1)).toMatchObject({ type: "failure", status: 502 });
    expect(events.map(({ type }) => type)).not.toContain("draft");
    expect(events.map(({ type }) => type)).not.toContain("commit");
  } else {
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: "incomplete-composition" });
  }
  expect(vi.mocked(callWithProviderFallback)).toHaveBeenCalledTimes(4);
  const composition = vi.mocked(callWithProviderFallback).mock.calls.find(([opts]) => opts.role === "primary")?.[0];
  expect(composition).toMatchObject({ referenceImages: [], maxTokens: 4800, budgetMs: 32000 });
});

it("withholds the Enterprise output without retrying an exhausted quota", async () => {
  vi.mocked(callWithProviderFallback).mockRejectedValue(new FreeInferenceUnavailable(429, "Free generation is at capacity."));
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt: "Build a SaaS site for restaurant energy monitoring.", skipCache: true }) }));
  expect(response.status).toBe(502);
  expect(await response.json()).toMatchObject({ code: "incomplete-composition" });
  expect(vi.mocked(callWithProviderFallback)).toHaveBeenCalledTimes(1);
});

it("completes the Spend platform preset with a product demo when free capacity runs out", async () => {
  const calls = vi.mocked(callWithProviderFallback);
  calls.mockRejectedValue(new FreeInferenceUnavailable(429, "Free generation is at capacity."));
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt: brief, skipCache: true }) }));
  expect(response.status).toBe(200);
  const { spec } = await response.json();
  expect(spec.diagnostics).toMatchObject({ incompletePaths: [], fallbackUsed: true });
  expect(spec.pages.map(({ path }: { path: string }) => path)).toEqual(["/"]);
  const nodes = listNodes(spec.pages[0].root);
  expect(nodes.find((node) => node.type === "ProductMockupStage")?.props.demoViews).toHaveLength(3);
  expect(nodes.map((node) => node.type)).toEqual(expect.arrayContaining(["Grid", "FaqAccordion", "Footer"]));
  expect(calls).toHaveBeenCalledTimes(1);
});

it.each([
  [brief, "software-product", "ProductMockupStage"],
  [brief, "software-workflow", "ProductMockupStage"],
  ["Build a dark treasury and stablecoin developer SDK website like MagUSD with code terminal.", "docs-quickstart", "DocsReader"],
  ["Create an editorial portfolio website for an independent product design studio with case studies and commission index.", "editorial-gallery", "ContactForm"],
  ["Build a cheerful e-commerce storefront for kids toys, organic apparel, and storybooks.", "commerce-collection", "CommerceCatalog"],
  ["Build a freelance client CRM web app with live project tracking and invoices.", "workspace-planning", "KanbanBoard"],
])("opens a complete local site for %s (%s) after one free-provider rate limit", async (prompt, directionId, component) => {
  vi.stubEnv("BECOMES_FREE_ONLY", "1");
  const calls = vi.mocked(callWithProviderFallback);
  calls.mockRejectedValue(new FreeInferenceUnavailable(429, "Free generation is at capacity."));
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    headers: { "x-forwarded-for": `fallback-test-${directionId}` },
    body: JSON.stringify({ version: "v2", directionId, prompt, skipCache: true }) }));
  expect(response.status).toBe(200);
  const { spec } = await response.json();
  expect(spec.diagnostics).toMatchObject({ incompletePaths: [], fallbackUsed: true });
  expect(spec.pages.every(({ root }: { root: { id: string } }) => root.id !== "recovery-root")).toBe(true);
  expect(spec.pages.flatMap((page: typeof SAAS_PLATFORM_FIXTURE.pages[number]) => listNodes(page.root).map((node) => node.type))).toContain(component);
  expect(calls).toHaveBeenCalledTimes(1);
});

it("retains a validated generated page when the provider times out before closing the response", async () => {
  vi.mocked(callWithProviderFallback).mockImplementation(async ({ system, role, onText, onStreamReset }) => {
    if (role === "primary") {
      onText?.('{"pages":[' + JSON.stringify(page) + '],"summary":"Still writing');
      onStreamReset?.();
    }
    const parsedJson = role === "primary" ? null : system.includes("Stage-2B") ? { datasets: {} } : {
      brandName: "Ledgerline", tagline: "Set spending policies directly on corporate cards.", singlePageOnly: true,
      surfaceMode: "marketing", pages: [{ id: "home", path: "/", title: "Overview", components: ["Section"] }],
    };
    return { provider: parsedJson ? "openrouter" : "fallback", model: "mock:free", attempts: [], rawText: "",
      parsedJson, latencyMs: 1, fallbackUsed: !parsedJson, errorReason: parsedJson ? undefined : "OpenRouter timed out" };
  });
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    body: JSON.stringify({ version: "v2", directionId: "software-enterprise", prompt: brief, skipCache: true }) }));
  expect(response.status).toBe(200);
  const { spec } = await response.json();
  expect(spec.summary).toContain("recovered from the interrupted model stream");
  expect(spec.diagnostics.incompletePaths).toEqual([]);
  expect(listNodes(spec.pages[0].root).some((node) => node.id === "deployment-copy")).toBe(true);
});

it.each([false, true])("handles duplicate route IDs and bounds multi-page timeouts (timeout: %s)", async (timeout) => {
  const docs = { ...page, id: "docs", path: "/api", title: "API Documentation", surfaceType: "docs" };
  vi.mocked(callWithProviderFallback).mockImplementation(async ({ system, role }) => {
    const parsedJson = role === "primary"
      ? timeout ? null : { pages: [page, docs], navigation: { items: [
          { id: "overview", path: "/", label: "Overview" }, { id: "overview", path: "/api", label: "Docs" },
        ] } }
      : system.includes("Stage-2B") ? { datasets: { docsSections: [{ title: "Review an example", summary: "Confirm the integration fields with the finance team." }] } } : {
          brandName: "Ledgerline", tagline: "Set spending policies directly on corporate cards.", surfaceMode: "marketing",
          pages: [page, docs].map(({ id, path, title, surfaceType }) => ({ id, path, title, surfaceType, components: ["Section"] })),
        };
    return { provider: parsedJson ? "openrouter" : "fallback", model: "mock:free", attempts: [], rawText: "", parsedJson,
      latencyMs: 1, fallbackUsed: !parsedJson, errorReason: parsedJson ? undefined : "OpenRouter timed out" };
  });
  const response = await POST(new Request("http://localhost/api/transform", { method: "POST",
    body: JSON.stringify({ version: "v2", prompt: "Build a spending software website with documentation", skipCache: true }) }));
  if (timeout) {
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: "incomplete-composition" });
    const composers = vi.mocked(callWithProviderFallback).mock.calls.filter(([opts]) => opts.role === "primary");
    expect(composers).toHaveLength(2);
    expect(composers[0][0]).toMatchObject({ budgetMs: 40000, referenceImages: [] });
  } else {
    expect(response.status).toBe(200);
    const { spec } = await response.json();
    expect(spec.navigation.items.map((item: { id: string }) => item.id)).toEqual(["overview", "overview-2"]);
  }
});

it("applies edits using the selected property ID and works for a default form option", () => {
  const spec = structuredClone(SAAS_PLATFORM_FIXTURE);
  const form = { id: "contact", type: "ContactForm" as const, props: {} };
  spec.pages[0].root.children?.push(form);
  expect(editableCopyFields(form)).toContain("companySizes.0");
  const option = fieldTarget("contact", "companySizes.0");
  const patch = exactTextEdit(spec, "/", option, "Change the label to Just me");
  expect(patch).not.toBeNull();
  const changed = applyV2Patch(spec, patch!, { pagePath: "/", targetId: option });
  expect(changed.error).toBeUndefined();
  expect(changed.nextSpec.pages[0].root.children?.find((node) => node.id === "contact")?.props.companySizes)
    .toEqual(["Just me", "20–100", "100+"]);

  const heading = applyV2Patch(changed.nextSpec, { summary: "Edit heading", operations: [{
    op: "updateTextField", nodeId: "hero-main", pagePath: "/", field: "props.headline", text: "Track every transfer",
  }] }, { pagePath: "/", targetId: fieldTarget("hero-main", "headline") });
  expect(heading.error).toBeUndefined();
  expect(heading.nextSpec.pages[0].root.children?.[0].props.headline).toBe("Track every transfer");
});
