"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Calculator, Check, ChevronDown, Volume2 } from "lucide-react";
import { resolveNodeLayout, type DesignDNA, type UINode } from "@/engine/schemas/siteV2";
import { editTargetAttributes, fieldTarget } from "@/engine/editing/editTargets";
import { LiveCopy } from "@/engine/living/LiveCopy";
import { useSessionV2 } from "@/engine/state/sessionStore";

const SURFACE_MAP: Record<string, string> = {
  canvas: "var(--v2-canvas)",
  surface: "var(--v2-surface)",
  surfaceAlt: "var(--v2-paper2)",
  accent: "var(--v2-accent)",
  transparent: "transparent",
};

export function resolveSurfaceStyle(node: UINode): React.CSSProperties {
  const sRole = node.layout?.surfaceRole ?? (typeof node.props.surfaceRole === "string" ? node.props.surfaceRole : undefined);
  const gapKey = node.layout?.spacingKey ?? (typeof node.props.spacingKey === "string" ? node.props.spacingKey : undefined);
  const radKey = node.layout?.radiusKey ?? (typeof node.props.radiusKey === "string" ? node.props.radiusKey : undefined);
  const shKey = node.layout?.shadowKey ?? (typeof node.props.shadowKey === "string" ? node.props.shadowKey : undefined);

  const style: React.CSSProperties = {};
  if (sRole && SURFACE_MAP[sRole]) {
    style.backgroundColor = SURFACE_MAP[sRole];
    if (sRole === "accent") {
      style.color = "var(--v2-accent-fg)";
    }
  }
  if (gapKey) {
    style.gap = `var(--v2-space-${gapKey}, 24px)`;
  }
  if (radKey === "panel") {
    style.borderRadius = "var(--v2-radius-panel, 14px)";
  } else if (radKey === "control") {
    style.borderRadius = "var(--v2-radius-control, 8px)";
  } else if (radKey === "none") {
    style.borderRadius = "0px";
  }
  if (shKey === "elevated") {
    style.boxShadow = "var(--v2-shadow-elevated)";
  } else if (shKey === "subtle") {
    style.boxShadow = "var(--v2-shadow-subtle)";
  }
  return style;
}

export function PrimitiveNodeV2({
  node,
  dna,
  children,
  targetMode = false,
  liveNode,
}: {
  node: UINode;
  dna: DesignDNA;
  children?: React.ReactNode;
  targetMode?: boolean;
  liveNode?: { "data-live-id"?: string; "data-live-level"?: number; "data-living-focus"?: boolean };
}) {
  const { navigate, selectedNodeId, currentPath } = useSessionV2();
  const copy = (field: string, text: string) => <LiveCopy page={currentPath} node={node.id} field={field} text={text} />;
  const target = editTargetAttributes(node.id, selectedNodeId, targetMode, node.type !== "Button");
  const field = (key: string) => editTargetAttributes(fieldTarget(node.id, key), selectedNodeId, targetMode, true);
  const p = node.props;
  const layout = resolveNodeLayout(node);
  const surfaceStyle = resolveSurfaceStyle({ ...node, layout });
  const copyAlign = layout?.align ?? (p.align === "center" || p.align === "left" ? p.align : undefined);

  if (node.type === "Cluster") {
    return (
      <div className="flex flex-wrap items-center gap-3" style={surfaceStyle}>
        {children}
      </div>
    );
  }

  if (node.type === "Heading") {
    const text = typeof p.text === "string" ? p.text.trim() : "";
    if (!text || text.toLowerCase() === "section") return null;
    const role = p.role === "display" || p.role === "title" ? p.role : "section";
    const Tag = role === "display" ? "h1" : role === "title" ? "h3" : "h2";
    return (
      <Tag {...target} {...liveNode} data-compose-type={role} data-copy-align={copyAlign}>
        {copy("text", text)}
      </Tag>
    );
  }

  if (node.type === "Text") {
    const text = typeof p.text === "string" ? p.text : "";
    const role = p.role === "caption" ? "caption" : "body";
    const muted = p.muted !== false;
    return (
      <p
        {...target}
        {...liveNode}
        data-compose-type={role}
        data-copy-align={copyAlign}
        style={{ color: muted ? "var(--v2-muted)" : undefined }}
      >
        {copy("text", text)}
      </p>
    );
  }

  if (node.type === "Badge") {
    const label = typeof p.label === "string" ? p.label : "Preview";
    return (
      <span
        {...target}
        {...liveNode}
        data-compose-label
        className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium"
        style={{
          borderRadius: "var(--v2-radius-control, 8px)",
          borderColor: "var(--v2-border-strong)",
          backgroundColor: "var(--v2-surface)",
          color: "var(--v2-muted)",
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--v2-accent)" }} />
        <span>{copy("label", label)}</span>
      </span>
    );
  }

  if (node.type === "Button") {
    const label = typeof p.label === "string" ? p.label : "Explore";
    const path = typeof p.path === "string" ? p.path : "/";
    const variant =
      p.variant === "tertiary" ? "tertiary" : p.variant === "secondary" ? "secondary" : "primary";
    return (
      <button
        {...target}
        {...liveNode}
        type="button"
        onClick={() => navigate(path)}
        data-site-primary={variant === "primary" || undefined}
        data-compose-action
        data-action-tone={p.tone === "forest" || p.tone === "ink" ? p.tone : undefined}
        data-action-corner={p.corner === "pill" || p.corner === "square" || p.corner === "soft" ? p.corner : undefined}
        className="w-fit self-start inline-flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
        style={
          variant === "primary"
            ? {
                padding: "10px 18px",
                borderRadius: "var(--v2-radius-control, 8px)",
                backgroundColor: "var(--v2-accent)",
                color: "var(--v2-accent-fg)",
                boxShadow: "var(--v2-shadow-subtle)",
              }
            : variant === "secondary"
            ? {
                padding: "9px 16px",
                borderRadius: "var(--v2-radius-control, 8px)",
                border: "1px solid var(--v2-border-strong)",
                backgroundColor: "var(--v2-surface)",
                color: "var(--v2-text)",
              }
            : {
                padding: "6px 4px",
                borderRadius: "var(--v2-radius-control, 8px)",
                backgroundColor: "transparent",
                color: "var(--v2-accent)",
              }
        }
      >
        <span>{copy("label", label)}</span>
        {variant !== "secondary" && <ArrowRight className="h-3.5 w-3.5" />}
      </button>
    );
  }

  if (node.type === "MetricFigure") {
    const value = typeof p.value === "string" ? p.value : "42";
    const label = typeof p.label === "string" ? p.label : "Key figure";
    const context = typeof p.context === "string" ? p.context : undefined;
    return (
      <div
        {...target}
        {...liveNode}
        className="border p-6 sm:p-10 space-y-2"
        style={{
          borderRadius: "var(--v2-radius-panel, 14px)",
          borderColor: "var(--v2-border-strong)",
          backgroundColor: "var(--v2-surface)",
          ...surfaceStyle,
        }}
      >
        <div
          {...(typeof p.label === "string" ? field("label") : {})}
          className="font-mono text-xs font-medium"
          style={{ color: "var(--v2-accent)" }}
        >
          {copy("label", label)}
        </div>
        <div
          {...(typeof p.value === "string" ? field("value") : {})}
          className="font-semibold tracking-tight tabular-nums leading-none"
          style={{
            fontFamily: "var(--v2-display-font)",
            fontSize: "clamp(2.8rem, 7vw, 5.25rem)",
            color: "var(--v2-text)",
          }}
        >
          {copy("value", value)}
        </div>
        {context && (
          <p {...field("context")} className="text-sm pt-2" style={{ color: "var(--v2-muted)", maxWidth: "56ch" }}>
            {copy("context", context)}
          </p>
        )}
      </div>
    );
  }

  if (node.type === "Card") {
    const title = typeof p.title === "string" ? p.title : undefined;
    const body = typeof p.body === "string" ? p.body : undefined;
    const meta = typeof p.meta === "string" ? p.meta : undefined;
    return (
      <div
        {...target}
        {...liveNode}
        className="border p-5 sm:p-6 space-y-2.5"
        data-copy-card={!children || React.Children.count(children) === 0 || undefined}
        style={{
          borderRadius: "var(--v2-radius-panel, 14px)",
          borderColor: "var(--v2-border)",
          backgroundColor: "var(--v2-surface)",
          boxShadow: "var(--v2-shadow-subtle)",
          ...surfaceStyle,
        }}
      >
        {(title || meta) && (
          <div className="flex items-baseline justify-between gap-3">
            {title && (
              <h3
                {...field("title")}
                className="text-base font-semibold"
                style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
              >
                {copy("title", title)}
              </h3>
            )}
            {meta && (
              <span {...field("meta")} data-card-meta className="text-xs" style={{ color: "var(--v2-accent)" }}>
                {copy("meta", meta)}
              </span>
            )}
          </div>
        )}
        {body && (
          <p {...field("body")} className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
            {copy("body", body)}
          </p>
        )}
        {children}
      </div>
    );
  }

  if (node.type === "Divider") {
    return (
      <hr
        {...target}
        className="border-0 border-t my-2"
        style={{ borderColor: "var(--v2-border)" }}
      />
    );
  }

  if (node.type === "InteractiveControl") {
    return <InteractiveControlWidget props={p} dna={dna} />;
  }

  return null;
}

function InteractiveControlWidget({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const kind =
    props.controlKind === "calculator" || props.controlKind === "reveal-list" || props.controlKind === "question-toggle"
      ? props.controlKind
      : "calculator";

  if (kind === "calculator") {
    return <CalculatorWidget props={props} />;
  }

  if (kind === "reveal-list") {
    return <RevealListWidget props={props} dna={dna} />;
  }

  return <QuestionToggleWidget props={props} />;
}

function CalculatorWidget({ props }: { props: Record<string, unknown> }) {
  const title = typeof props.title === "string" ? props.title : "Interactive Estimator";
  const subtitle = typeof props.subtitle === "string" ? props.subtitle : "Adjust values below to recalculate cleanly.";
  const primaryLabel = typeof props.primaryLabel === "string" ? props.primaryLabel : "Total Amount ($)";
  const secondaryLabel = typeof props.secondaryLabel === "string" ? props.secondaryLabel : "People / Units";
  const multiplierLabel = typeof props.multiplierLabel === "string" ? props.multiplierLabel : "Extra / Tip (%)";
  const unitPrefix = typeof props.unitPrefix === "string" ? props.unitPrefix : "$";

  const [primaryVal, setPrimaryVal] = useState<number>(
    typeof props.defaultPrimary === "number" ? props.defaultPrimary : 148
  );
  const [countVal, setCountVal] = useState<number>(
    typeof props.defaultCount === "number" ? props.defaultCount : 4
  );
  const [extraPct, setExtraPct] = useState<number>(
    typeof props.defaultPct === "number" ? props.defaultPct : 15
  );

  const calculated = useMemo(() => {
    const safeCount = Math.max(1, countVal);
    const totalWithExtra = primaryVal * (1 + extraPct / 100);
    const perUnit = totalWithExtra / safeCount;
    return {
      total: totalWithExtra.toFixed(2),
      perUnit: perUnit.toFixed(2),
    };
  }, [primaryVal, countVal, extraPct]);

  return (
    <div
      className="border p-6 sm:p-8 space-y-6"
      style={{
        borderRadius: "var(--v2-radius-panel, 14px)",
        borderColor: "var(--v2-border)",
        backgroundColor: "var(--v2-surface)",
        boxShadow: "var(--v2-shadow-elevated)",
      }}
    >
      <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--v2-border)" }}>
        <div>
          <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}>
            {title}
          </h3>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--v2-muted)" }}>
            {subtitle}
          </p>
        </div>
        <Calculator className="h-5 w-5 shrink-0" style={{ color: "var(--v2-accent)" }} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="space-y-1.5 text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
          <span>{primaryLabel}</span>
          <input
            type="number"
            min={0}
            value={primaryVal}
            onChange={(e) => setPrimaryVal(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border px-3 py-2 text-sm font-mono tabular-nums"
            style={{
              borderColor: "var(--v2-border-strong)",
              backgroundColor: "var(--v2-canvas)",
              color: "var(--v2-text)",
            }}
          />
        </label>

        <label className="space-y-1.5 text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
          <span>{secondaryLabel}</span>
          <input
            type="number"
            min={1}
            max={100}
            value={countVal}
            onChange={(e) => setCountVal(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border px-3 py-2 text-sm font-mono tabular-nums"
            style={{
              borderColor: "var(--v2-border-strong)",
              backgroundColor: "var(--v2-canvas)",
              color: "var(--v2-text)",
            }}
          />
        </label>

        <label className="space-y-1.5 text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
          <span>{multiplierLabel}: {extraPct}%</span>
          <input
            type="range"
            min={0}
            max={40}
            value={extraPct}
            onChange={(e) => setExtraPct(Number(e.target.value))}
            className="w-full accent-current cursor-pointer"
            style={{ color: "var(--v2-accent)" }}
          />
        </label>
      </div>

      <div
        className="grid grid-cols-2 gap-4 rounded-xl border p-4"
        style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}
      >
        <div>
          <div className="text-xs" style={{ color: "var(--v2-muted)" }}>
            Each Share
          </div>
          <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: "var(--v2-accent)" }}>
            {unitPrefix}{calculated.perUnit}
          </div>
        </div>
        <div>
          <div className="text-xs" style={{ color: "var(--v2-muted)" }}>
            Combined Total
          </div>
          <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
            {unitPrefix}{calculated.total}
          </div>
        </div>
      </div>
    </div>
  );
}

function RevealListWidget({ props, dna }: { props: Record<string, unknown>; dna: DesignDNA }) {
  const items = Array.isArray(props.items)
    ? (props.items as Array<{ id?: string; title: string; meta?: string; detail: string; assetNote?: string }>)
    : [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = items[selectedIdx] ?? items[0];
  if (!current) return null;

  const isAudioExhibit =
    props.showWaveform === true ||
    /\b(sound|audio|freq|hz|acoustic|chime|bell|hum|whistle|tape|dial|typewriter|clicks|museum)\b/i.test(
      `${current.title} ${current.meta ?? ""} ${current.detail} ${current.assetNote ?? ""}`
    );

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="min-w-0 flex-[5_1_14rem] space-y-2.5">
        {items.map((it, i) => {
          const active = i === selectedIdx;
          return (
            <button
              key={it.id ?? it.title}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedIdx(i)}
              className="w-full text-left border px-4 py-3.5 transition-colors cursor-pointer"
              style={{
                borderRadius: "var(--v2-radius-control, 8px)",
                backgroundColor: active ? "var(--v2-surface)" : "var(--v2-paper2)",
                borderColor: active ? "var(--v2-accent)" : "var(--v2-border)",
                color: "var(--v2-text)",
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-sm font-semibold">
                <span className="min-w-0 wrap-break-word">{it.title}</span>
                {it.meta && (
                  <span className="min-w-0 wrap-break-word font-mono text-xs" style={{ color: "var(--v2-accent)" }}>
                    {it.meta}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div
        className="min-w-0 flex-[7_1_18rem] space-y-4 border p-6"
        style={{
          borderRadius: "var(--v2-radius-panel, 14px)",
          borderColor: "var(--v2-border)",
          backgroundColor: "var(--v2-surface)",
          boxShadow: "var(--v2-shadow-subtle)",
        }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-3" style={{ borderColor: "var(--v2-border)" }}>
          <span className="font-semibold text-base" style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}>
            {current.title}
          </span>
          {current.meta && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs" style={{ color: "var(--v2-accent)" }}>
              {isAudioExhibit && <Volume2 className="h-3.5 w-3.5" />}
              {current.meta}
            </span>
          )}
        </div>
        <p className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
          {current.detail}
        </p>
        {isAudioExhibit && (
          <>
            <svg viewBox="0 0 280 40" className="w-full h-10" aria-hidden="true">
              {Array.from({ length: 28 }).map((_, idx) => {
                const h = 8 + ((idx * 17 + selectedIdx * 11) % 28);
                return (
                  <rect
                    key={idx}
                    x={idx * 10}
                    y={Math.round((40 - h) / 2)}
                    width="5"
                    height={h}
                    rx="2"
                    fill={idx % 3 === 0 ? "var(--v2-accent)" : dna.borderStrong}
                  />
                );
              })}
            </svg>
            <p className="text-[11px]" style={{ color: "var(--v2-subtle)" }}>
              {current.assetNote ?? "Acoustic profile — illustrative waveform diagram."}
            </p>
          </>
        )}
        {!isAudioExhibit && current.assetNote && (
          <p className="text-xs border-t pt-3" style={{ color: "var(--v2-subtle)", borderColor: "var(--v2-border)" }}>
            {current.assetNote}
          </p>
        )}
      </div>
    </div>
  );
}

function QuestionToggleWidget({ props }: { props: Record<string, unknown> }) {
  const question = typeof props.question === "string" ? props.question : "Inspect breakdown";
  const answer = typeof props.answer === "string" ? props.answer : "";
  const [open, setOpen] = useState(false);

  return (
    <div
      className="border overflow-hidden"
      style={{
        borderRadius: "var(--v2-radius-panel, 14px)",
        borderColor: "var(--v2-border-strong)",
        backgroundColor: "var(--v2-surface)",
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold cursor-pointer"
        style={{ color: "var(--v2-text)" }}
      >
        <span>{question}</span>
        {open ? <Check className="h-4 w-4 shrink-0" style={{ color: "var(--v2-accent)" }} /> : <ChevronDown className="h-4 w-4 shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm leading-relaxed border-t pt-3" style={{ color: "var(--v2-muted)", borderColor: "var(--v2-border)" }}>
          {answer}
        </div>
      )}
    </div>
  );
}
