import { estimateCallCostUsd, FreeInferenceUnavailable, isFreeOnlyDeployment, recordDailySpend } from "@/engine/guardrails";
import { callGeminiStructured, isGeminiConfigured } from "@/engine/providers/gemini";
import { callGroqStructured, isGroqConfigured } from "@/engine/providers/groq";
import { callOpenRouterStructured, isOpenRouterConfigured } from "@/engine/providers/openrouter";
import {
  callNimStructured,
  type NimModelCallOptions,
  type NimModelCallResult,
} from "@/engine/providers/nim";

export type ProviderName = "openrouter" | "gemini" | "nvidia-nim" | "groq" | "fallback";

export interface RoutedModelCallResult extends NimModelCallResult {
  provider: ProviderName;
  attempts: Array<{ provider: ProviderName; model: string; latencyMs: number; ok: boolean; reason?: string }>;
}

function isNimConfigured(): boolean {
  const key = process.env.NVIDIA_API_KEY?.trim();
  return Boolean(key && !key.includes("paste-your-key"));
}

/**
 * Prefer OpenRouter for composition when configured. Fast calls use the existing
 * chain first, preserving the free quota for the design stage.
 */
export async function callWithProviderFallback(
  opts: NimModelCallOptions & {
    responseJsonSchema?: Record<string, unknown>;
    preferredProviderOrder?: ProviderName[];
    budgetMs?: number;
  }
): Promise<RoutedModelCallResult> {
  const freeOnly = isFreeOnlyDeployment();
  if (freeOnly && !isOpenRouterConfigured()) {
    throw new FreeInferenceUnavailable(503, "Free generation is not configured for this deployment.");
  }
  const order: ProviderName[] = freeOnly ? ["openrouter"] :
    opts.preferredProviderOrder ?? (opts.role === "primary"
      ? ["openrouter", "nvidia-nim", "groq", "gemini"]
      : ["nvidia-nim", "groq", "gemini", "openrouter"]);
  const attempts: RoutedModelCallResult["attempts"] = [];
  const deadline = opts.budgetMs === undefined ? undefined : Date.now() + opts.budgetMs;

  for (const provider of order) {
    if (opts.signal?.aborted) break;
    const remainingMs = deadline === undefined ? undefined : deadline - Date.now();
    if (remainingMs !== undefined && remainingMs <= 0) break;
    const callOptions = remainingMs === undefined ? opts : {
      ...opts,
      timeoutMs: Math.min(opts.timeoutMs ?? remainingMs, remainingMs),
      allowModelFallback: false,
    };
    if (provider === "openrouter") {
      if (!isOpenRouterConfigured()) continue;
      const res = await callOpenRouterStructured(callOptions);
      const ok = res.parsedJson !== null;
      attempts.push({ provider, model: res.model, latencyMs: res.latencyMs, ok, reason: res.errorReason });
      if (ok) return { ...res, provider, fallbackUsed: attempts.length > 1, attempts };
      opts.onStreamReset?.();
      if (freeOnly && res.httpStatus === 429) {
        throw new FreeInferenceUnavailable(429, "OpenRouter is limiting free generation. Try again later or after the daily quota resets.");
      }
      if (freeOnly && res.httpStatus !== undefined) {
        throw new FreeInferenceUnavailable(503, "The free generation provider is temporarily unavailable.");
      }
      continue;
    }

    if (provider === "gemini") {
      if (!isGeminiConfigured()) continue;
      const res = await callGeminiStructured(callOptions);
      const ok = res.parsedJson !== null;
      attempts.push({
        provider: "gemini",
        model: res.model,
        latencyMs: res.latencyMs,
        ok,
        reason: res.errorReason,
      });
      if (res.tokenUsage) {
        recordDailySpend(
          estimateCallCostUsd(
            "gemini",
            res.model,
            res.tokenUsage.promptTokens,
            res.tokenUsage.completionTokens
          )
        );
      }
      if (ok) {
        return {
          ...res,
          provider: "gemini",
          fallbackUsed: attempts.length > 1,
          attempts,
        };
      }
      continue;
    }

    if (provider === "nvidia-nim") {
      if (!isNimConfigured()) continue;
      const res = await callNimStructured(callOptions);
      const ok = res.parsedJson !== null;
      attempts.push({
        provider: "nvidia-nim",
        model: res.model,
        latencyMs: res.latencyMs,
        ok,
        reason: res.errorReason,
      });
      if (ok) {
        return {
          ...res,
          provider: "nvidia-nim",
          fallbackUsed: attempts.length > 1 || res.fallbackUsed,
          attempts,
        };
      }
      opts.onStreamReset?.();
      continue;
    }

    if (provider === "groq") {
      if (!isGroqConfigured()) continue;
      const res = await callGroqStructured(callOptions);
      const ok = res.parsedJson !== null;
      attempts.push({
        provider: "groq",
        model: res.model,
        latencyMs: res.latencyMs,
        ok,
        reason: res.errorReason,
      });
      if (ok) {
        return {
          ...res,
          provider: "groq",
          fallbackUsed: attempts.length > 1,
          attempts,
        };
      }
    }
  }

  return {
    rawText: "",
    parsedJson: null,
    model: "deterministic-fallback",
    latencyMs: attempts.reduce((acc, a) => acc + a.latencyMs, 0),
    fallbackUsed: true,
    provider: "fallback",
    errorReason:
      attempts.length > 0
        ? attempts.map((a) => `${a.provider}: ${a.reason ?? "failed"}`).join("; ")
        : "No LLM provider API keys configured",
    attempts,
  };
}
