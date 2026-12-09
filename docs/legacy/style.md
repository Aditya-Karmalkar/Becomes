# Becomes — One-Page Style & Re-Skinning Constitution

> **Principle:** *The parts are shared primitives (`shadcn`, `rare-ui`, `ui-layouts`, `beui`); the look comes from re-skinning every token (font, color, radius, shadow, spacing) against strict layout and contrast rules.*

---

## 1. Space, Type & Contrast (The Look)

1. **Space:** Generous outer margins (`clamp(16px, 4vw, 64px)`), clear rhythm between sections (`96px–144px` on marketing pages), and **one containment layer** — items inside a section part with 1px hairlines (`--color-rule`) or tinted wells (`--color-paper-2`), never cards nested inside cards.
2. **Type:** One deliberate display voice (`--font-display`: `Plus Jakarta Sans`, `Newsreader`, or `Space Grotesk`) paired with crisp `DM Sans` (`--font-body`) and `JetBrains Mono` strictly for code or tabular metrics. Display heads track tight (`-0.025em` to `-0.035em`), body stays `>= 16px`, and labels stay sentence case (never tracked all-caps).
3. **Color & Contrast:** One paper ground (`--color-paper`), one elevated surface (`--color-surface`), high-contrast ink (`>= 7:1` primary, `>= 4.5:1` muted), and **one accent color** (`--color-accent`) reserved strictly for the primary action, active indicator, and key data signal (< 5% of viewport).
4. **Radius & Depth:** Re-skinned globally per theme via `--radius-control` and `--radius-frame` (`sharp` = `2px/4px` editorial brutalist, `soft` = `8px/12px` modern SaaS, `pill` = `9999px/16px` consumer/playful). Depth comes from 1px hairlines and scale contrast rather than heavy drop shadows.

---

## 2. Banned Default AI / Shadcn Tells

- **No generic 3-column card grids** of identical rounded boxes (`rounded-xl shadow-md`) with icon-above-heading filler. Use asymmetric splits (`7/5` or `8/4`), hairline-divided rows, or interactive two-pane workspaces.
- **No hero with two default buttons** (`Get Started` + `Learn More`). Use **one** specific active verb CTA (`Create invoice`, `Shop collection`, `Get API keys`) or a single inline input/action bar.
- **No default un-themed palette** (`#ffffff`, `#000000`, `slate-900`, `indigo-500`, purple-blue gradients). Every color resolves through OKLCH tokens.
- **No template filler headings** (*"Features"*, *"Why Choose Us"*, *"Our Story"*) or invented customer counts/testimonials.

---

## 3. Generation & Re-Skinning Workflow

Before rendering any generated experience:
1. **Pick the Look Tokens:** Select `themePreset`, `fontMood` (`saas` | `editorial` | `technical`), `radiusStyle` (`sharp` | `soft` | `pill`), and `blueprint`.
2. **Write the Layout Plan in Words First (`layoutPlan`):** One crisp sentence describing how the hero opens, how the primary interactive block works, and how sections contrast each other.
3. **Re-skin All Primitives:** Inject `--radius-control`, `--radius-frame`, `--font-display`, and `--color-*` tokens onto `[data-theme-root]` so every button, input, tab, table, and card transforms cohesively.
