"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Info,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { DataRecordV2, DesignDNA, ScheduleSlotV2 } from "@/engine/schemas/siteV2";
import { cardRadiusClass } from "@/engine/rendering/themeTokens";
import { useSessionV2 } from "@/engine/state/sessionStore";
import { LiveCopy } from "@/engine/living/LiveCopy";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Table, TableHead, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MetricStripV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const metrics = spec.datasets.metrics;
  const [trendId, setTrendId] = useState<string>();
  const trends = metrics.filter((metric) => (metric.series?.length ?? 0) >= 2);
  const trend = trends.find((metric) => metric.id === trendId) ?? trends[0];
  const title = typeof props.title === "string" ? props.title : undefined;
  const subtitle = typeof props.subtitle === "string" ? props.subtitle : undefined;

  if (metrics.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-6">
      {(title || subtitle) && (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            {title && (
              <h2
                className="text-xl sm:text-2xl font-semibold tracking-tight"
                style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-sm" style={{ color: "var(--v2-muted)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <span
            className="rounded-full border px-2.5 py-1 text-[11px]"
            style={{
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-paper2)",
              color: "var(--v2-muted)",
            }}
          >
            {spec.datasets.demoDisclaimer}
          </span>
        </div>
      )}

      <div className={`grid grid-cols-2 gap-px overflow-hidden border border-[var(--v2-border)] bg-[var(--v2-border)] lg:grid-cols-4 ${radius}`}>
        {metrics.map((m) => (
            <div
              key={m.id}
              className="flex min-w-0 flex-col justify-between gap-2 p-4 sm:p-5"
              style={{
                backgroundColor: "var(--v2-surface)",
                borderColor: "var(--v2-border)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
                  {m.label}
                </span>
                {m.delta && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--v2-accent-soft)",
                      color: "var(--v2-text)",
                    }}
                  >
                    {m.delta}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-3">
                <span
                  className="break-words text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl"
                  style={{ color: "var(--v2-text)" }}
                >
                  {m.value}
                </span>
              </div>
            </div>
        ))}
      </div>
      {trend && (
        <figure className={`mt-4 min-w-0 border border-[var(--v2-border)] bg-[var(--v2-surface)] p-4 sm:p-5 ${radius}`}>
          <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold">Metric trend</span>
            <select aria-label="Chart metric" value={trend.id} onChange={(event) => setTrendId(event.target.value)}
              className="h-9 max-w-full rounded-md border border-[var(--v2-border-strong)] bg-[var(--v2-surface)] px-2 text-xs">
              {trends.map((metric) => <option key={metric.id} value={metric.id}>{metric.label}</option>)}
            </select>
          </figcaption>
          <div className="h-52 min-w-0 sm:h-60">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart accessibilityLayer title={trend.label} data={trend.series!.map((value, index) => ({ sample: index + 1, value }))} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--v2-border)" strokeDasharray="3 4" />
                <XAxis dataKey="sample" axisLine={false} tickLine={false} tickMargin={8} tick={{ fill: "var(--v2-muted)", fontSize: 11 }} />
                <YAxis width={46} axisLine={false} tickLine={false} tick={{ fill: "var(--v2-muted)", fontSize: 11 }} />
                <Tooltip labelFormatter={(sample) => "Sample " + sample} contentStyle={{ borderRadius: 8, backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border-strong)", color: "var(--v2-text)" }} />
                <Area dataKey="value" name={trend.label} type="linear" stroke="var(--v2-accent)" strokeWidth={2} fill="var(--v2-accent-soft)" fillOpacity={0.7} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </figure>
      )}
    </section>
  );
}

export function DataTableCrudV2({
  props,
  dna,
  nodeId,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
  nodeId: string;
}) {
  const { spec, currentPath, createRecord, updateRecord, cycleRecordStatus, deleteRecord } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [sortAsc, setSortAsc] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Core");
  const [newAmount, setNewAmount] = useState("$420");

  const title = typeof props.title === "string" ? props.title : "Workspace Records";
  const subtitle = typeof props.subtitle === "string" ? props.subtitle : undefined;
  const entityLabel = typeof props.entityLabel === "string" ? props.entityLabel : "Item";
  const allowCreate = props.allowCreate !== false;

  const selectedRecord = useMemo(
    () => spec.datasets.records.find((r) => r.id === selectedRecordId) ?? null,
    [spec.datasets.records, selectedRecordId]
  );

  const openInspector = (row: (typeof spec.datasets.records)[number]) => {
    setSelectedRecordId(row.id);
    setEditNotes(row.notes ?? "");
    setEditAmount(row.amount);
    setEditStatus(row.status);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = spec.datasets.records.filter(
      (r) =>
        (stageFilter === "all" || r.stage === stageFilter) &&
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.status.toLowerCase().includes(q) ||
          (r.owner ?? "").toLowerCase().includes(q))
    );
    return [...rows].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [spec.datasets.records, query, stageFilter, sortAsc]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createRecord({
      name: newName.trim(),
      category: newCategory.trim() || "General",
      owner: "Current Tab",
      date: "2026-12-05",
      amount: newAmount.trim() || "$0",
      status: "Active",
      stage: "in-progress",
      notes: "Added interactively",
    });
    setNewName("");
    setShowCreate(false);
  };

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-5">
      <div
        className={`border ${radius} overflow-hidden`}
        style={{
          backgroundColor: "var(--v2-surface)",
          borderColor: "var(--v2-border)",
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--v2-border)" }}
        >
          <div>
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
            >
              <LiveCopy page={currentPath} node={nodeId} field="title" text={title} />
            </h3>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: "var(--v2-muted)" }}>
                <LiveCopy page={currentPath} node={nodeId} field="subtitle" text={subtitle} />
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 mr-2">
              {(["all", "backlog", "in-progress", "review", "done"] as const).map((stg) => (
                <button
                  key={stg}
                  type="button"
                  onClick={() => setStageFilter(stg)}
                  className="rounded-md border px-2 py-1 text-[11px] font-medium capitalize cursor-pointer"
                  style={
                    stageFilter === stg
                      ? { backgroundColor: "var(--v2-accent-soft)", borderColor: "var(--v2-accent)", color: "var(--v2-accent)" }
                      : { backgroundColor: "var(--v2-canvas)", borderColor: "var(--v2-border)", color: "var(--v2-muted)" }
                  }
                >
                  {stg === "all" ? "All stages" : stg.replace("-", " ")}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5"
                style={{ color: "var(--v2-subtle)" }}
              />
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  typeof props.searchPlaceholder === "string"
                    ? props.searchPlaceholder
                    : "Filter records..."
                }
                aria-label="Filter table records"
                className="rounded-md pl-8 pr-3 text-sm focus-visible:ring-2 focus-visible:ring-[var(--v2-accent-border)]"
                style={{
                  borderColor: "var(--v2-border-strong)",
                  backgroundColor: "var(--v2-canvas)",
                  color: "var(--v2-text)",
                }}
              />
            </div>
            <Button
              variant="outline"
              type="button"
              onClick={() => setSortAsc((s) => !s)}
              className="h-9 rounded-md px-3 text-xs focus-visible:ring-2 focus-visible:ring-[var(--v2-accent-border)]"
              style={{
                borderColor: "var(--v2-border-strong)",
                backgroundColor: "var(--v2-paper2)",
                color: "var(--v2-text)",
              }}
            >
              Sort {sortAsc ? "A-Z" : "Z-A"}
            </Button>
            {allowCreate && (
              <Button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="h-9 rounded-md px-3 text-xs focus-visible:ring-2 focus-visible:ring-[var(--v2-accent-border)]"
                style={{
                  backgroundColor: "var(--v2-accent)",
                  color: "var(--v2-accent-fg)",
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add {entityLabel}
              </Button>
            )}
          </div>
        </div>

        {showCreate && (
          <form
            onSubmit={handleAdd}
            className="flex flex-wrap items-end gap-3 border-b px-5 py-3"
            style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
          >
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[11px] font-medium mb-1" style={{ color: "var(--v2-muted)" }}>
                Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={`New ${entityLabel.toLowerCase()} name`}
                className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--v2-border-strong)",
                  backgroundColor: "var(--v2-surface)",
                  color: "var(--v2-text)",
                }}
              />
            </div>
            <div className="w-36">
              <label className="block text-[11px] font-medium mb-1" style={{ color: "var(--v2-muted)" }}>
                Category
              </label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--v2-border-strong)",
                  backgroundColor: "var(--v2-surface)",
                  color: "var(--v2-text)",
                }}
              />
            </div>
            <div className="w-28">
              <label className="block text-[11px] font-medium mb-1" style={{ color: "var(--v2-muted)" }}>
                Metric / Value
              </label>
              <input
                type="text"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--v2-border-strong)",
                  backgroundColor: "var(--v2-surface)",
                  color: "var(--v2-text)",
                }}
              />
            </div>
            <button
              type="submit"
              className="rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--v2-accent)",
                color: "var(--v2-accent-fg)",
              }}
            >
              Save
            </button>
          </form>
        )}

        <div tabIndex={0} aria-label="Workspace data table" className="overflow-x-auto">
          <Table aria-label={title} className="min-w-[39rem] text-xs sm:text-sm">
            <thead>
              <tr
                className="border-b text-[11px] uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--v2-paper2)",
                  borderColor: "var(--v2-border)",
                  color: "var(--v2-muted)",
                }}
              >
                <TableHead className="px-5">Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="px-5 text-right">Actions</TableHead>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--v2-border)" }}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-xs" style={{ color: "var(--v2-muted)" }}>
                    No matching records found. Try clearing the search filter or add a new {entityLabel.toLowerCase()}.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <TableRow key={row.id}>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => openInspector(row)}
                        className="font-medium text-left hover:underline cursor-pointer"
                        style={{ color: "var(--v2-text)" }}
                      >
                        {row.name}
                      </button>
                      {row.notes && (
                        <div className="text-[11px]" style={{ color: "var(--v2-muted)" }}>
                          {row.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--v2-muted)" }}>
                      {row.category}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--v2-muted)" }}>
                      {row.owner ?? "Team"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-medium tabular-nums" style={{ color: "var(--v2-text)" }}>
                      {row.amount}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => cycleRecordStatus(row.id)}
                        title="Click to cycle status"
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium cursor-pointer"
                        style={{
                          backgroundColor: "var(--v2-accent-soft)",
                          borderColor: "var(--v2-accent-border)",
                          color: "var(--v2-accent)",
                        }}
                      >
                        {row.status}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {confirmDeleteId === row.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteRecord(row.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border px-2 py-0.5 text-[11px] cursor-pointer"
                            style={{ borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openInspector(row)}
                            className="rounded border px-2 py-0.5 text-[11px] font-medium cursor-pointer"
                            style={{ borderColor: "var(--v2-border-strong)", color: "var(--v2-text)" }}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(row.id)}
                            aria-label={`Remove ${row.name}`}
                            className="rounded p-1 hover:opacity-80 cursor-pointer"
                            style={{ color: "var(--v2-muted)" }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      )}
                    </td>
                  </TableRow>
                ))
              )}
            </tbody>
          </Table>
        </div>

        {selectedRecord && (
          <div
            data-testid="record-detail-drawer"
            className="border-t p-5 space-y-4"
            style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border-strong)" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono" style={{ color: "var(--v2-accent)" }}>
                  {selectedRecord.category} · {selectedRecord.owner ?? "Team"} · {selectedRecord.date ?? "2026-12-05"}
                </div>
                <h4 className="text-base font-semibold mt-0.5" style={{ color: "var(--v2-text)" }}>
                  {selectedRecord.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecordId(null)}
                className="rounded-lg border px-2.5 py-1 text-xs cursor-pointer"
                style={{ borderColor: "var(--v2-border)", color: "var(--v2-muted)", backgroundColor: "var(--v2-surface)" }}
              >
                Close
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateRecord(selectedRecord.id, {
                  amount: editAmount.trim() || selectedRecord.amount,
                  status: editStatus.trim() || selectedRecord.status,
                  notes: editNotes.trim(),
                });
                setSelectedRecordId(null);
              }}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <label className="text-xs space-y-1">
                <span className="block font-medium" style={{ color: "var(--v2-muted)" }}>Value / Stage Target</span>
                <input
                  type="text"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full rounded-lg border px-3 py-1.5 text-xs"
                  style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block font-medium" style={{ color: "var(--v2-muted)" }}>Status Label</span>
                <input
                  type="text"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border px-3 py-1.5 text-xs"
                  style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
                />
              </label>
              <label className="md:col-span-2 text-xs space-y-1">
                <span className="block font-medium" style={{ color: "var(--v2-muted)" }}>Notes &amp; Evaluation</span>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-lg border px-3 py-1.5 text-xs"
                  style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
                />
              </label>
              <div className="md:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
                >
                  Save Record Updates
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

const STAGES: Array<{ key: DataRecordV2["stage"]; label: string }> = [
  { key: "backlog", label: "Backlog" },
  { key: "in-progress", label: "In Progress" },
  { key: "review", label: "Review" },
  { key: "done", label: "Done" },
];

export function KanbanBoardV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec, moveRecordStage } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const title = typeof props.title === "string" ? props.title : "Workflow Board";
  const subtitle = typeof props.subtitle === "string" ? props.subtitle : undefined;

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-5">
      <div className="mb-4">
        <h3
          className="text-lg font-semibold"
          style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
        >
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs mt-0.5" style={{ color: "var(--v2-muted)" }}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {STAGES.map((stage, stageIdx) => {
          const cards = spec.datasets.records.filter((r) => r.stage === stage.key);
          return (
            <div
              key={stage.key}
              className={`border ${radius} p-3 flex flex-col gap-2.5 min-h-[220px]`}
              style={{
                backgroundColor: "var(--v2-paper2)",
                borderColor: "var(--v2-border)",
              }}
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold" style={{ color: "var(--v2-text)" }}>
                  {stage.label}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums"
                  style={{
                    backgroundColor: "var(--v2-surface)",
                    color: "var(--v2-muted)",
                  }}
                >
                  {cards.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-xl border p-3 space-y-2 shadow-xs"
                    style={{
                      backgroundColor: "var(--v2-surface)",
                      borderColor: "var(--v2-border)",
                    }}
                  >
                    <div className="text-xs font-medium leading-snug" style={{ color: "var(--v2-text)" }}>
                      {card.name}
                    </div>
                    <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--v2-muted)" }}>
                      <span>{card.category}</span>
                      <span className="tabular-nums font-medium">{card.amount}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: "var(--v2-border)" }}>
                      <button
                        type="button"
                        disabled={stageIdx === 0}
                        onClick={() => moveRecordStage(card.id, STAGES[stageIdx - 1].key)}
                        aria-label={`Move ${card.name} left`}
                        className="rounded p-1 disabled:opacity-30 cursor-pointer"
                        style={{ color: "var(--v2-muted)" }}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-[10px]" style={{ color: "var(--v2-subtle)" }}>
                        {card.owner ?? "Unassigned"}
                      </span>
                      <button
                        type="button"
                        disabled={stageIdx === STAGES.length - 1}
                        onClick={() => moveRecordStage(card.id, STAGES[stageIdx + 1].key)}
                        aria-label={`Move ${card.name} right`}
                        className="rounded p-1 disabled:opacity-30 cursor-pointer"
                        style={{ color: "var(--v2-muted)" }}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const SLOT_STATUS_STYLE: Record<
  ScheduleSlotV2["status"],
  { label: string; badgeBg: string; badgeColor: string }
> = {
  scheduled: { label: "Scheduled", badgeBg: "rgba(59,130,246,0.12)", badgeColor: "#2563eb" },
  active: { label: "In Visit", badgeBg: "rgba(16,185,129,0.14)", badgeColor: "#059669" },
  completed: { label: "Completed", badgeBg: "rgba(100,116,139,0.14)", badgeColor: "#475569" },
  attention: { label: "Needs Review", badgeBg: "rgba(217,119,6,0.16)", badgeColor: "#b45309" },
};

const SLOT_CYCLE: ScheduleSlotV2["status"][] = ["scheduled", "active", "completed", "attention"];

export function ScheduleTimelineV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec, updateScheduleSlotStatus, createScheduleSlot } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"timeline" | "list">("timeline");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [time, setTime] = useState("04:00 PM");
  const [client, setClient] = useState("");
  const [assignee, setAssignee] = useState("Maya Lin, CNA");
  const [task, setTask] = useState("Wellness check-in");

  const slots = spec.datasets.scheduleSlots;
  const assignees = useMemo(
    () => Array.from(new Set(slots.map((s) => s.assignee))),
    [slots]
  );
  const visibleSlots = useMemo(
    () =>
      assigneeFilter === "all"
        ? slots
        : slots.filter((s) => s.assignee === assigneeFilter),
    [slots, assigneeFilter]
  );
  const selectedSlot = visibleSlots.find((s) => s.id === selectedId) ?? visibleSlots[0] ?? null;

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    createScheduleSlot({
      time: time.trim() || "04:00 PM",
      assignee: assignee.trim() || "Staff",
      client: client.trim(),
      task: task.trim() || "Scheduled visit",
      status: "scheduled",
      notes: "Created in browser tab",
    });
    setClient("");
    setShowAdd(false);
  };

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-5">
      <div
        className={`border ${radius} overflow-hidden`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--v2-border)" }}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
              <Calendar className="h-3.5 w-3.5" />
              <span>{typeof props.dateLabel === "string" ? props.dateLabel : "Live Schedule"}</span>
            </div>
            <h3
              className="mt-1 text-lg font-semibold"
              style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
            >
              {typeof props.title === "string" ? props.title : "Shift Timeline"}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by caregiver or assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-lg border px-2.5 py-1.5 text-xs"
              style={{
                borderColor: "var(--v2-border-strong)",
                backgroundColor: "var(--v2-canvas)",
                color: "var(--v2-text)",
              }}
            >
              <option value="all">All staff ({slots.length})</option>
              {assignees.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <div
              className="inline-flex rounded-lg border p-0.5 text-xs"
              style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-paper2)" }}
            >
              <button
                type="button"
                onClick={() => setViewMode("timeline")}
                className="rounded-md px-2.5 py-1 font-medium cursor-pointer"
                style={
                  viewMode === "timeline"
                    ? { backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }
                    : { color: "var(--v2-muted)" }
                }
              >
                Timeline
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="rounded-md px-2.5 py-1 font-medium cursor-pointer"
                style={
                  viewMode === "list"
                    ? { backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }
                    : { color: "var(--v2-muted)" }
                }
              >
                List
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
            >
              <Plus className="h-3.5 w-3.5" />
              New Slot
            </button>
          </div>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddSlot}
            className="flex flex-wrap items-end gap-3 border-b px-5 py-3"
            style={{ backgroundColor: "var(--v2-paper2)", borderColor: "var(--v2-border)" }}
          >
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time"
              className="w-28 rounded-md border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
            />
            <input
              type="text"
              required
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Client / patient name"
              className="flex-1 min-w-[160px] rounded-md border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
            />
            <input
              type="text"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Assignee"
              className="w-40 rounded-md border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
            />
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Task description"
              className="flex-1 min-w-[160px] rounded-md border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--v2-border-strong)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text)" }}
            />
            <button
              type="submit"
              className="rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
            >
              Add Visit
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 space-y-2.5 border-b lg:border-b-0 lg:border-r" style={{ borderColor: "var(--v2-border)" }}>
            {viewMode === "timeline" && (
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium mb-3"
                style={{ backgroundColor: "var(--v2-accent-soft)", color: "var(--v2-accent)" }}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Now marker: 10:20 AM · Shift window synchronized</span>
              </div>
            )}

            {visibleSlots.map((slot) => {
              const st = SLOT_STATUS_STYLE[slot.status];
              const isSelected = selectedSlot?.id === slot.id;
              return (
                <div
                  key={slot.id}
                  onClick={() => setSelectedId(slot.id)}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? "var(--v2-paper2)" : "var(--v2-canvas)",
                    borderColor: isSelected ? "var(--v2-accent-border)" : "var(--v2-border)",
                  }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="shrink-0 font-mono text-xs font-semibold pt-0.5" style={{ color: "var(--v2-text)" }}>
                      {slot.time}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate" style={{ color: "var(--v2-text)" }}>
                        {slot.client}
                      </div>
                      <div className="text-xs truncate" style={{ color: "var(--v2-muted)" }}>
                        {slot.task} · <span className="font-medium">{slot.assignee}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = SLOT_CYCLE[(SLOT_CYCLE.indexOf(slot.status) + 1) % SLOT_CYCLE.length];
                      updateScheduleSlotStatus(slot.id, next);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    style={{ backgroundColor: st.badgeBg, color: st.badgeColor }}
                  >
                    {st.label}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 p-5" style={{ backgroundColor: "var(--v2-paper2)" }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--v2-subtle)" }}>
              Slot Details
            </div>
            {selectedSlot ? (
              <div className="space-y-3">
                <div>
                  <div className="text-base font-semibold" style={{ color: "var(--v2-text)" }}>
                    {selectedSlot.client}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--v2-muted)" }}>
                    {selectedSlot.time} · {selectedSlot.assignee}
                  </div>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--v2-text)" }}>
                  {selectedSlot.task}
                </p>
                {selectedSlot.notes && (
                  <div
                    className="rounded-lg border p-3 text-xs"
                    style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)", color: "var(--v2-muted)" }}
                  >
                    {selectedSlot.notes}
                  </div>
                )}
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {SLOT_CYCLE.map((stKey) => (
                    <button
                      key={stKey}
                      type="button"
                      onClick={() => updateScheduleSlotStatus(selectedSlot.id, stKey)}
                      className="rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer"
                      style={{
                        borderColor:
                          selectedSlot.status === stKey ? "var(--v2-accent)" : "var(--v2-border)",
                        backgroundColor:
                          selectedSlot.status === stKey ? "var(--v2-accent-soft)" : "var(--v2-surface)",
                        color: "var(--v2-text)",
                      }}
                    >
                      {SLOT_STATUS_STYLE[stKey].label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                Select a slot to inspect notes or update shift status.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function DocsReaderV2({ props }: { props: Record<string, unknown> }) {
  const { spec } = useSessionV2();
  const sections = spec.datasets.docsSections;
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sections.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [sections, search]);

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--v2-border)" }}>
        <div>
          <span className="font-mono text-xs" style={{ color: "var(--v2-accent)" }}>
            {typeof props.brandName === "string" ? props.brandName : spec.brandName} ·{" "}
            {typeof props.version === "string" ? props.version : "v2.0"}
          </span>
          <h2
            className="text-2xl font-semibold mt-1"
            style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
          >
            Developer Documentation
          </h2>
          {typeof props.intro === "string" && (
            <p className="text-sm mt-1" style={{ color: "var(--v2-muted)" }}>
              {props.intro}
            </p>
          )}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5" style={{ color: "var(--v2-subtle)" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search docs (Cmd+K)"
            aria-label="Search documentation"
            className="rounded-lg border pl-8 pr-3 py-1.5 text-xs"
            style={{
              borderColor: "var(--v2-border-strong)",
              backgroundColor: "var(--v2-surface)",
              color: "var(--v2-text)",
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-1">
          {sections.map((s) => {
            const active = (activeId || sections[0]?.id) === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveId(s.id)}
                className="w-full text-left rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--v2-accent-soft)" : "transparent",
                  color: active ? "var(--v2-accent)" : "var(--v2-muted)",
                }}
              >
                {s.title}
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-6 space-y-8">
          {visible.map((sec) => (
            <article key={sec.id} className="space-y-3 border-b pb-7" style={{ borderColor: "var(--v2-border)" }}>
              <h3
                className="text-lg font-semibold"
                style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
              >
                {sec.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                {sec.summary}
              </p>

              {sec.calloutText && (
                <div
                  className="flex items-start gap-2.5 rounded-r-lg border-l-4 p-3 text-xs"
                  style={{
                    borderColor:
                      sec.calloutKind === "danger"
                        ? "#dc2626"
                        : sec.calloutKind === "warning"
                        ? "#d97706"
                        : "var(--v2-accent)",
                    backgroundColor: "var(--v2-paper2)",
                    color: "var(--v2-text)",
                  }}
                >
                  {sec.calloutKind === "danger" ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  ) : sec.calloutKind === "warning" ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0" style={{ color: "var(--v2-accent)" }} />
                  )}
                  <span>{sec.calloutText}</span>
                </div>
              )}

              {sec.codeSnippet && (
                <div className="rounded-xl overflow-hidden border" style={{ backgroundColor: "#0f172a", borderColor: "var(--v2-border)" }}>
                  <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[11px] text-slate-300 font-mono">
                    <span>{sec.codeTitle ?? "snippet.ts"}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(sec.codeSnippet ?? "");
                          setCopiedId(sec.id);
                          window.setTimeout(() => setCopiedId(null), 1500);
                        } catch {
                          // ignore
                        }
                      }}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      {copiedId === sec.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === sec.id ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre tabIndex={0} aria-label="Documentation code example" className="overflow-x-auto p-4 font-mono text-xs text-sky-100 leading-relaxed">
                    <code>{sec.codeSnippet}</code>
                  </pre>
                </div>
              )}
            </article>
          ))}
        </div>

        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-xl border p-4 space-y-2" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)" }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--v2-subtle)" }}>
              On this page
            </div>
            {visible.map((s) => (
              <div key={s.id} className="text-xs truncate" style={{ color: "var(--v2-muted)" }}>
                {s.title}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

export function BillingViewV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const radius = cardRadiusClass(dna);
  const meters = Array.isArray(props.usageMeters)
    ? (props.usageMeters as Array<{ label: string; used: number; limit: number; unit: string }>)
    : [];
  const invoices = Array.isArray(props.invoices)
    ? (props.invoices as Array<{ id: string; date: string; amount: string; status: "paid" | "pending" | "failed" }>)
    : [];

  return (
    <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          className={`border ${radius} p-6 space-y-2`}
          style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
        >
          <span className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
            Current Plan (Demo)
          </span>
          <div className="flex items-baseline justify-between">
            <h3 className="text-xl font-semibold" style={{ color: "var(--v2-text)" }}>
              {typeof props.planName === "string" ? props.planName : "Growth Plan"}
            </h3>
            <span className="text-2xl font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
              {typeof props.planPrice === "string" ? props.planPrice : "$290/mo"}
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
            {typeof props.cycleLabel === "string" ? props.cycleLabel : "Annual billing cycle"}
          </p>
        </div>

        <div
          className={`border ${radius} p-6 flex flex-col justify-between`}
          style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
        >
          <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--v2-muted)" }}>
            <CreditCard className="h-4 w-4" style={{ color: "var(--v2-accent)" }} />
            <span>Payment Method (Simulated)</span>
          </div>
          <div className="mt-3 text-sm font-medium" style={{ color: "var(--v2-text)" }}>
            {typeof props.paymentMethod === "string" ? props.paymentMethod : "Corporate Visa •• 4242"}
          </div>
          <span className="mt-2 inline-block text-[11px]" style={{ color: "var(--v2-subtle)" }}>
            Billing previews are mock sample entries; no real charges are processed.
          </span>
        </div>
      </div>

      {meters.length > 0 && (
        <div
          className={`border ${radius} p-6 space-y-4`}
          style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
        >
          <h4 className="text-sm font-semibold" style={{ color: "var(--v2-text)" }}>
            Resource Usage
          </h4>
          <div className="space-y-4">
            {meters.map((m) => {
              const pct = Math.min(100, Math.round((m.used / Math.max(1, m.limit)) * 100));
              const barColor =
                pct >= 95 ? "#dc2626" : pct >= 80 ? "#d97706" : "var(--v2-accent)";
              return (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium" style={{ color: "var(--v2-text)" }}>
                      {m.label}
                    </span>
                    <span className="tabular-nums" style={{ color: "var(--v2-muted)" }}>
                      {m.used.toLocaleString()} / {m.limit.toLocaleString()} {m.unit} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--v2-paper2)" }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {invoices.length > 0 && (
        <div
          className={`border ${radius} overflow-hidden`}
          style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
        >
          <div className="border-b px-5 py-3.5 text-sm font-semibold" style={{ borderColor: "var(--v2-border)", color: "var(--v2-text)" }}>
            Invoice History
          </div>
          <div tabIndex={0} aria-label="Invoice history table" className="overflow-x-auto">
            <Table aria-label="Invoice history" className="min-w-[23rem] text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-paper2)", color: "var(--v2-muted)" }}>
                  <TableHead className="px-5">Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="px-5">Status</TableHead>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--v2-border)" }}>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <td className="px-5 py-3 font-mono font-medium" style={{ color: "var(--v2-text)" }}>
                      {inv.id}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--v2-muted)" }}>
                      {inv.date}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums" style={{ color: "var(--v2-text)" }}>
                      {inv.amount}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor:
                            inv.status === "paid"
                              ? "rgba(22,163,74,0.12)"
                              : inv.status === "pending"
                              ? "rgba(217,119,6,0.14)"
                              : "rgba(220,38,38,0.12)",
                          color:
                            inv.status === "paid"
                              ? "#16a34a"
                              : inv.status === "pending"
                              ? "#d97706"
                              : "#dc2626",
                        }}
                      >
                        {inv.status === "paid" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : inv.status === "pending" ? (
                          <Clock className="h-3 w-3" />
                        ) : (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        <span className="capitalize">{inv.status}</span>
                      </span>
                    </td>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}
    </section>
  );
}

export function CommerceCatalogV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const { spec, cart, addToCart, removeFromCart, clearCart } = useSessionV2();
  const radius = cardRadiusClass(dna);
  const [cat, setCat] = useState("All");
  const [bagOpen, setBagOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const products = spec.datasets.products;
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );
  const visible = useMemo(
    () => (cat === "All" ? products : products.filter((p) => p.category === cat)),
    [products, cat]
  );

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cart.reduce((acc, item) => {
    const prod = products.find((p) => p.id === item.productId);
    return acc + (prod?.price ?? 0) * item.quantity;
  }, 0);

  return (
    <section id="shop-catalog" className="mx-auto max-w-6xl px-5 sm:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h2
            className="text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--v2-display-font)", color: "var(--v2-text)" }}
          >
            {typeof props.heading === "string" ? props.heading : "Catalog"}
          </h2>
          {typeof props.subheading === "string" && (
            <p className="mt-1 text-sm" style={{ color: "var(--v2-muted)" }}>
              {props.subheading}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
          style={{
            backgroundColor: "var(--v2-surface)",
            borderColor: "var(--v2-border-strong)",
            color: "var(--v2-text)",
          }}
        >
          <ShoppingBag className="h-4 w-4" style={{ color: "var(--v2-accent)" }} />
          <span>Bag ({totalCount})</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer"
            style={
              cat === c
                ? {
                    backgroundColor: "var(--v2-accent)",
                    borderColor: "var(--v2-accent)",
                    color: "var(--v2-accent-fg)",
                  }
                : {
                    backgroundColor: "var(--v2-surface)",
                    borderColor: "var(--v2-border)",
                    color: "var(--v2-muted)",
                  }
            }
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {visible.map((p, idx) => (
          <div
            key={p.id}
            className={`border ${radius} overflow-hidden flex flex-col justify-between shadow-xs transition-shadow hover:shadow-md`}
            style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
          >
            <div>
              <div
                className="relative h-40 flex items-center justify-center p-4"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${p.swatch ?? "var(--v2-accent)"}36 0%, var(--v2-paper2) 86%)`,
                }}
              >
                <svg viewBox="0 0 120 96" className="w-24 h-20" aria-hidden="true">
                  {idx % 4 === 0 ? (
                    <>
                      <ellipse cx="60" cy="80" rx="28" ry="6" fill="rgba(15,23,42,0.12)" />
                      <rect x="40" y="28" width="40" height="50" rx="10" fill={p.swatch ?? "var(--v2-accent)"} stroke="rgba(15,23,42,0.22)" strokeWidth="1.5" />
                      <path d="M80 39 C92 39, 92 61, 80 61" fill="none" stroke={p.swatch ?? "var(--v2-accent)"} strokeWidth="5" strokeLinecap="round" />
                      <path d="M80 39 C92 39, 92 61, 80 61" fill="none" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2" strokeLinecap="round" />
                    </>
                  ) : idx % 4 === 1 ? (
                    <>
                      <ellipse cx="60" cy="78" rx="34" ry="7" fill="rgba(15,23,42,0.12)" />
                      <path d="M26 48 Q60 88 94 48 Z" fill={p.swatch ?? "var(--v2-accent)"} stroke="rgba(15,23,42,0.22)" strokeWidth="1.5" />
                      <ellipse cx="60" cy="48" rx="34" ry="7" fill="var(--v2-surface)" fillOpacity="0.65" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2" />
                    </>
                  ) : idx % 4 === 2 ? (
                    <>
                      <ellipse cx="60" cy="82" rx="24" ry="5.5" fill="rgba(15,23,42,0.12)" />
                      <path d="M42 78 C38 50, 44 26, 50 18 L70 18 C76 26, 82 50, 78 78 Z" fill={p.swatch ?? "var(--v2-accent)"} stroke="rgba(15,23,42,0.22)" strokeWidth="1.5" />
                    </>
                  ) : (
                    <>
                      <ellipse cx="60" cy="60" rx="38" ry="18" fill="rgba(15,23,42,0.10)" />
                      <ellipse cx="60" cy="54" rx="38" ry="20" fill={p.swatch ?? "var(--v2-accent)"} stroke="rgba(15,23,42,0.22)" strokeWidth="1.5" />
                      <ellipse cx="60" cy="52" rx="26" ry="12" fill="var(--v2-surface)" fillOpacity="0.55" stroke="rgba(15,23,42,0.14)" strokeWidth="1" />
                    </>
                  )}
                </svg>
                {p.badge && (
                  <span
                    className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-slate-900 shadow-xs"
                  >
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold" style={{ color: "var(--v2-text)" }}>
                    {p.name}
                  </h3>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: "var(--v2-text)" }}>
                    ${p.price}
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--v2-muted)" }}>
                  {p.description}
                </p>
              </div>
            </div>
            <div className="p-4 pt-0">
              <button
                type="button"
                onClick={() => {
                  addToCart(p.id);
                  setBagOpen(true);
                  setCheckedOut(false);
                }}
                className="w-full rounded-lg py-2 text-xs font-medium cursor-pointer"
                style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
              >
                Add to Bag
              </button>
            </div>
          </div>
        ))}
      </div>

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-label="Shopping Bag">
          <div
            className="h-full w-full max-w-sm border-l p-6 flex flex-col justify-between shadow-xl"
            style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)", color: "var(--v2-text)" }}
          >
            <div>
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--v2-border)" }}>
                <h3 className="text-base font-semibold">Demo Shopping Bag</h3>
                <button type="button" onClick={() => setBagOpen(false)} aria-label="Close bag" className="p-1 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {checkedOut ? (
                <div className="mt-6 rounded-xl border p-4 text-xs space-y-2" style={{ borderColor: "var(--v2-accent-border)", backgroundColor: "var(--v2-accent-soft)" }}>
                  <div className="font-semibold" style={{ color: "var(--v2-accent)" }}>
                    Demo order preview placed
                  </div>
                  <p style={{ color: "var(--v2-text)" }}>
                    This is an interactive storefront preview — no payment was charged.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="mt-8 text-xs" style={{ color: "var(--v2-muted)" }}>
                  Your demo bag is empty.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {cart.map((entry) => {
                    const item = products.find((p) => p.id === entry.productId);
                    if (!item) return null;
                    return (
                      <div key={entry.productId} className="flex items-center justify-between border-b pb-3 text-xs" style={{ borderColor: "var(--v2-border)" }}>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div style={{ color: "var(--v2-muted)" }}>
                            Qty {entry.quantity} × ${item.price}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.productId)}
                          className="text-xs underline cursor-pointer"
                          style={{ color: "var(--v2-muted)" }}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && !checkedOut && (
              <div className="border-t pt-4 space-y-3" style={{ borderColor: "var(--v2-border)" }}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>Demo Subtotal</span>
                  <span className="tabular-nums">${totalPrice.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckedOut(true);
                    clearCart();
                  }}
                  className="w-full rounded-lg py-2.5 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
                >
                  Simulate Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function OnboardingFlowV2({
  props,
  dna,
}: {
  props: Record<string, unknown>;
  dna: DesignDNA;
}) {
  const radius = cardRadiusClass(dna);
  const steps = Array.isArray(props.steps)
    ? (props.steps as Array<{ id: string; title: string; prompt: string; fieldLabel: string; placeholder: string }>)
    : [
        { id: "s1", title: "Workspace Name", prompt: "Name your team hub", fieldLabel: "Workspace", placeholder: "Acme Ops" },
        { id: "s2", title: "Invite Teammates", prompt: "Add collaborator email", fieldLabel: "Email", placeholder: "ops@acme.com" },
      ];
  const [stepIdx, setStepIdx] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const cur = steps[stepIdx] ?? steps[0];
  const pct = finished ? 100 : Math.round(((stepIdx + 1) / Math.max(1, steps.length)) * 100);

  return (
    <section className="mx-auto max-w-lg px-5 py-10">
      <div
        className={`border ${radius} overflow-hidden shadow-sm`}
        style={{ backgroundColor: "var(--v2-surface)", borderColor: "var(--v2-border)" }}
      >
        <div className="h-1 w-full" style={{ backgroundColor: "var(--v2-paper2)" }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: "var(--v2-accent)" }}
          />
        </div>
        <div className="p-6 space-y-4" aria-live="polite">
          {finished ? (
            <div className="space-y-3 text-center py-4">
              <CheckCircle2 className="mx-auto h-8 w-8" style={{ color: "var(--v2-accent)" }} />
              <h3 className="text-lg font-semibold" style={{ color: "var(--v2-text)" }}>
                Demo Setup Complete
              </h3>
              <p className="text-xs" style={{ color: "var(--v2-muted)" }}>
                Simulated onboarding values remain local to your browser tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFinished(false);
                  setStepIdx(0);
                }}
                className="rounded-lg border px-4 py-1.5 text-xs font-medium cursor-pointer"
                style={{ borderColor: "var(--v2-border-strong)", color: "var(--v2-text)" }}
              >
                Restart Flow
              </button>
            </div>
          ) : (
            <>
              <div className="text-xs font-medium" style={{ color: "var(--v2-accent)" }}>
                Step {stepIdx + 1} of {steps.length} · {cur.title}
              </div>
              <h3 className="text-lg font-semibold" style={{ color: "var(--v2-text)" }}>
                {cur.prompt}
              </h3>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--v2-muted)" }}>
                  {cur.fieldLabel}
                </label>
                <input
                  type="text"
                  value={values[cur.id] ?? ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [cur.id]: e.target.value }))}
                  placeholder={cur.placeholder}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    borderColor: "var(--v2-border-strong)",
                    backgroundColor: "var(--v2-canvas)",
                    color: "var(--v2-text)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="text-xs font-medium disabled:opacity-40 cursor-pointer"
                  style={{ color: "var(--v2-muted)" }}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (stepIdx >= steps.length - 1) setFinished(true);
                    else setStepIdx((i) => i + 1);
                  }}
                  className="rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: "var(--v2-accent)", color: "var(--v2-accent-fg)" }}
                >
                  {stepIdx >= steps.length - 1 ? "Finish Demo" : "Continue"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
