# Reference Card: Kito & FiscalPro (`kito-fiscalpro-app`)

- **Surface & User Task:** High-contrast SaaS hero + operational billing/reconciliation/settings workspace (`hybrid` / `workspace`), allowing business operators to inspect financial statuses, filter records, and navigate settings.
- **Design Concept:** Crisp light-mode operational clarity anchored either inside a dramatic dark fluted top hero (`Kito`) or a subtle architectural square grid leading into a rich backdrop-matted dashboard (`FiscalPro`), followed by 4 unboxed hairline columns.
- **Hierarchy & Layout Storyboard (estimated from screenshots):**
  1. Header: left emblem + brand, 3–5 clean text links, solid primary pill CTA right.
  2. Hero: focused outcome headline (`~6–9 words`), clear problem subcopy (`1–2 sentences`), solid CTA + ghost action.
  3. Workspace Focal Stage (`~1040px` wide estimated): 2-column chrome with `~220px` grouped left nav sidebar (section headings + icon rows), top search bar (`Search...`), 4 compact metric tiles (`tabular-nums`, inline delta percentages), and single-line clean record table (`Invoice`, `Client`, `Amount`, `Status pill`, `Date`).
  4. Feature Continuity Band (`FiscalPro` bottom): 4 equal columns separated from white canvas only by clean alignment, optional accent action (`Explore all features ->`), title + 2-line body + inline `Learn more ->` (ZERO heavy bordered Bento boxes).
- **Palette, Type & Rhythm:** Pure crisp white app interiors (`#FFFFFF`) even when the outer hero stage uses deep obsidian-teal (`Kito`) or painterly warm mattes (`FiscalPro`). Sentence case typography, clean single-line status pills (`Paid`, `Pending`, `Overdue`).
- **Interaction Breakdown:**
  - *Observed:* Sidebar view switcher hierarchy, search field with shortcut hint, view-all action, status indicators, and horizontal feature columns.
  - *Inferred:* Search filters table rows live; clicking a row opens record detail; sidebar navigates cleanly between `/app` and `/billing`. Mobile converts wide table into scrollable region (`tabIndex=0`) or compact stacked cards and hides secondary sidebar behind menu.
- **Transferable Patterns:**
  - Mixing an atmospheric dramatic hero stage with an ultra-legible pure light interior workspace UI.
  - Using unboxed 4-column feature rows instead of repeating bordered boxes on every section.
- **What NOT to Imitate:** Never copy placeholder `Sarah/Alex Smith`, `"Mastercard ending in 1526"`, or `Xero` integrations. Keep sample ledger data explicitly labeled.
