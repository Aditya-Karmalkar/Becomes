import { expect, test } from "@playwright/test";

test("opens public navigation and policy pages, and loads an example brief on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const [label, heading, path] of [
    ["Components", "Components", "/components"],
    ["How it works", "How it works", "/how-it-works"],
    ["Docs", "Docs", "/docs"],
    ["Terms and Conditions", "Terms and Conditions", "/terms"],
    ["Privacy Policy", "Privacy Policy", "/privacy"],
  ]) {
    const isPolicy = path === "/terms" || path === "/privacy";
    const navigation = isPolicy
      ? page.getByRole("contentinfo")
      : page.getByRole("navigation", { name: "Primary" });
    await navigation.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
  await page.getByRole("link", { name: "Examples", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Examples", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Use brief for Client CRM", exact: true }).click();
  await expect(page.locator("textarea").first()).toHaveValue(/freelance client CRM/);
});
