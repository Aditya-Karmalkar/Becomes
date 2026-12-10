import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { strFromU8, unzipSync } from "fflate";
import type { SiteSpecV2 } from "../../src/engine/schemas/siteV2";
import fixture from "../fixtures/generation/saas-landing-control.json";

const node = fixture.pages[0].root.children[0].id;
const originalText = "Pinpoint slow endpoints before customers notice";
const editedText = "Pinpoint slow endpoints before teams notice";
const draftText = "The first validated page is ready.";

function withHeadline(text: string) {
  const spec = structuredClone(fixture) as SiteSpecV2;
  spec.pages[0].root.children![0].props.headline = text;
  return spec;
}

async function enableControlledStream(page: Page, restore: boolean, variants?: { base: SiteSpecV2; next: SiteSpecV2 }) {
  const draft = withHeadline(draftText);
  const next = { ...withHeadline(editedText), revision: fixture.revision + 1 };
  await page.addInitScript(({ fixture, draft, next, restore, node, editedText }) => {
    type TestWindow = Window & { livingPreview?: () => void; livingCommit?: () => void };
    const harness = window as TestWindow;
    const session = "becomes:v2:session:living-test";
    sessionStorage.setItem("becomes:v2:tab-id", "living-test");
    if (restore) sessionStorage.setItem(session, JSON.stringify({
      spec: fixture, history: [], future: [], currentPath: "/", cart: [],
    }));
    const fetchOriginal = window.fetch;
    window.fetch = (input, options) => {
      if (input !== "/api/transform") return fetchOriginal(input, options);
      const { mode } = JSON.parse(String(options?.body));
      const headers = new Headers(options?.headers);
      let seq = 0;
      const body = new ReadableStream({
        start(controller) {
          const push = (event: object) => controller.enqueue(new TextEncoder().encode(JSON.stringify({
            seq: seq++, event, transaction: headers.get("x-becomes-transaction"),
            revision: Number(headers.get("x-becomes-revision")),
          }) + "\n"));
          options?.signal?.addEventListener("abort", () => controller.error(options.signal?.reason), { once: true });
          push({ type: "begin" });
          push({ type: "phase", phase: mode === "initial" ? "composing" : "editing" });
          harness.livingPreview = () => push(mode === "initial" ? { type: "draft", spec: draft } :
            { type: "text", changes: [{ page: "/", node, field: "headline", text: editedText }] });
          harness.livingCommit = () => { push({ type: "commit", spec: next }); controller.close(); };
        },
      });
      return Promise.resolve(new Response(body, { headers: { "Content-Type": "application/x-ndjson" } }));
    };
  }, { fixture: variants?.base ?? fixture, draft, next: variants?.next ?? next, restore, node, editedText });
}

test("streams targeted copy, rolls back cancellation, and commits a single undo entry", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await enableControlledStream(page, true);
  await page.goto(process.env.LIVING_TEST_URL ?? "/");
  await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
  const heading = page.getByTestId("v2-site-shell").locator("h1").first();
  const input = page.locator("#live-edit-input");
  const apply = page.getByRole("button", { name: "Apply", exact: true });
  await expect(heading).toHaveAccessibleName(originalText);
  await page.getByRole("button", { name: "Target Mode", exact: true }).click();
  await heading.click();
  await input.fill("Change just one word");
  await apply.click();
  await expect(page.locator("[data-living-focus]")).toBeVisible();
  await page.evaluate("window.livingPreview()");
  await expect(heading.locator("[data-live-copy]")).toBeVisible();
  await expect(heading.getByText(editedText, { exact: true })).toBeVisible();
  await expect(heading).toHaveAccessibleName(originalText);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(heading).toHaveText(originalText);
  await expect(page.getByRole("button", { name: "Undo edit" })).toBeDisabled();

  await apply.click();
  await expect(page.getByText("Preparing the edit…")).toBeVisible();
  await page.evaluate("window.livingPreview()");
  await page.getByRole("button", { name: "Skip motion" }).click();
  await expect(heading.locator("[data-live-copy]")).toHaveCount(0);
  await page.evaluate("window.livingCommit()");
  await expect(heading).toHaveAccessibleName(editedText);
  await expect(page.getByRole("button", { name: "Skip motion" })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(heading).toHaveAccessibleName(originalText);
  await page.getByRole("button", { name: "Redo edit" }).click();
  await expect(heading).toHaveAccessibleName(editedText);
  expect(errors).toEqual([]);
  console.log(await page.evaluate(() => performance.getEntriesByType("measure")
    .filter((e) => e.name.startsWith("becomes:")).map((e) => [e.name, Math.round(e.duration)])));
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`waits for the final website with ${reducedMotion} motion on mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion });
    await enableControlledStream(page, false);
    await page.goto(process.env.LIVING_TEST_URL ?? "/");
    await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
    const field = page.locator("textarea").first();
    await field.fill("Build a logistics website");
    await field.locator("xpath=ancestor::form").locator('button[type="submit"]').click();
    await page.waitForFunction("typeof window.livingPreview === 'function'");
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip motion" })).toHaveCount(0);
    await page.evaluate("window.livingPreview()");
    await expect(page.getByRole("heading", { name: draftText })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip motion" })).toHaveCount(0);
    await expect(page.locator("[data-live-copy], [data-live-caret]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(await page.evaluate(() => sessionStorage.getItem("becomes:v2:session:living-test"))).toBeNull();
    await page.evaluate("window.livingCommit()");
    await expect(page.getByRole("heading", { name: editedText })).toBeVisible();
    await expect(page.getByRole("button", { name: "Undo edit" })).toBeDisabled();
    const axe = await new AxeBuilder({ page }).withRules(["button-name", "aria-valid-attr", "label"]).analyze();
    expect(axe.violations.map((item) => item.id)).toEqual([]);
  });
}

test("reorders existing elements, changes a button, and replaces a background independently", async ({ page }) => {
  const base = structuredClone(fixture) as SiteSpecV2;
  const root = base.pages[0].root;
  const button = (id: string, label: string) => ({ id, type: "Button" as const, props: { label, path: "/app" } });
  root.children = [{ id: "interactive-section", type: "Section", props: { imagePrompt: "Morning field" },
    children: [button("first-action", "Open queue"), button("second-action", "Review transfers")] },
    { id: "contact-form", type: "ContactForm", props: { heading: "Request an overview" } }, ...(root.children ?? [])];
  const next = structuredClone(base);
  next.revision += 1;
  const section = next.pages[0].root.children![0];
  section.props.imagePrompt = "Evening field";
  section.children!.reverse();
  section.children![0].props = { ...section.children![0].props, tone: "forest", corner: "pill" };
  await enableControlledStream(page, true, { base, next });

  let releaseImage!: () => void;
  const imageRequested = new Promise<void>((resolve) => { releaseImage = resolve; });
  const urls: string[] = [];
  await page.route("**/api/image", async (route) => {
    const prompt = route.request().postDataJSON().prompt;
    if (prompt === "Evening field") await imageRequested;
    const dataUrl = await page.evaluate((fill) => {
      const canvas = document.createElement("canvas");
      canvas.width = 4;
      canvas.height = 4;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, 4, 4);
      return canvas.toDataURL();
    }, prompt === "Morning field" ? "white" : "blue");
    urls.push(dataUrl);
    await route.fulfill({ json: { dataUrl } });
  });

  await page.goto(process.env.LIVING_TEST_URL ?? "/");
  await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
  const container = page.locator('[data-live-id="interactive-section"]');
  const buttonA = container.getByRole("button", { name: "Open queue" });
  const buttonB = container.getByRole("button", { name: "Review transfers" });
  await expect(container.locator('[data-image-status="ready"]')).toBeAttached();
  await buttonB.evaluate((element) => {
    element.dataset.testExistingElement = "present";
    const animate = element.animate.bind(element);
    element.animate = (...args) => {
      element.dataset.testAnimated = "true";
      return animate(...args);
    };
  });
  await page.locator("#live-edit-input").fill("Rearrange actions, style the first one and change the background");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByText("Preparing the edit…")).toBeVisible();
  await expect(buttonA).toBeEnabled();
  const email = page.getByRole("textbox", { name: "Work email" });
  await email.fill("operator@example.com");
  await page.evaluate("window.livingCommit()");
  await expect(email).toHaveValue("operator@example.com");
  await expect(buttonB).toHaveAttribute("data-test-existing-element", "present");
  await expect(buttonB).toHaveAttribute("data-test-animated", "true");
  await expect(buttonB).toHaveCSS("border-top-left-radius", "999px");
  await expect(buttonB).toHaveCSS("background-color", "rgb(23, 67, 52)");
  expect(await buttonB.evaluate((el) => el.parentElement?.textContent)).toContain("Review transfersOpen queue");
  await expect(container.locator('[data-image-status="generating"] [data-living-image="ready"]')).toHaveCSS("background-image", new RegExp(urls[0].slice(0, 25)));
  releaseImage();
  await expect(container.locator('[data-image-status="ready"]')).toBeAttached();
  expect(urls[0]).not.toBe(urls[1]);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export ZIP" }).click();
  const entries = unzipSync(await readFile((await (await download).path())!));
  const project = Object.values(entries).map((entry) => strFromU8(entry)).join("\n");
  expect(project).toContain("data-action-tone");
  expect(project).not.toMatch(/data-live-copy|data-living-focus|becomes-cmd-dock/);
});

test("aligns nested generated content to the navigation rail on desktop and mobile", async ({ page }, testInfo) => {
  const base = structuredClone(fixture) as SiteSpecV2;
  base.pages[0].root.children = [
    { id: "generated-flow", type: "Stack", props: {}, children: [
      { id: "opening-group", type: "Stack", props: {}, children: [
        { id: "opening-title", type: "Heading", props: { text: "Track inventory from dock to door", role: "display" } },
        { id: "opening-description", type: "Text", props: { text: "See incoming inventory and priority shipments in one workspace." } },
        { id: "opening-actions", type: "Cluster", props: {}, children: [
          { id: "opening-action", type: "Button", props: { label: "Open workspace", path: "/app" } },
        ] },
      ] },
      { id: "features-group", type: "Grid", layout: { columns: 2 }, props: {}, children: [
        { id: "incoming-card", type: "Card", props: { title: "Incoming stock", body: "See expected deliveries and match them to purchase orders." } },
        { id: "outbound-card", type: "Card", props: { title: "Outbound shipments", body: "Monitor shipments awaiting dispatch and resolve exceptions." } },
      ] },
      { id: "workflow-section", type: "Section", props: {}, children: [
        { id: "workflow-title", type: "Heading", props: { text: "Plan the next delivery", role: "section" } },
      ] },
    ] },
  ];
  await enableControlledStream(page, true, { base, next: base });
  await page.goto(process.env.LIVING_TEST_URL ?? "/");
  const metrics = [];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 860 });
    await expect(page.getByRole("heading", { name: "Track inventory from dock to door" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`generated-alignment-${width}.png`), animations: "disabled" });
    metrics.push(await page.evaluate(() => {
      const left = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().left;
      const navRail = document.querySelector("[data-site-masthead] [data-page-rail]")!;
      return {
        edge: navRail.getBoundingClientRect().left + parseFloat(getComputedStyle(navRail).paddingLeft),
        openingGap: document.querySelector('[data-live-id="opening-title"]')!.getBoundingClientRect().top - navRail.getBoundingClientRect().bottom,
        heading: left('[data-live-id="opening-title"]'),
        copy: left('[data-live-id="opening-description"]'),
        action: left('[data-live-id="opening-action"]'),
        card: left('[data-live-id="incoming-card"]'),
        section: left('[data-live-id="workflow-title"]'),
        cardOffset: left('[data-live-id="outbound-card"]') - left('[data-live-id="incoming-card"]'),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    }));
  }
  for (const { edge, openingGap, cardOffset, overflow, ...positions } of metrics) {
    expect(overflow).toBe(0);
    expect(openingGap).toBeGreaterThanOrEqual(24);
    for (const [part, position] of Object.entries(positions)) expect(position, part).toBeCloseTo(edge, 0);
  }
  expect(metrics[0].cardOffset).toBeGreaterThan(0);
  expect(metrics[1].cardOffset).toBe(0);
});
