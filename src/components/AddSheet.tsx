import { useMoney } from './Privacy';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { todayKey } from '../lib/dates';
import { monthLabel, rupees } from '../lib/format';
import { total } from '../lib/stats';
import type { Colors, Quick, Spend, Store } from '../types';
import { AddNew } from './AddNew';
import { Categories } from './Categories';
import { DateField } from './DateField';
import { SavedCard } from './SavedCard';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];

interface Props {
  store: Store;
  colors: Colors;
  setStore: Dispatch<SetStateAction<Store>>;
}

const DEFAULT_QUICK: Quick[] = [
  { n: 'Snacks', c: 'food', a: 20 },
  { n: 'Bus fare', c: 'travel', a: 20 },
  { n: 'Tea', c: 'drinks', a: 10 },
  { n: 'Lunch', c: 'food', a: 100 },
  { n: 'Coffee', c: 'drinks', a: 30 },
];

function frequent({ items, quick = DEFAULT_QUICK, removedQuick = [] }: Store): Quick[] {
  const seen: Record<string, Quick & { count: number }> = {};

  items.forEach((x) => {
    const key = x.n.toLowerCase();
    seen[key] ??= { n: x.n, c: x.c, a: x.a, count: 0 };
    seen[key].count++;
  });

  const custom = new Set(quick.map((x) => x.n.toLowerCase()));
  const top = Object.values(seen)
    .filter((x) => x.n !== 'Misc' && !custom.has(x.n.toLowerCase()))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const hidden = new Set(['biryani', 'auto', 'sandwich', 'bus']);

  const removed = new Set(removedQuick.map((x) => x.toLowerCase()));

  return [...quick, ...top].filter(
    (x) => !hidden.has(x.n.toLowerCase()) && !removed.has(x.n.toLowerCase()),
  );
}

export function AddSheet({ store, colors, setStore }: Props) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [last, setLast] = useState<Spend>();
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => setLast(undefined), 2800);
    return () => clearTimeout(timer);
  }, [last]);
  const [date, setDate] = useState('');

  const month = (date || todayKey()).slice(0, 7);
  const spent = total(store.items.filter((x) => x.c === category && x.d.startsWith(month)));
  const limit = store.limits?.[category] ?? 0;
  const left = limit - spent - Number(amount);
  const money = useMoney();
  const warning = store.warnings !== false && left <= limit * 0.2;
  const pinned = new Set((store.quick ?? DEFAULT_QUICK).map((x) => x.n));

  const press = (key: string) =>
    setAmount((v) => (key === '⌫' ? v.slice(0, -1) : (v + key).replace(/^0+/, '').slice(0, 7)));

  const pick = (x: Quick) => {
    setNote(x.n);
    setCategory(x.c);
    setAmount((v) => v || (x.a ? String(x.a) : ''));
  };

  const addQuick = (value: string) => {
    const n = value[0].toUpperCase() + value.slice(1);
    setStore((s) => {
      const quick = s.quick ?? DEFAULT_QUICK;
      const removedQuick = (s.removedQuick ?? []).filter(
        (x) => x.toLowerCase() !== n.toLowerCase(),
      );
      if (quick.some((x) => x.n.toLowerCase() === n.toLowerCase())) return s;
      return { ...s, removedQuick, quick: [...quick, { n, c: category, a: Number(amount) || 0 }] };
    });
    setNote(n);
  };

  const removeQuick = (n: string) =>
    setStore((s) => ({
      ...s,
      quick: (s.quick ?? DEFAULT_QUICK).filter((x) => x.n.toLowerCase() !== n.toLowerCase()),
      removedQuick: [...(s.removedQuick ?? []), n],
    }));

  const save = () => {
    if (store.popup !== false) {
      const id = Date.now();
      const n = note.trim() || 'Misc';
      setLast({ id, a: Number(amount), n, c: category, d: date || todayKey() });
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 1400);
    }
    setStore((s) => {
      const id = Math.max(0, ...s.items.map((x) => x.id)) + 1;
      const d = date || todayKey();
      const spend = { id, a: Number(amount), n: note.trim() || 'Misc', c: category, d };
      return { ...s, items: [spend, ...s.items] };
    });
    setAmount('');
    setNote('');
    setDate('');
    setCategory('food');
  };

  return (
    <div id="sheetwrap" className="open">
      <div className="scrim" />
      <div className="sheet" role="dialog" aria-label="Add a spend">
        <div className={`saved ${saved ? 'on' : ''}`} id="saved">
          Saved ✓
        </div>
        {last && store.popup !== false && (
          <SavedCard
            key={last.id}
            spend={last}
            color={colors[last.c]}
            onClose={() => setLast(undefined)}
          />
        )}
        <div className="disp">
          <span className="cap">Amount</span>
          <b id="disp">{rupees(Number(amount))}</b>
        </div>
        <div className="quick-group" role="group" aria-label="Quick items">
          <div className="freq" id="freq">
            {frequent(store).map((x) => (
              <button
                key={x.n}
                className={editing ? 'removing' : pinned.has(x.n) ? 'pinned' : ''}
                aria-label={editing ? `Remove ${x.n}` : undefined}
                onClick={() => (editing ? removeQuick(x.n) : pick(x))}
              >
                {x.n}
                {editing && ' ×'}
              </button>
            ))}
            {!editing && (
              <AddNew placeholder="New item" label="Add item" maxLength={24} onAdd={addQuick} />
            )}
            <button
              className={`editq ${editing ? 'on' : ''}`}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? 'Done' : 'Edit'}
            </button>
          </div>
        </div>
        <div className="category-picker" role="group" aria-label="Category">
          <Categories
            store={store}
            colors={colors}
            selected={category}
            onSelect={setCategory}
            setStore={setStore}
          />
        </div>
        {!!store.limits?.[category] && (
          <span className={`limitnote ${warning ? (left <= 0 ? 'over' : 'near') : ''}`}>
            {warning && (left <= 0 ? '100% reached · ' : '80% reached · ')}
            {money(Math.abs(left))} {left < 0 ? 'over the' : 'left in the'} {category} limit for{' '}
            {monthLabel(month)}
          </span>
        )}
        <input
          id="note"
          type="text"
          placeholder="Note (optional)"
          autoComplete="off"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <DateField
          value={date || todayKey()}
          onChange={(next) => setDate(next >= todayKey() ? '' : next)}
        />
        <div className="pad" id="pad">
          {KEYS.map((k) => (
            <button key={k} onClick={() => press(k)}>
              {k}
            </button>
          ))}
        </div>
        <button className="save" id="save" disabled={!(Number(amount) > 0)} onClick={save}>
          Save spend
        </button>
      </div>
    </div>
  );
}
