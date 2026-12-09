import { existsSync } from "node:fs";
import { parseEnv } from "node:util";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, it } from "vitest";
import { POST as generateImage } from "@/app/api/image/route";
import { generateSiteV2 } from "@/engine/generation/orchestrator";
import { SAAS_PLATFORM_FIXTURE } from "@/engine/generation/fixtures";
import type { Stage1Plan } from "@/engine/prompts/v2Prompts";
import { designModelChoices, type DesignModelChoice } from "@/engine/providers/designModelChoices";
import { getOpenRouterComposer } from "@/engine/providers/openrouter";

const plan: Stage1Plan = {
  brandName: "ParcelOps",
  tagline: "Route warehouse transfers before deadlines slip.",
  surfaceMode: "marketing",
  compositionPath: "fast",
  singlePageOnly: true,
  presetId: "cobalt-sky",
  heroStyle: "centered-beam",
  displayFont: "geist",
  radiusStyle: "soft",
  backgroundStyle: "solid",
  visualConcept: "Quiet introduction and a wide warehouse transfer walkthrough with atmospheric editorial photography.",
  referenceIds: [],
  domainEntityNoun: "Warehouse transfers",
  imageQuery: "Warehouse loading dock at dawn",
  pages: [{
    id: "home", path: "/", title: "Product", surfaceType: "marketing",
    components: ["Section", "ProductMockupStage", "Footer"],
  }],
};

it("composes the same ParcelOps brief with both pinned models and probes Cosmos image generation", async () => {
  const localEnv = Object.assign({}, ...await Promise.all([".env", ".env.local"].map(async (file) =>
    existsSync(file) ? parseEnv(await readFile(file, "utf8")) : {}
  )));
  for (const [key, value] of Object.entries(localEnv)) {
    if (process.env[key] === undefined) process.env[key] = String(value);
  }
  const referencePath = process.env.BECOMES_TRIAL_REFERENCE;
  if (!referencePath) throw new Error("Set BECOMES_TRIAL_REFERENCE to a PNG screenshot or auto.");
  const reference = referencePath === "auto" ? null : await readFile(referencePath);
  if (reference && reference.length > 1_500_000) throw new Error("Use a PNG under 1.5 MB.");
  const directory = path.join(".next", "design-model-trial");
  await mkdir(directory, { recursive: true });
  const previousImageModel = process.env.NVIDIA_IMAGE_GEN_MODEL;
  process.env.NVIDIA_IMAGE_GEN_MODEL = "nvidia/cosmos3-nano";
  const backgrounds = process.env.BECOMES_TRIAL_IMAGE === "off" ? null : generateImage(new Request("http://localhost/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: "Wide atmospheric photo of a logistics depot loading dock at dawn, desaturated slate-blue architecture, warm light at edges, calm low-detail center for a software panel, no lettering or people.",
      width: 1280,
      height: 720,
      styleMood: "editorial",
    }),
  }));

  try {
    const choices = (process.env.BECOMES_TRIAL_MODELS ?? "nemotron,mistral").split(",").filter(
      (choice): choice is DesignModelChoice | "openrouter" => choice === "openrouter" || Object.hasOwn(designModelChoices, choice)
    );
    expect(choices.length).toBeGreaterThan(0);
    const results = await Promise.all(choices.map(async (choice) => {
      const { spec } = await generateSiteV2({
        prompt: "Build a software homepage for ParcelOps. Show one illustrative warehouse transfer going from intake to review to dispatch. Use the design reference for visual rhythm and include an atmospheric warehouse backdrop behind the product interface.",
        requestId: "design-trial-" + choice,
        designModel: choice === "openrouter" ? undefined : choice,
        preferredProviderOrder: [choice === "openrouter" ? "openrouter" : "nvidia-nim"],
        referenceImages: reference ? ["data:image/png;base64," + reference.toString("base64")] : undefined,
        fixedPlan: plan,
        fixedDatasets: SAAS_PLATFORM_FIXTURE.datasets,
        variationSeed: 42,
        maxAlternatives: 0,
      });
      await writeFile(path.join(directory, choice + ".json"), JSON.stringify(spec, null, 2));
      const metrics = spec.diagnostics;
      return {
        choice,
        model: metrics?.model,
        provider: metrics?.provider,
        incomplete: metrics?.incompletePaths,
        reason: metrics?.degradedReason,
        ms: metrics?.stageLatenciesMs.stage2Pages,
        references: metrics?.referenceSources,
        referenceMode: metrics?.visualReferenceMode,
      };
    }));
    const response = await backgrounds;
    const background = response ? await response.json() : {};
    const jpeg = typeof background.dataUrl === "string" && background.dataUrl.startsWith("data:image/jpeg;base64,");
    if (jpeg) await writeFile(path.join(directory, "cosmos-backdrop.jpg"), Buffer.from(background.dataUrl.split(",")[1], "base64"));
    console.log(JSON.stringify({ results, background: { model: background.model, generated: jpeg } }, null, 2));
    for (const result of results) {
      expect(result.incomplete, result.reason).toEqual([]);
      if (result.choice === "openrouter") {
        expect(result.provider).toBe("openrouter");
        expect(result.model).toContain(getOpenRouterComposer().split(":")[0]);
      } else {
        expect(result.provider).toBe("nvidia-nim");
        expect(result.model).toBe(designModelChoices[result.choice]);
      }
    }
    if (referencePath === "auto") {
      expect(results.every((result) => result.referenceMode === "visual-first" && result.references?.includes("signal-connections"))).toBe(true);
    }
    if (backgrounds) expect(jpeg).toBe(true);
  } finally {
    if (previousImageModel === undefined) delete process.env.NVIDIA_IMAGE_GEN_MODEL;
    else process.env.NVIDIA_IMAGE_GEN_MODEL = previousImageModel;
  }
}, 65_000);
