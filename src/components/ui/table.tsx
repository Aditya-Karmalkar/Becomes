import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table data-slot="table" className={cn("w-full caption-bottom text-left text-sm", className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn("border-b border-[var(--v2-border)] transition-colors last:border-b-0 hover:bg-[var(--v2-paper2)] focus-within:bg-[var(--v2-paper2)]", className)} {...props} />;
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th data-slot="table-head" scope="col" className={cn("h-10 whitespace-nowrap px-4 text-xs font-medium text-[var(--v2-muted)]", className)} {...props} />;
}
