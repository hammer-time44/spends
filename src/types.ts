export type Tab = 'home' | 'add' | 'spends' | 'months' | 'settings';

export interface Spend {
  id: number;
  a: number;
  n: string;
  c: string;
  d: string;
}

export interface Category {
  k: string;
  c: string;
}

export interface Quick {
  n: string;
  c: string;
  a: number;
}

export interface Recurring extends Quick {
  next: string;
  day: number;
}
export const themes = ['Blue', 'Purple', 'Green', 'AMOLED', 'AMOLED Blue'] as const;
export interface Store {
  recurring?: Recurring[];
  theme?: (typeof themes)[number];
  daily?: number;
  warnings?: boolean;
  popup?: boolean;
  share?: boolean;
  stamp?: boolean;
  items: Spend[];
  cap?: number;
  calendar?: boolean;
  cats?: Category[];
  catOrder?: string[];
  limits?: Record<string, number>;
  quick?: Quick[];
  removedQuick?: string[];
}

export type Colors = Record<string, string>;
