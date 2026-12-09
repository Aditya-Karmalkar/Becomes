import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require("@playwright/test");
const { default: AxeBuilder } = require("@axe-core/playwright");

// Load .env cleanly without printing secrets
const envVars = {};
for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)=(.*)$/);
  if (m) envVars[m[1]] = m[2].trim();
}

const BRIEFS = [
  {
    id: "crm",
    prompt: "Recruitment CRM for hiring managers with candidate search, stage filter, detail drawer, and record editing",
    controlFile: "tests/fixtures/generation/crm-control.json",
  },
  {
    id: "saas",
    prompt: "Product-led SaaS landing page for engineering teams to trace slow API endpoints",
    controlFile: "tests/fixtures/generation/saas-landing-control.json",
  },
  {
    id: "unconventional",
    prompt: "An interactive museum of forgotten everyday sounds with clickable artifacts and audio-style visual exhibits",
    controlFile: "tests/fixtures/generation/unconventional-control.json",
  },
];

const COMPACT_REFERENCE_DECIDE_PROMPT = `You produce compact structured design & content specifications for Becomes.
Return ONLY valid JSON matching:
{
  "brandName": "string",
  "surface": "marketing | workspace | commerce | editorial | docs | hybrid | interactive",
  "singlePageOnly": boolean,
  "primaryTask": "string",
  "designContract": {
    "direction": "string",
    "signature": "string",
    "palette": { "mode": "light|dark", "canvas": "#hex", "surface": "#hex", "text": "#hex", "muted": "#hex", "border": "#hex", "accent": "#hex", "accentText": "#hex" },
    "fonts": { "display": "geist|fraunces|space-grotesk|instrument-sans|bricolage|newsreader", "body": "dm-sans|geist|ibm-plex|manrope|instrument-sans" }
  },
  "pages": [{ "id": "string", "path": "/...", "title": "string", "meaningUnits": ["string"] }],
  "entities": [{ "id": "string", "name": "string", "category": "string", "detail": "string", "status": "string" }]
}
Do not invent fake testimonials or customer counts.`;

function parseJsonSafe(raw) {
  const cleaned = String(raw || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const s = cleaned.indexOf("{");
  const e = cleaned.lastIndexOf("}");
  if (s === -1 || e <= s) return null;
  try {
    return JSON.parse(cleaned.slice(s, e + 1));
  } catch {
    return null;
  }
}

async function pingGemini(model, system, user) {
  const key = envVars.GEMINI_API_KEY;
  if (!key) return { ok: false, errorReason: "Missing GEMINI_API_KEY", latencyMs: 0 };
  const t0 = Date.now();
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.35, maxOutputTokens: 2048 },
        }),
        signal: AbortSignal.timeout(22_000),
      }
    );
    const latencyMs = Date.now() - t0;
    if (!res.ok) return { ok: false, status: res.status, latencyMs, errorReason: `HTTP ${res.status}` };
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = parseJsonSafe(raw);
    return {
      ok: Boolean(parsed),
      status: res.status,
      latencyMs,
      promptChars: system.length + user.length,
      outputChars: raw.length,
      inputTokens: data?.usageMetadata?.promptTokenCount,
      outputTokens: data?.usageMetadata?.candidatesTokenCount,
      brandName: parsed?.brandName,
      surface: parsed?.surface,
      errorReason: parsed ? undefined : "Non-JSON response",
    };
  } catch (err) {
    return { ok: false, latencyMs: Date.now() - t0, errorReason: err.message };
  }
}

async function pingOpenAICompat(provider, baseUrl, key, model, system, user, extra = {}) {
  if (!key) return { ok: false, errorReason: `Missing key for ${provider}`, latencyMs: 0 };
  const t0 = Date.now();
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        temperature: 0.35,
        max_tokens: 2048,
        ...extra,
      }),
      signal: AbortSignal.timeout(22_000),
    });
    const latencyMs = Date.now() - t0;
    if (!res.ok) return { ok: false, status: res.status, latencyMs, errorReason: `HTTP ${res.status}` };
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content ?? "";
    const parsed = parseJsonSafe(raw);
    return {
      ok: Boolean(parsed),
      status: res.status,
      latencyMs,
      promptChars: system.length + user.length,
      outputChars: raw.length,
      inputTokens: data?.usage?.prompt_tokens,
      outputTokens: data?.usage?.completion_tokens,
      brandName: parsed?.brandName,
      surface: parsed?.surface,
      errorReason: parsed ? undefined : "Non-JSON response",
    };
  } catch (err) {
    return { ok: false, latencyMs: Date.now() - t0, errorReason: err.message };
  }
}

const outDir = path.resolve("docs/screenshots/experiments");
fs.mkdirSync(outDir, { recursive: true });

const results = {
  timestamp: new Date().toISOString(),
  experimentC_providers: [],
  experimentA_context: [],
  experimentB_vs_live: [],
};

// 1. Experiment C: Compare Gemini vs NVIDIA NIM vs Groq under identical compact prompt + fixed 3 briefs
for (const b of BRIEFS) {
  const userMsg = `Brief: """${b.prompt}"""`;
  const [gem, nim, groq] = await Promise.all([
    pingGemini(envVars.GEMINI_PRIMARY_MODEL || "gemini-3.5-flash", COMPACT_REFERENCE_DECIDE_PROMPT, userMsg),
    pingOpenAICompat(
      "nvidia-nim",
      envVars.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1",
      envVars.NVIDIA_API_KEY,
      envVars.NVIDIA_PRIMARY_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b",
      COMPACT_REFERENCE_DECIDE_PROMPT,
      userMsg,
      { chat_template_kwargs: { enable_thinking: false } }
    ),
    pingOpenAICompat(
      "groq",
      "https://api.groq.com/openai/v1",
      envVars.GROQ_API_KEY,
      envVars.GROQ_PRIMARY_MODEL || "llama-3.3-70b-versatile",
      COMPACT_REFERENCE_DECIDE_PROMPT,
      userMsg
    ),
  ]);
  results.experimentC_providers.push({ briefId: b.id, gemini: gem, nvidiaNim: nim, groq });
  console.log("EXP_C:", b.id, "Gem:", gem.ok, gem.latencyMs, "NIM:", nim.ok, nim.latencyMs, "Groq:", groq.ok, groq.latencyMs);
}

// 2. Experiment A & B & F against live local Next.js server (127.0.0.1:3120)
const browser = await chromium.launch();
try {
  // Capture Control Fixtures (Experiment B controls) in Chromium at 1440 and 390
  for (const b of BRIEFS) {
    const controlSpec = JSON.parse(fs.readFileSync(b.controlFile, "utf8"));
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.route("**/api/transform", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "2.0", spec: controlSpec, source: "fixture" }),
      });
    });
    await page.goto("http://127.0.0.1:3120/");
    await page.fill("#prompt-input", b.prompt);
    await page.click('button:has-text("Generate")');
    await page.getByTestId("v2-site-shell").waitFor({ state: "visible", timeout: 10_000 });
    const hideBtn = page.getByRole("button", { name: "Hide editor dock" });
    if (await hideBtn.isVisible()) await hideBtn.click();

    const stats = {};
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").length;
      const shot = path.join(outDir, `ctrl-${b.id}-${w}.png`);
      await page.screenshot({ path: shot, fullPage: w === 1440 });
      stats[w] = { overflow, seriousAxe: serious, shot };
    }
    await ctx.close();
    results.experimentB_vs_live.push({
      briefId: b.id,
      kind: "control-fixture",
      brand: controlSpec.brandName,
      surfaceMode: controlSpec.surfaceMode,
      hero: controlSpec.designDNA.heroStyle,
      pages: controlSpec.pages.length,
      stats,
    });
    console.log("CTRL:", b.id, JSON.stringify(stats));
  }

  // Live V1 vs Live V2 comparison on server (Experiment A + live baseline)
  const v1Res = await fetch("http://127.0.0.1:3120/api/transform", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: BRIEFS[0].prompt, mode: "initial", version: "v1" }),
  }).catch(() => null);
  if (v1Res) {
    const v1Json = await v1Res.json();
    results.experimentA_context.push({
      path: "v1-monolithic",
      status: v1Res.status,
      source: v1Json.source,
      model: v1Json.model,
      blueprint: v1Json.spec?.blueprint,
      brandName: v1Json.spec?.brandName,
      sections: v1Json.spec?.sections,
    });
  }

  for (const b of BRIEFS) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("http://127.0.0.1:3120/");
    await page.fill("#prompt-input", b.prompt);
    const t0 = Date.now();
    const [apiRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/transform") && r.request().method() === "POST", { timeout: 65_000 }),
      page.click('button:has-text("Generate")'),
    ]);
    const e2eMs = Date.now() - t0;
    const json = await apiRes.json();
    await page.getByTestId("v2-site-shell").waitFor({ state: "visible", timeout: 15_000 });
    const hideBtn = page.getByRole("button", { name: "Hide editor dock" });
    if (await hideBtn.isVisible()) await hideBtn.click();

    const stats = {};
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").length;
      const shot = path.join(outDir, `live-v2-${b.id}-${w}.png`);
      await page.screenshot({ path: shot, fullPage: w === 1440 });
      stats[w] = { overflow, seriousAxe: serious, shot };
    }
    await ctx.close();
    results.experimentB_vs_live.push({
      briefId: b.id,
      kind: "live-v2",
      e2eMs,
      source: json.source,
      model: json.model,
      fallbackUsed: json.spec?.diagnostics?.fallbackUsed,
      latencies: json.spec?.diagnostics?.stageLatenciesMs,
      repairs: json.spec?.diagnostics?.repairs,
      brand: json.spec?.brandName,
      surfaceMode: json.spec?.surfaceMode,
      hero: json.spec?.designDNA?.heroStyle,
      pages: (json.spec?.pages ?? []).map((p) => ({ path: p.path, types: (p.root?.children ?? []).map((c) => c.type) })),
      stats,
    });
    console.log("LIVE_V2:", b.id, "e2eMs:", e2eMs, "source:", json.source, "model:", json.model, "fallback:", json.spec?.diagnostics?.fallbackUsed);
  }
} finally {
  await browser.close();
}

fs.writeFileSync("docs/experiment-results.json", JSON.stringify(results, null, 2));
