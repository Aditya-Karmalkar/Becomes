import type { Stage1Plan } from "@/engine/prompts/v2Prompts";

const WORKSPACE_COMPONENTS = ["MetricStrip", "DataTableCrud", "KanbanBoard", "ScheduleTimeline", "BillingView", "OnboardingFlow", "Section", "Container", "Split", "Grid", "Stack"];
const EXPLICIT_CREATIVE_REQUEST =
  /\b(?:unconventional|experimental|immersive)\b.{0,60}\b(?:site|website|experience|composition|layout|exhibit|story)\b|\b(?:editorial|narrative)\s+(?:site|website|experience|composition|layout|exhibit)\b/i;
const EXPLICIT_SINGLE_PAGE_REQUEST = /\b(single[- ]page|one[- ]page|one page only|1[- ]page)\b/i;
const EXPLICIT_HYBRID_REQUEST =
  /\b(?:separate|standalone|linked|working)\s+(?:web\s+)?(?:app|application|workspace|admin portal|control panel)\b|\b(?:also|plus)\s+(?:a|an|the\s+)?(?:working\s+)?(?:app|application|workspace|admin portal|control panel)\b|\b(?:marketing site|landing page)\b.{0,50}\b(?:and|plus)\b.{0,24}\b(?:(?:a|an|the)\s+)?(?:(?:separate|working)\s+)?(?:app|application|workspace|admin portal|control panel)\b/i;

function isSaasLandingRequest(prompt: string): boolean {
  const asksForSoftware = /\b(saas|software|developer tool|product-led)\b/i.test(prompt);
  const asksForLanding = /\b(landing page|marketing site|website|homepage)\b/i.test(prompt);
  return asksForSoftware && asksForLanding;
}

/** Repairs high-confidence SaaS page-role mistakes from the planner before composition. */
export function normalizePlanForRequest(prompt: string, plan: Stage1Plan): Stage1Plan {
  const singlePageOnly = EXPLICIT_SINGLE_PAGE_REQUEST.test(prompt);
  if (
    !isSaasLandingRequest(prompt) ||
    EXPLICIT_CREATIVE_REQUEST.test(prompt)
  ) {
    if (singlePageOnly) {
      const home = plan.pages.find((page) => page.path === "/") ?? plan.pages[0];
      if (home) return {
        ...plan,
        singlePageOnly: true,
        intentContract: plan.intentContract && { ...plan.intentContract, singlePageOnly: true },
        pages: [{ ...home, path: "/" }],
      };
    }
    return plan;
  }

  const wantsHybrid = !singlePageOnly && EXPLICIT_HYBRID_REQUEST.test(prompt);
  const pages = plan.pages.map((page) => ({ ...page, components: [...page.components] }));
  const homeIndex = pages.findIndex((page) => page.path === "/");
  const home = homeIndex >= 0
    ? pages.splice(homeIndex, 1)[0]
    : pages.shift() ?? {
        id: "home",
        path: "/",
        title: "Overview",
        surfaceType: "marketing" as const,
        components: [],
      };

  const normalizedHome = { ...home, path: "/", surfaceType: "marketing" as const };

  if (singlePageOnly) {
    return {
      ...plan,
      surfaceMode: "marketing",
      compositionPath: "fast",
      singlePageOnly: true,
      intentContract: plan.intentContract
        ? {
            ...plan.intentContract,
            surface: "marketing",
            compositionPath: "fast",
            singlePageOnly: true,
          }
        : {
            primaryJob: plan.tagline,
            surface: "marketing",
            compositionPath: "fast",
            singlePageOnly: true,
            requiredCapabilities: [],
          },
      pages: [normalizedHome],
    };
  }

  if (!wantsHybrid) {
    const marketingPages = pages.filter(
      (page) => page.path !== "/app" && page.surfaceType !== "workspace"
    );
    return {
      ...plan,
      surfaceMode: "marketing",
      compositionPath: plan.compositionPath,
      singlePageOnly: false,
      intentContract: plan.intentContract
        ? {
            ...plan.intentContract,
            surface: "marketing",
            compositionPath: plan.compositionPath,
            singlePageOnly: false,
          }
        : {
            primaryJob: plan.tagline,
            surface: "marketing",
            compositionPath: plan.compositionPath,
            singlePageOnly: false,
            requiredCapabilities: [],
          },
      pages: [normalizedHome, ...marketingPages].slice(0, 6),
    };
  }

  const workspaceIndex = pages.findIndex(
    (page) => page.path === "/app" || page.surfaceType === "workspace"
  );
  const workspace = workspaceIndex >= 0
    ? pages.splice(workspaceIndex, 1)[0]
    : {
        id: "workspace",
        path: "/app",
        title: "Workspace",
        surfaceType: "workspace" as const,
        components: [],
      };
  const workspaceComponents = workspace.components.filter((type) => WORKSPACE_COMPONENTS.includes(type));


  return {
    ...plan,
    surfaceMode: "hybrid",
    compositionPath: "fast",
    singlePageOnly: false,
    intentContract: plan.intentContract
      ? {
          ...plan.intentContract,
          surface: "hybrid",
          compositionPath: "fast",
          singlePageOnly: false,
        }
      : {
          primaryJob: plan.tagline,
          surface: "hybrid",
          compositionPath: "fast",
          singlePageOnly: false,
          requiredCapabilities: [],
        },
    pages: [
      normalizedHome,
      { ...workspace, path: "/app", surfaceType: "workspace" as const, components: workspaceComponents },
      ...pages,
    ].slice(0, 6),
  };
}
