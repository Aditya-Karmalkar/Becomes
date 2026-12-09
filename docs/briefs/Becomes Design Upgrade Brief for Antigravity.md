# Becomes: Design Upgrade Brief for Antigravity

Prepared December 5, 2026. Part 1 is the prompt to paste into Antigravity. Parts 2 to 10 are the spec it reads: save them as `DESIGN_SPEC.md` in the repo root and put your seven reference screenshots in `/references`.

## Part 1. The prompt to paste

```text
You are upgrading Becomes, a live generative website and SaaS builder (Next.js App Router, React, Tailwind, NVIDIA NIM). Its output currently reads as AI-generated and is effectively single-page. Goal: every generated site should look like it was designed by a top product studio and work as a multi-page application, at the level of the screenshots in /references.

Before changing anything:
1. Read AGENTS.md and DESIGN_SPEC.md in full. Then find and read the site spec schema (search for GeneratedSiteSpec), the generator and its prompts, the coercion helpers (coerceBlueprint and the other coerce functions), generateFallbackSite, the theme presets, the blueprint and section renderers, and the API routes.
2. View every image in /references and write a teardown of each into docs/reference-teardowns.md: layout, type, color, structural devices, what the hero shows, what is worth copying and what is not.
3. Check current Next.js, React and Tailwind APIs with Context7 or the local docs before using them. Do not rely on memory.

Extract principles, do not clone. The references look different from one another. What they share is craft (DESIGN_SPEC.md Part 2). If generated sites start to resemble any single reference, that is a failure. Each generation must pick an art direction (Part 3) so outputs differ in palette, type, radii, density and hero.

Work through the phases in Part 9, one at a time. After each phase: run typecheck, lint and build; render the six test prompts in Part 10 with Playwright at 1440, 768 and 390 px wide; score every screenshot against the rubric; fix anything below 4 out of 5; then stop and report with screenshots and scores. Do not start the next phase until I approve.

Rules:
- Do not rewrite what works. Keep the schema backward compatible (add fields, version it) and keep generateFallbackSite working, upgraded to the same standard.
- No lorem ipsum, placeholder logos or generic names. Never use real company logos or real people as customers or testimonials. Social proof is allowed only as clearly fictional sample content, with a small 'Sample content' note in the footer, and can be switched off.
- Code, not the model, generates repeated data (table rows, chart series, activity feeds) from a seeded generator plus a domain vocabulary the model supplies.
- Add a dependency only if it earns its place. Check the latest API first, pin versions, and report the bundle-size impact.
- Every interactive element needs hover, focus-visible, active, disabled, loading and empty states. Respect prefers-reduced-motion. Meet WCAG AA contrast.
- Small commits, one concern each.

Start with Phase 0 only. Produce docs/audit.md containing: current screenshots for the six test prompts, the fallback rate across 20 varied prompts (log the result source and Zod issues), the top ten gaps against the rubric, and a file-by-file plan for Phases 1 to 6. Make no code changes in Phase 0.
```

## Part 2. What the references teach

### What each one does well

- **TaskGo (violet, sky gradient):** the hero is a full task-board window cropped by the fold, with floating role chips. The feature bento puts a tiny, believable UI inside every card. Not worth copying: the stat cards that are mostly empty boxes, generic headings, placeholder logos.
- **Paylio (fintech):** a portrait photo paired with a live wallet card in the hero, a photo-filled centre card among three, testimonials with real portraits, pricing with one inverted dark tier, a two-column numbered FAQ, and a photo-led insights row.
- **Visitly (operations dashboard):** the benchmark for the in-app experience. Grouped sidebar with counts and a command-K search, breadcrumb, a title with a specific subtitle (Monday, Oct 5, 48 visits, 14 caregivers on shift), a time-axis schedule with a now-line, a status legend, travel-time connectors and a popover detail card. The microcopy is domain-specific ('Verified, 38 ft from the door'). Warm neutral palette where black is the only strong colour.
- **Dub:** structure as information. Hairline column guides and a dot texture, an announcement pill, a restrained two-weight headline, tabs that swap a large product view, a dark callout bar attached to the visual, a 5 by 2 logo wall, then one large statement paragraph.
- **Talanoa:** pill-shaped floating nav, a very large tightly tracked headline with an inline icon, glass notification cards overlapping the app window, a soft-glow primary button.
- **Orbit:** a left-aligned hero where a concept diagram replaces the screenshot. Only black, white and the brand colours of the icons.
- **Signal:** centred headline, a connector-flow diagram with integration nodes and one live 'ask' card, a grayscale logo strip.

### Ten shared principles

1. The hero shows the product doing something real: a UI at 70% fidelity or better (real labels, real numbers, real states) or a purpose-built diagram. Never an abstract orb or gradient on its own.
2. One accent colour on a disciplined neutral ramp. Colour carries status and action, not decoration.
3. Hierarchy comes from size and tracking: tight display type (-0.02 to -0.04em), two weights at most, balanced line breaks, body text under 70 characters per line.
4. Structure is information: 1px hairlines, column guides, and radii that follow hierarchy (control, card, shell) instead of one radius everywhere.
5. Specificity: names, times, units, places and statuses from the subject's own vocabulary, and numbers that reconcile across the page.
6. Depth is subtle: stacked low-alpha shadows and borders. Glass appears only where something overlaps content.
7. Density follows the mode: marketing is generous (96 to 128px between sections), the app is dense (36 to 44px rows, 13 to 14px type).
8. Imagery has a job: believable people and product shots or diagrams, treated consistently. No stock-style collage.
9. Every interactive element has hover, focus-visible, active, disabled, loading and empty states.
10. One memorable moment per page. Everything else stays quiet.

### Tells to avoid

These are the giveaways of a generated page: a tracked-out all-caps eyebrow above every heading, numbered 01 / 02 / 03 markers on content that is not a sequence, one border radius and one soft grey shadow on every card, gradient washes as decoration, one word of a headline in a different colour or italic, an arrow appended to every link, a fade-and-slide-up on every section, and a stat row of a big number with a small label as the default hero. Use any of these only when the subject really calls for it.

## Part 3. Art directions (the variety layer)

Every generated site must look different from the last. Define 10 to 12 art directions as data in one file. Each holds: id, name, font pairing, palette inputs (hue, chroma, lightness per role), radius scale, border style, shadow recipe, density, motion style, imagery style, hero archetype affinities and domain affinities. Starter set:

| # | Direction | Look | Fits |
| --- | --- | --- | --- |
| 1 | Soft Sky | Airy gradient hero, violet or blue accent, 12 and 20px radii, large UI crop | Productivity, HR, project tools |
| 2 | Hairline Grid | Off-white, 1px column guides, dot texture, black primary, tight grotesk | Developer tools, analytics, infrastructure |
| 3 | Warm Ops | Greige surfaces, black primary, status colours, mono for times and IDs, dense | Operations, healthcare, logistics |
| 4 | Glass Float | Cool grey, glass cards overlapping the UI, glow button | Email, messaging, AI assistants |
| 5 | Diagram First | White, concept diagram as the hero, almost no colour | Integrations, creator tools, platforms |
| 6 | Photo Led | Large portrait and lifestyle imagery, soft blue or green, 16 to 24px radii | Fintech, health, consumer |
| 7 | Editorial Serif | Serif display, hairline rules, generous whitespace, text-led | Portfolios, studios, archives |
| 8 | Dark Terminal | Near-black, one signal colour, code and traces as the hero | Developer tools, observability |
| 9 | Neo Brutal | Thick borders, flat colour blocks, hard shadows, grotesk | Creators, indie products, events |
| 10 | Quiet Finance | Deep ink and paper tones, serif numerals, restrained blue | Banking, legal, insurance |

**Selection happens in code, not in the model.** Score each direction by domain fit, the visitor's own words (minimal, dark, playful), and a penalty for recently used design fingerprints (direction, hue bucket, type pair, hero archetype). Pick randomly among the top three. The model may tune hue by up to 30 degrees, density, and the radius scale by one step, nothing more. Store the fingerprint per generation so that 'no two the same' is measurable.

**Fonts.** Load via `next/font/google` with `preload: false` so only the fonts a site uses are downloaded. Candidate families (verify availability): Geist, Geist Mono, Instrument Sans, Instrument Serif, Hanken Grotesk, Bricolage Grotesque, Manrope, Fraunces, Newsreader, IBM Plex Sans, IBM Plex Mono, Space Grotesk, JetBrains Mono, DM Mono. Stop using Plus Jakarta Sans as the default display face.

## Part 4. Site architecture: pages, sections and layout

### 4.1 Spec and routing changes

- Add `pages: [{ id, route, title, navLabel, sections[] }]`, `navigation: { primary[], cta, footerGroups[] }`, `shell: marketing | app | storefront | portfolio`, `artDirectionId` and `seed` to the spec. Version the schema.
- Client router inside the live site using hash routes (`#/pricing`). The header and footer render once, the active link is highlighted, scroll resets on navigation, content cross-fades in 150 ms, and an unknown route shows a designed 404 inside the shell. Mobile gets a sheet menu.
- Edit mode can add, rename, remove and reorder pages ('add an invoices page') and the navigation updates in place.
- Default page sets: marketing SaaS (7 pages), app (6 or more), storefront (5), portfolio (4).

### 4.2 Marketing site map

Home, Product, Solutions, Pricing, Customers, Resources (blog and docs), Company (about, team, careers, contact), then Sign in and Sign up as a split screen that leads into the app.

### 4.3 Home page, top to bottom

| # | Section | What goes in it |
| --- | --- | --- |
| 1 | Header | Logo left, 4 to 6 links, Sign in and one primary button. Sticky, 64 to 72px, gains a blur and a 1px border after 8px of scroll. Mobile: sheet menu. |
| 2 | Hero | Headline of up to 8 words stating the outcome, one subline of 12 to 20 words, a primary and a secondary button, then the product visual: a window 1040px or wider, cropped by the fold, with one or two overlapping cards. An announcement pill only for real news. One orchestrated entrance, nothing else moving. |
| 3 | Proof strip | 5 or 6 fictional wordmarks, or three outcome metrics, with a one-line caption. |
| 4 | Statement | One sentence at 32 to 44px that names the problem and the shift. |
| 5 | Feature bento | 4 to 6 cards on an asymmetric 12-column grid (7/5, 4/4/4, 5/7). Title up to 4 words, one sentence, one micro-UI per card. |
| 6 | Product tour | 3 or 4 tabs that swap a large product view, with a dark caption bar attached under it. |
| 7 | How it works | Only if the content is truly sequential: 3 steps, each with a UI crop. |
| 8 | Integrations or diagram | Nodes and connectors around one central object (SVG or a node-graph library). |
| 9 | Outcomes | 3 or 4 metrics with context, for example 'median setup, 11 minutes'. |
| 10 | Testimonials | 3 quotes with portrait, role and a fictional company. |
| 11 | Pricing preview | Three tiers with the middle one inverted, linking to the Pricing page. |
| 12 | FAQ | 6 items in two columns. |
| 13 | Closing CTA | One sentence and one button, in the hero's visual language. |
| 14 | Footer | 4 or 5 link columns, a status dot, a legal row and the 'Sample content' note. |

Use the existing section kinds where they fit and add new ones only to fill gaps.

### 4.4 Other marketing pages

- **Product:** feature hero, 4 or 5 alternating text and UI splits, a security and integrations row, a comparison table, a closing CTA.
- **Solutions:** role or use-case tabs, each with one outcome number, a UI view and a short customer-style story.
- **Pricing:** monthly and yearly toggle with animated numbers, three tiers with the middle inverted, a comparison matrix with a sticky header, an FAQ, an enterprise contact strip.
- **Customers:** one featured story with a large visual, then a filterable grid of case-study cards that each lead with a metric.
- **Resources:** blog index (featured post plus grid) and a docs layout with left navigation, content and an on-this-page rail.
- **Company:** story, values, team grid, open roles. Contact: a 640px form beside a directory.
- **Sign in and Sign up:** split screen, form on the left, product visual on the right.

### 4.5 App shell and pages

- **Shell:** sidebar 240 to 256px (workspace switcher, command-K search, grouped navigation with counts, user menu at the bottom), a topbar (breadcrumb, view or date controls, one primary action), a page header (title plus a specific one-line subtitle), then content on an 8px grid.
- **Pages by domain:** Dashboard (3 or 4 KPIs, one primary chart, one table or activity feed). List (filter bar, saved views, sortable table with 40px rows, bulk actions, pagination). Detail (header, tabs, side panel, activity). Schedule or Board where the domain fits (time axis with now-line, or kanban). Reports. Settings (profile, team, billing, integrations, API keys). Billing portal with usage meters and invoices. Onboarding wizard.
- **Interactions that make it feel real:** a command palette, toasts that reuse the button's verb, drawers, optimistic local updates, skeleton loading and designed empty states.

### 4.6 Storefront and portfolio

- **Storefront:** Home (product-photography hero, collections, featured products, story, reviews), Collection (filters, sort, grid), Product (gallery, variants, details accordion, related items), a cart drawer, single-page Checkout, About.
- **Portfolio:** Index (a statement plus selected work), Project (case study with large imagery and credits), About, Contact.

### 4.7 Grid and spacing

- Container up to 1200px for marketing and 1280px for app content. Gutters 24, 32 and 48px on mobile, tablet and desktop. 12 columns with a 24px gap.
- Marketing section padding `clamp(72px, 9vw, 128px)`. Headline to content 40 to 56px. Card padding 24 to 32px.
- App density: 8px grid, rows 36 to 44px, body 13 to 14px.
- Breakpoints 390, 768, 1024, 1280, 1536. Navigation collapses below 1024, the bento stacks below 768, tables scroll horizontally with a sticky first column (or become card lists) on mobile.
- One z-index scale, defined once.

## Part 5. Design system tokens

- **Colour:** generate every palette in code with `culori` from three inputs (hue, chroma, lightness) into an 11-step neutral ramp, one accent ramp and semantic colours (success, warning, danger, info). Check WCAG AA for text and primary buttons and auto-adjust rather than fail. Colour means status or action. Gradients only as hero atmosphere, never as card fills.
- **Type:** fluid scale with `clamp()`: display 40 to 72, h2 28 to 44, h3 20 to 24, body 16 on marketing pages and 14 in the app, small 13. Display tracking -0.03em with line-height 1.05 to 1.15, body line-height 1.5 to 1.6. `text-wrap: balance` on headings and `pretty` on paragraphs. `tabular-nums` for data. Two weights per family.
- **Spacing and radii:** 4px base. Radii by role: control 8, card 12 to 16, shell 20 to 24, pill 999.
- **Borders and depth:** 1px borders at 8 to 12% ink. Three named elevations, each built from two or three stacked low-alpha shadows. Glass only where an element overlaps content.
- **Motion:** 120 ms for hover and press, 200 ms for state changes, 320 ms for page and panel transitions, using the existing easing presets. One orchestrated entrance in the hero. No fade-up on every section. Motion that answers a click is welcome.
- **Icons:** lucide at a 1.5px stroke, 16 or 20px. Brand marks only in integration diagrams.
- **Imagery:** build image prompts in code from art direction, subject, shot type and lighting instead of appending one shared suffix to every prompt. Keep the treatment consistent within a site. Show a blurred gradient while loading and fall back to an illustration, never an empty box.
- **Data visualisation:** direct labels, light gridlines, one highlighted series, no 3D, readable at 390px.

## Part 6. Content and data realism

- The headline states the outcome in plain words. Buttons say what happens ('Start free', 'Book a demo', 'Save changes'). Sentence case. No all-caps eyebrow over every heading, no arrow on every link, numbered markers only for real sequences.
- Specific beats clever. Use the subject's own vocabulary, units, places and statuses, and let microcopy carry facts ('Verified, 38 ft from the door', '3 visits reassigned at 8:52 AM').
- Numbers must reconcile: totals equal the sum of their rows, legend counts match what is visible, percentages match their charts, dates are relative to today.
- Data comes from code. Use a seeded random generator (seed = spec id) plus a domain vocabulary pack supplied by the model: entity names, statuses, units, realistic ranges and 20 to 30 culturally varied name seeds. Do not ask the model to write table rows.
- Run a banned-phrase scan in code over every generated string: the existing list plus unlock, empower, game-changing, streamline, leverage, cutting-edge, seamless.

## Part 7. Generation pipeline upgrades

1. **Split the models.** Use a stronger model for initial generation and keep the small one for edits only. Compare 2 or 3 NIM models on the same six prompts, score them with the rubric, and keep the best. Make the primary and fast model settings different.
2. **Two stages.** A plan call (brand, blueprint, pages, section order, hero archetype, vocabulary) at about 0.8 temperature, then content calls per page or section in parallel at about 0.3. Check whether the NIM endpoint supports schema-constrained JSON and use it if so. Stream and render partial results.
3. **Choose the art direction in code** (Part 3) and give it to the prompts as fact, not as a request.
4. **Coercion fixes invalid values only.** It must never override a valid model choice. Replace palette locking to fixed presets with bounds on hue, chroma and lightness.
5. **Salvage instead of falling back.** Keep valid pages and sections, repair or regenerate only the failing ones, and show the fallback only when everything fails. Log the result source, Zod issues, latency and token counts on every call.
6. **Trim the prompts.** Remove the live registry fetch and the pixel-level layout rules from the model prompt (enforce those in the components). Replace banned-word lists with 3 or 4 good-versus-bad copy examples per surface mode.
7. **Quality linter in code.** Allowed fonts only, contrast, section variety (no two consecutive identical card grids), headline and subline length, banned phrases, number reconciliation, empty states present. On failure, regenerate only the failing field once.
8. **Golden fixtures.** Hand-tune 2 specs per blueprint that look excellent. Use them as the quality baseline and as few-shot examples.

## Part 8. Dependencies, skills and tools

Already installed and fine to keep: Next.js, React, Tailwind, Zod, Motion, Recharts, lucide, Radix, class-variance-authority, tailwind-merge. Verify the latest version and API of everything below before installing, and pin versions.

| Purpose | Package | Use |
| --- | --- | --- |
| Data tables | `@tanstack/react-table` | Sortable, filterable, paginated tables |
| Command palette | `cmdk` | Command-K search in the app shell |
| Toasts | `sonner` | Confirmations that reuse the action's verb |
| Drawers | `vaul` | Mobile sheets and the cart drawer |
| Animated numbers | `@number-flow/react` | Pricing toggle and KPIs |
| Carousels | `embla-carousel-react` | Testimonials and galleries |
| Diagrams | `@xyflow/react` | Connector and node graphics like Signal and Orbit (or hand-built SVG) |
| Code blocks | `shiki` | Syntax-highlighted terminals |
| Brand marks | `simple-icons` | Integration diagrams only |
| Dates | `date-fns`, `react-day-picker` | Schedules and calendars |
| Forms | `react-hook-form`, `@hookform/resolvers` | Validated forms using the existing Zod |
| Theming | `next-themes` | Light and dark |
| Colour maths | `culori` | OKLCH ramps and contrast checks |
| Seeded data | `seedrandom` | Reproducible generated data |
| JSON repair | `jsonrepair` | Replace hand-rolled cleanup |
| Share cards | `@vercel/og` | Shareable previews of generated sites |
| Fonts | `next/font/google` | Families in Part 3 with `preload: false` |

**QA tooling:** `@playwright/test` (screenshots at three widths and visual regression), `@axe-core/playwright` (accessibility), Lighthouse CI (performance budgets), `eslint-plugin-jsx-a11y`, and `vitest` (schema, linter and data-generator tests).

**MCP servers and skills for Antigravity:**

- **Context7 MCP:** current docs for Next.js, React and Tailwind so it stops guessing APIs.
- **Playwright MCP:** lets the agent open its own output, screenshot it and critique it.
- **Chrome DevTools MCP:** performance traces and console errors.
- **shadcn MCP** (already configured). Treat component registries (Kibo, Magic UI, Aceternity, React Bits) as raw material. Restyle them with your tokens and do not ship them as they are, because their stock look is a big reason outputs resemble each other.
- **Skill files in your agent skills folder:** a frontend-design skill (a distinctive-design process), Vercel's web interface guidelines (accessibility and UI rules), plus your own `DESIGN_SPEC.md` and `docs/reference-teardowns.md`.

## Part 9. Phases and acceptance criteria

- **Phase 0, Audit (no code changes):** `docs/audit.md` as described in Part 1. Accept: screenshots, fallback rate, ranked gaps and a plan.
- **Phase 1, Foundations:** tokens, colour function with contrast checks, the art directions as data, fonts, and restyled Button, Input, Card, Badge, Tabs and Table. Accept: identical content rendered in three directions looks clearly different and passes AA.
- **Phase 2, Multi-page architecture:** `pages` and `navigation` in a versioned schema, hash router, shared header and footer, mobile navigation, page transitions, a 404, edit mode that adds and removes pages, and fallback specs with 4 or more pages per blueprint. Accept: 'add a pricing page' adds a page and a navigation item without regenerating the rest.
- **Phase 3, Marketing sections to reference quality:** hero window rebuilt around domain data, feature bento with micro-UIs, tabbed tour, diagram section, pricing, testimonials, FAQ and footer, in the Part 4 order. Accept: Home for three different prompts passes the rubric.
- **Phase 4, App shell and data views:** sidebar, topbar, dashboard, list, detail, schedule or board, settings, billing, command palette, empty and loading states. Accept: the CRM prompt produces an app comparable to the Visitly screenshot in density and specificity.
- **Phase 5, Pipeline:** Part 7, in order. Accept: fallback rate under 5% across 20 prompts, first meaningful render under 30 seconds, linter passing.
- **Phase 6, Polish and QA:** states, motion audit, accessibility, performance budgets, responsive audit and visual regression baselines. Accept: the Part 10 checklist.

## Part 10. Rubric, test prompts and definition of done

**Rubric.** Score each screenshot from 1 to 5 on: hierarchy, hero realism, typography, colour discipline, spacing rhythm, content specificity, component polish, responsiveness, motion restraint, and distinctiveness from previous outputs. Ship at an average of 4 or higher with no score below 3.

**Six test prompts:**

1. Client CRM for a freelance designer (app)
2. Dispatch and scheduling for a plumbing company (operations dashboard)
3. Developer tool for tracing slow API requests (marketing, dark)
4. Online store for handmade ceramics (storefront)
5. Portfolio for a motion designer (portfolio)
6. Expense cards and bill pay for small businesses (fintech, photo led)

**Budgets.** LCP under 2.5 s on a mid-range phone (excluding AI image generation), CLS under 0.1, zero serious or critical axe issues, a full keyboard path through the header, pricing toggle and forms, AA text contrast, and no horizontal scroll at 390px.

**Definition of done.**

- All six prompts pass the rubric at all three widths.
- The same prompt run twice produces a visibly different art direction and different content.
- Every blueprint has 4 or more working pages.
- No lorem ipsum, no real logos, no real people as testimonials.
- Fallback rate under 5% across 20 prompts.
- Typecheck, lint, build and tests pass.
- README and `DESIGN_SPEC.md` are updated to match what was built.
