import type { UINode } from "@/engine/schemas/siteV2";

export function siteAnchorAliases(node: UINode): string | undefined {
  const authored = typeof node.props.id === "string" ? node.props.id.trim() : "";
  const shortId = node.id.replace(/^(?:home-)?section-/, "").replace(/-section$/, "");
  const aliases = [authored, shortId];
  if (node.type === "ProductMockupStage") aliases.push("preview", "product-preview");
  if (node.type === "ContactForm") aliases.push("contact", "request-demo", "get-a-demo");
  return [...new Set(aliases.filter((alias) => /^[a-z0-9-]+$/i.test(alias) && alias !== node.id))].join(" ") || undefined;
}

export function findSiteAnchor(fragment: string): HTMLElement | null {
  return document.getElementById(fragment) ??
    document.querySelector<HTMLElement>(`[data-compose-anchor~="${fragment}"]`) ??
    document.getElementById(`${fragment}-section`) ??
    (/(?:^|-)preview$/.test(fragment)
      ? document.querySelector<HTMLElement>('[data-compose-anchor~="preview"]')
      : null);
}
