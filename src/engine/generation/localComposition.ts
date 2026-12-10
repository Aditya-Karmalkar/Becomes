import {
  COMMERCE_STORE_FIXTURE,
  FINTECH_TREASURY_FIXTURE,
  SAAS_PLATFORM_FIXTURE,
  SPEND_MANAGEMENT_FIXTURE,
  pickDomainFixtureForPrompt,
} from "@/engine/generation/fixtures";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

/** Supply domain data and working components when an inference provider is unavailable. */
export function selectLocalComposition(prompt: string): SiteSpecV2 | undefined {
  const fixture = pickDomainFixtureForPrompt(prompt);
  if (/\bcrm\b/i.test(prompt)) {
    const site = structuredClone(SAAS_PLATFORM_FIXTURE);
    site.brandName = "Client Desk";
    site.tagline = "Track client projects and the invoices that go with them.";
    site.surfaceMode = "workspace";
    site.pages = [{
      id: "client-workspace", path: "/", title: "Client workspace", surfaceType: "workspace", chrome: "rail",
      root: { id: "client-workspace-root", type: "Stack", props: {}, children: [
        { id: "client-projects", type: "KanbanBoard", datasetKey: "records", props: {
          title: "Project pipeline", subtitle: "Move client work from intake through delivery.",
        } },
        { id: "client-invoices", type: "DataTableCrud", datasetKey: "records", props: {
          title: "Client invoices", subtitle: "Review sample invoice amounts and payment status.",
          entityLabel: "Invoice", allowCreate: true, searchPlaceholder: "Search clients or projects",
        } },
      ] },
    }];
    site.datasets.records = [
      { id: "project-01", name: "Northstar Studio", category: "Brand refresh", owner: "Alex Chen", date: "2026-12-04", amount: "$1,200", status: "Draft", stage: "backlog" },
      { id: "project-02", name: "Juniper Press", category: "Store redesign", owner: "Maya Patel", date: "2026-12-06", amount: "$2,400", status: "Pending", stage: "in-progress" },
      { id: "project-03", name: "Fieldwork Goods", category: "Product photography", owner: "Jordan Lee", date: "2026-12-08", amount: "$850", status: "Paid", stage: "done" },
    ];
    return site;
  }
  if (fixture === COMMERCE_STORE_FIXTURE && /\b(?:kids|toys|storybooks)\b/i.test(prompt)) {
    const site = structuredClone(fixture);
    site.brandName = "Little Day";
    site.tagline = "Play, dress, and read together.";
    site.pages = [site.pages[0]];
    site.pages[0].title = "Shop the collection";
    site.pages[0].root.children = [
      { id: "kids-collection", type: "CommerceCatalog", datasetKey: "products", props: {
        heading: "For small hands and big imaginations", subheading: "Browse sample toys, everyday clothes, and bedtime reads.",
      } },
      { id: "kids-faq", type: "FaqAccordion", props: { heading: "Find the right gift", items: [
        { q: "How can I browse by category?", a: "Use the category filters to see toys, apparel, and books separately." },
        { q: "Will the sample bag charge me?", a: "The shopping bag is a demo. It does not place orders or take payment." },
      ] } },
    ];
    site.datasets.products = [
      { id: "kids-blocks", name: "Stack & Build Blocks", category: "Toys", price: 24, description: "Colorful building pieces for open-ended play.", swatch: "#e9a45b" },
      { id: "kids-tee", name: "Everyday Cotton Tee", category: "Apparel", price: 18, description: "A soft, easy layer for everyday adventures.", swatch: "#a5c8a8" },
      { id: "kids-book", name: "Goodnight, Little Moon", category: "Books", price: 14, description: "A short illustrated bedtime story.", swatch: "#b1b4e7" },
    ];
    return site;
  }
  if (/\b(?:sdk|api)\b/i.test(prompt) && (fixture === FINTECH_TREASURY_FIXTURE || fixture === SAAS_PLATFORM_FIXTURE)) {
    const site = structuredClone(fixture);
    if (fixture === FINTECH_TREASURY_FIXTURE) {
      const docs = structuredClone(SAAS_PLATFORM_FIXTURE.pages.find((page) => page.surfaceType === "docs")!);
      docs.title = "SDK quickstart";
      docs.root.children![0].props = { brandName: site.brandName, intro: "Explore the illustrative treasury SDK workflow using sample balances and transfers." };
      site.pages = [site.pages[0], docs];
      site.datasets.docsSections = [
        { id: "treasury-setup", title: "Set up a sandbox", summary: "Use test credentials and a sample account. Keep API keys on the server." },
        { id: "treasury-balance", title: "Read a sample balance", summary: "Display the currency, available balance, and account identifier returned by your provider.",
          codeTitle: "Example response", codeSnippet: '{ "currency": "USDC", "available": "2500.00", "account": "sandbox-01" }' },
        { id: "treasury-transfer", title: "Validate a transfer", summary: "Confirm the network, destination, and amount before sending a transfer. Use the provider’s sandbox to test failures." },
      ];
    }
    return site;
  }
  if (fixture === COMMERCE_STORE_FIXTURE && !/\b(?:store|shop|e-?commerce|catalog|cart)\b/i.test(prompt)) return undefined;
  return fixture !== SAAS_PLATFORM_FIXTURE || /\b(?:warehouse|logistics|shipment|dispatch|fulfillment)\b/i.test(prompt)
    ? fixture : undefined;
}
