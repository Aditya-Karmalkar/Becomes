import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] text-[length:var(--text-sm)] font-medium whitespace-nowrap transition-colors duration-[var(--dur-micro)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-soft)] hover:bg-[var(--color-accent-hover)]",
        outline:
          "border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)] hover:bg-[var(--color-paper-2)]",
        secondary:
          "bg-[var(--color-paper-2)] text-[var(--color-ink)] hover:bg-[var(--color-rule)]",
        ghost:
          "text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]",
        link: "text-[var(--color-accent)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-[var(--space-md)]",
        sm: "h-8 px-[var(--space-sm)]",
        lg: "h-11 px-[var(--space-lg)]",
        pill: "h-10 rounded-[var(--radius-pill)] px-[var(--space-lg)]",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  type = "button",
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      {...(asChild ? {} : { type })}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
