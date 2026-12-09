"use client";

import { useEffect, useRef, useState } from "react";

interface LiveTextProps {
  text: string;
  className?: string;
  charDelayMs?: number;
}

/**
 * Renders text that visibly deletes old characters and types new characters
 * in real time whenever `text` changes, respecting prefers-reduced-motion.
 */
export function LiveText({ text, className, charDelayMs = 14 }: LiveTextProps) {
  const [displayed, setDisplayed] = useState(text);
  const [isEditing, setIsEditing] = useState(false);
  const currentRef = useRef(text);

  useEffect(() => {
    if (text === currentRef.current) return;

    let cancelled = false;
    let timerId = 0;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      currentRef.current = text;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        setDisplayed(text);
        setIsEditing(false);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(timerId);
      };
    }

    const from = currentRef.current;
    const to = text;

    // Find common prefix length so shared words stay steady while changed text deletes & retypes
    let prefixLen = 0;
    const minLen = Math.min(from.length, to.length);
    while (prefixLen < minLen && from[prefixLen] === to[prefixLen]) {
      prefixLen++;
    }

    let working = from;
    let phase: "deleting" | "typing" = working.length > prefixLen ? "deleting" : "typing";

    const step = () => {
      if (cancelled) return;
      setIsEditing(true);

      if (phase === "deleting") {
        if (working.length > prefixLen) {
          // Delete faster on longer strings so edits feel crisp
          const deleteStep = working.length - prefixLen > 24 ? 2 : 1;
          working = working.slice(0, Math.max(prefixLen, working.length - deleteStep));
          currentRef.current = working;
          setDisplayed(working);
          timerId = window.setTimeout(step, Math.max(8, charDelayMs - 4));
          return;
        }
        phase = "typing";
      }

      if (phase === "typing") {
        if (working.length < to.length) {
          const typeStep = to.length - working.length > 30 ? 2 : 1;
          working = to.slice(0, Math.min(to.length, working.length + typeStep));
          currentRef.current = working;
          setDisplayed(working);
          timerId = window.setTimeout(step, charDelayMs);
          return;
        }
      }

      setIsEditing(false);
    };

    timerId = window.setTimeout(step, charDelayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [text, charDelayMs]);

  return (
    <span className={className}>
      {displayed}
      {isEditing ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.08em] bg-[var(--color-accent)]"
        />
      ) : null}
    </span>
  );
}
