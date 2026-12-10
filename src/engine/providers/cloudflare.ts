import { providerSignal, readChatCompletion } from "@/engine/providers/chatStream";
import { extractSafeJson, stripNulls, type NimModelCallOptions, type NimModelCallResult } from "@/engine/providers/nim";

function credentials() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (process.env.BECOMES_CLOUDFLARE_TEXT_FREE !== "1" || !accountId || !/^[a-f\d]{32}$/i.test(accountId) || !token) return null;
  return { accountId, token };
}

export function isCloudflareTextFreeConfigured(): boolean {
  return credentials() !== null;
}

export async function callCloudflareStructured(opts: NimModelCallOptions): Promise<NimModelCallResult> {
  const model = opts.role === "fast" || opts.preferFastModel ? "@cf/openai/gpt-oss-20b" : "@cf/openai/gpt-oss-120b";
  const started = Date.now();
  const failure = (errorReason: string, httpStatus?: number): NimModelCallResult => ({
    model, rawText: "", parsedJson: null, latencyMs: Date.now() - started, fallbackUsed: true, errorReason, httpStatus,
  });
  const config = credentials();
  if (!config) return failure("Cloudflare Workers AI text generation is disabled.");

  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${config.accountId}/ai/v1/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: opts.system + "\nReturn a single valid JSON object without Markdown fences." },
          { role: "user", content: opts.user },
        ],
        temperature: opts.temperature ?? 0.3,
        reasoning_effort: "low",
        // Workers AI includes reasoning in the completion token limit.
        max_tokens: Math.min((opts.maxTokens ?? 4096) + 800, 5600),
        stream: Boolean(opts.onText),
      }),
      signal: providerSignal(opts.timeoutMs ?? 20_000, opts.signal),
    });
    if (!response.ok) {
      const data: { errors?: Array<{ code?: unknown }>; error?: { code?: unknown } } | null =
        await response.json().catch(() => null);
      const code = data?.errors?.[0]?.code ?? data?.error?.code;
      return {
        ...failure(`Cloudflare Workers AI HTTP ${response.status}`, response.status),
        providerCode: typeof code === "number" && Number.isInteger(code) && code >= 0 && code <= 999_999 ? code : undefined,
      };
    }

    const data = await readChatCompletion(response, opts.onText);
    const choice = data.choices?.[0];
    const rawText = choice?.message?.content ?? "";
    const parsed = choice?.finish_reason === "length" ? null : extractSafeJson(rawText);
    if (!parsed) return failure(choice?.finish_reason === "length"
      ? "Cloudflare Workers AI response reached the token limit."
      : "Cloudflare Workers AI did not return a JSON object.");
    return { model, rawText, parsedJson: stripNulls(parsed) as Record<string, unknown>, latencyMs: Date.now() - started, fallbackUsed: false };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Cloudflare Workers AI request failed.");
  }
}
