"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Copy,
  Layers,
  Search,
  Terminal,
  Zap,
} from "lucide-react";
import type { DesignDNA } from "@/engine/schemas/siteV2";
import { useSessionV2 } from "@/engine/state/sessionStore";
import { LiveCopy } from "@/engine/living/LiveCopy";
import { useGeneratedBackdrop } from "@/engine/rendering/SectionBackdrop";
import { cardRadiusClass, heroBackdropPattern, pillRadiusClass } from "@/engine/rendering/themeTokens";

interface HeroProps {
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  primaryCtaLabel?: string;
  primaryCtaPath?: string;
  secondaryCtaLabel?: string;
  secondaryCtaPath?: string;
  heroStyle?: DesignDNA["heroStyle"];
  mockupTitle?: string;
  mockupSubtitle?: string;
  imagePrompt?: string;
  highlights?: string[];
  trustLogos?: string[];
  codeSnippet?: { title?: string; language?: string; code?: string };
}

export function HeroStageV2({
  props,
  dna,
  nodeId,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
  nodeId: string;
}) {
  const { spec, navigate, currentPath } = useSessionV2();
  const copy = (field: string, text: string) => <LiveCopy page={currentPath} node={nodeId} field={field} text={text} />;
  const [copied, setCopied] = useState(false);
  const [heroTab, setHeroTab] = useState<"overview" | "analytics" | "automation">("overview");

  const p = props as HeroProps;
  // Code-selected Art Direction owns the hero archetype (polarity guarded)
  const rawHeroStyle = dna.heroStyle ?? p.heroStyle ?? "centered-beam";
  const heroStyle =
    dna.mode === "light" && rawHeroStyle === "shader-terminal"
      ? "centered-beam"
      : rawHeroStyle;
  const heroBackdrop = useGeneratedBackdrop(
    heroStyle === "scenic-horizon"
      ? (typeof p.imagePrompt === "string" && p.imagePrompt.trim()) || `${spec.brandName} ${dna.visualConcept}`
      : "",
    dna.mode === "dark" ? "night" : "editorial",
  );
  const generatedHeroImg = heroBackdrop.image;
  const financeSignals = [
    spec.brandName,
    spec.tagline,
    p.eyebrow,
    p.headline,
    p.subheadline,
    ...spec.datasets.metrics.map((metric) => metric.label),
  ].filter(Boolean).join(" ").toLowerCase();
  const isQuietFinance =
    dna.mode === "light" &&
    (dna.referenceIds?.includes("palio-finance-marketing") === true ||
      dna.visualConcept.toLowerCase().includes("finance site") ||
      ((spec.surfaceMode === "hybrid" || spec.surfaceMode === "marketing") &&
        /\b(spend|expense|corporate card|employee card|treasury|accounting|payroll)\b/.test(financeSignals)));

  const headline = p.headline ?? spec.tagline;
  const subheadline =
    p.subheadline ??
    `${spec.brandName} brings real-time execution, clear visibility, and automated rules into one fast workspace.`;
  const primaryLabel = p.primaryCtaLabel ?? spec.navigation.primaryCtaLabel;
  const primaryPath = p.primaryCtaPath ?? spec.navigation.primaryCtaPath;
  const secondaryLabel = p.secondaryCtaLabel;
  const secondaryPath = p.secondaryCtaPath ?? "/pricing";
  const highlights = Array.isArray(p.highlights) ? p.highlights : [];
  const trustLogos = Array.isArray(p.trustLogos) ? p.trustLogos : [];
  const btnRadius = pillRadiusClass(dna);
  const boxRadius = cardRadiusClass(dna);

  const liveMetrics = spec.datasets.metrics.slice(0, 3);
  const liveRows =
    spec.datasets.scheduleSlots.length > 0
      ? spec.datasets.scheduleSlots.slice(0, 4).map((s) => ({
          id: s.id,
          title: `${s.time} · ${s.client}`,
          meta: `${s.assignee} — ${s.task}`,
          status: s.status,
        }))
      : spec.datasets.records.slice(0, 4).map((r) => ({
          id: r.id,
          title: r.name,
          meta: `${r.category} · ${r.owner ?? "Team"} · ${r.amount}`,
          status: r.status,
        }));

  const defaultCode =
    p.codeSnippet?.code ??
    `import { Client } from "@${spec.brandName.toLowerCase().replace(/[^a-z0-9]/g, "")}/sdk";\n\nconst sdk = new Client({ env: "production" });\nconst span = await sdk.traces.inspect({ thresholdMs: 250, limit: 20 });\nconsole.log(span.p95LatencyMs);`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(defaultCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  const chartSeries =
    liveMetrics[0]?.series && liveMetrics[0].series.length >= 4
      ? liveMetrics[0].series
      : [42, 58, 51, 74, 83, 96];

  const renderCommerceLookbookStage = () => {
    const items = spec.datasets.products.slice(0, 3);
    return (
      <div
        className={`border ${boxRadius} overflow-hidden shadow-xl text-left`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3 text-xs"
          style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}
        >
          <span className="font-semibold" style={{ color: "var(--v2-text)" }}>
            {p.mockupTitle ?? `${spec.brandName} · Featured Editions`}
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--v2-accent)" }}>
            Small-Batch Catalog
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
          {items.map((prd, i) => {
            const swatch = prd.swatch ?? "var(--v2-accent)";
            return (
              <div
                key={prd.id}
                className="rounded-xl border overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-canvas)" }}
              >
                <div
                  className="aspect-[4/3] relative flex items-center justify-center p-5"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${swatch}33 0%, var(--v2-paper2) 85%)`,
                  }}
                >
                  <svg viewBox="0 0 120 96" className="w-24 h-20" aria-hidden="true">
                    {i % 3 === 0 ? (
                      <>
                        <ellipse cx="60" cy="82" rx="28" ry="6" fill={swatch} fillOpacity="0.22" />
                        <path d="M40 78 C36 52, 42 26, 48 20 L72 20 C78 26, 84 52, 80 78 Z" fill={swatch} fillOpacity="0.88" />
                        <ellipse cx="60" cy="20" rx="12" ry="3.5" fill="var(--v2-surface)" fillOpacity="0.65" />
                      </>
                    ) : i % 3 === 1 ? (
                      <>
                        <ellipse cx="60" cy="78" rx="34" ry="7" fill={swatch} fillOpacity="0.22" />
                        <path d="M28 50 Q60 88 92 50 Z" fill={swatch} fillOpacity="0.88" />
                        <ellipse cx="60" cy="50" rx="32" ry="7" fill="var(--v2-surface)" fillOpacity="0.45" />
                      </>
                    ) : (
                      <>
                        <ellipse cx="60" cy="80" rx="26" ry="6" fill={swatch} fillOpacity="0.22" />
                        <rect x="40" y="26" width="40" height="52" rx="12" fill={swatch} fillOpacity="0.88" />
                        <path d="M80 38 C92 38, 92 62, 80 62" fill="none" stroke={swatch} strokeWidth="5" strokeLinecap="round" />
                      </>
                    )}
                  </svg>
                  {prd.badge && (
                    <span
                      className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: "var(--v2-surface)", color: "var(--v2-text)", border: "1px solid var(--v2-border)" }}
                    >
                      {prd.badge}
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate" style={{ color: "var(--v2-text)" }}>
                      {prd.name}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: "var(--v2-accent)" }}>
                      ${prd.price}
                    </span>
                  </div>
                  <p className="text-[11px] truncate" style={{ color: "var(--v2-muted)" }}>
                    {prd.category}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEditorialReelStage = () => {
    const items = liveRows.slice(0, 3);
    return (
      <div
        className={`border ${boxRadius} overflow-hidden shadow-xl text-left`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3 text-xs"
          style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}
        >
          <span className="font-semibold" style={{ color: "var(--v2-text)" }}>
            {p.mockupTitle ?? `${spec.brandName} · Reel Preview`}
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--v2-accent)" }}>
            24fps · 60Hz Motion
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-5 items-stretch">
          <div
            className="lg:col-span-7 rounded-xl border p-6 flex flex-col justify-between min-h-[210px] relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, var(--v2-text) 0%, #1e293b 100%)",
              borderColor: "var(--v2-border-strong)",
              color: "var(--v2-canvas)",
            }}
          >
            <svg viewBox="0 0 320 120" className="w-full h-24 opacity-80" aria-hidden="true">
              <circle cx="84" cy="60" r="40" fill="none" stroke="var(--v2-accent)" strokeWidth="2.5" strokeDasharray="8 6" />
              <circle cx="84" cy="60" r="20" fill="var(--v2-accent)" fillOpacity="0.28" />
              <path d="M 140 60 Q 185 18, 225 60 T 305 60" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" />
              <circle cx="225" cy="60" r="5" fill="#ffffff" />
            </svg>
            <div className="flex items-end justify-between gap-4 pt-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider opacity-70">Featured Direction</div>
                <div className="text-base font-semibold">{items[0]?.title ?? spec.brandName}</div>
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-[11px]">01:42</span>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
            {items.map((row, idx) => (
              <div
                key={row.id}
                className="rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3"
                style={{ borderColor: "var(--v2-border)", backgroundColor: idx === 0 ? "var(--v2-paper2)" : "var(--v2-canvas)" }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: "var(--v2-text)" }}>{row.title}</div>
                  <div className="text-[11px] truncate" style={{ color: "var(--v2-muted)" }}>{row.meta}</div>
                </div>
                <span className="font-mono text-[10px] shrink-0" style={{ color: "var(--v2-accent)" }}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDesktopAppWindow = () => {
    if (spec.surfaceMode === "commerce" && spec.datasets.products.length > 0) {
      return renderCommerceLookbookStage();
    }
    if (spec.surfaceMode === "editorial") {
      return renderEditorialReelStage();
    }
    const sidebarItems = [
      { id: "overview" as const, label: "Overview", icon: Layers },
      { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
      { id: "automation" as const, label: "Automation", icon: Zap },
    ];

    return (
      <div
        className={`border ${boxRadius} overflow-hidden shadow-xl text-left`}
        style={{
          backgroundColor: "var(--v2-surface)",
          borderColor: "var(--v2-border-strong)",
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-xs"
          style={{
            backgroundColor: "var(--v2-paper2)",
            borderColor: "var(--v2-border)",
            color: "var(--v2-muted)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 font-medium truncate" style={{ color: "var(--v2-text)" }}>
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: "var(--v2-accent)" }}
              />
              <span className="truncate">{p.mockupTitle ?? `${spec.brandName} Workspace`}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="hidden sm:flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px]"
              style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
            >
              <Search className="h-3 w-3 opacity-60" />
              <span>{p.mockupSubtitle ?? "Search records..."}</span>
            </div>
            <div className="flex -space-x-1.5" aria-hidden="true">
              {["HL", "MK", "SR"].map((initials, idx) => (
                <span
                  key={initials}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold"
                  style={{
                    borderColor: "var(--v2-surface)",
                    backgroundColor: idx === 0 ? "var(--v2-accent)" : "var(--v2-accent-soft)",
                    color: idx === 0 ? "var(--v2-accent-fg)" : "var(--v2-accent)",
                  }}
                >
                  {initials}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <aside
            className="hidden md:flex md:col-span-3 flex-col justify-between border-r p-3.5"
            style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}
          >
            <div className="space-y-1">
              <div className="px-2 pb-1.5 text-[11px] font-medium" style={{ color: "var(--v2-subtle)" }}>
                Views
              </div>
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = heroTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroTab(item.id)}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                        : { color: "var(--v2-muted)" }
                    }
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="rounded-lg border p-2.5 text-[11px] space-y-1"
              style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
            >
              <div className="flex items-center gap-1.5 font-medium" style={{ color: "var(--v2-text)" }}>
                <Activity className="h-3 w-3" style={{ color: "var(--v2-accent)" }} />
                <span>Live Sync</span>
              </div>
              <div style={{ color: "var(--v2-muted)" }}>
                {liveRows.length} items verified
              </div>
            </div>
          </aside>

          <div className="md:col-span-9 p-4 sm:p-5 space-y-4">
            {liveMetrics.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {liveMetrics.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border px-3.5 py-3"
                    style={{
                      backgroundColor: "var(--v2-paper2)",
                      borderColor: "var(--v2-border)",
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--v2-muted)" }}>
                      <span>{m.label}</span>
                      {m.delta && (
                        <span className="font-mono font-medium" style={{ color: "var(--v2-accent)" }}>
                          {m.delta}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xl font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              <div className={heroTab === "analytics" ? "lg:col-span-12" : "lg:col-span-7 space-y-2"}>
                {heroTab === "analytics" ? (
                  <div
                    className="rounded-xl border p-4 space-y-3"
                    style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-canvas)" }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold" style={{ color: "var(--v2-text)" }}>
                        Throughput &amp; Velocity Trend
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: "var(--v2-accent)" }}>
                        Last 6 intervals
                      </span>
                    </div>
                    <div className="flex items-end gap-2 h-28 pt-2">
                      {chartSeries.map((val, i) => {
                        const max = Math.max(...chartSeries, 1);
                        const pct = Math.max(18, Math.round((val / max) * 100));
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              className="w-full rounded-t-md transition-all duration-300"
                              style={{
                                height: `${pct}%`,
                                backgroundColor: i === chartSeries.length - 1 ? "var(--v2-accent)" : "var(--v2-accent-soft)",
                                border: "1px solid var(--v2-accent-border)",
                              }}
                            />
                            <span className="font-mono text-[10px]" style={{ color: "var(--v2-subtle)" }}>
                              T{i + 1}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  (heroTab === "automation" ? [...liveRows].reverse() : liveRows).slice(0, 3).map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs"
                      style={{
                        borderColor: "var(--v2-border)",
                        backgroundColor: "var(--v2-canvas)",
                      }}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium" style={{ color: "var(--v2-text)" }}>
                          {row.title}
                        </div>
                        <div className="truncate text-[11px]" style={{ color: "var(--v2-muted)" }}>
                          {row.meta}
                        </div>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium border"
                        style={{
                          backgroundColor: "var(--v2-accent-soft)",
                          borderColor: "var(--v2-accent-border)",
                          color: "var(--v2-accent)",
                        }}
                      >
                        {row.status}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {heroTab !== "analytics" && (
                <div
                  className="lg:col-span-5 rounded-xl border p-3.5 flex flex-col justify-between"
                  style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold" style={{ color: "var(--v2-text)" }}>
                      6-Day Activity
                    </span>
                    <span className="font-mono" style={{ color: "var(--v2-accent)" }}>
                      Live
                    </span>
                  </div>
                  <div className="flex items-end gap-1.5 h-20 pt-2">
                    {chartSeries.map((val, i) => {
                      const max = Math.max(...chartSeries, 1);
                      const pct = Math.max(20, Math.round((val / max) * 100));
                      return (
                        <div
                          key={i}
                          className="flex-1 rounded-t"
                          style={{
                            height: `${pct}%`,
                            backgroundColor:
                              i === chartSeries.length - 1 ? "var(--v2-accent)" : "var(--v2-accent-border)",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    );
  };

  const renderTerminalAndTracesStage = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-left">
      <div
        className={`lg:col-span-7 border ${boxRadius} overflow-hidden shadow-lg`}
        style={{
          backgroundColor: "#0c1220",
          borderColor: "rgba(148, 163, 184, 0.25)",
          color: "#e2e8f0",
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-mono">
            <Terminal className="h-3.5 w-3.5 text-sky-400" />
            <span>{p.codeSnippet?.title ?? "quickstart.ts"}</span>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Copy code snippet"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        <pre
          tabIndex={0}
          aria-label="Code quickstart snippet"
          className="overflow-x-auto p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
        >
          <code>{defaultCode}</code>
        </pre>
      </div>

      <div
        className={`lg:col-span-5 border ${boxRadius} p-4 space-y-3`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
      >
        <div className="flex items-center justify-between text-xs border-b pb-2.5" style={{ borderColor: "var(--v2-border)" }}>
          <span className="font-mono font-semibold" style={{ color: "var(--v2-text)" }}>
            Live Span Waterfall
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--v2-accent)" }}>
            p95 142ms
          </span>
        </div>
        <div className="space-y-2.5">
          {liveRows.slice(0, 4).map((row, idx) => (
            <div key={row.id} className="space-y-1 text-xs">
              <div className="flex justify-between gap-2">
                <span className="truncate font-mono" style={{ color: "var(--v2-text)" }}>
                  {row.title}
                </span>
                <span className="font-mono shrink-0" style={{ color: "var(--v2-accent)" }}>
                  {row.status}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--v2-paper2)" }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(92, 32 + idx * 18)}%`,
                    marginLeft: `${idx * 6}%`,
                    backgroundColor: "var(--v2-accent)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Visitly-inspired time-axis schedule board hero stage for bento-spotlight
  const renderScheduleBoardStage = () => {
    const items = liveRows.slice(0, 4);
    const hours = ["8 AM", "10 AM", "12 PM", "2 PM", "4 PM"];
    return (
      <div
        className={`border ${boxRadius} overflow-hidden shadow-xl text-left`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-xs"
          style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
        >
          <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--v2-text)" }}>
            <Calendar className="h-4 w-4" style={{ color: "var(--v2-accent)" }} />
            <span>{p.mockupTitle ?? `${spec.brandName} Live Schedule`}</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]" style={{ color: "var(--v2-muted)" }}>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" style={{ color: "var(--v2-accent)" }} />
              Today · Live Window
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="hidden sm:grid grid-cols-5 text-[11px] font-mono pb-2 border-b" style={{ borderColor: "var(--v2-border)", color: "var(--v2-subtle)" }}>
            {hours.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>

          <div className="space-y-2.5">
            {items.map((row, idx) => (
              <div
                key={row.id}
                className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 rounded-xl border p-3"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-canvas)" }}
              >
                <div className="sm:col-span-4 min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: "var(--v2-text)" }}>
                    {row.title}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: "var(--v2-muted)" }}>
                    {row.meta}
                  </div>
                </div>
                <div className="sm:col-span-6">
                  <div className="h-6 rounded-lg border px-2.5 flex items-center text-[11px] font-mono"
                    style={{
                      marginLeft: `${(idx % 3) * 12}%`,
                      width: `${Math.max(48, 72 - idx * 6)}%`,
                      backgroundColor: idx === 1 ? "var(--v2-text)" : "var(--v2-accent-soft)",
                      borderColor: idx === 1 ? "var(--v2-text)" : "var(--v2-accent-border)",
                      color: idx === 1 ? "var(--v2-canvas)" : "var(--v2-accent)",
                    }}
                  >
                    <span className="truncate">{row.status}</span>
                  </div>
                </div>
                <div className="sm:col-span-2 text-right font-mono text-[11px]" style={{ color: "var(--v2-muted)" }}>
                  Verified
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Signal / Orbit inspired SVG Connector Hub hero stage
  const renderIntegrationNetworkStage = () => {
    const leftLabels = liveRows.slice(0, 3).map((r) => r.title.split("·")[0].trim());
    const rightLabels = (trustLogos.length >= 3 ? trustLogos : ["Slack", "NetSuite", "Webhooks"]).slice(0, 3);
    return (
      <div
        className={`relative border ${boxRadius} p-6 sm:p-10 text-left overflow-hidden shadow-lg`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
      >
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 220"
            preserveAspectRatio="none"
            className="pointer-events-none hidden md:block absolute inset-0 h-full w-full"
          >
            <path d="M 250 38 C 330 38, 350 110, 415 110" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
            <path d="M 250 110 L 415 110" fill="none" stroke="var(--v2-accent)" strokeWidth="1.75" />
            <path d="M 250 182 C 330 182, 350 110, 415 110" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
            <path d="M 485 110 C 550 110, 570 38, 650 38" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
            <path d="M 485 110 L 650 110" fill="none" stroke="var(--v2-accent)" strokeWidth="1.75" />
            <path d="M 485 110 C 550 110, 570 182, 650 182" fill="none" stroke="var(--v2-accent-border)" strokeWidth="1.75" />
          </svg>

          <div className="relative z-10 space-y-3">
            {leftLabels.map((lbl, i) => (
              <div
                key={`${lbl}-${i}`}
                className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)", color: "var(--v2-text)" }}
              >
                <span className="truncate">{lbl}</span>
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: "var(--v2-accent)" }} />
              </div>
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div
              className="w-full rounded-2xl border-2 p-5 shadow-md space-y-2"
              style={{ backgroundColor: "var(--v2-canvas)", borderColor: "var(--v2-accent)" }}
            >
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}
              >
                Live Rule Ask
              </span>
              <div className="text-sm font-semibold" style={{ color: "var(--v2-text)" }}>
                {spec.brandName} Router
              </div>
              <div className="text-xs font-mono" style={{ color: "var(--v2-muted)" }}>
                {liveMetrics[0]?.label ?? "Throughput"}: <strong>{liveMetrics[0]?.value ?? "100%"}</strong>
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-3">
            {rightLabels.map((lbl, i) => (
              <div
                key={`${lbl}-${i}`}
                className="flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)", color: "var(--v2-text)" }}
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: "var(--v2-accent)" }} />
                <span className="truncate">{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const ctasBlock = (centered: boolean) => (
    <div
      className={`mt-7 flex flex-wrap items-center gap-3 ${centered ? "justify-center" : "justify-start"}`}
    >
      <button
        type="button"
        onClick={() => navigate(primaryPath)}
        className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer ${btnRadius}`}
        style={{
          backgroundColor: "var(--v2-accent)",
          color: "var(--v2-accent-fg)",
        }}
      >
        <span>{copy("primaryCtaLabel", primaryLabel)}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
      {secondaryLabel && (
        <button
          type="button"
          onClick={() => navigate(secondaryPath)}
          className={`inline-flex items-center gap-2 border px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${btnRadius}`}
          style={{
            borderColor: "var(--v2-border-strong)",
            backgroundColor: "var(--v2-surface)",
            color: "var(--v2-text)",
          }}
        >
          <span>{copy("secondaryCtaLabel", secondaryLabel)}</span>
        </button>
      )}
    </div>
  );

  if (isQuietFinance) {
    return (
      <section
        className="relative overflow-hidden border-b px-5 pb-10 pt-12 sm:px-8 sm:pb-14 sm:pt-16"
        style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-canvas)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: "linear-gradient(to right, var(--v2-border) 1px, transparent 1px), linear-gradient(to bottom, var(--v2-border) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage: "radial-gradient(ellipse 82% 72% at 50% 26%, black 20%, transparent 92%)",
            WebkitMaskImage: "radial-gradient(ellipse 82% 72% at 50% 26%, black 20%, transparent 92%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl text-center">
          {p.eyebrow && (
            <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium" style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}>
              {p.eyebrow}
            </span>
          )}
          <h1 className="mx-auto mt-5 max-w-4xl font-medium tracking-tight leading-[1.05]" style={{ fontFamily: "var(--v2-display-font)", fontSize: "clamp(2.35rem, 5vw, 4.2rem)", color: "var(--v2-text)" }}>
            {copy("headline", headline)}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-relaxed" style={{ color: "var(--v2-muted)" }}>
            {copy("subheadline", subheadline)}
          </p>
          {ctasBlock(true)}
          <div className="mx-auto mt-8 inline-flex flex-wrap justify-center gap-1 border p-1" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)", borderRadius: "var(--v2-radius-sm)" }} aria-label="Product preview views">
            {[
              { id: "overview" as const, label: "Spend overview" },
              { id: "analytics" as const, label: "Card activity" },
              { id: "automation" as const, label: "Policy controls" },
            ].map((tab) => (
              <button key={tab.id} type="button" onClick={() => setHeroTab(tab.id)} aria-pressed={heroTab === tab.id} className="px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer" style={{ borderRadius: "var(--v2-radius-sm)", backgroundColor: heroTab === tab.id ? "var(--v2-text)" : "transparent", color: heroTab === tab.id ? "var(--v2-canvas)" : "var(--v2-muted)" }}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative mx-auto mt-4 max-w-5xl border p-2 sm:p-3" style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border-strong)", borderRadius: "var(--v2-radius-md)", boxShadow: "0 18px 50px rgba(24, 28, 24, 0.10)" }}>
            {renderDesktopAppWindow()}
          </div>
        </div>
      </section>
    );
  }

  // 1. Scenic Horizon (Editorial / Photo-Led Hero)
  if (heroStyle === "scenic-horizon") {
    return (
      <section className="relative overflow-hidden border-b" style={{ borderColor: "var(--v2-border)" }}>
        <div
          className="relative mx-auto max-w-6xl px-5 sm:px-8 pt-14 pb-16"
          style={{
            background: "linear-gradient(180deg, var(--v2-paper2) 0%, var(--v2-canvas) 100%)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              {p.eyebrow && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--v2-surface)",
                    borderColor: "var(--v2-border-strong)",
                    color: "var(--v2-text)",
                  }}
                >
                  {p.eyebrow}
                </span>
              )}
              <h1
                className="font-semibold tracking-tight leading-[1.04]"
                style={{
                  fontFamily: "var(--v2-display-font)",
                  fontSize: "clamp(2.3rem, 4.6vw, 3.8rem)",
                  color: "var(--v2-text)",
                }}
              >
                {copy("headline", headline)}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                {copy("subheadline", subheadline)}
              </p>
              {ctasBlock(false)}
            </div>

            <div className="lg:col-span-6" data-image-status={heroBackdrop.status}>
              {!generatedHeroImg && (spec.surfaceMode === "hybrid" || spec.surfaceMode === "workspace") ? (
                renderDesktopAppWindow()
              ) : (
                <div
                  className={`relative border ${boxRadius} overflow-hidden shadow-lg aspect-[4/3] flex flex-col justify-between p-6`}
                  style={
                    generatedHeroImg
                      ? {
                          backgroundColor: "#18181b",
                          borderColor: "var(--v2-border-strong)",
                          color: "#ffffff",
                        }
                      : {
                          background:
                            spec.surfaceMode === "editorial"
                              ? "linear-gradient(145deg, #18181b 0%, #27272a 75%)"
                              : `linear-gradient(160deg, var(--v2-paper2) 0%, var(--v2-surface) 100%)`,
                          borderColor: "var(--v2-border-strong)",
                        }
                  }
                >
                  {heroBackdrop.previous && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(to top, rgba(15,23,42,.72), rgba(15,23,42,.12) 60%), url("${heroBackdrop.previous}")` }} />
                  )}
                  {generatedHeroImg && (
                    <div key={generatedHeroImg} aria-hidden="true" data-living-image="ready" className="pointer-events-none absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(to top, rgba(15,23,42,.72), rgba(15,23,42,.12) 60%), url("${generatedHeroImg}")` }} />
                  )}
                  {!generatedHeroImg && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 480 360"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      preserveAspectRatio="xMidYMid slice"
                    >
                      {spec.surfaceMode === "editorial" ? (
                        <>
                          <circle cx="240" cy="170" r="108" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="10 8" />
                          <circle cx="240" cy="170" r="64" fill="var(--v2-accent)" fillOpacity="0.28" />
                          <path d="M 40 230 C 140 120, 220 260, 320 140 C 370 85, 430 130, 460 105" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.5" />
                          <rect x="64" y="88" width="90" height="58" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" />
                          <rect x="316" y="194" width="102" height="62" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" />
                        </>
                      ) : spec.surfaceMode === "commerce" ? (
                        <>
                          <circle cx="320" cy="120" r="88" fill="var(--v2-accent)" fillOpacity="0.12" />
                          <path d="M 155 245 C 145 170, 175 95, 200 72 L 280 72 C 305 95, 335 170, 325 245 Z" fill="var(--v2-accent)" fillOpacity="0.24" stroke="var(--v2-border-strong)" strokeWidth="1.5" />
                          <ellipse cx="240" cy="245" rx="95" ry="16" fill="var(--v2-border-strong)" fillOpacity="0.32" />
                        </>
                      ) : (
                        <>
                          <path d="M 0 250 Q 140 160 280 220 T 480 185 L 480 360 L 0 360 Z" fill="var(--v2-accent)" fillOpacity="0.10" />
                          <path d="M 0 290 Q 170 215 320 260 T 480 235 L 480 360 L 0 360 Z" fill="var(--v2-accent)" fillOpacity="0.16" />
                        </>
                      )}
                    </svg>
                  )}

                  <div className="relative z-10 flex items-center justify-between text-xs font-mono">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-slate-900 font-medium shadow-xs">
                      {spec.brandName}
                    </span>
                    <span className="rounded-full bg-white/90 px-3 py-1 text-slate-900 font-medium shadow-xs">
                      {spec.surfaceMode === "commerce" && spec.datasets.products[0]
                        ? `$${spec.datasets.products[0].price}`
                        : liveMetrics[0]?.value ?? "01:42 · 4K"}
                    </span>
                  </div>

                  <div
                    className="relative z-10 rounded-xl border p-4 backdrop-blur-md space-y-1.5 shadow-xs"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.92)",
                      borderColor: "rgba(15,23,42,0.10)",
                      color: "#0f172a",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">
                        {spec.surfaceMode === "commerce" && spec.datasets.products[0]
                          ? spec.datasets.products[0].name
                          : liveRows[0]?.title ?? spec.brandName}
                      </span>
                      <span className="font-mono text-[10px] font-medium text-slate-600 shrink-0">
                        {spec.surfaceMode === "commerce" && spec.datasets.products[0]
                          ? spec.datasets.products[0].category
                          : liveMetrics[0]?.label ?? "Featured"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {spec.surfaceMode === "commerce" && spec.datasets.products[0]
                        ? spec.datasets.products[0].description
                        : liveRows[0]?.meta ?? spec.tagline}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Split Showcase (Paylio / Finance asymmetric side-by-side without desktop chrome)
  if (heroStyle === "split-showcase") {
    return (
      <section
        className="relative py-14 sm:py-20 border-b"
        style={{
          borderColor: "var(--v2-border)",
          background:
            dna.mode === "dark"
              ? "var(--v2-canvas)"
              : "linear-gradient(180deg, var(--v2-paper2) 0%, var(--v2-canvas) 100%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            {p.eyebrow && (
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: "var(--v2-surface)",
                  borderColor: "var(--v2-border-strong)",
                  color: "var(--v2-muted)",
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--v2-accent)" }} />
                {p.eyebrow}
              </span>
            )}
            <h1
              className="font-semibold tracking-tight leading-[1.06]"
              style={{
                fontFamily: "var(--v2-display-font)",
                fontSize: "clamp(2.1rem, 4.2vw, 3.5rem)",
                color: "var(--v2-text)",
              }}
            >
              {copy("headline", headline)}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--v2-muted)" }}>
              {copy("subheadline", subheadline)}
            </p>
            {highlights.length > 0 && (
              <ul className="space-y-1.5 text-sm" style={{ color: "var(--v2-muted)" }}>
                {highlights.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0" style={{ color: "var(--v2-accent)" }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {ctasBlock(false)}
          </div>

          <div className="lg:col-span-6 space-y-4">
            {spec.surfaceMode === "commerce" && spec.datasets.products.length > 0 ? (
              renderCommerceLookbookStage()
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                  <div
                    className={`sm:col-span-7 border ${boxRadius} p-5 flex flex-col justify-between min-h-[164px] relative overflow-hidden shadow-md`}
                    style={{
                      background: "linear-gradient(145deg, var(--v2-accent) 0%, var(--v2-accent-hover) 100%)",
                      borderColor: "var(--v2-accent-border)",
                      color: "var(--v2-accent-fg)",
                    }}
                  >
                    <div className="flex items-center justify-between text-xs opacity-85">
                      <span>{liveMetrics[0]?.label ?? `${spec.brandName} Volume`}</span>
                      <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px]">
                        {liveMetrics[0]?.delta ?? "Live"}
                      </span>
                    </div>
                    <div className="text-3xl font-semibold tracking-tight tabular-nums pt-2">
                      {liveMetrics[0]?.value ?? "100%"}
                    </div>
                    <svg viewBox="0 0 240 44" className="w-full h-10 mt-2 opacity-75" aria-hidden="true">
                      <path
                        d="M 4 36 C 48 34, 72 16, 118 22 C 162 28, 188 8, 236 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div
                    className={`sm:col-span-5 border ${boxRadius} p-5 flex flex-col justify-between shadow-sm`}
                    style={{
                      backgroundColor: "var(--v2-surface)",
                      borderColor: "var(--v2-border-strong)",
                      color: "var(--v2-text)",
                    }}
                  >
                    <div className="text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
                      {liveMetrics[1]?.label ?? "Active Throughput"}
                    </div>
                    <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ fontFamily: "var(--v2-display-font)" }}>
                      {liveMetrics[1]?.value ?? "24h"}
                    </div>
                    <div className="font-mono text-[11px]" style={{ color: "var(--v2-accent)" }}>
                      {liveMetrics[1]?.delta ?? "Verified telemetry"}
                    </div>
                  </div>
                </div>

                <div
                  className={`border ${boxRadius} p-4 space-y-2.5 shadow-sm`}
                  style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)" }}
                >
                  <div className="flex items-center justify-between text-[11px] pb-1.5 border-b" style={{ borderColor: "var(--v2-border)", color: "var(--v2-subtle)" }}>
                    <span className="font-semibold uppercase tracking-wider">Recent Activity</span>
                    <span className="font-mono">{spec.brandName} Live</span>
                  </div>
                  {liveRows.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs"
                      style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-canvas)" }}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate" style={{ color: "var(--v2-text)" }}>{r.title}</div>
                        <div className="text-[11px] truncate" style={{ color: "var(--v2-muted)" }}>{r.meta}</div>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium border"
                        style={{
                          backgroundColor: "var(--v2-accent-soft)",
                          borderColor: "var(--v2-accent-border)",
                          color: "var(--v2-accent)",
                        }}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 3. Saturated Stage (Kito / Talanoa dramatic fluted stage framing crisp product UI)
  if (heroStyle === "saturated-stage") {
    const kitoDarkBackdrop = dna.mode === "light" && spec.surfaceMode !== "commerce";
    return (
      <section className="px-4 sm:px-8 pt-6 pb-14">
        <div
          className={`mx-auto max-w-6xl ${boxRadius} p-6 sm:p-12 border overflow-hidden relative`}
          style={
            kitoDarkBackdrop
              ? {
                  background:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 44px), radial-gradient(ellipse 90% 68% at 50% 95%, var(--v2-accent) -25%, #08121b 66%)",
                  borderColor: "rgba(255,255,255,0.12)",
                  color: "#f8fafc",
                }
              : {
                  background: `linear-gradient(155deg, var(--v2-accent) 0%, var(--v2-accent-hover) 100%)`,
                  borderColor: "var(--v2-accent-border)",
                  color: "var(--v2-accent-fg)",
                }
          }
        >
          <div className="relative z-10 mx-auto max-w-2xl text-center space-y-4">
            {p.eyebrow && (
              <span className="inline-block rounded-full bg-white/12 px-3 py-1 text-xs font-medium text-white">
                {p.eyebrow}
              </span>
            )}
            <h1
              className="font-semibold tracking-tight leading-[1.06]"
              style={{
                fontFamily: "var(--v2-display-font)",
                fontSize: "clamp(2.1rem, 4.5vw, 3.6rem)",
              }}
            >
              {copy("headline", headline)}
            </h1>
            <p className="text-base sm:text-lg opacity-90">{copy("subheadline", subheadline)}</p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(primaryPath)}
                className={`inline-flex items-center gap-2 bg-white text-slate-900 px-5 py-2.5 text-sm font-medium hover:bg-slate-100 cursor-pointer ${btnRadius}`}
              >
                <span>{copy("primaryCtaLabel", primaryLabel)}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              {secondaryLabel && (
                <button
                  type="button"
                  onClick={() => navigate(secondaryPath)}
                  className={`inline-flex items-center gap-2 border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20 cursor-pointer ${btnRadius}`}
                >
                  {copy("secondaryCtaLabel", secondaryLabel)}
                </button>
              )}
            </div>
          </div>
          <div className="relative z-10 mx-auto mt-10 max-w-5xl" style={{ color: "var(--v2-text)" }}>
            {renderDesktopAppWindow()}
          </div>
        </div>
      </section>
    );
  }

  // 4. Centered / Integration Network / Bento Spotlight (Schedule) / Shader Terminal
  const isNetwork = heroStyle === "integration-network";
  const isScheduleSpotlight = heroStyle === "bento-spotlight";
  const isTerminal = heroStyle === "shader-terminal" && dna.mode === "dark";

  return (
    <section
      className="relative overflow-hidden py-14 sm:py-20 border-b"
      style={{
        borderColor: "var(--v2-border)",
        background:
          dna.mode === "dark"
            ? "radial-gradient(ellipse 85% 58% at 50% 62%, var(--v2-accent-soft) 0%, var(--v2-canvas) 74%)"
            : "radial-gradient(ellipse 100% 58% at 50% -6%, var(--v2-accent-soft) 0%, var(--v2-canvas) 70%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={heroBackdropPattern(dna)}
      />
      {isTerminal && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-8 h-56 opacity-15 blur-2xl"
          style={{ background: "radial-gradient(ellipse 55% 60% at 50% 55%, var(--v2-accent), transparent 72%)" }}
        />
      )}

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8 text-center">
        {p.eyebrow && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium mb-4"
            style={{
              backgroundColor: "var(--v2-surface)",
              borderColor: "var(--v2-accent-border)",
              color: "var(--v2-accent)",
            }}
          >
            {p.eyebrow}
          </span>
        )}

        <h1
          className="mx-auto max-w-3xl font-semibold tracking-tight leading-[1.05]"
          style={{
            fontFamily: "var(--v2-display-font)",
            fontSize: "clamp(2.25rem, 5vw, 3.9rem)",
            color: "var(--v2-text)",
          }}
        >
          {copy("headline", headline)}
        </h1>

        <p
          className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-relaxed"
          style={{ color: "var(--v2-muted)" }}
        >
          {copy("subheadline", subheadline)}
        </p>

        {ctasBlock(true)}

        {highlights.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
            {highlights.slice(0, 3).map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5"
                style={{ color: "var(--v2-muted)" }}
              >
                <Check className="h-3.5 w-3.5" style={{ color: "var(--v2-accent)" }} />
                {item}
              </span>
            ))}
          </div>
        )}

        {!isTerminal && !isNetwork && !isScheduleSpotlight && (
          <div
            className="mt-8 inline-flex flex-wrap justify-center gap-1.5 rounded-full border p-1"
            style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
          >
            {[
              { id: "overview" as const, label: "Live Overview" },
              { id: "analytics" as const, label: "Velocity Chart" },
              { id: "automation" as const, label: "Automated Rules" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setHeroTab(t.id)}
                className="rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer"
                style={
                  heroTab === t.id
                    ? { backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }
                    : { color: "var(--v2-muted)" }
                }
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        <div className="mx-auto mt-7 max-w-5xl">
          {isTerminal ? (
            renderTerminalAndTracesStage()
          ) : isNetwork ? (
            renderIntegrationNetworkStage()
          ) : isScheduleSpotlight ? (
            renderScheduleBoardStage()
          ) : (
            <div
              className={`border ${boxRadius} p-3 sm:p-6`}
              style={{
                background:
                  dna.mode === "dark"
                    ? "linear-gradient(155deg, rgba(255,255,255,0.03) 0%, var(--v2-paper2) 100%)"
                    : "linear-gradient(155deg, var(--v2-accent-soft) 0%, var(--v2-paper2) 55%, var(--v2-surface) 100%)",
                borderColor: "var(--v2-border)",
              }}
            >
              {renderDesktopAppWindow()}
            </div>
          )}
        </div>

        {trustLogos.length > 0 && (
          <div className="mt-12 pt-8 border-t" style={{ borderColor: "var(--v2-border)" }}>
            <p className="text-xs font-medium mb-4" style={{ color: "var(--v2-subtle)" }}>
              Trusted by operational teams
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-9 gap-y-3">
              {trustLogos.slice(0, 6).map((logo) => (
                <span
                  key={logo}
                  className="text-sm font-semibold tracking-tight"
                  style={{ color: "var(--v2-muted)" }}
                >
                  {logo}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
