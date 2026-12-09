"use client";

import { useEffect, useRef, useState } from "react";
import { ThinkingOrb } from "thinking-orbs";
import { LiveText } from "./LiveText";
import { DesignDirectionPicker } from "./DesignDirectionPicker";
import { findDirection } from "@/engine/design/directionLibrary";
import { EXAMPLE_PRESETS } from "@/lib/siteGenerator";
import { GeneratedSiteCommandDock } from "./GeneratedSiteCommandDock";
import { CompositionalRenderer } from "@/engine/rendering/CompositionalRenderer";
import { readNodeTarget } from "@/engine/editing/editTargets";
import { useLivingCanvas } from "@/engine/living/client";
import { LivingCopyContext } from "@/engine/living/LiveCopy";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";
import {
  clearTabSession,
  loadTabSession,
  SessionProviderV2,
} from "@/engine/state/sessionStore";

export function HeroSection() {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const [prompt, setPrompt] = useState("");
  const [directionId, setDirectionId] = useState<string>();
  const [siteSpecV2, setSiteSpecV2] = useState<SiteSpecV2 | null>(null);
  const living = useLivingCanvas();
  const { active: isTransforming, status: liveStatus, setStatus: setLiveStatus } = living;
  const [entering, setEntering] = useState(false);
  const [sectionPickerActive, setSectionPickerActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      const restored = loadTabSession();
      if (restored?.spec) {
        setSiteSpecV2(restored.spec);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const dismissibleStatus = siteSpecV2 ? liveStatus : null;
  useEffect(() => {
    if (!dismissibleStatus || isTransforming) return;
    const timer = window.setTimeout(() => {
      setLiveStatus((current) => current === dismissibleStatus ? null : current);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [dismissibleStatus, isTransforming, setLiveStatus]);

  useEffect(() => {
    if (siteSpecV2) living.store.clear();
  }, [siteSpecV2, living.store]);

  const runInitialTransform = async (instruction: string) => {
    const prompt = instruction.trim();
    if (!prompt) {
      inputRef.current?.focus();
      return;
    }
    const next = await living.run({ version: "v2", mode: "initial", prompt, directionId }, 0);
    if (next) {
      setEntering(true);
      setSiteSpecV2(next);
      living.setDraft(null);
    }
  };

  const runFollowUpEdit = (
    instruction: string,
    currentSpec: SiteSpecV2,
    currentPath: string,
    selectedNodeId: string | null,
  ) => living.run({
    version: "v2",
    mode: "edit",
    prompt: instruction.trim(),
    currentSpecV2: currentSpec,
    currentPath,
    selectedNodeId: selectedNodeId ?? undefined,
  }, currentSpec.revision, selectedNodeId ? { page: currentPath, node: readNodeTarget(selectedNodeId).nodeId } : null);
  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runInitialTransform(prompt);
  };

  const handleReset = () => {
    living.cancel();
    clearTabSession();
    setSiteSpecV2(null);
    setLiveStatus(null);
    setPrompt("");
    setDirectionId(undefined);
    setEntering(false);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("route");
      window.history.replaceState(null, "", url.toString());
    }
  };

  const displayedSpec = siteSpecV2 ?? living.draft;
  if (displayedSpec) {
    return (
      <SessionProviderV2 spec={displayedSpec} provisional={!siteSpecV2} syncBrowserHistory={Boolean(siteSpecV2)} onExternalSpecChange={siteSpecV2 ? setSiteSpecV2 : undefined}>
        <LivingCopyContext.Provider value={{ store: living.store, focus: living.focus, instant: living.instant, provisional: !siteSpecV2 }}>
          <CompositionalRenderer sectionPickerActive={sectionPickerActive} entering={entering || !siteSpecV2} />
        </LivingCopyContext.Provider>
        {siteSpecV2 ? <GeneratedSiteCommandDock
          isTransforming={isTransforming}
          liveStatus={liveStatus}
          sectionPickerActive={sectionPickerActive}
          onToggleSectionPicker={() => setSectionPickerActive((v) => !v)}
          onReset={handleReset}
          onEditSubmit={runFollowUpEdit}
          onCancel={() => living.cancel()}
          onSkipMotion={() => living.setSkip(true)}
          instant={living.instant}
          onConflict={() => living.cancel("The site changed during this edit. Your latest changes were kept.")}
        /> : (
          <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 shadow-lg">
            <span role="status">{liveStatus}</span>
            {!living.instant && <button type="button" className="underline underline-offset-2" onClick={() => living.setSkip(true)}>Skip motion</button>}
            <button type="button" className="underline underline-offset-2" onClick={() => living.cancel()}>Cancel</button>
          </div>
        )}
      </SessionProviderV2>
    );
  }

  return (
    <div data-theme-root="true" className="relative flex min-h-dvh flex-col becomes-landing">
      {/* Navigation */}
      <header className="absolute inset-x-0 top-0 z-30 bg-transparent">
        <div className="mx-auto flex h-16 w-full max-w-[var(--container-max)] items-center justify-between px-[var(--gutter)]">
          <a
            href="#"
            aria-label="Becomes home"
            className="inline-flex items-center gap-[var(--space-xs)] font-[var(--font-display)] text-[1.0625rem] font-semibold tracking-[-0.02em] text-[var(--landing-ink)]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.92" />
              <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.7" />
            </svg>
            <LiveText text="Becomes" />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-[var(--space-lg)] md:flex">
            {["Examples", "Components", "How it works", "Docs"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => inputRef.current?.focus()}
                className="text-[length:var(--text-sm)] font-medium text-[var(--landing-ink-muted)] transition-colors duration-[var(--dur-micro)] hover:text-[var(--landing-ink)]"
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-[var(--space-sm)]">
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="text-[length:var(--text-sm)] font-medium text-[var(--landing-ink-muted)] transition-colors duration-[var(--dur-micro)] hover:text-[var(--landing-ink)]"
            >
              Start creating
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: Dark Cobalt Hero */}
      <main className="flex-1">
        <section
          className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-[var(--gutter)] pt-16 pb-14"
        >
            {/* Deep space black to vibrant cobalt bloom from bottom-center */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: [
                  "radial-gradient(ellipse 110% 55% at 50% 108%, oklch(72% 0.19 252) 0%, oklch(50% 0.22 262) 30%, oklch(28% 0.14 268 / 0.85) 58%, transparent 80%)",
                  "radial-gradient(ellipse 60% 42% at 20% 102%, oklch(45% 0.22 266 / 0.6) 0%, transparent 65%)",
                  "radial-gradient(ellipse 60% 42% at 80% 102%, oklch(55% 0.2 252 / 0.55) 0%, transparent 65%)",
                  "linear-gradient(to bottom, oklch(8% 0.018 262) 0%, oklch(10% 0.022 262) 60%, oklch(14% 0.03 262) 100%)",
                ].join(", "),
              }}
            />

            {/* Subtle sine-wave horizon lines */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 240"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[200px] w-full"
              fill="none"
            >
              <path
                d="M-60 190 Q 300 60 720 160 T 1500 130"
                stroke="oklch(68% 0.16 252 / 0.18)"
                strokeWidth="1"
              />
              <path
                d="M-60 140 Q 400 230 840 120 T 1500 170"
                stroke="oklch(60% 0.14 258 / 0.13)"
                strokeWidth="1"
              />
              <path
                d="M-60 220 Q 360 110 760 200 T 1500 180"
                stroke="oklch(72% 0.18 248 / 0.1)"
                strokeWidth="1"
              />
            </svg>

            {/* Content */}
            <div className="relative z-10 mx-auto flex w-full max-w-[820px] flex-col items-center text-center">
              <h1
                className="max-w-[20ch] font-[var(--font-display)] text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
              >
                Build Apps People Love
              </h1>

              <p className="mt-4 max-w-[46ch] text-[length:var(--text-md)] leading-[1.6] text-[var(--landing-ink-muted)]">
                From ideas to Apps, generate, design and ship native platform apps
                with an ai-powered workflow built for creators.
              </p>

              {/* Frosted glass prompt card */}
              <div className="mt-10 w-full max-w-[600px]">
                <form
                  onSubmit={handleInitialSubmit}
                  className="w-full rounded-[20px] p-5 text-left"
                  style={{
                    background: "oklch(90% 0.015 245 / 0.86)",
                    backdropFilter: "blur(24px) saturate(1.4)",
                    WebkitBackdropFilter: "blur(24px) saturate(1.4)",
                    boxShadow:
                      "0 24px 64px -12px oklch(14% 0.08 262 / 0.55), inset 0 1px 0 oklch(100% 0 0 / 0.6)",
                  }}
                >
                  <label htmlFor="prompt-input" className="sr-only">
                    Describe the app you want to build
                  </label>
                  <textarea
                    id="prompt-input"
                    ref={inputRef}
                    rows={2}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleInitialSubmit(e);
                      }
                    }}
                    placeholder="Type something to generate…"
                    className="w-full resize-none bg-transparent text-[length:var(--text-md)] font-medium text-[oklch(16%_0.03_262)] placeholder:text-[oklch(48%_0.03_254)] outline-none focus:outline-none focus-visible:outline-none"
                  />

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {EXAMPLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setPrompt(preset.prompt);
                            setDirectionId(undefined);
                            inputRef.current?.focus();
                          }}
                          className="rounded-full border px-3.5 py-1 text-[0.8125rem] font-medium transition-colors duration-150"
                          style={{
                            borderColor: "oklch(60% 0.04 254 / 0.45)",
                            background: "oklch(97% 0.008 248 / 0.65)",
                            color: "oklch(22% 0.04 262)",
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={isTransforming}
                      aria-busy={isTransforming}
                      className="inline-flex h-10 items-center gap-2 rounded-full px-6 text-[length:var(--text-sm)] font-semibold text-white transition-colors duration-150 disabled:opacity-65"
                      style={{
                        background: "oklch(16% 0.03 262)",
                        boxShadow:
                          "inset 0 1px 0 oklch(100% 0 0 / 0.14), 0 4px 14px oklch(10% 0.04 262 / 0.4)",
                      }}
                    >
                      {isTransforming ? (
                        <>
                          <ThinkingOrb
                            state="shaping"
                            size={20}
                            theme="dark"
                            aria-hidden="true"
                          />
                          <span>Generating…</span>
                        </>
                      ) : (
                        "Generate"
                      )}
                    </button>
                  </div>
                </form>
                <DesignDirectionPicker
                  brief={prompt}
                  selectedId={directionId}
                  disabled={isTransforming}
                  onSelect={(id, example) => {
                    setDirectionId(id);
                    if (!prompt.trim()) setPrompt(example);
                  }}
                />
                {directionId && (
                  <div className="mt-2 flex items-center justify-between gap-2 px-1 text-xs text-[var(--landing-ink-muted)]">
                    <span role="status">Direction selected: {findDirection(directionId)?.title}</span>
                    <button type="button" disabled={isTransforming} className="underline underline-offset-2" onClick={() => setDirectionId(undefined)}>
                      Clear
                    </button>
                  </div>
                )}
                {liveStatus && (
                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-[var(--landing-ink-muted)]">
                    <p role="status">{liveStatus}</p>
                    {isTransforming && <button type="button" className="underline underline-offset-2" onClick={() => living.cancel()}>Cancel</button>}
                    {isTransforming && !living.instant && <button type="button" className="underline underline-offset-2" onClick={() => living.setSkip(true)}>Skip motion</button>}
                  </div>
                )}
              </div>

              <p className="mt-7 inline-flex items-center gap-2 text-[0.8125rem] font-medium text-[var(--landing-ink-muted)]">
                <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-[var(--landing-ink-muted)]/60" />
                <span>Launch app 10x faster</span>
              </p>
            </div>
          </section>
      </main>
    </div>
  );
}
