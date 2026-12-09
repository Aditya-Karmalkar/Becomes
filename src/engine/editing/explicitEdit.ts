import { z } from "zod";
import { canEditTextField, chromeTargets, listNodes, readNodeTarget, readTextField } from "@/engine/editing/editTargets";
import type { PatchPayload, PatchOperation } from "@/engine/editing/patchEngine";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

const selectedCopySchema = z.strictObject({ text: z.string().max(3000), summary: z.string().max(240).optional() });

export function exactComponentEdit(spec: SiteSpecV2, pagePath: string, targetId: string, instruction: string): PatchPayload | null {
  const { nodeId } = readNodeTarget(targetId);
  const page = spec.pages.find((candidate) => candidate.path === pagePath);
  const node = page && listNodes(page.root).find((candidate) => candidate.id === nodeId);
  if (!node || node === page?.root) return null;
  const command = instruction.trim().replace(/[.!]$/, "").toLowerCase();
  let operation: PatchOperation | undefined;
  const buttonStyle = /^(?:make|set|change) (?:it|(?:(?:the|this) )?button)(?: to)? (dark green|forest green|black|pill[- ]shaped|fully rounded|rounded|square)$/.exec(command)?.[1];
  const align = /^(?:(?:center|centre) (?:it|(?:the |this )?(?:section|text|heading))|align (?:it|(?:the |this )?(?:section|text|heading))(?: to the)? (left|center|centre))$/.exec(command);
  const spacing = /^(?:make|set) (?:it|(?:the |this )?section)(?: to)? (compact|spacious)$/.exec(command)?.[1];
  if (node.type === "Button" && buttonStyle) {
    const props = buttonStyle === "black" ? { tone: "ink" } : buttonStyle.endsWith("green") ? { tone: "forest" }
      : { corner: buttonStyle === "square" ? "square" : buttonStyle === "rounded" ? "soft" : "pill" };
    operation = { op: "updateProps", nodeId, pagePath, props };
  } else if (align && ["Heading", "Text", "Stack", "Section", "Container", "Cluster"].includes(node.type)) {
    operation = { op: "updateLayout", nodeId, pagePath, layout: { align: align[1] === "left" ? "left" : "center" } };
  } else if (node.type === "Section" && (spacing === "compact" || spacing === "spacious")) {
    operation = { op: "updateLayout", nodeId, pagePath, layout: { paddingY: spacing } };
  }
  return operation ? { summary: "Updated the selected component.", operations: [operation] } : null;
}

export function selectedCopyPatch(output: unknown, pagePath: string, targetId?: string): PatchPayload | null {
  if (!targetId) return null;
  const { nodeId, field } = readNodeTarget(targetId);
  if (!field) return null;
  const parsed = selectedCopySchema.safeParse(output);
  if (!parsed.success) return null;
  return {
    summary: parsed.data.summary ?? "Updated the selected wording.",
    operations: [{ op: "updateTextField", pagePath, nodeId, field, text: parsed.data.text }],
  };
}

export function exactTextEdit(spec: SiteSpecV2, pagePath: string, targetId: string, instruction: string): PatchPayload | null {
  const replace = /^replace (?:the word )?(.+?)(?: in (?:the |this )?(?:heading|text|paragraph))? with (.+?)\.?$/i.exec(instruction.trim());
  if (replace) {
    const { nodeId, field } = readNodeTarget(targetId);
    const page = spec.pages.find((candidate) => candidate.path === pagePath);
    const node = page && listNodes(page.root).find((candidate) => candidate.id === nodeId);
    const property = field ?? (node?.type === "HeroStage" ? "headline" :
      node?.type === "Heading" || node?.type === "Text" ? "text" : undefined);
    const original = node && property && readTextField(node.props, property);
    const unquote = (value: string) => value.replace(/^["“]|["”]$/g, "").trim();
    const from = unquote(replace[1]);
    const to = unquote(replace[2]);
    if (original && property && from && to) {
      const matches = [...original.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu"))];
      const index = matches[0]?.index;
      if (matches.length === 1 && index !== undefined) return {
        summary: "Updated the selected wording.",
        operations: [{ op: "updateTextField", pagePath, nodeId, field: property, text: original.slice(0, index) + to + original.slice(index + from.length) }],
      };
    }
  }
  const mark = /^(?:use|set|show)(?: the| a)? (triangle|tiles|monogram)(?: logo| mark)?\.?$/i.exec(instruction.trim())?.[1]?.toLowerCase();
  if (targetId === chromeTargets.logo && (mark === "triangle" || mark === "tiles" || mark === "monogram")) {
    return { summary: "Updated the logo mark.", operations: [{ op: "updateNav", logo: { mark } }] };
  }
  const match = /^(?:(?:change|set|rename)(?: the)?(?: (?:button text|button label|text|wording|title|heading|headline|label|name|button|brand|link|it))?(?: to)?\s+|(?:replace with|use)\s+)?(?:"([^"]+)"|“([^”]+)”)\.?$/i.exec(instruction.trim());
  const direct = /^(?:(?:change|set|rename) (?:(?:the |this )?(?:button text|button label|text|wording|title|heading|headline|label|name|brand)|it) to|replace with|rename to) (.+)$/i.exec(instruction.trim());
  const text = (match?.[1] ?? match?.[2] ?? direct?.[1])?.trim();
  if (!text) return null;
  let op: PatchOperation;
  if (targetId === chromeTargets.brand && text.length <= 60) op = { op: "updateNav", brandName: text };
  else if (targetId === chromeTargets.cta && text.length <= 40) op = { op: "updateNav", primaryCtaLabel: text };
  else if (targetId === chromeTargets.pageTitle && text.length <= 80) op = { op: "updatePageTitle", pagePath, title: text };
  else if (targetId === chromeTargets.logo && text.length <= 3) op = { op: "updateNav", logo: { mark: "monogram", text } };
  else if (targetId.startsWith("@nav:") && text.length <= 80) op = { op: "updateNavItem", id: targetId.slice(5), label: text };
  else {
    const page = spec.pages.find((candidate) => candidate.path === pagePath);
    const { nodeId, field } = readNodeTarget(targetId);
    const node = page && listNodes(page.root).find((candidate) => candidate.id === nodeId);
    if (!node) return null;
    const key = field ?? ["headline", "heading", "title", "label", "text"].find((name) => canEditTextField(node, name));
    if (!key) return null;
    op = field ? { op: "updateTextField", pagePath, nodeId, field, text } :
      { op: "updateProps", pagePath, nodeId, props: { [key]: text } };
  }
  return { summary: "Updated the selected wording.", operations: [op] };
}
