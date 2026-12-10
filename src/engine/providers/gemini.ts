import { extractSafeJson, stripNulls, type NimModelCallOptions, type NimModelCallResult } from "@/engine/providers/nim";
import { providerSignal } from "@/engine/providers/chatStream";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && !key.includes("paste-your-key"));
}

export async function callGeminiStructured(
  opts: NimModelCallOptions & { responseJsonSchema?: Record<string, unknown> }
): Promise<NimModelCallResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryModel = process.env.GEMINI_PRIMARY_MODEL || "gemini-3.1-flash-lite-preview";
  const fastModel = process.env.GEMINI_FAST_MODEL || "gemini-3.1-flash-lite-preview";
  const model = opts.role === "fast" ? fastModel : primaryModel;

  if (!apiKey || apiKey.includes("paste-your-key")) {
    return {
      rawText: "",
      parsedJson: null,
      model,
      latencyMs: 0,
      fallbackUsed: true,
      errorReason: "Missing GEMINI_API_KEY",
    };
  }

  const t0 = Date.now();
  const generationConfig: Record<string, unknown> = {
    temperature: opts.temperature ?? (opts.role === "fast" ? 0.25 : 0.45),
    maxOutputTokens: opts.maxTokens ?? 4096,
    responseMimeType: "application/json",
  };
  if (opts.responseJsonSchema) {
    generationConfig.responseJsonSchema = opts.responseJsonSchema;
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.system }] },
        contents: [{ role: "user", parts: [{ text: opts.user }] }],
        generationConfig,
      }),
      signal: providerSignal(opts.timeoutMs ?? (opts.role === "fast" ? 16_000 : 28_000), opts.signal),
    });

    if (!res.ok) {
      return {
        rawText: "",
        parsedJson: null,
        model,
        latencyMs: Date.now() - t0,
        fallbackUsed: true,
        errorReason: `Gemini HTTP ${res.status}`,
        httpStatus: res.status,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        thoughtsTokenCount?: number;
        totalTokenCount?: number;
      };
    };

    const rawText =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("\n") ?? "";
    const parsed = extractSafeJson(rawText);
    const parsedJson = parsed ? (stripNulls(parsed) as Record<string, unknown>) : null;
    const outTokens =
      (data.usageMetadata?.candidatesTokenCount ?? 0) +
      (data.usageMetadata?.thoughtsTokenCount ?? 0);

    return {
      rawText,
      parsedJson,
      model,
      latencyMs: Date.now() - t0,
      fallbackUsed: parsedJson === null,
      tokenUsage: data.usageMetadata
        ? {
            promptTokens: data.usageMetadata.promptTokenCount,
            completionTokens: outTokens,
            totalTokens: data.usageMetadata.totalTokenCount,
          }
        : undefined,
      errorReason: parsedJson ? undefined : "Gemini non-JSON response",
    };
  } catch (err) {
    return {
      rawText: "",
      parsedJson: null,
      model,
      latencyMs: Date.now() - t0,
      fallbackUsed: true,
      errorReason: err instanceof Error ? err.message : "Gemini request aborted",
    };
  }
}
