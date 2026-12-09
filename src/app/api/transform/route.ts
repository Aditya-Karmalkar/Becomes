import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getLiveRegistryContext } from "@/lib/componentRegistry";
import { DESIGN_SKILLS_SYSTEM_PROMPT } from "@/lib/designSkillsPrompt";
import { getMatchingLayoutPromptContext } from "@/lib/layoutPromptsCatalog";
import {
  generateFallbackSite,
  generatedSiteSchema,
  heroStyleSchema,
  sectionKindSchema,
  styleFamilySchema,
  type BlueprintKind,
  type StyleFamilyKind,
} from "@/lib/siteGenerator";
import { THEME_PRESETS, type ThemePresetId } from "@/lib/themes";
import { editSiteV2, generateSiteV2 } from "@/engine/generation/orchestrator";
import { getOpenRouterComposer, isOpenRouterConfigured } from "@/engine/providers/openrouter";
import { findDirection } from "@/engine/design/directionLibrary";
import {
  checkDailySpendBudget,
  checkVisitorRateLimit,
  FreeInferenceUnavailable,
  getCachedGeneration,
  getVisitorKey,
  isFreeOnlyDeployment,
  setCachedGeneration,
} from "@/engine/guardrails";
import { siteSpecV2Schema } from "@/engine/schemas/siteV2";
import { LIVING_STREAM, streamTransform, type LivingProgress } from "@/engine/living/protocol";
import { hasUsableRecoveryPages } from "@/engine/generation/pageCompleteness";

const V2_GENERATION_CACHE_VERSION = "product-exhibits-v3";

const requestSchema = z.object({
  prompt: z.string().min(1).max(3000),
  mode: z.enum(["initial", "edit"]).default("initial"),
  version: z.enum(["v1", "v2"]).default("v1"),
  skipCache: z.boolean().optional(),
  visualFirst: z.boolean().optional(),
  directionId: z.string().max(48).optional(),
  designModel: z.enum(["nemotron", "mistral", "stepfun"]).optional(),
  referenceImages: z.array(z.string().max(2_100_000).regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/)).max(2).optional(),
  preferredProviderOrder: z.array(z.enum(["openrouter", "gemini", "nvidia-nim", "groq"])).optional(),
  currentSpec: generatedSiteSchema.nullable().optional(),
  currentSpecV2: siteSpecV2Schema.nullable().optional(),
  currentPath: z.string().optional(),
  selectedNodeId: z.string().optional(),
});

function safeParseJson(raw: string): Record<string, unknown> | null {
  const withoutThink = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .trim();
  const fenceMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let candidate = fenceMatch?.[1]?.trim() ?? withoutThink;
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first !== -1 && last > first) {
    candidate = candidate.slice(first, last + 1);
  }
  const cleaned = candidate.replace(/,\s*([}\]])/g, "$1");
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function stripNulls(value: unknown): unknown {
  if (value === null || value === undefined) return undefined;
  if (Array.isArray(value)) {
    return value.map(stripNulls).filter((v) => v !== undefined);
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const cleaned = stripNulls(v);
      if (cleaned !== undefined) out[k] = cleaned;
    }
    return out;
  }
  return value;
}

function detectDomainFromText(text: string): BlueprintKind | null {
  const lower = text.toLowerCase();
  if (
    /(ecommerce|e-commerce|shop|storefront|\bstore\b|boutique|bakery|coffee\s*shop|kids\s*toys?|apparel|clothing|shoes|ceramics|product\s*catalog)/.test(
      lower
    )
  ) {
    return "ecommerce-storefront";
  }
  if (
    /(portfolio|design\s*studio|architecture|architect|photographer|agency\s*site|monograph|editorial)/.test(
      lower
    )
  ) {
    return "editorial-portfolio";
  }
  if (/(sdk|\bapi\b|developer\s*(tool|platform|docs)|magusd|cli|terminal)/.test(lower)) {
    return "dark-developer";
  }
  if (/(crm|admin\s*dashboard|ops\s*console|tracker|booking\s*app|internal\s*workspace)/.test(lower)) {
    return "saas-workspace";
  }
  if (/(ramp|spend\s*management|corporate\s*card|fintech|payroll|treasury|hr\s*platform|lattice|memberstack)/.test(lower)) {
    return "fintech-editorial";
  }
  if (/(ai\s*(agent|platform|marketing|video)|jasper|appcues|arcade|slidebean)/.test(lower)) {
    return "ai-platform";
  }
  return null;
}

function coerceBlueprint(
  raw: unknown,
  prompt: string,
  fallback: BlueprintKind,
  mode: "initial" | "edit"
): BlueprintKind {
  const val = typeof raw === "string" ? raw.toLowerCase().trim() : "";
  const valid: BlueprintKind[] = [
    "fintech-editorial",
    "dark-developer",
    "ai-platform",
    "saas-workspace",
    "ecommerce-storefront",
    "editorial-portfolio",
  ];
  const promptDomain = detectDomainFromText(prompt);

  if (promptDomain) {
    if (mode === "edit" && promptDomain !== fallback) {
      return promptDomain;
    }
    if (val === "saas-workspace" && promptDomain !== "saas-workspace") {
      return promptDomain;
    }
    if (!valid.includes(val as BlueprintKind)) {
      return promptDomain;
    }
  }

  if (valid.includes(val as BlueprintKind)) {
    if (
      val === "saas-workspace" &&
      !/(crm|dashboard|workspace|tracker|booking|admin|console)/i.test(prompt)
    ) {
      return "fintech-editorial";
    }
    return val as BlueprintKind;
  }

  return promptDomain ?? fallback;
}

function coerceStyleFamily(
  raw: unknown,
  prompt: string,
  blueprint: BlueprintKind
): StyleFamilyKind {
  const parsed = styleFamilySchema.safeParse(raw);
  const lowerP = prompt.toLowerCase();
  const combined = `${typeof raw === "string" ? raw : ""} ${prompt}`.toLowerCase();
  if (/(neo.?brutal|brutalist|hard\s*shadow|yellow.*black|cabinet\s*grotesk)/.test(combined)) {
    return "neo-brutal";
  }
  if (/\b(modern\s*white|white\s*email|light\s*theme|light\s*mode|clean\s*white)\b/.test(lowerP)) {
    return "modern-saas";
  }
  if (/(observability|telemetry|trace|event\s*stream|bento.*dark|dark.?tech)/.test(combined)) {
    return "dark-tech";
  }
  if (/(portal|shutter|record\s*label|festival|exhibition|statement\s*fold)/.test(combined)) {
    return "portal-editorial";
  }
  if (parsed.success) return parsed.data;
  if (blueprint === "dark-developer") return "dark-tech";
  return "modern-saas";
}

function coercePreset(
  raw: unknown,
  blueprint: BlueprintKind,
  styleFamily?: StyleFamilyKind
): ThemePresetId {
  if (typeof raw === "string") {
    const slug = raw.toLowerCase().trim();
    if (slug in THEME_PRESETS) return slug as ThemePresetId;
    for (const key of Object.keys(THEME_PRESETS) as ThemePresetId[]) {
      if (slug.includes(key)) return key;
    }
    if (/(brutal|yellow|mustard|lemon)/.test(slug)) {
      return "neo-brutal";
    }
    if (/(portal|amber)/.test(slug)) {
      return "portal-amber";
    }
    if (/(cobalt|sky|blue|sapphire|azure)/.test(slug)) {
      return blueprint === "dark-developer" ? "midnight-cobalt" : "cobalt-sky";
    }
    if (/(violet|purple|indigo|lavender)/.test(slug)) {
      return blueprint === "dark-developer" ? "midnight-galaxy" : "violet-studio";
    }
    if (/(emerald|mint|pine|sage|green|forest)/.test(slug)) {
      return "emerald-craft";
    }
    if (/(playful|bright|warm|sunny|terracotta|coral|orange)/.test(slug)) {
      return "warm-terracotta";
    }
    if (/(ocean|teal|cyan)/.test(slug)) {
      return "ocean-depths";
    }
    if (/(dark|tech)/.test(slug)) {
      return "dark-tech";
    }
  }
  if (styleFamily === "neo-brutal") return "neo-brutal";
  if (styleFamily === "dark-tech") return "dark-tech";
  if (styleFamily === "portal-editorial") return "portal-amber";
  if (blueprint === "ecommerce-storefront") return "warm-terracotta";
  if (blueprint === "editorial-portfolio") return "forest-canopy";
  if (blueprint === "dark-developer") return "midnight-cobalt";
  if (blueprint === "ai-platform") return "violet-studio";
  if (blueprint === "fintech-editorial") return "cobalt-sky";
  return "emerald-craft";
}

function isSafeCssColor(val: unknown): val is string {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  return /^(oklch|rgb|rgba|hsl|hsla)\([^)]+\)$|^#[0-9a-fA-F]{3,8}$/.test(trimmed);
}

export async function POST(req: Request) {
  if (req.headers.get("accept")?.includes(LIVING_STREAM)) {
    return streamTransform(req, (signal, progress) => transform(req, signal, progress));
  }
  return transform(req, req.signal);
}

async function transform(req: Request, signal: AbortSignal, progress?: LivingProgress) {
  try {
    const freeOnly = isFreeOnlyDeployment();
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const {
      prompt,
      mode,
      version,
      skipCache,
      visualFirst,
      directionId,
      designModel,
      referenceImages,
      preferredProviderOrder,
      currentSpec,
      currentSpecV2,
      currentPath,
      selectedNodeId,
    } = parsed.data;

    if (version === "v2") {
      // Launch guardrail 1: Per-visitor sliding-window rate limit
      const rate = checkVisitorRateLimit(getVisitorKey(req));
      if (!rate.allowed) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please retry shortly." },
          { status: 429, headers: { "Retry-After": String(rate.resetSeconds) } }
        );
      }

      const requestId = `req-${Date.now().toString(36)}`;
      if (mode === "edit" && currentSpecV2) {
        if (progress && Number(req.headers.get("x-becomes-revision")) !== currentSpecV2.revision) {
          return NextResponse.json({ error: "The transformation no longer matches this site revision." }, { status: 409 });
        }
        const edited = await editSiteV2({
          spec: currentSpecV2,
          instruction: prompt,
          currentPath: currentPath ?? "/",
          selectedNodeId,
          requestId,
          signal,
          progress,
        });
        if (edited.error) return NextResponse.json({ error: edited.error }, { status: 422 });
        if (progress && edited.spec.revision === currentSpecV2.revision && !edited.fullRegenerated) {
          return NextResponse.json({ error: "No validated edit was available. Try rephrasing your instruction." }, { status: 422 });
        }
        return NextResponse.json({
          version: "2.0",
          spec: edited.spec,
          fullRegenerated: edited.fullRegenerated,
          source: edited.spec.diagnostics?.fallbackUsed
            ? "fallback"
            : edited.spec.diagnostics?.provider ?? "nvidia-nim",
          model: edited.spec.diagnostics?.model,
        });
      }

      const direction = findDirection(directionId);
      if (directionId && !direction) {
        return NextResponse.json({ error: "Unknown design direction" }, { status: 400 });
      }
      const requestedModel = freeOnly ? undefined : designModel;
      const requestedProviders = freeOnly ? undefined : preferredProviderOrder;
      const useVisualCue = !freeOnly && visualFirst;
      const composer = isOpenRouterConfigured() ? getOpenRouterComposer() : undefined;
      const cacheVersion = JSON.stringify([V2_GENERATION_CACHE_VERSION, freeOnly, direction?.id, requestedModel, composer, requestedProviders]);
      const allowCache = !skipCache && !useVisualCue && !referenceImages?.length;

      // Launch guardrail 2: Normalized prompt response cache
      if (allowCache) {
        const cached = getCachedGeneration(prompt, cacheVersion);
        if (cached) {
          return NextResponse.json({
            version: "2.0",
            spec: cached.spec,
            imageQuery: cached.imageQuery,
            cached: true,
            source: "cache",
            model: cached.spec.diagnostics?.model,
          });
        }
      }

      // Launch guardrail 3: Daily spend budget cap
      const budget = checkDailySpendBudget();
      if (!freeOnly && !budget.allowed) {
        return NextResponse.json({ error: "Daily generation limit reached" }, { status: 429 });
      }

      const generated = await generateSiteV2({
        prompt,
        designDirection: direction,
        designModel: requestedModel,
        referenceImages,
        requestId,
        visualFirst: useVisualCue,
        preferredProviderOrder: requestedProviders,
        signal,
        progress,
      });

      const diagnostics = generated.spec.diagnostics;
      if (diagnostics?.incompletePaths?.length) {
        const usableStarter = hasUsableRecoveryPages(generated.spec, diagnostics.incompletePaths);
        const log = usableStarter ? console.info : console.warn;
        log(usableStarter ? "Transform API: recovered starter pages" : "Transform API: incomplete composition", {
          requestId,
          provider: diagnostics.provider,
          model: diagnostics.model,
          incompletePaths: diagnostics.incompletePaths,
          stageLatenciesMs: diagnostics.stageLatenciesMs,
          alternativeAttempted: diagnostics.alternativeAttempted,
          reason: diagnostics.degradedReason,
          repairs: diagnostics.repairs,
        });
        if (!usableStarter) {
          return NextResponse.json(
            { code: "incomplete-composition", error: /timeout|timed out|aborted/i.test(diagnostics.degradedReason ?? "")
              ? "The generation model timed out before finishing the requested pages. Try again with a shorter brief or generate one page first."
              : "Generation stopped before all pages were complete.", requestId },
            { status: 502 },
          );
        }
      }

      const validated = siteSpecV2Schema.safeParse(generated.spec);
      if (!validated.success) {
        console.warn("Transform API: invalid final site", {
          requestId,
          fields: validated.error.issues.map((issue) => issue.path.join(".")),
        });
        return NextResponse.json(
          { error: "Generation produced an invalid site. Try generating again.", requestId },
          { status: 502 },
        );
      }
      const site = validated.data;
      if (allowCache && !site.diagnostics?.fallbackUsed) {
        setCachedGeneration(prompt, site, generated.imageQuery, cacheVersion);
      }

      return NextResponse.json({
        version: "2.0",
        spec: site,
        imageQuery: generated.imageQuery,
        source: generated.spec.diagnostics?.fallbackUsed
          ? "fallback"
          : generated.spec.diagnostics?.provider ?? "nvidia-nim",
        model: generated.spec.diagnostics?.model,
      });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const baseSpec = currentSpec ?? generateFallbackSite(prompt);

    if (freeOnly || !apiKey || apiKey === "nvapi-paste-your-key-here") {
      return NextResponse.json({ spec: baseSpec, source: "fallback" });
    }

    const baseURL =
      process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1";
    const model =
      mode === "edit"
        ? process.env.NVIDIA_FAST_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b"
        : process.env.NVIDIA_PRIMARY_MODEL || "nvidia/nemotron-3-ultra-550b-a55b";

    const client = new OpenAI({ apiKey, baseURL, timeout: 24_000 });
    const registryContext = await getLiveRegistryContext();
    const layoutPromptContext = getMatchingLayoutPromptContext(prompt);

    const userMessage =
      mode === "edit" && currentSpec
        ? JSON.stringify({
            mode: "edit",
            instruction: prompt,
            currentSpec,
          })
        : prompt;

    const requestPayload = {
      model,
      messages: [
        {
          role: "system" as const,
          content: `${DESIGN_SKILLS_SYSTEM_PROMPT}\n\n${layoutPromptContext}\n\n${registryContext}`,
        },
        { role: "user" as const, content: userMessage },
      ],
      response_format: { type: "json_object" as const },
      temperature: mode === "edit" ? 0.2 : 0.45,
      max_tokens: 4500,
    };

    let completion = await client.chat.completions.create(requestPayload);
    let rawText = completion.choices[0]?.message?.content || "";
    let parsedJson = safeParseJson(rawText);

    if (!parsedJson) {
      completion = await client.chat.completions.create({
        ...requestPayload,
        temperature: 0.2,
      });
      rawText = completion.choices[0]?.message?.content || "";
      parsedJson = safeParseJson(rawText);
    }

    const candidate = parsedJson ? (stripNulls(parsedJson) as Record<string, unknown>) : null;

    if (!candidate) {
      console.warn("Transform API: model returned non-JSON, using domain fallback.");
      return NextResponse.json({ spec: baseSpec, source: "fallback" });
    }

    const blueprint = coerceBlueprint(
      candidate.blueprint,
      prompt,
      baseSpec.blueprint,
      mode
    );
    const domainBase =
      mode === "edit" && blueprint !== baseSpec.blueprint
        ? generateFallbackSite(`${blueprint} ${prompt}`)
        : baseSpec;
    const styleFamily = coerceStyleFamily(candidate.styleFamily, prompt, blueprint);
    const presetKey = coercePreset(candidate.themePreset, blueprint, styleFamily);
    const rawRadius =
      candidate.radiusStyle === "sharp" ||
      candidate.radiusStyle === "soft" ||
      candidate.radiusStyle === "pill"
        ? candidate.radiusStyle
        : blueprint === "ecommerce-storefront"
        ? "pill"
        : styleFamily === "dark-tech" ||
          blueprint === "editorial-portfolio" ||
          presetKey === "modern-minimalist" ||
          presetKey === "forest-canopy"
        ? "sharp"
        : "soft";

    const presetBase = THEME_PRESETS[presetKey];
    const candTheme =
      candidate.theme && typeof candidate.theme === "object"
        ? (candidate.theme as Record<string, unknown>)
        : null;
    const candMode =
      candTheme?.mode === "light" || candTheme?.mode === "dark"
        ? candTheme.mode
        : presetBase.mode;
    const explicitCustomSurface =
      /(cream|beige|yellow|pastel|custom\s*background|background\s*#|bg\s*#)/i.test(prompt);
    const useCustomColors = Boolean(
      explicitCustomSurface && candTheme && candMode === presetBase.mode
    );
    const resolvedTheme = {
      ...presetBase,
      mode: candMode,
      paper: useCustomColors && isSafeCssColor(candTheme?.paper) ? candTheme.paper : presetBase.paper,
      paper2: useCustomColors && isSafeCssColor(candTheme?.paper2) ? candTheme.paper2 : presetBase.paper2,
      surface: useCustomColors && isSafeCssColor(candTheme?.surface) ? candTheme.surface : presetBase.surface,
      ink: useCustomColors && isSafeCssColor(candTheme?.ink) ? candTheme.ink : presetBase.ink,
      inkMuted: useCustomColors && isSafeCssColor(candTheme?.inkMuted) ? candTheme.inkMuted : presetBase.inkMuted,
      inkSubtle: useCustomColors && isSafeCssColor(candTheme?.inkSubtle) ? candTheme.inkSubtle : presetBase.inkSubtle,
      rule: useCustomColors && isSafeCssColor(candTheme?.rule) ? candTheme.rule : presetBase.rule,
      ruleStrong: useCustomColors && isSafeCssColor(candTheme?.ruleStrong) ? candTheme.ruleStrong : presetBase.ruleStrong,
      accent: isSafeCssColor(candTheme?.accent) ? candTheme.accent : presetBase.accent,
      accentHover: isSafeCssColor(candTheme?.accentHover) ? candTheme.accentHover : presetBase.accentHover,
      accentSoft: isSafeCssColor(candTheme?.accentSoft) ? candTheme.accentSoft : presetBase.accentSoft,
      accentBorder: isSafeCssColor(candTheme?.accentBorder) ? candTheme.accentBorder : presetBase.accentBorder,
      accentInk: isSafeCssColor(candTheme?.accentInk) ? candTheme.accentInk : presetBase.accentInk,
      fontMood:
        candTheme?.fontMood === "saas" ||
        candTheme?.fontMood === "editorial" ||
        candTheme?.fontMood === "technical"
          ? candTheme.fontMood
          : presetBase.fontMood,
      radiusStyle: rawRadius,
    };

    const rawNav = Array.isArray(candidate.navItems)
      ? candidate.navItems
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 6)
      : baseSpec.navItems;

    const rawProducts = Array.isArray(candidate.products)
      ? candidate.products
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
          .map((p, idx) => ({
            id: typeof p.id === "string" ? p.id : `prod-${idx}`,
            name: typeof p.name === "string" ? p.name : "Featured item",
            category: typeof p.category === "string" ? p.category : "Collection",
            price:
              typeof p.price === "number"
                ? p.price
                : Number(String(p.price || "39").replace(/[^0-9.]/g, "")) || 39,
            badge: typeof p.badge === "string" ? p.badge : undefined,
            description:
              typeof p.description === "string"
                ? p.description
                : "Crafted for everyday use.",
            imagePrompt: typeof p.imagePrompt === "string" ? p.imagePrompt : undefined,
          }))
      : baseSpec.products;

    const rawProjects = Array.isArray(candidate.projects)
      ? candidate.projects
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
          .map((p, idx) => ({
            id: typeof p.id === "string" ? p.id : `proj-${idx}`,
            title: typeof p.title === "string" ? p.title : "Selected Commission",
            client: typeof p.client === "string" ? p.client : "Independent Client",
            year: typeof p.year === "string" ? p.year : "2026",
            discipline: typeof p.discipline === "string" ? p.discipline : "Product Design",
            summary:
              typeof p.summary === "string"
                ? p.summary
                : "Designed and engineered directly in the medium.",
            outcome:
              typeof p.outcome === "string"
                ? p.outcome
                : "Shipped to production",
          }))
      : baseSpec.projects;

    const rawFeatures = Array.isArray(candidate.features)
      ? candidate.features
          .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === "object"))
          .slice(0, 4)
          .map((f, idx) => ({
            id: typeof f.id === "string" ? f.id : `feat-${idx}`,
            title: typeof f.title === "string" ? f.title : baseSpec.features[0].title,
            description:
              typeof f.description === "string"
                ? f.description
                : baseSpec.features[0].description,
            bullets: Array.isArray(f.bullets)
              ? f.bullets.filter((b): b is string => typeof b === "string").slice(0, 5)
              : baseSpec.features[0].bullets,
            widgetKind: f.widgetKind === "chart" ? ("chart" as const) : ("approvals" as const),
            widgetTitle:
              typeof f.widgetTitle === "string" ? f.widgetTitle : "Live overview",
            widgetItems: Array.isArray(f.widgetItems)
              ? f.widgetItems
                  .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === "object"))
                  .map((w, wIdx) => ({
                    id: typeof w.id === "string" ? w.id : `wi-${wIdx}`,
                    label: typeof w.label === "string" ? w.label : "Item",
                    value: typeof w.value === "string" ? w.value : "Active",
                    status: typeof w.status === "string" ? w.status : "Ready",
                  }))
              : baseSpec.features[0].widgetItems,
          }))
      : baseSpec.features;

    const heroVisual =
      candidate.heroVisual === "fluid-orb" && blueprint !== "ecommerce-storefront"
        ? ("fluid-orb" as const)
        : ("auto" as const);

    const omitPricing =
      blueprint === "ecommerce-storefront" ||
      blueprint === "editorial-portfolio" ||
      blueprint === "saas-workspace";

    const heroStyleParsed = heroStyleSchema.safeParse(candidate.heroStyle);
    const lowerPrompt = prompt.toLowerCase();
    const wantsExplicitLight =
      /\b(modern\s*white|white\s*email|light\s*theme|light\s*mode|clean\s*white|pastel)\b/.test(
        lowerPrompt
      );
    const coercedHeroStyle =
      /(scenic|mountain|meadow|landscape|haven|afternoon|bookkeeping|peaceful|nature\s*photo)/.test(
        lowerPrompt
      )
        ? ("scenic-horizon" as const)
        : /(integration\s*(network|hub|map)|converg|ecosystem|synvix|synthetic\s*eye|connected\s*world)/.test(
            lowerPrompt
          )
        ? ("integration-network" as const)
        : /(saturated|mailum|email\s*security|cobalt\s*hero|bold\s*blue\s*hero|overlapping\s*window)/.test(
            lowerPrompt
          )
        ? ("saturated-stage" as const)
        : wantsExplicitLight
        ? heroStyleParsed.success && heroStyleParsed.data !== "shader-terminal"
          ? heroStyleParsed.data
          : ("centered-beam" as const)
        : blueprint === "dark-developer" || styleFamily === "dark-tech"
        ? ("shader-terminal" as const)
        : heroStyleParsed.success
        ? heroStyleParsed.data
        : domainBase.heroStyle;

    const allowPortalStage =
      styleFamily === "portal-editorial" ||
      /(portal|shutter|manifesto|record\s*label|monograph|exhibition)/.test(lowerPrompt);

    const validSections = Array.isArray(candidate.sections)
      ? candidate.sections
          .map((s) => sectionKindSchema.safeParse(s))
          .filter((r) => r.success)
          .map((r) => r.data)
          .filter((s) => (s === "portal-stage" ? allowPortalStage : true))
      : baseSpec.sections;

    const validComponentsUsed = Array.isArray(candidate.componentsUsed)
      ? candidate.componentsUsed.filter((x): x is string => typeof x === "string").slice(0, 12)
      : baseSpec.componentsUsed;

    const rawAnnouncement =
      candidate.announcementSpec &&
      typeof candidate.announcementSpec === "object" &&
      typeof (candidate.announcementSpec as Record<string, unknown>).title === "string"
        ? {
            tag:
              typeof (candidate.announcementSpec as Record<string, unknown>).tag === "string"
                ? ((candidate.announcementSpec as Record<string, unknown>).tag as string)
                : "New",
            title: (candidate.announcementSpec as Record<string, unknown>).title as string,
          }
        : undefined;

    const rawStatusBadge =
      candidate.statusBadge &&
      typeof candidate.statusBadge === "object" &&
      typeof (candidate.statusBadge as Record<string, unknown>).label === "string"
        ? {
            state: (["online", "offline", "maintenance", "degraded"].includes(
              String((candidate.statusBadge as Record<string, unknown>).state)
            )
              ? String((candidate.statusBadge as Record<string, unknown>).state)
              : "online") as "online" | "offline" | "maintenance" | "degraded",
            label: (candidate.statusBadge as Record<string, unknown>).label as string,
          }
        : undefined;

    const rawTabs = Array.isArray(candidate.tabItems)
      ? candidate.tabItems
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
          .slice(0, 5)
          .map((t, idx) => ({
            id: typeof t.id === "string" ? t.id : `tab-${idx}`,
            label: typeof t.label === "string" ? t.label : `View ${idx + 1}`,
            headline: typeof t.headline === "string" ? t.headline : "Overview",
            detail: typeof t.detail === "string" ? t.detail : "",
            metricLabel: typeof t.metricLabel === "string" ? t.metricLabel : undefined,
            metricValue: typeof t.metricValue === "string" ? t.metricValue : undefined,
          }))
      : baseSpec.tabItems;

    const rawFaq = Array.isArray(candidate.faqItems)
      ? candidate.faqItems
          .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === "object"))
          .slice(0, 6)
          .map((q, idx) => ({
            id: typeof q.id === "string" ? q.id : `faq-${idx}`,
            question: typeof q.question === "string" ? q.question : "Question",
            answer: typeof q.answer === "string" ? q.answer : "",
          }))
      : baseSpec.faqItems;

    const safeLeftPts =
      candidate.comparisonSpec &&
      typeof candidate.comparisonSpec === "object" &&
      Array.isArray((candidate.comparisonSpec as Record<string, unknown>).leftPoints)
        ? ((candidate.comparisonSpec as Record<string, unknown>).leftPoints as unknown[])
            .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
            .slice(0, 4)
        : [];
    const safeRightPts =
      candidate.comparisonSpec &&
      typeof candidate.comparisonSpec === "object" &&
      Array.isArray((candidate.comparisonSpec as Record<string, unknown>).rightPoints)
        ? ((candidate.comparisonSpec as Record<string, unknown>).rightPoints as unknown[])
            .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
            .slice(0, 4)
        : [];

    const rawComparison =
      candidate.comparisonSpec &&
      typeof candidate.comparisonSpec === "object" &&
      typeof (candidate.comparisonSpec as Record<string, unknown>).leftTitle === "string" &&
      typeof (candidate.comparisonSpec as Record<string, unknown>).rightTitle === "string"
        ? {
            title:
              typeof (candidate.comparisonSpec as Record<string, unknown>).title === "string"
                ? ((candidate.comparisonSpec as Record<string, unknown>).title as string)
                : undefined,
            leftLabel:
              typeof (candidate.comparisonSpec as Record<string, unknown>).leftLabel === "string"
                ? ((candidate.comparisonSpec as Record<string, unknown>).leftLabel as string)
                : "Before",
            leftTitle: (candidate.comparisonSpec as Record<string, unknown>).leftTitle as string,
            leftPoints: safeLeftPts.length > 0 ? safeLeftPts : ["Manual steps"],
            rightLabel:
              typeof (candidate.comparisonSpec as Record<string, unknown>).rightLabel === "string"
                ? ((candidate.comparisonSpec as Record<string, unknown>).rightLabel as string)
                : "After",
            rightTitle: (candidate.comparisonSpec as Record<string, unknown>).rightTitle as string,
            rightPoints: safeRightPts.length > 0 ? safeRightPts : ["Automated workflow"],
          }
        : domainBase.comparisonSpec;

    const candContrast =
      candidate.contrastBand && typeof candidate.contrastBand === "object"
        ? (candidate.contrastBand as Record<string, unknown>)
        : null;
    const rawPillars =
      candContrast && Array.isArray(candContrast.pillars)
        ? candContrast.pillars
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
            .map((p) => ({
              title: typeof p.title === "string" && p.title.trim() ? p.title : "Principle",
              detail: typeof p.detail === "string" ? p.detail : "",
            }))
            .slice(0, 4)
        : [];
    const safeContrastBand =
      candContrast &&
      typeof candContrast.headline === "string" &&
      candContrast.headline.trim().length > 0 &&
      typeof candContrast.subcopy === "string" &&
      rawPillars.length > 0
        ? {
            headline: candContrast.headline,
            subcopy: candContrast.subcopy,
            pillars: rawPillars,
          }
        : domainBase.contrastBand;

    const candPricing =
      !omitPricing && candidate.pricing && typeof candidate.pricing === "object"
        ? (candidate.pricing as Record<string, unknown>)
        : null;
    const rawTiers =
      candPricing && Array.isArray(candPricing.tiers)
        ? candPricing.tiers
            .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
            .slice(0, 4)
            .map((t) => {
              const feats = Array.isArray(t.features)
                ? t.features.filter((f): f is string => typeof f === "string" && f.trim().length > 0).slice(0, 6)
                : [];
              return {
                name: typeof t.name === "string" && t.name.trim() ? t.name : "Plan",
                monthlyPrice: typeof t.monthlyPrice === "string" ? t.monthlyPrice : "$29",
                annualPrice: typeof t.annualPrice === "string" ? t.annualPrice : "$24",
                description: typeof t.description === "string" ? t.description : "",
                features: feats.length > 0 ? feats : ["Core access"],
                cta: typeof t.cta === "string" && t.cta.trim() ? t.cta : "Get started",
                highlighted: Boolean(t.highlighted),
              };
            })
        : [];
    const rawComparisonRows =
      candPricing && Array.isArray(candPricing.comparisonRows)
        ? candPricing.comparisonRows
            .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
            .slice(0, 8)
            .map((r, idx) => {
              const vals = Array.isArray(r.values)
                ? r.values.slice(0, rawTiers.length || 3).map((v) => Boolean(v))
                : rawTiers.map((_, i) => i > 0);
              while (vals.length < Math.max(2, rawTiers.length)) {
                vals.push(vals.length >= 1);
              }
              return {
                feature:
                  typeof r.feature === "string" && r.feature.trim()
                    ? r.feature
                    : `Capability ${idx + 1}`,
                values: vals,
              };
            })
        : undefined;
    const safePricing = omitPricing
      ? undefined
      : candPricing &&
        typeof candPricing.title === "string" &&
        typeof candPricing.subtitle === "string" &&
        rawTiers.length > 0
      ? {
          title: candPricing.title,
          subtitle: candPricing.subtitle,
          tiers: rawTiers,
          comparisonRows:
            rawComparisonRows && rawComparisonRows.length > 0 ? rawComparisonRows : undefined,
        }
      : domainBase.pricing;

    const candMockup =
      typeof candidate.heroMockup === "object" && candidate.heroMockup
        ? (candidate.heroMockup as Record<string, unknown>)
        : {};
    const safeSidebar = Array.isArray(candMockup.sidebarItems)
      ? candMockup.sidebarItems
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 6)
      : domainBase.heroMockup.sidebarItems;
    const safeMetrics = Array.isArray(candMockup.metrics)
      ? candMockup.metrics
          .slice(0, 4)
          .map((m, idx) => {
            if (typeof m === "string") {
              const parts = m.split(/[:\-—]/).map((s) => s.trim());
              return {
                label: parts[0] || `Metric ${idx + 1}`,
                value: parts[1] || m,
                delta: "Active",
              };
            }
            if (m && typeof m === "object") {
              const obj = m as Record<string, unknown>;
              const lbl =
                typeof obj.label === "string"
                  ? obj.label
                  : typeof obj.title === "string"
                  ? obj.title
                  : typeof obj.name === "string"
                  ? obj.name
                  : `Metric ${idx + 1}`;
              const val =
                typeof obj.value === "string"
                  ? obj.value
                  : typeof obj.value === "number"
                  ? String(obj.value)
                  : typeof obj.amount === "string"
                  ? obj.amount
                  : "Active";
              const dlt =
                typeof obj.delta === "string"
                  ? obj.delta
                  : typeof obj.change === "string"
                  ? obj.change
                  : "On track";
              return { label: lbl, value: val, delta: dlt };
            }
            return null;
          })
          .filter(
            (x): x is { label: string; value: string; delta: string } => x !== null
          )
      : domainBase.heroMockup.metrics;
    const safeRows = Array.isArray(candMockup.rows)
      ? candMockup.rows
          .slice(0, 6)
          .map((r, idx) => {
            if (typeof r === "string") {
              return {
                name: r,
                detail: "Verified",
                amount: "—",
                status: "Active",
              };
            }
            if (r && typeof r === "object") {
              const obj = r as Record<string, unknown>;
              return {
                name:
                  typeof obj.name === "string"
                    ? obj.name
                    : typeof obj.title === "string"
                    ? obj.title
                    : `Record ${idx + 1}`,
                detail: typeof obj.detail === "string" ? obj.detail : "Standard",
                amount:
                  typeof obj.amount === "string"
                    ? obj.amount
                    : typeof obj.amount === "number"
                    ? String(obj.amount)
                    : typeof obj.value === "string"
                    ? obj.value
                    : "Active",
                status: typeof obj.status === "string" ? obj.status : "Ready",
              };
            }
            return null;
          })
          .filter(
            (x): x is { name: string; detail: string; amount: string; status: string } =>
              x !== null
          )
      : domainBase.heroMockup.rows;
    const safeChartSeries = Array.isArray(candMockup.chartSeries)
      ? candMockup.chartSeries
          .map((n) => (typeof n === "number" ? n : Number(n)))
          .filter((n) => Number.isFinite(n))
          .slice(0, 24)
      : domainBase.heroMockup.chartSeries;

    const candPS =
      candidate.problemSolution && typeof candidate.problemSolution === "object"
        ? (candidate.problemSolution as Record<string, unknown>)
        : null;
    const safeProblems =
      candPS && Array.isArray(candPS.problems)
        ? candPS.problems.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 5)
        : [];
    const safeSolutions =
      candPS && Array.isArray(candPS.solutions)
        ? candPS.solutions.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 5)
        : [];
    const rawProblemSolution =
      candPS && safeProblems.length > 0 && safeSolutions.length > 0
        ? {
            title: typeof candPS.title === "string" ? candPS.title : undefined,
            problemTitle:
              typeof candPS.problemTitle === "string" ? candPS.problemTitle : "Before",
            problems: safeProblems,
            solutionTitle:
              typeof candPS.solutionTitle === "string" ? candPS.solutionTitle : "With us",
            solutions: safeSolutions,
          }
        : domainBase.problemSolution;

    const rawProcessSteps = Array.isArray(candidate.processSteps)
      ? candidate.processSteps
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
          .slice(0, 5)
          .map((s, idx) => ({
            step: typeof s.step === "string" ? s.step : `0${idx + 1}`,
            title: typeof s.title === "string" ? s.title : `Step ${idx + 1}`,
            detail: typeof s.detail === "string" ? s.detail : "",
          }))
      : domainBase.processSteps;

    const rawMetricsGrid = Array.isArray(candidate.metricsGrid)
      ? candidate.metricsGrid
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
          .slice(0, 4)
          .map((m, idx) => ({
            value:
              typeof m.value === "string" || typeof m.value === "number"
                ? String(m.value)
                : "99.9",
            unit: typeof m.unit === "string" ? m.unit : undefined,
            label: typeof m.label === "string" ? m.label : `Metric ${idx + 1}`,
          }))
      : domainBase.metricsGrid;

    const candEvt =
      candidate.eventStream && typeof candidate.eventStream === "object"
        ? (candidate.eventStream as Record<string, unknown>)
        : null;
    const rawStreamEvents =
      candEvt && Array.isArray(candEvt.events)
        ? candEvt.events
            .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === "object"))
            .slice(0, 6)
            .map((e, idx) => ({
              id: typeof e.id === "string" ? e.id : `evt-${idx}`,
              span: typeof e.span === "string" ? e.span : `span.${idx + 1}`,
              detail: typeof e.detail === "string" ? e.detail : "18ms",
              startPct: typeof e.startPct === "number" ? e.startPct : idx * 14,
              widthPct: typeof e.widthPct === "number" ? e.widthPct : 28,
              status: (["ok", "warn", "active"].includes(String(e.status))
                ? String(e.status)
                : "ok") as "ok" | "warn" | "active",
            }))
        : [];
    const rawEventStream =
      candEvt && rawStreamEvents.length > 0
        ? {
            title: typeof candEvt.title === "string" ? candEvt.title : undefined,
            traceId:
              typeof candEvt.traceId === "string" ? candEvt.traceId : "tr_01J9KX",
            duration:
              typeof candEvt.duration === "string" ? candEvt.duration : "142ms",
            events: rawStreamEvents,
          }
        : domainBase.eventStream;

    const candFold =
      candidate.statementFold && typeof candidate.statementFold === "object"
        ? (candidate.statementFold as Record<string, unknown>)
        : null;
    const rawStatementFold =
      candFold && typeof candFold.statement === "string"
        ? {
            label: typeof candFold.label === "string" ? candFold.label : "Manifesto",
            statement: candFold.statement,
            highlight: typeof candFold.highlight === "string" ? candFold.highlight : "",
            indexNumeral:
              typeof candFold.indexNumeral === "string" ? candFold.indexNumeral : "01",
          }
        : domainBase.statementFold;

    const rawBlogPosts = Array.isArray(candidate.blogPosts)
      ? candidate.blogPosts
          .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === "object"))
          .slice(0, 5)
          .map((b) => ({
            title: typeof b.title === "string" ? b.title : "Release note",
            category: typeof b.category === "string" ? b.category : "Product",
            date: typeof b.date === "string" ? b.date : "2026",
            summary: typeof b.summary === "string" ? b.summary : "",
          }))
      : domainBase.blogPosts;

    const rawFeatureGridItems = Array.isArray(candidate.featureGridItems)
      ? candidate.featureGridItems
          .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === "object"))
          .slice(0, 6)
          .map((f, idx) => ({
            title: typeof f.title === "string" ? f.title : `Capability ${idx + 1}`,
            description: typeof f.description === "string" ? f.description : "",
            icon: typeof f.icon === "string" ? f.icon : undefined,
          }))
      : undefined;

    const rawResourceCards = Array.isArray(candidate.resourceCards)
      ? candidate.resourceCards
          .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
          .slice(0, 4)
          .map((c, idx) => ({
            title: typeof c.title === "string" ? c.title : `Guide ${idx + 1}`,
            description: typeof c.description === "string" ? c.description : "",
            featured: typeof c.featured === "boolean" ? c.featured : idx === 0,
          }))
      : undefined;

    const rawMilestones = Array.isArray(candidate.milestones)
      ? candidate.milestones
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
          .slice(0, 4)
          .map((m, idx) => ({
            date: typeof m.date === "string" ? m.date : `Q${idx + 1} 2026`,
            title: typeof m.title === "string" ? m.title : `Milestone ${idx + 1}`,
            description: typeof m.description === "string" ? m.description : "",
            linkLabel: typeof m.linkLabel === "string" ? m.linkLabel : undefined,
          }))
      : undefined;

    const rawTeamMembers = Array.isArray(candidate.teamMembers)
      ? candidate.teamMembers
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
          .slice(0, 8)
          .map((t, idx) => ({
            name: typeof t.name === "string" ? t.name : `Member ${idx + 1}`,
            role: typeof t.role === "string" ? t.role : "Specialist",
            department: typeof t.department === "string" ? t.department : undefined,
            email: typeof t.email === "string" ? t.email : undefined,
          }))
      : undefined;

    const rawTestimonials = Array.isArray(candidate.testimonials)
      ? candidate.testimonials
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
          .slice(0, 6)
          .map((t, idx) => ({
            title: typeof t.title === "string" ? t.title : undefined,
            quote: typeof t.quote === "string" ? t.quote : "Reliable workflows from day one.",
            author: typeof t.author === "string" ? t.author : `Customer ${idx + 1}`,
            role: typeof t.role === "string" ? t.role : "Operations Lead",
            rating: typeof t.rating === "number" ? t.rating : 5,
          }))
      : undefined;

    const candNewsletter =
      candidate.newsletterSpec && typeof candidate.newsletterSpec === "object"
        ? (candidate.newsletterSpec as Record<string, unknown>)
        : null;
    const rawNewsletterSpec =
      candNewsletter && typeof candNewsletter.title === "string"
        ? {
            badge: typeof candNewsletter.badge === "string" ? candNewsletter.badge : undefined,
            title: candNewsletter.title,
            subcopy: typeof candNewsletter.subcopy === "string" ? candNewsletter.subcopy : "",
            ctaLabel: typeof candNewsletter.ctaLabel === "string" ? candNewsletter.ctaLabel : undefined,
            benefits: Array.isArray(candNewsletter.benefits)
              ? candNewsletter.benefits
                  .filter((b): b is string => typeof b === "string" && b.trim().length > 0)
                  .slice(0, 3)
              : undefined,
          }
        : undefined;

    const candContact =
      candidate.contactInfo && typeof candidate.contactInfo === "object"
        ? (candidate.contactInfo as Record<string, unknown>)
        : null;
    const rawContactInfo =
      candContact && typeof candContact.title === "string"
        ? {
            title: candContact.title,
            subtitle: typeof candContact.subtitle === "string" ? candContact.subtitle : "",
            mode: (candContact.mode === "directory" ? "directory" : "form") as "form" | "directory",
            generalEmail:
              typeof candContact.generalEmail === "string" ? candContact.generalEmail : undefined,
            enquiriesEmail:
              typeof candContact.enquiriesEmail === "string" ? candContact.enquiriesEmail : undefined,
            address: typeof candContact.address === "string" ? candContact.address : undefined,
            phone: typeof candContact.phone === "string" ? candContact.phone : undefined,
          }
        : undefined;

    const candDash =
      candidate.dashboardWidget && typeof candidate.dashboardWidget === "object"
        ? (candidate.dashboardWidget as Record<string, unknown>)
        : null;
    const safeDashSeries =
      candDash && Array.isArray(candDash.series)
        ? candDash.series
            .filter((pt): pt is Record<string, unknown> => Boolean(pt && typeof pt === "object"))
            .slice(0, 7)
            .map((pt, idx) => ({
              day: typeof pt.day === "string" ? pt.day : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][idx] ?? `D${idx + 1}`,
              primary: typeof pt.primary === "number" ? pt.primary : 42 + idx * 8,
              secondary: typeof pt.secondary === "number" ? pt.secondary : 26 + idx * 5,
            }))
        : [];
    const rawDashboardWidget =
      candDash && typeof candDash.metricValue === "string" && safeDashSeries.length >= 3
        ? {
            metricValue: candDash.metricValue,
            metricLabel:
              typeof candDash.metricLabel === "string" ? candDash.metricLabel : "Weekly throughput",
            delta: typeof candDash.delta === "string" ? candDash.delta : "+18%",
            secondaryLeft:
              typeof candDash.secondaryLeft === "string" ? candDash.secondaryLeft : undefined,
            secondaryRight:
              typeof candDash.secondaryRight === "string" ? candDash.secondaryRight : undefined,
            series: safeDashSeries,
          }
        : undefined;

    const candDocs =
      candidate.docsSpec && typeof candidate.docsSpec === "object"
        ? (candidate.docsSpec as Record<string, unknown>)
        : null;
    const safeDocsSections =
      candDocs && Array.isArray(candDocs.sections)
        ? candDocs.sections
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
            .slice(0, 6)
            .map((s, idx) => ({
              id: typeof s.id === "string" ? s.id : `doc-${idx + 1}`,
              title: typeof s.title === "string" ? s.title : `Section ${idx + 1}`,
              summary: typeof s.summary === "string" ? s.summary : "",
              calloutKind: (["note", "warning", "danger"].includes(String(s.calloutKind))
                ? String(s.calloutKind)
                : "note") as "note" | "warning" | "danger",
              calloutText: typeof s.calloutText === "string" ? s.calloutText : undefined,
              codeTitle: typeof s.codeTitle === "string" ? s.codeTitle : undefined,
              codeSnippet: typeof s.codeSnippet === "string" ? s.codeSnippet : undefined,
            }))
        : [];
    const rawDocsSpec =
      candDocs && safeDocsSections.length >= 2
        ? {
            version: typeof candDocs.version === "string" ? candDocs.version : "v2.4",
            sections: safeDocsSections,
          }
        : undefined;

    const candBilling =
      candidate.billingSpec && typeof candidate.billingSpec === "object"
        ? (candidate.billingSpec as Record<string, unknown>)
        : null;
    const safeMeters =
      candBilling && Array.isArray(candBilling.usageMeters)
        ? candBilling.usageMeters
            .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
            .slice(0, 4)
            .map((m, idx) => ({
              label: typeof m.label === "string" ? m.label : `Usage ${idx + 1}`,
              used: typeof m.used === "number" ? m.used : Number(m.used) || 64,
              limit: typeof m.limit === "number" ? m.limit : Number(m.limit) || 100,
              unit: typeof m.unit === "string" ? m.unit : undefined,
            }))
        : [];
    const safeInvoices =
      candBilling && Array.isArray(candBilling.invoices)
        ? candBilling.invoices
            .filter((inv): inv is Record<string, unknown> => Boolean(inv && typeof inv === "object"))
            .slice(0, 6)
            .map((inv, idx) => ({
              id: typeof inv.id === "string" ? inv.id : `INV-2026-0${idx + 1}`,
              date: typeof inv.date === "string" ? inv.date : "Nov 01, 2026",
              amount: typeof inv.amount === "string" ? inv.amount : "$149.00",
              status: (["paid", "pending", "failed"].includes(String(inv.status))
                ? String(inv.status)
                : "paid") as "paid" | "pending" | "failed",
            }))
        : [];
    const rawBillingSpec =
      candBilling && safeMeters.length >= 1 && safeInvoices.length >= 1
        ? {
            planName: typeof candBilling.planName === "string" ? candBilling.planName : "Growth",
            planPrice: typeof candBilling.planPrice === "string" ? candBilling.planPrice : "$149/mo",
            renewalDate:
              typeof candBilling.renewalDate === "string"
                ? candBilling.renewalDate
                : "Dec 01, 2026",
            cardSummary:
              typeof candBilling.cardSummary === "string" ? candBilling.cardSummary : undefined,
            usageMeters: safeMeters,
            invoices: safeInvoices,
          }
        : undefined;

    const candOnboarding =
      candidate.onboardingSpec && typeof candidate.onboardingSpec === "object"
        ? (candidate.onboardingSpec as Record<string, unknown>)
        : null;
    const safeIntegrations =
      candOnboarding && Array.isArray(candOnboarding.integrations)
        ? candOnboarding.integrations
            .filter((i): i is string => typeof i === "string" && i.trim().length > 0)
            .slice(0, 6)
        : [];
    const rawOnboardingSpec =
      candOnboarding && typeof candOnboarding.title === "string" && safeIntegrations.length >= 3
        ? {
            title: candOnboarding.title,
            subtitle:
              typeof candOnboarding.subtitle === "string"
                ? candOnboarding.subtitle
                : "Configure your workspace in four short steps.",
            workspacePlaceholder:
              typeof candOnboarding.workspacePlaceholder === "string"
                ? candOnboarding.workspacePlaceholder
                : undefined,
            integrations: safeIntegrations,
          }
        : undefined;

    const merged = {
      ...domainBase,
      ...candidate,
      id: `${blueprint}-${Date.now()}`,
      styleFamily,
      blueprint,
      heroStyle: coercedHeroStyle,
      sections:
        validSections && validSections.length > 0 ? validSections : domainBase.sections,
      componentsUsed: validComponentsUsed,
      themePreset: presetKey,
      heroVisual,
      heroVisualPrompt:
        typeof candidate.heroVisualPrompt === "string"
          ? candidate.heroVisualPrompt
          : domainBase.heroVisualPrompt,
      navItems: rawNav.length > 0 ? rawNav : domainBase.navItems,
      announcementSpec: rawAnnouncement ?? domainBase.announcementSpec,
      statusBadge: rawStatusBadge ?? domainBase.statusBadge,
      theme: resolvedTheme,
      products: rawProducts,
      projects: rawProjects,
      tabItems: rawTabs,
      comparisonSpec: rawComparison,
      faqItems: rawFaq,
      problemSolution: rawProblemSolution,
      processSteps: rawProcessSteps,
      metricsGrid: rawMetricsGrid,
      eventStream: rawEventStream,
      statementFold: rawStatementFold,
      blogPosts: rawBlogPosts,
      featureGridItems: rawFeatureGridItems,
      resourceCards: rawResourceCards,
      milestones: rawMilestones,
      teamMembers: rawTeamMembers,
      testimonials: rawTestimonials,
      newsletterSpec: rawNewsletterSpec,
      contactInfo: rawContactInfo,
      dashboardWidget: rawDashboardWidget,
      docsSpec: rawDocsSpec,
      billingSpec: rawBillingSpec,
      onboardingSpec: rawOnboardingSpec,
      heroMockup: {
        ...domainBase.heroMockup,
        title:
          typeof candMockup.title === "string" && candMockup.title.trim()
            ? candMockup.title
            : domainBase.heroMockup.title,
        sidebarItems:
          safeSidebar.length > 0 ? safeSidebar : domainBase.heroMockup.sidebarItems,
        metrics: safeMetrics.length > 0 ? safeMetrics : domainBase.heroMockup.metrics,
        rows: safeRows.length > 0 ? safeRows : domainBase.heroMockup.rows,
        chartSeries:
          safeChartSeries && safeChartSeries.length > 0
            ? safeChartSeries
            : domainBase.heroMockup.chartSeries,
        codeSnippet:
          candMockup.codeSnippet &&
          typeof candMockup.codeSnippet === "object" &&
          typeof (candMockup.codeSnippet as Record<string, unknown>).typescript === "string"
            ? {
                typescript: (candMockup.codeSnippet as Record<string, unknown>).typescript as string,
                python:
                  typeof (candMockup.codeSnippet as Record<string, unknown>).python === "string"
                    ? ((candMockup.codeSnippet as Record<string, unknown>).python as string)
                    : domainBase.heroMockup.codeSnippet?.python ?? "",
                curl:
                  typeof (candMockup.codeSnippet as Record<string, unknown>).curl === "string"
                    ? ((candMockup.codeSnippet as Record<string, unknown>).curl as string)
                    : domainBase.heroMockup.codeSnippet?.curl ?? "",
              }
            : domainBase.heroMockup.codeSnippet,
      },
      features: rawFeatures.length > 0 ? rawFeatures : domainBase.features,
      contrastBand: safeContrastBand,
      pricing: safePricing,
    };

    const validated = generatedSiteSchema.safeParse(merged);
    if (!validated.success) {
      console.warn("Transform API schema mismatch:", validated.error.issues);
      return NextResponse.json({ spec: domainBase, source: "fallback" });
    }

    return NextResponse.json({
      spec: validated.data,
      source: "nvidia-nim",
      model,
    });
  } catch (err) {
    if (signal.aborted) return new Response(null, { status: 499 });
    if (err instanceof FreeInferenceUnavailable) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Transform API error:", err);
    return NextResponse.json(
      { error: "Failed to transform website" },
      { status: 500 }
    );
  }
}
