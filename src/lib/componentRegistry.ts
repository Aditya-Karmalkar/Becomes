export interface RegistryComponentEntry {
  id: string;
  registry: "kibo-ui" | "ui-layouts" | "beui" | "rare-ui" | "libraries-dev" | "shadcn";
  importPath: string;
  role: string;
  bestFor: string;
}

export const INSTALLED_COMPONENT_CATALOG: RegistryComponentEntry[] = [
  {
    id: "@kibo-ui/announcement",
    registry: "kibo-ui",
    importPath: "@/components/ui/announcement",
    role: "Pill announcement tag + headline above hero H1",
    bestFor: "Product launches, free shipping notice, funding/version announcements",
  },
  {
    id: "@kibo-ui/status",
    registry: "kibo-ui",
    importPath: "@/components/ui/status",
    role: "Live status badge with ping dot (online/maintenance/degraded)",
    bestFor: "Developer APIs, SDK docs, operational SaaS headers",
  },
  {
    id: "@kibo-ui/comparison",
    registry: "kibo-ui",
    importPath: "@/components/ui/comparison",
    role: "Interactive drag slider comparing before vs after states",
    bestFor: "Legacy vs automated workflows, dark vs light, raw vs finished product",
  },
  {
    id: "@ui-layouts/marquee",
    registry: "ui-layouts",
    importPath: "@/components/ui/marquee",
    role: "Continuous infinite horizontal marquee strip",
    bestFor: "Partner companies, material provenance badges, studio disciplines",
  },
  {
    id: "@ui-layouts/tabs",
    registry: "ui-layouts",
    importPath: "@/components/ui/animated-tabs",
    role: "Motion shared-layout animated switcher tabs",
    bestFor: "Product workflows, multi-language SDK views, size/care guides",
  },
  {
    id: "@beui/tilt-card",
    registry: "beui",
    importPath: "@/components/ui/tilt-card",
    role: "Spring physics perspective tilt container on pointer hover",
    bestFor: "Featured hardware/physical product cards, showcase previews",
  },
  {
    id: "@rare-ui/fluid-orb",
    registry: "rare-ui",
    importPath: "@/components/ui/fluid-orb",
    role: "Atmospheric kinetic fluid orb visual",
    bestFor: "AI platforms, developer tools, digital design studios (NEVER retail stores)",
  },
  {
    id: "@rare-ui/faq",
    registry: "rare-ui",
    importPath: "@/components/ui/faq",
    role: "Spring conversational FAQ question/answer bubbles",
    bestFor: "Shipping/sizing Q&A, enterprise security questions, pricing answers",
  },
  {
    id: "@rare-ui/animated-counter",
    registry: "rare-ui",
    importPath: "@/components/ui/animated-counter",
    role: "Animated odometer digit counter for numeric metrics",
    bestFor: "Pricing monthly/annual numbers, live dashboard KPIs",
  },
  {
    id: "@rare-ui/scroll-progress",
    registry: "rare-ui",
    importPath: "@/components/ui/scroll-progress",
    role: "Floating scroll progress ring & interactive section index pill",
    bestFor: "Multi-section landing pages, storefronts, documentation",
  },
  {
    id: "@ui-layouts/progressive-carousel",
    registry: "ui-layouts",
    importPath: "@/components/ui/progressive-carousel",
    role: "Auto-advancing walkthrough carousel with live progress bars",
    bestFor: "Product tour slides, step-by-step features, material specs",
  },
  {
    id: "prompts-md/portal-stage",
    registry: "ui-layouts",
    importPath: "@/components/PromptsSections",
    role: "Scroll-linked parting portal shutters with stroke numeral & rotating seal",
    bestFor: "High-craft launches, record labels, editorial cultural platforms",
  },
  {
    id: "prompts-md/event-stream",
    registry: "beui",
    importPath: "@/components/PromptsSections",
    role: "Split trace stream viewer + 3-col bento observatory + 4-col metrics grid",
    bestFor: "Dark-tech observability, telemetry, developer APIs, regression dashboards",
  },
  {
    id: "prompts-md/neo-brutal-blocks",
    registry: "kibo-ui",
    importPath: "@/components/PromptsSections",
    role: "Problem vs Solution split cards, connected 01-02-03 process flow, and closing banner",
    bestFor: "Bold SaaS differentiation, neo-brutalist products, conversion sections",
  },
  {
    id: "libraries-dev/border-beam",
    registry: "libraries-dev",
    importPath: "border-beam",
    role: "Animated border light (md, line, pulse-inner, pulse-outside)",
    bestFor: "AI prompt inputs, dark terminal windows, highlighted active containers",
  },
  {
    id: "libraries-dev/thinking-orbs",
    registry: "libraries-dev",
    importPath: "thinking-orbs",
    role: "2D dotted 3D-projection orb for active AI work",
    bestFor: "Real >2s generation/loading states next to concise labels",
  },
];

let liveRegistrySummaryCache: string | null = null;
let liveRegistryFetchedAt = 0;

/**
 * Fetches compact registry indexes from configured shadcn registries in components.json
 * (cached for 15 minutes) so the runtime model stays aware of live MCP/registry items.
 */
export async function getLiveRegistryContext(): Promise<string> {
  const now = Date.now();
  if (liveRegistrySummaryCache && now - liveRegistryFetchedAt < 15 * 60 * 1000) {
    return liveRegistrySummaryCache;
  }

  const installedLines = INSTALLED_COMPONENT_CATALOG.map(
    (c) => `- ${c.id} (${c.registry}): ${c.role}. Use for: ${c.bestFor}`
  ).join("\n");

  const sources: Array<[string, string]> = [
    ["kibo-ui", "https://www.kibo-ui.com/r/registry.json"],
    ["ui-layouts", "https://ui-layouts.com/r/registry.json"],
    ["beui", "https://beui.dev/r/registry.json"],
    [
      "rare-ui",
      "https://raw.githubusercontent.com/swamimalode07/rare-ui/main/public/r/registry.json",
    ],
  ];

  const remoteSummaries: string[] = [];

  await Promise.all(
    sources.map(async ([name, url]) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1800);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return;
        const data = (await res.json()) as { items?: Array<{ name?: string }> };
        if (Array.isArray(data.items) && data.items.length > 0) {
          const sample = data.items
            .map((i) => i.name)
            .filter(Boolean)
            .slice(0, 14)
            .join(", ");
          remoteSummaries.push(`@${name} (${data.items.length} items): ${sample}`);
        }
      } catch {
        // Offline / slow registry fetch falls back to installed local catalog cleanly
      }
    })
  );

  liveRegistrySummaryCache =
    remoteSummaries.length > 0
      ? `INSTALLED & RE-SKINNED COMPONENTS (ACTIVE IN RUNTIME):\n${installedLines}\n\nCONNECTED REGISTRIES:\n${remoteSummaries.join("\n")}`
      : `INSTALLED & RE-SKINNED COMPONENTS (ACTIVE IN RUNTIME):\n${installedLines}`;
  liveRegistryFetchedAt = now;

  return liveRegistrySummaryCache;
}
