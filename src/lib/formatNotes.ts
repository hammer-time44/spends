import type { Spend } from '../types';

// Keep each spend on one line and reserve parentheses for the two field delimiters.
const field = (text: string) =>
  text
    .trim()
    .replace(/[\r\n]+/g, ' ')
    .replaceAll('(', '[')
    .replaceAll(')', ']');

export function formatNotes(items: Spend[]) {
  return items.map(({ a, n, c }) => `-${a}(${field(n)})(${field(c)})`).join('\n');
}
