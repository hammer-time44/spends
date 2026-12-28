import { themes } from '../types';
import type { Spend, Store } from '../types';
import { todayKey } from './dates';
import { saveFile } from './save';

const LAST_EXPORT = 'spends-last-export';
const DAY = 86_400_000;

export async function downloadBackup(store: Store) {
  const saved = await saveFile(`spends-${todayKey()}.json`, JSON.stringify(store, null, 2));
  if (!saved) return false;
  try {
    localStorage.setItem(LAST_EXPORT, todayKey());
  } catch {
    // The file was saved; only the reminder date is lost.
  }
  return true;
}

// Text for the Home reminder, or undefined when no backup is due.
export function backupReminder(items: Spend[]) {
  if (!items.length) return;
  let last: string | null = null;
  try {
    last = localStorage.getItem(LAST_EXPORT);
  } catch {
    return;
  }
  const age = (key: string) => Math.round((Date.parse(todayKey()) - Date.parse(key)) / DAY);
  if (last) return age(last) >= 30 ? `Last backup was ${age(last)} days ago.` : undefined;
  const oldest = items.reduce((min, x) => (x.d < min ? x.d : min), items[0].d);
  return age(oldest) >= 7 ? 'You have never backed up your spends.' : undefined;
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
    (data.daily !== undefined && !amount(data.daily)) ||
    (data.recurring !== undefined &&
      (!Array.isArray(data.recurring) ||
        !data.recurring.every(
          (r) =>
            label(r?.n) &&
            label(r.c) &&
            amount(r.a) &&
            validDate(r.next) &&
            r.next >= '1900-01-01' &&
            Number.isInteger(r.day) &&
            r.day >= 1 &&
            r.day <= 31,
        ))) ||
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
  const limits = data.limits
    ? Object.fromEntries(Object.entries(data.limits).filter(([, v]) => amount(v)))
    : undefined;
  const removedQuick = Array.isArray(data.removedQuick)
    ? data.removedQuick.filter((x: unknown) => typeof x === 'string')
    : undefined;
  const catOrder = Array.isArray(data.catOrder)
    ? data.catOrder.filter((x: unknown) => typeof x === 'string')
    : undefined;
  return {
    recurring: data.recurring,
    daily: data.daily,
    theme: data.theme && themes.includes(data.theme) ? data.theme : undefined,
    warnings: data.warnings !== false,
    items,
    cap,
    cats,
    catOrder,
    quick,
    calendar,
    removedQuick,
    limits,
  };
}
