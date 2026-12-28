import { useState } from 'react';
import { todayKey } from '../lib/dates';
import { rupees } from '../lib/format';
import { parseNotes } from '../lib/parseNotes';
import { total } from '../lib/stats';
import type { Colors, Spend } from '../types';
import { DateField } from './DateField';

interface Props {
  items: Spend[];
  colors: Colors;
  onAdd: (rows: Omit<Spend, 'id'>[]) => void;
}

export function ImportNotes({ items, colors, onAdd }: Props) {
  const [text, setText] = useState('');
  const [date, setDate] = useState(todayKey);
  const [message, setMessage] = useState('');
  const { found, skipped } = parseNotes(text);

  // A written category wins, then the one last used for the same item, then "other".
  const category = (n: string, c?: string) => {
    const known = c ?? items.find((x) => x.n.toLowerCase() === n.toLowerCase())?.c;
    return known && Object.hasOwn(colors, known) ? known : 'other';
  };
  const rows = found.map((x) => ({ a: x.a, n: x.n, c: category(x.n, x.c), d: date }));
  const count = `${rows.length} ${rows.length === 1 ? 'spend' : 'spends'}`;

  return (
    <section className="tile notes">
      <span className="cap">Import from notes</span>
      <textarea
        rows={4}
        aria-label="Lines from your notes"
        placeholder="One per line: -amount(item)(category)"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setMessage('');
        }}
      />
      {rows.length > 0 && (
        <>
          <DateField value={date} onChange={setDate} />
          <ul>
            {rows.map((x, i) => (
              <li key={i}>
                <span>
                  {x.n} <small>{x.c}</small>
                </span>
                <b>{rupees(x.a)}</b>
              </li>
            ))}
          </ul>
        </>
      )}
      {skipped.length > 0 && <span role="alert">Not understood: {skipped.join(', ')}</span>}
      <button
        className="save"
        disabled={!rows.length}
        onClick={() => {
          onAdd(rows);
          setMessage(`Added ${count} (${rupees(total(found as Spend[]))}).`);
          setText('');
          setDate(todayKey());
        }}
      >
        {rows.length ? `Add ${count}` : 'Add spends'}
      </button>
      {message && <span role="status">{message}</span>}
    </section>
  );
}
