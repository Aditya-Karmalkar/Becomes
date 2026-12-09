# Becomes — NVIDIA NIM AI Generation & Full-Site Transformation Guide

This guide documents which **NVIDIA NIM** models to use from [build.nvidia.com/models](https://build.nvidia.com/models) and how to wire them into **Becomes** so that the **entire website** (background, colors, typography, navigation, hero, and sections) transforms in real time from any user prompt or follow-up command.

---

## 1. Recommended NVIDIA NIM Models (Free Endpoints)

NVIDIA NIM exposes an OpenAI-compatible endpoint at `https://integrate.api.nvidia.com/v1`. From your `build.nvidia.com/models` Free Endpoint catalog, use this **three-role setup** so initial full-site builds are structured and accurate while live edits feel instantaneous:

| Role in Becomes | Exact Model ID (Free Endpoint) | Why Use It |
| --- | --- | --- |
| **1. Fast Real-Time Edits & Streaming** (hero rewrites, background/theme changes, add/remove section) | `nvidia/nemotron-3.5-lightning-30b-a3b` | Fastest 30B A3B MoE on NIM — minimal time-to-first-token so `<LiveText>` deletion/typing and theme shifts start immediately. |
| **2. Primary Full-Site & Structured JSON** (initial prompt → full multi-section spec + theme + layout) | `mistralai/mistral-large-4-1t-a52b` | 1T-total / 52B-active MoE with native **structured outputs**, reasoning, and DSpark speculative decoding for reliable JSON schemas. |
| **3. Coding & Source Export** (clean Next.js / Tailwind component generation) | `minimaxai/minimax-m3.1-flash` | Fast MoE explicitly tuned for coding and agentic workflows. |
| **4. Multimodal Reference Input** *(optional later)* | `nvidia/nemotron-3.5-super-vl-120b-a12b` | Lets visitors upload a screenshot or inspiration image alongside their prompt. |

> You can also verify the exact API identifier strings on your key anytime with:
> ```bash
> curl https://integrate.api.nvidia.com/v1/models \
>   -H "Authorization: Bearer $NVIDIA_API_KEY"
> ```

---

## 2. Environment Setup

Create `.env.local` in the project root (never commit this file):

```env
NVIDIA_API_KEY=nvapi-your-key-here
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_FAST_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
NVIDIA_PRIMARY_MODEL=mistralai/mistral-large-4-1t-a52b
NVIDIA_CODE_MODEL=minimaxai/minimax-m3.1-flash
```

---

## 3. Full-Page Transformation Schema (Including Background & Theme)

To make **everything** transform on prompt — not just text and sections, but also the **background, colors, and visual mood** — extend `GeneratedSiteSpec` in `src/lib/siteGenerator.ts` with a `theme` object:

```ts
export interface SiteThemeSpec {
  /** Base surface polarity */
  mode: "light" | "dark";
  /** OKLCH tokens applied dynamically to document.documentElement.style */
  paper: string;       // e.g. "oklch(98.6% 0.005 42)" or "oklch(14% 0.015 250)"
  surface: string;     // card / elevated surface
  ink: string;         // primary text
  inkMuted: string;    // secondary text
  rule: string;        // hairline borders
  accent: string;      // primary CTA & hover highlight
  accentInk: string;   // text on accent
  /** Interactive canvas style */
  backgroundStyle: "ascii-grid" | "dot-matrix" | "hairline-grid" | "solid";
  /** Typography mood */
  fontMood: "geometric" | "editorial" | "technical";
}
```

### Applying Theme & Background Changes in Real Time
1. When the AI returns `theme`, update CSS custom properties (`--color-paper`, `--color-surface`, `--color-ink`, `--color-accent`, etc.) on the root container.
2. Pass `theme.backgroundStyle` into `<InteractiveGridBackground />` so the canvas switches cleanly between:
   - `ascii-grid`: moving micro-glyphs (bold + accent on hover)
   - `dot-matrix`: minimalist pulsing/hover-reactive dot field
   - `hairline-grid`: quiet architectural grid
   - `solid`: pure calm paper with no background texture
3. Because `<InteractiveGridBackground />` reads `--color-accent`, `--color-rule`, and `--color-ink-subtle` from CSS tokens, changing the theme tokens automatically recolors the interactive background.

---

## 4. Real-Time Streaming API Route (`/api/transform`)

Create `src/app/api/transform/route.ts` to stream responses from NVIDIA NIM:

1. **Input**: `{ prompt, currentSpec, selectedSectionId, mode: "initial" | "edit" }`.
2. **Model routing**:
   - Use `NVIDIA_CODE_MODEL` for `mode === "initial"` (full site + theme generation).
   - Use `NVIDIA_FAST_MODEL` for `mode === "edit"` (fast in-place modifications).
3. **System Prompt Rules (Hallmark + Unslop Guardrails)**:
   - Always output valid JSON matching `GeneratedSiteSpec` + `SiteThemeSpec` (validate with `zod`).
   - Never invent fake metrics, customer counts, or testimonials.
   - Keep headlines concise (≤ 7 words when possible) and subcopy to one clear sentence.
   - Use OKLCH colors with ≥ 4.5:1 text contrast; never use purple-blue gradients, card-in-card nesting, or tracked uppercase labels.
4. **Real-Time Client Diffing**:
   - As the new `GeneratedSiteSpec` arrives (or streams partial JSON fields), pass updated strings into `<LiveText>` so changed words visibly **delete character-by-character and retype in real time**.
   - Diff `sections` by `id`:
     - Removed IDs fade/scale out (`removingIds`) before unmounting.
     - Added IDs stagger in with `.animate-section-enter`.
     - Modified sections update their title/items in place via `<LiveText>`.

---

## 5. Planned Next Implementation Steps

1. Install `openai` and `zod` with `pnpm add openai zod`.
2. Add `SiteThemeSpec` to `src/lib/siteGenerator.ts` and wire `backgroundStyle` into `src/components/InteractiveGridBackground.tsx`.
3. Create `src/app/api/transform/route.ts` connected to `https://integrate.api.nvidia.com/v1` with Zod schema validation.
4. Persist visitor sessions in Supabase PostgreSQL (per PRD § 10.1) so each visitor URL session survives refresh independently.
