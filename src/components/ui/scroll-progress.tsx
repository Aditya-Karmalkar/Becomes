"use client";
// Source: @rare-ui/scroll-progress (rareui.com) — re-skinned to Becomes CSS tokens

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

export type ScrollProgressSection = { id: string; label: string };

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SIZE_SPRING = { type: "spring", bounce: 0.16, duration: 0.45 } as const;
const LABEL_CROSSFADE = { duration: 0.2, ease: EASE_OUT } as const;
const LAYER_FADE = { duration: 0.22, ease: EASE_IN_OUT } as const;

export type ScrollProgressProps = React.ComponentProps<"div"> & {
  sections?: ScrollProgressSection[];
  offset?: number;
};

export function ScrollProgress({
  className,
  sections = [],
  offset = 140,
  ...props
}: ScrollProgressProps) {
  const layoutId = React.useId();
  const reduceMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });

  const [activeId, setActiveId] = React.useState(sections[0]?.id ?? "");
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (sections.length === 0) return;
    const update = () => {
      const active = sections.findLast(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top <= offset;
      });
      setActiveId(active?.id ?? sections[0].id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections, offset]);

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (sections.length < 2) return null;

  const activeLabel = sections.find((s) => s.id === activeId)?.label ?? sections[0].label;

  const jumpTo = (id: string) => {
    setActiveId(id);
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div
      ref={rootRef}
      data-slot="scroll-progress"
      className={cn("fixed right-5 top-20 z-30 hidden md:block", className)}
      {...props}
    >
      <motion.div
        layout
        transition={reduceMotion ? { duration: 0 } : SIZE_SPRING}
        className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-rule-strong)] bg-[var(--color-surface)]/92 shadow-[var(--shadow-soft)] backdrop-blur-md"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.ul
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={LAYER_FADE}
              className="flex min-w-[180px] flex-col gap-0.5 p-1.5"
            >
              {sections.map((s) => {
                const isActive = s.id === activeId;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(s.id)}
                      className={cn(
                        "relative flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-left text-[0.8125rem] font-medium transition-colors",
                        isActive
                          ? "text-[var(--color-ink)]"
                          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId={`${layoutId}-dot`}
                          className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--color-accent-soft)]"
                          transition={reduceMotion ? { duration: 0 } : SIZE_SPRING}
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative size-1.5 shrink-0 rounded-full",
                          isActive ? "bg-[var(--color-accent)]" : "bg-[var(--color-rule-strong)]"
                        )}
                      />
                      <span className="relative truncate">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          ) : (
            <motion.button
              key="pill"
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Section index and scroll progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={LABEL_CROSSFADE}
              className="flex items-center gap-2 px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--color-ink)]"
            >
              <svg viewBox="0 0 24 24" className="size-4 -rotate-90 shrink-0" aria-hidden>
                <circle
                  cx="12"
                  cy="12"
                  r="9.5"
                  fill="none"
                  strokeWidth="2.5"
                  className="stroke-[var(--color-rule-strong)]"
                />
                <motion.circle
                  cx="12"
                  cy="12"
                  r="9.5"
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="stroke-[var(--color-accent)]"
                  style={{ pathLength: progress }}
                />
              </svg>
              <span className="whitespace-nowrap">{activeLabel}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
