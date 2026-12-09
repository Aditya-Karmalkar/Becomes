"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { diffText, type TextPart } from "./textDiff";
import { textKey, type LivingTextChange } from "./protocol";

export function createCopyStore() {
  const values = new Map<string, string>();
  const listeners = new Map<string, Set<() => void>>();
  return {
    get: (key: string) => values.get(key),
    subscribe(key: string, notify: () => void) {
      const existing = listeners.get(key) ?? new Set();
      existing.add(notify);
      listeners.set(key, existing);
      return () => {
        existing.delete(notify);
        if (!existing.size) listeners.delete(key);
      };
    },
    update(changes: LivingTextChange[]) {
      for (const { page, node, field, text } of changes) {
        const key = textKey(page, node, field);
        if (values.get(key) === text) continue;
        values.set(key, text);
        listeners.get(key)?.forEach((notify) => notify());
      }
    },
    clear() {
      const previous = [...values.keys()];
      values.clear();
      previous.forEach((key) => listeners.get(key)?.forEach((notify) => notify()));
    },
  };
}

export const LivingCopyContext = createContext<{
  provisional?: boolean;
  store: ReturnType<typeof createCopyStore>;
  instant: boolean;
  focus: { page: string; node: string } | null;
} | null>(null);
const empty = () => undefined;
const unsubscribe = () => () => {};

type Frame = { parts: TextPart[]; covered: number; selecting: boolean };

export function LiveCopy({ page, node, field, text }: { page: string; node: string; field: string; text: string }) {
  const context = useContext(LivingCopyContext);
  const store = context?.store;
  const key = textKey(page, node, field);
  const subscribe = useCallback((notify: () => void) => store?.subscribe(key, notify) ?? unsubscribe(), [store, key]);
  const peek = useCallback(() => store?.get(key), [store, key]);
  const candidate = useSyncExternalStore(subscribe, peek, empty);
  const value = candidate ?? text;
  const [frame, setFrame] = useState<Frame>();
  const previous = useRef(value);
  const element = useRef<HTMLSpanElement>(null);
  const instant = !context || context.instant;

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = value;
    const bounds = element.current?.getBoundingClientRect();
    if (instant || (newValueIsNumeric(value)) || !bounds || bounds.bottom < 0 || bounds.top > innerHeight || before === value) {
      const raf = requestAnimationFrame(() => setFrame(undefined));
      return () => cancelAnimationFrame(raf);
    }
    const parts = diffText(before, value);
    const insertions = parts.reduce((count, part) => count + (part.kind === "insert" ? part.units.length : 0), 0);
    const selectTime = parts.some((part) => part.kind === "delete") ? 85 : 0;
    const duration = Math.min(330, insertions * 20);
    const start = performance.now();
    let task: number;
    const paint = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= selectTime + duration) { setFrame(undefined); return; }
      const selecting = elapsed < selectTime;
      const covered = duration ? Math.floor((Math.max(0, elapsed - selectTime) / duration) * insertions) : insertions;
      setFrame({ parts, selecting, covered });
      task = requestAnimationFrame(paint);
    };
    // Set the first visual frame before paint so the final text does not flash.
    setFrame({ parts, covered: 0, selecting: selectTime > 0 });
    task = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(task);
  }, [value, instant]);

  if (!context) return text;
  const isPresenting = candidate !== undefined || Boolean(frame && !instant);
  let remaining = frame?.covered ?? 0;
  let caret = false;
  return (
    <>
      {isPresenting && <span className="sr-only">{text}</span>}
      <span ref={element} aria-hidden={isPresenting || undefined} data-copy-field={field} data-live-copy={frame && !instant ? "animating" : undefined}>
        {frame && !instant ? frame.parts.map((part, index) => {
          if (part.kind === "same") return part.units.join("");
          if (part.kind === "delete") return frame.selecting ? <mark key={index} data-live-selection>{part.units.join("")}</mark> : null;
          const amount = Math.max(0, Math.min(part.units.length, remaining));
          remaining -= amount;
          const showCaret = !frame.selecting && !caret && amount < part.units.length;
          if (showCaret) caret = true;
          return <span key={index}>{part.units.slice(0, amount).join("")}{showCaret && <span data-live-caret />}</span>;
        }) : value}
      </span>
    </>
  );
}

function newValueIsNumeric(text: string) {
  return /^[\s\p{Sc}\p{N},.%+−-]+$/u.test(text);
}
