export type TextPart = { kind: "same" | "delete" | "insert"; units: string[] };

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const words = new Intl.Segmenter(undefined, { granularity: "word" });

export function diffText(before: string, after: string): TextPart[] {
  const short = Math.max(before.length, after.length) <= 95;
  const old = Array.from(words.segment(before), (part) => part.segment);
  const next = Array.from(words.segment(after), (part) => part.segment);
  const parts: TextPart[] = [];
  const add = (kind: TextPart["kind"], units: string[]) => {
    if (!units.length) return;
    const tail = parts.at(-1);
    if (tail?.kind === kind) tail.units.push(...units);
    else parts.push({ kind, units });
  };

  let prefix = 0;
  let suffix = 0;
  while (prefix < old.length && prefix < next.length && old[prefix] === next[prefix]) prefix++;
  while (suffix < old.length - prefix && suffix < next.length - prefix &&
    old[old.length - suffix - 1] === next[next.length - suffix - 1]) suffix++;
  add("same", old.slice(0, prefix));
  const left = old.slice(prefix, old.length - suffix);
  const right = next.slice(prefix, next.length - suffix);
  if (left.length * right.length > 40_000) {
    add("delete", left);
    add("insert", right);
  } else {
    const width = right.length + 1;
    const lengths = new Uint16Array((left.length + 1) * width);
    for (let i = left.length - 1; i >= 0; i--) {
      for (let j = right.length - 1; j >= 0; j--) {
        lengths[i * width + j] = left[i] === right[j]
          ? 1 + lengths[(i + 1) * width + j + 1]
          : Math.max(lengths[(i + 1) * width + j], lengths[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length && left[i] === right[j]) {
        add("same", [left[i++]]); j++;
      } else if (i < left.length && (j === right.length || lengths[(i + 1) * width + j] >= lengths[i * width + j + 1])) {
        add("delete", [left[i++]]);
      } else add("insert", [right[j++]]);
    }
  }
  if (suffix) add("same", next.slice(next.length - suffix));
  return short ? parts.map((part) => part.kind === "same" ? part : {
    ...part, units: Array.from(graphemes.segment(part.units.join("")), (unit) => unit.segment),
  }) : parts;
}
