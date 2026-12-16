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

export const colorsFor = (custom: Category[] = []): Colors =>
  Object.fromEntries([...BASE.map((k) => [k, `var(--${k})`]), ...custom.map(({ k, c }) => [k, c])]);
