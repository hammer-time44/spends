import type { Store, Spend } from '../types';
export function postDue(store: Store, today: string): Store {
  if (!store.recurring?.some((r) => r.next <= today)) return store;
  const added: Spend[] = [];
  let id = store.items.reduce((max, x) => Math.max(max, x.id), 0);
  const recurring = store.recurring.map((rule) => {
    let { next, day, n, c, a } = rule;
    while (next <= today) {
      added.push({ id: ++id, n, c, a, d: next });
      const [year, month] = next.split('-').map(Number);
      const date = new Date(Date.UTC(year, month, 1));
      date.setUTCDate(Math.min(day, new Date(Date.UTC(year, month + 1, 0)).getUTCDate()));
      next = date.toISOString().slice(0, 10);
    }
    return { ...rule, next };
  });
  return { ...store, recurring, items: [...added.reverse(), ...store.items] };
}
