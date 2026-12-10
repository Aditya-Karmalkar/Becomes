import Link from "next/link";
import type { ReactNode } from "react";
import { PUBLIC_NAVIGATION } from "@/lib/publicNavigation";

export function PublicFooter() {
  return (
    <footer className="border-t border-white/15 text-sm text-[var(--landing-ink-muted)]">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap gap-x-6 gap-y-3 px-[var(--gutter)] py-6">
        <Link href="/terms" className="hover:text-white">Terms and Conditions</Link>
        <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
      </div>
    </footer>
  );
}

export function PublicPage({ title, intro, children, legal = false }: {
  title: string;
  intro: string;
  children: ReactNode;
  legal?: boolean;
}) {
  return (
    <div className="becomes-landing flex min-h-dvh flex-col bg-[#0d101c] text-[var(--landing-ink)]">
      <header className="border-b border-white/15">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-[var(--gutter)] py-4">
          <Link href="/" className="font-semibold">Becomes</Link>
          <nav aria-label="Primary" className="order-last flex w-full flex-wrap gap-x-5 gap-y-3 text-sm text-[var(--landing-ink-muted)] sm:order-none sm:w-auto">
            {PUBLIC_NAVIGATION.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={label === title ? "page" : undefined} className="hover:text-white aria-[current=page]:text-white aria-[current=page]:underline aria-[current=page]:underline-offset-4">{label}</Link>
            ))}
          </nav>
          <Link href="/#create" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#0d101c]">Start creating</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-[var(--gutter)] pb-20 pt-16 sm:pt-24">
        <div className="max-w-3xl">
          <h1 className="text-balance font-[var(--font-display)] text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-[var(--landing-ink-muted)]">{intro}</p>
          {legal && <p className="mt-4 text-sm text-[var(--landing-ink-muted)]">Updated December 10, 2026</p>}
          <div className="mt-10 space-y-8">{children}</div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function PublicSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-white/15 pt-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-2 max-w-prose leading-relaxed text-[var(--landing-ink-muted)]">{children}</div>
    </section>
  );
}
