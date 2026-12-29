import type { Spend } from '../types';

const field = (text: string) =>
  text
    .trim()
    .replace(/[\r\n]+/g, ' ')
    .replaceAll('(', '[')
    .replaceAll(')', ']');

export function formatNotes(items: Spend[]) {
  return items.map(({ a, n, c }) => `-${a}(${field(n)})(${field(c)})`).join('\n');
}
