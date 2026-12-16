import type { Spend } from '../types';

export const monthKey = (x: Spend) => x.d.slice(0, 7);

export const monthKeys = (items: Spend[]) => [...new Set(items.map(monthKey))].sort();

export const total = (items: Spend[]) => items.reduce((sum, x) => sum + x.a, 0);

export const biggest = (items: Spend[]) =>
  items.reduce((max, x) => (x.a > max.a ? x : max), { a: 0, n: '' });

export const byCategory = (items: Spend[], categories: string[]) => {
  const sums: Record<string, number> = Object.fromEntries(categories.map((k) => [k, 0]));
  items.forEach((x) => (sums[x.c] = (sums[x.c] ?? 0) + x.a));
  return sums;
};
