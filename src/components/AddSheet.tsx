import { useState, type Dispatch, type SetStateAction } from 'react';
import { PALETTE } from '../lib/categories';
import { rupees } from '../lib/format';
import { tint } from '../lib/tint';
import type { Colors, Quick, Store } from '../types';
import { AddNew } from './AddNew';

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

  const press = (key: string) =>
    setAmount((v) => (key === '⌫' ? v.slice(0, -1) : (v + key).replace(/^0+/, '').slice(0, 7)));

  const pick = (x: Quick) => {
    setNote(x.n);
    setCategory(x.c);
    setAmount((v) => v || (x.a ? String(x.a) : ''));
  };

  const addCategory = (value: string) => {
    const k = value.toLowerCase();
    if (!colors[k]) {
      setStore((s) => {
        const cats = s.cats ?? [];
        return { ...s, cats: [...cats, { k, c: PALETTE[cats.length % PALETTE.length] }] };
      });
    }
    setCategory(k);
  };

  const addQuick = (value: string) => {
    const n = value[0].toUpperCase() + value.slice(1);
    setStore((s) => {
      const quick = s.quick ?? DEFAULT_QUICK;
      const removedQuick = (s.removedQuick ?? []).filter((x) => x.toLowerCase() !== n.toLowerCase());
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
    setStore((s) => {
      const id = Math.max(0, ...s.items.map((x) => x.id)) + 1;
      const d = new Date().toLocaleDateString('en-CA');
      const spend = { id, a: Number(amount), n: note.trim() || 'Misc', c: category, d };
      return { ...s, items: [spend, ...s.items] };
    });
    setAmount('');
    setNote('');
    setCategory('food');
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  return (
    <div id="sheetwrap" className="open">
      <div className="scrim" />
      <div className="sheet" role="dialog" aria-label="Add a spend">
        <div className={`saved ${saved ? 'on' : ''}`} id="saved">
          Saved ✓
        </div>
        <div className="disp">
          <span className="cap">Amount</span>
          <b id="disp">{rupees(Number(amount))}</b>
        </div>
        <div className="freq" id="freq">
          {frequent(store).map((x) => (
            <button
              key={x.n}
              className={editing ? 'removing' : ''}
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
        <div className="cats" id="cats">
          {Object.keys(colors).map((k) => (
            <button key={k} className={category === k ? 'on' : ''} onClick={() => setCategory(k)}>
              <i style={tint(colors[k])} />
              {k}
            </button>
          ))}
          <AddNew
            placeholder="New category"
            label="Add category"
            maxLength={14}
            onAdd={addCategory}
          />
        </div>
        <input
          id="note"
          type="text"
          placeholder="Note (optional)"
          autoComplete="off"
          value={note}
          onChange={(e) => setNote(e.target.value)}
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
