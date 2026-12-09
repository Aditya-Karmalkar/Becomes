import { listNodes, readTextField } from "@/engine/editing/editTargets";
import { applyV2Patch, patchOperationSchema } from "@/engine/editing/patchEngine";
import { selectedCopyPatch } from "@/engine/editing/explicitEdit";
import { normalizeRoutePath, type SiteSpecV2 } from "@/engine/schemas/siteV2";
import { completedObjects } from "./lines";
import type { LivingProgress } from "./protocol";

const safeTextFields = new Set(["text", "headline", "subheadline", "heading", "subheading", "label", "title",
  "body", "context", "detail", "description", "caption", "primaryCtaLabel", "secondaryCtaLabel", "submitLabel",
  "eyebrow", "subtitle", "subcopy", "brandName", "tagline"]);

export function watchEditPreview(spec: SiteSpecV2, path: string, targetId: string | undefined, publish: LivingProgress) {
  const pagePath = normalizeRoutePath(path);
  const page = spec.pages.find((candidate) => candidate.path === pagePath);
  if (!page) return {};
  const nodes = listNodes(page.root);
  let emitted = false;
  let seen = 0;
  let lastClosingBrace = -1;
  return {
    onText(buffer: string) {
      const closingBrace = buffer.lastIndexOf("}");
      if (closingBrace <= lastClosingBrace) return;
      lastClosingBrace = closingBrace;
      let complete: unknown[];
      if (buffer.includes('"operations"')) {
        complete = completedObjects(buffer, "operations").slice(0, 16);
      } else if (targetId?.startsWith("@field:")) {
        try {
          const start = buffer.indexOf("{");
          const object = JSON.parse(buffer.slice(start, closingBrace + 1));
          complete = selectedCopyPatch(object, pagePath, targetId)?.operations ?? [];
        } catch { return; }
      } else return;
      for (const raw of complete.slice(seen)) {
        const parsed = patchOperationSchema.safeParse(raw);
        if (!parsed.success) continue;
        const op = parsed.data;
        if (op.op === "updateTextField" && op.field.startsWith("props.")) op.field = op.field.slice("props.".length);
        if ((op.op !== "updateProps" && op.op !== "updateTextField") ||
            (op.pagePath && normalizeRoutePath(op.pagePath) !== pagePath)) continue;
        const previous = nodes.find((node) => node.id === op.nodeId);
        if (!previous) continue;
        const fields = op.op === "updateTextField" ? [op.field] : Object.keys(op.props);
        // Behavior and its label may depend on each other. Keep mixed operations atomic.
        if (!fields.length || fields.length > 8 || fields.some((field) => !safeTextFields.has(field.split(".").at(-1)!) ||
          readTextField(previous.props, field) === undefined)) continue;
        const applied = applyV2Patch(spec, { summary: "Text preview", operations: [op] }, { pagePath, targetId: targetId ?? op.nodeId });
        if (applied.error) continue;
        const nextPage = applied.nextSpec.pages.find((candidate) => candidate.path === pagePath);
        const next = nextPage && listNodes(nextPage.root).find((node) => node.id === op.nodeId);
        if (!next) continue;
        const changes = fields.flatMap((field) => {
          const text = readTextField(next.props, field);
          return typeof text === "string" && text.length <= 3000 && text !== readTextField(previous.props, field)
            ? [{ page: pagePath, node: op.nodeId, field, text }] : [];
        });
        if (changes.length) {
          emitted = true;
          publish({ type: "text", changes });
        }
      }
      seen = complete.length;
    },
    onStreamReset() {
      seen = 0;
      lastClosingBrace = -1;
      if (emitted) publish({ type: "restore" });
      emitted = false;
    },
  };
}
