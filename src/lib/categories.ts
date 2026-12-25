import type { Category, Colors } from '../types';

const BASE = ['needs', 'food', 'drinks', 'travel', 'fun', 'other'];

export const PALETTE = [
  '#f472b6',
  '#38bdf8',
  '#facc15',
  '#a78bfa',
  '#fb923c',
  '#2dd4bf',
  '#f87171',
  '#a3e635',
];

export const isBuiltIn = (k: string) => BASE.includes(k);

export const colorsFor = (custom: Category[] = [], order: string[] = []): Colors => {
  const all: [string, string][] = [
    ...BASE.map((k): [string, string] => [k, `var(--${k})`]),
    ...custom.map(({ k, c }): [string, string] => [k, c]),
  ];
  const rank = (k: string) => (order.indexOf(k) + 1 || order.length + 1) - 1;
  return Object.fromEntries(all.sort(([a], [b]) => rank(a) - rank(b)));
};
