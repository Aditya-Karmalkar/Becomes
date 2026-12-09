import { NextResponse } from "next/server";
import { z } from "zod";
import { isFreeOnlyDeployment } from "@/engine/guardrails";

const requestSchema = z.object({
  prompt: z.string().min(3).max(600),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  styleMood: z.enum(["daylight", "studio", "night", "editorial"]).optional(),
});

const COSMOS_MODEL = "nvidia/cosmos3-nano";
const FLUX_MODEL = "black-forest-labs/flux.1-dev";
const SCHNELL_MODEL = "@cf/black-forest-labs/flux-1-schnell";

// Validated Flux.1-dev dimensions accepted by NVIDIA NIM API
const ALLOWED_DIMENSIONS = [
  { width: 1024, height: 768 },
  { width: 1024, height: 1024 },
  { width: 1280, height: 768 },
];

const imageCache = new Map<string, string>();

function buildArtDirectedPrompt(prompt: string, mood?: string): string {
  const suffix =
    mood === "night"
      ? "Deep evening architectural lighting, subtle rim highlights, crisp tonal separation, no text or watermarks."
      : mood === "studio"
      ? "Soft diffused studio lighting, tactile material finish, clean neutral backdrop, no text or watermarks."
      : mood === "editorial"
      ? "Warm atmospheric editorial photography, balanced contrast, clean composition, no text or watermarks."
      : "Crisp architectural lighting, balanced composition, no overlaid text or watermarks.";
  return `${prompt.trim()}. ${suffix}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    const { prompt, width = 1280, height = 768, styleMood } = parsed.data;
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const cloudflareToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
    const useCloudflare = Boolean(accountId && /^[a-f0-9]{32}$/i.test(accountId) && cloudflareToken);
    if (isFreeOnlyDeployment() && (!useCloudflare || process.env.BECOMES_CLOUDFLARE_FREE !== "1")) {
      return NextResponse.json({ fallback: true });
    }
    const model = useCloudflare ? SCHNELL_MODEL : process.env.NVIDIA_IMAGE_GEN_MODEL === COSMOS_MODEL ? COSMOS_MODEL : FLUX_MODEL;
    const cacheKey = JSON.stringify([model, prompt.trim(), width, height, styleMood]);
    const cached = imageCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ dataUrl: cached, cached: true, model });
    }

    const apiKey = useCloudflare ? cloudflareToken : process.env.NVIDIA_API_KEY;
    if (!apiKey || apiKey === "nvapi-paste-your-key-here") {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    const dim =
      ALLOWED_DIMENSIONS.find(
        (d) => d.width === parsed.data.width && d.height === parsed.data.height
      ) ?? ALLOWED_DIMENSIONS[0];

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35_000);

    try {
      const artPrompt = buildArtDirectedPrompt(prompt, styleMood);
      const cosmos = model === COSMOS_MODEL;
      const endpoint = useCloudflare
        ? `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${SCHNELL_MODEL}`
        : cosmos ? "https://ai.api.nvidia.com/v1/cosmos/nvidia/cosmos3-nano" : "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev";

      const response = await fetch(
        endpoint,
        {
          method: "POST",
          signal: AbortSignal.any([req.signal, controller.signal]),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(useCloudflare ? { prompt: artPrompt, steps: 4 } : cosmos ? {
            model_mode: "text2image",
            prompt: artPrompt,
            resolution: width > height ? "720_16_9" : width < height ? "720_9_16" : "720_1_1",
            num_inference_steps: 24,
          } : {
            prompt: artPrompt,
            width: dim.width,
            height: dim.height,
            steps: 12,
            cfg_scale: 3.5,
          }),
        }
      );


      if (!response.ok) {
        return NextResponse.json({ fallback: true }, { status: 200 });
      }

      const data = (await response.json()) as {
        artifacts?: Array<{ base64?: string }>;
        image?: string;
        b64_image?: string | null;
        result?: { image?: string };
      };

      const b64 = useCloudflare ? data.result?.image : cosmos ? data.b64_image : data.artifacts?.[0]?.base64 ?? data.image;
      if (typeof b64 !== "string" || !b64) {
        return NextResponse.json({ fallback: true }, { status: 200 });
      }

      const dataUrl = b64.startsWith("data:")
        ? b64
        : `data:image/jpeg;base64,${b64}`;

      if (imageCache.size >= 12) {
        const oldestKey = imageCache.keys().next().value;
        if (oldestKey) imageCache.delete(oldestKey);
      }
      imageCache.set(cacheKey, dataUrl);

      return NextResponse.json({ dataUrl, model });
    } catch {
      return NextResponse.json({ fallback: true }, { status: 200 });
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}
