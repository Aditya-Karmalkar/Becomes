import { normalizeRoutePath, type PageSpecV2, type SiteSpecV2, type UINode } from "@/engine/schemas/siteV2";
import { listNodes } from "@/engine/editing/editTargets";
import type { ProductExhibit } from "@/engine/design/productExhibit";

export function composeSpendHomepage(home: PageSpecV2, brand: string, exhibit: ProductExhibit): PageSpecV2 {
  return {
    ...home,
    chrome: "quiet",
    root: {
      id: "spend-evaluation", type: "Stack", props: {}, children: [
        { id: "spend-opening", type: "Section", props: {}, children: [
          { id: "spend-lead", type: "Stack", props: {}, layout: { maxWidth: "narrow", align: "center", gap: "sm" }, children: [
            { id: "spend-headline", type: "Heading", props: { role: "display", text: "Give teams cards. Keep control of spend." } },
            { id: "spend-description", type: "Text", props: { text: "Set a policy before a purchase, resolve exceptions as they happen, and keep the receipt with the transaction." } },
            { id: "spend-explore", type: "Button", props: { label: "Explore the workflow", path: "#spend-preview", weight: "primary" } },
          ] },
          { id: "spend-preview", type: "ProductMockupStage", props: {
            heading: "From card to close", windowTitle: brand + " · Spend controls", presentation: "hero", exhibit,
            demoViews: [
              { label: "Card policy", title: "Set a budget for software", status: "Policy active",
                detail: "The Finance team sets a monthly budget on its virtual card.",
                fields: [{ label: "Card", value: "Finance software" }, { label: "Monthly limit", value: "$2,000" }] },
              { label: "Approval", title: "Review a renewal", status: "Approved",
                detail: "The budget owner approves a $640 renewal before it is charged.",
                fields: [{ label: "Purchase", value: "Software renewal" }, { label: "Approved amount", value: "$640" }] },
              { label: "Reconciliation", title: "Match the receipt", status: "Ready for review",
                detail: "Finance checks the receipt and category on the same transaction.",
                fields: [{ label: "Receipt", value: "Attached" }, { label: "Category", value: "Software subscriptions" }] },
            ],
          } },
        ] },
        { id: "spend-capabilities", type: "Section", props: {}, layout: { edge: "rule" }, children: [
          { id: "spend-capabilities-content", type: "Container", props: {}, children: [
            { id: "spend-capabilities-heading", type: "Heading", props: { role: "section", text: "Set the rules before the card is used" } },
            { id: "spend-capabilities-grid", type: "Grid", props: {}, layout: { columns: 3, gap: "md" }, children: [
              { id: "spend-capability-card", type: "Card", props: { title: "Issue the right card", body: "Give people a card for a project, vendor, or recurring team budget." } },
              { id: "spend-capability-limits", type: "Card", props: { title: "Review exceptions", body: "Send requests above the agreed limit to the owner who can approve them." } },
              { id: "spend-capability-close", type: "Card", props: { title: "Close with evidence", body: "Review the receipt, owner, and category together before exporting a transaction." } },
            ] },
          ] },
        ] },
        { id: "spend-footer", type: "Footer", props: { columns: [
          { title: "Product", links: [{ label: "Spend controls", path: "#spend-preview" }, { label: "Capabilities", path: "#spend-capabilities" }] },
        ] } },
      ],
    },
  };
}

export function completeEnterpriseHomepage(site: SiteSpecV2, brief: string) {
  const home = site.pages.find((page) => page.path === "/" && ["marketing", "hybrid"].includes(page.surfaceType));
  if (!home?.root.children?.length) return;
  const nodes = listNodes(home.root);
  const ids = new Set(nodes.map((node) => node.id));
  const makeId = (base: string) => {
    let id = base;
    for (let n = 2; ids.has(id); n++) id = base + "-" + n;
    ids.add(id);
    return id;
  };
  const finance = /\b(?:spend|treasury|expense|corporate cards)\b/i.test(brief + " " + site.tagline);
  const topics = [
    { title: "Platform architecture", match: /architecture|how it works|platform overview/i,
      detail: finance ? "Follow a purchase from the cardholder through policy checks, approval, receipt collection, and reconciliation." : "Follow a request from intake through review and into the system that records the outcome." },
    { title: "Deployment and integrations", match: /deployment|rollout|integration|implementation/i,
      detail: finance ? "For a pilot, choose one spend category, agree who owns exceptions, and verify which transaction fields your accounting team needs." : "For a pilot, select one team, identify the systems it needs to connect, and agree on the handoff and review steps." },
  ];
  const sections = home.root.children;
  const insert = (section: UINode) => {
    const footer = sections.findIndex((node) => node.type === "Footer");
    sections.splice(footer < 0 ? sections.length : footer, 0, section);
  };
  const anchors = topics.map(({ title, match, detail }, index) => {
    const existing = sections.find((section) => {
      const content = listNodes(section);
      return !content.some((node) => node.type === "ProductMockupStage" || (node.type === "Heading" && node.props.role === "display")) &&
        content.some((node) => node.type === "Heading" && typeof node.props.text === "string" && match.test(node.props.text)) &&
        content.some((node) => node.type === "Text" && typeof node.props.text === "string" && node.props.text.trim().length >= 32);
    });
    const recoverySection = existing?.id === `evaluation-${index}` ? existing : undefined;
    if (existing && !recoverySection) return existing.id;
    const id = recoverySection?.id ?? makeId(title.toLowerCase().replace(/ /g, "-"));
    const visual: UINode = index === 0
      ? { id: makeId(id + "-workflow"), type: "Grid", layout: { columns: 3, gap: "md" }, props: {},
          children: (finance ? [
            ["Assign a card", "Choose a cardholder and the spend policy that applies."],
            ["Review the purchase", "Inspect exceptions and attach the receipt to the transaction."],
            ["Reconcile the record", "Check the amount, category, and evidence before posting."],
          ] : [
            ["Capture", "Record the request and the information the reviewer needs."],
            ["Review", "Assign an owner and resolve exceptions before handoff."],
            ["Record", "Verify that the final outcome is visible in the destination system."],
          ]).map(([title, body], i) => ({ id: makeId(id + "-step-" + i), type: "Card", props: { title, body } })) }
      : { id: makeId(id + "-questions"), type: "FaqAccordion", props: { heading: "Questions for a pilot", items: [
          { q: "Where should we start?", a: "Pick one team and a recurring workflow. Agree on who owns each decision before inviting more users." },
          { q: "What should we validate before rollout?", a: "Use example records to check required fields, approval steps, exception handling, and the handoff to your existing systems." },
        ] } };
    const section: UINode = {
      id, type: "Section", props: {}, layout: { edge: "rule" }, children: [
        { id: makeId(id + "-content"), type: "Container", props: {}, children: [
          { id: makeId(id + "-heading"), type: "Heading", props: { role: "section", text: title } },
          { id: makeId(id + "-detail"), type: "Text", props: { text: detail } },
          visual,
        ] },
      ],
    };
    if (recoverySection) sections[sections.indexOf(recoverySection)] = section;
    else insert(section);
    return id;
  });
  const buttons = nodes.filter((node) => node.type === "Button");
  const routes = new Set(site.pages.map((page) => page.path));
  const isContact = (label: string) => /\b(?:sales|demo|contact)\b/i.test(label);
  let contact = nodes.find((node) => node.type === "ContactForm")?.id;
  if (!contact && buttons.some((node) => isContact(String(node.props.label ?? "")))) {
    contact = makeId("evaluation-contact");
    insert({ id: contact, type: "ContactForm",
      props: { heading: "Plan an evaluation", submitLabel: "Try the request form" } });
  }
  for (const { props } of buttons) {
    const path = typeof props.path === "string" ? props.path : "";
    const label = String(props.label ?? "");
    const anchor = /^(?:\/)?#(.+)$/.exec(path)?.[1];
    if (anchor ? ids.has(anchor) : path && path !== "/" && routes.has(normalizeRoutePath(path))) continue;
    if (contact && isContact(label)) props.path = "#" + contact;
    else if (/\b(?:docs|documentation|integration|security|deployment)\b/i.test(label)) {
      props.label = "View deployment details";
      props.path = "#" + anchors[1];
    }
  }
  if (!nodes.some((node) => node.type === "Footer")) {
    const links = topics.map(({ title }, index) => ({ label: title, path: "#" + anchors[index] }));
    if (contact) links.push({ label: "Plan an evaluation", path: "#" + contact });
    sections.push({ id: makeId("evaluation-footer"), type: "Footer", props: {
      columns: [{ title: "Evaluation", links }],
    } });
  }
  if (sections.length > 16) {
    const remainder = sections.splice(15);
    sections.push({ id: makeId("evaluation-sections"), type: "Stack", props: {}, children: remainder });
  }
}

const wrappers = new Set(["Stack", "Section", "Container", "Grid", "Split", "Cluster"]);
const supporting = new Set(["Heading", "Text", "Button", "Badge", "Divider", "Footer"]);

/** Count actual body content, independent of how many wrappers the composer emitted. */
export function isIntroOnlyHomepage(page: PageSpecV2): boolean {
  if (page.path !== "/" || !["marketing", "hybrid"].includes(page.surfaceType)) return false;

  const body = (node: UINode): UINode[] =>
    wrappers.has(node.type) ? (node.children ?? []).flatMap(body) : [node];
  const content = body(page.root);
  if (content.some((node) => {
    if (node.type === "Card") return Boolean(node.props.body || node.children?.length);
    return !supporting.has(node.type);
  })) return false;

  // An editorial page can use text to explain the product. Copy inside the
  // opening alone does not count as a second section, even across paragraphs.
  const sections = (page.root.children ?? []).filter((node) =>
    node.type === "Section" || node.type === "Container"
  );
  const hasBodyCopy = sections.slice(1).some((section) => body(section).some((node) =>
    node.type === "Text" && typeof node.props.text === "string" && node.props.text.trim().length >= 32
  ));
  const headingCount = content.filter((node) =>
    node.type === "Heading" && typeof node.props.text === "string" && node.props.text.trim()
  ).length;
  const hasCopy = content.some((node) =>
    node.type === "Text" && typeof node.props.text === "string" && node.props.text.trim().length >= 32
  );
  return !hasBodyCopy && !(headingCount > 1 && hasCopy);
}
