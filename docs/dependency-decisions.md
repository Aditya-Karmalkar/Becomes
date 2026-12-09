# Dependency Decisions (`docs/dependency-decisions.md`)

Policy: Reuse `next` (`16.4.6`), `react` (`19.3.0`), `tailwindcss` (`4.3.3`), `zod` (`4.6.7`), `motion` (`14.14.0`), `recharts` (`3.11.3`), `lucide-react` (`1.84.0`), `radix-ui` (`1.8.1`), and `openai` (`^7.65.0`) first. New packages require a clear missing runtime, export, or verification capability.

| Package | Category | Status | Rationale |
| :--- | :--- | :--- | :--- |
| `vitest` | `devDependencies` | Installed (`^5.1.2`) | Fast TypeScript/ESM unit testing for `SiteSpecV2` Zod schemas, patch reducers, contrast validators, and legacy adapters |
| `@playwright/test` | `devDependencies` | Installed (`^1.65.2`) | Headless browser E2E flows, responsive overflow verification (`320px`, `390px`, `1024px`, `1440px`), and screenshot visual QA |
| `@axe-core/playwright` | `devDependencies` | Installed (`^4.14.1`) | Automated WCAG 2.2 AA accessibility rule scanning inside Playwright tests |
| `fflate` | `dependencies` | Installed (`^0.8.3`) | Tiny (~8kB gzipped), zero-dependency synchronous/streaming ZIP archive generator for exporting standalone Next.js source bundles client-side/server-side cleanly (much lighter than `jszip`) |
| `culori` | `dependencies` | Installed (`4.0.2`) | Deterministic OKLCH neutral & accent ramp generator + WCAG AA contrast calculation & auto-adjustment |
| `seedrandom` | `dependencies` | Installed (`3.0.5`) | Reproducible domain dataset, time-slot, and chart series generation keyed by `siteId` |
| `@tanstack/react-table` / `@dnd-kit/*` / `zustand` | Optional | Not needed yet | Existing stateful React reducers, typed `DataRecord` table, and keyboard-accessible Kanban move buttons keep bundle lean without extra dependencies |
