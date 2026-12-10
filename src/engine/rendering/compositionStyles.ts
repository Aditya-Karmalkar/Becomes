import type { UINode } from "@/engine/schemas/siteV2";

const leafTypes = new Set<UINode["type"]>([
  "Heading", "Text", "Button", "Badge", "MetricFigure", "Card", "Divider", "InteractiveControl",
]);
const groupTypes = new Set<UINode["type"]>(["Grid", "Split", "Cluster"]);

/** Apply one page gutter to groups of content regardless of how deeply the model nests them. */
export function compositionRail(node: UINode): "group" | "leaf" | undefined {
  if (leafTypes.has(node.type)) return "leaf";
  if (groupTypes.has(node.type)) return "group";
  if (node.type === "Stack" && node.children?.some((child) => leafTypes.has(child.type)) &&
      node.children.every((child) => leafTypes.has(child.type) || groupTypes.has(child.type) || child.type === "Stack")) {
    return "group";
  }
}

/** Shared rules for generated layout nodes in the preview and ZIP export. */
export const compositionCss = `
[data-theme-root], [data-export-composition] {
  --v2-gutter: clamp(1rem, 4vw, 2.75rem);
}
[data-editorial-finish] {
  --v2-editorial-paper: color-mix(in srgb, white 92%, var(--v2-canvas));
  --v2-editorial-wash: color-mix(in srgb, #f2f1ed 85%, var(--v2-surface));
}
[data-editorial-finish] [data-site-masthead] {
  background: color-mix(in srgb, var(--v2-editorial-paper) 92%, transparent) !important;
}
[data-editorial-finish] [data-site-primary],
[data-editorial-finish] [data-site-mark] {
  background: #171918 !important;
  color: #fff !important;
  border-radius: 8px !important;
  box-shadow: none !important;
}
[data-editorial-finish] [data-site-primary] { min-height: 2.5rem; }
[data-editorial-finish] [data-site-primary]:hover { background: #343836 !important; }
[data-compose-action][data-action-tone="forest"] { --v2-action-fill: #174334; }
[data-compose-action][data-action-tone="ink"] { --v2-action-fill: #171918; }
[data-compose-action][data-action-tone],
[data-editorial-finish] [data-site-primary][data-action-tone] {
  background: var(--v2-action-fill) !important;
  color: #fff !important;
}
[data-compose-action][data-action-corner="pill"] { --v2-action-radius: 999px; }
[data-compose-action][data-action-corner="square"] { --v2-action-radius: 0px; }
[data-compose-action][data-action-corner="soft"] { --v2-action-radius: 8px; }
[data-compose-action][data-action-corner],
[data-editorial-finish] [data-site-primary][data-action-corner] {
  border-radius: var(--v2-action-radius) !important;
}
[data-editorial-finish] [data-site-masthead] nav button[aria-current="page"] {
  text-decoration: underline;
  text-underline-offset: .33em;
  text-decoration-color: color-mix(in srgb, var(--v2-text) 35%, transparent);
}
[data-editorial-finish] [data-surface-role="canvas"] { background-color: var(--v2-editorial-paper) !important; }
[data-editorial-finish] [data-surface-role="surfaceAlt"] { background-color: var(--v2-editorial-wash) !important; }
[data-editorial-finish] [data-site-footer] { background-color: transparent !important; }
[data-editorial-finish] [data-compose="Grid"]:has(> [data-copy-card]) { background: transparent !important; }
[data-editorial-finish] [data-copy-card] {
  background: transparent !important;
  border: 0;
  border-top: 1px solid var(--v2-border-strong);
  border-radius: 0 !important;
  box-shadow: none !important;
  padding: 1.25rem 0;
}
[data-editorial-finish] [data-card-meta] { color: var(--v2-muted) !important; }
[data-editorial-finish] h1 {
  max-width: 18ch;
  font-weight: 550 !important;
  letter-spacing: -.038em !important;
}
[data-editorial-finish] [data-product-exhibit="window"] {
  background:
    radial-gradient(ellipse at 9% 100%, color-mix(in srgb, var(--v2-accent-soft) 70%, transparent), transparent 58%),
    radial-gradient(ellipse at 93% 70%, #e9ded1, transparent 60%),
    linear-gradient(160deg, #f7f6f1, #e9edeb) !important;
}
[data-editorial-finish] :is([data-product-exhibit="window"] [data-preview-window], [data-preview-window]:not([data-exhibit-record])) {
  background: #fff !important;
  box-shadow: 0 14px 34px -23px #192b3259;
}
[data-editorial-finish] [data-preview-fields] {
  background: #f7f7f4;
  border: 1px solid var(--v2-border);
  border-radius: .75rem;
  padding-inline: .9rem;
}
[data-compose] { min-width: 0; }
[data-edit-target] { cursor: crosshair; }
[data-edit-target]:hover:not(:has([data-edit-target]:hover)),
[data-edit-target]:focus-visible {
  outline: 1px dashed var(--v2-accent);
  outline-offset: 2px;
}
[data-edit-selected] {
  outline: 2px solid var(--v2-accent);
  outline-offset: 2px;
}
[data-compose="Section"] {
  padding-block: clamp(2.5rem, 7vw, var(--v2-space-section, 88px));
}
[data-compose="Section"], [data-functional-block][id], [data-product-opening][id], [data-compose-anchor] {
  scroll-margin-top: 5rem;
}
[data-compose][data-padding="compact"] { padding-block: 1.5rem; }
[data-compose][data-padding="spacious"] { padding-block: clamp(3.25rem, 7.5vw, calc(var(--v2-space-section, 88px) * 1.16)); }
[data-compose="Container"], [data-page-rail], [data-root-rail], [data-functional-block="standalone"] > section {
  width: 100%;
  max-width: var(--v2-max-width, 1200px);
  margin-inline: auto;
  padding-inline: var(--v2-gutter, 1rem);
}
[data-compose="Container"][data-nested-rail="true"] { padding-inline: 0; }
:is([data-root-rail][data-compose="Stack"], [data-page-rail]):where(:not([data-padding])):has(> h1[data-compose-type="display"]) {
  padding-block-start: clamp(1.75rem, 5cqi, 4.5rem);
}
[data-functional-block="embedded"] > section {
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
}
[data-compose][data-width="narrow"] {
  width: 100%;
  max-width: var(--v2-reading-width, 680px);
  margin-inline: auto;
}
[data-compose="Container"][data-width="narrow"]:has(> [data-product-opening], > [data-functional-block] > [data-product-opening]),
[data-compose="Section"][data-width="narrow"]:has(> [data-compose="Container"] > [data-product-opening], > [data-compose="Container"] > [data-functional-block] > [data-product-opening]) {
  max-width: var(--v2-max-width, 1200px);
}
[data-compose][data-width="wide"] {
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
}
[data-compose][data-width="full"] { max-width: none; }
[data-compose="Stack"], [data-compose="Container"] { display: flex; flex-direction: column; }
[data-compose="Stack"]:where([data-root-rail], :not(main > [data-compose="Stack"])) { gap: var(--v2-space-sm, 16px); }
[data-compose="Grid"], [data-compose="Split"] { display: grid; }
[data-compose="Split"] { align-items: start; }
[data-compose="Cluster"] { display: flex; flex-wrap: wrap; align-items: center; }
[data-compose="Container"], [data-compose="Grid"], [data-compose="Split"], [data-compose="Cluster"] { gap: var(--v2-space-md, 24px); }
[data-compose="Cluster"]:where(:has(> [data-compose-action])) { gap: var(--v2-space-xs, 8px); }
[data-compose="Container"]:where(:has(> :is(h1, h2, h3)[data-compose-type] + p[data-compose-type])) {
  gap: var(--v2-space-sm, 16px);
}
[data-compose][data-gap="sm"] { gap: var(--v2-space-sm, 16px); }
[data-compose][data-gap="md"] { gap: var(--v2-space-md, 24px); }
[data-compose][data-gap="lg"] { gap: var(--v2-space-xl, 48px); }
[data-compose][data-align="center"] { text-align: center; }
[data-compose][data-align="center"] > [data-page-rail] > [data-compose-type]:not([data-copy-align="left"]) { margin-inline: auto; }
[data-compose="Cluster"][data-align="center"] { justify-content: center; }
:is([data-compose="Stack"], [data-compose="Container"]):is(
  [data-align="center"],
  :not([data-align]):has(> h1[data-copy-align="center"]),
  :not([data-align]):has(> :is(h2, h3)[data-copy-align="center"] + p[data-copy-align="center"])
) {
  text-align: center;
  & > [data-compose-type]:not([data-copy-align="left"]) { margin-inline: auto; }
  & > :is([data-compose-action], [data-compose-label]) { align-self: center; }
  & > [data-compose="Cluster"]:not([data-align="left"]):has(> [data-compose-action]) { justify-content: center; }
}
[data-compose][data-align="left"], [data-copy-align="left"] { text-align: start; }
[data-copy-align="center"] { text-align: center; margin-inline: auto; }
[data-compose-type] { overflow-wrap: anywhere; }
:is(h1, h2, h3)[data-compose-type] {
  font-family: var(--v2-display-font, inherit);
  font-weight: 600;
  text-wrap: balance;
}
[data-compose-type="display"] {
  font-size: clamp(2.1rem, 4.8vw, var(--v2-type-display, 54px));
  max-inline-size: 24ch;
  line-height: 1.06;
  letter-spacing: -.034em;
}
[data-compose-type="section"] {
  font-size: clamp(1.65rem, 3vw, var(--v2-type-section, 34px));
  max-inline-size: 36ch;
  line-height: 1.14;
  letter-spacing: -.025em;
}
[data-compose-type="title"] { font-size: var(--v2-type-title, 22px); line-height: 1.25; }
[data-compose-type="body"] {
  font-size: var(--v2-type-body, 15px);
  max-inline-size: min(68ch, var(--v2-reading-width, 680px));
  line-height: 1.65;
  text-wrap: pretty;
}
[data-compose-type="caption"] { font: var(--v2-type-caption, 12px)/1.45 var(--v2-mono-font, monospace); }
[data-compose-label] { align-self: start; }
[data-compose][data-edge="rule"] { border-top: 1px solid var(--v2-border, #ddd); }
[data-compose][data-edge="frame"] { border: 1px solid var(--v2-border, #ddd); overflow: hidden; }
[data-compose] > * { min-width: 0; }
[data-compose="Section"]:has(> [data-compose="Section"] [data-product-opening]) {
  padding-block: clamp(2rem, 5vw, 4.5rem) 0;
}
[data-compose="Section"]:has(> [data-compose="Container"] [data-product-opening]) {
  padding-block: clamp(2rem, 5vw, 4.5rem) 1.5rem;
}
[data-compose="Container"], [data-composition-main] { container-type: inline-size; }
@container (min-width: 34rem) {
  [data-compose="Grid"][data-columns="2"]:not([data-three-feature-cards]),
  [data-compose="Grid"][data-columns="4"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 44rem) {
  [data-compose="Split"]:has(> :nth-child(2):last-child) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  [data-compose="Split"][data-ratio="content-first"]:has(> :nth-child(2):last-child) { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
  [data-compose="Split"][data-ratio="visual-first"]:has(> :nth-child(2):last-child) { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
  [data-compose="Split"][data-ratio="rail"]:has(> :nth-child(2):last-child) { grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); }
  [data-compose="Grid"][data-columns="3"],
  [data-compose="Grid"][data-columns="2"][data-three-feature-cards],
  [data-compose="Split"][data-three-feature-cards] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
  }
}
@container (min-width: 60rem) {
  [data-compose="Grid"][data-columns="4"] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: no-preference) {
  [data-preview-update] { animation: generated-preview-update 220ms cubic-bezier(.16, 1, .3, 1); }
}
@keyframes generated-preview-update {
  from { opacity: .55; transform: translateY(4px); }
}

[data-product-exhibit-frame] { container: product-exhibit / inline-size; }
[data-product-exhibit] {
  --exhibit-surface: var(--v2-surface);
  --exhibit-line: var(--v2-border);
  --exhibit-ink: var(--v2-text);
  --exhibit-muted: var(--v2-muted);
  --exhibit-highlight: var(--v2-accent-soft);
  position: relative;
  isolation: isolate;
  display: grid;
  gap: clamp(.85rem, 2vw, 1.65rem);
  padding: clamp(.9rem, 4cqi, 2.6rem);
  border: 1px solid var(--exhibit-line);
  border-radius: clamp(1rem, 2vw, 1.6rem);
  text-align: start;
  background: var(--v2-paper2);
  color: var(--exhibit-ink);
}
[data-exhibit-controls] {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  gap: .4rem;
}
[data-exhibit-step] {
  position: relative;
  min-block-size: 2.65rem;
  padding: .4rem .85rem;
  border: 1px solid transparent;
  border-radius: .65rem;
  color: var(--exhibit-ink);
  font-size: .82rem;
  font-weight: 550;
  overflow-wrap: anywhere;
  cursor: pointer;
}
[data-exhibit-step]:is(:hover, [aria-pressed="true"]) {
  background: var(--exhibit-surface);
  border-color: var(--exhibit-line);
}
[data-exhibit-step][aria-pressed="true"] {
  box-shadow: 0 7px 18px -14px color-mix(in srgb, var(--exhibit-ink) 45%, transparent);
}
[data-exhibit-step]:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
[data-exhibit-record] {
  container: exhibit-record / inline-size;
  min-inline-size: 0;
  inline-size: 100%;
  max-inline-size: 62rem;
  justify-self: center;
  border: 1px solid var(--exhibit-line);
  border-radius: 1rem;
  background: var(--exhibit-surface);
  overflow: hidden;
}
[data-exhibit-masthead] {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .25rem 1rem;
  padding: .8rem clamp(.9rem, 2.8vw, 1.65rem);
  border-bottom: 1px solid var(--exhibit-line);
  font-size: .75rem;
  color: var(--exhibit-muted);
}
[data-exhibit-masthead] strong { color: var(--exhibit-ink); overflow-wrap: anywhere; }
[data-exhibit-detail] {
  display: grid;
  gap: clamp(.9rem, 3vw, 2rem);
  padding: clamp(.9rem, 2.8vw, 1.65rem);
}
[data-exhibit-summary], [data-exhibit-fields] { min-inline-size: 0; overflow-wrap: break-word; }
[data-exhibit-summary] h3 {
  margin-block: .6rem .35rem;
  font: 600 clamp(1.1rem, 2vw, 1.55rem)/1.18 var(--v2-display-font, system-ui);
  letter-spacing: -.022em;
}
[data-exhibit-summary] p { max-inline-size: 38ch; color: var(--exhibit-muted); font-size: .88rem; line-height: 1.5; }
[data-exhibit-status] {
  display: inline-block;
  padding: .2rem .5rem;
  border-radius: .35rem;
  background: var(--exhibit-highlight);
  font-size: .72rem;
  font-weight: 550;
}
[data-exhibit-fields] { font-size: .77rem; }
[data-exhibit-fields] > div {
  display: grid;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
  gap: .6rem;
  padding: .48rem 0;
  border-bottom: 1px solid var(--exhibit-line);
}
[data-exhibit-fields] dt { color: var(--exhibit-muted); }
[data-exhibit-fields] dd { text-align: end; font-variant-numeric: tabular-nums; }
[data-exhibit-fields] [data-exhibit-change] dd {
  justify-self: end;
  padding-inline: .35rem;
  border-radius: .25rem;
  background: var(--exhibit-highlight);
  color: var(--exhibit-ink);
  font-weight: 650;
}
[data-exhibit-next] { display: flex; justify-content: end; padding: 0 .85rem .55rem; }
[data-exhibit-next] button { min-height: 2.65rem; padding-inline: .75rem; font-size: .75rem; font-weight: 600; cursor: pointer; }
[data-exhibit-next] button:hover { text-decoration: underline; text-underline-offset: .2em; }

[data-product-exhibit="connections"] {
  background: color-mix(in srgb, var(--v2-canvas) 87%, var(--v2-accent-soft));
}
[data-product-exhibit="connections"] [data-exhibit-step] {
  background: var(--exhibit-surface);
  border-color: var(--exhibit-line);
}
[data-product-exhibit="connections"] [data-exhibit-step] span::before {
  content: "";
  display: inline-block;
  inline-size: .55rem;
  block-size: .55rem;
  margin-inline-end: .55rem;
  border: 1px solid currentColor;
  border-radius: 50%;
}
[data-product-exhibit="connections"] [data-exhibit-step][aria-pressed="true"] {
  border-color: var(--v2-accent);
  background: var(--exhibit-highlight);
}
[data-product-exhibit="connections"] [data-exhibit-step][aria-pressed="true"] span::before { background: currentColor; }

[data-product-exhibit="storyboard"] {
  background: linear-gradient(150deg, var(--v2-paper2) 20%, color-mix(in srgb, var(--v2-paper2) 65%, var(--v2-accent-soft)));
}
[data-product-exhibit="storyboard"] [data-exhibit-controls] {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr));
}
[data-product-exhibit="storyboard"] [data-exhibit-step] {
  min-block-size: 4.2rem;
  text-align: start;
  background: var(--exhibit-surface);
  border-color: var(--exhibit-line);
}
[data-product-exhibit="storyboard"] [data-exhibit-step][aria-pressed="true"] {
  background: var(--exhibit-highlight);
  border-color: var(--v2-accent);
}
[data-exhibit-step] small { display: block; margin-top: .25rem; color: var(--exhibit-muted); font-size: .72rem; font-weight: 400; }

[data-product-exhibit="spotlight"] {
  --exhibit-surface: #1b222e;
  --exhibit-highlight: #323f50;
  --exhibit-line: #4d5867;
  --exhibit-ink: #f9fafc;
  --exhibit-muted: #c3cddd;
  overflow: hidden;
  background: radial-gradient(ellipse at 72% 0%, #49596f, transparent 70%), linear-gradient(160deg, #2b3343, #11151c);
}
[data-product-exhibit="spotlight"] [data-exhibit-record] { border-radius: 1.5rem; max-inline-size: 38rem; }
[data-product-exhibit="spotlight"] [data-exhibit-controls] { align-self: end; }
[data-product-exhibit="spotlight"] [data-exhibit-step] { background-color: #1b222e; }
[data-product-exhibit="spotlight"] [data-exhibit-step][aria-pressed="true"] { background-color: #323f50; border-color: #abb7cb; }

@container exhibit-record (min-width: 36rem) {
  [data-exhibit-detail] { grid-template-columns: minmax(0, 1fr) minmax(0, .95fr); }
}
@container exhibit-record (max-width: 15rem) {
  [data-exhibit-fields] > div { grid-template-columns: minmax(0, 1fr); gap: .15rem; }
  [data-exhibit-fields] dd { justify-self: start; text-align: start; }
}
@container product-exhibit (min-width: 42rem) {
  [data-product-exhibit="connections"] {
    --exhibit-wire: clamp(1.5rem, 5vw, 4.25rem);
    grid-template-columns: minmax(7rem, .28fr) minmax(0, 1fr);
    column-gap: var(--exhibit-wire);
  }
  [data-product-exhibit="connections"] [data-exhibit-controls] {
    display: grid;
    align-self: stretch;
    align-content: center;
    grid-template-columns: minmax(0, 1fr);
    gap: .5rem;
  }
  [data-product-exhibit="connections"] [data-exhibit-step] { text-align: start; }
  [data-product-exhibit="connections"] [data-exhibit-step]::after {
    content: "";
    position: absolute;
    inset-inline-start: 100%;
    inset-block-start: 50%;
    inline-size: var(--exhibit-wire);
    border-top: 1px solid var(--exhibit-line);
  }
  [data-product-exhibit="connections"] [data-exhibit-step][aria-pressed="true"]::after { border-color: var(--v2-accent); }
}
@container product-exhibit (min-width: 50rem) {
  [data-product-exhibit="spotlight"] { grid-template-columns: minmax(0, 1fr) minmax(10rem, .42fr); }
  [data-product-exhibit="spotlight"] [data-exhibit-controls] {
    grid-column: 2;
    grid-row: 1;
    justify-content: start;
    align-self: center;
  }
  [data-product-exhibit="spotlight"] [data-exhibit-record] { grid-column: 1; grid-row: 1; }
}
@media (prefers-reduced-motion: no-preference) {
  [data-exhibit-step] { transition: background-color 150ms, border-color 150ms; }
}
[data-contact-section] { padding-block: clamp(1.25rem, 4vw, 3rem); }
[data-contact-panel] {
  display: grid;
  gap: clamp(1.25rem, 4vw, 3rem);
  inline-size: 100%;
  padding: clamp(1.25rem, 4vw, 2.75rem);
  border: 1px solid var(--v2-border);
  border-radius: var(--v2-radius-panel, 1rem);
  background: var(--v2-paper2);
  text-align: start;
}
[data-contact-panel] h3 {
  font: 600 clamp(1.5rem, 2.6vw, 2.15rem)/1.15 var(--v2-display-font, system-ui);
  text-wrap: balance;
}
[data-contact-panel] p { margin-block-start: .55rem; color: var(--v2-muted); font-size: .875rem; line-height: 1.5; }
[data-contact-panel] form,
[data-contact-panel] label { display: grid; gap: .8rem; min-inline-size: 0; }
[data-contact-panel] label { gap: .25rem; font-size: .82rem; font-weight: 550; }
[data-contact-panel] :is(input, select, button) { min-block-size: 2.75rem; border-radius: var(--v2-radius-control, .5rem); }
[data-contact-panel] :is(input, select) {
  inline-size: 100%;
  border: 1px solid var(--v2-border-strong);
  background: var(--v2-surface);
  padding-inline: .65rem;
}
[data-contact-panel] button {
  justify-self: start;
  background: var(--v2-accent);
  color: var(--v2-accent-fg);
  padding-inline: .9rem;
  font-size: .84rem;
  font-weight: 600;
  cursor: pointer;
}
[data-contact-panel] [role="status"] { min-block-size: 1.35em; margin: 0; }
@container (min-width: 37rem) {
  [data-contact-panel] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
`;
