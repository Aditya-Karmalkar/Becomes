import { z } from "zod";
import { siteSpecV2Schema, type SiteSpecV2 } from "@/engine/schemas/siteV2";
import { readLines } from "./lines";

export const LIVING_STREAM = "application/x-ndjson";

const batchSchema = z.object({
  page: z.string().max(80),
  node: z.string().max(64),
  field: z.string().max(240).regex(/^[a-zA-Z][\w]*(?:\.(?:[a-zA-Z][\w]*|\d+))*$/),
  text: z.string().max(3000),
});

const payloadSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("begin") }),
  z.object({ type: z.literal("phase"), phase: z.enum(["planning", "composing", "editing", "validating", "refining"]) }),
  z.object({ type: z.literal("text"), changes: z.array(batchSchema).min(1).max(8) }),
  z.object({ type: z.literal("draft"), spec: siteSpecV2Schema }),
  z.object({ type: z.literal("restore") }),
  z.object({
    type: z.literal("provider-attempt"),
    requestId: z.string().max(64),
    stage: z.enum(["planning", "composition", "datasets", "retry", "editing"]),
    provider: z.enum(["openrouter", "groq", "cloudflare", "gemini", "nvidia-nim"]),
    outcome: z.enum(["ok", "http-error", "timeout", "token-limit", "invalid-output", "provider-error"]),
    latencyMs: z.number().nonnegative(),
    httpStatus: z.number().int().min(100).max(599).optional(),
    providerCode: z.number().int().nonnegative().max(999_999).optional(),
  }),
  z.object({ type: z.literal("commit"), spec: siteSpecV2Schema }),
  z.object({ type: z.literal("failure"), error: z.string().max(500), status: z.number().int() }),
]);

export type LivingEvent = z.infer<typeof payloadSchema>;
export type ProviderAttemptEvent = Extract<LivingEvent, { type: "provider-attempt" }>;
export type LivingTextChange = z.infer<typeof batchSchema>;
export type LivingProgress = (event: LivingEvent) => void;
export const textKey = (page: string, node: string, field: string) => JSON.stringify([page, node, field]);

export function streamTransform(req: Request, run: (signal: AbortSignal, publish: LivingProgress) => Promise<Response>) {
  const transaction = req.headers.get("x-becomes-transaction") ?? "";
  const revision = Number(req.headers.get("x-becomes-revision") ?? "0");
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(transaction) || !Number.isSafeInteger(revision) || revision < 0) {
    return Response.json({ error: "Invalid transformation transaction." }, { status: 400 });
  }
  const abort = new AbortController();
  const signal = AbortSignal.any([req.signal, abort.signal]);
  const encoder = new TextEncoder();
  let seq = 0;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const publish: LivingProgress = (event) => {
        if (event.type === "provider-attempt" && req.headers.get("x-becomes-diagnostics") !== "1") return;
        if (!signal.aborted) controller.enqueue(encoder.encode(JSON.stringify({ transaction, revision, seq: seq++, event }) + "\n"));
      };
      try {
        publish({ type: "begin" });
        const response = await run(signal, publish);
        if (signal.aborted) return;
        const data = await response.json();
        const spec = response.ok ? siteSpecV2Schema.safeParse(data?.spec) : null;
        if (spec?.success) publish({ type: "commit", spec: spec.data });
        else publish({ type: "failure", error: data?.error ?? "Transformation did not return a valid site.", status: response.status });
      } catch {
        publish({ type: "failure", error: "The transformation was interrupted.", status: 500 });
      } finally {
        if (!abort.signal.aborted) controller.close();
      }
    },
    cancel() { abort.abort(); },
  });
  return new Response(body, { headers: { "Content-Type": LIVING_STREAM, "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}

const envelope = z.object({
  transaction: z.string(), revision: z.number(), seq: z.number().int().nonnegative(), event: payloadSchema,
});

export async function readLivingResponse(response: Response, expected: { transaction: string; revision: number }, onEvent: LivingProgress): Promise<SiteSpecV2> {
  if (!response.headers.get("content-type")?.includes(LIVING_STREAM) || !response.body) {
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error ?? "Transformation failed.");
    return siteSpecV2Schema.parse(data.spec);
  }
  let sequence = 0;
  for await (const line of readLines(response.body)) {
    if (!line.trim()) continue;
    const packet = envelope.parse(JSON.parse(line));
    if (packet.transaction !== expected.transaction || packet.revision !== expected.revision) throw new Error("The transformation no longer matches this site revision.");
    if (packet.seq < sequence) continue;
    if (packet.seq !== sequence || (sequence === 0 && packet.event.type !== "begin")) throw new Error("The transformation stream arrived out of order.");
    sequence++;
    if (packet.event.type === "commit") return packet.event.spec;
    if (packet.event.type === "failure") {
      onEvent(packet.event);
      throw new Error(packet.event.error);
    }
    onEvent(packet.event);
  }
  throw new Error("The transformation ended before it could be committed.");
}
