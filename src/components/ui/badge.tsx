import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[var(--radius-pill)] border border-transparent px-[var(--space-xs)] py-[var(--space-3xs)] text-[length:var(--text-sm)] font-medium whitespace-nowrap transition-colors duration-[var(--dur-micro)] [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
        solid:
          "bg-[var(--color-accent)] text-[var(--color-accent-ink)]",
        secondary:
          "bg-[var(--color-paper-2)] text-[var(--color-ink-muted)]",
        outline:
          "border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink-muted)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
