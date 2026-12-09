/** Decode line-delimited protocols without splitting UTF-8 code points between chunks. */
export async function* readLines(body: ReadableStream<Uint8Array>, maxLine = 4_000_000) {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let pending = "";
  let finished = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let start = 0;
      for (let end = pending.indexOf("\n"); end >= 0; end = pending.indexOf("\n", start)) {
        if (end - start > maxLine) throw new Error("Stream record is too large");
        yield pending.slice(start, end).replace(/\r$/, "");
        start = end + 1;
      }
      pending = pending.slice(start);
      if (pending.length > maxLine) throw new Error("Stream record is too large");
      if (done) {
        finished = true;
        if (pending) yield pending;
        return;
      }
    }
  } finally {
    if (!finished) await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

/** Read only completed object entries in a named top-level JSON array. */
export function completedObjects(raw: string, key: string): unknown[] {
  let depth = 0;
  let quoted = false;
  let escaped = false;
  let keyStart = 0;
  let arrayDepth = 0;
  let entry = -1;
  const objects: unknown[] = [];
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') {
        quoted = false;
        if (!arrayDepth && depth === 1 && raw.slice(keyStart + 1, i) === key) {
          const opening = /^\s*:\s*\[/.exec(raw.slice(i + 1));
          if (opening) {
            arrayDepth = ++depth;
            i += opening[0].length;
          }
        }
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      keyStart = i;
    } else if (char === "{" || char === "[") {
      if (arrayDepth && depth === arrayDepth && char === "{") entry = i;
      depth++;
    } else if (char === "}" || char === "]") {
      if (arrayDepth && depth === arrayDepth && char === "]") break;
      depth--;
      if (depth === arrayDepth && entry >= 0) {
        try { objects.push(JSON.parse(raw.slice(entry, i + 1))); }
        catch { return objects; }
        entry = -1;
      }
    }
  }
  return objects;
}

/** Close the surrounding JSON after the last complete section of the first page. */
export function completedFirstPageSections(raw: string): { page: unknown; count: number } | undefined {
  type Frame = { token: "{" | "["; property?: string; string?: string; pending?: string };
  const stack: Frame[] = [];
  const start = raw.indexOf("{");
  let quoted = -1;
  let escaped = false;
  let end = -1;
  let count = 0;
  for (let i = start; i >= 0 && i < raw.length; i++) {
    const char = raw[i];
    const parent = stack.at(-1);
    if (quoted >= 0) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') {
        if (parent) parent.string = raw.slice(quoted + 1, i);
        quoted = -1;
      }
    } else if (char === '"') {
      quoted = i;
    } else if (char === ":" && parent?.token === "{") {
      parent.pending = parent.string;
    } else if (char === "{" || char === "[") {
      stack.push({ token: char, property: parent?.pending });
      if (parent) parent.pending = undefined;
    } else if (char === "}" || char === "]") {
      const frame = stack.pop();
      if (!frame || frame.token !== (char === "}" ? "{" : "[")) break;
      if (stack.length <= 2) break;
      if (char === "}" && stack.length === 5 && stack[1].property === "pages" &&
          stack[3].property === "root" && stack[4].token === "[" && stack[4].property === "children") {
        end = i + 1;
        count++;
      }
    } else if (char === "," && parent) {
      parent.pending = undefined;
    }
  }
  if (!count) return;
  try {
    const partial = JSON.parse(raw.slice(start, end) + "]}}]}");
    return { page: partial.pages[0], count };
  } catch {
    return;
  }
}
