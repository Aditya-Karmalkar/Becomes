import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SurfaceMode } from "@/engine/schemas/siteV2";
import { selectProductExhibit } from "@/engine/design/productExhibit";

const kits = {
  product: {
    images: ["dub-product", "team-feature"],
    sites: ["https://dreelio.framer.website/", "https://alteraos-template.framer.website/"],
    guidance: "Lead with a compact statement above a wide, framed interface that demonstrates the product. Keep the navigation quiet and align the stage and later sections to a common outer edge. Then zoom in on a distinct capability with a split introduction and a shared visual below.",
  },
  workflow: {
    images: ["signal-connections", "fiscalpro"],
    sites: ["https://metrivo.framer.website/", "https://tessel-template.framer.website/", "https://zenflo-saas.framer.website/"],
    guidance: "Explain the flow at a glance with a connected diagram of named stages beside one live record. Let the stages change that record. Keep connectors quiet and keep the surrounding canvas spacious. Give supporting routes their own purpose.",
  },
  collaboration: {
    images: ["projecty-storyboard", "team-feature"],
    sites: [],
    guidance: "Compose a storyboard of distinct moments from one project or team scenario. Pair compact previews with a single selected detail rather than repeating identical feature cards. Use meaningful UI fragments like dates, assignees and approvals.",
  },
  consumerFinance: {
    images: ["finova-atmosphere", "paylio"],
    sites: [],
    guidance: "Use a contained atmospheric stage with a tall focal interface and a distinct receipt, transaction, or goal panel alongside it. Reduce the supporting footprint on mobile. Carry one visual temperature through the scene and keep all balance or transaction data clearly illustrative.",
  },
  finance: {
    images: ["fiscalpro", "paylio"],
    sites: ["https://fintechx-wbs.framer.website/"],
    guidance: "Use calm outer rails, crisp figures, and a close view of the financial task. Pair a larger preview with compact feature fragments or documentary imagery where useful. Keep claims, balances, customer marks, and pricing grounded in the brief or clearly labeled sample data.",
  },
  workspace: {
    images: ["dealspace"],
    sites: ["https://metrivo.framer.website/", "https://alteraos-template.framer.website/"],
    guidance: "Open on the task. Use a restrained navigation rail or compact masthead, one substantial working area, and visible filters or record details. Give tables and boards enough room. Let semantic status accents and aligned rules provide the visual hierarchy.",
  },
  service: {
    images: ["growth", "horizon"],
    sites: [],
    guidance: "Show the actual experience with a relevant, art-directed photo. Keep the proposition and booking or contact action readable. Follow with service choices, visit details, or proof the brief supports. Use real content choices to vary the rhythm of the page.",
  },
  editorial: {
    images: ["aeline", "growth"],
    sites: [],
    guidance: "Lead with a strong typographic or photographic composition and give the work room. Follow with a quieter reading section, substantial image crops, and a clear index or next story. Preserve the source's readable text measure and deliberate contrast between sections.",
  },
  commerce: {
    images: [],
    sites: [],
    guidance: "Use an aligned product rail and consistent, realistic crops. Lead with the assortment or the featured product according to the brief. Keep price, variants, shopping actions, and useful product information easy to find.",
  },
  docs: {
    images: [],
    sites: ["https://tessel-template.framer.website/"],
    guidance: "Use a stable navigation rail, a readable content column, and examples placed next to their explanation. Lead with a working quickstart or a clearly grouped reference index, depending on what readers need.",
  },
  interactive: {
    images: ["governance"],
    sites: ["https://zentivo.framer.website/"],
    guidance: "Open with the action and its visible output. Use the reference's distinctions between input, state and result. Give the main interaction one clear surface and keep supporting explanation nearby.",
  },
} as const;

type KitId = keyof typeof kits;

export function selectBuiltInReferences(brief: string, direction = "", surface?: SurfaceMode) {
  const hint = `${brief} ${direction}`;
  if (surface && surface in kits && surface !== "marketing" && surface !== "hybrid") return kits[surface as KitId];
  const exhibit = selectProductExhibit(hint);
  if (exhibit === "spotlight") return kits.consumerFinance;
  if (exhibit === "storyboard") return kits.collaboration;
  if (/\b(?:fintech|banking|expense|card issuing|reconcil|treasury|remittance|invoice|accounting)\w*\b/i.test(hint)) return kits.finance;
  if (/\b(?:booking|venue|tennis|restaurant|clinic|salon|hotel|tour|consulting|agency)\b/i.test(hint)) return kits.service;
  if (exhibit === "connections" || /\b(?:workflow|approval|automation)\w*\b/i.test(hint)) return kits.workflow;
  if (!surface) {
    if (/\b(?:docs|documentation|quickstart)\b/i.test(hint)) return kits.docs;
    if (/\b(?:workspace|dashboard|internal tool|crm)\b/i.test(hint)) return kits.workspace;
    if (/\b(?:store|ecommerce|catalog)\b/i.test(hint)) return kits.commerce;
    if (/\b(?:portfolio|publication|editorial)\b/i.test(hint)) return kits.editorial;
    if (/\b(?:calculator|estimator|interactive exhibit)\b/i.test(hint)) return kits.interactive;
  }
  return kits.product;
}

export async function loadBuiltInReferenceImages(names: readonly string[]): Promise<string[]> {
  for (const name of names) {
    try {
      const file = await readFile(join(process.cwd(), "src", "engine", "design", "reference-assets", `${name}.png`));
      return [`data:image/png;base64,${file.toString("base64")}`];
    } catch {
      // Try the next screenshot if this asset is unavailable.
    }
  }
  return [];
}
