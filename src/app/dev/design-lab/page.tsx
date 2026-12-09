import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { siteSpecV2Schema, type SiteSpecV2 } from "@/engine/schemas/siteV2";
import { DesignLabClient } from "./DesignLabClient";

export default async function DesignLabPage({ searchParams }: {
  searchParams: Promise<{ trial?: string }>;
}) {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_LAB !== "true") {
    notFound();
  }
  if (process.env.NODE_ENV !== "development") return <DesignLabClient />;
  await connection();
  const selectedTrial = (await searchParams).trial;
  const trialSpecs = await Promise.all(["openrouter", "nemotron", "mistral", "stepfun"].map(async (model): Promise<SiteSpecV2 | null> => {
    try {
      const raw = await readFile(path.join(process.cwd(), ".next", "design-model-trial", model + ".json"), "utf8");
      const parsed = siteSpecV2Schema.safeParse(JSON.parse(raw));
      const provider = model === "openrouter" ? "openrouter" : "nvidia-nim";
      if (parsed.success && parsed.data.diagnostics?.provider === provider &&
        !parsed.data.diagnostics.incompletePaths?.length) return parsed.data;
    } catch {
      // Trial results are optional, and a run may still be writing them.
    }
    return null;
  }));
  const availableTrials = trialSpecs.filter((spec): spec is SiteSpecV2 => spec !== null);
  const selected = availableTrials.find((spec) => spec.diagnostics?.provider === selectedTrial);
  return <DesignLabClient trialSpecs={availableTrials} initialSiteId={selected?.siteId} />;
}
