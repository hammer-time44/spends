import { useState } from 'react';
import { monthLabel, rupees } from '../lib/format';
import { monthKey, monthKeys, total } from '../lib/stats';
import type { Spend } from '../types';
import { SettingToggle } from './SettingToggle';

interface Props {
  items: Spend[];
  onDelete: (months: string[]) => void;
}

export function DeleteMonth({ items, onDelete }: Props) {
  const [picked, setPicked] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const months = monthKeys(items).reverse();
  const selected = months.filter((m) => picked.includes(m));
  const rows = items.filter((x) => selected.includes(monthKey(x)));
  const count = `${rows.length} ${rows.length === 1 ? 'spend' : 'spends'} (${rupees(total(rows))})`;
  const where = selected.length === 1 ? monthLabel(selected[0]) : `${selected.length} months`;
  const all = months.length > 0 && selected.length === months.length;

  function toggle(key: string) {
    setMessage('');
    setPicked((p) => (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]));
  }

  function remove() {
    onDelete(selected);
    setMessage(`Deleted ${count} from ${where}.`);
    setPicked([]);
    setConfirming(false);
    setOpen(false);
  }

  return (
    <section className="delmonth">
      <SettingToggle
        label="Delete months"
        open={open}
        onToggle={() => {
          setOpen(!open);
          setConfirming(false);
          setMessage('');
        }}
      />
      {!open ? null : confirming && rows.length ? (
        <>
          <span role="alert">
            Delete {count} from {selected.map(monthLabel).join(', ')}? This cannot be undone. Export
            JSON first if you want a copy.
          </span>
          <div>
            <button className="chip" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button className="chip danger" onClick={remove}>
              Delete {where}
            </button>
          </div>
        </>
      ) : months.length ? (
        <>
          <div>
            {months.map((key) => (
              <button
                key={key}
                className={selected.includes(key) ? 'chip on' : 'chip'}
                aria-pressed={selected.includes(key)}
                onClick={() => toggle(key)}
              >
                {monthLabel(key)}
              </button>
            ))}
          </div>
          <div>
            <button
              className="chip"
              onClick={() => {
                setMessage('');
                setPicked(all ? [] : months);
              }}
            >
              {all ? 'Clear all' : 'Select all'}
            </button>
            <button
              className="chip danger"
              disabled={!rows.length}
              onClick={() => setConfirming(true)}
            >
              Delete selected
            </button>
          </div>
        </>
      ) : (
        <span>No spends yet</span>
      )}
      {message && <span role="status">{message}</span>}
    </section>
  );
}
