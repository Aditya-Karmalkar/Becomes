"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Info,
  Layers,
  Mail,
  MapPin,
  MoreVertical,
  Phone,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Terminal,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-motion";
import type {
  BillingSpec,
  ContactInfoSpec,
  DashboardWidgetSpec,
  DocsSpec,
  FeatureGridItemSpec,
  HeroMockupSpec,
  MetricCellSpec,
  MilestoneSpec,
  NewsletterSpec,
  OnboardingSpec,
  ResourceCardSpec,
  StyleFamilyKind,
  TeamMemberSpec,
  TestimonialSpec,
} from "@/lib/siteGenerator";

const FEATURE_ICONS = [Layers, Zap, ShieldCheck, Compass, Sparkles, Clock];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

/* 1. Features 3x2 Icon Grid / Floating 3-Column Bento Card (layout prompts.md lines 43, 50) */
export function FeatureGridSection({
  items,
  headline,
  subcopy,
  styleFamily,
  onActionFocus,
}: {
  items: FeatureGridItemSpec[];
  headline: string;
  subcopy: string;
  styleFamily?: StyleFamilyKind;
  onActionFocus?: () => void;
}) {
  const safeItems = items.slice(0, 6);
  const useFloatingCard = safeItems.length === 4 || styleFamily === "portal-editorial";

  if (useFloatingCard) {
    const colA = safeItems.slice(0, 2);
    const colB = safeItems.slice(2, 4);
    return (
      <section className="px-[var(--gutter)] py-[var(--space-2xl)]">
        <ScrollReveal className="mx-auto max-w-[1280px]">
          <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-xl)] shadow-[var(--shadow-soft)] lg:p-[var(--space-2xl)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-56 w-56 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(var(--color-rule-strong) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />
            <div className="relative z-10 grid gap-[var(--space-2xl)] lg:grid-cols-12">
              <div className="flex flex-col items-start lg:col-span-5">
                <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
                  {headline}
                </h2>
                <p className="mt-[var(--space-md)] max-w-[42ch] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
                  {subcopy}
                </p>
                {onActionFocus ? (
                  <button
                    type="button"
                    onClick={onActionFocus}
                    className="mt-[var(--space-lg)] inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-[var(--color-accent)] transition-colors duration-150 hover:text-[var(--color-accent-hover)]"
                  >
                    <span>Explore capabilities</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="grid gap-[var(--space-lg)] sm:grid-cols-2 lg:col-span-7">
                {[colA, colB].map((col, cIdx) => (
                  <div key={cIdx} className="flex flex-col gap-[var(--space-lg)]">
                    {col.map((item, idx) => {
                      const Icon = FEATURE_ICONS[(cIdx * 2 + idx) % FEATURE_ICONS.length];
                      return (
                        <div key={item.title} className="flex flex-col items-start">
                          <div className="inline-flex size-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                            <Icon className="size-5" aria-hidden="true" />
                          </div>
                          <h3 className="mt-[var(--space-sm)] font-[var(--font-display)] text-[1.0625rem] font-semibold text-[var(--color-ink)]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-[0.875rem] leading-[1.55] text-[var(--color-ink-muted)]">
                            {item.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    );
  }

  return (
    <section className="bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-[56ch] text-center">
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
            {headline}
          </h2>
          <p className="mt-[var(--space-sm)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
            {subcopy}
          </p>
        </div>

        <div className="mt-[var(--space-xl)] grid gap-[var(--space-lg)] sm:grid-cols-2 lg:grid-cols-3">
          {safeItems.map((item, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            const vignetteMode = idx % 3;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-[20px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/75 p-5"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex size-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-[var(--font-display)] text-[1rem] font-semibold text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[0.875rem] leading-[1.55] text-[var(--color-ink-muted)]">
                    {item.description}
                  </p>
                </div>

                {/* Inner crisp white product vignette matching TaskGo / Taskible cards */}
                <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-soft)]">
                  {vignetteMode === 0 ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[0.75rem]">
                        <span className="font-medium text-[var(--color-ink-muted)]">Progress</span>
                        <span className="font-[var(--font-mono)] font-semibold tabular-nums text-[var(--color-accent)]">
                          84%
                        </span>
                      </div>
                      <div className="flex h-2 gap-1 overflow-hidden rounded-full bg-[var(--color-paper-2)]">
                        <span className="w-1/2 rounded-full bg-[var(--color-accent)]" />
                        <span className="w-1/4 rounded-full bg-[var(--color-accent-border)]" />
                      </div>
                      <div className="flex items-center justify-between text-[0.75rem] text-[var(--color-ink-muted)]">
                        <span>Active queue</span>
                        <span className="tabular-nums text-[var(--color-ink)]">18 items</span>
                      </div>
                    </div>
                  ) : vignetteMode === 1 ? (
                    <div className="space-y-2">
                      {["Automated rule", "Review assigned"].map((rowLabel, rIdx) => (
                        <div
                          key={rowLabel}
                          className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-2.5 py-1.5 text-[0.75rem]"
                        >
                          <span className="font-medium text-[var(--color-ink)]">{rowLabel}</span>
                          <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--color-accent)]">
                            {rIdx === 0 ? "Running" : "Ready"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {["Hannah K.", "Marcus T."].map((person, pIdx) => (
                        <div key={person} className="flex items-center justify-between text-[0.75rem]">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[0.625rem] font-bold text-[var(--color-accent)]">
                              {getInitials(person)}
                            </span>
                            <span className="font-medium text-[var(--color-ink)]">{person}</span>
                          </div>
                          <span className="font-[var(--font-mono)] tabular-nums text-[var(--color-ink-subtle)]">
                            {pIdx === 0 ? "2m" : "9m"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 2. Editorial Intro + 2x2 Horizontal Resource Cards CTA (layout prompts.md line 67) */
export function ResourceCtaGridSection({
  cards,
  brandName,
  onActionFocus,
}: {
  cards: ResourceCardSpec[];
  brandName: string;
  onActionFocus?: () => void;
}) {
  return (
    <section className="border-b border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="max-w-[62ch]">
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
            Explore how {brandName} fits your workflow
          </h2>
          <p className="mt-[var(--space-sm)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
            Inspect practical implementation guides, starter kits, and architecture references built for fast adoption.
          </p>
          <p className="mt-[var(--space-md)] text-[0.875rem] font-semibold text-[var(--color-ink)]">
            See more resources
          </p>
        </div>

        <div className="mt-[var(--space-lg)] grid gap-[var(--space-md)] lg:grid-cols-2">
          {cards.slice(0, 4).map((card, idx) => {
            const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
            const isFeatured = Boolean(card.featured || idx === 0);
            return (
              <button
                key={card.title}
                type="button"
                onClick={onActionFocus}
                className={`group flex items-center gap-[var(--space-md)] rounded-[var(--radius-md)] border p-[var(--space-md)] text-left transition-colors duration-150 ${
                  isFeatured
                    ? "border-[var(--color-accent-border)] bg-[var(--color-accent-soft)]"
                    : "border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-rule-strong)]"
                }`}
              >
                <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-accent)]">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-[var(--font-display)] text-[1rem] font-semibold text-[var(--color-ink)]">
                    {card.title}
                  </p>
                  <p className="mt-1 text-[0.875rem] leading-[1.5] text-[var(--color-ink-muted)]">
                    {card.description}
                  </p>
                </div>
                <ArrowRight
                  className="size-4 shrink-0 text-[var(--color-ink-subtle)] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[var(--color-accent)]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 3. 4-Column Horizontal Baseline Milestone Timeline (layout prompts.md line 79) */
export function MilestoneTimelineSection({
  milestones,
  onActionFocus,
}: {
  milestones: MilestoneSpec[];
  onActionFocus?: () => void;
}) {
  const safeMilestones = milestones.slice(0, 4);
  return (
    <section
      id="timeline"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-[66%] text-center max-md:max-w-full">
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
            Roadmap & Key Milestones
          </h2>
          <p className="mt-[var(--space-sm)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
            Clear quarterly delivery markers designed for teams planning rollouts and integrations.
          </p>
        </div>

        <div className="relative mt-[var(--space-xl)]">
          <div
            aria-hidden="true"
            className="hidden h-px w-full bg-[var(--color-rule-strong)] lg:block"
          />
          <div className="grid gap-[var(--space-lg)] sm:grid-cols-2 lg:grid-cols-4">
            {safeMilestones.map((item) => (
              <article key={item.title} className="relative flex flex-col pt-0 lg:pt-[var(--space-md)]">
                <span
                  aria-hidden="true"
                  className="hidden size-3 -translate-y-1/2 rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-paper)] lg:absolute lg:top-0 lg:left-0 lg:block"
                />
                <div className="inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-surface)] px-2.5 py-1 text-[0.75rem] font-medium tabular-nums text-[var(--color-ink-muted)]">
                  <Calendar className="size-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                  <span>{item.date}</span>
                </div>
                <h3 className="mt-[var(--space-sm)] font-[var(--font-display)] text-[1.0625rem] font-bold text-[var(--color-ink)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 flex-1 text-[0.875rem] leading-[1.55] text-[var(--color-ink-muted)]">
                  {item.description}
                </p>
                {onActionFocus ? (
                  <button
                    type="button"
                    onClick={onActionFocus}
                    className="mt-[var(--space-sm)] inline-flex w-fit items-center gap-1.5 text-[0.8125rem] font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
                  >
                    <span>{item.linkLabel ?? "Read milestone"}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 4. Team Grid Section (layout prompts.md lines 123, 129) */
export function TeamGridSection({
  members,
  brandName,
  onActionFocus,
}: {
  members: TeamMemberSpec[];
  brandName: string;
  onActionFocus?: () => void;
}) {
  return (
    <section
      id="team"
      className="border-b border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-[var(--space-md)] md:flex-row md:items-end">
          <div className="max-w-[54ch]">
            <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
              The people building {brandName}
            </h2>
            <p className="mt-[var(--space-xs)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
              Product engineers, designers, and domain specialists dedicated to reliable execution.
            </p>
          </div>
          {onActionFocus ? (
            <Button variant="outline" onClick={onActionFocus}>
              <span>Join the team</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <div className="mt-[var(--space-xl)] grid gap-[var(--space-lg)] sm:grid-cols-2 lg:grid-cols-4">
          {members.slice(0, 8).map((member) => (
            <article
              key={member.name}
              className="flex flex-col items-center rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-lg)] text-center"
            >
              <div className="flex size-16 items-center justify-center rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] font-[var(--font-display)] text-[1.125rem] font-bold text-[var(--color-accent)]">
                {getInitials(member.name)}
              </div>
              {member.department ? (
                <Badge variant="outline" className="mt-[var(--space-sm)]">
                  {member.department}
                </Badge>
              ) : null}
              <h3 className="mt-[var(--space-sm)] font-[var(--font-display)] text-[1rem] font-medium text-[var(--color-ink)]">
                {member.name}
              </h3>
              <p className="mt-1 text-[0.875rem] text-[var(--color-ink-muted)]">
                {member.role}
              </p>
              {onActionFocus ? (
                <button
                  type="button"
                  onClick={onActionFocus}
                  className="mt-[var(--space-md)] inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--color-ink)] hover:border-[var(--color-accent-border)]"
                >
                  <Mail className="size-3.5 text-[var(--color-ink-muted)]" aria-hidden="true" />
                  <span>Contact</span>
                </button>
              ) : null}
            </article>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 5. Framed 4-Stat Tiles + Trust Row (layout prompts.md line 145) */
export function SocialProofStatsSection({
  metrics,
  partnerNames,
}: {
  metrics: MetricCellSpec[];
  partnerNames?: string[];
}) {
  const safeStats = metrics.slice(0, 4);
  return (
    <section className="px-[var(--gutter)] py-[var(--space-2xl)]">
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)] shadow-[var(--shadow-soft)] lg:p-[var(--space-xl)]">
          <div className="grid gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-4">
            {safeStats.map((stat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div
                  key={stat.label}
                  className="flex flex-col items-center rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--space-md)] py-[var(--space-lg)] text-center"
                >
                  <Icon className="size-5 text-[var(--color-accent)]" aria-hidden="true" />
                  <p className="mt-[var(--space-sm)] font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.03em] tabular-nums text-[var(--color-ink)]">
                    {stat.value}
                    {stat.unit ? (
                      <span className="ml-1 font-[var(--font-mono)] text-[0.875rem] font-medium text-[var(--color-accent)]">
                        {stat.unit}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-[0.875rem] text-[var(--color-ink-muted)]">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>

          {partnerNames && partnerNames.length > 0 ? (
            <div className="mt-[var(--space-xl)] flex flex-wrap items-center gap-[var(--space-md)]">
              <span className="text-[0.8125rem] font-semibold text-[var(--color-ink-muted)]">
                Adopted across:
              </span>
              <div className="flex flex-wrap items-center gap-[var(--space-lg)]">
                {partnerNames.slice(0, 6).map((partner) => (
                  <span
                    key={partner}
                    className="font-[var(--font-display)] text-[0.9375rem] font-semibold text-[var(--color-ink-subtle)]"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 6. Testimonials 3-Card Carousel (layout prompts.md line 186) */
export function TestimonialsCarouselSection({
  items,
}: {
  items: TestimonialSpec[];
}) {
  const [offset, setOffset] = useState(0);
  const safeItems = items.slice(0, 6);
  const visibleCount = Math.min(3, safeItems.length);

  const visibleCards = useMemo(() => {
    if (safeItems.length <= 3) return safeItems;
    return Array.from({ length: visibleCount }, (_, idx) => {
      return safeItems[(offset + idx) % safeItems.length];
    });
  }, [offset, safeItems, visibleCount]);

  if (safeItems.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-[54ch] text-center">
          <div className="mb-[var(--space-sm)] flex justify-center">
            <Badge variant="outline">Customer Feedback</Badge>
          </div>
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
            What teams experience in production
          </h2>
        </div>

        <div className="relative mt-[var(--space-xl)] flex items-center gap-[var(--space-sm)]">
          {safeItems.length > 3 ? (
            <button
              type="button"
              aria-label="Previous testimonials"
              onClick={() =>
                setOffset((prev) => (prev - 1 + safeItems.length) % safeItems.length)
              }
              className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent-border)] sm:inline-flex"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
          ) : null}

          <div className="grid flex-1 gap-[var(--space-lg)] md:grid-cols-3">
            {visibleCards.map((item) => {
              const stars = Math.min(5, Math.max(1, Math.round(item.rating ?? 5)));
              return (
                <article
                  key={`${item.author}-${item.quote.slice(0, 12)}`}
                  className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)] shadow-[var(--shadow-soft)]"
                >
                  <div>
                    <div className="flex items-center gap-1" aria-label={`${stars} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`size-4 ${
                            i < stars
                              ? "fill-[var(--color-accent)] text-[var(--color-accent)]"
                              : "text-[var(--color-rule-strong)]"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    {item.title ? (
                      <h3 className="mt-[var(--space-sm)] font-[var(--font-display)] text-[1rem] font-bold text-[var(--color-ink)]">
                        {item.title}
                      </h3>
                    ) : null}
                    <p className="mt-[var(--space-xs)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
                      {item.quote}
                    </p>
                  </div>

                  <div className="mt-[var(--space-lg)] flex items-center gap-[var(--space-sm)]">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[0.8125rem] font-bold text-[var(--color-accent)]">
                      {getInitials(item.author)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[0.875rem] font-semibold text-[var(--color-ink)]">
                        {item.author}
                      </p>
                      <p className="truncate text-[0.8125rem] text-[var(--color-ink-muted)]">
                        {item.role}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {safeItems.length > 3 ? (
            <button
              type="button"
              aria-label="Next testimonials"
              onClick={() => setOffset((prev) => (prev + 1) % safeItems.length)}
              className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent-border)] sm:inline-flex"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 7. 2-Column Newsletter Split (layout prompts.md line 160) */
export function NewsletterSplitSection({
  spec,
  brandName,
}: {
  spec: NewsletterSpec;
  brandName: string;
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <section
      id="newsletter"
      className="border-b border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="grid items-center gap-[var(--space-2xl)] lg:grid-cols-12">
          <div className="flex flex-col items-start lg:col-span-6">
            <Badge variant="outline">{spec.badge ?? "Product Dispatch"}</Badge>
            <h2 className="mt-[var(--space-sm)] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
              {spec.title}
            </h2>
            <p className="mt-[var(--space-sm)] max-w-[46ch] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
              {spec.subcopy}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="mt-[var(--space-lg)] flex w-full max-w-[440px] flex-col gap-[var(--space-sm)]"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`you@${brandName.toLowerCase().replace(/[^a-z0-9]/g, "") || "company"}.com`}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3.5 py-2.5 text-[0.9375rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
              />
              <Button type="submit" className="w-full justify-center">
                <span>{subscribed ? "Subscribed" : spec.ctaLabel ?? "Subscribe to updates"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </form>

            {spec.benefits && spec.benefits.length > 0 ? (
              <div className="mt-[var(--space-md)] flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-2">
                {spec.benefits.slice(0, 3).map((benefit) => (
                  <span
                    key={benefit}
                    className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-[var(--color-ink-muted)]"
                  >
                    <Check className="size-4 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>{benefit}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-lg)] shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-[var(--space-sm)]">
                <span className="font-[var(--font-mono)] text-[0.75rem] font-medium text-[var(--color-accent)]">
                  {brandName} Issue 14
                </span>
                <span className="text-[0.75rem] tabular-nums text-[var(--color-ink-subtle)]">
                  Monthly Release
                </span>
              </div>
              <div className="mt-[var(--space-md)] space-y-3">
                {[
                  "Architecture changelog & latency benchmarks",
                  "Workflow templates ready for production rollout",
                  "Live engineering office hours & API walkthroughs",
                ].map((line, i) => (
                  <div
                    key={line}
                    className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-surface)] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="size-4 text-[var(--color-accent)]" aria-hidden="true" />
                      <span className="text-[0.875rem] font-medium text-[var(--color-ink)]">
                        {line}
                      </span>
                    </div>
                    <span className="font-[var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--color-ink-subtle)]">
                      0{i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 8. 540px Grouped Bar Chart Widget + Sortable Record Table (layout prompts.md lines 417, 443, 477, 501) */
export function DashboardWidgetGridSection({
  widget,
  mockup,
}: {
  widget: DashboardWidgetSpec;
  mockup: HeroMockupSpec;
}) {
  const [period, setPeriod] = useState<"7d" | "30d" | "90d">("7d");
  const [query, setQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [openMenuIdx, setOpenMenuIdx] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const periodFactor = period === "7d" ? 1 : period === "30d" ? 1.35 : 1.7;
  const chartData = useMemo(
    () =>
      widget.series.map((d) => ({
        day: d.day,
        Primary: Math.round(d.primary * periodFactor),
        Secondary: Math.round(d.secondary * periodFactor),
      })),
    [widget.series, periodFactor]
  );

  const tableRows = useMemo(() => {
    const filtered = mockup.rows.filter(
      (r) =>
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.detail.toLowerCase().includes(query.toLowerCase())
    );
    return [...filtered].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [mockup.rows, query, sortAsc]);

  return (
    <section
      id="dashboard-widgets"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto grid max-w-[1280px] gap-[var(--space-lg)] lg:grid-cols-12">
        {/* Left: 540px Grouped Bar Chart Card (strictly 2 dividers: header & footer) */}
        <div className="flex h-[540px] flex-col rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-soft)] lg:col-span-5 lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <Users className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-[var(--font-display)] text-[1.75rem] font-bold leading-none tabular-nums text-[var(--color-ink)]">
                  {widget.metricValue}
                </p>
                <p className="mt-1 text-[0.8125rem] text-[var(--color-ink-muted)]">
                  {widget.metricLabel}
                </p>
              </div>
            </div>
            <Badge variant="default" className="inline-flex items-center gap-1 tabular-nums">
              <TrendingUp className="size-3.5" aria-hidden="true" />
              <span>{widget.delta}</span>
            </Badge>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
            <span className="text-[var(--color-ink-muted)] tabular-nums">
              {widget.secondaryLeft ?? "Active pipeline: $42,800"}
            </span>
            <span className="font-semibold text-[var(--color-ink)] tabular-nums">
              {widget.secondaryRight ?? "Conversion: 3.4%"}
            </span>
          </div>

          <div className="mt-4 min-h-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={4}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--color-ink-subtle)", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "var(--color-paper-2)" }}
                  contentStyle={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-rule-strong)",
                    borderRadius: "8px",
                    color: "var(--color-ink)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="Primary"
                  fill="var(--color-accent)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="Secondary"
                  fill="var(--color-accent-border)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-4">
            <div className="inline-flex items-center gap-1">
              {(["7d", "30d", "90d"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-3 py-2 text-[0.8125rem] font-medium transition-colors duration-150 ${
                    period === p
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-2)]"
                  }`}
                >
                  <span>Last {p === "7d" ? "7 days" : p === "30d" ? "30 days" : "90 days"}</span>
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-[var(--color-accent)]">
              <span>Detailed report</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Right: Self-contained Data Table (layout prompts.md lines 417-475) */}
        <div className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-soft)] lg:col-span-7 lg:p-6">
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-[260px]">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Filter records"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search records..."
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] py-2 pr-2.5 pl-9 text-[0.875rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-[0.8125rem] font-medium text-[var(--color-ink)]"
                >
                  <ArrowUpDown className="size-3.5 text-[var(--color-ink-muted)]" aria-hidden="true" />
                  <span>Sort</span>
                </button>
                <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-2 text-[0.8125rem] font-medium text-[var(--color-ink-muted)]">
                  <span>Filters</span>
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.875rem]">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[0.75rem] font-semibold text-[var(--color-ink-muted)]">
                    <th className="py-2.5 pr-4 whitespace-nowrap">Record</th>
                    <th className="py-2.5 pr-4 whitespace-nowrap">Scope</th>
                    <th className="py-2.5 pr-4 whitespace-nowrap">Value</th>
                    <th className="py-2.5 pr-2 whitespace-nowrap">Status</th>
                    <th className="py-2.5 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]">
                  {tableRows.map((row, idx) => (
                    <tr key={`${row.name}-${idx}`}>
                      <td className="py-3 pr-4 font-medium whitespace-nowrap text-[var(--color-ink)]">
                        {row.name}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-[var(--color-ink-muted)]">
                        {row.detail}
                      </td>
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap tabular-nums text-[var(--color-ink)]">
                        {row.amount}
                      </td>
                      <td className="py-3 pr-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-[var(--color-ink-muted)]">
                          <span className="size-2 rounded-full bg-[var(--color-accent)]" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="relative py-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Row actions for ${row.name}`}
                          onClick={() => setOpenMenuIdx(openMenuIdx === idx ? null : idx)}
                          className="inline-flex size-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                        >
                          <MoreVertical className="size-4" aria-hidden="true" />
                        </button>
                        {openMenuIdx === idx ? (
                          <div className="absolute right-0 z-20 mt-1 w-40 rounded-[var(--radius-md)] border border-[var(--color-rule-strong)] bg-[var(--color-surface)] p-2 text-left shadow-[var(--shadow-card)]">
                            {["Archive item", "Edit item", "Delete item"].map((action) => (
                              <button
                                key={action}
                                type="button"
                                onClick={() => setOpenMenuIdx(null)}
                                className="block w-full rounded-[var(--radius-sm)] p-2 text-[0.8125rem] font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                              >
                                {action}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-4 text-[0.8125rem] text-[var(--color-ink-muted)]">
            <span className="tabular-nums">
              {tableRows.length} active records
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(1)}
                className="inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-2 text-[0.8125rem] font-medium text-[var(--color-ink)]"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
              </button>
              {[1, 2].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`inline-flex items-center justify-center rounded-[var(--radius-sm)] border px-3 py-2 text-[0.8125rem] font-semibold tabular-nums ${
                    page === n
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage(2)}
                className="inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-2 text-[0.8125rem] font-medium text-[var(--color-ink)]"
              >
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 9. Centered 640px Contact Form OR 1280px 3-Band Contact Directory (layout prompts.md lines 87, 97) */
export function ContactDirectorySection({
  info,
  onActionFocus,
}: {
  info: ContactInfoSpec;
  onActionFocus?: () => void;
}) {
  const [sent, setSent] = useState(false);

  if (info.mode === "directory") {
    return (
      <section
        id="contact"
        className="border-b border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--gutter)] py-[var(--space-2xl)]"
      >
        <ScrollReveal className="mx-auto max-w-[1280px]">
          <div className="max-w-[54ch]">
            <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
              {info.title}
            </h2>
            <p className="mt-[var(--space-sm)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
              {info.subtitle}
            </p>
          </div>

          <div className="mt-[var(--space-xl)] divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
            <div className="grid gap-[var(--space-lg)] py-[var(--space-lg)] md:grid-cols-2">
              <div>
                <p className="text-[0.8125rem] font-semibold text-[var(--color-ink-muted)]">
                  General hello
                </p>
                <p className="mt-1 font-[var(--font-display)] text-[1.125rem] font-medium text-[var(--color-ink)]">
                  {info.generalEmail ?? "hello@company.com"}
                </p>
              </div>
              <div>
                <p className="text-[0.8125rem] font-semibold text-[var(--color-ink-muted)]">
                  Project enquiries
                </p>
                <p className="mt-1 font-[var(--font-display)] text-[1.125rem] font-medium text-[var(--color-ink)]">
                  {info.enquiriesEmail ?? "team@company.com"}
                </p>
              </div>
            </div>

            <div className="grid gap-[var(--space-lg)] py-[var(--space-lg)] md:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-[var(--color-ink-muted)]">
                  <MapPin className="size-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                  <span>Office address</span>
                </p>
                <p className="mt-1 text-[1rem] text-[var(--color-ink)]">
                  {info.address ?? "240 Market Street, Suite 400, San Francisco"}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-[var(--color-ink-muted)]">
                  <Phone className="size-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                  <span>Direct phone</span>
                </p>
                <p className="mt-1 font-[var(--font-mono)] text-[1rem] tabular-nums text-[var(--color-ink)]">
                  {info.phone ?? "+1 (415) 555-0194"}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    );
  }

  return (
    <section
      id="contact"
      className="border-b border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[640px]">
        <div className="text-center">
          <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
            {info.title}
          </h2>
          <p className="mt-[var(--space-xs)] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-muted)]">
            {info.subtitle}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="mt-[var(--space-xl)] space-y-[var(--space-md)]"
        >
          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-[0.875rem] font-medium text-[var(--color-ink)]">
              Work email <span className="text-[var(--color-accent)]">*</span>
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                id="contact-email"
                type="email"
                required
                placeholder="name@company.com"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] py-2.5 pr-3 pl-9 text-[0.9375rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="mb-1.5 block text-[0.875rem] font-medium text-[var(--color-ink)]">
              Subject <span className="text-[var(--color-accent)]">*</span>
            </label>
            <div className="relative">
              <Tag
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--color-ink-subtle)]"
                aria-hidden="true"
              />
              <input
                id="contact-subject"
                type="text"
                required
                placeholder="Tell us how we can help"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] py-2.5 pr-3 pl-9 text-[0.9375rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-[0.875rem] font-medium text-[var(--color-ink)]">
              Message <span className="text-[var(--color-accent)]">*</span>
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              placeholder="Write a brief note..."
              className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] p-3.5 text-[0.9375rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onActionFocus}
              className="flex-1 justify-center"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to overview</span>
            </Button>
            <Button type="submit" className="flex-1 justify-center">
              <span>{sent ? "Request queued" : "Send message"}</span>
              <Send className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </ScrollReveal>
    </section>
  );
}

/* 10. Clean Centered / Multi-Link Footer (layout prompts.md lines 246, 250) */
export function FooterDirectorySection({
  brandName,
  subcopy,
  navItems,
  onActionFocus,
}: {
  brandName: string;
  subcopy: string;
  navItems: string[];
  onActionFocus?: () => void;
}) {
  return (
    <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center text-center">
        <span className="font-[var(--font-display)] text-[1.125rem] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
          {brandName}
        </span>
        <p className="mt-[var(--space-xs)] max-w-[46ch] text-[0.875rem] leading-[1.6] text-[var(--color-ink-muted)]">
          {subcopy}
        </p>

        <nav aria-label="Footer navigation" className="mt-[var(--space-lg)] flex flex-wrap items-center justify-center gap-x-[var(--space-lg)] gap-y-2">
          {navItems.slice(0, 6).map((item) => (
            <button
              key={item}
              type="button"
              onClick={onActionFocus}
              className="text-[0.875rem] font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              {item}
            </button>
          ))}
        </nav>

        <p className="mt-[var(--space-xl)] text-[0.8125rem] tabular-nums text-[var(--color-ink-subtle)]">
          © 2026 {brandName}
        </p>
      </div>
    </footer>
  );
}

/* 11. Three-Column Developer Documentation Site (prompt spec: sidebar + prose/code/callouts + outline) */
export function DocsLayoutSection({
  docs,
  brandName,
}: {
  docs: DocsSpec;
  brandName: string;
}) {
  const [activeId, setActiveId] = useState(docs.sections[0]?.id ?? "intro");
  const [copied, setCopied] = useState(false);
  const activeSection =
    docs.sections.find((s) => s.id === activeId) ?? docs.sections[0];

  if (!activeSection) return null;

  return (
    <section
      id="docs-layout"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1280px]">
        <div className="mb-[var(--space-lg)] flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
          <div className="flex items-center gap-3">
            <Terminal className="size-5 text-[var(--color-accent)]" aria-hidden="true" />
            <h2 className="font-[var(--font-display)] text-[1.25rem] font-bold text-[var(--color-ink)]">
              {brandName} Documentation
            </h2>
          </div>
          <Badge variant="outline" className="font-[var(--font-mono)] tabular-nums">
            {docs.version}
          </Badge>
        </div>

        <div className="grid gap-[var(--space-xl)] lg:grid-cols-12">
          {/* Left Sidebar (240px desktop feel) */}
          <aside className="lg:col-span-3">
            <p className="mb-2 text-[0.75rem] font-semibold text-[var(--color-ink-subtle)]">
              Reference Guides
            </p>
            <nav aria-label="Documentation sections" className="space-y-1">
              {docs.sections.map((sec) => {
                const isActive = sec.id === activeSection.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveId(sec.id);
                      setCopied(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-left text-[0.875rem] font-medium transition-colors duration-150 ${
                      isActive
                        ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                        : "text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    <span className="truncate">{sec.title}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Center Prose + Callout + Code */}
          <article className="min-w-0 lg:col-span-6">
            <h3 className="font-[var(--font-display)] text-[1.75rem] font-bold tracking-[-0.025em] text-[var(--color-ink)]">
              {activeSection.title}
            </h3>
            <p className="mt-3 text-[1rem] leading-[1.75] text-[var(--color-ink-muted)]">
              {activeSection.summary}
            </p>

            {activeSection.calloutText ? (
              <div
                className={`mt-5 flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--color-rule)] border-l-4 p-4 text-[var(--color-ink)] ${
                  activeSection.calloutKind === "warning"
                    ? "border-l-[var(--color-status-warn)] bg-[var(--color-status-warn-soft)]"
                    : activeSection.calloutKind === "danger"
                    ? "border-l-[var(--color-status-danger)] bg-[var(--color-status-danger-soft)]"
                    : "border-l-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                }`}
              >
                {activeSection.calloutKind === "warning" ? (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--color-status-warn)]" aria-hidden="true" />
                ) : activeSection.calloutKind === "danger" ? (
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[var(--color-status-danger)]" aria-hidden="true" />
                ) : (
                  <Info className="mt-0.5 size-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                )}
                <p className="text-[0.875rem] leading-[1.6]">
                  {activeSection.calloutText}
                </p>
              </div>
            ) : null}

            {activeSection.codeSnippet ? (
              <div className="mt-5 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-code-rule)] bg-[var(--color-code-bg)] text-[var(--color-code-ink)]">
                <div className="flex items-center justify-between border-b border-[var(--color-code-rule)] px-4 py-2.5 text-[0.75rem]">
                  <span className="font-[var(--font-mono)] opacity-75">
                    {activeSection.codeTitle ?? "index.ts"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeSection.codeSnippet ?? "");
                      setCopied(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[0.75rem] font-medium opacity-90 hover:opacity-100"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-[var(--font-mono)] text-[0.8125rem] leading-[1.6]">
                  <code>{activeSection.codeSnippet}</code>
                </pre>
              </div>
            ) : null}
          </article>

          {/* Right Outline */}
          <aside className="hidden lg:col-span-3 lg:block">
            <p className="mb-2 text-[0.75rem] font-semibold text-[var(--color-ink-subtle)]">
              On this page
            </p>
            <ul className="space-y-2 border-l border-[var(--color-rule)] pl-3 text-[0.8125rem]">
              {docs.sections.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(sec.id)}
                    className={
                      sec.id === activeSection.id
                        ? "font-semibold text-[var(--color-accent)]"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                    }
                  >
                    {sec.title}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 12. Customer Billing Portal (plan card + usage meters + invoice status icons + payment method) */
export function BillingPortalSection({
  billing,
}: {
  billing: BillingSpec;
}) {
  return (
    <section
      id="billing-portal"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[1024px] space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-[var(--font-display)] text-[1.5rem] font-bold tracking-[-0.025em] text-[var(--color-ink)]">
              Subscription & Billing Overview
            </h2>
            <p className="mt-1 text-[0.875rem] text-[var(--color-ink-muted)]">
              Active plan usage meters, monthly invoice records, and default settlement method.
            </p>
          </div>
          <Badge variant="default" className="tabular-nums">
            {billing.planName} · {billing.planPrice}
          </Badge>
        </div>

        {/* Plan + Usage Meters */}
        <div className="grid gap-6 md:grid-cols-12">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-soft)] md:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-4">
              <div>
                <p className="font-[var(--font-display)] text-[1.125rem] font-bold text-[var(--color-ink)]">
                  {billing.planName} Plan
                </p>
                <p className="mt-0.5 text-[0.8125rem] tabular-nums text-[var(--color-ink-muted)]">
                  Renews {billing.renewalDate}
                </p>
              </div>
              <span className="font-[var(--font-display)] text-[1.5rem] font-bold tabular-nums text-[var(--color-ink)]">
                {billing.planPrice}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {billing.usageMeters.map((meter) => {
                const ratio = meter.limit > 0 ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
                const barColor =
                  ratio >= 95
                    ? "bg-[var(--color-status-danger)]"
                    : ratio >= 80
                    ? "bg-[var(--color-status-warn)]"
                    : "bg-[var(--color-accent)]";
                return (
                  <div key={meter.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[0.875rem]">
                      <span className="font-medium text-[var(--color-ink)]">{meter.label}</span>
                      <span className="font-[var(--font-mono)] text-[0.8125rem] tabular-nums text-[var(--color-ink-muted)]">
                        {meter.used.toLocaleString()} / {meter.limit.toLocaleString()}
                        {meter.unit ? ` ${meter.unit}` : ""}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-paper-2)]">
                      <div
                        className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${barColor}`}
                        style={{ transform: `scaleX(${ratio / 100})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-soft)] md:col-span-5">
            <div>
              <p className="font-[var(--font-display)] text-[1rem] font-semibold text-[var(--color-ink)]">
                Payment Method
              </p>
              <div className="mt-4 flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] p-4">
                <div className="flex items-center gap-3">
                  <CreditCard className="size-5 text-[var(--color-accent)]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.875rem] font-semibold tabular-nums text-[var(--color-ink)]">
                      {billing.cardSummary ?? "Visa ending in 4242"}
                    </p>
                    <p className="text-[0.75rem] tabular-nums text-[var(--color-ink-muted)]">
                      Expires 09/2028
                    </p>
                  </div>
                </div>
                <Badge variant="outline">Default</Badge>
              </div>
            </div>

            <p className="mt-4 text-[0.8125rem] leading-[1.55] text-[var(--color-ink-muted)]">
              All tax receipts and PDF statements are issued automatically on the billing cycle date.
            </p>
          </div>
        </div>

        {/* Invoice History DataTable */}
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-soft)]">
          <table className="w-full border-collapse text-left text-[0.875rem]">
            <thead>
              <tr className="border-b border-[var(--color-rule)] text-[0.75rem] font-semibold text-[var(--color-ink-muted)]">
                <th className="py-2.5 pr-4 whitespace-nowrap">Invoice</th>
                <th className="py-2.5 pr-4 whitespace-nowrap">Billing Date</th>
                <th className="py-2.5 pr-4 whitespace-nowrap">Amount</th>
                <th className="py-2.5 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {billing.invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 pr-4 font-[var(--font-mono)] font-medium whitespace-nowrap text-[var(--color-ink)]">
                    {inv.id}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap tabular-nums text-[var(--color-ink-muted)]">
                    {inv.date}
                  </td>
                  <td className="py-3 pr-4 font-semibold whitespace-nowrap tabular-nums text-[var(--color-ink)]">
                    {inv.amount}
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    {inv.status === "paid" ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-status-ok)]">
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        <span>Paid</span>
                      </span>
                    ) : inv.status === "pending" ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-status-warn)]">
                        <Clock className="size-4" aria-hidden="true" />
                        <span>Pending</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-status-danger)]">
                        <XCircle className="size-4" aria-hidden="true" />
                        <span>Failed</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollReveal>
    </section>
  );
}

/* 13. 4-Step Interactive Onboarding Wizard (animated top bar, aria-live, 3x2 integrations grid) */
export function OnboardingWizardSection({
  onboarding,
  brandName,
}: {
  onboarding: OnboardingSpec;
  brandName: string;
}) {
  const [step, setStep] = useState<number>(1);
  const [workspaceName, setWorkspaceName] = useState(
    onboarding.workspacePlaceholder ?? `${brandName} Workspace`
  );
  const [invites, setInvites] = useState("alex@company.com, sam@company.com");
  const [selectedTools, setSelectedTools] = useState<string[]>(
    onboarding.integrations.slice(0, 2)
  );

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((item) => item !== tool) : [...prev, tool]
    );
  };

  const progressPct = (step / 4) * 100;

  return (
    <section
      id="onboarding-wizard"
      className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal className="mx-auto max-w-[540px]">
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
          <div className="h-1 w-full overflow-hidden bg-[var(--color-paper-2)]">
            <div
              className="h-full w-full origin-left bg-[var(--color-accent)] transition-transform duration-500"
              style={{ transform: `scaleX(${progressPct / 100})` }}
            />
          </div>

          <div className="p-6 sm:p-8">
            <div aria-live="polite" className="text-[0.8125rem] font-medium tabular-nums text-[var(--color-ink-muted)]">
              Step {step} of 4
            </div>
            <h2 className="mt-1 font-[var(--font-display)] text-[1.5rem] font-bold tracking-[-0.025em] text-[var(--color-ink)]">
              {onboarding.title}
            </h2>
            <p className="mt-1.5 text-[0.875rem] leading-[1.6] text-[var(--color-ink-muted)]">
              {onboarding.subtitle}
            </p>

            {step === 1 ? (
              <div className="mt-6">
                <label
                  htmlFor="wizard-workspace"
                  className="mb-1.5 block text-[0.875rem] font-medium text-[var(--color-ink)]"
                >
                  Workspace name
                </label>
                <input
                  id="wizard-workspace"
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2.5 text-[0.9375rem] text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
                />
              </div>
            ) : step === 2 ? (
              <div className="mt-6">
                <label
                  htmlFor="wizard-invites"
                  className="mb-1.5 block text-[0.875rem] font-medium text-[var(--color-ink)]"
                >
                  Invite teammates
                </label>
                <input
                  id="wizard-invites"
                  type="text"
                  value={invites}
                  onChange={(e) => setInvites(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2.5 text-[0.9375rem] text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
                />
              </div>
            ) : step === 3 ? (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {onboarding.integrations.slice(0, 6).map((tool) => {
                  const active = selectedTools.includes(tool);
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleTool(tool)}
                      className={`flex items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2.5 text-left text-[0.8125rem] font-medium transition-colors duration-150 ${
                        active
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-ink)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-muted)]"
                      }`}
                    >
                      <span className="truncate">{tool}</span>
                      <span
                        className={`inline-flex size-4 shrink-0 items-center justify-center rounded ${
                          active
                            ? "bg-[var(--color-accent)] text-white"
                            : "border border-[var(--color-rule-strong)] bg-[var(--color-surface)]"
                        }`}
                      >
                        {active ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 rounded-[var(--radius-sm)] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-4">
                <p className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  Ready to launch {workspaceName || brandName}
                </p>
                <p className="mt-1 text-[0.8125rem] text-[var(--color-ink-muted)]">
                  {selectedTools.length} integrations connected for team configuration.
                </p>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="text-[0.875rem] font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] disabled:opacity-40"
              >
                Back
              </button>
              <Button
                type="button"
                onClick={() => setStep((s) => (s < 4 ? s + 1 : 1))}
              >
                <span>{step < 4 ? "Continue" : "Restart setup"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

