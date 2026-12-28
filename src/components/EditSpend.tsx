import { useState } from 'react';
import { todayKey } from '../lib/dates';
import type { Colors, Spend } from '../types';

interface Props {
  spend: Spend;
  colors: Colors;
  onSave: (spend: Spend) => void;
  onClose: () => void;
}

export function EditSpend({ spend, colors, onSave, onClose }: Props) {
  const [amount, setAmount] = useState(String(spend.a));
  const [name, setName] = useState(spend.n);
  const [category, setCategory] = useState(spend.c);
  const [date, setDate] = useState(spend.d);
  const valid = Number(amount) > 0 && date !== '' && date <= todayKey();
  const categories = Object.keys(colors);

  return (
    <div className="confirm" onClick={onClose}>
      <form
        className="tile editform"
        role="dialog"
        aria-modal="true"
        aria-label="Edit spend"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onSave({ ...spend, a: Number(amount), n: name.trim() || 'Misc', c: category, d: date });
          onClose();
        }}
      >
        <b>Edit spend</b>
        <label>
          Amount (₹)
          <input
            autoFocus
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 7))}
          />
        </label>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {!categories.includes(spend.c) && <option>{spend.c}</option>}
            {categories.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <div>
          <button type="button" className="chip" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="chip on" disabled={!valid}>
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
