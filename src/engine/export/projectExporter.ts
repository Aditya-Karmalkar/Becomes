import { strToU8, zipSync } from "fflate";
import { compositionCss, compositionRail } from "@/engine/rendering/compositionStyles";
import { generatedScrollOptions } from "@/engine/rendering/scrollSettings";
import { dnaToCssVars } from "@/engine/rendering/themeTokens";
import { resolveProductExhibit, selectProductExhibit } from "@/engine/design/productExhibit";
import { siteAnchorAliases } from "@/engine/rendering/siteAnchors";
import { resolveNodeLayout, type SiteSpecV2, type UINode } from "@/engine/schemas/siteV2";

export function sanitizeSpecForExport(spec: SiteSpecV2): SiteSpecV2 {
  return {
    ...spec,
    diagnostics: undefined,
  };
}

function slugifyBrand(brand: string): string {
  return (
    brand
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "exported-site"
  );
}

export function buildExportFiles(spec: SiteSpecV2): Record<string, string> {
  type ExportNode = Omit<UINode, "children"> & { anchorAliases?: string; rail?: "group" | "leaf"; children?: ExportNode[] };
  const normalizeLayouts = (node: UINode): ExportNode => ({
    ...node,
    layout: resolveNodeLayout(node),
    anchorAliases: siteAnchorAliases(node),
    rail: compositionRail(node),
    props: node.type === "ProductMockupStage"
      ? { ...node.props, exhibit: resolveProductExhibit(node.props.exhibit, selectProductExhibit(spec.tagline)) }
      : node.props,
    children: node.children?.map(normalizeLayouts),
  });
  const cleanSpec = {
    ...sanitizeSpecForExport(spec),
    pages: spec.pages.map((page) => ({ ...page, root: normalizeLayouts(page.root) })),
  };
  const pkgName = slugifyBrand(cleanSpec.brandName);

  const packageJson = JSON.stringify(
    {
      name: pkgName,
      version: "0.1.0",
      private: true,
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
      },
      dependencies: {
        lenis: "1.3.30",
        "lucide-react": "^1.0.0",
        next: "16.4.6",
        react: "19.3.0",
        "react-dom": "19.3.0",
        recharts: "^3.11.3",
      },
      devDependencies: {
        "@tailwindcss/postcss": "^4.0.0",
        "@types/node": "^20",
        "@types/react": "^19",
        "@types/react-dom": "^19",
        tailwindcss: "^4.0.0",
        typescript: "^5",
      },
    },
    null,
    2
  );

  const tsconfigJson = JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "esnext"],
        allowJs: true,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "react-jsx",
        plugins: [{ name: "next" }],
        paths: { "@/*": ["./src/*"] },
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
      exclude: ["node_modules"],
    },
    null,
    2
  );

  const nextConfig = `import type { NextConfig } from "next";\n\nconst nextConfig: NextConfig = {};\n\nexport default nextConfig;\n`;
  const postcssConfig = `export default {\n  plugins: {\n    "@tailwindcss/postcss": {},\n  },\n};\n`;

  const globalsCss = `@import "tailwindcss";\n\nbody {\n  font-family: var(--font-sans), system-ui, sans-serif;\n}\n`;

  const layoutTsx = `import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display-sans" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-display-serif" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-tech" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: ${JSON.stringify(cleanSpec.pages[0].title + " | " + cleanSpec.brandName)},
  description: ${JSON.stringify(cleanSpec.tagline)},
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={[dmSans.variable, jakarta.variable, newsreader.variable, spaceGrotesk.variable, jetbrains.variable].join(" ")}
    >
      <body>{children}</body>
    </html>
  );
}
`;

  const siteRendererTsx = `"use client";

import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import rawSpec from "@/spec.json";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type NodeItem = {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children?: NodeItem[];
  layout?: Record<string, string | number | undefined>;
  anchorAliases?: string;
  rail?: "group" | "leaf";
};
type RecordItem = { id: string; name: string; category: string; status: string; amount?: string };
type ScheduleSlot = { id: string; time: string; assignee: string; client: string; status: string };
type DemoView = { label: string; title: string; status: string; detail: string; fields: {label: string; value: string}[] };

function ContactPreview({ node }: { node: NodeItem }) {
  const [submitted, setSubmitted] = useState(false);
  const { props } = node;
  const customSizes = Array.isArray(props.companySizes)
    ? props.companySizes.filter((size): size is string => typeof size === "string" && !!size.trim())
    : [];
  const sizes = customSizes.length ? customSizes : ["1–19", "20–100", "100+"];
  return (
    <section id={node.id} data-compose-anchor={node.anchorAliases} data-contact-section tabIndex={-1}>
      <div data-contact-panel>
        <div>
          <h3>{typeof props.heading === "string" ? props.heading : "Talk with our team"}</h3>
          {typeof props.subheading === "string" && <p>{props.subheading}</p>}
          <p>Preview form. Entries stay in this tab.</p>
        </div>
        <form onChange={() => setSubmitted(false)} onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
          <label>{typeof props.emailLabel === "string" ? props.emailLabel : "Work email"} <input type="email" autoComplete="email" required /></label>
          <label>{typeof props.sizeLabel === "string" ? props.sizeLabel : "Team size"} <select>{sizes.map((option) => <option key={option}>{option}</option>)}</select></label>
          <button type="submit">{typeof props.submitLabel === "string" ? props.submitLabel : "Request a demo"}</button>
          <p role="status">{submitted ? "Demo request captured in this preview." : ""}</p>
        </form>
      </div>
    </section>
  );
}

export function SiteRenderer() {
  const spec = rawSpec;
  const dna = spec.designDNA;
  const [path, setPath] = useState(spec.pages[0]?.path ?? "/");
  const [records, setRecords] = useState<RecordItem[]>(spec.datasets.records ?? []);
  const [slots, setSlots] = useState<ScheduleSlot[]>(spec.datasets.scheduleSlots ?? []);
  const [demoSteps, setDemoSteps] = useState<Record<string, number>>({});
  const [trendSelections, setTrendSelections] = useState<Record<string, string>>({});
  const page = spec.pages.find((p) => p.path === path) ?? spec.pages[0];
  const logo = (spec.navigation as typeof spec.navigation & { logo?: { mark: string; text?: string } }).logo;
  const scroll = useRef<Lenis | null>(null);

  useEffect(() => {
    document.title = page.title + " | " + spec.brandName;
  }, [page.title, spec.brandName]);

  useEffect(() => {
    const instance = new Lenis(${JSON.stringify(generatedScrollOptions)});
    scroll.current = instance;
    return () => {
      scroll.current = null;
      instance.destroy();
    };
  }, []);

  const navigate = (destination: string) => {
    const fragment = destination.match(/^(?:[/])?#([a-z0-9-]+)$/i)?.[1];
    if (fragment) {
      const target = document.getElementById(fragment) ??
        document.querySelector<HTMLElement>('[data-compose-anchor~="' + fragment + '"]') ??
        document.getElementById(fragment + "-section") ??
        (/(?:^|-)preview$/.test(fragment) ? document.querySelector<HTMLElement>('[data-compose-anchor~="preview"]') : null);
      if (target) {
        target.focus({ preventScroll: true });
        if (scroll.current) scroll.current.scrollTo(target);
        else target.scrollIntoView({ block: "start" });
      }
    } else if (spec.pages.some((candidate) => candidate.path === destination)) {
      setPath(destination);
      if (scroll.current) scroll.current.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const displayFont =
    dna.displayFont === "newsreader"
      ? "var(--font-display-serif), serif"
      : dna.displayFont === "space-grotesk"
      ? "var(--font-display-tech), sans-serif"
      : "var(--font-display-sans), sans-serif";

  const renderNode = (node: NodeItem, insideRail = false): React.ReactNode => {
    const p = (node.props ?? {}) as Record<string, unknown>;
    const copyAlign = node.layout?.align ?? (p.align === "center" || p.align === "left" ? p.align : undefined);
    if (!insideRail && node.rail === "leaf") return <div key={node.id} data-page-rail>{renderNode(node, true)}</div>;
    if (["Stack", "Section", "Container", "Cluster", "Grid", "Split"].includes(node.type)) {
      const Tag = node.type === "Section" ? "section" : "div";
      const layout = node.layout;
      const needsRail = node.type === "Section" && Boolean(node.children?.some((child) => child.type !== "Container"));
      const rootRail = !insideRail && node.rail === "group";
      const spacing = layout?.spacingKey ?? p.spacingKey;
      const gap = typeof spacing === "string" ? "var(--v2-space-" + spacing + ", 24px)" : undefined;
      const children = (node.children ?? []).map((child) =>
        renderNode(child, insideRail || node.type === "Container" || needsRail || rootRail)
      );
      const surfaces: Record<string, string> = {
        canvas: dna.canvas, surface: dna.surface, surfaceAlt: dna.paper2, accent: dna.accent, transparent: "transparent",
      };
      return (
        <Tag
          key={node.id}
          id={node.type === "Section" ? node.id : undefined}
          data-compose-anchor={node.type === "Section" ? node.anchorAliases : undefined}
          tabIndex={node.type === "Section" ? -1 : undefined}
          data-compose={node.type}
          data-width={needsRail ? undefined : layout?.maxWidth}
          data-padding={layout?.paddingY}
          data-align={layout?.align}
          data-gap={layout?.gap}
          data-columns={layout?.columns ?? 2}
          data-three-feature-cards={(node.type === "Grid" || node.type === "Split") && node.children?.length === 3 && node.children.every((child) => child.type === "Card") || undefined}
          data-ratio={layout?.ratio}
          data-edge={layout?.edge}
          data-root-rail={rootRail || undefined}
          data-nested-rail={insideRail || undefined}
          style={{ backgroundColor: surfaces[String(layout?.surfaceRole ?? "")], gap }}
        >
          {needsRail ? <div data-compose="Container" data-width={layout?.maxWidth} data-align={layout?.align} data-gap={layout?.gap} data-nested-rail={insideRail || undefined} style={{ gap }}>{children}</div> : children}
        </Tag>
      );
    }
    if (node.type === "ProductMockupStage") {
      const views = Array.isArray(p.demoViews) ? p.demoViews.filter((item): item is DemoView =>
        Boolean(item && typeof item === "object" && typeof item.label === "string" &&
          typeof item.title === "string" && typeof item.status === "string" &&
          typeof item.detail === "string" && Array.isArray(item.fields) &&
          item.fields.every((field: unknown) => Boolean(field && typeof field === "object" &&
            "label" in field && typeof field.label === "string" && "value" in field && typeof field.value === "string")))
      ) : [];
      const stepKey = path + ":" + node.id;
      const step = demoSteps[stepKey] ?? 0;
      const view = views[step];
      const inOpening = p.presentation === "hero";
      if (!view) return null;
      const exhibit = String(p.exhibit);
      const selectStep = (index: number) => setDemoSteps((previous) => ({ ...previous, [stepKey]: index }));
      const previousFields = new Map(views[step - 1]?.fields.map(({ label, value }) => [label.trim().toLowerCase(), value]));
      return (
        <section key={node.id} id={node.id} data-page-rail={!insideRail || undefined} data-compose-anchor={node.anchorAliases} data-product-exhibit-frame data-product-opening={inOpening || undefined} tabIndex={-1}>
          {!inOpening && typeof p.heading === "string" && <h2 className="mb-4 text-3xl font-medium">{p.heading}</h2>}
          <div data-product-stage data-product-exhibit={exhibit}>
            <div role="group" aria-label="Preview steps" data-exhibit-controls>
              {views.map((item, index) => (
                <button key={index} type="button" aria-pressed={step === index} onClick={() => selectStep(index)} data-exhibit-step>
                  <span>{item.label}</span>
                  {exhibit === "storyboard" && <small>{item.status}</small>}
                </button>
              ))}
            </div>
            <div data-preview-window data-exhibit-record>
              <header data-exhibit-masthead>
                <strong>{String(p.windowTitle ?? spec.brandName)}</strong><span>Sample workflow</span>
              </header>
              <div aria-live="polite">
                <div key={step} data-preview-update data-exhibit-detail>
                  <div data-exhibit-summary>
                    <span data-exhibit-status>{view.status}</span>
                    <h3>{view.title}</h3>
                    <p>{view.detail}</p>
                  </div>
                  <dl data-exhibit-fields>
                    {view.fields.map((field, index) => (
                      <div key={index} data-exhibit-change={(previousFields.has(field.label.trim().toLowerCase()) && previousFields.get(field.label.trim().toLowerCase()) !== field.value) || undefined}><dt>{field.label}</dt><dd>{field.value}</dd></div>
                    ))}
                  </dl>
                </div>
              </div>
              {step + 1 < views.length && (
                <div data-exhibit-next><button type="button" onClick={(event) => {
                  event.currentTarget.closest("[data-product-stage]")?.querySelectorAll<HTMLButtonElement>("[data-exhibit-step]")[step + 1]?.focus({ preventScroll: true });
                  selectStep(step + 1);
                }}>Next: {views[step + 1].label}</button></div>
              )}
            </div>
          </div>
        </section>
      );
    }
    if (node.type === "Heading") {
      const role = p.role === "display" || p.role === "title" ? p.role : "section";
      const Tag = role === "display" ? "h1" : role === "title" ? "h3" : "h2";
      return (
        <Tag key={node.id} data-compose-type={role} data-copy-align={copyAlign}>
          {String(p.text ?? "")}
        </Tag>
      );
    }
    if (node.type === "Text") {
      return (
        <p key={node.id} data-compose-type={p.role === "caption" ? "caption" : "body"} data-copy-align={copyAlign} style={{ color: p.muted === false ? undefined : dna.mutedText }}>
          {String(p.text ?? "")}
        </p>
      );
    }
    if (node.type === "Badge") {
      return (
        <span key={node.id} data-compose-label className="inline-block rounded-lg border px-2.5 py-1 text-xs font-medium" style={{ borderColor: dna.borderStrong, color: dna.mutedText }}>
          {String(p.label ?? "")}
        </span>
      );
    }
    if (node.type === "Button") {
      const variant = p.variant === "tertiary" ? "tertiary" : p.variant === "secondary" ? "secondary" : "primary";
      return (
        <button
          key={node.id}
          type="button"
          onClick={() => navigate(typeof p.path === "string" ? p.path : "/")}
          data-compose-action
          data-action-tone={p.tone === "forest" || p.tone === "ink" ? p.tone : undefined}
          data-action-corner={p.corner === "pill" || p.corner === "square" || p.corner === "soft" ? p.corner : undefined}
          className="w-fit self-start rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
          style={
            variant === "primary"
              ? { backgroundColor: dna.accent, color: dna.accentForeground }
              : variant === "secondary"
              ? { border: "1px solid " + dna.borderStrong, backgroundColor: dna.surface, color: dna.text }
              : { backgroundColor: "transparent", color: dna.accent, paddingLeft: 4, paddingRight: 4 }
          }
        >
          {String(p.label ?? "Explore")}
        </button>
      );
    }
    if (node.type === "MetricFigure") {
      return (
        <div key={node.id} className="rounded-xl border p-6 space-y-2" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
          <div className="text-xs font-mono" style={{ color: dna.accent }}>{String(p.label ?? "")}</div>
          <div className="text-4xl sm:text-6xl font-semibold tabular-nums" style={{ fontFamily: displayFont }}>{String(p.value ?? "")}</div>
          {typeof p.context === "string" && <p className="text-sm" style={{ color: dna.mutedText }}>{p.context}</p>}
        </div>
      );
    }
    if (node.type === "Card") {
      return (
        <div key={node.id} className="rounded-xl border p-5 space-y-2" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
          {typeof p.title === "string" && <div className="font-semibold">{p.title}</div>}
          {typeof p.body === "string" && <p className="text-sm" style={{ color: dna.mutedText }}>{p.body}</p>}
          {(node.children ?? []).map((child) => renderNode(child, insideRail))}
        </div>
      );
    }
    if (node.type === "Divider") {
      return <hr key={node.id} className="border-0 border-t" style={{ borderColor: dna.border }} />;
    }
    if (node.type === "InteractiveControl") {
      const items = Array.isArray(p.items) ? (p.items as Array<{ title: string; detail: string; meta?: string }>) : [];
      return (
        <div key={node.id} className="rounded-xl border p-5 space-y-3" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
          <div className="font-semibold">{String(p.title ?? "Interactive Preview")}</div>
          {items.map((it) => (
            <div key={it.title} className="border-t pt-2 text-sm" style={{ borderColor: dna.border }}>
              <div className="font-medium">{it.title} {it.meta ? "(" + it.meta + ")" : ""}</div>
              <div style={{ color: dna.mutedText }}>{it.detail}</div>
            </div>
          ))}
        </div>
      );
    }
    if (node.type === "HeroStage") {
      return (
        <section key={node.id} className="mx-auto max-w-5xl px-6 py-16 text-center space-y-5">
          {typeof p.eyebrow === "string" && (
            <span className="inline-block rounded-full px-3 py-1 text-xs font-medium" style={{ backgroundColor: dna.accentSoft, color: dna.accent }}>
              {p.eyebrow}
            </span>
          )}
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight" style={{ fontFamily: displayFont }}>
            {String(p.headline ?? spec.tagline)}
          </h1>
          <p className="mx-auto max-w-2xl text-base" style={{ color: dna.mutedText }}>
            {String(p.subheadline ?? spec.tagline)}
          </p>
        </section>
      );
    }
    if (node.type === "MetricStrip") {
      const metrics: Array<{ id: string; label: string; value: string; series?: number[] }> = spec.datasets.metrics ?? [];
      const trends = metrics.filter((metric) => metric.series && metric.series.length >= 2);
      const trend = trends.find((metric) => metric.id === trendSelections[node.id]) ?? trends[0];
      return (
        <section key={node.id} data-page-rail={!insideRail || undefined} className="space-y-4 py-6">
          {typeof p.title === "string" && <h2 className="text-xl font-semibold">{p.title}</h2>}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border lg:grid-cols-4" style={{ borderColor: dna.border, backgroundColor: dna.border }}>
          {metrics.map((m) => (
            <div key={m.id} className="min-w-0 p-4" style={{ backgroundColor: dna.surface }}>
              <div className="text-xs" style={{ color: dna.mutedText }}>{m.label}</div>
              <div className="mt-1 break-words text-2xl font-semibold tabular-nums">{m.value}</div>
            </div>
          ))}
          </div>
          {trend?.series && <figure className="min-w-0 rounded-xl border p-4" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
            <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm font-medium">
              <span>Metric trend</span>
              <select aria-label="Chart metric" className="rounded-md border p-2 text-xs" style={{ backgroundColor: dna.surface, borderColor: dna.border }}
                value={trend.id} onChange={(event) => { const value = event.target.value; setTrendSelections((previous) => ({ ...previous, [node.id]: value })); }}>
                {trends.map((metric) => <option key={metric.id} value={metric.id}>{metric.label}</option>)}
              </select>
            </figcaption>
            <div className="h-52 min-w-0 sm:h-60">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart accessibilityLayer title={trend.label} data={trend.series.map((value, index) => ({ sample: index + 1, value }))}>
                  <CartesianGrid vertical={false} stroke={dna.border} strokeDasharray="3 4" />
                  <XAxis dataKey="sample" axisLine={false} tick={{ fill: dna.mutedText, fontSize: 11 }} />
                  <YAxis width={46} axisLine={false} tick={{ fill: dna.mutedText, fontSize: 11 }} />
                  <Tooltip labelFormatter={(sample) => "Sample " + sample} contentStyle={{ backgroundColor: dna.surface, borderColor: dna.border, color: dna.text }} />
                  <Area dataKey="value" name={trend.label} type="linear" stroke={dna.accent} strokeWidth={2} fill={dna.accentSoft} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </figure>}
        </section>
      );
    }
    if (node.type === "DataTableCrud") {
      return (
        <section key={node.id} data-page-rail={!insideRail || undefined} className="py-6">
          <div className="overflow-hidden rounded-xl border" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
            <h3 className="px-4 py-4 font-semibold">{String(p.title ?? "Records")}</h3>
            <div tabIndex={0} aria-label="Ledger records" className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead style={{ backgroundColor: dna.paper2, color: dna.mutedText }}><tr>
                  <th scope="col" className="px-4 py-2">Name</th><th scope="col" className="px-4 py-2">Category</th>
                  <th scope="col" className="px-4 py-2 text-right">Value</th><th scope="col" className="px-4 py-2">Status</th>
                </tr></thead>
                <tbody>
                  {records.length === 0 && <tr><td colSpan={4} className="px-4 py-5">No records available.</td></tr>}
                  {records.map((row) => <tr key={row.id} className="border-t" style={{ borderColor: dna.border }}>
                    <td className="px-4 py-3 font-medium">{row.name}</td><td className="px-4 py-3">{row.category}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{row.amount ?? "—"}</td>
                    <td className="px-4 py-3">
                      <button type="button" className="rounded-full border px-2.5 py-1 text-xs" style={{ borderColor: dna.border, backgroundColor: dna.paper2 }}
                        onClick={() => setRecords((previous) => previous.map((item) => item.id === row.id
                          ? { ...item, status: item.status === "Done" ? "Active" : "Done" } : item))}>
                        {row.status}
                      </button>
                    </td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      );
    }
    if (node.type === "KanbanBoard") {
      return (
        <section key={node.id} className="mx-auto max-w-6xl px-6 py-6">
          <div className="rounded-xl border p-5 space-y-3" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
            <h3 className="font-semibold">{String(p.title ?? "Records")}</h3>
            {records.map((r) => (
              <div key={r.id} className="flex items-center justify-between border-t pt-2 text-sm" style={{ borderColor: dna.border }}>
                <span>{r.name} · <span style={{ color: dna.mutedText }}>{r.category}</span></span>
                <button
                  type="button"
                  onClick={() =>
                    setRecords((prev) =>
                      prev.map((x) => (x.id === r.id ? { ...x, status: x.status === "Done" ? "Active" : "Done" } : x))
                    )
                  }
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: dna.accentSoft, color: dna.accent }}
                >
                  {r.status}
                </button>
              </div>
            ))}
          </div>
        </section>
      );
    }
    if (node.type === "ScheduleTimeline") {
      return (
        <section key={node.id} className="mx-auto max-w-6xl px-6 py-6 space-y-2">
          <h3 className="font-semibold text-lg">{String(p.title ?? "Schedule")}</h3>
          {slots.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl border p-3 text-sm" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
              <span><strong>{s.time}</strong> · {s.client} ({s.assignee})</span>
              <button
                type="button"
                onClick={() =>
                  setSlots((prev) =>
                    prev.map((x) => (x.id === s.id ? { ...x, status: x.status === "completed" ? "active" : "completed" } : x))
                  )
                }
                className="rounded-full px-2.5 py-0.5 text-xs cursor-pointer"
                style={{ backgroundColor: dna.accentSoft, color: dna.accent }}
              >
                {s.status}
              </button>
            </div>
          ))}
        </section>
      );
    }
    if (node.type === "FeatureBento") {
      const items = Array.isArray(p.items) ? (p.items as Array<{ id?: string; title: string; description: string }>) : [];
      return (
        <section key={node.id} className="mx-auto max-w-6xl px-6 py-10 space-y-6">
          <h2 className="text-2xl font-semibold" style={{ fontFamily: displayFont }}>{String(p.heading ?? "Features")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {items.map((item, i) => (
              <div key={item.id ?? i} className="rounded-xl border p-5" style={{ backgroundColor: dna.surface, borderColor: dna.border }}>
                <div className="font-semibold">{item.title}</div>
                <p className="mt-1 text-sm" style={{ color: dna.mutedText }}>{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }
    if (node.type === "Footer") {
      return (
        <footer key={node.id} className="border-t mt-10 py-8 text-xs" style={{ borderColor: dna.border, color: dna.mutedText }}>
          <div data-page-rail className="flex flex-wrap justify-between gap-4">
            <span>{spec.brandName}</span>
            <span>{spec.tagline}</span>
          </div>
        </footer>
      );
    }
    if (node.type === "ContactForm") return insideRail ? <ContactPreview key={node.id} node={node} /> :
      <div key={node.id} data-page-rail><ContactPreview node={node} /></div>;
    return null;
  };

  return (
    <div data-export-composition style={{ ...${JSON.stringify(dnaToCssVars(cleanSpec.designDNA, cleanSpec.designContract))}, "--v2-display-font": displayFont, backgroundColor: dna.canvas, color: dna.text, minHeight: "100dvh" } as React.CSSProperties}>
      <header className="border-b" style={{ borderColor: dna.border, backgroundColor: dna.surface }}>
        <div data-page-rail className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
        <button type="button" onClick={() => navigate("/")} className="inline-flex items-center gap-2 font-semibold cursor-pointer">
          {logo && logo.mark !== "none" && (
            <span aria-hidden="true" className="inline-grid size-7 shrink-0 place-items-center rounded-md text-xs" style={{ backgroundColor: dna.accent, color: dna.accentForeground }}>
              {logo.mark === "triangle" ? "△" : logo.mark === "tiles" ? "▦" : logo.text ?? spec.brandName.slice(0, 1).toUpperCase()}
            </span>
          )}
          {spec.brandName}
        </button>
        <nav className="flex flex-wrap items-center gap-2 text-xs">
          {spec.navigation.items.map((item) => (
            <button
              key={JSON.stringify([item.id, item.path])}
              type="button"
              onClick={() => navigate(item.path)}
              className="rounded px-2.5 py-1 font-medium cursor-pointer"
              style={item.path === page.path ? { backgroundColor: dna.accentSoft, color: dna.accent } : { color: dna.mutedText }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {spec.navigation.primaryCtaPath !== page.path && (
          <button type="button" onClick={() => navigate(spec.navigation.primaryCtaPath)} className="rounded-md px-3 py-2 text-xs font-semibold cursor-pointer" style={{ backgroundColor: dna.accent, color: dna.accentForeground }}>
            {spec.navigation.primaryCtaLabel}
          </button>
        )}
        </div>
      </header>
      <main data-composition-main>{renderNode(page.root)}</main>
    </div>
  );
}
`;

  const pageTsx = `import { SiteRenderer } from "@/components/SiteRenderer";\n\nexport default function HomePage() {\n  return <SiteRenderer />;\n}\n`;

  const readmeMd = `# ${cleanSpec.brandName}

Exported standalone Next.js application generated by **Becomes V2**.

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

Then open \`http://localhost:3000\`.

## Notes
- All generated content, UI composition trees, and sample datasets are stored in \`src/spec.json\`.
- No API keys, server secrets, or session tokens are included in this export.
`;

  return {
    "package.json": packageJson,
    "tsconfig.json": tsconfigJson,
    "next.config.ts": nextConfig,
    "postcss.config.mjs": postcssConfig,
    "README.md": readmeMd,
    "src/app/globals.css": globalsCss + compositionCss,
    "src/app/layout.tsx": layoutTsx,
    "src/app/page.tsx": pageTsx,
    "src/components/SiteRenderer.tsx": siteRendererTsx,
    "src/spec.json": JSON.stringify(cleanSpec, null, 2),
  };
}

export function buildExportZip(spec: SiteSpecV2): Uint8Array {
  const files = buildExportFiles(spec);
  const zippedInput: Record<string, Uint8Array> = {};
  for (const [path, content] of Object.entries(files)) {
    zippedInput[path] = strToU8(content);
  }
  return zipSync(zippedInput, { level: 6 });
}

export function triggerBrowserZipDownload(spec: SiteSpecV2) {
  const bytes = buildExportZip(spec);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugifyBrand(spec.brandName)}-nextjs.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
