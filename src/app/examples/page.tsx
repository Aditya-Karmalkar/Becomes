import Link from "next/link";
import { EXAMPLE_PRESETS } from "@/lib/siteGenerator";
import { PublicPage } from "@/components/PublicPage";

export const metadata = { title: "Examples | Becomes" };

const descriptions = [
  "A product site that walks finance teams through corporate cards, approvals, and reconciliation.",
  "A technical home and quickstart for a treasury SDK, with illustrative code and API responses.",
  "An editorial portfolio with selected projects and an inquiry page.",
  "A storefront with sample products, category filters, and a shopping bag.",
  "A workspace for tracking client projects and reviewing invoices.",
];

export default function ExamplesPage() {
  return (
    <PublicPage title="Examples" intro="Start with a working brief and make it your own in the canvas.">
      <ol className="divide-y divide-white/15 border-y border-white/15">
        {EXAMPLE_PRESETS.map((preset, index) => (
          <li key={preset.id} className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <h2 className="text-xl font-semibold">{preset.label}</h2>
              <p className="mt-1 text-[var(--landing-ink-muted)]">{descriptions[index]}</p>
            </div>
            <Link href={`/?example=${preset.id}#create`} className="text-sm font-medium underline underline-offset-4">
              Use brief <span className="sr-only">for {preset.label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
