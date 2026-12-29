import { useState } from 'react';
import { todayKey } from '../lib/dates';
import type { Colors, Spend } from '../types';
import { CategoryField } from './CategoryField';
import { DateField } from './DateField';

interface Props {
  spend: Spend;
  colors: Colors;
  onSave: (spend: Spend) => void;
  onClose: () => void;
  onDelete: () => void;
}

export function EditSpend({ spend, colors, onSave, onClose, onDelete }: Props) {
  const [amount, setAmount] = useState(String(spend.a));
  const [name, setName] = useState(spend.n);
  const [category, setCategory] = useState(spend.c);
  const [date, setDate] = useState(spend.d);
  const valid = Number(amount) > 0 && date !== '' && date <= todayKey();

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
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 7))}
          />
        </label>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <CategoryField value={category} colors={colors} onChange={setCategory} />
        <DateField value={date} onChange={setDate} />
        <div>
          <button
            type="button"
            className="chip remove"
            onClick={() => {
              onDelete();
              onClose();
            }}
          >
            Delete
          </button>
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
