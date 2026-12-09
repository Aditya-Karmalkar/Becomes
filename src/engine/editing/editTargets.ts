import type { SiteSpecV2, UINode } from "@/engine/schemas/siteV2";

export const chromeTargets = {
  brand: "@brand",
  logo: "@logo",
  navbar: "@navbar",
  cta: "@navbar-action",
  pageTitle: "@page-title",
} as const;

export const navItemTarget = (id: string) => "@nav:" + id;
export const fieldTarget = (nodeId: string, field: string) => "@field:" + encodeURIComponent(nodeId) + ":" + field;

export function editTargetAttributes(id: string, selected: string | null, enabled: boolean, focusable = false) {
  return enabled ? {
    "data-edit-target": id,
    "data-edit-selected": selected === id || undefined,
    tabIndex: focusable ? 0 : undefined,
  } : {};
}

export function readNodeTarget(id: string) {
  const match = /^@field:([^:]+):([a-zA-Z][\w]*(?:\.(?:[a-zA-Z][\w]*|\d+))*)$/.exec(id);
  if (!match) return { nodeId: id, field: undefined };
  try {
    return { nodeId: decodeURIComponent(match[1]), field: match[2] };
  } catch {
    return { nodeId: id, field: undefined };
  }
}

export function listNodes(node: UINode): UINode[] {
  return [node, ...(node.children ?? []).flatMap(listNodes)];
}

export function readTextField(props: Record<string, unknown>, path: string): string | undefined {
  let value: unknown = props;
  for (const part of path.split(".")) {
    if (value === null || typeof value !== "object" || !Object.hasOwn(value, part)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === "string" ? value : undefined;
}

const textDefaults: Partial<Record<UINode["type"], readonly string[]>> = {
  Button: ["label"],
  Badge: ["label"],
  Card: ["title", "meta", "body"],
  HeroStage: ["headline", "subheadline", "primaryCtaLabel"],
  ContactForm: ["heading", "submitLabel", "emailLabel", "sizeLabel", "companySizes.0", "companySizes.1", "companySizes.2"],
  DataTableCrud: ["title"],
  ProductMockupStage: ["heading"],
  Footer: ["brandName", "tagline"],
};

export const defaultCompanySizes = ["1–19", "20–100", "100+"];

export function canEditTextField(node: UINode, field: string) {
  return readTextField(node.props, field) !== undefined ||
    (textDefaults[node.type]?.includes(field) === true && !Object.hasOwn(node.props, field.split(".")[0]));
}

export function editableCopyFields(node: UINode): string[] {
  const fields = new Set<string>();
  const textKeys = /^(?:text|label|heading|headline|subheading|subheadline|title|subtitle|caption|body|detail|description|status|name|question|answer|brandName|tagline|\w+Label)$/;
  const scan = (value: unknown, path: string, depth: number) => {
    if (fields.size >= 60 || depth > 6) return;
    if (typeof value === "string") {
      if (textKeys.test(path.split(".").at(-1) ?? "") || /^companySizes\.\d+$/.test(path)) fields.add(path);
    } else if (value && typeof value === "object") {
      for (const [key, entry] of Object.entries(value)) {
        if (/^(?:[a-zA-Z]\w*|\d+)$/.test(key)) scan(entry, path ? path + "." + key : key, depth + 1);
      }
    }
  };
  scan(node.props, "", 0);
  for (const field of textDefaults[node.type] ?? []) {
    if (canEditTextField(node, field)) fields.add(field);
  }
  return [...fields];
}

export function matchingTextField(props: Record<string, unknown>, text: string): string | undefined {
  const matches: string[] = [];
  const walk = (value: unknown, path: string, depth: number) => {
    if (typeof value === "string" && value.trim() === text) matches.push(path);
    else if (value && typeof value === "object" && depth < 6) {
      for (const [key, child] of Object.entries(value)) {
        if (/^(?:[a-zA-Z][\w]*|\d+)$/.test(key)) walk(child, path ? path + "." + key : key, depth + 1);
      }
    }
  };
  if (text) walk(props, "", 0);
  return matches.length === 1 ? matches[0] : undefined;
}

export function editTargetLabel(spec: SiteSpecV2, path: string, id: string): string {
  if (id === chromeTargets.brand) return "Brand name";
  if (id === chromeTargets.logo) return "Logo";
  if (id === chromeTargets.navbar) return "Navigation";
  if (id === chromeTargets.cta) return "Header button";
  if (id === chromeTargets.pageTitle) return "Page title";
  if (id.startsWith("@nav:")) return spec.navigation.items.find((item) => navItemTarget(item.id) === id)?.label ?? "Navigation link";
  const page = spec.pages.find((candidate) => candidate.path === path);
  const target = readNodeTarget(id);
  const node = page && listNodes(page.root).find((candidate) => candidate.id === target.nodeId);
  if (!node) return "Selected element";
  if (target.field) return readTextField(node.props, target.field) ?? "Selected text";
  const title = node.props.text ?? node.props.label ?? node.props.headline ?? node.props.heading ?? node.props.title;
  return typeof title === "string" && title.trim() ? title.trim() : node.type;
}
