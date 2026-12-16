export type Tab = 'add' | 'spends' | 'months' | 'settings';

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

export interface Store {
  items: Spend[];
  cap?: number;
  cats?: Category[];
  quick?: Quick[];
}

export type Colors = Record<string, string>;
