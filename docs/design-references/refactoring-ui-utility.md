# Reference Card — Interactive Utility & Calculator Craft (`refactoring-ui-utility`)

- **Subject:** Interactive calculators, split planners, live schedulers, and utilitarian widgets grounded in Refactoring UI principles (Adam Wathan & Steve Schoger).
- **Transferable Principles:**
  1. **Immediate Task Opening:** Lead directly with the interactive control (`CalculatorWidget`, filterable rows, or toggleable guide) inside one calm centered container (`max-w-3xl` to `max-w-5xl`). Never preface a single-purpose tool with a marketing hero or pricing table.
  2. **Hierarchy by De-Emphasis:** Pair bold `tabular-nums` output figures with muted secondary labels (`--v2-muted`) and restrained slate ink (`#0F172A`, never pure `#000000`).
  3. **Proximity Over Borders:** Group inputs tightly inside their form band (`gap-4`), separate input controls from live computed results with subtle surface tint transitions (`--v2-paper2`) rather than stacking thick nested borders, and elevate only primary panels using layered overhead shadows (`--v2-shadow-elevated`).
  4. **Clear Action Weight:** Use at most one filled `--v2-accent` primary button per section; demote supporting actions to quiet outlined `secondary` buttons or text `tertiary` links.
- **Anti-Copy Rule:** Adapt numeric labels, units, and presets strictly to the visitor's brief.
