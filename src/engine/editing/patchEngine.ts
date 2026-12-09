import { z } from "zod";
import { dnaFromPreset, ensureReadableDesignDNA } from "@/engine/design/dna";
import {
  dataRecordSchema,
  datasetStoreV2Schema,
  designDNASchema,
  layoutSpecSchema,
  navItemV2Schema,
  normalizeRoutePath,
  resolveNodeLayout,
  scheduleSlotSchema,
  siteSpecV2Schema,
  siteLogoSchema,
  uiNodeSchema,
  validateTreeIntegrity,
  type DesignDNA,
  type SiteSpecV2,
  type UINode,
} from "@/engine/schemas/siteV2";
import { canEditTextField, chromeTargets, defaultCompanySizes, listNodes, navItemTarget, readNodeTarget, readTextField } from "@/engine/editing/editTargets";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeRecord(obj: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (!FORBIDDEN_KEYS.has(k)) {
      clean[k] = v;
    }
  }
  return clean;
}

export const patchOperationSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("updateProps"),
    pagePath: z.string().optional(),
    nodeId: z.string().min(1),
    props: z.record(z.string(), z.unknown()),
  }),
  z.object({
    op: z.literal("updateLayout"),
    pagePath: z.string().optional(),
    nodeId: z.string().min(1),
    layout: layoutSpecSchema.unwrap(),
  }),
  z.object({
    op: z.literal("updateTextField"),
    pagePath: z.string().optional(),
    nodeId: z.string().min(1),
    field: z.string().regex(/^[a-zA-Z][\w]*(?:\.(?:[a-zA-Z][\w]*|\d+))*$/),
    text: z.string().max(3000),
  }),
  z.object({
    op: z.literal("updateDNA"),
    dna: designDNASchema.partial(),
  }),
  z.object({
    op: z.literal("addNode"),
    pagePath: z.string(),
    index: z.number().int().min(0).optional(),
    parentId: z.string().optional(),
    node: uiNodeSchema,
  }),
  z.object({
    op: z.literal("removeNode"),
    pagePath: z.string().optional(),
    nodeId: z.string().min(1),
  }),
  z.object({
    op: z.literal("moveNode"),
    pagePath: z.string(),
    nodeId: z.string().min(1),
    toIndex: z.number().int().min(0),
  }),
  z.object({
    op: z.literal("updateNav"),
    brandName: z.string().min(1).max(60).optional(),
    tagline: z.string().max(180).optional(),
    primaryCtaLabel: z.string().min(1).max(40).optional(),
    primaryCtaPath: z.string().optional(),
    logo: siteLogoSchema.optional(),
    items: z.array(navItemV2Schema).min(1).max(6).optional(),
  }),
  z.object({
    op: z.literal("updateNavItem"),
    id: z.string().min(1),
    label: z.string().trim().min(1).max(80).optional(),
    path: z.string().optional(),
  }),
  z.object({
    op: z.literal("updatePageTitle"),
    pagePath: z.string(),
    title: z.string().trim().min(1).max(80),
  }),
  z.object({
    op: z.literal("updateDataset"),
    records: z.array(dataRecordSchema).max(24).optional(),
    metrics: datasetStoreV2Schema.shape.metrics.optional(),
    products: datasetStoreV2Schema.shape.products.optional(),
    scheduleSlots: z.array(scheduleSlotSchema).max(24).optional(),
    docsSections: datasetStoreV2Schema.shape.docsSections.optional(),
  }),
  z.object({
    op: z.literal("fullRegenerate"),
  }),
]);

export const patchPayloadSchema = z.object({
  summary: z.string().max(240).default("Applied visual edit"),
  operations: z.array(patchOperationSchema).min(1).max(16),
});

export type PatchPayload = z.infer<typeof patchPayloadSchema>;
export type PatchOperation = z.infer<typeof patchOperationSchema>;

export interface ApplyPatchResult {
  nextSpec: SiteSpecV2;
  fullRegenerateRequested: boolean;
  repairs: string[];
  error?: string;
}

function updateNodeTree(
  node: UINode,
  targetId: string,
  updater: (n: UINode) => UINode
): { node: UINode; matched: boolean } {
  if (node.id === targetId) {
    return { node: updater(node), matched: true };
  }
  if (!node.children || node.children.length === 0) {
    return { node, matched: false };
  }
  let matched = false;
  const nextChildren = node.children.map((child) => {
    const res = updateNodeTree(child, targetId, updater);
    if (res.matched) matched = true;
    return res.node;
  });
  return matched ? { node: { ...node, children: nextChildren }, matched: true } : { node, matched: false };
}

function applyDnaMerge(current: DesignDNA, patch: Partial<DesignDNA>): DesignDNA {
  let next: DesignDNA = { ...current };

  if (patch.mode && patch.mode !== current.mode) {
    const baseModeDna = dnaFromPreset(patch.mode === "dark" ? "dark-tech" : "cobalt-sky");
    next = {
      ...baseModeDna,
      accent: patch.accent ?? current.accent,
      accentHover: patch.accentHover ?? current.accentHover,
      accentBorder: patch.accentBorder ?? current.accentBorder,
      displayFont: patch.displayFont ?? current.displayFont,
      bodyFont: patch.bodyFont ?? current.bodyFont,
      monoFont: patch.monoFont ?? current.monoFont,
      radiusStyle: patch.radiusStyle ?? current.radiusStyle,
      heroStyle: patch.heroStyle ?? current.heroStyle,
      visualConcept: patch.visualConcept ?? current.visualConcept,
      referenceIds: patch.referenceIds ?? current.referenceIds,
    };
  }

  next = { ...next, ...patch };
  return ensureReadableDesignDNA(next);
}

export function applyV2Patch(spec: SiteSpecV2, payload: PatchPayload, scope?: { pagePath: string; targetId: string }): ApplyPatchResult {
  const reject = (error: string): ApplyPatchResult => ({ nextSpec: spec, fullRegenerateRequested: false, repairs: [], error });
  // Some edit models express a layout setting as a string replacement.
  const layoutShape = layoutSpecSchema.unwrap();
  const operations = payload.operations.map((op): PatchOperation => {
    if (op.op === "updateTextField" && op.field.startsWith("props.")) {
      const { nodeId } = op;
      const targetPath = op.pagePath ?? scope?.pagePath;
      const pages = targetPath ? spec.pages.filter((page) => page.path === normalizeRoutePath(targetPath)) : spec.pages;
      const node = pages.flatMap((page) => listNodes(page.root)).find((candidate) => candidate.id === nodeId);
      const field = op.field.slice("props.".length);
      if (node && readTextField(node.props, op.field) === undefined && readTextField(node.props, field) !== undefined) {
        op = { ...op, field };
      }
    }
    if (op.op !== "updateTextField" || !scope || readNodeTarget(scope.targetId).field) return op;
    const key = op.field.replace(/^layout\./, "");
    if (!layoutShape.keyof().safeParse(key).success) return op;
    const page = spec.pages.find((candidate) => candidate.path === scope.pagePath);
    const node = page && listNodes(page.root).find((candidate) => candidate.id === op.nodeId);
    if (!op.field.startsWith("layout.") && node && readTextField(node.props, key) !== undefined) return op;
    const layout = layoutShape.safeParse({ [key]: op.text });
    return layout.success ? { op: "updateLayout", pagePath: op.pagePath, nodeId: op.nodeId, layout: layout.data } : op;
  });
  payload = { ...payload, operations };
  if (scope) {
    const pagePath = normalizeRoutePath(scope.pagePath);
    const page = spec.pages.find((item) => item.path === pagePath);
    if (!page) return reject("The selected page is no longer available.");
    const { nodeId, field } = readNodeTarget(scope.targetId);
    const selectedNode = listNodes(page.root).find((node) => node.id === nodeId);
    const scopedIds = new Set(selectedNode ? listNodes(selectedNode).map((node) => node.id) : []);
    const allowedNavFields: Partial<Record<string, string[]>> = {
      [chromeTargets.brand]: ["brandName"],
      [chromeTargets.logo]: ["logo"],
      [chromeTargets.navbar]: ["items", "primaryCtaLabel", "primaryCtaPath"],
      [chromeTargets.cta]: ["primaryCtaLabel", "primaryCtaPath"],
    };
    const allowed = payload.operations.every((op) => {
      if ("pagePath" in op && op.pagePath && normalizeRoutePath(op.pagePath) !== pagePath) return false;
      if (op.op === "updateNav") {
        const fields = allowedNavFields[scope.targetId];
        const updates = Object.keys(op).filter((key) => key !== "op");
        return fields && updates.length > 0 && updates.every((key) => fields.includes(key));
      }
      if (op.op === "updateNavItem") {
        return (scope.targetId === chromeTargets.navbar || scope.targetId === navItemTarget(op.id)) &&
          spec.navigation.items.some((item) => item.id === op.id) && Boolean(op.label || op.path);
      }
      if (op.op === "updatePageTitle") return scope.targetId === chromeTargets.pageTitle;
      if (field) {
        if (!selectedNode || !canEditTextField(selectedNode, field) || !("nodeId" in op) || op.nodeId !== nodeId) return false;
        return (op.op === "updateTextField" && op.field === field) ||
          (op.op === "updateProps" && !field.includes(".") && typeof op.props[field] === "string" && Object.keys(op.props).length === 1);
      }
      if (op.op === "addNode") {
        return Boolean(op.parentId && scopedIds.has(op.parentId) &&
          listNodes(page.root).some((node) => node.id === op.parentId && ["Section", "Container", "Stack", "Grid", "Split", "Cluster", "Card"].includes(node.type)));
      }
      return "nodeId" in op && scopedIds.has(op.nodeId);
    });
    if (!allowed) return reject("The edit did not match the selected element. Try a more specific instruction.");
    payload = { ...payload, operations: payload.operations.map((op) => "nodeId" in op ? { ...op, pagePath } : op) };
  }
  if (payload.operations.some((op) => op.op === "fullRegenerate")) {
    return {
      nextSpec: spec,
      fullRegenerateRequested: true,
      repairs: [],
    };
  }

  const repairs: string[] = [];
  const draft: SiteSpecV2 = structuredClone(spec);

  for (const op of payload.operations) {
    if (op.op === "updateDNA") {
      draft.designDNA = applyDnaMerge(draft.designDNA, op.dna);
      continue;
    }

    if (op.op === "updateNav") {
      if (op.brandName) draft.brandName = op.brandName;
      if (op.tagline) draft.tagline = op.tagline;
      if (op.primaryCtaLabel) draft.navigation.primaryCtaLabel = op.primaryCtaLabel;
      if (op.primaryCtaPath) {
        const path = normalizeRoutePath(op.primaryCtaPath);
        if (!draft.pages.some((page) => page.path === path)) return reject("The header button must link to an existing page.");
        draft.navigation.primaryCtaPath = path;
      }
      if (op.logo) draft.navigation.logo = op.logo;
      if (op.items) {
        if (new Set(op.items.map((item) => item.id)).size !== op.items.length ||
          op.items.some((item) => item.kind === "page" && !draft.pages.some((page) => page.path === item.path))) {
          return reject("Navigation links must have unique IDs and point to existing pages.");
        }
        draft.navigation.items = op.items;
      }
      continue;
    }

    if (op.op === "updateNavItem") {
      const item = draft.navigation.items.find((candidate) => candidate.id === op.id);
      if (!item) return reject("The navigation link was not found.");
      if (op.label) item.label = op.label;
      if (op.path) {
        const path = normalizeRoutePath(op.path);
        if (!draft.pages.some((page) => page.path === path)) return reject("The link must point to an existing page.");
        item.kind = "page";
        item.path = path;
      }
      continue;
    }

    if (op.op === "updatePageTitle") {
      const page = draft.pages.find((candidate) => candidate.path === normalizeRoutePath(op.pagePath));
      if (!page) return reject("The page title was not found.");
      page.title = op.title;
      continue;
    }

    if (op.op === "updateDataset") {
      if (op.records) draft.datasets.records = op.records;
      if (op.metrics) draft.datasets.metrics = op.metrics;
      if (op.products) draft.datasets.products = op.products;
      if (op.scheduleSlots) draft.datasets.scheduleSlots = op.scheduleSlots;
      if (op.docsSections) draft.datasets.docsSections = op.docsSections;
      continue;
    }

    if (op.op === "updateTextField") {
      const segments = op.field.split(".");
      if (segments.some((segment) => FORBIDDEN_KEYS.has(segment))) return reject("That property cannot be edited.");
      const pagePath = op.pagePath ? normalizeRoutePath(op.pagePath) : null;
      const targetPages = pagePath ? draft.pages.filter((page) => page.path === pagePath) : draft.pages;
      const node = targetPages.flatMap((page) => listNodes(page.root)).find((candidate) => candidate.id === op.nodeId);
      if (!node || !canEditTextField(node, op.field)) return reject("The selected text was not found.");
      if (node.type === "ContactForm" && segments[0] === "companySizes" && !node.props.companySizes) {
        node.props.companySizes = [...defaultCompanySizes];
      }
      let record = node.props;
      for (const name of segments.slice(0, -1)) record = record[name] as Record<string, unknown>;
      record[segments[segments.length - 1]] = op.text;
      continue;
    }

    if (op.op === "updateProps" || op.op === "updateLayout") {
      const targetPath = op.pagePath ? normalizeRoutePath(op.pagePath) : null;
      let applied = false;

      draft.pages = draft.pages.map((page) => {
        if (targetPath && normalizeRoutePath(page.path) !== targetPath) return page;
        const res = updateNodeTree(page.root, op.nodeId, (n) => op.op === "updateProps"
          ? { ...n, props: { ...n.props, ...sanitizeRecord(op.props) } }
          : { ...n, layout: { ...resolveNodeLayout(n), ...op.layout } });
        if (res.matched) applied = true;
        return { ...page, root: res.node };
      });

      if (!applied) {
        if (scope) return reject("The selected element was not found.");
        repairs.push(`updateProps target "${op.nodeId}" was not found`);
      }
      continue;
    }

    if (op.op === "addNode") {
      const targetPath = normalizeRoutePath(op.pagePath);
      const page = draft.pages.find((p) => normalizeRoutePath(p.path) === targetPath);
      if (!page) {
        repairs.push(`addNode target page "${targetPath}" missing`);
        continue;
      }
      const existingIds = new Set(listNodes(page.root).map((c) => c.id));
      const newNode: UINode = {
        ...op.node,
        id: existingIds.has(op.node.id) ? `${op.node.id}-${Date.now().toString(36)}` : op.node.id,
        props: sanitizeRecord(op.node.props),
      };
      const added = updateNodeTree(page.root, op.parentId ?? page.root.id, (parent) => {
        const children = [...(parent.children ?? [])];
        const insertAt =
          typeof op.index === "number"
            ? Math.max(0, Math.min(op.index, children.length))
            : Math.max(0, children.length - 1);
        children.splice(insertAt, 0, newNode);
        return { ...parent, children };
      });
      if (!added.matched && scope) return reject("The selected container was not found.");
      page.root = added.node;
      continue;
    }

    if (op.op === "removeNode") {
      const targetPath = op.pagePath ? normalizeRoutePath(op.pagePath) : null;
      for (const page of draft.pages) {
        if (targetPath && normalizeRoutePath(page.path) !== targetPath) continue;
        const parent = listNodes(page.root).find((node) => node.children?.some((child) => child.id === op.nodeId));
        if (parent) page.root = updateNodeTree(page.root, parent.id, (node) => ({
          ...node, children: node.children?.filter((child) => child.id !== op.nodeId),
        })).node;
      }
      continue;
    }

    if (op.op === "moveNode") {
      const targetPath = normalizeRoutePath(op.pagePath);
      const page = draft.pages.find((p) => normalizeRoutePath(p.path) === targetPath);
      if (!page) continue;
      const parent = listNodes(page.root).find((node) => node.children?.some((child) => child.id === op.nodeId));
      if (!parent?.children) continue;
      const children = [...parent.children];
      const fromIdx = children.findIndex((c) => c.id === op.nodeId);
      if (fromIdx === -1) continue;
      const [item] = children.splice(fromIdx, 1);
      const toIdx = Math.max(0, Math.min(op.toIndex, children.length));
      children.splice(toIdx, 0, item);
      page.root = updateNodeTree(page.root, parent.id, (node) => ({ ...node, children })).node;
    }
  }

  if (scope && JSON.stringify(draft) === JSON.stringify(spec)) return reject("The selected element already matches the requested change.");
  draft.revision = spec.revision + 1;
  draft.summary = payload.summary;

  const integrityErrors = validateTreeIntegrity(draft.pages);
  if (integrityErrors.length > 0) {
    return {
      nextSpec: spec,
      fullRegenerateRequested: false,
      repairs,
      error: `Integrity guard rejected patch: ${integrityErrors[0]}`,
    };
  }

  const parsed = siteSpecV2Schema.safeParse(draft);
  if (!parsed.success) {
    return {
      nextSpec: spec,
      fullRegenerateRequested: false,
      repairs,
      error: `Schema guard rejected patch: ${parsed.error.issues[0]?.message ?? "invalid spec"}`,
    };
  }

  return {
    nextSpec: parsed.data,
    fullRegenerateRequested: false,
    repairs,
  };
}
