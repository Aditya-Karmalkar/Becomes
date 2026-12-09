export type ProductExhibit = "window" | "connections" | "storyboard" | "spotlight";

export function selectProductExhibit(brief: string): ProductExhibit {
  if (/\b(?:mobile banking|personal finance|digital wallet|savings app|debit card|credit card)\b/i.test(brief)) return "spotlight";
  if (/\b(?:project management|calendar|onboarding|collaboration|team planning|people operations|hr platform)\b/i.test(brief)) return "storyboard";
  if (/\b(?:transfers?|routing|revops|pipelines?|fulfillment|integrations?|data sync|dispatch)\b/i.test(brief)) return "connections";
  return "window";
}

export function resolveProductExhibit(value: unknown, fallback: ProductExhibit): ProductExhibit {
  return value === "window" || value === "connections" || value === "storyboard" || value === "spotlight" ? value : fallback;
}
