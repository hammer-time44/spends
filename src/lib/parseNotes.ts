export interface NoteLine {
  a: number;
  n: string;
  c?: string;
}

// One spend per line: -amount(item)(category). The category is optional.
const LINE = /^[-−–]?\s*₹?\s*(\d{1,7})\s*\(([^()]+)\)\s*(?:\(([^()]+)\))?$/;

export function parseNotes(text: string) {
  const found: NoteLine[] = [];
  const skipped: string[] = [];

  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    const match = LINE.exec(line);
    const a = Number(match?.[1]);
    const n = match?.[2].trim();
    if (!match || !a || !n) return void skipped.push(line);
    found.push({ a, n: n[0].toUpperCase() + n.slice(1), c: match[3]?.trim().toLowerCase() });
  });

  return { found, skipped };
}
