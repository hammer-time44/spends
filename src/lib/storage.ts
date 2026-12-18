import type { Store } from '../types';

const KEY = 'spends-v1';

export function saveStore(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function loadStore(): Store {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (Array.isArray(saved?.items) ) return saved;
  } catch {
    return { items: [] };
  }

  return { items: [] };
}
