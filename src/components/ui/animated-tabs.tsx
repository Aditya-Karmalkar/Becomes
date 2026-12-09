"use client";
// Source: @ui-layouts/tabs (ui-layouts.com) — re-skinned to Becomes CSS tokens

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import React, {
  createContext,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";
import { cn } from "@/lib/utils";

interface TabContextType {
  activeTab: string;
  setActiveTab: (value: string) => void;
  wobbly: boolean;
  hover: boolean;
  defaultValue: string;
  prevIndex: number;
  setPrevIndex: (value: number) => void;
  tabsOrder: string[];
  layoutNs: string;
}

const TabContext = createContext<TabContextType | undefined>(undefined);

export const useAnimatedTabs = () => {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error("useAnimatedTabs must be used within TabsProvider");
  }
  return context;
};

interface TabsProviderProps {
  children: ReactNode;
  defaultValue: string;
  wobbly?: boolean;
  hover?: boolean;
}

interface TabsBtnProps {
  children: ReactNode;
  className?: string;
  value: string;
}

interface TabsContentProps {
  children: ReactNode;
  className?: string;
  value: string;
  yValue?: boolean;
}

export const TabsProvider: React.FC<TabsProviderProps> = React.memo(
  ({ children, defaultValue, wobbly = false, hover = false }) => {
    const motionGroup = useId();
    const [activeTab, setActiveTab] = useState(defaultValue);
    const [prevIndex, setPrevIndex] = useState(0);

    const tabsOrder = useMemo(() => {
      return React.Children.toArray(children)
        .filter((child) => isValidElement(child) && child.type === TabsContent)
        .map((child) => (child as React.ReactElement<{ value: string }>).props.value);
    }, [children]);

    const contextValue = useMemo(
      () => ({
        activeTab,
        setActiveTab,
        wobbly,
        hover,
        defaultValue,
        setPrevIndex,
        prevIndex,
        tabsOrder,
        layoutNs: motionGroup,
      }),
      [activeTab, wobbly, hover, defaultValue, prevIndex, tabsOrder, motionGroup]
    );

    return (
      <TabContext.Provider value={contextValue}>
        <LayoutGroup id={motionGroup}>{children}</LayoutGroup>
      </TabContext.Provider>
    );
  }
);

export const TabsBtn: React.FC<TabsBtnProps> = React.memo(({ children, className, value }) => {
  const { activeTab, setPrevIndex, setActiveTab, hover, wobbly, tabsOrder, layoutNs } =
    useAnimatedTabs();

  const handleClick = useCallback(() => {
    setPrevIndex(tabsOrder.indexOf(activeTab));
    setActiveTab(value);
  }, [setPrevIndex, tabsOrder, activeTab, setActiveTab, value]);

  const isSelected = activeTab === value;

  return (
    <motion.button
      type="button"
      aria-pressed={isSelected}
      className={cn(
        "relative cursor-pointer rounded-[var(--radius-sm)] px-3.5 py-2 text-[length:var(--text-sm)] font-medium transition-colors duration-150",
        isSelected
          ? "text-[var(--color-accent-ink)]"
          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]",
        className
      )}
      onFocus={() => hover && handleClick()}
      onMouseEnter={() => hover && handleClick()}
      onClick={handleClick}
    >
      <span className="relative z-10">{children}</span>

      <AnimatePresence mode="wait">
        {isSelected ? (
          <>
            <motion.span
              aria-hidden="true"
              transition={{ layout: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
              layoutId={`${layoutNs}-indicator`}
              className="absolute inset-0 z-0 rounded-[var(--radius-sm)] bg-[var(--color-accent)] shadow-[var(--shadow-soft)]"
            />
            {wobbly ? (
              <motion.span
                aria-hidden="true"
                transition={{ layout: { duration: 0.36, ease: [0.16, 1, 0.3, 1], delay: 0.04 } }}
                layoutId={`${layoutNs}-trail`}
                className="absolute inset-0 z-0 rounded-[var(--radius-sm)] bg-[var(--color-accent)]/40"
              />
            ) : null}
          </>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
});

export const TabsContent: React.FC<TabsContentProps> = React.memo(
  ({ children, className, value, yValue = false }) => {
    const { activeTab, tabsOrder, prevIndex } = useAnimatedTabs();
    const isForward = useMemo(
      () => tabsOrder.indexOf(activeTab) >= prevIndex,
      [tabsOrder, activeTab, prevIndex]
    );

    return (
      <AnimatePresence mode="popLayout">
        {activeTab === value ? (
          <motion.div
            key={value}
            initial={{ opacity: 0, y: yValue ? (isForward ? 8 : -8) : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: yValue ? (isForward ? -16 : 16) : 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={cn("relative", className)}
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    );
  }
);

TabsProvider.displayName = "TabsProvider";
TabsBtn.displayName = "TabsBtn";
TabsContent.displayName = "TabsContent";
