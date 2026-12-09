"use client";

import React, { useState } from "react";
import { ArrowRight, Check, ChevronDown, Minus } from "lucide-react";
import type { DesignDNA } from "@/engine/schemas/siteV2";
import { cardRadiusClass, pillRadiusClass } from "@/engine/rendering/themeTokens";
import { useSessionV2 } from "@/engine/state/sessionStore";
import { ProductWalkthrough, readProductViews } from "@/engine/rendering/ProductWalkthrough";
import { resolveProductExhibit, selectProductExhibit } from "@/engine/design/productExhibit";
import { LiveCopy } from "@/engine/living/LiveCopy";
import { defaultCompanySizes } from "@/engine/editing/editTargets";

export function ProductMockupStageV2({
  props,
  dna,
  nodeId,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
  nodeId: string;
}) {
  const { spec, currentPath } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const rows = spec.datasets.records.slice(0, 5);
  const metrics = spec.datasets.metrics.slice(0, 3);
  const viewMode = props.viewMode === "records" || props.viewMode === "inspector" ? props.viewMode : "dashboard";
  const [selectedRecordId, setSelectedRecordId] = useState<string>();
  const selectedRecord = rows.find((row) => row.id === selectedRecordId) ?? rows[0];
  const title = typeof props.windowTitle === "string" ? props.windowTitle : spec.brandName;
  const sectionTitle = typeof props.heading === "string" ? props.heading : "A clearer view of the work";
  const views = readProductViews(props.demoViews);
  const inOpening = props.presentation === "hero";
  const exhibit = resolveProductExhibit(props.exhibit, selectProductExhibit(spec.tagline));

  return (
    <section data-product-exhibit-frame data-product-opening={inOpening || undefined} className="mx-auto max-w-7xl px-5 sm:px-8 py-8">
      {!inOpening && <div className="mb-8 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.55fr)] md:items-end">
        {typeof props.eyebrow === "string" && (
          <span className="text-xs font-medium uppercase tracking-[0.14em] md:col-span-2" style={{ color: "var(--v2-accent)" }}>
            <LiveCopy page={currentPath} node={nodeId} field="eyebrow" text={props.eyebrow} />
          </span>
        )}
        <h2
          className="max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.06]"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          <LiveCopy page={currentPath} node={nodeId} field="heading" text={sectionTitle} />
        </h2>
        {typeof props.subcopy === "string" && (
          <p className="max-w-md text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-muted)" }}>
            <LiveCopy page={currentPath} node={nodeId} field="subcopy" text={props.subcopy} />
          </p>
        )}
      </div>}

      {views ? <ProductWalkthrough nodeId={nodeId} brand={title} views={views} exhibit={exhibit} imagePrompt={typeof props.imagePrompt === "string" ? props.imagePrompt.trim().slice(0, 600) : undefined} /> : <div
        data-preview-window
        className={`overflow-hidden border ${radius}`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)", boxShadow: "0 22px 70px rgba(20, 24, 32, 0.10)" }}
      >
        <div
          className="flex min-h-12 items-center justify-between border-b px-4 sm:px-6 text-xs font-medium"
          style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)", color: "var(--v2-text)" }}
        >
          <div className="flex items-center gap-3">
            <span className="font-semibold">{title}</span>
          </div>
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--v2-muted)" }}>
            {viewMode.replaceAll("-", " ")}
          </span>
        </div>
        <div>

          <div className="min-w-0 p-4 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: "var(--v2-muted)" }}>Workspace</p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight" style={{ color: "var(--v2-text)" }}>{typeof props.viewTitle === "string" ? props.viewTitle : "Overview"}</h3>
              </div>
              <span className="text-[11px]" style={{ color: "var(--v2-muted)" }}>Sample data</span>
            </div>

            {viewMode === "dashboard" && <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {metrics.map((metric, index) => (
                <div key={metric.id} className="border-b px-1 pb-4 sm:border-b-0 sm:border-r sm:pb-0" style={{ borderColor: "var(--v2-border)" }}>
                  <p className="text-[11px]" style={{ color: "var(--v2-muted)" }}>{metric.label}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xl font-semibold tracking-tight tabular-nums" style={{ color: "var(--v2-text)" }}>{metric.value}</span>
                    <span className="text-[10px]" style={{ color: index === 2 ? "var(--v2-muted)" : "var(--v2-accent)" }}>{metric.delta}</span>
                  </div>
                </div>
              ))}
            </div>}

            {viewMode === "inspector" && selectedRecord ? (
              <div className="grid gap-5 border-t pt-4 sm:grid-cols-[1fr_2fr]" style={{ borderColor: "var(--v2-border)" }}>
                <div className="flex flex-col gap-1" aria-label="Preview records">
                  {rows.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      aria-pressed={selectedRecord.id === row.id}
                      onClick={() => setSelectedRecordId(row.id)}
                      className="px-3 py-2 text-left text-xs"
                      style={{ backgroundColor: selectedRecord.id === row.id ? "var(--v2-accent-soft)" : undefined }}
                    >
                      {row.name}
                    </button>
                  ))}
                </div>
                <article aria-live="polite" className="space-y-3 border p-4" style={{ borderColor: "var(--v2-border)" }}>
                  <h4 className="text-base font-semibold">{selectedRecord.name}</h4>
                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div><dt style={{ color: "var(--v2-muted)" }}>Category</dt><dd>{selectedRecord.category}</dd></div>
                    <div><dt style={{ color: "var(--v2-muted)" }}>Status</dt><dd>{selectedRecord.status}</dd></div>
                    {selectedRecord.owner && <div><dt style={{ color: "var(--v2-muted)" }}>Owner</dt><dd>{selectedRecord.owner}</dd></div>}
                  </dl>
                  {selectedRecord.notes && <p className="text-xs" style={{ color: "var(--v2-muted)" }}>{selectedRecord.notes}</p>}
                </article>
              </div>
            ) : <div className="mt-7 overflow-x-auto border-t" style={{ borderColor: "var(--v2-border)" }}>
              <div className="flex min-w-[580px] items-center justify-between py-4">
                <div>
                  <h4 className="text-sm font-semibold" style={{ color: "var(--v2-text)" }}>{typeof props.tableTitle === "string" ? props.tableTitle : "Recent activity"}</h4>
                  <p className="mt-1 text-[11px]" style={{ color: "var(--v2-muted)" }}>Recent entries from the {spec.brandName} workspace preview.</p>
                </div>
              </div>
              <table className="w-full min-w-[580px] border-collapse text-left text-[11px]">
                <thead><tr className="border-y" style={{ borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}><th className="py-2.5 pr-4 font-medium">Name</th><th className="py-2.5 pr-4 font-medium">Category</th><th className="py-2.5 pr-4 font-medium">Owner</th><th className="py-2.5 pr-4 font-medium">Status</th><th className="py-2.5 text-right font-medium">Amount</th></tr></thead>
                <tbody>{rows.map((row) => <tr key={row.id} className="border-b last:border-0" style={{ borderColor: "var(--v2-border)" }}><td className="py-3 pr-4 font-medium" style={{ color: "var(--v2-text)" }}>{row.name}</td><td className="py-3 pr-4" style={{ color: "var(--v2-muted)" }}>{row.category}</td><td className="py-3 pr-4" style={{ color: "var(--v2-muted)" }}>{row.owner ?? "Team"}</td><td className="py-3 pr-4"><span className="inline-flex rounded-full px-2 py-1 text-[10px]" style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}>{row.status}</span></td><td className="py-3 text-right font-mono tabular-nums" style={{ color: "var(--v2-text)" }}>{row.amount}</td></tr>)}</tbody>
              </table>
            </div>}
          </div>
        </div>
      </div>}
    </section>
  );
}

function BentoVignette({
  kind,
  idx,
  title,
  metric,
  surfaceMode,
  dna,
}: {
  kind?: string;
  idx: number;
  title: string;
  metric?: string;
  surfaceMode: string;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const isDevTool = /(api|sdk|cli|trace|webhook|developer|code|terminal|latency|endpoint|devops|debug)/i.test(
    `${spec.tagline} ${spec.architecturePlan} ${title}`
  );
  const rawMode = kind ?? (["telemetry", "workflow", "schedule", "code"][idx % 4]);
  const mode =
    (surfaceMode === "commerce" || surfaceMode === "editorial" || (rawMode === "code" && !isDevTool))
      ? idx % 2 === 0
        ? "telemetry"
        : "schedule"
      : rawMode;

  if (surfaceMode === "commerce") {
    const prod = spec.datasets.products[idx % Math.max(1, spec.datasets.products.length)];
    const swatch = prod?.swatch ?? "var(--v2-accent)";
    if (idx % 2 === 0) {
      return (
        <div
          className="mt-4 rounded-xl border p-3.5 flex items-center justify-between gap-3"
          style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-6 w-6 rounded-full border shrink-0 shadow-inner"
              style={{ backgroundColor: swatch, borderColor: "var(--v2-border-strong)" }}
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-medium" style={{ color: "var(--v2-text)" }}>
                {prod?.name ?? title}
              </div>
              <div className="truncate text-[10px]" style={{ color: "var(--v2-muted)" }}>
                {prod?.category ?? "Small-batch craft"}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold shrink-0" style={{ color: "var(--v2-accent)" }}>
            {metric ?? (prod ? `$${prod.price}` : "Hand-finished")}
          </span>
        </div>
      );
    }
    return (
      <div
        className="mt-4 rounded-xl border p-3.5 space-y-2"
        style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
      >
        <div className="flex items-center justify-between text-[11px]">
          <span style={{ color: "var(--v2-muted)" }}>Workshop Glazes</span>
          <span className="font-mono font-semibold" style={{ color: "var(--v2-text)" }}>
            {metric ?? "1,260°C Fired"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {(spec.datasets.products.length > 0 ? spec.datasets.products.slice(0, 4) : []).map((p) => (
            <span
              key={p.id}
              className="h-3 flex-1 rounded-full border"
              style={{ backgroundColor: p.swatch ?? "var(--v2-accent)", borderColor: "var(--v2-border)" }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (surfaceMode === "editorial") {
    const rec = spec.datasets.records[idx % Math.max(1, spec.datasets.records.length)];
    return (
      <div
        className="mt-4 rounded-xl border p-3.5 space-y-2"
        style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium truncate" style={{ color: "var(--v2-text)" }}>
            {rec?.name ?? title}
          </span>
          <span className="font-mono shrink-0" style={{ color: "var(--v2-accent)" }}>
            {metric ?? rec?.amount ?? "24fps"}
          </span>
        </div>
        <svg viewBox="0 0 220 28" className="w-full h-6" aria-hidden="true">
          <path
            d="M 4 18 Q 36 4, 72 16 T 142 12 T 216 16"
            fill="none"
            stroke="var(--v2-accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={42 + idx * 44} cy="14" r="3.5" fill="var(--v2-accent)" />
        </svg>
      </div>
    );
  }

  if (mode === "code") {
    return (
      <div
        tabIndex={0}
        aria-label="Payload event preview"
        className="mt-4 rounded-xl border p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto"
        style={{
          backgroundColor: dna.mode === "dark" ? "#0b1120" : "#0f172a",
          borderColor: "var(--v2-border)",
          color: "#cbd5e1",
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2 text-[10px] text-slate-400">
          <span>{spec.brandName.toLowerCase().replace(/[^a-z0-9]/g, "")}.json</span>
          <span className="text-emerald-400">200 OK</span>
        </div>
        <div>{`{ "event": "${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}", "metric": "${metric ?? "99.9%"}" }`}</div>
      </div>
    );
  }

  if (mode === "schedule") {
    const sampleRows = spec.datasets.records.slice(0, 2);
    const items =
      sampleRows.length >= 2
        ? sampleRows.map((r) => ({
            who: (r.owner ?? r.name).slice(0, 2).toUpperCase(),
            action: r.name,
            time: r.status,
          }))
        : [
            { who: "S1", action: title, time: metric ?? "Active" },
            { who: "S2", action: `${spec.brandName} queue`, time: "Live" },
          ];

    return (
      <div
        className="mt-4 rounded-xl border p-3.5 space-y-2"
        style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
      >
        {items.map((row) => (
          <div
            key={`${row.who}-${row.action}`}
            className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px]"
            style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold"
                style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}
              >
                {row.who}
              </span>
              <span className="truncate font-medium" style={{ color: "var(--v2-text)" }}>
                {row.action}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[10px]" style={{ color: "var(--v2-subtle)" }}>
              {row.time}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (mode === "workflow") {
    const rec = spec.datasets.records[idx % Math.max(1, spec.datasets.records.length)];
    return (
      <div
        className="mt-4 rounded-xl border p-3.5 space-y-2"
        style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium truncate" style={{ color: "var(--v2-text)" }}>
            {rec?.category ?? title}
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0"
            style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}
          >
            {rec?.status ?? "Verified"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--v2-muted)" }}>
          <span className="rounded border px-2 py-1 truncate" style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}>
            {rec?.owner ?? "Input"}
          </span>
          <span className="flex-1 border-t border-dashed" style={{ borderColor: "var(--v2-accent-border)" }} />
          <span className="rounded border px-2 py-1 font-medium shrink-0" style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-accent-border)", color: "var(--v2-accent)" }}>
            {metric ?? rec?.amount ?? "Ready"}
          </span>
        </div>
      </div>
    );
  }

  const met = spec.datasets.metrics[idx % Math.max(1, spec.datasets.metrics.length)];
  const series = met?.series && met.series.length >= 4 ? met.series : [38, 52, 64, 78, 86, 94];
  const maxVal = Math.max(...series, 1);

  return (
    <div
      className="mt-4 rounded-xl border p-3.5 space-y-2.5"
      style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
    >
      <div className="flex items-center justify-between text-[11px]">
        <span style={{ color: "var(--v2-muted)" }}>{met?.label ?? title}</span>
        <span className="font-mono font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
          {metric ?? met?.value ?? "98.4%"}
        </span>
      </div>
      <div className="flex items-end gap-1 h-8">
        {series.slice(0, 6).map((v, i) => (
          <div
            key={i}
            className="flex-1 rounded-t"
            style={{
              height: `${Math.max(22, Math.round((v / maxVal) * 100))}%`,
              backgroundColor: i === series.length - 1 ? "var(--v2-accent)" : "var(--v2-accent-border)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function FeatureBentoV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const items = Array.isArray(props.items)
    ? (props.items as Array<{
        id?: string;
        title: string;
        description: string;
        badge?: string;
        metric?: string;
        span?: "wide" | "normal";
        kind?: string;
      }>)
    : [];

  if (items.length === 0) return null;

  const gridCols = items.length === 4 || items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
      <div className="max-w-2xl mb-9">
        {typeof props.eyebrow === "string" && (
          <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
            {props.eyebrow}
          </span>
        )}
        <h2
          className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight leading-tight"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          {typeof props.heading === "string" ? props.heading : "Core capabilities"}
        </h2>
        {typeof props.subheading === "string" && (
          <p className="mt-2.5 text-sm sm:text-base" style={{ color: "var(--v2-muted)" }}>
            {props.subheading}
          </p>
        )}
      </div>

      {items.length === 4 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((item, idx) => (
            <div
              key={item.id ?? `${item.title}-${idx}`}
              className="border-t pt-5 flex flex-col justify-between gap-4"
              style={{ borderColor: idx === 0 ? "var(--v2-accent)" : "var(--v2-border-strong)" }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono" style={{ color: "var(--v2-muted)" }}>
                  <span>0{idx + 1}</span>
                  {item.metric && <span style={{ color: "var(--v2-accent)" }}>{item.metric}</span>}
                </div>
                <h3
                  className="text-base sm:text-lg font-semibold leading-snug"
                  style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                  {item.description}
                </p>
              </div>
              <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
                Included in {spec.brandName}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${gridCols} gap-5`}>
          {items.map((item, idx) => {
            const wideSpan =
              items.length === 5
                ? idx === 0 || idx === 4
                : items.length === 3 || items.length === 2
                ? false
                : item.span === "wide";
            const cleanBadge =
              item.badge && !/^(new|pro|beta|core|enterprise|verified|hot|ai)$/i.test(item.badge.trim())
                ? item.badge
                : null;
            return (
              <div
                key={item.id ?? `${item.title}-${idx}`}
                className={`border ${radius} p-5 sm:p-6 flex flex-col justify-between transition-shadow shadow-xs hover:shadow-md ${
                  wideSpan ? "md:col-span-2" : ""
                }`}
                style={{
                  backgroundColor: "var(--v2-surface)",
                  borderColor: "var(--v2-border-strong)",
                }}
              >
                <div className="space-y-2.5">
                  {(cleanBadge || item.metric) && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {cleanBadge ? (
                        <span className="font-medium" style={{ color: "var(--v2-accent)" }}>
                          {cleanBadge}
                        </span>
                      ) : <span />}
                      {item.metric && (
                        <span className="font-mono font-medium tabular-nums" style={{ color: "var(--v2-muted)" }}>
                          {item.metric}
                        </span>
                      )}
                    </div>
                  )}
                  <h3
                    className="text-lg font-semibold"
                    style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                    {item.description}
                  </p>
                </div>

                <BentoVignette
                  kind={item.kind}
                  idx={idx}
                  title={item.title}
                  metric={item.metric}
                  surfaceMode={spec.surfaceMode}
                  dna={dna}
                />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function WorkflowDiagramV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const leftNodes = Array.isArray(props.leftNodes) ? (props.leftNodes as string[]).slice(0, 3) : [];
  const rightNodes = Array.isArray(props.rightNodes) ? (props.rightNodes as string[]).slice(0, 3) : [];
  const centerLabel = typeof props.centerLabel === "string" ? props.centerLabel : "Core Engine";
  const steps = Array.isArray(props.steps)
    ? (props.steps as Array<{ step: string; title: string; detail: string }>)
    : [];

  const isIntegrationTool = /(api|sdk|webhook|sync|integrat|trace|collector|pipeline|hub|latency|devops)/i.test(
    `${spec.tagline} ${centerLabel}`
  );

  // TaskGo-inspired interactive multi-step product showcase for CRMs, dispatchers, and consumer SaaS (breaks repeating 3->hub->3 clone look)
  if (!isIntegrationTool && steps.length >= 2) {
    const activeRecord = spec.datasets.records[activeStepIdx % Math.max(1, spec.datasets.records.length)];
    return (
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
        <div className="max-w-2xl mb-10">
          {typeof props.eyebrow === "string" && (
            <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
              {props.eyebrow}
            </span>
          )}
          <h2
            className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
          >
            {typeof props.heading === "string" ? props.heading : "How teams run it daily"}
          </h2>
          {typeof props.subheading === "string" && (
            <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--v2-muted)" }}>
              {props.subheading}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 space-y-3">
            {steps.map((s, idx) => {
              const active = idx === activeStepIdx;
              return (
                <button
                  key={`${s.step}-${idx}`}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`w-full text-left border ${radius} p-5 transition-colors cursor-pointer space-y-1.5`}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--v2-surface)",
                          borderColor: "var(--v2-accent)",
                        }
                      : {
                          backgroundColor: "var(--v2-paper2)",
                          borderColor: "var(--v2-border)",
                        }
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium" style={{ color: active ? "var(--v2-accent)" : "var(--v2-subtle)" }}>
                      0{idx + 1}
                    </span>
                    {leftNodes[idx] && (
                      <span className="text-[11px]" style={{ color: "var(--v2-muted)" }}>
                        {leftNodes[idx]}
                      </span>
                    )}
                  </div>
                  <div className="text-base font-semibold" style={{ color: "var(--v2-text)" }}>
                    {s.title}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                    {s.detail}
                  </p>
                </button>
              );
            })}
          </div>

          <div
            className={`lg:col-span-7 border ${radius} p-6 flex flex-col justify-between`}
            style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border-strong)" }}
          >
            <div className="flex items-center justify-between pb-4 border-b text-xs" style={{ borderColor: "var(--v2-border)" }}>
              <span className="font-semibold" style={{ color: "var(--v2-text)" }}>
                {centerLabel} — {steps[activeStepIdx]?.title}
              </span>
              <span className="font-mono" style={{ color: "var(--v2-accent)" }}>
                {rightNodes[activeStepIdx] ?? activeRecord?.status ?? "Ready"}
              </span>
            </div>
            <div className="py-5 space-y-3">
              {spec.datasets.records.slice(0, 3).map((rec, rIdx) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs"
                  style={{
                    backgroundColor: rIdx === activeStepIdx % 3 ? "var(--v2-surface)" : "var(--v2-canvas)",
                    borderColor: rIdx === activeStepIdx % 3 ? "var(--v2-accent-border)" : "var(--v2-border)",
                  }}
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate" style={{ color: "var(--v2-text)" }}>{rec.name}</div>
                    <div className="text-[11px] truncate" style={{ color: "var(--v2-muted)" }}>
                      {rec.owner ?? rec.category} · {rec.amount}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] shrink-0" style={{ color: "var(--v2-accent)" }}>
                    {rec.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-xs" style={{ color: "var(--v2-muted)" }}>
              {steps[activeStepIdx]?.detail}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-10">
        {typeof props.eyebrow === "string" && (
          <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
            {props.eyebrow}
          </span>
        )}
        <h2
          className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          {typeof props.heading === "string" ? props.heading : "Automated Pipeline"}
        </h2>
        {typeof props.subheading === "string" && (
          <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--v2-muted)" }}>
            {props.subheading}
          </p>
        )}
      </div>

      <div
        className={`relative border ${radius} p-6 sm:p-10 overflow-hidden`}
        style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
      >
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Signal-style SVG Bezier connector lines linking inputs -> hub -> outputs */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 220"
            preserveAspectRatio="none"
            className="pointer-events-none hidden md:block absolute inset-0 h-full w-full"
          >
            <path d="M 270 38 C 350 38, 360 110, 420 110" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
            <path d="M 270 110 L 420 110" fill="none" stroke="var(--v2-accent)" strokeWidth="1.75" />
            <path d="M 270 182 C 350 182, 360 110, 420 110" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />

            <path d="M 480 110 C 540 110, 550 38, 630 38" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
            <path d="M 480 110 L 630 110" fill="none" stroke="var(--v2-accent)" strokeWidth="1.75" />
            <path d="M 480 110 C 540 110, 550 182, 630 182" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
          </svg>

          <div className="relative z-10 space-y-3">
            {leftNodes.map((label) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium shadow-xs"
                style={{
                  backgroundColor: "var(--v2-surface)",
                  borderColor: "var(--v2-border)",
                  color: "var(--v2-text)",
                }}
              >
                <span className="truncate">{label}</span>
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: "var(--v2-accent)" }} />
              </div>
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center text-center py-4">
            <div
              className="rounded-2xl border-2 px-6 py-5 shadow-md"
              style={{
                backgroundColor: "var(--v2-surface)",
                borderColor: "var(--v2-accent)",
              }}
            >
              <div className="text-[11px] uppercase tracking-wider font-medium" style={{ color: "var(--v2-accent)" }}>
                {spec.surfaceMode === "editorial" ? "Studio Workflow" : "Live Pipeline"}
              </div>
              <div className="mt-1 text-base font-semibold" style={{ color: "var(--v2-text)" }}>
                {centerLabel}
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-3">
            {rightNodes.map((label) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium shadow-xs"
                style={{
                  backgroundColor: "var(--v2-surface)",
                  borderColor: "var(--v2-border)",
                  color: "var(--v2-text)",
                }}
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: "var(--v2-accent)" }} />
                <span className="truncate">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {steps.length > 0 && (
          <div
            className={`mt-8 grid grid-cols-1 ${steps.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"} gap-4 border-t pt-6`}
            style={{ borderColor: "var(--v2-border)" }}
          >
            {steps.map((s) => (
              <div key={s.step} className="space-y-1">
                <span className="font-mono text-xs font-semibold" style={{ color: "var(--v2-accent)" }}>
                  {s.step}
                </span>
                <div className="text-sm font-semibold" style={{ color: "var(--v2-text)" }}>
                  {s.title}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                  {s.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ComparisonBlockV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const rawLeftTitle = typeof props.leftTitle === "string" ? props.leftTitle : "Legacy Workflow";
  const rawRightTitle = typeof props.rightTitle === "string" ? props.rightTitle : `With ${spec.brandName}`;
  const rawLeftPts = Array.isArray(props.leftPoints) ? (props.leftPoints as string[]) : [];
  const rawRightPts = Array.isArray(props.rightPoints) ? (props.rightPoints as string[]) : [];

  // Orient left = legacy/mass-market/alternative, right = highlighted brand/crafted standard
  const brandLower = spec.brandName.toLowerCase();
  const negativePattern = /(mass market|generic|big-box|legacy|manual|spreadsheets|traditional|other|before|without|old way|status quo|factories|industrial)/i;
  const swapSides =
    (rawLeftTitle.toLowerCase().includes(brandLower) && !rawRightTitle.toLowerCase().includes(brandLower)) ||
    (negativePattern.test(rawRightTitle) && !negativePattern.test(rawLeftTitle));

  const leftTitle = swapSides ? rawRightTitle : rawLeftTitle;
  const leftPoints = swapSides ? rawRightPts : rawLeftPts;
  const rightTitle = swapSides ? rawLeftTitle : rawRightTitle;
  const rightPoints = swapSides ? rawLeftPts : rawRightPts;
  const testimonials = Array.isArray(props.testimonials)
    ? (props.testimonials as Array<{ quote: string; author: string; role: string; metricBadge?: string }>)
    : [];

  // Contrast bands are an intentional art-direction choice, not a default for every SaaS comparison.
  const useObsidianContrastBand = props.variant === "contrast";

  return (
    <div
      style={
        useObsidianContrastBand
          ? { backgroundColor: "#0a0e17", color: "#f8fafc" }
          : undefined
      }
    >
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16 space-y-10">
        <div className="max-w-2xl">
          {typeof props.eyebrow === "string" && (
            <span
              className="text-xs font-medium"
              style={{ color: useObsidianContrastBand ? "#93c5fd" : "var(--v2-accent)" }}
            >
              {props.eyebrow}
            </span>
          )}
          <h2
            className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight"
            style={{
              fontFamily: "var(--v2-display-font)",
              color: useObsidianContrastBand ? "#f8fafc" : "var(--v2-text)",
            }}
          >
            {typeof props.heading === "string" ? props.heading : "Before and after"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            className={`border ${radius} p-6 space-y-4`}
            style={
              useObsidianContrastBand
                ? { backgroundColor: "#111622", borderColor: "rgba(255,255,255,0.10)" }
                : { backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }
            }
          >
            <h3
              className="text-base font-semibold"
              style={{ color: useObsidianContrastBand ? "#cbd5e1" : "var(--v2-muted)" }}
            >
              {leftTitle}
            </h3>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: useObsidianContrastBand ? "#cbd5e1" : "var(--v2-muted)" }}
            >
              {leftPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Minus className="h-4 w-4 mt-0.5 shrink-0 opacity-60" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`border ${radius} p-6 space-y-4`}
            style={
              useObsidianContrastBand
                ? { backgroundColor: "#161d2d", borderColor: "rgba(147,197,253,0.45)" }
                : { backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-accent)" }
            }
          >
            <h3
              className="text-base font-semibold"
              style={{ color: useObsidianContrastBand ? "#ffffff" : "var(--v2-text)" }}
            >
              {rightTitle}
            </h3>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: useObsidianContrastBand ? "#f1f5f9" : "var(--v2-text)" }}
            >
              {rightPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Check
                    className="h-4 w-4 mt-0.5 shrink-0"
                    style={{ color: useObsidianContrastBand ? "#93c5fd" : "var(--v2-accent)" }}
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {testimonials.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {testimonials.map((t) => (
              <blockquote
                key={t.author}
                className={`border ${radius} p-6 flex flex-col justify-between gap-4`}
                style={
                  useObsidianContrastBand
                    ? { backgroundColor: "#111622", borderColor: "rgba(255,255,255,0.12)" }
                    : { backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }
                }
              >
                <p
                  className="text-sm sm:text-base leading-relaxed"
                  style={{ color: useObsidianContrastBand ? "#f1f5f9" : "var(--v2-text)" }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div
                  className="flex items-center justify-between gap-3 pt-2 border-t"
                  style={{ borderColor: useObsidianContrastBand ? "rgba(255,255,255,0.10)" : "var(--v2-border)" }}
                >
                  <div>
                    <div
                      className="text-xs font-semibold"
                      style={{ color: useObsidianContrastBand ? "#ffffff" : "var(--v2-text)" }}
                    >
                      {t.author}
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: useObsidianContrastBand ? "#cbd5e1" : "var(--v2-muted)" }}
                    >
                      {t.role}
                    </div>
                  </div>
                  {t.metricBadge && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={
                        useObsidianContrastBand
                          ? { backgroundColor: "rgba(147,197,253,0.14)", color: "#bfdbfe" }
                          : { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                      }
                    >
                      {t.metricBadge}
                    </span>
                  )}
                </div>
              </blockquote>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function InteractiveTabsV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const isTechOrOps = spec.surfaceMode === "workspace" || spec.surfaceMode === "hybrid" || spec.surfaceMode === "docs";
  const tabs = Array.isArray(props.tabs)
    ? (props.tabs as Array<{
        id: string;
        label: string;
        title: string;
        description: string;
        bullets: string[];
        previewMetric?: string;
        code?: string;
      }>)
    : [];
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  if (!active) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
      <div className="max-w-2xl mb-9">
        {typeof props.eyebrow === "string" && (
          <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
            {props.eyebrow}
          </span>
        )}
        <h2
          className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          {typeof props.heading === "string" ? props.heading : "Explore capabilities"}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5" role="tablist">
          {tabs.map((tab) => {
            const isSelected = tab.id === active.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`w-full text-left border ${radius} p-4 sm:p-5 transition-all cursor-pointer`}
                style={
                  isSelected
                    ? {
                        backgroundColor: "var(--v2-text)",
                        borderColor: "var(--v2-text)",
                        color: "var(--v2-canvas)",
                      }
                    : {
                        backgroundColor: "var(--v2-surface)",
                        borderColor: "var(--v2-border)",
                        color: "var(--v2-text)",
                      }
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{tab.label}</span>
                  {tab.previewMetric && (
                    <span
                      className="rounded-full px-2 py-0.5 font-mono text-[11px] font-medium"
                      style={
                        isSelected
                          ? { backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }
                          : { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                      }
                    >
                      {tab.previewMetric}
                    </span>
                  )}
                </div>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ opacity: isSelected ? 0.85 : 0.72 }}
                >
                  {tab.title}
                </p>
              </button>
            );
          })}
        </div>

        <div
          className={`lg:col-span-7 border ${radius} p-6 sm:p-8 space-y-6`}
          style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--v2-border)" }}>
            <div className="space-y-1.5 max-w-md">
              <div className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
                {active.label}
              </div>
              <h3 className="text-xl font-semibold" style={{ color: "var(--v2-text)" }}>
                {active.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                {active.description}
              </p>
            </div>
            {active.previewMetric && (
              <div
                className="rounded-xl border px-4 py-3 text-right"
                style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
              >
                <div className="text-[11px]" style={{ color: "var(--v2-subtle)" }}>
                  {typeof props.metricLabel === "string"
                    ? props.metricLabel
                    : isTechOrOps
                    ? "Key Reading"
                    : "Measured Profile"}
                </div>
                <div className="text-2xl font-semibold tabular-nums" style={{ color: "var(--v2-accent)" }}>
                  {active.previewMetric}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <ul className={`${isTechOrOps ? "sm:col-span-7" : "sm:col-span-12"} space-y-2.5 text-sm`} style={{ color: "var(--v2-text)" }}>
              {(active.bullets ?? []).map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "var(--v2-accent)" }} />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            {isTechOrOps && (
              <div
                className="sm:col-span-5 rounded-xl border p-4 space-y-2"
                style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
              >
                <div className="text-[11px] font-medium" style={{ color: "var(--v2-muted)" }}>
                  Trend Sketch
                </div>
                <svg viewBox="0 0 160 56" className="w-full h-14" aria-hidden="true">
                  <path
                  d="M 4 46 C 32 42, 46 28, 72 30 C 98 32, 114 14, 156 8"
                  fill="none"
                  stroke="var(--v2-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PricingSectionV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { navigate, spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const btnRadius = pillRadiusClass(dna);
  const [annual, setAnnual] = useState(true);
  const tiers = Array.isArray(props.tiers)
    ? (props.tiers as Array<{
        name: string;
        monthlyPrice: string;
        annualPrice: string;
        description: string;
        features: string[];
        ctaLabel: string;
        highlighted?: boolean;
      }>)
    : [];

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        {typeof props.eyebrow === "string" && (
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--v2-accent)" }}>
            {props.eyebrow}
          </span>
        )}
        <h2
          className="text-2xl sm:text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          {typeof props.heading === "string" ? props.heading : "Simple, predictable plans"}
        </h2>
        {typeof props.subheading === "string" && (
          <p className="text-sm sm:text-base" style={{ color: "var(--v2-muted)" }}>
            {props.subheading}
          </p>
        )}

        <div className="pt-2 inline-flex items-center gap-2 rounded-full border p-1" style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-paper2)" }}>
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className="rounded-full px-3.5 py-1 text-xs font-medium cursor-pointer"
            style={!annual ? { backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" } : { color: "var(--v2-muted)" }}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className="rounded-full px-3.5 py-1 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
            style={annual ? { backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" } : { color: "var(--v2-muted)" }}
          >
            <span>Annual</span>
            <span className="rounded-full px-1.5 py-0.5 text-[10px]" style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}>
              {typeof props.annualDiscountLabel === "string" ? props.annualDiscountLabel : "Save 20%"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`border ${radius} p-6 flex flex-col justify-between gap-6 ${
              tier.highlighted ? "border-2 shadow-md" : ""
            }`}
            style={{
              backgroundColor: "var(--v2-surface)",
              borderColor: tier.highlighted ? "var(--v2-accent)" : "var(--v2-border)",
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold" style={{ color: "var(--v2-text)" }}>
                  {tier.name}
                </h3>
                {tier.highlighted && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}
                  >
                    Recommended
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
                  {annual ? tier.annualPrice : tier.monthlyPrice}
                </span>
                <span className="text-xs" style={{ color: "var(--v2-muted)" }}>
                  / month
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                {tier.description}
              </p>
              <ul className="space-y-2.5 border-t pt-4 text-xs sm:text-sm" style={{ borderColor: "var(--v2-border)", color: "var(--v2-text)" }}>
                {(tier.features ?? []).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--v2-accent)" }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => navigate(spec.navigation.primaryCtaPath)}
              className={`w-full py-2.5 text-xs font-semibold cursor-pointer ${btnRadius}`}
              style={
                tier.highlighted
                  ? { backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }
                  : {
                      border: "1px solid var(--v2-border-strong)",
                      backgroundColor: "var(--v2-paper2)",
                      color: "var(--v2-text)",
                    }
              }
            >
              {tier.ctaLabel}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FaqAccordionV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const radius = cardRadiusClass(dna);
  const items = Array.isArray(props.items)
    ? (props.items as Array<{ q: string; a: string }>).filter((it) => Boolean(it?.q?.trim()))
    : [];
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-3xl px-5 sm:px-8 py-12">
      <h2
        className="text-2xl font-semibold tracking-tight mb-6"
        style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
      >
        {typeof props.heading === "string" ? props.heading : "Questions"}
      </h2>
      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className={`border ${radius} overflow-hidden`}
              style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium cursor-pointer"
                style={{ color: "var(--v2-text)" }}
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                  style={{ color: "var(--v2-muted)" }}
                />
              </button>
              {open && (
                <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ContactFormV2({ props, nodeId }: { props: Record<string, unknown>; nodeId: string }) {
  const { currentPath } = useSessionV2();
  const [submitted, setSubmitted] = useState(false);
  const customSizes = Array.isArray(props.companySizes)
    ? props.companySizes.flatMap((size, i) => typeof size === "string" && size.trim() ? [{ size, i }] : [])
    : [];
  const sizes = customSizes.length ? customSizes : defaultCompanySizes.map((size, i) => ({ size, i }));

  return (
    <section data-contact-section>
      <div data-contact-panel>
        <div>
          <h3><LiveCopy page={currentPath} node={nodeId} field="heading" text={typeof props.heading === "string" ? props.heading : "Talk with our team"} /></h3>
          {typeof props.subheading === "string" && <p><LiveCopy page={currentPath} node={nodeId} field="subheading" text={props.subheading} /></p>}
          <p>Preview form. Entries stay in this tab.</p>
        </div>
        <form onChange={() => setSubmitted(false)} onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}>
          <label>
            <LiveCopy page={currentPath} node={nodeId} field="emailLabel" text={typeof props.emailLabel === "string" ? props.emailLabel : "Work email"} />
            <input type="email" autoComplete="email" required />
          </label>
          <label>
            <LiveCopy page={currentPath} node={nodeId} field="sizeLabel" text={typeof props.sizeLabel === "string" ? props.sizeLabel : "Team size"} />
            <select>
              {sizes.map(({ size, i }) => <option key={i} data-copy-field={`companySizes.${i}`}>{size}</option>)}
            </select>
          </label>
          <button type="submit"><LiveCopy page={currentPath} node={nodeId} field="submitLabel" text={typeof props.submitLabel === "string" ? props.submitLabel : "Request a demo"} /></button>
          <p role="status">{submitted ? "Demo request captured in this preview." : ""}</p>
        </form>
      </div>
    </section>
  );
}

export function CtaBandV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { navigate } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const btnRadius = pillRadiusClass(dna);
  const isAccent = props.variant !== "surface";

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-12">
      <div
        className={`border ${radius} px-6 py-10 sm:px-12 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}
        style={
          isAccent
            ? {
                backgroundColor: "var(--v2-accent)",
                borderColor: "var(--v2-accent-border)",
                color: "var(--v2-accent-fg)",
              }
            : {
                backgroundColor: "var(--v2-surface)",
                borderColor: "var(--v2-border-strong)",
                color: "var(--v2-text)",
              }
        }
      >
        <div className="max-w-xl space-y-2">
          {typeof props.eyebrow === "string" && (
            <span className="text-xs font-medium opacity-85">
              {props.eyebrow}
            </span>
          )}
          <h2
            className="text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--v2-display-font)" }}
          >
            {typeof props.heading === "string" ? props.heading : "Ready to get started?"}
          </h2>
          {typeof props.subheading === "string" && (
            <p className="text-sm opacity-90">{props.subheading}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(typeof props.primaryPath === "string" ? props.primaryPath : "/app")
            }
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer ${btnRadius}`}
            style={
              isAccent
                ? { backgroundColor: "#ffffff", color: "#0f172a" }
                : { backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }
            }
          >
            <span>{typeof props.primaryLabel === "string" ? props.primaryLabel : "Get Started"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          {typeof props.secondaryLabel === "string" && (
            <button
              type="button"
              onClick={() =>
                navigate(typeof props.secondaryPath === "string" ? props.secondaryPath : "/")
              }
              className={`border px-5 py-2.5 text-xs sm:text-sm font-medium cursor-pointer ${btnRadius}`}
              style={{ borderColor: "currentColor" }}
            >
              {props.secondaryLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function FooterV2({ props, nodeId }: { props: Record<string, unknown>; nodeId: string }) {
  const { spec, navigate, currentPath } = useSessionV2();
  const cols = Array.isArray(props.columns)
    ? (props.columns as Array<{ title: string; links: Array<{ label: string; path: string }> }>)
    : [];

  return (
    <footer data-site-footer className="border-t mt-8" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}>
      <div data-page-rail className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-2">
          <div className="text-base font-semibold" style={{ color: "var(--v2-text)" }}>
            <LiveCopy page={currentPath} node={nodeId} field="brandName" text={typeof props.brandName === "string" ? props.brandName : spec.brandName} />
          </div>
          <p className="text-xs max-w-xs leading-relaxed" style={{ color: "var(--v2-muted)" }}>
            <LiveCopy page={currentPath} node={nodeId} field="tagline" text={typeof props.tagline === "string" ? props.tagline : spec.tagline} />
          </p>
        </div>
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
          {cols.map((col, columnIndex) => (
            <div key={columnIndex} className="space-y-2.5">
              <div className="text-xs font-semibold" style={{ color: "var(--v2-text)" }}>
                <LiveCopy page={currentPath} node={nodeId} field={`columns.${columnIndex}.title`} text={col.title} />
              </div>
              <ul className="space-y-1.5">
                {(col.links ?? []).map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <button
                      type="button"
                      onClick={() => navigate(link.path)}
                      className="text-xs hover:underline cursor-pointer"
                      style={{ color: "var(--v2-muted)" }}
                    >
                      <LiveCopy page={currentPath} node={nodeId} field={`columns.${columnIndex}.links.${linkIndex}.label`} text={link.label} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
