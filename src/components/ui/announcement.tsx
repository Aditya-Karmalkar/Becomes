// Source: @kibo-ui/announcement (kibo-ui.com) — re-skinned to Becomes CSS tokens

import type { ComponentProps, HTMLAttributes } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type AnnouncementProps = ComponentProps<typeof Badge> & {
  themed?: boolean;
};

export const Announcement = ({
  variant = "outline",
  themed = false,
  className,
  ...props
}: AnnouncementProps) => (
  <Badge
    className={cn(
      "group max-w-full gap-2 rounded-[var(--radius-pill)] border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-1 font-medium text-[var(--color-ink)] shadow-[var(--shadow-soft)] transition-shadow duration-200",
      "hover:shadow-[var(--shadow-card)]",
      themed && "announcement-themed border-[var(--color-accent-border)] bg-[var(--color-accent-soft)]",
      className
    )}
    variant={variant}
    {...props}
  />
);

export type AnnouncementTagProps = HTMLAttributes<HTMLDivElement>;

export const AnnouncementTag = ({
  className,
  ...props
}: AnnouncementTagProps) => (
  <div
    className={cn(
      "-ml-1.5 shrink-0 truncate rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-2.5 py-0.5 text-[0.75rem] font-semibold text-[var(--color-accent-ink)]",
      className
    )}
    {...props}
  />
);

export type AnnouncementTitleProps = HTMLAttributes<HTMLDivElement>;

export const AnnouncementTitle = ({
  className,
  ...props
}: AnnouncementTitleProps) => (
  <div
    className={cn("flex items-center gap-1.5 truncate py-0.5 text-[length:var(--text-sm)]", className)}
    {...props}
  />
);
