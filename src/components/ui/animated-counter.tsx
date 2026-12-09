"use client";
// Source: @rare-ui/animated-counter (rareui.com) — re-skinned for Becomes CSS tokens

import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps, ReactNode, Ref } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";

const FACES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const WHEEL = [...FACES, 0];
const LINE = 1.5;
const FADE = `linear-gradient(to bottom,
  rgb(0 0 0 / 0) 0%,
  rgb(0 0 0 / 0.06) 5.5%,
  rgb(0 0 0 / 0.5) 11%,
  rgb(0 0 0 / 0.94) 16.5%,
  rgb(0 0 0 / 1) 22%,
  rgb(0 0 0 / 1) 78%,
  rgb(0 0 0 / 0.94) 83.5%,
  rgb(0 0 0 / 0.5) 89%,
  rgb(0 0 0 / 0.06) 94.5%,
  rgb(0 0 0 / 0) 100%)`;

const EASE = [0.22, 1, 0.36, 1] as const;
const BOUNCE = 0.18;
const LEAVE = { duration: 0.18, ease: EASE } as const;
const INSTANT = { duration: 0 } as const;

const spring = (duration: number): Transition => ({
  type: "spring",
  visualDuration: duration,
  bounce: BOUNCE,
});

const clamp = (n: number, low: number, high: number) =>
  Math.min(high, Math.max(low, Number.isFinite(n) ? n : low));
const isDigit = (char: string) => char >= "0" && char <= "9";
const mod = (n: number, m: number) => ((n % m) + m) % m;

const SIZER = FACES.map((face) => (
  <span key={face} aria-hidden className="invisible [grid-area:1/1]">
    {face}
  </span>
));

const STACK = WHEEL.map((face, index) => (
  <span
    key={index}
    className="flex items-center justify-center"
    style={{ height: `${LINE}em` }}
  >
    {face}
  </span>
));

function useWheel(from: number, digit: number, dir: number, duration: number, reduced: boolean) {
  const pos = useMotionValue(from);
  const goal = useRef(from);
  const heading = useRef(dir);

  useEffect(() => {
    heading.current = dir;
  }, [dir]);

  useEffect(() => {
    if (reduced) {
      goal.current = digit;
      pos.set(digit);
      return;
    }
    if (mod(goal.current, 10) !== digit) {
      const at = pos.get();
      goal.current =
        heading.current < 0
          ? at - mod(at - digit, 10)
          : at + mod(digit - at, 10);
    }
    const roll = animate(pos, goal.current, spring(duration));
    return () => roll.stop();
  }, [digit, duration, reduced, pos]);

  return useTransform(pos, (p) => `${(-mod(p, 10) * 100) / WHEEL.length}%`);
}

type SlotProps = { reduced: boolean; dep: number; shift: Transition };

const shifts = ({ reduced, dep, shift }: SlotProps) => ({
  layout: !reduced,
  layoutDependency: dep,
  transition: shift,
});

const fades = (reduced: boolean) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: reduced ? INSTANT : LEAVE },
});

function Fixed({ children, ...slot }: SlotProps & { children: ReactNode }) {
  return (
    <motion.span {...shifts(slot)} className="inline-block">
      {children}
    </motion.span>
  );
}

function Mark({
  char,
  ref,
  ...slot
}: SlotProps & { char: string; ref?: Ref<HTMLSpanElement> }) {
  return (
    <motion.span
      ref={ref}
      {...shifts(slot)}
      {...fades(slot.reduced)}
      className="inline-block"
    >
      {char}
    </motion.span>
  );
}

const Digit = memo(function Digit({
  digit,
  from,
  dir,
  duration,
  ref,
  ...slot
}: SlotProps & {
  digit: number;
  from: number;
  dir: number;
  duration: number;
  ref?: Ref<HTMLSpanElement>;
}) {
  const y = useWheel(from, digit, dir, duration, slot.reduced);

  return (
    <motion.span
      ref={ref}
      {...shifts(slot)}
      {...fades(slot.reduced)}
      className="relative inline-grid overflow-hidden"
      style={{
        height: `${LINE}em`,
        lineHeight: LINE,
        maskImage: FADE,
        WebkitMaskImage: FADE,
      }}
    >
      {SIZER}
      <motion.span style={{ y }} className="absolute inset-x-0 top-0">
        {STACK}
      </motion.span>
    </motion.span>
  );
});

export type AnimatedCounterProps = Omit<
  ComponentProps<"span">,
  "children" | "prefix" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
> & {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
};

export function AnimatedCounter({
  value,
  decimals = 0,
  duration = 0.55,
  prefix,
  suffix,
  className,
  ...props
}: AnimatedCounterProps) {
  const reduced = useReducedMotion() ?? false;
  const amount = Number.isFinite(value) ? value : 0;
  const places = clamp(Math.trunc(decimals), 0, 4);
  const pace = clamp(duration, 0.05, 4);
  const formatted =
    places > 0
      ? Math.abs(amount).toFixed(places)
      : Math.round(Math.abs(amount)).toLocaleString("en-US");
  const cells = formatted.split("").map((char, idx) => ({
    kind: isDigit(char) ? ("digit" as const) : ("mark" as const),
    key: formatted.length - idx,
    char,
    digit: isDigit(char) ? Number(char) : 0,
  }));

  const [previous, setPrevious] = useState(amount);
  const [dir, setDir] = useState(1);
  if (previous !== amount) {
    setDir(amount >= previous ? 1 : -1);
    setPrevious(amount);
  }

  const shift = useMemo<Transition>(
    () => (reduced ? INSTANT : spring(pace)),
    [reduced, pace]
  );
  const slot: SlotProps = { reduced, dep: formatted.length, shift };

  return (
    <span
      className={cn("inline-flex items-center tabular-nums", className)}
      {...props}
    >
      {prefix != null ? <Fixed {...slot}>{prefix}</Fixed> : null}
      <span className="sr-only">{amount < 0 ? `-${formatted}` : formatted}</span>
      <span aria-hidden className="inline-flex select-none items-center">
        {amount < 0 ? <Fixed {...slot}>-</Fixed> : null}
        <AnimatePresence mode="popLayout" initial={false}>
          {cells.map((cell) =>
            cell.kind === "digit" ? (
              <Digit
                key={cell.key}
                {...slot}
                digit={cell.digit}
                from={cell.digit}
                dir={dir}
                duration={pace}
              />
            ) : (
              <Mark key={`m-${cell.key}-${cell.char}`} {...slot} char={cell.char} />
            )
          )}
        </AnimatePresence>
      </span>
      {suffix != null ? <Fixed {...slot}>{suffix}</Fixed> : null}
    </span>
  );
}

export default AnimatedCounter;
