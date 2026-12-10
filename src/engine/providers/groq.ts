import { extractSafeJson, stripNulls, type NimModelCallOptions, type NimModelCallResult } from "@/engine/providers/nim";
import { providerSignal, readChatCompletion } from "@/engine/providers/chatStream";
import { isFreeOnlyDeployment } from "@/engine/guardrails";

export function isGroqConfigured(): boolean {
  const key = process.env.GROQ_API_KEY?.trim();
  return Boolean(key && !key.includes("paste-your-key"));
}

export function isGroqFreeConfigured(): boolean {
  return process.env.BECOMES_GROQ_FREE === "1" && isGroqConfigured();
}

export async function callGroqStructured(
  opts: NimModelCallOptions
): Promise<NimModelCallResult> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const freeOnly = isFreeOnlyDeployment();
  const model =
    opts.role === "fast"
      ? (!freeOnly && process.env.GROQ_FAST_MODEL) || "qwen/qwen3.8-27b"
      : (!freeOnly && process.env.GROQ_PRIMARY_MODEL) || "openai/gpt-oss-120b";

  if (!apiKey || !isGroqConfigured() || (freeOnly && !isGroqFreeConfigured())) {
    return {
      rawText: "",
      parsedJson: null,
      model,
      latencyMs: 0,
      fallbackUsed: true,
      errorReason: "Groq is not configured for this deployment.",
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
        max_completion_tokens: freeOnly ? Math.min(opts.maxTokens ?? 4096, 4096) : opts.maxTokens ?? 4096,
        ...(opts.onText ? { stream: true } : {}),
        ...(model === "qwen/qwen3.8-27b" ? { reasoning_effort: "none" } :
          model.startsWith("openai/gpt-oss-") ? { reasoning_effort: "low", include_reasoning: false } : {}),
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
        httpStatus: res.status,
      };
    }

    const data = await readChatCompletion(res, opts.onText);
    const choice = data.choices?.[0];
    const rawText = choice?.message?.content ?? "";
    const parsed = choice?.finish_reason === "length" ? null : extractSafeJson(rawText);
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
      errorReason: parsedJson ? undefined : choice?.finish_reason === "length" ? "Groq response reached the token limit" : "Groq non-JSON response",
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
