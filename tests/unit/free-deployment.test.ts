import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as transform } from "@/app/api/transform/route";
import { POST as image } from "@/app/api/image/route";
import { generateVisualDesignCue } from "@/engine/providers/nim";
import { callWithProviderFallback } from "@/engine/providers/router";
import { LIVING_STREAM } from "@/engine/living/protocol";
import { SAAS_PLATFORM_FIXTURE } from "@/engine/generation/fixtures";

const request = (body: object, headers?: HeadersInit) => new Request("http://localhost/api/test", {
  method: "POST", body: JSON.stringify(body), headers,
});
const generation = { version: "v2", prompt: "Create a trace workspace", mode: "initial" };
const imagePrompt = { prompt: "Soft painted dusk", styleMood: "night" };

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("BECOMES_FREE_ONLY", "0");
  vi.stubEnv("OPENROUTER_API_KEY", "test-openrouter");
  vi.stubEnv("OPENROUTER_COMPOSER_MODEL", "paid/example");
  vi.stubEnv("NVIDIA_API_KEY", "test-nim");
  vi.stubEnv("GROQ_API_KEY", "test-groq");
  vi.stubEnv("BECOMES_GROQ_FREE", "0");
  vi.stubEnv("GEMINI_API_KEY", "test-gemini");
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "a".repeat(32));
  vi.stubEnv("CLOUDFLARE_API_TOKEN", "test-cloudflare");
  vi.stubEnv("BECOMES_CLOUDFLARE_FREE", "0");
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "0");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("gives Cloudflare planning time to respond and preserves the remaining budget for OpenRouter", async () => {
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "1");
  let now = Date.now();
  vi.spyOn(Date, "now").mockImplementation(() => now);
  const timeout = vi.spyOn(AbortSignal, "timeout");
  const fetchMock = vi.fn()
    .mockImplementationOnce(async () => {
      now += 22_000;
      return new Response(null, { status: 503 });
    })
    .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }));
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({
    role: "fast", system: "Return JSON", user: "Test", timeoutMs: 22_000, budgetMs: 27_000,
  });
  expect(result.provider).toBe("openrouter");
  expect(timeout.mock.calls.map(([duration]) => duration)).toEqual([22_000, 5_000]);
});

it("keeps a Cloudflare composition timeout visible when OpenRouter refuses the backup", async () => {
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "1");
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>()
    .mockRejectedValueOnce(new DOMException("The operation was aborted due to timeout", "TimeoutError"))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchMock);
  const result = await callWithProviderFallback({
    role: "primary", preferFastModel: true, system: "Return JSON", user: "Test", budgetMs: 22_000,
  });
  expect(result.errorReason).toMatch(/cloudflare.*timeout.*openrouter/i);
  expect(result.parsedJson).toBeNull();
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).model).toBe("@cf/openai/gpt-oss-20b");
});

it("always routes production calls through a free model with a zero price ceiling", async () => {
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchMock);

  await expect(callWithProviderFallback({
    role: "primary", system: "Return JSON", user: "Test",
    modelOverride: "paid/example", preferredProviderOrder: ["nvidia-nim", "groq", "gemini"],
  })).rejects.toMatchObject({ status: 429 });

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toBe("https://openrouter.ai/api/v1/chat/completions");
  expect(JSON.parse(String(options?.body))).toMatchObject({
    models: ["nvidia/nemotron-3.5-super-vl:free", "google/gemma-4-31b-it:free"],
    provider: { max_price: { prompt: 0, completion: 0, request: 0, image: 0 } },
  });
});

it("reports a quota error on both API transports with no provider retry", async () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchMock);

  const response = await transform(request({ ...generation, visualFirst: true, preferredProviderOrder: ["nvidia-nim"] }));
  expect(response.status).toBe(429);
  const error = "OpenRouter is limiting free generation. Try again later or after the daily quota resets.";
  expect(await response.json()).toEqual({ error });
  const streamed = await transform(request(generation, { Accept: LIVING_STREAM, "X-Becomes-Transaction": "test-free-generation" }));
  const packets = (await streamed.text()).trim().split("\n").map((line) => JSON.parse(line).event);
  expect(packets.at(-1)).toEqual({ type: "failure", error, status: 429 });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("routes opted-in hosted inference through Groq using its fixed Free-tier model", async () => {
  vi.stubEnv("BECOMES_GROQ_FREE", "1");
  vi.stubEnv("OPENROUTER_API_KEY", "");
  vi.stubEnv("GROQ_PRIMARY_MODEL", "paid/example");
  const onText = vi.fn();
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>(async () => new Response(
    'data: {"choices":[{"delta":{"content":"{\\"ok\\":true}"}}]}\n\ndata: [DONE]\n\n',
    { headers: { "Content-Type": "text/event-stream" } },
  ));
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({
    role: "primary", system: "Return JSON", user: "Test", onText, maxTokens: 6000,
    preferredProviderOrder: ["nvidia-nim"], modelOverride: "paid/example",
  });
  expect(result).toMatchObject({ provider: "groq", parsedJson: { ok: true } });
  expect(onText).toHaveBeenCalledWith('{"ok":true}');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
  expect(JSON.parse(String(options?.body))).toMatchObject({
    model: "openai/gpt-oss-120b", max_completion_tokens: 4096, stream: true,
    response_format: { type: "json_object" }, reasoning_effort: "low",
  });
});

it("uses zero-price OpenRouter after a Groq Free rate limit", async () => {
  vi.stubEnv("BECOMES_GROQ_FREE", "1");
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>()
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }));
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({ role: "fast", system: "Return JSON", user: "Test", budgetMs: 5000 });
  expect(result).toMatchObject({ provider: "openrouter", parsedJson: { ok: true } });
  expect(fetchMock.mock.calls.map(([url]) => new URL(url).hostname)).toEqual(["api.groq.com", "openrouter.ai"]);
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body)).provider.max_price).toEqual({ prompt: 0, completion: 0, request: 0, image: 0 });
});

it("uses Cloudflare for hosted text with its own opt-in and fixed models", async () => {
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "1");
  vi.stubEnv("OPENROUTER_API_KEY", "");
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>(async () =>
    Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }));
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({
    role: "primary", system: "Return JSON", user: "Test", modelOverride: "paid/example", maxTokens: 2400,
  });
  expect(result).toMatchObject({ provider: "cloudflare", parsedJson: { ok: true } });
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/${"a".repeat(32)}/ai/v1/chat/completions`);
  expect(JSON.parse(String(options?.body))).toMatchObject({
    model: "@cf/openai/gpt-oss-120b", reasoning_effort: "low", max_tokens: 3200,
  });
  expect(await (await image(request(imagePrompt))).json()).toEqual({ fallback: true });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("tries Cloudflare after Groq reaches capacity and avoids OpenRouter when Cloudflare succeeds", async () => {
  vi.stubEnv("BECOMES_GROQ_FREE", "1");
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "1");
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>()
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }));
  vi.stubGlobal("fetch", fetchMock);

  const result = await callWithProviderFallback({ role: "fast", system: "Return JSON", user: "Test", budgetMs: 5000 });
  expect(result).toMatchObject({ provider: "cloudflare", model: "@cf/openai/gpt-oss-20b", parsedJson: { ok: true } });
  expect(fetchMock.mock.calls.map(([url]) => new URL(url).hostname)).toEqual(["api.groq.com", "api.cloudflare.com"]);
});

it.each([false, true])("streams redacted provider errors only for opted-in clients (%s)", async (diagnostics) => {
  vi.stubEnv("BECOMES_CLOUDFLARE_TEXT_FREE", "1");
  const upstreamPrivateDetail = "private text from the upstream response";
  const fetchMock = vi.fn<(url: string, options?: RequestInit) => Promise<Response>>()
    .mockResolvedValueOnce(Response.json({ errors: [{ code: 10000, message: upstreamPrivateDetail }] }, { status: 403 }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await transform(request(generation, {
    Accept: LIVING_STREAM,
    "X-Becomes-Transaction": "provider-diagnostics",
    ...(diagnostics ? { "X-Becomes-Diagnostics": "1" } : {}),
  }));
  const raw = await response.text();
  const events = raw.trim().split("\n").map((line) => JSON.parse(line).event);
  expect(raw).not.toContain(upstreamPrivateDetail);
  expect(raw).not.toContain("test-cloudflare");
  expect(events.at(-1)).toMatchObject({ type: "failure", status: 429 });
  expect(events.filter((event) => event.type === "provider-attempt")).toEqual(diagnostics ? [
    expect.objectContaining({ provider: "cloudflare", outcome: "http-error", stage: "planning", httpStatus: 403, providerCode: 10000 }),
    expect.objectContaining({ provider: "openrouter", outcome: "http-error", stage: "planning", httpStatus: 429 }),
  ] : []);
});

it("keeps legacy and visual-cue requests away from inference and reports missing configuration", async () => {
  vi.stubEnv("OPENROUTER_API_KEY", "");
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  const legacy = await transform(request({ version: "v1", prompt: "A trace workspace" }));
  expect(await legacy.json()).toMatchObject({ source: "fallback" });
  expect(await generateVisualDesignCue("A portfolio", "A studio", "editorial")).toMatchObject({ cue: null });
  const missing = await transform(request(generation));
  expect(missing.status).toBe(503);
  const localEdit = await transform(request({
    ...generation, mode: "edit", currentSpecV2: SAAS_PLATFORM_FIXTURE, currentPath: "/",
    selectedNodeId: "@field:hero-main:headline", prompt: 'Set the heading to "Track every transfer"',
  }));
  expect(localEdit.status).toBe(200);
  expect((await localEdit.json()).spec.revision).toBe(SAAS_PLATFORM_FIXTURE.revision + 1);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("blocks cloud images by default and keeps the fallback when an opted-in account reaches its limit", async () => {
  const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () => new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchMock);

  expect(await (await image(request(imagePrompt))).json()).toEqual({ fallback: true });
  expect(fetchMock).not.toHaveBeenCalled();

  vi.stubEnv("BECOMES_CLOUDFLARE_FREE", "1");
  expect(await (await image(request(imagePrompt))).json()).toEqual({ fallback: true });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][0]).toBe(`https://api.cloudflare.com/client/v4/accounts/${"a".repeat(32)}/ai/run/@cf/black-forest-labs/flux-1-schnell`);
});

it("styles the button whose label was selected and supports a plain replacement without a model", async () => {
  const spec = structuredClone(SAAS_PLATFORM_FIXTURE);
  spec.pages[0].root.children!.push({ id: "demo-button", type: "Button", props: { label: "Demo", path: "/app" } });
  vi.stubEnv("OPENROUTER_API_KEY", "");
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const selectedNodeId = "@field:demo-button:label";
  const body = { ...generation, mode: "edit", currentPath: "/", currentSpecV2: spec, selectedNodeId };
  const styled = await transform(request({ ...body, prompt: "Make it dark green" }));
  expect(styled.status).toBe(200);
  const { spec: changed } = await styled.json();
  expect(changed.pages[0].root.children.at(-1).props).toEqual({ label: "Demo", path: "/app", tone: "forest" });
  const renamed = await transform(request({ ...body, currentSpecV2: changed, prompt: "Replace with Request a demo" }));
  expect(renamed.status).toBe(200);
  expect((await renamed.json()).spec.pages[0].root.children.at(-1).props.label).toBe("Request a demo");
  expect(fetchMock).not.toHaveBeenCalled();
});
