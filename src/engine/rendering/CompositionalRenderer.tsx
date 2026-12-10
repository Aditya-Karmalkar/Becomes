"use client";

import React from "react";
import { LayoutGrid, Menu, X } from "lucide-react";
import { compositionCss, compositionRail } from "@/engine/rendering/compositionStyles";
import { SectionBackdrop } from "@/engine/rendering/SectionBackdrop";
import { MAX_TREE_DEPTH, resolveNodeLayout, type UINode } from "@/engine/schemas/siteV2";
import { useSessionV2 } from "@/engine/state/sessionStore";
import { siteAnchorAliases } from "@/engine/rendering/siteAnchors";
import { canEditTextField, chromeTargets, editTargetAttributes, fieldTarget, listNodes, matchingTextField, navItemTarget, readNodeTarget } from "@/engine/editing/editTargets";
import { resolveProductExhibit, selectProductExhibit, type ProductExhibit } from "@/engine/design/productExhibit";
import { HeroStageV2 } from "@/engine/rendering/HeroStageV2";
import { PrimitiveNodeV2, resolveSurfaceStyle } from "@/engine/rendering/PrimitiveComponentsV2";
import {
  BillingViewV2,
  CommerceCatalogV2,
  DataTableCrudV2,
  DocsReaderV2,
  KanbanBoardV2,
  MetricStripV2,
  OnboardingFlowV2,
  ScheduleTimelineV2,
} from "@/engine/rendering/WorkspaceComponentsV2";
import {
  ComparisonBlockV2,
  ContactFormV2,
  CtaBandV2,
  FaqAccordionV2,
  FeatureBentoV2,
  FooterV2,
  InteractiveTabsV2,
  PricingSectionV2,
  ProductMockupStageV2,
  WorkflowDiagramV2,
} from "@/engine/rendering/MarketingComponentsV2";
import { dnaBackgroundPattern, dnaToCssVars, pillRadiusClass } from "@/engine/rendering/themeTokens";
import { LiveCopy, LivingCopyContext } from "@/engine/living/LiveCopy";
import { useLayoutMorph } from "@/engine/living/useLayoutMorph";
import "@/engine/living/livingCanvas.css";

function hasQuietProductPreview(node: UINode, fallback: ProductExhibit): boolean {
  if (node.type === "ProductMockupStage") {
    const exhibit = resolveProductExhibit(node.props.exhibit, fallback);
    return exhibit === "window" || exhibit === "connections";
  }
  return Boolean(node.children?.some((child) => hasQuietProductPreview(child, fallback)));
}

function RenderNode({
  node,
  depth,
  sectionPickerActive,
  insideRail = false,
}: {
  node: UINode;
  depth: number;
  sectionPickerActive?: boolean;
  insideRail?: boolean;
}) {
  const { spec, currentPath, selectedNodeId } = useSessionV2();
  const living = React.useContext(LivingCopyContext);
  const liveNode = living && depth > 1 ? {
    "data-live-id": node.id,
    "data-live-level": depth,
    "data-living-focus": living.focus?.node === node.id && living.focus.page === currentPath || undefined,
  } : {};
  const targetMode = Boolean(sectionPickerActive) && depth > 1;
  const target = editTargetAttributes(node.id, selectedNodeId, targetMode, true);
  const componentTarget = editTargetAttributes(node.id, selectedNodeId && readNodeTarget(selectedNodeId).nodeId === node.id ? node.id : selectedNodeId, targetMode, true);
  const dna = spec.designDNA;

  if (depth > MAX_TREE_DEPTH) {
    return null;
  }

  let content: React.ReactNode = null;
  const needsSectionRail = node.type === "Section" &&
    Boolean(node.children?.some((child) => child.type !== "Container"));
  const rail = insideRail ? undefined : compositionRail(node);
  const rootRail = rail === "group";
  const childrenInsideRail = insideRail || node.type === "Container" || needsSectionRail || rail !== undefined;
  const children = (node.children ?? []).map((child) => (
    <RenderNode
      key={child.id}
      node={child}
      depth={depth + 1}
      sectionPickerActive={sectionPickerActive}
      insideRail={childrenInsideRail}
    />
  ));

  switch (node.type) {
    case "Stack":
    case "Section":
    case "Container":
    case "Grid":
    case "Split":
    case "Cluster": {
      const Tag = node.type === "Section" ? "section" : "div";
      const layout = resolveNodeLayout(node);
      const surfaceStyle = resolveSurfaceStyle({ ...node, layout });
      const imagePrompt = node.type === "Section" && typeof node.props.imagePrompt === "string"
        ? node.props.imagePrompt.trim().slice(0, 600)
        : "";
      content = (
        <Tag
          id={node.type === "Section" ? node.id : undefined}
          data-compose-anchor={node.type === "Section" ? siteAnchorAliases(node) : undefined}
          tabIndex={node.type === "Section" ? -1 : undefined}
          {...target}
          {...liveNode}
          className={imagePrompt ? "relative isolate" : undefined}
          data-compose={node.type}
          data-width={needsSectionRail ? undefined : layout?.maxWidth}
          data-padding={layout?.paddingY}
          data-align={layout?.align}
          data-gap={layout?.gap}
          data-columns={layout?.columns ?? 2}
          data-three-feature-cards={(node.type === "Grid" || node.type === "Split") && node.children?.length === 3 && node.children.every((child) => child.type === "Card") || undefined}
          data-ratio={layout?.ratio}
          data-edge={layout?.edge}
          data-root-rail={rootRail || undefined}
          data-surface-role={layout?.surfaceRole}
          data-nested-rail={insideRail || undefined}
          style={surfaceStyle}
        >
          {imagePrompt && <SectionBackdrop prompt={imagePrompt} />}
          {needsSectionRail ? (
            <div data-compose="Container" data-width={layout?.maxWidth} data-align={layout?.align} data-gap={layout?.gap} data-nested-rail={insideRail || undefined} style={{ gap: surfaceStyle.gap }}>
              {children}
            </div>
          ) : children}
        </Tag>
      );
      break;
    }

    case "Heading":
    case "Text":
    case "Button":
    case "Badge":
    case "MetricFigure":
    case "Card":
    case "Divider":
    case "InteractiveControl": {
      const inner = <PrimitiveNodeV2 node={node} dna={dna} targetMode={targetMode} liveNode={liveNode}>{children}</PrimitiveNodeV2>;
      content =
        rail === "leaf" ? (
          <div data-page-rail>{inner}</div>
        ) : (
          inner
        );
      break;
    }
    case "HeroStage":
      content = <HeroStageV2 props={node.props} dna={dna} nodeId={node.id} />;
      break;
    case "ProductMockupStage":
      content = <ProductMockupStageV2 props={node.props} dna={dna} nodeId={node.id} />;
      break;
    case "MetricStrip":
      content = <MetricStripV2 props={node.props} dna={dna} />;
      break;
    case "FeatureBento":
      content = <FeatureBentoV2 props={node.props} dna={dna} />;
      break;
    case "WorkflowDiagram":
      content = <WorkflowDiagramV2 props={node.props} dna={dna} />;
      break;
    case "ComparisonBlock":
      content = <ComparisonBlockV2 props={node.props} dna={dna} />;
      break;
    case "InteractiveTabs":
      content = <InteractiveTabsV2 props={node.props} dna={dna} />;
      break;
    case "DataTableCrud":
      content = <DataTableCrudV2 props={node.props} dna={dna} nodeId={node.id} />;
      break;
    case "KanbanBoard":
      content = <KanbanBoardV2 props={node.props} dna={dna} />;
      break;
    case "ScheduleTimeline":
      content = <ScheduleTimelineV2 props={node.props} dna={dna} />;
      break;
    case "DocsReader":
      content = <DocsReaderV2 props={node.props} />;
      break;
    case "BillingView":
      content = <BillingViewV2 props={node.props} dna={dna} />;
      break;
    case "PricingSection":
      content = <PricingSectionV2 props={node.props} dna={dna} />;
      break;
    case "CommerceCatalog":
      content = <CommerceCatalogV2 props={node.props} dna={dna} />;
      break;
    case "OnboardingFlow":
      content = <OnboardingFlowV2 props={node.props} dna={dna} />;
      break;
    case "FaqAccordion":
      content = <FaqAccordionV2 props={node.props} dna={dna} />;
      break;
    case "ContactForm":
      content = <ContactFormV2 props={node.props} nodeId={node.id} />;
      break;
    case "CtaBand":
      content = <CtaBandV2 props={node.props} dna={dna} />;
      break;
    case "Footer":
      content = <FooterV2 props={node.props} nodeId={node.id} />;
      break;
    default:
      return null;
  }

  const functionalBlock = ![
    "Stack", "Section", "Container", "Grid", "Split", "Cluster", "Heading", "Text",
    "Button", "Badge", "MetricFigure", "Card", "Divider", "InteractiveControl",
    "HeroStage", "ComparisonBlock", "Footer",
  ].includes(node.type);
  if (functionalBlock) {
    content = (
      <div id={node.id} data-compose-anchor={siteAnchorAliases(node)} data-functional-block={insideRail ? "embedded" : "standalone"} tabIndex={-1} data-edit-inspect-copy={targetMode || undefined} {...componentTarget} {...liveNode}>
        {content}
      </div>
    );
  }

  if ((targetMode || living) && ["HeroStage", "Footer", "ComparisonBlock", "InteractiveControl"].includes(node.type)) {
    content = <div {...componentTarget} {...liveNode} data-edit-inspect-copy={targetMode || undefined}>{content}</div>;
  }
  return <>{content}</>;
}

export function CompositionalRenderer({
  sectionPickerActive = false,
  entering = false,
}: {
  sectionPickerActive?: boolean;
  entering?: boolean;
}) {
  const { spec, currentPath, navigate, selectedNodeId, selectNode } = useSessionV2();
  const living = React.useContext(LivingCopyContext);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const pick = (id: string, focusable = false) => editTargetAttributes(id, selectedNodeId, sectionPickerActive, focusable);
  const onPick: React.MouseEventHandler<HTMLDivElement> = (event) => {
    if (!sectionPickerActive || event.shiftKey || !(event.target instanceof Element) || event.target.closest("[data-edit-pass]")) return;
    const element = event.target.closest<HTMLElement>("[data-edit-target]");
    const id = element?.dataset.editTarget;
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    const node = listNodes(page.root).find((candidate) => candidate.id === id);
    const copy = event.target.closest<HTMLElement>("[data-copy-field]");
    const explicitField = copy && element.contains(copy) ? copy.dataset.copyField : undefined;
    const field = !event.altKey && node && (
      explicitField && canEditTextField(node, explicitField) ? explicitField :
        element.hasAttribute("data-edit-inspect-copy") && event.target !== element
          ? matchingTextField(node.props, event.target.textContent?.trim() ?? "") : undefined
    );
    selectNode(field ? fieldTarget(id, field) : id);
  };
  const onPickKey: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (!sectionPickerActive || !(event.target instanceof HTMLElement) ||
        event.target.matches("button, a, input, select, textarea") || !["Enter", " "].includes(event.key)) return;
    const id = event.target.dataset.editTarget;
    if (!id) return;
    event.preventDefault();
    selectNode(id);
  };

  const page = spec.pages.find((p) => p.path === currentPath) ?? spec.pages[0];
  const rootRef = useLayoutMorph(spec, page.path, living?.instant ?? true, entering, Boolean(living));
  const liveLabel = (node: string, text: string) => <LiveCopy page={page.path} node={node} field="label" text={text} />;
  React.useEffect(() => {
    const previousTitle = document.title;
    document.title = page.title + " | " + spec.brandName;
    return () => { document.title = previousTitle; };
  }, [page.title, spec.brandName]);
  const dna = spec.designDNA;
  const logo = spec.navigation.logo;
  const logoMark = logo?.mark === "auto" || !logo?.mark ? (spec.brandName.length % 2 === 0 ? "triangle" : "tiles") : logo.mark;
  const btnRadius = pillRadiusClass(dna);
  const isWorkspaceShell = page.chrome ? page.chrome === "rail" : page.surfaceType === "workspace";
  const hasEditorialFinish = dna.mode === "light" && !isWorkspaceShell &&
    ["marketing", "hybrid"].includes(page.surfaceType) && hasQuietProductPreview(page.root, selectProductExhibit(spec.tagline));

  const shellVars = {
    ...dnaToCssVars(dna, spec.designContract),
    ...(hasEditorialFinish ? {} : dnaBackgroundPattern(dna)),
    backgroundColor: hasEditorialFinish ? "var(--v2-editorial-paper)" : "var(--v2-canvas)",
    color: "var(--v2-text)",
    fontFamily: "var(--v2-body-font)",
  };

  // Full-bleed SaaS Workspace App Shell (Visitly / enterprise app pattern)
  if (isWorkspaceShell) {
    return (
      <div
        ref={rootRef}
        data-living-site={Boolean(living) || undefined}
        data-living-instant={living?.instant || undefined}
        data-theme-root
        data-testid="v2-site-shell"
        onClickCapture={onPick}
        onKeyDownCapture={onPickKey}
        data-surface-mode={spec.surfaceMode}
        data-theme-mode={dna.mode}
        className="min-h-screen flex overflow-x-clip"
        style={shellVars}
      >
        <style>{compositionCss}</style>
        <aside
          {...pick(chromeTargets.navbar, true)}
          className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r p-4 pb-16"
          style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}
        >
          <div className="space-y-6">
            <button
              {...pick(chromeTargets.brand)}
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 px-2 py-1 text-left font-semibold text-base tracking-tight cursor-pointer"
              style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
            >
              {(sectionPickerActive || logoMark !== "none") && <span
                {...pick(chromeTargets.logo)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0"
                style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
              >
                {logoMark === "triangle" && logo?.mark === "triangle" ? "△" : logoMark === "tiles" && logo?.mark === "tiles" ? "▦" : logo?.text ?? spec.brandName.slice(0, 1).toUpperCase()}
              </span>}
              <span className="truncate">{spec.brandName}</span>
            </button>

            <nav aria-label="Workspace navigation" className="space-y-1">
              {spec.navigation.items.map((item) => {
                const active = item.path === page.path;
                return (
                  <button
                    {...pick(navItemTarget(item.id))}
                    key={JSON.stringify([item.id, item.path])}
                    type="button"
                    onClick={() => navigate(item.path)}
                    aria-current={active ? "page" : undefined}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                        : { color: "var(--v2-muted)" }
                    }
                  >
                    <LayoutGrid key="icon" className="h-3.5 w-3.5 shrink-0" />
                    <span key="label" className="truncate">{liveLabel(navItemTarget(item.id), item.label)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header
            {...pick(chromeTargets.navbar, true)}
            className="sticky top-0 z-30 border-b backdrop-blur-md h-14 px-[var(--v2-gutter)] flex items-center justify-between gap-4"
            style={{
              backgroundColor: dna.mode === "dark" ? "rgba(15, 19, 32, 0.88)" : "rgba(255, 255, 255, 0.90)",
              borderColor: "var(--v2-border)",
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                {...pick(chromeTargets.brand)}
                type="button"
                onClick={() => navigate("/")}
                className="lg:hidden font-semibold text-sm truncate cursor-pointer"
                style={{ color: "var(--v2-text)" }}
              >
                {spec.brandName}
              </button>
              <span {...pick(chromeTargets.pageTitle, true)} className="text-xs font-medium truncate" style={{ color: "var(--v2-muted)" }}>
                Workspace / <strong style={{ color: "var(--v2-text)" }}>{page.title}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex lg:hidden items-center gap-1">
                {spec.navigation.items.map((item) => (
                  <button
                    {...pick(navItemTarget(item.id))}
                    key={JSON.stringify([item.id, item.path])}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="rounded-md px-2 py-1 text-xs font-medium cursor-pointer"
                    style={
                      item.path === page.path
                        ? { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                        : { color: "var(--v2-muted)" }
                    }
                  >
                    {liveLabel(navItemTarget(item.id), item.label)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate(spec.navigation.items[0]?.path ?? "/")}
                className={`${page.chrome && (page.chrome === "minimal" || spec.navigation.primaryCtaPath === page.path) ? "hidden" : "hidden sm:inline-flex"} items-center px-3.5 py-1.5 text-xs font-medium cursor-pointer ${btnRadius}`}
                style={{
                  border: "1px solid var(--v2-border-strong)",
                  backgroundColor: "var(--v2-surface)",
                  color: "var(--v2-text)",
                }}
              >
                Overview
              </button>
            </div>
          </header>

          <main data-composition-main className="flex-1 pb-24">
            <RenderNode
              node={page.root}
              depth={1}
              sectionPickerActive={sectionPickerActive}
            />
          </main>
        </div>
      </div>
    );
  }

  // Clean Marketing / Hybrid / Commerce / Docs Site Chrome (zero builder clutter!)
  return (
    <div
      ref={rootRef}
      data-living-site={Boolean(living) || undefined}
      data-living-instant={living?.instant || undefined}
      data-theme-root
      data-testid="v2-site-shell"
      onClickCapture={onPick}
      onKeyDownCapture={onPickKey}
      data-surface-mode={spec.surfaceMode}
      data-theme-mode={dna.mode}
      data-editorial-finish={hasEditorialFinish || undefined}
      className="min-h-screen overflow-x-clip"
      style={shellVars}
    >
      <style>{compositionCss}</style>
      <header data-site-masthead
        {...pick(chromeTargets.navbar, true)}
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: dna.mode === "dark" ? "rgba(15, 19, 32, 0.86)" : "rgba(255, 255, 255, 0.90)",
          borderColor: "var(--v2-border)",
        }}
      >
        <div data-page-rail className="h-16 flex items-center justify-between gap-4">
          <button
            {...pick(chromeTargets.brand)}
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 font-semibold text-base tracking-tight truncate cursor-pointer"
            style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
          >
            {(sectionPickerActive || logoMark !== "none") && <span
              {...pick(chromeTargets.logo)}
              data-site-mark
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
              style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
            >
              {logoMark === "monogram" ? <span className="text-xs">{logo?.text ?? spec.brandName.slice(0, 1).toUpperCase()}</span>
                : <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
                {logoMark === "triangle" ? (
                  <path d="M4 14 L10 4 L16 14 Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
                ) : (
                  <>
                    <rect x="4" y="4" width="5" height="5" rx="1.2" fill="currentColor" />
                    <rect x="11" y="4" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.6" />
                    <rect x="4" y="11" width="12" height="5" rx="1.2" fill="currentColor" />
                  </>
                )}
              </svg>}
            </span>}
            <span className="truncate">{liveLabel(chromeTargets.brand, spec.brandName)}</span>
          </button>

          <nav aria-label="Generated site navigation" className="hidden lg:flex items-center gap-1">
            {(!page.chrome || spec.navigation.items.length > 1 ? spec.navigation.items : []).map((item) => {
              const active = item.path === page.path;
              return (
                <button
                  {...pick(navItemTarget(item.id))}
                  key={JSON.stringify([item.id, item.path])}
                  type="button"
                  onClick={() => navigate(item.path)}
                  aria-current={active ? "page" : undefined}
                  className="rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  style={
                    active
                      ? hasEditorialFinish ? { color: "var(--v2-text)" } : {
                          backgroundColor: "var(--v2-accent-soft)",
                          color: "var(--v2-accent)",
                        }
                      : { color: "var(--v2-muted)" }
                  }
                >
                  {liveLabel(navItemTarget(item.id), item.label)}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              {...pick(chromeTargets.cta)}
              type="button"
              onClick={() => navigate(spec.navigation.primaryCtaPath)}
              data-site-primary
              className={`${page.chrome && (page.chrome === "minimal" || spec.navigation.primaryCtaPath === page.path) ? "hidden" : "hidden sm:inline-flex"} items-center px-4 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 ${btnRadius}`}
              style={{
                backgroundColor: "var(--v2-accent)",
                color: "var(--v2-accent-fg)",
              }}
            >
              {liveLabel(chromeTargets.cta, spec.navigation.primaryCtaLabel)}
            </button>
            <button
              data-edit-pass
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle site menu"
              className="lg:hidden rounded-lg border p-2 cursor-pointer"
              style={{ borderColor: "var(--v2-border)", color: "var(--v2-text)" }}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="lg:hidden border-t px-5 py-3 flex flex-wrap gap-2"
            style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
          >
            {spec.navigation.items.map((item) => (
              <button
                {...pick(navItemTarget(item.id))}
                key={JSON.stringify([item.id, item.path])}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
                className="rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    item.path === page.path ? "var(--v2-accent-soft)" : "var(--v2-paper2)",
                  color: item.path === page.path ? "var(--v2-accent)" : "var(--v2-text)",
                }}
              >
                {liveLabel(navItemTarget(item.id), item.label)}
              </button>
            ))}
          </div>
        )}
      </header>

      <main data-composition-main className="pb-16">
        <RenderNode
          node={page.root}
          depth={1}
          sectionPickerActive={sectionPickerActive}
        />
      </main>
    </div>
  );
}
