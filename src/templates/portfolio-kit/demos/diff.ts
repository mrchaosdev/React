export type Change = { kind: "same" | "gone" | "new"; text: string };

/** Compares two texts word by word, using their longest common run of words. */
export function compare(before: string, after: string): Change[] {
  const a = before.match(/\S+\s*/g) ?? [];
  const b = after.match(/\S+\s*/g) ?? [];
  const same = (i: number, j: number) => a[i].trim() === b[j].trim();

  // table[i][j] is how many words the rest of both texts share
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = same(i, j) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const out: Change[] = [];
  const push = (kind: Change["kind"], text: string) => {
    const last = out[out.length - 1];
    if (last?.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && same(i, j)) {
      push("same", b[j++]);
      i++;
    } else if (j >= b.length || (i < a.length && table[i + 1][j] >= table[i][j + 1])) push("gone", a[i++]);
    else push("new", b[j++]);
  }
  return out;
}
