import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

export function isFreeOnlyDeployment(): boolean {
  return process.env.NODE_ENV === "production" || process.env.BECOMES_FREE_ONLY === "1";
}

export class FreeInferenceUnavailable extends Error {
  constructor(readonly status: 429 | 503, message: string) {
    super(message);
  }
}

interface RateBucket {
  timestamps: number[];
}

interface CacheEntry {
  spec: SiteSpecV2;
  imageQuery: string;
  createdAt: number;
}

const RATE_LIMIT_MAP = new Map<string, RateBucket>();
const PROMPT_CACHE = new Map<string, CacheEntry>();

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 48;

let spendLedgerDate = new Date().toISOString().slice(0, 10);
let dailySpendUsd = 0;

function resetDailyLedgerIfNeeded() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== spendLedgerDate) {
    spendLedgerDate = today;
    dailySpendUsd = 0;
  }
}

export function getVisitorKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  const ua = req.headers.get("user-agent")?.slice(0, 48) ?? "anon";
  return fwd || realIp || ua;
}

export function checkVisitorRateLimit(
  visitorKey: string,
  limitRpm = Number(process.env.PER_VISITOR_RPM ?? 12)
): { allowed: boolean; remaining: number; resetSeconds: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const maxReqs = Number.isFinite(limitRpm) && limitRpm > 0 ? limitRpm : 12;

  const bucket = RATE_LIMIT_MAP.get(visitorKey) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (RATE_LIMIT_MAP.size > 500) {
    const oldest = RATE_LIMIT_MAP.keys().next().value;
    if (oldest) RATE_LIMIT_MAP.delete(oldest);
  }

  if (bucket.timestamps.length >= maxReqs) {
    const oldestInWindow = bucket.timestamps[0] ?? now;
    const resetSeconds = Math.max(1, Math.ceil((windowMs - (now - oldestInWindow)) / 1000));
    RATE_LIMIT_MAP.set(visitorKey, bucket);
    return { allowed: false, remaining: 0, resetSeconds };
  }

  bucket.timestamps.push(now);
  RATE_LIMIT_MAP.set(visitorKey, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, maxReqs - bucket.timestamps.length),
    resetSeconds: 60,
  };
}

export function normalizeCacheKey(prompt: string, extra = ""): string {
  return `${prompt.trim().toLowerCase().replace(/\s+/g, " ")}::${extra}`;
}

export function getCachedGeneration(
  prompt: string,
  extra = ""
): { spec: SiteSpecV2; imageQuery: string } | null {
  const key = normalizeCacheKey(prompt, extra);
  const hit = PROMPT_CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.createdAt > CACHE_TTL_MS) {
    PROMPT_CACHE.delete(key);
    return null;
  }
  return { spec: hit.spec, imageQuery: hit.imageQuery };
}

export function setCachedGeneration(
  prompt: string,
  spec: SiteSpecV2,
  imageQuery: string,
  extra = ""
) {
  const key = normalizeCacheKey(prompt, extra);
  if (PROMPT_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldest = PROMPT_CACHE.keys().next().value;
    if (oldest) PROMPT_CACHE.delete(oldest);
  }
  PROMPT_CACHE.set(key, {
    spec: structuredClone(spec),
    imageQuery,
    createdAt: Date.now(),
  });
}

export function estimateCallCostUsd(
  provider: "gemini" | "nvidia-nim" | "groq" | "fallback",
  model: string,
  promptTokens = 0,
  completionTokens = 0
): number {
  if (provider === "nvidia-nim" || provider === "groq" || provider === "fallback") {
    return 0;
  }
  // Gemini paid tier estimate: Flash-Lite $0.25/M in, $1.50/M out; Flash/Pro $1.50/M in, $9.00/M out
  const isLite = model.toLowerCase().includes("lite");
  const inRate = isLite ? 0.25 / 1_000_000 : 1.5 / 1_000_000;
  const outRate = isLite ? 1.5 / 1_000_000 : 9.0 / 1_000_000;
  return promptTokens * inRate + completionTokens * outRate;
}

export function checkDailySpendBudget(): {
  allowed: boolean;
  spentUsd: number;
  capUsd: number;
} {
  resetDailyLedgerIfNeeded();
  const cap = Number(process.env.DAILY_SPEND_CAP_USD ?? 2.0);
  const safeCap = Number.isFinite(cap) && cap > 0 ? cap : 2.0;
  return {
    allowed: dailySpendUsd < safeCap,
    spentUsd: Number(dailySpendUsd.toFixed(4)),
    capUsd: safeCap,
  };
}

export function recordDailySpend(costUsd: number) {
  resetDailyLedgerIfNeeded();
  if (Number.isFinite(costUsd) && costUsd > 0) {
    dailySpendUsd += costUsd;
  }
}

export function resetGuardrailsForTests() {
  RATE_LIMIT_MAP.clear();
  PROMPT_CACHE.clear();
  dailySpendUsd = 0;
}
