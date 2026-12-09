import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-[var(--space-sm)] py-1 text-[length:var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] outline-none transition-colors duration-[var(--dur-micro)] focus:border-[var(--color-ink)]/45 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
