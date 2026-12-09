import { extractSafeJson, stripNulls, type NimModelCallOptions, type NimModelCallResult } from "@/engine/providers/nim";
import { providerSignal } from "@/engine/providers/chatStream";

export function isGroqConfigured(): boolean {
  const key = process.env.GROQ_API_KEY?.trim();
  return Boolean(key && !key.includes("paste-your-key"));
}

export async function callGroqStructured(
  opts: NimModelCallOptions
): Promise<NimModelCallResult> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const model =
    opts.role === "fast"
      ? process.env.GROQ_FAST_MODEL || "qwen/qwen3.8-27b"
      : process.env.GROQ_PRIMARY_MODEL || "openai/gpt-oss-120b";

  if (!apiKey || apiKey.includes("paste-your-key")) {
    return {
      rawText: "",
      parsedJson: null,
      model,
      latencyMs: 0,
      fallbackUsed: true,
      errorReason: "Missing GROQ_API_KEY",
    };
  }

  const t0 = Date.now();
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: opts.system },
          { role: "user", content: opts.user },
        ],
        response_format: { type: "json_object" },
        temperature: opts.temperature ?? 0.3,
        max_tokens: opts.maxTokens ?? 4096,
      }),
      signal: providerSignal(opts.timeoutMs ?? 18_000, opts.signal),
    });

    if (!res.ok) {
      return {
        rawText: "",
        parsedJson: null,
        model,
        latencyMs: Date.now() - t0,
        fallbackUsed: true,
        errorReason: `Groq HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
    };

    const rawText = data.choices?.[0]?.message?.content ?? "";
    const parsed = extractSafeJson(rawText);
    const parsedJson = parsed ? (stripNulls(parsed) as Record<string, unknown>) : null;

    return {
      rawText,
      parsedJson,
      model,
      latencyMs: Date.now() - t0,
      fallbackUsed: parsedJson === null,
      tokenUsage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
      errorReason: parsedJson ? undefined : "Groq non-JSON response",
    };
  } catch (err) {
    return {
      rawText: "",
      parsedJson: null,
      model,
      latencyMs: Date.now() - t0,
      fallbackUsed: true,
      errorReason: err instanceof Error ? err.message : "Groq request aborted",
    };
  }
}
