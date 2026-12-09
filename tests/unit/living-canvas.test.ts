import { describe, expect, it } from "vitest";
import { SAAS_PLATFORM_FIXTURE } from "@/engine/generation/fixtures";
import { watchEditPreview } from "@/engine/living/editPreview";
import { completedFirstPageSections, completedObjects, readLines } from "@/engine/living/lines";
import { LIVING_STREAM, readLivingResponse, streamTransform, type LivingEvent } from "@/engine/living/protocol";
import { diffText } from "@/engine/living/textDiff";
import { readChatCompletion } from "@/engine/providers/chatStream";
import { exactTextEdit } from "@/engine/editing/explicitEdit";

const encoder = new TextEncoder();
const identity = { transaction: "unit-transaction", revision: 3 };

function byteStream(text: string) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of encoder.encode(text)) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
}

function packet(seq: number, event: LivingEvent, values = identity) {
  return JSON.stringify({ ...values, seq, event }) + "\n";
}

describe("Living Canvas transport", () => {
  it("decodes UTF-8 across byte boundaries and reads completed objects only", async () => {
    const lines = [];
    for await (const line of readLines(byteStream('a👩🏾‍💻\r\nbé'))) lines.push(line);
    expect(lines).toEqual(["a👩🏾‍💻", "bé"]);
    expect(completedObjects('{"nested":{"pages":[{"wrong":true}]},"pages":[{"text":"A brace } and a quote \\"."},{"id":', "pages"))
      .toEqual([{ text: 'A brace } and a quote ".' }]);
  });

  it("reads provider content deltas and ignores reasoning", async () => {
    const seen: string[] = [];
    const stream = [
      { choices: [{ delta: { reasoning_content: "private", content: "Un" } }] },
      { choices: [{ delta: { content: " café" }, finish_reason: "stop" }] },
    ].map((chunk) => "data: " + JSON.stringify(chunk) + "\n\n").join("") + "data: [DONE]\n\n";
    const result = await readChatCompletion(new Response(byteStream(stream), { headers: { "Content-Type": "text/event-stream" } }), (text) => seen.push(text));
    expect(seen).toEqual(["Un", "Un café"]);
    expect(result.choices?.[0].message?.content).toBe("Un café");
  });

  it("extracts complete opening sections while keeping unfinished siblings off the canvas", () => {
    const prefix = '{"brandName":"Track","pages":[{"path":"/","root":{"type":"Stack","children":[';
    const section = { id: "hero", type: "Section", props: { text: "Track transfers } on time" }, children: [{ id: "heading" }] };
    const raw = prefix + JSON.stringify(section) + ',{"id":"unfinished","props":{"title":"Still writing';
    expect(completedObjects(raw, "pages")).toEqual([]);
    expect(completedFirstPageSections(raw)).toEqual({ page: { path: "/", root: { type: "Stack", children: [section] } }, count: 1 });
    expect(completedFirstPageSections(prefix + '{"id":"unfinished"')).toBeUndefined();
  });

  it("ignores duplicate packets, checks revision and order, and commits only validated state", async () => {
    const begin = packet(0, { type: "begin" });
    const commit = { type: "commit", spec: SAAS_PLATFORM_FIXTURE } as const;
    const make = (body: string) => new Response(byteStream(body), { headers: { "Content-Type": LIVING_STREAM } });
    const seen: LivingEvent[] = [];
    const result = await readLivingResponse(make(begin + begin + packet(1, commit)), identity, (event) => seen.push(event));
    expect(result.siteId).toBe(SAAS_PLATFORM_FIXTURE.siteId);
    expect(seen).toEqual([{ type: "begin" }]);
    await expect(readLivingResponse(make(begin + packet(1, commit, { ...identity, revision: 2 })), identity, () => {})).rejects.toThrow("revision");
    await expect(readLivingResponse(make(begin + packet(2, commit)), identity, () => {})).rejects.toThrow("out of order");
    await expect(readLivingResponse(make(begin), identity, () => {})).rejects.toThrow("before it could be committed");
  });

  it("propagates a cancelled stream to the server worker", async () => {
    let signal: AbortSignal | undefined;
    const request = new Request("http://localhost", { headers: {
      "X-Becomes-Transaction": identity.transaction, "X-Becomes-Revision": String(identity.revision),
    } });
    const response = streamTransform(request, async (workSignal) => {
      signal = workSignal;
      await new Promise<void>((resolve) => workSignal.addEventListener("abort", () => resolve(), { once: true }));
      return Response.json({}, { status: 499 });
    });
    const reader = response.body!.getReader();
    const first = await reader.read();
    expect(new TextDecoder().decode(first.value)).toContain('"type":"begin"');
    await reader.cancel();
    expect(signal?.aborted).toBe(true);
  });
});

describe("Living Canvas reconciliation", () => {
  it("previews validated scoped copy and rolls back the provider attempt", () => {
    const seen: LivingEvent[] = [];
    const { onText, onStreamReset } = watchEditPreview(SAAS_PLATFORM_FIXTURE, "/", "hero-main", (event) => seen.push(event));
    const text = { op: "updateTextField", pagePath: "/", nodeId: "hero-main", field: "headline", text: "Ship every transfer on time" };
    const mixed = { op: "updateProps", pagePath: "/", nodeId: "hero-main", props: { primaryCtaLabel: "Pricing", primaryCtaPath: "/pricing" } };
    const raw = JSON.stringify({ operations: [mixed, text] });
    onText?.(raw.slice(0, -18));
    expect(seen).toEqual([]);
    onText?.(raw);
    onText?.(raw + " ");
    expect(seen).toEqual([{ type: "text", changes: [{ page: "/", node: "hero-main", field: "headline", text: text.text }] }]);
    onStreamReset?.();
    expect(seen.at(-1)).toEqual({ type: "restore" });
  });

  it("keeps unchanged phrases and whole graphemes during several replacements", () => {
    const parts = diffText("An amazing day for blue teams", "An extraordinary day for 👩🏾‍💻 teams");
    expect(parts.filter((part) => part.kind === "same").flatMap((part) => part.units).join("")).toBe("An  day for  teams");
    expect(parts.filter((part) => part.kind === "delete").map((part) => part.units.join(""))).toEqual(["amazing", "blue"]);
    expect(parts.filter((part) => part.kind === "insert").flatMap((part) => part.units)).toContain("👩🏾‍💻");
  });

  it("updates a single literal word without inference and previews a scoped model replacement", () => {
    const target = "@field:hero-main:headline";
    const exact = exactTextEdit(SAAS_PLATFORM_FIXTURE, "/", target, "Replace the word delays with errors");
    expect(exact?.operations).toEqual([{ op: "updateTextField", pagePath: "/", nodeId: "hero-main",
      field: "headline", text: "Cut warehouse handoff errors in half" }]);
    const seen: LivingEvent[] = [];
    const { onText } = watchEditPreview(SAAS_PLATFORM_FIXTURE, "/", target, (event) => seen.push(event));
    onText?.('{"text":"Cut warehouse handoff');
    expect(seen).toEqual([]);
    onText?.('{"text":"Cut warehouse handoff errors in half","summary":"Updated a word"}');
    expect(seen).toEqual([{ type: "text", changes: [{ page: "/", node: "hero-main", field: "headline",
      text: "Cut warehouse handoff errors in half" }] }]);
  });
});
