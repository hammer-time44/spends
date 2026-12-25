import type { Store } from '../types';

export function downloadBackup(store: Store) {
  const file = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `spends-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function validDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

const label = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
const amount = (value: unknown) =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 9999999;

export function parseBackup(text: string): Store {
  const data: Partial<Store> = JSON.parse(text);
  const ids = new Set<number>();
  if (
    !Array.isArray(data?.items) ||
    (data.cap !== undefined && !amount(data.cap)) ||
    (data.cats !== undefined &&
      (!Array.isArray(data.cats) ||
        !data.cats.every(
          (x) => label(x?.k) && typeof x.c === 'string' && /^#[\da-f]{6}$/i.test(x.c),
        ))) ||
    (data.quick !== undefined &&
      (!Array.isArray(data.quick) ||
        !data.quick.every((x) => label(x?.n) && label(x.c) && (x.a === 0 || amount(x.a)))))
  ) {
    throw new Error('Invalid backup');
  }
  for (const item of data.items) {
    if (
      !Number.isSafeInteger(item?.id) ||
      item.id < 1 ||
      item.id >= Number.MAX_SAFE_INTEGER ||
      ids.has(item.id) ||
      !amount(item.a) ||
      !label(item.n) ||
      !label(item.c) ||
      !validDate(item.d)
    ) {
      throw new Error('Invalid spend');
    }
    ids.add(item.id);
  }
  const { items, cap, cats, quick, calendar } = data;
  const removedQuick = Array.isArray(data.removedQuick)
    ? data.removedQuick.filter((x: unknown) => typeof x === 'string')
    : undefined;
  const catOrder = Array.isArray(data.catOrder)
    ? data.catOrder.filter((x: unknown) => typeof x === 'string')
    : undefined;
  return { items, cap, cats, catOrder, quick, calendar, removedQuick };
}
