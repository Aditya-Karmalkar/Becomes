import { resolveNodeLayout, type PageSpecV2, type UINode } from "@/engine/schemas/siteV2";
import { resolveProductExhibit, type ProductExhibit } from "@/engine/design/productExhibit";

function descendants(node: UINode): UINode[] {
  return [node, ...(node.children ?? []).flatMap(descendants)];
}

const openingContent = new Set(["Section", "Container", "Stack", "Cluster", "Heading", "Text", "Button", "Badge"]);
const previewContent = new Set([...openingContent, "Split", "Grid", "ProductMockupStage"]);

/** Bring a standalone product demonstration into the introduction on product homepages. */
export function composeProductOpening(page: PageSpecV2, brandName: string, exhibit: ProductExhibit): PageSpecV2 {
  if (!["marketing", "hybrid"].includes(page.surfaceType)) return page;

  const setExhibit = (node: UINode): UINode => ({
    ...node,
    props: node.type === "ProductMockupStage"
      ? { ...node.props, exhibit: resolveProductExhibit(node.props.exhibit, exhibit) }
      : node.props,
    children: node.children?.map(setExhibit),
  });
  page = { ...page, root: setExhibit(page.root) };
  const [intro, demoSection, ...rest] = page.root.children ?? [];
  if (page.path !== "/" || intro?.type !== "Section") return page;

  const openingStack = intro.children?.find((node) => node.type === "Stack" && resolveNodeLayout(node)?.maxWidth === "narrow");
  const openingPreview = openingStack?.children?.find((node) => node.type === "ProductMockupStage" && node.props.presentation === "hero");
  if (openingStack && openingPreview && descendants(intro).filter((node) => node.type === "ProductMockupStage").length === 1) {
    return {
      ...page,
      root: {
        ...page.root,
        children: [{
          ...intro,
          children: (intro.children ?? []).flatMap((node) => node === openingStack
            ? [{ ...node, children: node.children?.filter((child) => child !== openingPreview) }, openingPreview]
            : [node]),
        }, ...(page.root.children ?? []).slice(1)],
      },
    };
  }

  if (demoSection?.type !== "Section") return page;

  const lead = descendants(intro);
  const demo = descendants(demoSection);
  const heading = lead.find((node) => node.type === "Heading" && node.props.role === "display");
  const previews = demo.filter((node) => node.type === "ProductMockupStage");
  if (!heading || !lead.every((node) => openingContent.has(node.type)) ||
      previews.length !== 1 || !demo.every((node) => previewContent.has(node.type)) ||
      demo.some((node) => node.type === "Button")) return page;

  const [preview] = previews;
  const candidate = preview.props.heading;
  const centerLead = (node: UINode): UINode => {
    const replaceTitle = node === heading && String(node.props.text).trim().toLowerCase() === brandName.trim().toLowerCase();
    return {
      ...node,
      layout: { ...node.layout, align: "center" },
      props: replaceTitle && typeof candidate === "string" && candidate.trim()
        ? { ...node.props, text: candidate }
        : node.props,
      children: node.children?.map(centerLead),
    };
  };

  return {
    ...page,
    root: {
      ...page.root,
      children: [{
        ...intro,
        layout: { ...intro.layout, paddingY: "normal", surfaceRole: "canvas" },
        children: [
          ...(intro.children ?? []).map(centerLead),
          {
            ...demoSection,
            layout: { paddingY: "compact" },
            children: [{ ...preview, props: { ...preview.props, presentation: "hero" } }],
          },
        ],
      }, ...rest],
    },
  };
}
