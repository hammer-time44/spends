import { useState } from 'react';
import { monthLabel, rupees } from '../lib/format';
import { monthKey, monthKeys, total } from '../lib/stats';
import type { Spend } from '../types';

interface Props {
  items: Spend[];
  onDelete: (month: string) => void;
}

export function DeleteMonth({ items, onDelete }: Props) {
  const [month, setMonth] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const months = monthKeys(items).reverse();
  const rows = items.filter((x) => monthKey(x) === month);
  const count = `${rows.length} ${rows.length === 1 ? 'spend' : 'spends'} (${rupees(total(rows))})`;

  function remove() {
    onDelete(month);
    setMessage(`Deleted ${count} from ${monthLabel(month)}.`);
    setMonth('');
    setConfirming(false);
  }

  return (
    <section className="tile delmonth">
      <span className="cap">Delete a month</span>
      {confirming && rows.length ? (
        <>
          <span role="alert">
            Delete {count} from {monthLabel(month)}? This cannot be undone. Export JSON first if you
            want a copy.
          </span>
          <div>
            <button className="chip" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button className="chip danger" onClick={remove}>
              Delete month
            </button>
          </div>
        </>
      ) : (
        <div>
          <select
            aria-label="Month to delete"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setMessage('');
            }}
          >
            <option value="">{months.length ? 'Choose a month' : 'No spends yet'}</option>
            {months.map((key) => (
              <option key={key} value={key}>
                {monthLabel(key)}
              </option>
            ))}
          </select>
          <button className="chip" disabled={!rows.length} onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      )}
      {message && <span role="status">{message}</span>}
    </section>
  );
}
