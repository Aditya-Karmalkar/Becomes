import { readLines } from "@/engine/living/lines";

export function providerSignal(timeout: number, signal?: AbortSignal): AbortSignal {
  const timer = AbortSignal.timeout(timeout);
  return signal ? AbortSignal.any([timer, signal]) : timer;
}

type Completion = {
  model?: string;
  choices?: Array<{ finish_reason?: string; message?: { content?: string | null }; delta?: { content?: string | null } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  error?: unknown;
};

export async function readChatCompletion(response: Response, onText?: (buffer: string) => void): Promise<Completion> {
  if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) return response.json();
  let text = "";
  let finishReason: string | undefined;
  let model: string | undefined;
  let usage: Completion["usage"];
  let ended = false;
  for await (const line of readLines(response.body, 250_000)) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (data === "[DONE]") { ended = true; break; }
    const chunk = JSON.parse(data) as Completion;
    if (chunk.error) throw new Error("The inference stream returned an error.");
    const choice = chunk.choices?.[0];
    const delta = choice?.delta?.content;
    if (typeof delta === "string" && delta) {
      text += delta;
      if (text.length > 250_000) throw new Error("Inference response is too large.");
      onText?.(text);
    }
    finishReason = choice?.finish_reason ?? finishReason;
    model = chunk.model ?? model;
    usage = chunk.usage ?? usage;
  }
  if (!ended && !finishReason) throw new Error("The inference stream ended early.");
  return { model, usage, choices: [{ finish_reason: finishReason, message: { content: text } }] };
}
