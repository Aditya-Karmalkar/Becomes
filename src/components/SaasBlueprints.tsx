"use client";

import { useEffect, useMemo, useState } from "react";
import { BorderBeam } from "border-beam";
import FluidOrb from "@/components/ui/fluid-orb";
import {
  Announcement,
  AnnouncementTag,
  AnnouncementTitle,
} from "@/components/ui/announcement";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
} from "@/components/ui/comparison";
import { Faq } from "@/components/ui/faq";
import { Input } from "@/components/ui/input";
import { Marquee } from "@/components/ui/marquee";
import {
  ProgressSlider,
  SliderBtn,
  SliderBtnGroup,
  SliderContent,
  SliderWrapper,
} from "@/components/ui/progressive-carousel";
import {
  HeroEntrance,
  ParallaxFrame,
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/ui/scroll-motion";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { Status, StatusIndicator, StatusLabel } from "@/components/ui/status";
import { TiltCard } from "@/components/ui/tilt-card";
import { LiveText } from "./LiveText";
import { ProductArtwork } from "./ProductArtwork";
import {
  BillingPortalSection,
  ContactDirectorySection,
  DashboardWidgetGridSection,
  DocsLayoutSection,
  FeatureGridSection,
  FooterDirectorySection,
  MilestoneTimelineSection,
  NewsletterSplitSection,
  OnboardingWizardSection,
  ResourceCtaGridSection,
  SocialProofStatsSection,
  TeamGridSection,
  TestimonialsCarouselSection,
} from "./LayoutPromptSections";
import {
  BentoObservatorySection,
  BlogIndexSection,
  ClosingBannerSection,
  EventStreamSection,
  MetricsBorderGrid,
  PortalScrollStage,
  ProblemSolutionSection,
  ProcessStepsSection,
} from "./PromptsSections";
import { MiniSparkline, SaasAreaChart } from "./SaasCharts";
import type {
  ComparisonSpec,
  FaqItemSpec,
  FeatureSplitSpec,
  GeneratedSiteSpec,
  HeroMockupSpec,
  PortfolioProjectSpec,
  ProductItemSpec,
  TabItemSpec,
} from "@/lib/siteGenerator";

interface SaasBlueprintsProps {
  spec: GeneratedSiteSpec;
  onActionFocus: () => void;
}

const PRESET_HEX_ACCENTS: Record<string, string> = {
  default: "#e5581c",
  "designprompts-cobalt": "#2e5bff",
  "dark-tech": "#52a8ff",
  "neo-brutal": "#171e19",
  "portal-amber": "#f59e0b",
  "cobalt-sky": "#2563eb",
  "emerald-craft": "#15803d",
  "violet-studio": "#6d28d9",
  "warm-terracotta": "#c2410c",
  "midnight-cobalt": "#3b82f6",
  "ocean-depths": "#2d8b8b",
  "forest-canopy": "#2d4a2b",
  "tech-innovation": "#0066ff",
  "modern-minimalist": "#2563eb",
  "arctic-frost": "#4a6fa5",
  "golden-hour": "#c1666b",
  "botanical-garden": "#4a7c59",
  "sunset-boulevard": "#e76f51",
  "desert-rose": "#b87d6d",
  "midnight-galaxy": "#8b72be",
};

function getAccentHex(themePreset?: string): string {
  if (themePreset && themePreset in PRESET_HEX_ACCENTS) {
    return PRESET_HEX_ACCENTS[themePreset];
  }
  return PRESET_HEX_ACCENTS.default;
}

function getInitials(label: string): string {
  const words = label.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

function EditorialHeadline({
  text,
  editorial = true,
}: {
  text: string;
  editorial?: boolean;
}) {
  const words = text.trim().split(/\s+/);
  if (!editorial || words.length < 3) {
    return <LiveText text={text} />;
  }
  const lead = words.slice(0, -1).join(" ");
  const accentWord = words[words.length - 1];
  return (
    <>
      <LiveText text={`${lead} `} />
      <span
        className="font-normal italic text-[var(--color-accent)]"
        style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
      >
        {accentWord}
      </span>
    </>
  );
}

function formatPrice(price: number): string {
  if (!Number.isFinite(price)) return "$0";
  return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
}

function RegistryMarqueeSection({
  items,
  label,
}: {
  items: string[];
  label?: string;
}) {
  if (!items || items.length === 0) return null;
  return (
    <section
      aria-label={label ?? "Partner showcase"}
      className="border-y border-[var(--color-rule)] bg-[var(--color-paper-2)]/60 py-[var(--space-md)]"
    >
      <div className="mx-auto max-w-[1200px] px-[var(--gutter)]">
        <Marquee pauseOnHover className="[--duration:28s] [--gap:2.5rem]">
          {items.map((name) => (
            <span
              key={name}
              className="font-[var(--font-display)] text-[1rem] font-semibold tracking-[-0.02em] text-[var(--color-ink-muted)]"
            >
              {name}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

function RegistryTabsSection({ tabs }: { tabs: TabItemSpec[] }) {
  if (!tabs || tabs.length === 0) return null;
  return (
    <section
      id="workflow"
      className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal>
        <ProgressSlider activeSlider={tabs[0].id} duration={5600}>
          <SliderBtnGroup className="grid gap-[var(--space-md)] border-b border-[var(--color-rule)] pb-[var(--space-md)] sm:grid-cols-3">
            {tabs.map((tab) => (
              <SliderBtn
                key={tab.id}
                value={tab.id}
                className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)]/75 px-[var(--space-md)] py-[var(--space-sm)] pb-[calc(var(--space-sm)+4px)]"
              >
                <p className="text-[length:var(--text-sm)] font-semibold">{tab.label}</p>
                {tab.metricValue ? (
                  <p className="mt-[2px] font-[var(--font-mono)] text-[0.75rem] tabular-nums text-[var(--color-accent)]">
                    {tab.metricValue}
                  </p>
                ) : null}
              </SliderBtn>
            ))}
          </SliderBtnGroup>

          <SliderContent className="mt-[var(--space-lg)]">
            {tabs.map((tab) => (
              <SliderWrapper key={tab.id} value={tab.id}>
                <div className="grid items-center gap-[var(--space-xl)] rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-xl)] shadow-[var(--shadow-soft)] md:grid-cols-12">
                  <div className={tab.metricValue ? "md:col-span-8" : "md:col-span-12"}>
                    <h3 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-ink)]">
                      <LiveText text={tab.headline} />
                    </h3>
                    <p className="mt-[var(--space-sm)] max-w-[56ch] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
                      <LiveText text={tab.detail} />
                    </p>
                  </div>
                  {tab.metricValue ? (
                    <div className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-[var(--space-lg)] md:col-span-4">
                      {tab.metricLabel ? (
                        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                          {tab.metricLabel}
                        </p>
                      ) : null}
                      <p className="mt-[var(--space-2xs)] font-[var(--font-display)] text-[2rem] font-bold tabular-nums text-[var(--color-accent)]">
                        {tab.metricValue}
                      </p>
                    </div>
                  ) : null}
                </div>
              </SliderWrapper>
            ))}
          </SliderContent>
        </ProgressSlider>
      </ScrollReveal>
    </section>
  );
}

function RegistryComparisonSection({ spec }: { spec: ComparisonSpec }) {
  return (
    <section
      id="compare"
      className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal>
        {spec.title ? (
          <h2 className="mb-[var(--space-lg)] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
            <LiveText text={spec.title} />
          </h2>
        ) : null}
        <Comparison className="h-[320px] bg-[var(--color-surface)] shadow-[var(--shadow-soft)]">
        <ComparisonItem
          position="right"
          className="flex flex-col justify-center bg-[var(--color-paper-2)] p-[var(--space-xl)] md:p-[var(--space-2xl)]"
        >
          <p className="text-[length:var(--text-xs)] font-semibold text-[var(--color-ink-muted)]">
            {spec.leftLabel}
          </p>
          <h3 className="mt-[var(--space-xs)] font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
            {spec.leftTitle}
          </h3>
          <ul className="mt-[var(--space-md)] space-y-[var(--space-xs)] text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
            {spec.leftPoints.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </ComparisonItem>

        <ComparisonItem
          position="left"
          className="flex flex-col justify-center bg-[var(--color-surface)] p-[var(--space-xl)] md:p-[var(--space-2xl)]"
        >
          <div className="ml-auto max-w-[46ch] text-right">
            <p className="text-[length:var(--text-xs)] font-semibold text-[var(--color-accent)]">
              {spec.rightLabel}
            </p>
            <h3 className="mt-[var(--space-xs)] font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
              {spec.rightTitle}
            </h3>
            <ul className="mt-[var(--space-md)] space-y-[var(--space-xs)] text-[length:var(--text-sm)] text-[var(--color-ink)]">
              {spec.rightPoints.map((pt) => (
                <li key={pt}>{pt} ✓</li>
              ))}
            </ul>
          </div>
        </ComparisonItem>

        <ComparisonHandle />
      </Comparison>
      </ScrollReveal>
    </section>
  );
}

function RegistryFaqSection({
  items,
  heading,
}: {
  items: FaqItemSpec[];
  heading: string;
}) {
  if (!items || items.length === 0) return null;
  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
    >
      <ScrollReveal>
        <div className="grid gap-[var(--space-2xl)] lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
              {heading}
            </h2>
            <p className="mt-[var(--space-sm)] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
              Click any question to view concise sizing, policy, or implementation notes.
            </p>
          </div>
          <div className="lg:col-span-7">
            <Faq items={items} />
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

function CodeTerminalWindow({
  mockup,
  isDark,
}: {
  mockup: HeroMockupSpec;
  isDark: boolean;
}) {
  const [lang, setLang] = useState<"typescript" | "python" | "curl">("typescript");
  const [copied, setCopied] = useState(false);

  const snippets = mockup.codeSnippet ?? {
    typescript: `import { Client } from '@sdk/core';\n\nconst client = new Client({ apiKey: process.env.API_KEY });\nconst res = await client.workflows.run({ target: 'production' });`,
    python: `from sdk import Client\n\nclient = Client(api_key="live_...")\nres = client.workflows.run(target="production")`,
    curl: `curl https://api.example.com/v1/workflows \\\n  -H "Authorization: Bearer $API_KEY"`,
  };

  const activeCode = snippets[lang];
  const lines = activeCode.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  return (
    <div
      className={`mx-auto w-full max-w-[880px] overflow-hidden rounded-[var(--radius-lg)] border text-left shadow-[var(--shadow-card)] ${
        isDark
          ? "border-[var(--color-rule-strong)] bg-[var(--color-surface)]"
          : "border-[var(--color-ink)]/15 bg-[var(--color-ink)] text-[var(--color-paper)]"
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-[var(--space-sm)] border-b px-[var(--space-md)] py-[var(--space-sm)] ${
          isDark ? "border-[var(--color-rule)]" : "border-[var(--color-paper)]/15"
        }`}
      >
        <div role="tablist" aria-label="SDK language" className="flex items-center gap-[var(--space-2xs)]">
          {(["typescript", "python", "curl"] as const).map((tab) => {
            const active = lang === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLang(tab)}
                className={`rounded-[6px] px-[var(--space-sm)] py-[var(--space-3xs)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                  active
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : isDark
                    ? "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                    : "text-[var(--color-paper)]/70 hover:text-[var(--color-paper)]"
                }`}
              >
                {tab === "typescript" ? "TypeScript" : tab === "python" ? "Python" : "cURL"}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex h-8 items-center rounded-[6px] border px-[var(--space-sm)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
            isDark
              ? "border-[var(--color-rule-strong)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              : "border-[var(--color-paper)]/20 text-[var(--color-paper)]/80 hover:text-[var(--color-paper)]"
          }`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <pre className="overflow-x-auto p-[var(--space-lg)] font-[var(--font-mono)] text-[0.875rem] leading-[1.65]">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="block">
              <span
                aria-hidden="true"
                className="mr-[var(--space-md)] inline-block w-5 select-none text-right opacity-40"
              >
                {i + 1}
              </span>
              <span className={line.trim().startsWith("//") || line.trim().startsWith("#") ? "opacity-55" : ""}>
                {line || " "}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function HeroProductWindow({ mockup }: { mockup: HeroMockupSpec }) {
  const [activeNav, setActiveNav] = useState(0);
  const [search, setSearch] = useState("");

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mockup.rows;
    return mockup.rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [mockup.rows, search]);

  return (
    <div className="mx-auto w-full max-w-[1120px] overflow-hidden rounded-[20px] border border-[var(--color-rule-strong)]/80 bg-[var(--color-surface)] text-left shadow-[var(--shadow-card)]">
      {/* Crisp Browser Window Chrome (TaskGo / FlowBase / Fuji style) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[var(--color-rule-strong)]" />
          <span className="size-2.5 rounded-full bg-[var(--color-rule-strong)]" />
          <span className="size-2.5 rounded-full bg-[var(--color-rule-strong)]" />
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3 py-1 text-[0.75rem] font-medium text-[var(--color-ink-muted)]">
          <span className="size-1.5 rounded-full bg-[var(--color-accent)]" />
          <span>{mockup.title}</span>
        </div>
        <div className="hidden items-center -space-x-1.5 sm:flex" aria-hidden="true">
          {mockup.rows.slice(0, 3).map((r) => (
            <span
              key={r.name}
              className="inline-flex size-6 items-center justify-center rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-accent-soft)] text-[0.625rem] font-bold text-[var(--color-accent)]"
            >
              {getInitials(r.name)}
            </span>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-12">
        <aside className="flex flex-col justify-between border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] p-[var(--space-md)] md:col-span-3 md:border-r md:border-b-0">
          <div>
            <p className="px-[var(--space-sm)] pb-[var(--space-sm)] text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
              <LiveText text={mockup.title} />
            </p>
            <div className="space-y-[var(--space-3xs)]">
              {mockup.sidebarItems.map((item, idx) => {
                const isActive = idx === activeNav;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveNav(idx)}
                    className={`flex w-full items-center justify-between rounded-[var(--radius-sm)] px-[var(--space-sm)] py-[var(--space-xs)] text-left text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                      isActive
                        ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    <span>{item}</span>
                    {idx === 0 ? (
                      <span className="size-1.5 rounded-full bg-[var(--color-accent)]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-[var(--space-xl)] border-t border-[var(--color-rule)] pt-[var(--space-sm)]">
            <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
              View: {mockup.sidebarItems[activeNav] ?? mockup.sidebarItems[0]}
            </p>
          </div>
        </aside>

        <div className="p-[var(--space-lg)] md:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] border-b border-[var(--color-rule)] pb-[var(--space-md)]">
            <h2 className="text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
              {mockup.sidebarItems[activeNav] ?? mockup.title}
            </h2>
            <div className="flex items-center gap-[var(--space-xs)]">
              <label htmlFor="hero-mockup-search" className="sr-only">
                Filter table
              </label>
              <Input
                id="hero-mockup-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter records…"
                className="h-8 w-44 bg-[var(--color-paper)]"
              />
            </div>
          </div>

          <div className="mt-[var(--space-md)] grid gap-[var(--space-md)] sm:grid-cols-3">
            {mockup.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-md)]"
              >
                <div className="flex items-center justify-between gap-[var(--space-xs)]">
                  <span className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                    {m.label}
                  </span>
                  <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-accent)]">
                    {m.delta}
                  </span>
                </div>
                <p className="mt-[var(--space-xs)] font-[var(--font-display)] text-[1.5rem] font-bold tabular-nums text-[var(--color-ink)]">
                  <LiveText text={m.value} />
                </p>
              </div>
            ))}
          </div>

          <div className="mt-[var(--space-md)] grid gap-[var(--space-md)] lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-md)] lg:col-span-5">
              <div className="flex items-center justify-between">
                <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                  Weekly activity
                </p>
                <span className="font-[var(--font-mono)] text-[0.75rem] font-semibold tabular-nums text-[var(--color-accent)]">
                  {mockup.metrics[0]?.delta ?? "+14%"}
                </span>
              </div>
              <div className="mt-4 flex h-[120px] items-end justify-between gap-2 pt-3">
                {(mockup.chartSeries ?? [36, 54, 48, 76, 62, 88, 70, 94])
                  .slice(0, 8)
                  .map((val, idx, arr) => {
                    const max = Math.max(...arr, 1);
                    const pct = Math.max(18, Math.round((val / max) * 100));
                    const isPeak = val === max;
                    return (
                      <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                        <div
                          className={`w-full rounded-t-[5px] ${
                            isPeak ? "bg-[var(--color-accent)]" : "bg-[var(--color-accent-soft)]"
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                        <span className="font-[var(--font-mono)] text-[0.625rem] tabular-nums text-[var(--color-ink-subtle)]">
                          {["M", "T", "W", "T", "F", "S", "S", "N"][idx]}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-rule)] lg:col-span-7">
              <div className="divide-y divide-[var(--color-rule)]">
                {filteredRows.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-[var(--space-sm)] px-[var(--space-md)] py-[var(--space-sm)] text-[length:var(--text-sm)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--color-ink)]">
                        <LiveText text={row.name} />
                      </p>
                      <p className="truncate text-[var(--color-ink-muted)]">
                        {row.detail}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-[var(--space-sm)]">
                      <span className="font-medium tabular-nums text-[var(--color-ink)]">
                        {row.amount}
                      </span>
                      <Badge variant="default">{row.status}</Badge>
                    </div>
                  </div>
                ))}
                {filteredRows.length === 0 ? (
                  <div className="flex items-center justify-between p-[var(--space-md)] text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                    <span>No records match &ldquo;{search}&rdquo;.</span>
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="font-medium text-[var(--color-accent)] underline"
                    >
                      Clear
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InteractiveFeatureWidget({ feature }: { feature: FeatureSplitSpec }) {
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  const toggleItem = (id: string, current: string) => {
    setStatuses((prev) => ({
      ...prev,
      [id]: current === "Approved" || current === "Done" ? "Pending" : "Approved",
    }));
  };

  if (feature.widgetKind === "chart") {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)] shadow-[var(--shadow-soft)]">
        <div className="mb-[var(--space-md)] flex items-center justify-between">
          <p className="font-semibold text-[var(--color-ink)]">{feature.widgetTitle}</p>
          <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-accent)]">
            Live
          </span>
        </div>
        <SaasAreaChart data={[24, 38, 42, 51, 48, 66, 74, 89]} height={150} />
        <div className="mt-[var(--space-md)] divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
          {feature.widgetItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-[var(--space-sm)] text-[length:var(--text-sm)]"
            >
              <span className="font-medium text-[var(--color-ink)]">{item.label}</span>
              <div className="flex items-center gap-[var(--space-md)]">
                <span className="tabular-nums text-[var(--color-ink)]">{item.value}</span>
                <span className="text-[var(--color-accent)]">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)] shadow-[var(--shadow-soft)]">
      <div className="mb-[var(--space-md)] flex items-center justify-between border-b border-[var(--color-rule)] pb-[var(--space-sm)]">
        <p className="font-semibold text-[var(--color-ink)]">{feature.widgetTitle}</p>
        <span className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
          Click to update
        </span>
      </div>
      <div className="divide-y divide-[var(--color-rule)]">
        {feature.widgetItems.map((item) => {
          const currStatus = statuses[item.id] ?? item.status;
          const isDone = currStatus === "Approved" || currStatus === "Auto-approved" || currStatus === "Done";
          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] py-[var(--space-md)]"
            >
              <div>
                <p className="font-medium text-[var(--color-ink)]">
                  <LiveText text={item.label} />
                </p>
                <p className="text-[length:var(--text-sm)] tabular-nums text-[var(--color-ink-muted)]">
                  {item.value}
                </p>
              </div>
              <button
                type="button"
                aria-pressed={isDone}
                onClick={() => toggleItem(item.id, currStatus)}
                className={`inline-flex h-8 items-center rounded-[var(--radius-pill)] px-[var(--space-sm)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                  isDone
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "border border-[var(--color-rule-strong)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                }`}
              >
                {currStatus}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SaasWorkspaceShell({
  spec,
  onActionFocus,
}: {
  spec: GeneratedSiteSpec;
  onActionFocus: () => void;
}) {
  const [search, setSearch] = useState("");
  const [activeRowIdx, setActiveRowIdx] = useState(0);
  const [rowStatus, setRowStatus] = useState<Record<string, string>>({});
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");

  const rows = spec.heroMockup.rows;
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const activeRow = filteredRows[activeRowIdx] ?? filteredRows[0] ?? rows[0];
  const baseSeries = useMemo(
    () => spec.heroMockup.chartSeries ?? [32, 41, 38, 54, 49, 67, 74, 86],
    [spec.heroMockup.chartSeries]
  );
  const scaledSeries = useMemo(() => {
    const mult = range === "7d" ? 0.85 : range === "90d" ? 1.2 : 1;
    return baseSeries.map((v) => Math.round(v * mult));
  }, [baseSeries, range]);

  const toggleRowStatus = (name: string, current: string) => {
    setRowStatus((prev) => ({
      ...prev,
      [name]: current === "Completed" ? "Active" : "Completed",
    }));
  };

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[var(--space-xl)] px-[var(--gutter)] pt-[var(--space-xl)] pb-32">
      {/* App Workspace Header */}
      <div className="flex flex-wrap items-end justify-between gap-[var(--space-md)] border-b border-[var(--color-rule)] pb-[var(--space-lg)]">
        <div>
          <h1 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
            <LiveText text={spec.headline} />
          </h1>
          <p className="mt-[var(--space-2xs)] max-w-[54ch] text-[length:var(--text-md)] text-[var(--color-ink-muted)]">
            <LiveText text={spec.subcopy} />
          </p>
        </div>
        <Button size="pill" onClick={onActionFocus}>
          <LiveText text={spec.primaryCta} />
        </Button>
      </div>

      {/* Tinted Observatory KPI Band */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-[var(--space-lg)]">
        <div className="grid gap-[var(--space-md)] sm:grid-cols-3">
          {spec.heroMockup.metrics.map((m, idx) => (
            <div
              key={m.label}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-md)] shadow-[var(--shadow-soft)]"
            >
              <div className="flex items-center justify-between gap-[var(--space-xs)]">
                <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-muted)]">
                  {m.label}
                </span>
                <Badge variant="default">{m.delta}</Badge>
              </div>
              <div className="mt-[var(--space-sm)] flex items-end justify-between gap-[var(--space-xs)]">
                <p className="font-[var(--font-display)] text-[1.875rem] font-bold leading-none tabular-nums text-[var(--color-ink)]">
                  {/^\$?[\d,]+(\.\d+)?%?$/.test(m.value.trim()) ? (
                    <AnimatedCounter
                      value={Number(m.value.replace(/[^0-9.]/g, "")) || 0}
                      prefix={m.value.trim().startsWith("$") ? "$" : undefined}
                      suffix={m.value.trim().endsWith("%") ? "%" : undefined}
                    />
                  ) : (
                    <LiveText text={m.value} />
                  )}
                </p>
                <MiniSparkline seed={idx + 3} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics + Checklist Split */}
      <div className="grid gap-[var(--space-md)] lg:grid-cols-12">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-lg)] shadow-[var(--shadow-soft)] lg:col-span-7">
          <div className="mb-[var(--space-md)] flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
            <h2 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
              <LiveText text={spec.heroMockup.title} />
            </h2>
            <div
              role="tablist"
              aria-label="Timeframe"
              className="inline-flex rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-3xs)]"
            >
              {(["7d", "30d", "90d"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={range === r}
                  onClick={() => setRange(r)}
                  className={`rounded-[6px] px-[var(--space-xs)] py-[var(--space-3xs)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                    range === r
                      ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                      : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <SaasAreaChart data={scaledSeries} height={175} />
        </div>

        <div className="lg:col-span-5">
          {spec.features[0] ? (
            <InteractiveFeatureWidget feature={spec.features[0]} />
          ) : null}
        </div>
      </div>

      {/* Searchable Master-Detail Workspace */}
      <div className="grid gap-[var(--space-md)] lg:grid-cols-12">
        <div className="flex flex-col gap-[var(--space-sm)] lg:col-span-5">
          <div className="flex items-center justify-between gap-[var(--space-sm)]">
            <h2 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
              Records
            </h2>
            <Input
              type="search"
              aria-label="Filter workspace records"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveRowIdx(0);
              }}
              placeholder="Search…"
              className="h-8 w-44"
            />
          </div>

          <div className="flex flex-col gap-[var(--space-xs)]">
            {filteredRows.map((row, idx) => {
              const isCurrent = activeRow?.name === row.name;
              const status = rowStatus[row.name] ?? row.status;
              return (
                <button
                  key={row.name}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => setActiveRowIdx(idx)}
                  className={`flex w-full items-center justify-between gap-[var(--space-sm)] rounded-[var(--radius-md)] border px-[var(--space-md)] py-[var(--space-sm)] text-left transition-colors duration-[var(--dur-micro)] ${
                    isCurrent
                      ? "border-[var(--color-accent)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)]"
                      : "border-[var(--color-rule)] bg-[var(--color-surface)]/70 hover:border-[var(--color-rule-strong)]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-[var(--space-sm)]">
                    <span
                      aria-hidden="true"
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[length:var(--text-sm)] font-semibold ${
                        isCurrent
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper-2)] text-[var(--color-ink)]"
                      }`}
                    >
                      {getInitials(row.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
                        <LiveText text={row.name} />
                      </p>
                      <p className="truncate text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                        {row.detail}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{status}</Badge>
                </button>
              );
            })}
            {filteredRows.length === 0 ? (
              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-md)]">
                <span className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                  No matching records.
                </span>
                <Button variant="outline" size="sm" onClick={() => setSearch("")}>
                  Clear
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {activeRow ? (
          <div className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] p-[var(--space-xl)] shadow-[var(--shadow-soft)] lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] border-b border-[var(--color-rule)] pb-[var(--space-md)]">
                <div>
                  <Badge variant="default">
                    {rowStatus[activeRow.name] ?? activeRow.status}
                  </Badge>
                  <h3 className="mt-[var(--space-xs)] font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
                    <LiveText text={activeRow.name} />
                  </h3>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toggleRowStatus(
                      activeRow.name,
                      rowStatus[activeRow.name] ?? activeRow.status
                    )
                  }
                >
                  {(rowStatus[activeRow.name] ?? activeRow.status) === "Completed"
                    ? "Reopen"
                    : "Mark complete"}
                </Button>
              </div>

              <div className="mt-[var(--space-lg)] grid gap-[var(--space-md)] sm:grid-cols-2">
                <div className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-md)]">
                  <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                    Value
                  </p>
                  <p className="mt-[var(--space-2xs)] font-[var(--font-display)] text-[1.5rem] font-bold tabular-nums text-[var(--color-ink)]">
                    {activeRow.amount}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-[var(--space-md)]">
                  <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                    Scope
                  </p>
                  <p className="mt-[var(--space-2xs)] text-[length:var(--text-md)] font-medium text-[var(--color-ink)]">
                    {activeRow.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function EditorialPortfolio({
  spec,
  onActionFocus,
}: {
  spec: GeneratedSiteSpec;
  onActionFocus: () => void;
}) {
  const projects: PortfolioProjectSpec[] =
    spec.projects && spec.projects.length > 0
      ? spec.projects
      : [
          {
            id: "pr1",
            title: "Selected Editorial Monograph",
            client: "Independent Press",
            year: "2026",
            discipline: "Typography & Web",
            summary:
              "Bespoke reading environment prioritizing line measure, subtle motion, and high-contrast ink.",
            outcome: "Published and maintained in production",
          },
          {
            id: "pr2",
            title: "Product Systems Architecture",
            client: "Studio Partner",
            year: "2025",
            discipline: "Design System",
            summary:
              "Unified multi-platform token architecture across marketing and workspace views.",
            outcome: "Adopted across 4 product surfaces",
          },
        ];

  const [selectedId, setSelectedId] = useState(projects[0].id);
  const activeProject =
    projects.find((p) => p.id === selectedId) ?? projects[0];
  const accentHex = getAccentHex(spec.themePreset);

  return (
    <div className="flex flex-col">
      {/* Editorial Hero with Optional Rare UI FluidOrb Accent */}
      <section className="border-b border-[var(--color-rule)] px-[var(--gutter)] pt-[var(--space-3xl)] pb-[var(--space-2xl)]">
        <div className="mx-auto grid max-w-[1200px] items-center gap-[var(--space-2xl)] lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="max-w-[15ch] font-[var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--color-ink)]">
              <LiveText text={spec.headline} />
            </h1>
            <p className="mt-[var(--space-lg)] max-w-[46ch] text-[length:var(--text-lead)] leading-[1.55] text-[var(--color-ink-muted)]">
              <LiveText text={spec.subcopy} />
            </p>
            <div className="mt-[var(--space-xl)]">
              <Button size="lg" onClick={onActionFocus}>
                <LiveText text={spec.primaryCta} />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-4">
            {spec.heroVisual === "fluid-orb" ? (
              <FluidOrb size={240} color={accentHex} />
            ) : (
              <div className="w-full border-l border-[var(--color-rule)] pl-[var(--space-lg)]">
                {spec.heroMockup.metrics.map((m) => (
                  <div key={m.label} className="py-[var(--space-sm)]">
                    <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                      {m.label}
                    </p>
                    <p className="font-[var(--font-display)] text-[1.375rem] font-semibold text-[var(--color-ink)]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Commission Split (7/5) + Hairline Project Index */}
      <section className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-3xl)]">
        <div className="grid gap-[var(--space-2xl)] lg:grid-cols-12">
          {/* Active Project Detail Canvas */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-[var(--space-xl)] lg:col-span-6">
            <div className="flex items-center justify-between gap-[var(--space-sm)]">
              <Badge variant="outline">{activeProject.discipline}</Badge>
              <span className="font-[var(--font-mono)] text-[length:var(--text-sm)] tabular-nums text-[var(--color-ink-muted)]">
                {activeProject.year}
              </span>
            </div>
            <h2 className="mt-[var(--space-lg)] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)]">
              <LiveText text={activeProject.title} />
            </h2>
            <p className="mt-[var(--space-xs)] text-[length:var(--text-sm)] font-medium text-[var(--color-accent)]">
              {activeProject.client}
            </p>
            <p className="mt-[var(--space-md)] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
              <LiveText text={activeProject.summary} />
            </p>
            <p className="mt-[var(--space-lg)] border-t border-[var(--color-rule)] pt-[var(--space-md)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
              {activeProject.outcome}
            </p>
          </div>

          {/* Hairline-Divided Commission Index */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h2 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
                Commission index
              </h2>
              <div className="mt-[var(--space-md)] divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                {projects.map((proj) => {
                  const isActive = proj.id === activeProject.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedId(proj.id)}
                      className={`grid w-full grid-cols-12 items-baseline gap-[var(--space-sm)] py-[var(--space-md)] text-left transition-colors duration-[var(--dur-micro)] ${
                        isActive
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                      }`}
                    >
                      <span className="col-span-6 font-medium">
                        <LiveText text={proj.title} />
                      </span>
                      <span className="col-span-4 text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                        {proj.discipline}
                      </span>
                      <span className="col-span-2 text-right font-[var(--font-mono)] text-[length:var(--text-sm)] tabular-nums text-[var(--color-ink-muted)]">
                        {proj.year}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Contrast Band */}
      {spec.partnerNames && spec.partnerNames.length > 0 ? (
        <RegistryMarqueeSection items={spec.partnerNames} />
      ) : null}

      {spec.comparisonSpec ? (
        <RegistryComparisonSection spec={spec.comparisonSpec} />
      ) : null}

      {spec.tabItems && spec.tabItems.length > 0 ? (
        <RegistryTabsSection tabs={spec.tabItems} />
      ) : null}

      {spec.faqItems && spec.faqItems.length > 0 ? (
        <RegistryFaqSection items={spec.faqItems} heading="Questions answered" />
      ) : null}

      {spec.contrastBand ? (
        <section className="border-y border-[var(--color-rule)] bg-[var(--color-ink)] px-[var(--gutter)] py-[var(--space-2xl)] text-[var(--color-paper)]">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="max-w-[24ch] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08]">
              <LiveText text={spec.contrastBand.headline} />
            </h2>
            <div className="mt-[var(--space-xl)] grid gap-[var(--space-xl)] border-t border-[var(--color-paper)]/15 pt-[var(--space-xl)] md:grid-cols-3">
              {spec.contrastBand.pillars.map((pillar) => (
                <div key={pillar.title}>
                  <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="mt-[var(--space-xs)] text-[length:var(--text-sm)] leading-[1.6] opacity-80">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Colophon Footer */}
      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-[var(--gutter)] pt-[var(--space-xl)] pb-32">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-[var(--space-md)]">
          <p className="font-[var(--font-display)] text-[1.125rem] font-semibold text-[var(--color-ink)]">
            <LiveText text={spec.brandName} />
          </p>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
            {spec.subcopy}
          </p>
        </div>
      </footer>
    </div>
  );
}

function EcommerceStorefront({
  spec,
  onActionFocus,
}: {
  spec: GeneratedSiteSpec;
  onActionFocus: () => void;
}) {
  const products: ProductItemSpec[] = useMemo(
    () =>
      spec.products && spec.products.length > 0
        ? spec.products
        : [
            {
              id: "p1",
              name: "Featured Starter Item",
              category: "Featured",
              price: 38,
              badge: "Popular",
              description: "Thoughtfully designed everyday essential built with durable materials.",
            },
            {
              id: "p2",
              name: "Signature Edition",
              category: "Collection",
              price: 48,
              badge: "New",
              description: "Crafted for daily comfort and lasting value.",
            },
            {
              id: "p3",
              name: "Gift Set Bundle",
              category: "Gifts",
              price: 64,
              badge: "Best value",
              description: "Curated multi-piece bundle packaged ready to gift.",
            },
          ],
    [spec.products]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["All", ...unique];
  }, [products]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [bag, setBag] = useState<Record<string, number>>({});
  const [bagOpen, setBagOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = activeCategory === "All" || p.category === activeCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCategory, products, search]);

  const totalCount = Object.values(bag).reduce((sum, qty) => sum + qty, 0);
  const totalPrice = products.reduce(
    (sum, p) => sum + (bag[p.id] ?? 0) * p.price,
    0
  );

  const addToBag = (id: string) => {
    setBag((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setBagOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setBag((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const storeSections = [
    { id: "store-hero", label: "Showcase" },
    { id: "catalog", label: "Catalog" },
    ...(spec.tabItems && spec.tabItems.length > 0 ? [{ id: "workflow", label: "Materials" }] : []),
    ...(spec.faqItems && spec.faqItems.length > 0 ? [{ id: "faq", label: "FAQ" }] : []),
  ];

  return (
    <div className="flex flex-col">
      <ScrollProgressBar />
      <ScrollProgress sections={storeSections} />
      <section
        id="store-hero"
        className="relative overflow-hidden border-b border-[var(--color-rule)] px-[var(--gutter)] pt-[var(--space-2xl)] pb-[var(--space-2xl)]"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 85% 20%, var(--color-accent-soft) 0%, transparent 72%)",
        }}
      >
        <div className="relative z-10 mx-auto grid max-w-[1200px] items-center gap-[var(--space-2xl)] lg:grid-cols-12">
          <HeroEntrance className="lg:col-span-6">
            {spec.announcementSpec ? (
              <div className="mb-[var(--space-md)]">
                <Announcement themed>
                  <AnnouncementTag>{spec.announcementSpec.tag}</AnnouncementTag>
                  <AnnouncementTitle>{spec.announcementSpec.title}</AnnouncementTitle>
                </Announcement>
              </div>
            ) : null}
            <h1 className="max-w-[16ch] font-[var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.03] tracking-[-0.035em] text-[var(--color-ink)]">
              <LiveText text={spec.headline} />
            </h1>
            <p className="mt-[var(--space-md)] max-w-[46ch] text-[length:var(--text-lead)] leading-[1.55] text-[var(--color-ink-muted)]">
              <LiveText text={spec.subcopy} />
            </p>
            <div className="mt-[var(--space-lg)] flex flex-wrap items-center gap-[var(--space-sm)]">
              <Button asChild size="pill">
                <a href="#catalog">
                  <LiveText text={spec.primaryCta} />
                </a>
              </Button>
              <Button
                variant="outline"
                size="pill"
                onClick={() => setBagOpen((v) => !v)}
              >
                Bag ({totalCount})
              </Button>
            </div>
            {spec.heroMockup.metrics.length > 0 ? (
              <dl className="mt-[var(--space-xl)] flex flex-wrap gap-x-[var(--space-xl)] gap-y-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
                {spec.heroMockup.metrics
                  .filter(
                    (m) =>
                      !/orders?\s*shipped|avg\.?\s*rating|4\.9\/5|revenue/i.test(
                        `${m.label} ${m.value}`
                      )
                  )
                  .slice(0, 2)
                  .map((m) => (
                    <div key={m.label}>
                      <dt className="text-[length:var(--text-xs)] text-[var(--color-ink-muted)]">
                        {m.label}
                      </dt>
                      <dd className="mt-[2px] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                        {m.value}
                      </dd>
                    </div>
                  ))}
              </dl>
            ) : null}
          </HeroEntrance>

          <div className="lg:col-span-6">
            {products[0] ? (
              <TiltCard max={5} glare={false}>
                <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)]">
                  <div className="aspect-[4/3] w-full bg-[var(--color-paper-2)]">
                    <ProductArtwork
                      title={products[0].name}
                      category={products[0].category}
                      imagePrompt={spec.heroVisualPrompt ?? products[0].imagePrompt}
                      index={0}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] border-t border-[var(--color-rule)] px-[var(--space-lg)] py-[var(--space-md)]">
                    <div>
                      <p className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
                        {products[0].name}
                      </p>
                      <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                        {products[0].category}
                      </p>
                    </div>
                    <div className="flex items-center gap-[var(--space-md)]">
                      <span className="font-[var(--font-display)] text-[1.125rem] font-bold tabular-nums text-[var(--color-ink)]">
                        {formatPrice(products[0].price)}
                      </span>
                      <Button size="sm" onClick={() => addToBag(products[0].id)}>
                        Quick add
                      </Button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            ) : null}
          </div>
        </div>
      </section>

      {bagOpen ? (
        <section className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] px-[var(--gutter)] py-[var(--space-lg)]">
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
              <h2 className="font-[var(--font-display)] text-[length:var(--text-title)] font-bold text-[var(--color-ink)]">
                Your shopping bag ({totalCount})
              </h2>
              <div className="flex items-center gap-[var(--space-md)]">
                <span className="font-[var(--font-display)] text-[1.25rem] font-bold tabular-nums text-[var(--color-ink)]">
                  Total: {formatPrice(totalPrice)}
                </span>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-muted)] underline"
                >
                  Close bag
                </button>
              </div>
            </div>

            {totalCount === 0 ? (
              <p className="mt-[var(--space-sm)] text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                Your bag is empty. Add any item from the collection below.
              </p>
            ) : (
              <div className="mt-[var(--space-md)] divide-y divide-[var(--color-rule)] rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-surface)]">
                {products
                  .filter((p) => (bag[p.id] ?? 0) > 0)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] px-[var(--space-md)] py-[var(--space-sm)]"
                    >
                      <div>
                        <p className="font-semibold text-[var(--color-ink)]">{p.name}</p>
                        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
                          {formatPrice(p.price)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-[var(--space-xs)]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${p.name}`}
                          onClick={() => updateQty(p.id, -1)}
                          className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] font-semibold"
                        >
                          -
                        </button>
                        <span className="w-6 text-center tabular-nums font-medium">
                          {bag[p.id]}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${p.name}`}
                          onClick={() => updateQty(p.id, 1)}
                          className="flex size-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] font-semibold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      <section
        id="catalog"
        className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-2xl)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-[var(--space-md)] border-b border-[var(--color-rule)] pb-[var(--space-md)]">
          <div
            role="tablist"
            aria-label="Shop by category"
            className="flex flex-wrap items-center gap-[var(--space-xs)]"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-[var(--radius-pill)] px-[var(--space-md)] py-[var(--space-2xs)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                    isActive
                      ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                      : "bg-[var(--color-paper-2)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-[var(--space-xs)]">
            <label htmlFor="store-search" className="sr-only">
              Search products
            </label>
            <Input
              id="store-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="h-9 w-56 rounded-[var(--radius-pill)]"
            />
          </div>
        </div>

        <div className="mt-[var(--space-xl)] flex flex-col gap-[var(--space-xl)]">
          {filteredProducts[0] ? (
            <ScrollReveal>
              <article className="grid overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] lg:grid-cols-12">
              <div className="min-h-[280px] bg-[var(--color-paper-2)] lg:col-span-7">
                <ProductArtwork
                  title={filteredProducts[0].name}
                  category={filteredProducts[0].category}
                  imagePrompt={filteredProducts[0].imagePrompt}
                  index={1}
                />
              </div>
              <div className="flex flex-col justify-between p-[var(--space-xl)] lg:col-span-5">
                <div>
                  <p className="text-[length:var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                    {filteredProducts[0].category}
                    {filteredProducts[0].badge ? (
                      <span className="text-[var(--color-accent)]"> · {filteredProducts[0].badge}</span>
                    ) : null}
                  </p>
                  <div className="mt-[var(--space-xs)] flex items-baseline justify-between gap-[var(--space-sm)]">
                    <h3 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.1] text-[var(--color-ink)]">
                      <LiveText text={filteredProducts[0].name} />
                    </h3>
                    <span className="font-[var(--font-display)] text-[1.5rem] font-bold tabular-nums text-[var(--color-ink)]">
                      {formatPrice(filteredProducts[0].price)}
                    </span>
                  </div>
                  <p className="mt-[var(--space-md)] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
                    <LiveText text={filteredProducts[0].description} />
                  </p>
                </div>
                <div className="mt-[var(--space-lg)]">
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => addToBag(filteredProducts[0].id)}
                  >
                    Add to bag
                  </Button>
                </div>
              </div>
            </article>
            </ScrollReveal>
          ) : null}

          {filteredProducts.length > 1 ? (
            <div className="grid gap-x-[var(--space-2xl)] gap-y-[var(--space-xl)] border-t border-[var(--color-rule)] pt-[var(--space-xl)] md:grid-cols-2">
              {filteredProducts.slice(1).map((product, idx, list) => {
                const isOrphanLast = list.length % 2 === 1 && idx === list.length - 1;
                return (
                  <ScrollReveal key={product.id} delay={(idx % 2) * 0.07} className={isOrphanLast ? "md:col-span-2" : undefined}>
                  <article
                    className={`flex gap-[var(--space-md)] border-b border-[var(--color-rule)] pb-[var(--space-lg)] transition-colors duration-[var(--dur-micro)] hover:border-[var(--color-rule-strong)] ${
                      isOrphanLast ? "md:items-center md:justify-between" : "flex-col sm:flex-row"
                    }`}
                  >
                    <div
                      className={`shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] ${
                        isOrphanLast ? "h-28 w-36" : "h-24 w-24"
                      }`}
                    >
                      <ProductArtwork
                        title={product.name}
                        category={product.category}
                        compact
                        index={idx + 2}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[length:var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                          {product.category}
                          {product.badge ? (
                            <span className="text-[var(--color-accent)]"> · {product.badge}</span>
                          ) : null}
                        </p>
                        <div className="mt-[2px] flex items-baseline justify-between gap-[var(--space-sm)]">
                          <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold text-[var(--color-ink)]">
                            <LiveText text={product.name} />
                          </h3>
                          <span className="font-[var(--font-display)] text-[1.125rem] font-bold tabular-nums text-[var(--color-ink)]">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                        <p className="mt-[var(--space-2xs)] text-[length:var(--text-sm)] leading-[1.55] text-[var(--color-ink-muted)]">
                          <LiveText text={product.description} />
                        </p>
                      </div>

                      <div className="mt-[var(--space-md)]">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addToBag(product.id)}
                        >
                          Add to bag
                        </Button>
                      </div>
                    </div>
                  </article>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {spec.partnerNames && spec.partnerNames.length > 0 ? (
        <RegistryMarqueeSection items={spec.partnerNames} />
      ) : null}

      {spec.comparisonSpec ? (
        <RegistryComparisonSection spec={spec.comparisonSpec} />
      ) : null}

      {spec.tabItems && spec.tabItems.length > 0 ? (
        <RegistryTabsSection tabs={spec.tabItems} />
      ) : null}

      {spec.faqItems && spec.faqItems.length > 0 ? (
        <RegistryFaqSection items={spec.faqItems} heading="Questions answered" />
      ) : null}

      {spec.contrastBand ? (
        <section className="border-y border-[var(--color-rule)] bg-[var(--color-ink)] px-[var(--gutter)] py-[var(--space-2xl)] text-[var(--color-paper)]">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="max-w-[24ch] font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em]">
              <LiveText text={spec.contrastBand.headline} />
            </h2>
            <div className="mt-[var(--space-xl)] grid gap-[var(--space-xl)] border-t border-[var(--color-paper)]/15 pt-[var(--space-xl)] md:grid-cols-3">
              {spec.contrastBand.pillars.map((pillar) => (
                <div key={pillar.title}>
                  <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="mt-[var(--space-xs)] text-[length:var(--text-sm)] leading-[1.6] opacity-80">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-[var(--gutter)] pt-[var(--space-2xl)] pb-32">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-[var(--space-lg)]">
          <div>
            <p className="font-[var(--font-display)] text-[1.25rem] font-bold text-[var(--color-ink)]">
              <LiveText text={spec.brandName} />
            </p>
            <p className="mt-[var(--space-3xs)] text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
              {spec.subcopy}
            </p>
          </div>
          <div className="flex flex-wrap gap-[var(--space-lg)]">
            {spec.navItems.map((item) => (
              <button
                key={item}
                type="button"
                onClick={onActionFocus}
                className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function SaasBlueprints({ spec, onActionFocus }: SaasBlueprintsProps) {
  const [annual, setAnnual] = useState(true);
  const [workEmail, setWorkEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [backdropState, setBackdropState] = useState<{ id: string; url: string } | null>(null);
  const heroBackdropUrl = backdropState?.id === spec.id ? backdropState.url : null;

  useEffect(() => {
    let cancelled = false;
    const visualBrief =
      spec.heroVisualPrompt ||
      (spec.heroStyle === "scenic-horizon"
        ? "serene sunlit alpine mountain meadow valley under pale morning sky"
        : "");
    if (
      !visualBrief ||
      spec.theme.mode === "dark" ||
      spec.styleFamily === "neo-brutal" ||
      spec.blueprint === "dark-developer"
    ) {
      return;
    }

    fetch("/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `${visualBrief}, serene soft natural daylight atmosphere, crisp editorial wide landscape photography, no text`,
        width: 1280,
        height: 768,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { dataUrl?: string } | null) => {
        if (!cancelled && data?.dataUrl) {
          setBackdropState({ id: spec.id, url: data.dataUrl });
        }
      })
      .catch(() => {
        // Silent atmospheric gradient remains when image generation is skipped or offline
      });

    return () => {
      cancelled = true;
    };
  }, [spec.id, spec.heroVisualPrompt, spec.heroStyle, spec.theme.mode, spec.styleFamily, spec.blueprint]);

  const hasSpecialStageHero =
    spec.heroStyle === "scenic-horizon" ||
    spec.heroStyle === "saturated-stage" ||
    spec.heroStyle === "integration-network";

  if (spec.blueprint === "ecommerce-storefront") {
    return <EcommerceStorefront spec={spec} onActionFocus={onActionFocus} />;
  }
  if (spec.blueprint === "editorial-portfolio" && !hasSpecialStageHero) {
    return <EditorialPortfolio spec={spec} onActionFocus={onActionFocus} />;
  }
  if (spec.blueprint === "saas-workspace" && !hasSpecialStageHero) {
    return <SaasWorkspaceShell spec={spec} onActionFocus={onActionFocus} />;
  }

  const isDark = spec.theme.mode === "dark";
  const isDev = spec.blueprint === "dark-developer";
  const isBrutal = spec.styleFamily === "neo-brutal";
  const isDarkTech = spec.styleFamily === "dark-tech";
  const isPortal = spec.styleFamily === "portal-editorial";
  const heroStyle =
    spec.heroStyle ??
    (isDev ? "shader-terminal" : spec.blueprint === "ai-platform" ? "split-showcase" : "centered-beam");

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workEmail.trim()) return;
    setEmailSubmitted(true);
  };

  const heroFormOrCta =
    spec.emailPlaceholder && !isDev ? (
      <div
        className={`mt-[var(--space-lg)] w-full max-w-[460px] ${
          heroStyle === "centered-beam" || heroStyle === "shader-terminal" ? "mx-auto" : ""
        }`}
      >
        <BorderBeam
          size="pulse-outside"
          colorVariant={isDark ? "ocean" : "sunset"}
          theme={isDark ? "dark" : "light"}
          strength={0.6}
          active={heroStyle === "centered-beam"}
        >
          <form
            onSubmit={handleEmailSubmit}
            className={`flex w-full items-center gap-[var(--space-xs)] rounded-[var(--radius-pill)] bg-[var(--color-surface)] p-1.5 ${
              isBrutal
                ? "border-2 border-[var(--color-ink)] shadow-[4px_4px_0px_0px_var(--color-ink)]"
                : "border border-[var(--color-rule-strong)] shadow-[var(--shadow-card)]"
            }`}
          >
            <label htmlFor="hero-work-email" className="sr-only">
              Work email
            </label>
            <input
              id="hero-work-email"
              type="email"
              value={workEmail}
              onChange={(e) => {
                setWorkEmail(e.target.value);
                setEmailSubmitted(false);
              }}
              placeholder={spec.emailPlaceholder}
              className="min-w-0 flex-1 bg-transparent px-[var(--space-md)] text-[length:var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] outline-none focus:outline-none focus-visible:outline-none"
            />
            <Button type="submit" size={isDarkTech ? "default" : "pill"}>
              {emailSubmitted ? "Requested" : spec.primaryCta}
            </Button>
          </form>
        </BorderBeam>
      </div>
    ) : (
      <div
        className={`mt-[var(--space-lg)] flex items-center ${
          heroStyle === "centered-beam" || heroStyle === "shader-terminal"
            ? "justify-center"
            : "justify-start"
        }`}
      >
        <Button
          size={isDarkTech ? "default" : "pill"}
          onClick={onActionFocus}
          className={
            isBrutal
              ? "border-2 border-[var(--color-ink)] shadow-[4px_4px_0px_0px_var(--color-ink)] transition-transform duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none"
              : isDarkTech
              ? "rounded-none bg-[var(--color-ink)] text-[var(--color-paper)] hover:bg-[var(--color-ink)]/90"
              : undefined
          }
        >
          <LiveText text={spec.primaryCta} />
        </Button>
      </div>
    );

  const heroHeaderBadge = spec.statusBadge ? (
    <div className="mb-[var(--space-md)]">
      <Status status={spec.statusBadge.state}>
        <StatusIndicator />
        <StatusLabel>{spec.statusBadge.label}</StatusLabel>
      </Status>
    </div>
  ) : spec.announcementSpec ? (
    <div className="mb-[var(--space-md)]">
      <Announcement themed>
        <AnnouncementTag>{spec.announcementSpec.tag}</AnnouncementTag>
        <AnnouncementTitle>{spec.announcementSpec.title}</AnnouncementTitle>
      </Announcement>
    </div>
  ) : null;

  // Resolve ordered modular sections based on AI's sections[] plan & styleFamily
  const defaultOrder = isPortal
    ? ([
        "portal-stage",
        "feature-splits",
        "blog-index",
        "closing-banner",
      ] as const)
    : isDarkTech
    ? ([
        "event-stream",
        "bento-observatory",
        "metrics-grid",
        "feature-splits",
        "pricing",
      ] as const)
    : isBrutal
    ? ([
        "problem-solution",
        "process-steps",
        "feature-splits",
        "pricing",
        "faq",
      ] as const)
    : ([
        "marquee-strip",
        "feature-splits",
        "comparison-split",
        "interactive-tabs",
        "faq",
        "contrast-band",
        "pricing",
      ] as const);

  const baseSections =
    spec.sections && spec.sections.length > 0 ? spec.sections : defaultOrder;

  const sectionSequence = Array.from(
    new Set([
      ...baseSections,
      ...(isPortal && spec.statementFold ? (["portal-stage"] as const) : []),
      ...(isDarkTech && spec.metricsGrid && spec.metricsGrid.length > 0
        ? (["metrics-grid"] as const)
        : []),
      ...(isDarkTech && spec.eventStream ? (["event-stream"] as const) : []),
      ...(isBrutal && spec.problemSolution ? (["problem-solution"] as const) : []),
      ...(isBrutal && spec.processSteps && spec.processSteps.length > 0
        ? (["process-steps"] as const)
        : []),
      ...(isPortal && spec.blogPosts && spec.blogPosts.length > 0
        ? (["blog-index"] as const)
        : []),
      ...(isPortal ? (["closing-banner"] as const) : []),
    ])
  );

  const navSections = [
    { id: "overview", label: "Overview" },
    ...(spec.statementFold || isPortal ? [{ id: "portal-stage", label: "Showcase" }] : []),
    ...(spec.eventStream ? [{ id: "event-stream", label: "Trace" }] : []),
    ...(spec.features.length > 0 ? [{ id: "capabilities", label: "Capabilities" }] : []),
    ...(spec.processSteps && spec.processSteps.length > 0 ? [{ id: "process", label: "Process" }] : []),
    ...(spec.comparisonSpec ? [{ id: "compare", label: "Comparison" }] : []),
    ...(spec.tabItems && spec.tabItems.length > 0
      ? [{ id: "workflow", label: "Walkthrough" }]
      : []),
    ...(spec.faqItems && spec.faqItems.length > 0 ? [{ id: "faq", label: "FAQ" }] : []),
    ...(spec.pricing ? [{ id: "pricing", label: "Pricing" }] : []),
  ];

  return (
    <div className="flex flex-col">
      <ScrollProgressBar />
      <ScrollProgress sections={navSections} />
      <section id="overview" className="relative overflow-hidden">
        {heroStyle === "scenic-horizon" ? (
          /* Architecture 1: Full-Bleed Scenic Daylight Horizon (Haven / Afternoon reference) */
          <div
            className="relative flex min-h-[90dvh] w-full flex-col items-center justify-center px-[var(--gutter)] pt-28 pb-20 text-center"
            style={{
              backgroundImage: heroBackdropUrl
                ? `linear-gradient(to bottom, color-mix(in srgb, var(--color-scenic-sky) 75%, transparent) 0%, color-mix(in srgb, var(--color-paper) 45%, transparent) 52%, transparent 100%), url(${heroBackdropUrl})`
                : "linear-gradient(180deg, var(--color-scenic-sky) 0%, var(--color-paper) 48%, var(--color-scenic-meadow) 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <HeroEntrance className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center">
              {heroHeaderBadge}
              <h1 className="max-w-[16ch] font-[var(--font-display)] text-[clamp(2.75rem,5.4vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--color-ink)]">
                <LiveText text={spec.headline} />
              </h1>
              <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-[1.6] text-[var(--color-ink)]/80">
                <LiveText text={spec.subcopy} />
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onActionFocus}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--color-surface)] px-6 text-[0.9375rem] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:scale-[1.02]"
                >
                  <LiveText text={spec.primaryCta} />
                </button>
                <button
                  type="button"
                  onClick={onActionFocus}
                  className="inline-flex h-11 items-center px-3 text-[0.9375rem] font-medium text-[var(--color-ink)] hover:opacity-75"
                >
                  {spec.secondaryCta ?? "Watch Demo"}
                </button>
              </div>
            </HeroEntrance>

            <div className="pointer-events-none relative z-10 mt-20">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)]/55 px-4 py-1.5 font-[var(--font-mono)] text-[0.75rem] font-medium text-[var(--color-paper)]">
                <span>Scroll</span>
              </span>
            </div>
          </div>
        ) : heroStyle === "saturated-stage" ? (
          /* Architecture 2: Deep Saturated Accent Stage + Layered Windows (Mailum / Fuji reference) */
          <div className="relative bg-[var(--color-paper)] pb-[var(--space-2xl)]">
            <div
              className="relative px-[var(--gutter)] pt-28 pb-44 text-center text-[var(--color-stage-ink)]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, color-mix(in srgb, var(--color-stage-ink) 8%, transparent) 0 1px, transparent 1px 160px), linear-gradient(180deg, var(--color-accent) 0%, var(--color-accent-hover) 100%)",
              }}
            >
              <HeroEntrance className="mx-auto flex max-w-[780px] flex-col items-center">
                {heroHeaderBadge}
                <h1 className="max-w-[17ch] font-[var(--font-display)] text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                  <LiveText text={spec.headline} />
                </h1>
                <p className="mt-4 max-w-[54ch] text-[1.0625rem] leading-[1.6] opacity-90">
                  <LiveText text={spec.subcopy} />
                </p>
                <div className="mt-7 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onActionFocus}
                    className="inline-flex h-11 items-center rounded-[var(--radius-md)] bg-[var(--color-surface)] px-6 text-[0.9375rem] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:scale-[1.02]"
                  >
                    <LiveText text={spec.primaryCta} />
                  </button>
                </div>
              </HeroEntrance>
            </div>

            <div className="relative z-10 mx-auto -mt-32 max-w-[1160px] px-[var(--gutter)]">
              <div className="relative">
                {spec.heroMockup.metrics[0] ? (
                  <div className="pointer-events-none absolute -bottom-5 -left-4 z-20 hidden rounded-[16px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] lg:block">
                    <p className="font-[var(--font-display)] text-[1.5rem] font-bold tabular-nums text-[var(--color-ink)]">
                      {spec.heroMockup.metrics[0].value}
                    </p>
                    <p className="mt-0.5 text-[0.75rem] text-[var(--color-ink-muted)]">
                      {spec.heroMockup.metrics[0].label}
                    </p>
                  </div>
                ) : null}
                {spec.features[0] ? (
                  <div className="pointer-events-none absolute -top-6 -right-3 z-20 hidden w-64 rounded-[16px] border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] xl:block">
                    <p className="text-[0.75rem] font-semibold text-[var(--color-ink)]">
                      {spec.features[0].widgetTitle}
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {spec.features[0].widgetItems.slice(0, 2).map((wi) => (
                        <div
                          key={wi.id}
                          className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--color-paper-2)] px-2.5 py-1.5 text-[0.75rem]"
                        >
                          <span className="truncate font-medium text-[var(--color-ink)]">
                            {wi.label}
                          </span>
                          <span className="shrink-0 font-semibold text-[var(--color-accent)]">
                            {wi.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                <HeroProductWindow mockup={spec.heroMockup} />
              </div>
            </div>
          </div>
        ) : heroStyle === "integration-network" ? (
          /* Architecture 3: Converging Network Splines Hero (Synvix reference) */
          <div className="relative bg-[var(--color-paper)] px-[var(--gutter)] pt-32 pb-16 text-center">
            <div className="relative mx-auto max-w-[1160px]">
              <svg
                aria-hidden="true"
                viewBox="0 0 1160 420"
                className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
                fill="none"
              >
                <path d="M 140 70 C 320 70, 380 210, 560 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
                <path d="M 180 210 C 340 210, 400 210, 560 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
                <path d="M 240 340 C 360 340, 420 210, 560 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
                <path d="M 1020 70 C 840 70, 780 210, 600 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
                <path d="M 980 210 C 820 210, 760 210, 600 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
                <path d="M 920 340 C 800 340, 740 210, 600 210" stroke="var(--color-rule-strong)" strokeWidth="1.25" strokeOpacity="0.65" />
              </svg>

              {/* Orbiting partner glyphs along the left & right spline endpoints */}
              {(spec.partnerNames ?? ["Linear", "Slack", "GitHub", "Stripe", "Notion", "Vercel"])
                .slice(0, 6)
                .map((partner, idx) => {
                  const posClasses = [
                    "top-10 left-24",
                    "top-44 left-36",
                    "bottom-12 left-48",
                    "top-10 right-24",
                    "top-44 right-36",
                    "bottom-12 right-48",
                  ][idx];
                  return (
                    <div
                      key={partner}
                      aria-hidden="true"
                      className={`pointer-events-none absolute hidden size-12 items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-surface)] font-[var(--font-display)] text-[0.75rem] font-bold text-[var(--color-ink)] shadow-[var(--shadow-card)] lg:inline-flex ${posClasses}`}
                    >
                      {getInitials(partner)}
                    </div>
                  );
                })}

              <HeroEntrance className="relative z-10 mx-auto flex max-w-[660px] flex-col items-center py-12">
                {heroHeaderBadge}
                <h1 className="max-w-[16ch] font-[var(--font-display)] text-[clamp(2.65rem,5vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)]">
                  <LiveText text={spec.headline} />
                </h1>
                <p className="mt-4 max-w-[48ch] text-[1rem] leading-[1.6] text-[var(--color-ink-muted)]">
                  <LiveText text={spec.subcopy} />
                </p>
                {heroFormOrCta}
                <p className="mt-4 text-[0.8125rem] text-[var(--color-ink-muted)]">
                  Ready to connect your stack?{" "}
                  <button
                    type="button"
                    onClick={onActionFocus}
                    className="font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                  >
                    Get in touch
                  </button>
                </p>
              </HeroEntrance>
            </div>
          </div>
        ) : heroStyle === "shader-terminal" || isDev ? (
          /* Architecture 4: Deep Night Canvas + Intense Cobalt Horizon Bloom + Fade Terminal (MagUSD reference) */
          <div
            className="relative overflow-hidden bg-[var(--color-stage-night)] px-[var(--gutter)] pt-28 pb-12 text-center text-[var(--color-stage-ink)]"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 85% 48% at 50% 78%, color-mix(in srgb, var(--color-accent) 52%, transparent) 0%, transparent 72%)",
            }}
          >
            <HeroEntrance className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center">
              {heroHeaderBadge}
              <h1 className="max-w-[18ch] font-[var(--font-display)] text-[clamp(2.6rem,5.2vw,4.35rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                <LiveText text={spec.headline} />
              </h1>
              <p className="mt-4 max-w-[54ch] text-[1rem] leading-[1.6] opacity-75">
                <LiveText text={spec.subcopy} />
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onActionFocus}
                  className="inline-flex h-10 items-center rounded-full bg-[var(--color-stage-ink)] px-6 text-[0.875rem] font-semibold text-[var(--color-stage-night)] transition-opacity hover:opacity-90"
                >
                  <LiveText text={spec.primaryCta} />
                </button>
                <button
                  type="button"
                  onClick={onActionFocus}
                  className="inline-flex h-10 items-center rounded-full border border-[var(--color-stage-ink)]/25 bg-[var(--color-stage-ink)]/10 px-5 text-[0.875rem] font-medium text-[var(--color-stage-ink)]"
                >
                  {spec.secondaryCta ?? "How it works"}
                </button>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.12} className="relative z-10 mx-auto mt-10 max-w-[820px]">
              <div
                style={{
                  maskImage: "linear-gradient(to bottom, black 56%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 56%, transparent 100%)",
                }}
              >
                <BorderBeam size="md" colorVariant="ocean" theme="dark" strength={0.7}>
                  <CodeTerminalWindow mockup={spec.heroMockup} isDark />
                </BorderBeam>
              </div>
            </HeroEntrance>
          </div>
        ) : heroStyle === "split-showcase" ? (
          /* Architecture 5A: Crisp White Asymmetric 5/7 Split (Paytio / Lattice reference) */
          <div className="relative mx-auto max-w-[1200px] px-[var(--gutter)] pt-28 pb-[var(--space-2xl)]">
            <div className="grid items-center gap-[var(--space-2xl)] lg:grid-cols-12">
              <HeroEntrance className="text-left lg:col-span-5">
                {heroHeaderBadge}
                <h1 className="max-w-[14ch] font-[var(--font-display)] text-[length:var(--text-display)] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--color-ink)]">
                  <EditorialHeadline text={spec.headline} editorial={!isBrutal && !isDarkTech} />
                </h1>
                <p className="mt-[var(--space-md)] max-w-[44ch] text-[length:var(--text-lead)] leading-[1.55] text-[var(--color-ink-muted)]">
                  <LiveText text={spec.subcopy} />
                </p>
                {heroFormOrCta}
              </HeroEntrance>

              <HeroEntrance delay={0.12} className="lg:col-span-7">
                <ParallaxFrame>
                  <TiltCard max={4} glare={false}>
                    <HeroProductWindow mockup={spec.heroMockup} />
                  </TiltCard>
                </ParallaxFrame>
              </HeroEntrance>
            </div>
          </div>
        ) : heroStyle === "bento-spotlight" ? (
          <div className="relative mx-auto max-w-[1200px] px-[var(--gutter)] pt-28 pb-[var(--space-2xl)]">
            <div className="grid items-center gap-[var(--space-2xl)] lg:grid-cols-12">
              <HeroEntrance className="text-left lg:col-span-6">
                {heroHeaderBadge}
                <h1 className="max-w-[15ch] font-[var(--font-display)] text-[length:var(--text-display)] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--color-ink)]">
                  <EditorialHeadline text={spec.headline} editorial={!isBrutal && !isDarkTech} />
                </h1>
                <p className="mt-[var(--space-md)] max-w-[46ch] text-[length:var(--text-lead)] leading-[1.55] text-[var(--color-ink-muted)]">
                  <LiveText text={spec.subcopy} />
                </p>
                {heroFormOrCta}
              </HeroEntrance>

              <HeroEntrance delay={0.12} className="flex flex-col gap-[var(--space-md)] lg:col-span-6">
                <ParallaxFrame className="flex flex-col gap-[var(--space-md)]">
                  {spec.heroMockup.metrics[0] ? (
                    <div className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)] px-[var(--space-lg)] py-[var(--space-md)] shadow-[var(--shadow-soft)]">
                      <div>
                        <p className="text-[length:var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                          {spec.heroMockup.metrics[0].label}
                        </p>
                        <p className="mt-[2px] font-[var(--font-display)] text-[1.75rem] font-bold tabular-nums text-[var(--color-ink)]">
                          {spec.heroMockup.metrics[0].value}
                        </p>
                      </div>
                      <Badge variant="default">{spec.heroMockup.metrics[0].delta}</Badge>
                    </div>
                  ) : null}
                  {spec.features[0] ? (
                    <InteractiveFeatureWidget feature={spec.features[0]} />
                  ) : (
                    <HeroProductWindow mockup={spec.heroMockup} />
                  )}
                </ParallaxFrame>
              </HeroEntrance>
            </div>
          </div>
        ) : (
          /* Architecture 5B: Clean White Hero + Bottom Edge Accent Halo Peeking App Window (Bubblee / TaskGo reference) */
          <div
            className="relative px-[var(--gutter)] pt-28 pb-0 text-center"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 90% 42% at 50% 94%, color-mix(in srgb, var(--color-accent-soft) 95%, transparent) 0%, transparent 72%)",
            }}
          >
            <div className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-center">
              <HeroEntrance>
                {heroHeaderBadge}

                <h1 className="mx-auto max-w-[18ch] font-[var(--font-display)] text-[clamp(2.5rem,5vw,4.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--color-ink)]">
                  <EditorialHeadline text={spec.headline} editorial={!isBrutal && !isDarkTech} />
                </h1>

                <p className="mx-auto mt-4 max-w-[54ch] text-[1.0625rem] leading-[1.6] text-[var(--color-ink-muted)]">
                  <LiveText text={spec.subcopy} />
                </p>

                {heroFormOrCta}
              </HeroEntrance>

              <HeroEntrance delay={0.14} className="relative mt-12 w-full">
                <ParallaxFrame>
                  <HeroProductWindow mockup={spec.heroMockup} />
                </ParallaxFrame>
              </HeroEntrance>
            </div>
          </div>
        )}
      </section>

      {sectionSequence.map((sectionKey) => {
        if (sectionKey === "portal-stage") {
          return (
            <PortalScrollStage
              key={sectionKey}
              headline={spec.headline}
              statement={spec.statementFold}
              brandName={spec.brandName}
            />
          );
        }
        if (sectionKey === "metrics-grid" && spec.metricsGrid && spec.metricsGrid.length > 0) {
          return <MetricsBorderGrid key={sectionKey} cells={spec.metricsGrid} />;
        }
        if (sectionKey === "event-stream" && spec.eventStream) {
          return <EventStreamSection key={sectionKey} spec={spec.eventStream} />;
        }
        if (sectionKey === "bento-observatory") {
          return <BentoObservatorySection key={sectionKey} mockup={spec.heroMockup} />;
        }
        if (sectionKey === "problem-solution" && spec.problemSolution) {
          return (
            <ProblemSolutionSection
              key={sectionKey}
              spec={spec.problemSolution}
              styleFamily={spec.styleFamily}
            />
          );
        }
        if (sectionKey === "process-steps" && spec.processSteps && spec.processSteps.length > 0) {
          return <ProcessStepsSection key={sectionKey} steps={spec.processSteps} />;
        }
        if (sectionKey === "blog-index" && spec.blogPosts && spec.blogPosts.length > 0) {
          return <BlogIndexSection key={sectionKey} posts={spec.blogPosts} />;
        }
        if (sectionKey === "feature-grid") {
          const items =
            spec.featureGridItems && spec.featureGridItems.length > 0
              ? spec.featureGridItems
              : spec.features.flatMap((f) =>
                  f.bullets.slice(0, 3).map((b) => ({
                    title: b,
                    description: f.description,
                  }))
                );
          return items.length > 0 ? (
            <FeatureGridSection
              key={sectionKey}
              items={items}
              headline={spec.contrastBand?.headline ?? spec.headline}
              subcopy={spec.contrastBand?.subcopy ?? spec.subcopy}
              styleFamily={spec.styleFamily}
              onActionFocus={onActionFocus}
            />
          ) : null;
        }
        if (sectionKey === "resource-cta") {
          const cards =
            spec.resourceCards && spec.resourceCards.length > 0
              ? spec.resourceCards
              : spec.features.flatMap((f) =>
                  f.widgetItems.slice(0, 2).map((item, idx) => ({
                    title: item.label,
                    description: `${item.value} · ${item.status}`,
                    featured: idx === 0,
                  }))
                );
          return cards.length > 0 ? (
            <ResourceCtaGridSection
              key={sectionKey}
              cards={cards}
              brandName={spec.brandName}
              onActionFocus={onActionFocus}
            />
          ) : null;
        }
        if (sectionKey === "timeline" && spec.milestones && spec.milestones.length > 0) {
          return (
            <MilestoneTimelineSection
              key={sectionKey}
              milestones={spec.milestones}
              onActionFocus={onActionFocus}
            />
          );
        }
        if (sectionKey === "team-grid" && spec.teamMembers && spec.teamMembers.length > 0) {
          return (
            <TeamGridSection
              key={sectionKey}
              members={spec.teamMembers}
              brandName={spec.brandName}
              onActionFocus={onActionFocus}
            />
          );
        }
        if (sectionKey === "social-proof") {
          const stats =
            spec.metricsGrid && spec.metricsGrid.length > 0
              ? spec.metricsGrid
              : spec.heroMockup.metrics.map((m) => ({
                  value: m.value,
                  unit: m.delta,
                  label: m.label,
                }));
          return stats.length > 0 ? (
            <SocialProofStatsSection
              key={sectionKey}
              metrics={stats}
              partnerNames={spec.partnerNames}
            />
          ) : null;
        }
        if (sectionKey === "testimonials" && spec.testimonials && spec.testimonials.length > 0) {
          return <TestimonialsCarouselSection key={sectionKey} items={spec.testimonials} />;
        }
        if (sectionKey === "newsletter" && spec.newsletterSpec) {
          return (
            <NewsletterSplitSection
              key={sectionKey}
              spec={spec.newsletterSpec}
              brandName={spec.brandName}
            />
          );
        }
        if (sectionKey === "dashboard-widgets") {
          const widget = spec.dashboardWidget ?? {
            metricValue: spec.heroMockup.metrics[0]?.value ?? "3.8k",
            metricLabel: spec.heroMockup.metrics[0]?.label ?? "Weekly activity",
            delta: spec.heroMockup.metrics[0]?.delta ?? "+18%",
            series: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, idx) => ({
              day,
              primary: spec.heroMockup.chartSeries?.[idx] ?? 40 + idx * 9,
              secondary: Math.round((spec.heroMockup.chartSeries?.[idx] ?? 40 + idx * 9) * 0.62),
            })),
          };
          return (
            <DashboardWidgetGridSection
              key={sectionKey}
              widget={widget}
              mockup={spec.heroMockup}
            />
          );
        }
        if (sectionKey === "contact-section" && spec.contactInfo) {
          return (
            <ContactDirectorySection
              key={sectionKey}
              info={spec.contactInfo}
              onActionFocus={onActionFocus}
            />
          );
        }
        if (sectionKey === "site-footer") {
          return (
            <FooterDirectorySection
              key={sectionKey}
              brandName={spec.brandName}
              subcopy={spec.subcopy}
              navItems={spec.navItems}
              onActionFocus={onActionFocus}
            />
          );
        }
        if (sectionKey === "docs-layout") {
          const docsData = spec.docsSpec ?? {
            version: "v2.4",
            sections: [
              {
                id: "quickstart",
                title: "Quickstart",
                summary: `${spec.brandName} authenticates every SDK and API call with scoped keys and predictable latency.`,
                calloutKind: "note" as const,
                calloutText: "Use environment-scoped keys before enabling production webhooks.",
                codeTitle: "client.ts",
                codeSnippet: spec.heroMockup.codeSnippet?.typescript ?? `import { Client } from "${spec.brandName.toLowerCase()}";`,
              },
              {
                id: "webhooks",
                title: "Webhook verification",
                summary: "Verify request signatures on your ingestion route before mutating state.",
                calloutKind: "warning" as const,
                calloutText: "Reject unsigned payloads outside the 300-second replay window.",
                codeTitle: "verify.sh",
                codeSnippet: spec.heroMockup.codeSnippet?.curl ?? "curl https://api.example.com/v1/events",
              },
            ],
          };
          return (
            <DocsLayoutSection
              key={sectionKey}
              docs={docsData}
              brandName={spec.brandName}
            />
          );
        }
        if (sectionKey === "billing-portal") {
          const billingData = spec.billingSpec ?? {
            planName: spec.pricing?.tiers.find((t) => t.highlighted)?.name ?? "Growth",
            planPrice: spec.pricing?.tiers.find((t) => t.highlighted)?.monthlyPrice ?? "$149/mo",
            renewalDate: "Dec 01, 2026",
            usageMeters: [
              { label: "Active seats", used: 18, limit: 25, unit: "seats" },
              { label: "API volume", used: 84000, limit: 100000, unit: "calls" },
            ],
            invoices: [
              { id: "INV-2026-11", date: "Nov 01, 2026", amount: "$149.00", status: "paid" as const },
              { id: "INV-2026-10", date: "Oct 01, 2026", amount: "$149.00", status: "paid" as const },
            ],
          };
          return <BillingPortalSection key={sectionKey} billing={billingData} />;
        }
        if (sectionKey === "onboarding-wizard") {
          const onboardingData = spec.onboardingSpec ?? {
            title: `Configure ${spec.brandName}`,
            subtitle: "Create your workspace, invite operators, and connect core data sources.",
            workspacePlaceholder: `${spec.brandName} Production`,
            integrations:
              spec.partnerNames && spec.partnerNames.length >= 3
                ? spec.partnerNames.slice(0, 6)
                : ["GitHub", "Slack", "Linear", "Postgres", "Stripe", "Datadog"],
          };
          return (
            <OnboardingWizardSection
              key={sectionKey}
              onboarding={onboardingData}
              brandName={spec.brandName}
            />
          );
        }
        if (sectionKey === "closing-banner") {
          return (
            <ClosingBannerSection
              key={sectionKey}
              headline={spec.contrastBand?.headline ?? spec.headline}
              subcopy={spec.contrastBand?.subcopy ?? spec.subcopy}
              primaryCta={spec.primaryCta}
              brandName={spec.brandName}
              styleFamily={spec.styleFamily}
              onActionFocus={onActionFocus}
            />
          );
        }
        if (sectionKey === "marquee-strip") {
          return spec.partnerNames && spec.partnerNames.length > 0 ? (
            <RegistryMarqueeSection key={sectionKey} items={spec.partnerNames} />
          ) : null;
        }
        if (sectionKey === "feature-splits") {
          return (
            <section
              id="capabilities"
              key={sectionKey}
              className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-3xl)]"
            >
              <div className="flex flex-col gap-[var(--space-3xl)]">
                {spec.features.map((feat, idx) => {
                  const reverse = idx % 2 === 1;
                  return (
                    <ScrollReveal key={feat.id} delay={idx * 0.08}>
                      <div className="grid items-center gap-[var(--space-2xl)] lg:grid-cols-12">
                      <div className={`lg:col-span-5 ${reverse ? "lg:order-2" : ""}`}>
                        <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
                          <LiveText text={feat.title} />
                        </h2>
                        <p className="mt-[var(--space-md)] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-muted)]">
                          <LiveText text={feat.description} />
                        </p>
                        <ul className="mt-[var(--space-lg)] space-y-[var(--space-sm)]">
                          {feat.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-[var(--space-sm)] text-[length:var(--text-sm)] text-[var(--color-ink)]"
                            >
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden="true"
                                className="mt-0.5 shrink-0 text-[var(--color-accent)]"
                              >
                                <path
                                  d="M5 10.5 8.5 14 15 6.5"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={`lg:col-span-7 ${reverse ? "lg:order-1" : ""}`}>
                        <InteractiveFeatureWidget feature={feat} />
                      </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </section>
          );
        }
        if (sectionKey === "comparison-split" && spec.comparisonSpec) {
          return <RegistryComparisonSection key={sectionKey} spec={spec.comparisonSpec} />;
        }
        if (sectionKey === "interactive-tabs" && spec.tabItems && spec.tabItems.length > 0) {
          return <RegistryTabsSection key={sectionKey} tabs={spec.tabItems} />;
        }
        if (sectionKey === "faq" && spec.faqItems && spec.faqItems.length > 0) {
          return (
            <RegistryFaqSection
              key={sectionKey}
              items={spec.faqItems}
              heading="Questions answered"
            />
          );
        }
        if (sectionKey === "contrast-band" && spec.contrastBand) {
          return (
            <section
              key={sectionKey}
              className="border-y border-[var(--color-rule)] px-[var(--gutter)] py-[var(--space-3xl)] text-[var(--color-paper)]"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-ink) 0%, color-mix(in srgb, var(--color-accent) 32%, var(--color-ink) 68%) 100%)",
              }}
            >
              <ScrollReveal className="mx-auto max-w-[1200px]">
                <div className="grid gap-[var(--space-xl)] lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-7">
                    <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em]">
                      <LiveText text={spec.contrastBand.headline} />
                    </h2>
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-[length:var(--text-md)] leading-[1.6] opacity-80">
                      <LiveText text={spec.contrastBand.subcopy} />
                    </p>
                  </div>
                </div>

                <div className="mt-[var(--space-2xl)] grid gap-[var(--space-xl)] border-t border-[var(--color-paper)]/15 pt-[var(--space-xl)] md:grid-cols-3">
                  {spec.contrastBand.pillars.map((pillar) => (
                    <div key={pillar.title}>
                      <h3 className="font-[var(--font-display)] text-[length:var(--text-title)] font-semibold">
                        {pillar.title}
                      </h3>
                      <p className="mt-[var(--space-xs)] text-[length:var(--text-sm)] leading-[1.6] opacity-75">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </section>
          );
        }
        if (sectionKey === "pricing" && spec.pricing) {
          return (
            <section
              id="pricing"
              key={sectionKey}
              className="mx-auto w-full max-w-[1200px] px-[var(--gutter)] py-[var(--space-3xl)]"
            >
              <ScrollReveal>
                <div className="flex flex-wrap items-end justify-between gap-[var(--space-md)]">
                <div>
                  <h2 className="font-[var(--font-display)] text-[length:var(--text-section)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink)]">
                    <LiveText text={spec.pricing.title} />
                  </h2>
                  <p className="mt-[var(--space-xs)] text-[length:var(--text-md)] text-[var(--color-ink-muted)]">
                    <LiveText text={spec.pricing.subtitle} />
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Billing interval"
                  className="inline-flex rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!annual}
                    onClick={() => setAnnual(false)}
                    className={`rounded-[var(--radius-pill)] px-[var(--space-md)] py-[var(--space-2xs)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                      !annual
                        ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={annual}
                    onClick={() => setAnnual(true)}
                    className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] px-[var(--space-md)] py-[var(--space-2xs)] text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--dur-micro)] ${
                      annual
                        ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    <span>Annual</span>
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-accent)]">
                      Save 20%
                    </span>
                  </button>
                </div>
              </div>

              <div className="mt-[var(--space-xl)] grid gap-[var(--space-md)] md:grid-cols-3">
                {spec.pricing.tiers.map((tier) => {
                  const darkHighlight = tier.highlighted && !isDark && !isBrutal;
                  return (
                    <div
                      key={tier.name}
                      className={`relative flex flex-col justify-between rounded-[20px] p-[var(--space-xl)] ${
                        darkHighlight
                          ? "border border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)] shadow-[var(--shadow-card)]"
                          : tier.highlighted
                          ? "border-2 border-[var(--color-accent)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"
                          : "border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3
                            className={`font-[var(--font-display)] text-[length:var(--text-title)] font-semibold ${
                              darkHighlight ? "text-[var(--color-paper)]" : "text-[var(--color-ink)]"
                            }`}
                          >
                            {tier.name}
                          </h3>
                          {tier.highlighted ? (
                            <Badge variant="default">Recommended</Badge>
                          ) : null}
                        </div>
                        <p
                          className={`mt-[var(--space-md)] font-[var(--font-display)] text-[2.5rem] font-bold leading-none tabular-nums tracking-[-0.03em] ${
                            darkHighlight ? "text-[var(--color-paper)]" : "text-[var(--color-ink)]"
                          }`}
                        >
                          {(() => {
                            const raw = annual ? tier.annualPrice : tier.monthlyPrice;
                            const match = raw.match(/^(\$?)(\d+(?:,\d+)*(?:\.\d+)?)(.*)$/);
                            if (!match) return raw;
                            return (
                              <>
                                <AnimatedCounter
                                  value={Number(match[2].replace(/,/g, "")) || 0}
                                  prefix={match[1] || undefined}
                                />
                                {match[3] ? (
                                  <span
                                    className={`text-[1rem] font-medium ${
                                      darkHighlight ? "opacity-75" : "text-[var(--color-ink-muted)]"
                                    }`}
                                  >
                                    {match[3]}
                                  </span>
                                ) : null}
                              </>
                            );
                          })()}
                        </p>
                        <p
                          className={`mt-[var(--space-sm)] text-[length:var(--text-sm)] ${
                            darkHighlight ? "opacity-80" : "text-[var(--color-ink-muted)]"
                          }`}
                        >
                          {tier.description}
                        </p>
                        <ul
                          className={`mt-[var(--space-lg)] space-y-[var(--space-xs)] border-t pt-[var(--space-md)] ${
                            darkHighlight ? "border-[var(--color-paper)]/15" : "border-[var(--color-rule)]"
                          }`}
                        >
                          {tier.features.map((f) => (
                            <li
                              key={f}
                              className={`flex items-center gap-2 text-[length:var(--text-sm)] ${
                                darkHighlight ? "text-[var(--color-paper)]" : "text-[var(--color-ink)]"
                              }`}
                            >
                              <span
                                className={`inline-block size-1.5 rounded-full ${
                                  darkHighlight ? "bg-[var(--color-paper)]/70" : "bg-[var(--color-accent)]"
                                }`}
                              />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button
                        variant={tier.highlighted ? "default" : "outline"}
                        size="lg"
                        className="mt-[var(--space-xl)] w-full"
                        onClick={onActionFocus}
                      >
                        {tier.cta}
                      </Button>
                    </div>
                  );
                })}
              </div>

              {spec.pricing.comparisonRows && spec.pricing.comparisonRows.length > 0 ? (
                <div className="mt-[var(--space-xl)] overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-surface)]">
                  <table className="w-full border-collapse text-left text-[0.875rem]">
                    <thead>
                      <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[0.75rem] font-semibold text-[var(--color-ink-muted)]">
                        <th className="px-4 py-3 whitespace-nowrap">Plan capability</th>
                        {spec.pricing.tiers.map((tier) => (
                          <th key={tier.name} className="px-4 py-3 text-center whitespace-nowrap">
                            {tier.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-rule)]">
                      {spec.pricing.comparisonRows.map((row) => (
                        <tr key={row.feature}>
                          <td className="px-4 py-3 font-medium whitespace-nowrap text-[var(--color-ink)]">
                            {row.feature}
                          </td>
                          {spec.pricing!.tiers.map((tier, tIdx) => (
                            <td key={tier.name} className="px-4 py-3 text-center whitespace-nowrap">
                              {row.values[tIdx] ? (
                                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                                  ✓
                                </span>
                              ) : (
                                <span className="text-[var(--color-ink-subtle)]">·</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              </ScrollReveal>
            </section>
          );
        }
        return null;
      })}

      {sectionSequence.includes("site-footer") ? null : (
      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-[var(--gutter)] pt-[var(--space-2xl)] pb-32">
        <div className="mx-auto grid max-w-[1200px] gap-[var(--space-xl)] sm:grid-cols-2 md:grid-cols-5">
          <div className="md:col-span-2">
            <p className="font-[var(--font-display)] text-[1.25rem] font-bold text-[var(--color-ink)]">
              <LiveText text={spec.brandName} />
            </p>
            <p className="mt-[var(--space-xs)] max-w-[32ch] text-[length:var(--text-sm)] text-[var(--color-ink-muted)]">
              {spec.subcopy}
            </p>
          </div>

          {["Product", "Solutions", "Resources"].map((col, idx) => (
            <div key={col}>
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
                {col}
              </p>
              <ul className="mt-[var(--space-sm)] space-y-[var(--space-xs)]">
                {(idx === 0
                  ? spec.navItems
                  : idx === 1
                  ? spec.features.map((f) => f.widgetTitle)
                  : ["Documentation", "API Reference", "Changelog"]
                ).map((link) => (
                  <li key={link}>
                    <button
                      type="button"
                      onClick={onActionFocus}
                      className="text-left text-[length:var(--text-sm)] text-[var(--color-ink-muted)] transition-colors duration-[var(--dur-micro)] hover:text-[var(--color-ink)]"
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </footer>
      )}
    </div>
  );
}
