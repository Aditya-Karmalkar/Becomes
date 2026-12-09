type Preview = "product" | "workflow" | "editorial" | "catalog" | "record";

interface Direction {
  id: string;
  title: string;
  preview: Preview;
  headline: string;
  sections: [string, string];
  guidance: string;
}

function direction(
  id: string, title: string, preview: Preview, headline: string,
  sections: [string, string], guidance: string
): Direction {
  return { id, title, preview, headline, sections, guidance };
}

export const directionGroups = [
  {
    id: "software", label: "SaaS", example: "A SaaS site for a tool that helps small teams review and approve invoices.",
    match: /\b(saas|software|platform|app|automation)\b/i,
    options: [
      direction("software-product", "Product showcase", "product", "See the product in action", ["Product preview", "Key capabilities"], "Use a quiet proposition above one wide, detailed product canvas. Follow with a few features illustrated by distinct pieces of the real interface."),
      direction("software-workflow", "Workflow story", "workflow", "From request to resolved", ["One workflow", "Results and next steps"], "Follow the same illustrative record through distinct states. Use working step controls and show the results before introducing plans or adoption details."),
      direction("software-enterprise", "Enterprise evaluation", "record", "Understand the platform", ["Platform architecture", "Deployment questions"], "Use editorial typography, a labeled architecture visual, and concrete deployment and integration answers. Include security claims only if supplied."),
    ],
  },
  {
    id: "workspace", label: "Workspaces", example: "A workspace for a small operations team to triage requests and assign owners.",
    match: /\b(dashboard|admin|crm|internal tool|workspace|scheduler)\b/i,
    options: [
      direction("workspace-queue", "Operations queue", "record", "Requests that need action", ["Searchable queue", "Record details"], "Lead with an aligned table, meaningful filters and the next actions. Keep metrics subordinate to records and allow visitors to inspect a row."),
      direction("workspace-planning", "Planning board", "workflow", "See what is moving", ["Workflow or calendar", "Item details"], "Make a board or timeline the main workspace. Group by the states or time intervals in the brief. Provide a compact list when width is limited."),
    ],
  },
  {
    id: "commerce", label: "Commerce", example: "An online store for a small ceramics studio selling handmade tableware.",
    match: /\b(store|shop|ecommerce|e-commerce|retail|collection)\b/i,
    options: [
      direction("commerce-collection", "Collection storefront", "catalog", "Find your next favorite", ["Browse the collection", "Product details"], "Lead with a browseable assortment. Use consistent image crops and visible item names and prices when supplied. Keep filters and product details close to the grid."),
      direction("commerce-featured", "Featured product", "editorial", "Meet the featured piece", ["Product story", "Options and purchase"], "Lead with one large product visual and its buying decision. Show materials, scale or usage before related products. Use product media supplied in the brief."),
    ],
  },
  {
    id: "service", label: "Services & venues", example: "A tennis club site for new players to explore coaching and book a court.",
    match: /\b(club|clinic|studio|restaurant|venue|salon|hotel|agency|services|coaching|booking)\b/i,
    options: [
      direction("service-booking", "Booking first", "catalog", "Find and book a visit", ["Available services", "Booking details"], "Put the booking action and practical choices up front. Follow with a service selector, schedule or contact path appropriate to the business."),
      direction("service-experience", "Photo-led experience", "editorial", "Picture yourself there", ["The experience", "Plan a visit"], "Open on a relevant place or people photograph with a readable proposition. Follow with the services and practical visit details, then a clear action."),
    ],
  },
  {
    id: "editorial", label: "Portfolios & editorial", example: "A portfolio for an architectural photographer with three case studies.",
    match: /\b(portfolio|photographer|editorial|blog|publication|gallery|case studies)\b/i,
    options: [
      direction("editorial-gallery", "Work gallery", "catalog", "Explore selected work", ["Selected projects", "Project details"], "Give the work visual priority using large, consistently aligned crops. Order projects by relevance and use concise metadata and navigable case studies where appropriate."),
      direction("editorial-story", "Editorial story", "editorial", "Start with the story", ["Opening feature", "Related work"], "Lead with a short editorial introduction and a standout image or project. Use narrow reading widths and alternate text with evidence from the work."),
    ],
  },
  {
    id: "docs", label: "Docs", example: "A documentation site for a scheduling API with a quickstart and endpoint examples.",
    match: /\b(docs|documentation|api|sdk|reference)\b/i,
    options: [
      direction("docs-quickstart", "Quickstart", "workflow", "Get to the first result", ["Guided steps", "Helpful examples"], "Put the first useful action or worked example up front. Organize the next steps around what the visitor needs to complete and show expected outputs."),
      direction("docs-reference", "Reference & lookup", "record", "Find the detail you need", ["Topic index", "Detail and examples"], "Prioritize lookup. Use a stable topic index, short headings and concrete examples beside their explanations. For tools, keep the primary input and output together."),
    ],
  },
  {
    id: "interactive", label: "Interactive tools", example: "An interactive tool for comparing the cost of two train trip itineraries.",
    match: /\b(calculator|interactive tool|quiz|estimator|interactive exhibit)\b/i,
    options: [
      direction("interactive-calculator", "Input and result", "record", "Try your own scenario", ["Inputs and live result", "How it works"], "Put interactive inputs and a live result together in the opening. Add domain-specific defaults and explain assumptions below. Use only relevant inputs and avoid a marketing intro that pushes the tool down."),
      direction("interactive-explorer", "Guided explorer", "workflow", "Explore one step at a time", ["Selection and details", "Next choices"], "Start with a choice the visitor can make. Reveal a useful result or detail panel from the selection, preserve context across steps, and make it easy to go back."),
    ],
  },
] as const;

export type DirectionGroup = (typeof directionGroups)[number];

export function recommendGroup(brief: string): DirectionGroup | undefined {
  const priority = ["interactive", "docs", "editorial", "commerce", "workspace", "service", "software"];
  return priority
    .map((id) => directionGroups.find((group) => group.id === id))
    .find((group) => group?.match.test(brief));
}

export function findDirection(id: string | undefined) {
  return directionGroups.flatMap((group) => group.options).find((option) => option.id === id);
}
