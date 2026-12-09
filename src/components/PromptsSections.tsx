"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-motion";
import { LiveText } from "./LiveText";
import type {
  BlogPostSpec,
  EventStreamSpec,
  HeroMockupSpec,
  MetricCellSpec,
  ProblemSolutionSpec,
  ProcessStepSpec,
  StatementFoldSpec,
  StyleFamilyKind,
} from "@/lib/siteGenerator";

/**
 * Portal split-shutter scroll hero stage + statement fold from prompts.md (lines 1-28).
 * Parting doors reveal the central statement and giant stroke numeral smoothly on scroll.
 */
export function PortalScrollStage({
  headline,
  statement,
  brandName,
}: {
  headline: string;
  statement?: StatementFoldSpec;
  brandName: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const leftDoorX = useTransform(scrollYProgress, [0.05, 0.72], ["0%", "-102%"]);
  const rightDoorX = useTransform(scrollYProgress, [0.05, 0.72], ["0%", "102%"]);
  const badgeRotate = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const centerScale = useTransform(scrollYProgress, [0.1, 0.75], [0.92, 1]);

  return (
    <section
      id="portal-stage"
      ref={containerRef}
      className={
        reduce
          ? "relative border-y border-[var(--color-rule)] bg-[var(--color-paper)] py-[var(--space-3xl)]"
          : "relative min-h-[160dvh] border-y border-[var(--color-rule)] bg-[var(--color-paper)]"
      }
    >
      <div
        className={
          reduce
            ? "mx-auto max-w-[1200px] px-[var(--gutter)]"
            : "sticky top-16 flex h-[calc(100dvh-64px)] items-center justify-center overflow-hidden isolate"
        }
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 60% at 50% 50%, var(--color-accent-soft) 0%, transparent 72%)",
          }}
        />

        {!reduce ? (
          <>
            <motion.div
              aria-hidden="true"
              style={{ x: leftDoorX }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 flex w-[51%] items-center justify-end border-r border-[var(--color-rule-strong)] bg-[var(--color-paper-2)] pr-[var(--space-md)]"
            >
              <span className="size-2 rounded-full bg-[var(--color-accent)]" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ x: rightDoorX }}
              className="pointer-events-none absolute inset-y-0 right-0 z-20 flex w-[51%] items-center justify-start border-l border-[var(--color-rule-strong)] bg-[var(--color-paper-2)] pl-[var(--space-md)]"
            >
              <span className="size-2 rounded-full bg-[var(--color-accent)]" />
            </motion.div>
          </>
        ) : null}

        <motion.div
          style={reduce ? undefined : { scale: centerScale }}
          className="relative z-10 mx-auto grid w-full max-w-[1120px] items-center gap-[var(--space-2xl)] px-[var(--gutter)] lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <h2 className="max-w-[20ch] font-[var(--font-display)] text-[clamp(1.75rem,3.8vw,3.35rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--color-ink)]">
              {statement?.statement ?? headline}{" "}
              {statement?.highlight ? (
                <span className="text-[var(--color-accent)]">{statement.highlight}</span>
              ) : null}
            </h2>
            <p className="mt-[var(--space-md)] text-[0.875rem] font-medium text-[var(--color-accent)]">
              {statement?.label ?? brandName}
            </p>
          </div>

          <div className="flex flex-col items-end justify-center gap-[var(--space-md)] lg:col-span-4">
            <span
              aria-hidden="true"
              className="font-[var(--font-display)] text-[clamp(4.5rem,9vw,7.5rem)] font-bold leading-none tracking-[-0.05em] text-transparent"
              style={{
                WebkitTextStroke: "1.5px var(--color-rule-strong)",
              }}
            >
              {statement?.indexNumeral ?? "01"}
            </span>
            <motion.div
              aria-hidden="true"
              style={reduce ? undefined : { rotate: badgeRotate }}
              className="flex size-24 items-center justify-center rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[0.75rem] font-semibold text-[var(--color-accent)]"
            >
              {brandName.slice(0, 10)}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * Interactive Trace & Event Stream Waterfall Table from prompts.md (lines 43-45).
 */
export function EventStreamSection({ spec }: { spec: EventStreamSpec }) {
  const [selectedId, setSelectedId] = useState(spec.events[0]?.id ?? "");
  const activeEvent =
    spec.events.find((e) => e.id === selectedId) ?? spec.events[0];

  return (
    <section
      id="event-stream"
      className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal>
        <div className="mb-[var(--space-lg)] flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
            <LiveText text={spec.title ?? "Live execution trace"} />
          </h2>
          <div className="flex items-center gap-[var(--space-xs)] font-[var(--font-mono)] text-[0.75rem]">
            <Badge variant="outline">{spec.traceId}</Badge>
            <Badge variant="default">{spec.duration}</Badge>
          </div>
        </div>

        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)]">
          <div className="grid md:grid-cols-12">
            <aside className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] p-[var(--space-md)] md:col-span-4 md:border-r md:border-b-0">
              <p className="mb-[var(--space-xs)] font-[var(--font-mono)] text-[0.75rem] font-medium text-[var(--color-ink-muted)]">
                Event stream
              </p>
              <div className="space-y-1">
                {spec.events.map((evt) => {
                  const isCurrent = activeEvent?.id === evt.id;
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      aria-pressed={isCurrent}
                      onClick={() => setSelectedId(evt.id)}
                      className={`flex w-full items-center justify-between gap-[var(--space-xs)] rounded-[var(--radius-sm)] px-[var(--space-sm)] py-[var(--space-xs)] text-left font-[var(--font-mono)] text-[0.8125rem] transition-colors ${
                        isCurrent
                          ? "bg-[var(--color-surface)] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
                          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          aria-hidden="true"
                          className={`size-2 shrink-0 rounded-full ${
                            evt.status === "ok"
                              ? "bg-emerald-500"
                              : evt.status === "warn"
                              ? "bg-amber-500"
                              : "bg-[var(--color-accent)]"
                          }`}
                        />
                        <span className="truncate">{evt.span}</span>
                      </span>
                      <span className="shrink-0 opacity-70">{evt.detail}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="p-[var(--space-lg)] md:col-span-8">
              <div className="grid grid-cols-12 border-b border-[var(--color-rule)] pb-[var(--space-xs)] font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink-muted)]">
                <span className="col-span-4">SPAN</span>
                <span className="col-span-6">TIMELINE</span>
                <span className="col-span-2 text-right">DURATION</span>
              </div>
              <div className="divide-y divide-[var(--color-rule)]">
                {spec.events.map((evt) => {
                  const isCurrent = activeEvent?.id === evt.id;
                  const safeLeft = Math.max(0, Math.min(82, evt.startPct));
                  const safeWidth = Math.max(8, Math.min(100 - safeLeft, evt.widthPct));
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => setSelectedId(evt.id)}
                      className="grid w-full grid-cols-12 items-center gap-[var(--space-xs)] py-[var(--space-sm)] text-left"
                    >
                      <span className="col-span-4 truncate font-[var(--font-mono)] text-[0.8125rem] font-medium text-[var(--color-ink)]">
                        {evt.span}
                      </span>
                      <div className="col-span-6">
                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
                          <div
                            className={`absolute inset-y-0 rounded-full transition-colors duration-300 ${
                              isCurrent
                                ? "bg-[var(--color-accent)]"
                                : "bg-[var(--color-ink)]/25"
                            }`}
                            style={{
                              left: `${safeLeft}%`,
                              width: `${safeWidth}%`,
                            }}
                          />
                        </div>
                      </div>
                      <span className="col-span-2 text-right font-[var(--font-mono)] text-[0.8125rem] tabular-nums text-[var(--color-ink-muted)]">
                        {evt.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * 3-Column Dark/Tech Bento Observatory (Status rows, Error clustering bars, Code diff) from prompts.md (lines 47-49).
 */
export function BentoObservatorySection({ mockup }: { mockup: HeroMockupSpec }) {
  const rows = mockup.rows.slice(0, 3);
  const bars = (mockup.chartSeries && mockup.chartSeries.length >= 3
    ? mockup.chartSeries.slice(0, 4)
    : [72, 48, 28, 16]
  ).map((v) => Math.min(100, Math.max(12, v)));

  const snippetLines = (mockup.codeSnippet?.typescript ?? "")
    .split("\n")
    .filter((l) => l.trim().length > 0)
    .slice(0, 4);

  return (
    <section className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal>
        <div className="grid gap-[var(--space-md)] md:grid-cols-3">
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)]">
            <p className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink-muted)]">
              Checks & regressions
            </p>
            <div className="mt-[var(--space-md)] space-y-[var(--space-xs)]">
              {rows.map((r) => (
                <div
                  key={r.name}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--space-sm)] py-[var(--space-xs)]"
                >
                  <span className="truncate text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                    {r.name}
                  </span>
                  <Badge variant="default">{r.status}</Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)]">
            <p className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink-muted)]">
              Throughput breakdown
            </p>
            <div className="mt-[var(--space-md)] space-y-[var(--space-sm)]">
              {bars.map((val, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink-muted)]">
                    <span>{mockup.sidebarItems[i] ?? `Node ${i + 1}`}</span>
                    <span className="tabular-nums">{val}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)]"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)]">
            <p className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink-muted)]">
              Version replay diff
            </p>
            <div className="mt-[var(--space-md)] space-y-1.5 font-[var(--font-mono)] text-[0.75rem]">
              {snippetLines.map((line, i) => (
                <div
                  key={i}
                  className={`truncate border-l-2 pl-2.5 py-0.5 ${
                    i % 2 === 0
                      ? "border-emerald-500 bg-emerald-500/10 text-[var(--color-ink)]"
                      : "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-ink)]"
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * 4-Column Border-Connected Large Typography Metrics Grid from prompts.md (lines 51-53).
 */
export function MetricsBorderGrid({ cells }: { cells: MetricCellSpec[] }) {
  if (!cells || cells.length === 0) return null;
  return (
    <section className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-xl)]">
      <ScrollReveal>
        <div className="grid divide-y divide-[var(--color-rule)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {cells.slice(0, 4).map((cell) => {
            const numericMatch = cell.value.match(/^(\d+(?:\.\d+)?)$/);
            return (
              <div key={cell.label} className="p-[var(--space-xl)]">
                <p className="font-[var(--font-display)] text-[clamp(2.25rem,3.8vw,3.25rem)] font-medium leading-none tabular-nums tracking-[-0.04em] text-[var(--color-ink)]">
                  {numericMatch ? (
                    <AnimatedCounter value={Number(numericMatch[1])} />
                  ) : (
                    cell.value
                  )}
                  {cell.unit ? (
                    <span className="ml-1 font-[var(--font-mono)] text-[1rem] font-normal text-[var(--color-ink-muted)]">
                      {cell.unit}
                    </span>
                  ) : null}
                </p>
                <p className="mt-[var(--space-sm)] font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink-muted)]">
                  {cell.label}
                </p>
              </div>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Side-by-side Problem vs Solution cards (neo-brutal border contrast & clean SaaS mode) from prompts.md (lines 92-94).
 */
export function ProblemSolutionSection({
  spec,
  styleFamily,
}: {
  spec: ProblemSolutionSpec;
  styleFamily?: StyleFamilyKind;
}) {
  const isBrutal = styleFamily === "neo-brutal";
  return (
    <section className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal>
        {spec.title ? (
          <h2 className="mb-[var(--space-xl)] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
            <LiveText text={spec.title} />
          </h2>
        ) : null}
        <div className="grid gap-[var(--space-xl)] md:grid-cols-2">
          <div
            className={`rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--color-rule-strong)] bg-[var(--color-surface)]/75 p-[var(--space-xl)] opacity-85`}
          >
            <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink-muted)]">
              {spec.problemTitle}
            </h3>
            <ul className="mt-[var(--space-md)] space-y-[var(--space-sm)]">
              {spec.problems.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-[var(--space-sm)] text-[length:var(--text-md)] text-[var(--color-ink-muted)]"
                >
                  <X className="mt-1 size-4 shrink-0 text-[var(--color-ink-subtle)]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`rounded-[var(--radius-lg)] border-2 border-[var(--color-ink)] bg-[var(--color-paper-2)] p-[var(--space-xl)] ${
              isBrutal
                ? "shadow-[6px_6px_0px_0px_var(--color-ink)]"
                : "shadow-[var(--shadow-card)]"
            }`}
          >
            <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
              {spec.solutionTitle}
            </h3>
            <ul className="mt-[var(--space-md)] space-y-[var(--space-sm)]">
              {spec.solutions.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-[var(--space-sm)] text-[length:var(--text-md)] font-medium text-[var(--color-ink)]"
                >
                  <Check className="mt-1 size-4 shrink-0 text-[var(--color-accent)]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Connected Horizontal Process Steps (How It Works) from prompts.md (lines 100-102, 341).
 */
export function ProcessStepsSection({ steps }: { steps: ProcessStepSpec[] }) {
  if (!steps || steps.length === 0) return null;
  return (
    <section
      id="process"
      className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal>
        <div className="relative grid gap-[var(--space-xl)] md:grid-cols-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-12 left-12 hidden h-[1px] bg-[var(--color-rule-strong)] md:block"
          />
          {steps.slice(0, 3).map((item) => (
            <div key={item.step} className="relative flex flex-col">
              <span className="relative z-10 inline-flex size-10 items-center justify-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-surface)] font-[var(--font-mono)] text-[0.875rem] font-bold text-[var(--color-ink)]">
                {item.step}
              </span>
              <h3 className="mt-[var(--space-md)] font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
                {item.title}
              </h3>
              <p className="mt-[var(--space-xs)] text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-muted)]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Featured Release / Blog Index Section from prompts.md (lines 1116, 2648).
 */
export function BlogIndexSection({ posts }: { posts: BlogPostSpec[] }) {
  if (!posts || posts.length === 0) return null;
  const [featured, ...rest] = posts;
  return (
    <section className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal>
        <div className="grid gap-[var(--space-2xl)] lg:grid-cols-12">
          <article className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-xl)] shadow-[var(--shadow-soft)] lg:col-span-6">
            <div className="flex items-center justify-between gap-2 text-[0.8125rem] text-[var(--color-ink-muted)]">
              <Badge variant="default">{featured.category}</Badge>
              <span className="font-[var(--font-mono)]">{featured.date}</span>
            </div>
            <h3 className="mt-[var(--space-md)] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] text-[var(--color-ink)]">
              {featured.title}
            </h3>
            <p className="mt-[var(--space-sm)] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
              {featured.summary}
            </p>
          </article>

          <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] lg:col-span-6">
            {rest.map((post) => (
              <article key={post.title} className="py-[var(--space-md)]">
                <div className="flex items-center justify-between gap-2 text-[0.75rem] text-[var(--color-ink-muted)]">
                  <span className="font-medium text-[var(--color-accent)]">
                    {post.category}
                  </span>
                  <span className="font-[var(--font-mono)]">{post.date}</span>
                </div>
                <h3 className="mt-1 font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
                  {post.title}
                </h3>
                <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                  {post.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Inverted High-Contrast Closing Banner (with optional cropped giant wordmark in portal-editorial mode) from prompts.md (lines 25-27, 345).
 */
export function ClosingBannerSection({
  headline,
  subcopy,
  primaryCta,
  brandName,
  styleFamily,
  onActionFocus,
}: {
  headline: string;
  subcopy: string;
  primaryCta: string;
  brandName: string;
  styleFamily?: StyleFamilyKind;
  onActionFocus: () => void;
}) {
  const isPortal = styleFamily === "portal-editorial";
  return (
    <section
      className="relative overflow-hidden border-t border-[var(--color-rule)] px-[var(--gutter)] pt-[var(--space-3xl)] pb-[var(--space-2xl)] text-[var(--color-paper)]"
      style={{
        background:
          "linear-gradient(135deg, var(--color-ink) 0%, color-mix(in srgb, var(--color-accent) 28%, var(--color-ink) 72%) 100%)",
      }}
    >
      <ScrollReveal>
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-[var(--space-xl)]">
          <div>
            <h2 className="max-w-[18ch] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.06] tracking-[-0.03em]">
              <LiveText text={headline} />
            </h2>
            <p className="mt-[var(--space-xs)] max-w-[44ch] text-[length:var(--text-md)] opacity-80">
              {subcopy}
            </p>
          </div>
          <Button
            variant="outline"
            size={styleFamily === "dark-tech" ? "default" : "pill"}
            onClick={onActionFocus}
            className="border-transparent bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
          >
            <span>{primaryCta}</span>
            <ArrowUpRight className="size-4" />
          </Button>
        </div>

        {isPortal ? (
          <p
            aria-hidden="true"
            className="mt-[var(--space-2xl)] translate-y-6 select-none font-[var(--font-display)] text-[clamp(3.5rem,12vw,9rem)] font-bold leading-[0.82] tracking-[-0.04em] opacity-25"
          >
            {brandName}
          </p>
        ) : null}
      </ScrollReveal>
    </section>
  );
}
