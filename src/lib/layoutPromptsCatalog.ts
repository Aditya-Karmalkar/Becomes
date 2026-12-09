/**
 * Distilled structural layout recipes and responsive grammar from `layout prompts.md`.
 * Selects targeted structural blueprints based on user intent without bloating the system prompt.
 */

export interface LayoutRecipe {
  id: string;
  sectionKey: string;
  title: string;
  keywords: RegExp;
  structuralSpec: string;
}

export const LAYOUT_PROMPTS_CORE_RULES = `ADVANCED UI PROMPT ARCHITECT & STRUCTURAL GRAMMAR:
Before writing any section fields, apply the 8-part Architect Plan in "layoutPlan":
1. Product Context (who it is for + problem solved)
2. Design Direction (specific visual discipline + contrast; never purple-indigo clichés; specific display/body pairing)
3. Layout Structure (1200-1360px container, 80px section rhythm; narrow 640px for standalone forms)
4. Page Sections (purposeful sequence: outcome Hero -> Problem -> Interactive Product Demo -> Proof/Numbers -> Pricing/Action -> Footer)
5. Component System (real working UI: DataTables, Grouped Bar Charts, Docs Callouts, Billing Usage Meters, Onboarding Wizards)
6. Visual Rules (1 chromatic accent + neutral/dark base, tabular-nums on all metrics/prices/dates, WCAG AA 4.5:1 contrast)
7. UI Content (domain-specific real KPIs, invoice rows, API blocks; zero "supercharge", "seamless", "all-in-one", or fake hype)
8. Interaction & Motion (tabs, period switchers, interactive steps, sort/filter state, scroll reveals)

STRUCTURAL SPACING & WIDGET DISCIPLINE:
- Group adjacent icon+label triggers with 8px gap, separate labeled controls by 16px, separate icon-only buttons by 4px.
- Inside metric/chart cards use horizontal dividers ONLY below header and above footer; use 24px desktop padding and 16px mobile padding.
- Tables keep cells single-line (whitespace-nowrap) with tabular-nums, status badge + icon (never color alone), and collapse grids cleanly left-to-right.`;

export const LAYOUT_PROMPT_RECIPES: LayoutRecipe[] = [
  {
    id: "features-3x2-or-floating",
    sectionKey: "feature-grid",
    title: "3x2 Icon Feature Grid / Floating 3-Column Bento Card",
    keywords: /(feature|capabilit|grid|benefit|platform|product|saas|tool|module)/i,
    structuralSpec:
      "Left-aligned header block (heading + restrained max-width subcopy) over either a 3-col x 2-row grid of 6 rounded-square icon blocks OR one floating rounded outer card split into wide left intro + 2x2 narrow feature columns with corner subtle grid texture.",
  },
  {
    id: "resource-cta-2x2",
    sectionKey: "resource-cta",
    title: "Editorial Intro + 2x2 Horizontal Resource Cards CTA",
    keywords: /(resource|guide|doc|learn|cta|explore|ecosystem|integration|template|starter)/i,
    structuralSpec:
      "Left-aligned header with headline, concise subcopy, and sub-label over a 2-col x 2-row grid of horizontal resource cards (left square icon mark + stacked title/description + trailing rightward arrow; 1 featured tinted card).",
  },
  {
    id: "milestone-timeline",
    sectionKey: "timeline",
    title: "4-Column Horizontal Baseline Milestone Timeline",
    keywords: /(timeline|roadmap|history|milestone|release|journey|changelog|quarter|q1|q2|2025|2026|2027)/i,
    structuralSpec:
      "Centered header over a horizontal baseline rule with circular nodes anchoring 4 evenly spaced milestone columns (leading calendar icon + date badge, bold title, 2-3 line copy, trailing arrow link). Reflows vertically on narrow viewports.",
  },
  {
    id: "team-grid",
    sectionKey: "team-grid",
    title: "Team Member Avatar Cards & Role Directory",
    keywords: /(team|founder|leadership|people|about|studio|agency|expert|instructor|doctor|advisor|faculty)/i,
    structuralSpec:
      "Split header (heading + subcopy left, outlined action right) over a 4-col or 2-col split grid of member cards: circular monogram/avatar, role badge pill, medium-weight name, muted title, and compact contact row.",
  },
  {
    id: "social-proof-tiles",
    sectionKey: "social-proof",
    title: "Framed 4-Stat Tiles & Monochrome Trust Row",
    keywords: /(stat|metric|number|proof|impact|result|benchmark|traction|outcome|growth)/i,
    structuralSpec:
      "One rounded outer card with 4 equal-width stat tiles (centered icon + prominent tabular numeral + short label), plus an optional bottom left-aligned Trust Row of partner marks.",
  },
  {
    id: "testimonials-carousel",
    sectionKey: "testimonials",
    title: "3-Card 5-Star Testimonials Carousel",
    keywords: /(testimonial|review|customer|story|quote|feedback|client|rating|case\s*study)/i,
    structuralSpec:
      "Centered header block over a 3-card interactive testimonial carousel with previous/next controls: 5-star row, bold quote headline, multi-line quote copy, and bottom author avatar + name + role attribution.",
  },
  {
    id: "newsletter-split",
    sectionKey: "newsletter",
    title: "2-Column Newsletter Split with Benefit Checkmarks",
    keywords: /(newsletter|subscribe|digest|dispatch|update|community|waitlist|mailing)/i,
    structuralSpec:
      "2-column split: left column has pill badge, heading, subcopy, email input, full-width subscribe button with trailing arrow, and checkmark benefit tags; right column displays a rounded interactive digest preview frame.",
  },
  {
    id: "dashboard-widgets",
    sectionKey: "dashboard-widgets",
    title: "540px Grouped Bar Chart Widget + Sortable Record Table",
    keywords: /(dashboard|analytics|crm|admin|tracker|report|ops|console|chart|table|kpi|finance|inventory|booking)/i,
    structuralSpec:
      "Self-contained 12px-radius dashboard grid combining a Recharts grouped vertical bar chart card (Mon-Sun rounded-top bars, header metric + trend badge, period dropdown, strictly 2 horizontal dividers) with a searchable single-line whitespace-nowrap table + row actions + pagination.",
  },
  {
    id: "contact-directory",
    sectionKey: "contact-section",
    title: "Centered Focused Form (640px) or 3-Band Studio Directory (1280px)",
    keywords: /(contact|support|inquir|book|consultation|office|studio|clinic|reach|location)/i,
    structuralSpec:
      "Either a clean 640px icon-prefixed contact form (email/subject/message + equal-width actions) OR a 1280px 3-band directory (General & Enquiries emails, Studio address & directions, Social channels & phone numbers).",
  },
  {
    id: "event-schedule",
    sectionKey: "timeline",
    title: "Ruled Event Schedule / Agenda Timetable",
    keywords: /(schedule|agenda|event|conference|summit|workshop|itinerary|program|festival)/i,
    structuralSpec:
      "Ruled schedule list pairing fixed-width tabular time ranges on the left with session titles, speakers, or tracks on the right inside a clean horizontal-divider band.",
  },
  {
    id: "docs-three-column",
    sectionKey: "docs-layout",
    title: "Three-Column Developer Docs (Sidebar + Prose/Code/Callouts + Outline)",
    keywords: /(docs|documentation|sdk|api\s*ref|reference|guide|manual|developer\s*portal|quickstart|webhook)/i,
    structuralSpec:
      "Three-column documentation workspace: collapsible left navigation groups with active link highlight, readable prose column with Note/Warning/Danger left-border callouts and dark multi-language copyable code block, plus right 'On this page' outline.",
  },
  {
    id: "billing-portal-usage",
    sectionKey: "billing-portal",
    title: "Customer Billing Portal (Plan Usage Meters + Invoice DataTable + Payment Card)",
    keywords: /(billing|invoice|subscription|payment\s*method|seat|usage\s*meter|quota|stripe|portal)/i,
    structuralSpec:
      "Max-w-5xl customer billing suite: current plan card with threshold-colored usage meters (<80% accent, 80-95% amber, >95% red + exact tabular numbers), invoice table with icon+text status badges (paid/pending/failed), and default payment method card.",
  },
  {
    id: "onboarding-wizard-4step",
    sectionKey: "onboarding-wizard",
    title: "Interactive 4-Step Workspace Onboarding Wizard",
    keywords: /(onboarding|setup|wizard|workspace\s*create|getting\s*started|invite|flow)/i,
    structuralSpec:
      "Centered interactive 4-step wizard card with animated 4px top progress bar and aria-live announcements: 1) Workspace name, 2) Team invites, 3) 3x2 selectable integration cards with checkmarks, 4) Confirmation summary.",
  },
  {
    id: "site-footer",
    sectionKey: "site-footer",
    title: "Multi-Column / Centered Brand Footer",
    keywords: /(footer|sitemap|full\s*page|landing|saas|storefront|website|app)/i,
    structuralSpec:
      "Clean footer anchor pairing brand mark + tagline, structured navigation links or columns on host surface/paper tokens, and single copyright baseline.",
  },
];

export function getMatchingLayoutPromptContext(prompt: string): string {
  const matched = LAYOUT_PROMPT_RECIPES.filter((r) => r.keywords.test(prompt));
  const selected =
    matched.length >= 2
      ? matched.slice(0, 5)
      : [
          ...matched,
          ...LAYOUT_PROMPT_RECIPES.filter(
            (r) =>
              !matched.some((m) => m.id === r.id) &&
              ["features-3x2-or-floating", "social-proof-tiles", "site-footer"].includes(r.id)
          ),
        ].slice(0, 4);

  const lines = selected.map(
    (r) => `- "${r.sectionKey}" (${r.title}): ${r.structuralSpec}`
  );

  return `${LAYOUT_PROMPTS_CORE_RULES}\n\nMATCHED LAYOUT PROMPT PATTERNS FOR THIS BRIEF:\n${lines.join("\n")}`;
}
