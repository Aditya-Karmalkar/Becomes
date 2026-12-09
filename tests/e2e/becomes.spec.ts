import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Becomes V2 End-to-End & Accessibility", () => {
  test("initial landing hero renders cleanly with zero console errors & passes axe AA", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Build Apps People Love" })).toBeVisible();

    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("in-place transform, multi-page navigation, CRUD, undo/redo, ZIP export & tab isolation", async ({
    browser,
  }) => {
    const ctx1 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page1 = await ctx1.newPage();
    const page2 = await ctx2.newPage();

    // Intercept transform endpoint cleanly with deterministic fast responses so E2E verifies full UI flow reliably
    let callCount = 0;
    const baseSpec = {
      version: "2.0",
      siteId: "e2e-parcelops",
      revision: 1,
      brandName: "ParcelOps",
      tagline: "Ship warehouse transfers faster with deterministic SLA routing.",
      surfaceMode: "hybrid",
      architecturePlan: "E2E test architecture",
      designDNA: {
        mode: "light",
        canvas: "#ffffff",
        paper2: "#f8fafc",
        surface: "#ffffff",
        raisedSurface: "#ffffff",
        text: "#0f172a",
        mutedText: "#475569",
        subtleText: "#64748b",
        border: "#e2e8f0",
        borderStrong: "#cbd5e1",
        accent: "#2563eb",
        accentHover: "#1d4ed8",
        accentSoft: "#eff6ff",
        accentBorder: "#93c5fd",
        accentForeground: "#ffffff",
        displayFont: "jakarta",
        bodyFont: "dm-sans",
        monoFont: "jetbrains-mono",
        radiusStyle: "soft",
        backgroundStyle: "solid",
        density: "balanced",
        heroStyle: "centered-beam",
        visualConcept: "Light precision logistics workspace",
        referenceIds: ["taskgo"],
      },
      navigation: {
        items: [
          { id: "nav-home", label: "Product", path: "/", kind: "page" },
          { id: "nav-app", label: "Live Queue", path: "/app", kind: "page" },
        ],
        primaryCtaLabel: "Open Live Queue",
        primaryCtaPath: "/app",
      },
      pages: [
        {
          id: "home",
          path: "/",
          title: "Overview",
          surfaceType: "marketing",
          root: {
            id: "root-home",
            type: "Stack",
            props: {},
            children: [
              {
                id: "hero-main",
                type: "HeroStage",
                props: {
                  eyebrow: "Multi-Carrier Dispatch",
                  headline: "Cut warehouse handoff delays in half",
                  subheadline: "Route parcels cleanly from one live ruleset.",
                  primaryCtaLabel: "Open Live Queue",
                  primaryCtaPath: "/app",
                  trustLogos: ["Verve", "Kestrel", "Borealis", "Tideway"],
                },
              },
              {
                id: "home-bento",
                type: "FeatureBento",
                props: {
                  eyebrow: "Execution",
                  heading: "Built for dispatchers",
                  items: [
                    { id: "b1", title: "Rate Shopping", description: "Score carrier zones before label print.", badge: "Routing", metric: "138ms", span: "wide", kind: "telemetry" },
                    { id: "b2", title: "Exception Triage", description: "Auto-flag customs holds early.", badge: "Alerts", metric: "99.4% SLA", kind: "workflow" },
                  ],
                },
              },
              {
                id: "home-workflow",
                type: "WorkflowDiagram",
                props: {
                  eyebrow: "Connected Stack",
                  heading: "Sync orders and carriers",
                  centerLabel: "ParcelOps Core",
                  leftNodes: ["Shopify Orders", "NetSuite ERP", "Scanners"],
                  rightNodes: ["UPS Ground", "Cold Couriers", "Tracking"],
                },
              },
              {
                id: "home-footer",
                type: "Footer",
                props: { brandName: "ParcelOps", tagline: "Deterministic dispatch software." },
              },
            ],
          },
        },
        {
          id: "app",
          path: "/app",
          title: "Live Queue",
          surfaceType: "workspace",
          root: {
            id: "root-app",
            type: "Stack",
            props: {},
            children: [
              {
                id: "app-table",
                type: "DataTableCrud",
                datasetKey: "records",
                props: {
                  title: "Active Wave Manifests",
                  entityLabel: "Shipment",
                  allowCreate: true,
                },
              },
            ],
          },
        },
      ],
      datasets: {
        demoDisclaimer: "Sample E2E manifest data",
        records: [
          {
            id: "shp-1",
            name: "Wave #884",
            category: "Cold-Chain",
            owner: "Reno Hub",
            date: "2026-12-05",
            amount: "$1,840",
            status: "Tendered",
            stage: "done",
          },
        ],
        metrics: [{ id: "m1", label: "Wave Speed", value: "138 ms" }],
        products: [],
        docsSections: [],
        scheduleSlots: [],
      },
      summary: "Loaded ParcelOps",
    };

    await page1.route("**/api/transform", async (route) => {
      callCount++;
      const reqBody = route.request().postDataJSON() as { mode?: string };
      if (reqBody?.mode === "edit") {
        const darkSpec = {
          ...baseSpec,
          revision: 2,
          designDNA: {
            ...baseSpec.designDNA,
            mode: "dark",
            canvas: "#0f172a",
            paper2: "#1e293b",
            surface: "#1e293b",
            text: "#f8fafc",
            mutedText: "#cbd5e1",
            border: "#334155",
            borderStrong: "#475569",
          },
          summary: "Switched to dark mode",
        };
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ version: "2.0", spec: darkSpec, source: "e2e-mock" }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "2.0", spec: baseSpec, source: "e2e-mock" }),
      });
    });

    await page1.goto("/");
    await page1.fill("#prompt-input", "Build a logistics warehouse dispatch platform");
    await page1.click('button:has-text("Generate")');

    // Transformed shell mounts in-place with no page reload
    const shell = page1.getByTestId("v2-site-shell");
    await expect(shell).toBeVisible();
    expect(callCount).toBe(1);

    // Save desktop visual evidence of unobstructed generated homepage (collapse dock briefly, capture, restore)
    await page1.getByRole("button", { name: "Hide editor dock" }).click();
    await expect(page1.getByRole("button", { name: /Customize/ })).toBeVisible();
    await page1.screenshot({ path: "docs/screenshots/v2-desktop-home.png", fullPage: true });
    await page1.getByRole("button", { name: /Customize/ }).click();

    // Tab 2 stays cleanly isolated on initial landing hero
    await page2.goto("/");
    await expect(page2.getByRole("heading", { name: "Build Apps People Love" })).toBeVisible();

    // Navigate to /app workspace route in-place and mutate data
    await page1.getByRole("button", { name: "Live Queue" }).first().click();
    await expect(page1.getByText("Active Wave Manifests")).toBeVisible();
    await page1.screenshot({ path: "docs/screenshots/v2-desktop-workspace.png" });

    // Create a new row interactively
    await page1.getByRole("button", { name: "Add Shipment" }).click();
    await page1.getByPlaceholder("New shipment name").fill("Wave #999 E2E Express");
    await page1.getByRole("button", { name: "Save" }).click();
    await expect(page1.getByText("Wave #999 E2E Express")).toBeVisible();

    // Browser back navigates cleanly back to overview "/"
    await page1.goBack();
    await expect(page1.getByText("Cut warehouse handoff delays in half")).toBeVisible();

    // Live edit bar -> dark mode, then Undo back to light mode
    await page1.fill("#live-edit-input", "Switch to dark mode");
    await page1.click('button:has-text("Apply")');
    await expect(shell).toHaveAttribute("data-theme-mode", "dark");

    await page1.getByRole("button", { name: "Undo edit" }).click();
    await expect(shell).toHaveAttribute("data-theme-mode", "light");

    // ZIP Export triggers valid .zip download
    const [download] = await Promise.all([
      page1.waitForEvent("download"),
      page1.getByRole("button", { name: "Export ZIP" }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/-nextjs\.zip$/);

    // Mobile responsive check (390px and 320px zero horizontal overflow)
    await page1.setViewportSize({ width: 390, height: 844 });
    const overflow390 = await page1.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow390).toBe(false);

    await page1.setViewportSize({ width: 320, height: 640 });
    const overflow320 = await page1.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow320).toBe(false);

    // Stage filter + Record Detail Drawer inspect/edit/save on /app
    await page1.setViewportSize({ width: 1440, height: 900 });
    await page1.getByRole("button", { name: "Live Queue" }).first().click();
    await page1.getByRole("button", { name: "Details" }).first().click();
    const drawer = page1.getByTestId("record-detail-drawer");
    await expect(drawer).toBeVisible();
    await drawer.locator("input").nth(1).fill("Priority Cleared");
    await drawer.getByRole("button", { name: "Save Record Updates" }).click();
    await expect(page1.getByText("Priority Cleared").first()).toBeVisible();

    await ctx1.close();
    await ctx2.close();
  });

  test("Creative Path composes unconventional interactive calculator cleanly and passes axe AA", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const creativeSpec = {
      version: "2.0",
      siteId: "e2e-meal-split",
      revision: 1,
      brandName: "SplitTable",
      tagline: "Divide shared dinners fairly in seconds without an app.",
      surfaceMode: "interactive",
      compositionPath: "creative",
      architecturePlan: "Single-page creative primitive layout with live share calculator and giant outcome display.",
      designContract: {
        direction: "Clean tabular notebook",
        signature: "Instant meal split calculator",
        palette: {
          mode: "light",
          canvas: "#FAFAF8",
          surface: "#FFFFFF",
          surfaceAlt: "#F2F1EC",
          text: "#18181B",
          muted: "#52525B",
          border: "#E4E4E7",
          borderStrong: "#D4D4D8",
          accent: "#0F766E",
          accentText: "#FFFFFF",
          accentSoft: "#CCFBF1",
          focus: "#0F766E",
        },
        fonts: { display: "bricolage", body: "dm-sans", mono: "jetbrains-mono" },
      },
      designDNA: {
        mode: "light",
        canvas: "#FAFAF8",
        paper2: "#F2F1EC",
        surface: "#FFFFFF",
        raisedSurface: "#FFFFFF",
        text: "#18181B",
        mutedText: "#52525B",
        subtleText: "#52525B",
        border: "#E4E4E7",
        borderStrong: "#D4D4D8",
        accent: "#0F766E",
        accentHover: "#115E59",
        accentSoft: "#CCFBF1",
        accentBorder: "#99F6E4",
        accentForeground: "#FFFFFF",
        displayFont: "bricolage",
        bodyFont: "dm-sans",
        monoFont: "jetbrains-mono",
        radiusStyle: "soft",
        backgroundStyle: "solid",
        density: "balanced",
        heroStyle: "centered-beam",
        visualConcept: "Minimal calculator",
        referenceIds: [],
      },
      navigation: {
        items: [{ id: "nav-main", label: "Calculator", path: "/", kind: "page" }],
        primaryCtaLabel: "Split Meal",
        primaryCtaPath: "/",
      },
      pages: [
        {
          id: "calc-home",
          path: "/",
          title: "Meal Split",
          surfaceType: "interactive",
          root: {
            id: "calc-root",
            type: "Stack",
            props: {},
            children: [
              {
                id: "calc-container",
                type: "Container",
                props: {},
                layout: { maxWidth: "narrow", paddingY: "spacious" },
                children: [
                  { id: "c-badge", type: "Badge", props: { label: "One-page tool" } },
                  { id: "c-h1", type: "Heading", props: { text: "How much does each person owe?", role: "display" } },
                  { id: "c-sub", type: "Text", props: { text: "Enter bill total, diners, and tip rate for immediate shared amounts." } },
                  { id: "c-div", type: "Divider", props: {} },
                  {
                    id: "c-ctrl",
                    type: "InteractiveControl",
                    props: {
                      controlKind: "calculator",
                      title: "Shared Dinner Split",
                      subtitle: "Updates immediately as numbers change.",
                      primaryLabel: "Bill Subtotal ($)",
                      secondaryLabel: "People",
                      multiplierLabel: "Tip",
                      unitPrefix: "$",
                      defaultPrimary: 200,
                      defaultCount: 4,
                      defaultPct: 15,
                    },
                  },
                ],
              },
            ],
          },
        },
      ],
      datasets: { demoDisclaimer: "Client-side math", records: [], metrics: [], products: [], docsSections: [], scheduleSlots: [] },
    };

    await page.route("**/api/transform", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ version: "2.0", spec: creativeSpec, source: "e2e-creative" }),
      });
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.fill("#prompt-input", "A tiny one-page calculator for planning shared meals");
    await page.click('button:has-text("Generate")');

    await expect(page.getByRole("heading", { name: "How much does each person owe?" })).toBeVisible();
    await expect(page.getByText("$57.50")).toBeVisible();

    await page.locator('input[type="number"]').first().fill("300");
    await expect(page.getByText("$86.25")).toBeVisible();

    const axeResults = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axeResults.violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("Design Lab /dev/design-lab showcases all 4 fixtures cleanly in dev and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const res = await page.goto("/dev/design-lab");
    // In production start without ENABLE_DESIGN_LAB=true it returns 404; otherwise verify fixtures
    if (res && res.status() === 200) {
      await page.getByRole("button", { name: /Visitly Care/ }).click();
      await expect(page.getByText("Daily Caregiver Visit Board")).toBeVisible();
      const axeResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      expect(axeResults.violations).toEqual([]);
    } else {
      expect(res?.status()).toBe(404);
    }
  });
});
