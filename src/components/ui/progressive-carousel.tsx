"use client";
// Source: @ui-layouts/progressive-carousel (ui-layouts.com) — re-skinned to Becomes CSS tokens

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import React, {
  createContext,
  type FC,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

interface ProgressSliderContextType {
  active: string;
  progress: number;
  handleButtonClick: (value: string) => void;
  vertical: boolean;
}

interface ProgressSliderProps {
  children: ReactNode;
  duration?: number;
  fastDuration?: number;
  vertical?: boolean;
  activeSlider: string;
  className?: string;
}

const ProgressSliderContext = createContext<ProgressSliderContextType | undefined>(
  undefined
);

export const useProgressSliderContext = (): ProgressSliderContextType => {
  const context = useContext(ProgressSliderContext);
  if (!context) {
    throw new Error("useProgressSliderContext must be used within ProgressSlider");
  }
  return context;
};

export const ProgressSlider: FC<ProgressSliderProps> = ({
  children,
  duration = 5200,
  fastDuration = 320,
  vertical = false,
  activeSlider,
  className,
}) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string>(activeSlider);
  const [prevActiveSlider, setPrevActiveSlider] = useState<string>(activeSlider);
  if (activeSlider !== prevActiveSlider) {
    setPrevActiveSlider(activeSlider);
    setActive(activeSlider);
  }
  const [progress, setProgress] = useState<number>(0);
  const [isFastForward, setIsFastForward] = useState<boolean>(false);
  const frame = useRef<number>(0);
  const firstFrameTime = useRef<number>(0);
  const targetValue = useRef<string | null>(null);

  const sliderValues = React.useMemo(() => {
    const contentNode = React.Children.toArray(children).find(
      (child) => React.isValidElement(child) && child.type === SliderContent
    );
    if (React.isValidElement<{ children?: ReactNode }>(contentNode)) {
      return React.Children.toArray(contentNode.props.children)
        .filter((c): c is React.ReactElement<{ value: string }> => React.isValidElement(c))
        .map((c) => c.props.value);
    }
    return [];
  }, [children]);

  useEffect(() => {
    if (reduce || sliderValues.length <= 1) return;
    firstFrameTime.current = performance.now();

    const animate = (now: number) => {
      const currentDuration = isFastForward ? fastDuration : duration;
      const elapsedTime = now - firstFrameTime.current;
      const timeFraction = elapsedTime / currentDuration;

      if (timeFraction <= 1) {
        setProgress(
          isFastForward
            ? progress + (100 - progress) * timeFraction
            : timeFraction * 100
        );
        frame.current = requestAnimationFrame(animate);
      } else {
        if (isFastForward) {
          setIsFastForward(false);
          if (targetValue.current !== null) {
            setActive(targetValue.current);
            targetValue.current = null;
          }
        } else {
          const currentIndex = sliderValues.indexOf(active);
          const nextIndex = (currentIndex + 1) % sliderValues.length;
          setActive(sliderValues[nextIndex]);
        }
        setProgress(0);
        firstFrameTime.current = performance.now();
      }
    };

    frame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sliderValues, active, isFastForward, reduce]);

  const handleButtonClick = (value: string) => {
    if (value === active) return;
    if (reduce) {
      setActive(value);
      return;
    }
    targetValue.current = value;
    setIsFastForward(true);
    firstFrameTime.current = performance.now();
  };

  return (
    <ProgressSliderContext.Provider
      value={{ active, progress, handleButtonClick, vertical }}
    >
      <div className={cn("relative", className)}>{children}</div>
    </ProgressSliderContext.Provider>
  );
};

export const SliderContent: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => <div className={cn(className)}>{children}</div>;

export const SliderWrapper: FC<{
  children: ReactNode;
  value: string;
  className?: string;
}> = ({ children, value, className }) => {
  const { active } = useProgressSliderContext();

  return (
    <AnimatePresence mode="popLayout">
      {active === value ? (
        <motion.div
          key={value}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
          className={className}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export const SliderBtnGroup: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => <div className={className}>{children}</div>;

export const SliderBtn: FC<{
  children: ReactNode;
  value: string;
  className?: string;
  progressBarClass?: string;
}> = ({ children, value, className, progressBarClass }) => {
  const { active, progress, handleButtonClick, vertical } =
    useProgressSliderContext();
  const isSelected = active === value;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={cn(
        "relative overflow-hidden text-left transition-colors duration-150",
        isSelected
          ? "text-[var(--color-ink)]"
          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]",
        className
      )}
      onClick={() => handleButtonClick(value)}
    >
      {children}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-rule)]"
        role="progressbar"
        aria-valuenow={isSelected ? Math.round(progress) : 0}
      >
        <span
          className={cn("block bg-[var(--color-accent)]", progressBarClass)}
          style={{
            [vertical ? "height" : "width"]: isSelected ? `${progress}%` : "0%",
            height: "100%",
          }}
        />
      </div>
    </button>
  );
};
