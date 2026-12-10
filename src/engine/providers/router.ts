import { estimateCallCostUsd, FreeInferenceUnavailable, isFreeOnlyDeployment, recordDailySpend } from "@/engine/guardrails";
import { callCloudflareStructured, isCloudflareTextFreeConfigured } from "@/engine/providers/cloudflare";
import { callGeminiStructured, isGeminiConfigured } from "@/engine/providers/gemini";
import { callGroqStructured, isGroqConfigured, isGroqFreeConfigured } from "@/engine/providers/groq";
import { callOpenRouterStructured, isOpenRouterConfigured } from "@/engine/providers/openrouter";
import type { ProviderAttemptEvent } from "@/engine/living/protocol";
import {
  callNimStructured,
  type NimModelCallOptions,
  type NimModelCallResult,
} from "@/engine/providers/nim";

export type ProviderName = "openrouter" | "gemini" | "nvidia-nim" | "groq" | "cloudflare" | "fallback";

export interface RoutedModelCallResult extends NimModelCallResult {
  provider: ProviderName;
  attempts: Array<{ provider: ProviderName; model: string; latencyMs: number; ok: boolean; reason?: string }>;
}

function isNimConfigured(): boolean {
  const key = process.env.NVIDIA_API_KEY?.trim();
  return Boolean(key && !key.includes("paste-your-key"));
}

/**
 * Hosted calls use opted-in free accounts and zero-price OpenRouter.
 */
export async function callWithProviderFallback(
  opts: NimModelCallOptions & {
    responseJsonSchema?: Record<string, unknown>;
    preferredProviderOrder?: ProviderName[];
    budgetMs?: number;
    onAttempt?: (attempt: Omit<ProviderAttemptEvent, "type" | "requestId" | "stage">) => void;
  }
): Promise<RoutedModelCallResult> {
  const freeOnly = isFreeOnlyDeployment();
  const groqFree = freeOnly && isGroqFreeConfigured();
  const cloudflareFree = freeOnly && isCloudflareTextFreeConfigured();
  const openRouter = isOpenRouterConfigured();
  const hostedOrder: ProviderName[] = [];
  if (groqFree) hostedOrder.push("groq");
  if (cloudflareFree) hostedOrder.push("cloudflare");
  if (openRouter) hostedOrder.push("openrouter");
  if (freeOnly && !hostedOrder.length) {
    throw new FreeInferenceUnavailable(503, "Free generation is not configured for this deployment.");
  }
  const order: ProviderName[] = freeOnly ? hostedOrder :
    opts.preferredProviderOrder ?? (opts.role === "primary"
      ? ["openrouter", "nvidia-nim", "groq", "gemini"]
      : ["nvidia-nim", "groq", "gemini", "openrouter"]);
  const attempts: RoutedModelCallResult["attempts"] = [];
  const recordAttempt = (provider: ProviderAttemptEvent["provider"], res: NimModelCallResult) => {
    const ok = res.parsedJson !== null;
    const reason = res.errorReason ?? "";
    attempts.push({ provider, model: res.model, latencyMs: res.latencyMs, ok, reason: res.errorReason });
    opts.onAttempt?.({
      provider,
      outcome: ok ? "ok" : res.httpStatus !== undefined ? "http-error"
        : /timeout|timed out|aborted/i.test(reason) ? "timeout"
        : /token limit/i.test(reason) ? "token-limit"
        : /invalid json|non-json|json object/i.test(reason) ? "invalid-output" : "provider-error",
      latencyMs: Math.max(0, res.latencyMs),
      httpStatus: res.httpStatus,
      providerCode: res.providerCode,
    });
    return ok;
  };
  let freeError: FreeInferenceUnavailable | undefined;
  const deadline = opts.budgetMs === undefined ? undefined : Date.now() + opts.budgetMs;

  for (const [index, provider] of order.entries()) {
    if (opts.signal?.aborted) break;
    const remainingMs = deadline === undefined ? undefined : deadline - Date.now();
    if (remainingMs !== undefined && remainingMs <= 0) break;
    const callOptions = remainingMs === undefined ? opts : {
      ...opts,
      timeoutMs: Math.min(opts.timeoutMs ?? remainingMs, remainingMs),
      allowModelFallback: false,
    };
    if (provider === "openrouter") {
      if (!openRouter) continue;
      const res = await callOpenRouterStructured(callOptions);
      const ok = recordAttempt(provider, res);
      if (ok) return { ...res, provider, fallbackUsed: attempts.length > 1, attempts };
      opts.onStreamReset?.();
      if (freeOnly && res.httpStatus === 429) {
        freeError = new FreeInferenceUnavailable(429, groqFree || cloudflareFree
          ? "Free generation is at capacity. Please try again later."
          : "OpenRouter is limiting free generation. Try again later or after the daily quota resets.");
      } else if (freeOnly && res.httpStatus !== undefined) {
        freeError ??= new FreeInferenceUnavailable(503, "The free generation provider is temporarily unavailable.");
      }
      continue;
    }

    if (provider === "gemini") {
      if (!isGeminiConfigured()) continue;
      const res = await callGeminiStructured(callOptions);
      const ok = recordAttempt(provider, res);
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
      const ok = recordAttempt(provider, res);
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

    if (provider === "groq" || provider === "cloudflare") {
      if (provider === "cloudflare" ? !cloudflareFree : freeOnly ? !groqFree : !isGroqConfigured()) continue;
      const call = provider === "cloudflare" ? callCloudflareStructured : callGroqStructured;
      // Workers AI can take longer to return its first output than Groq.
      const hopTimeout = provider === "cloudflare"
        ? (opts.role === "fast" ? 22_000 : 28_000)
        : (opts.role === "fast" ? 8_000 : 14_000);
      const res = await call(freeOnly && index < order.length - 1 ? {
        ...callOptions,
        timeoutMs: Math.min(callOptions.timeoutMs ?? hopTimeout, hopTimeout),
      } : callOptions);
      const ok = recordAttempt(provider, res);
      if (ok) {
        return {
          ...res,
          provider,
          fallbackUsed: attempts.length > 1,
          attempts,
        };
      }
      opts.onStreamReset?.();
      if (freeOnly && res.httpStatus !== undefined) {
        if (res.httpStatus === 429) freeError = new FreeInferenceUnavailable(429, "Free generation is at capacity. Please try again later.");
        else freeError ??= new FreeInferenceUnavailable(503, "The free generation provider is temporarily unavailable.");
      }
    }
  }

  // A rejected backup does not erase a timeout that the composer can retry.
  if (freeError && !attempts.some((attempt) => /timeout|timed out|aborted|token limit/i.test(attempt.reason ?? ""))) throw freeError;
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
