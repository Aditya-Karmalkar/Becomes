import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require("@playwright/test");
const { default: AxeBuilder } = require("@axe-core/playwright");

const CASES = [
  {
    id: "crm",
    prompt: "Recruitment CRM for hiring managers with candidate search, stage filter, detail drawer, and record editing",
  },
  {
    id: "saas",
    prompt: "Product-led SaaS landing page for engineering teams to trace slow API endpoints",
  },
  {
    id: "calculator",
    prompt: "A tiny one-page calculator for planning shared meals",
  },
  {
    id: "museum",
    prompt: "An interactive museum of forgotten everyday sounds with clickable artifacts and audio-style visual exhibits",
  },
];

const outDir = path.resolve("docs/screenshots/verified");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const report = [];

try {
  for (const c of CASES) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await page.goto("http://127.0.0.1:3121/");
    await page.fill("#prompt-input", c.prompt);

    const t0 = Date.now();
    const [apiRes] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes("/api/transform") && r.request().method() === "POST",
        { timeout: 65_000 }
      ),
      page.click('button:has-text("Generate")'),
    ]);
    const e2eMs = Date.now() - t0;
    const json = await apiRes.json();

    const shell = page.getByTestId("v2-site-shell");
    await shell.waitFor({ state: "visible", timeout: 15_000 });

    const hideBtn = page.getByRole("button", { name: "Hide editor dock" });
    if (await hideBtn.isVisible()) await hideBtn.click();

    const widths = {};
    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      const shot = path.join(outDir, `live-${c.id}-${w}.png`);
      await page.screenshot({ path: shot, fullPage: w === 1440 });
      widths[w] = {
        overflow,
        seriousAxe: serious.length,
        axeIds: serious.map((v) => v.id),
        axeDetails: serious.map((v) => ({
          id: v.id,
          nodes: v.nodes.slice(0, 3).map((n) => ({
            target: n.target,
            failureSummary: n.failureSummary,
          })),
        })),
        shot,
      };
    }

    // Functional check on CRM: test Details drawer if present
    let detailDrawerWorks = null;
    if (c.id === "crm") {
      await page.setViewportSize({ width: 1440, height: 900 });
      const detailsBtn = page.getByRole("button", { name: "Details" }).first();
      if (await detailsBtn.isVisible().catch(() => false)) {
        await detailsBtn.click();
        detailDrawerWorks = await page.getByTestId("record-detail-drawer").isVisible().catch(() => false);
      } else {
        detailDrawerWorks = false;
      }
    }

    // Functional check on calculator: verify input change updates live Share / Total text
    let calcLiveUpdates = null;
    if (c.id === "calculator") {
      await page.setViewportSize({ width: 1440, height: 900 });
      const numInput = page.locator('input[type="number"]').first();
      if (await numInput.isVisible().catch(() => false)) {
        const beforeText = await shell.innerText();
        await numInput.fill("240");
        await page.waitForTimeout(150);
        const afterText = await shell.innerText();
        calcLiveUpdates = beforeText !== afterText;
      } else {
        calcLiveUpdates = false;
      }
    }

    const spec = json.spec ?? {};
    const entry = {
      id: c.id,
      prompt: c.prompt,
      e2eMs,
      source: json.source,
      model: json.model,
      fallbackUsed: Boolean(spec.diagnostics?.fallbackUsed),
      latencies: spec.diagnostics?.stageLatenciesMs,
      repairs: spec.diagnostics?.repairs,
      brandName: spec.brandName,
      surfaceMode: spec.surfaceMode,
      compositionPath: spec.compositionPath,
      pageCount: (spec.pages ?? []).length,
      pages: (spec.pages ?? []).map((p) => ({
        path: p.path,
        surfaceType: p.surfaceType,
        childTypes: (p.root?.children ?? []).map((n) => n.type),
      })),
      detailDrawerWorks,
      calcLiveUpdates,
      consoleErrors,
      widths,
    };
    report.push(entry);
    console.log(
      "VERIFIED:",
      JSON.stringify({
        id: entry.id,
        ms: entry.e2eMs,
        source: entry.source,
        model: entry.model,
        fallback: entry.fallbackUsed,
        brand: entry.brandName,
        surface: entry.surfaceMode,
        path: entry.compositionPath,
        pageCount: entry.pageCount,
        pages: entry.pages,
        drawer: entry.detailDrawerWorks,
        calcLiveUpdates: entry.calcLiveUpdates,
        w1440: { ovf: widths[1440].overflow, axe: widths[1440].seriousAxe, ids: widths[1440].axeIds },
        w390: { ovf: widths[390].overflow, axe: widths[390].seriousAxe, ids: widths[390].axeIds },
      })
    );
    await ctx.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync("docs/verified-live-results.json", JSON.stringify(report, null, 2));
