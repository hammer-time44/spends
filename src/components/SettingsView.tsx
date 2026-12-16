import { useState } from 'react';
import { rupees } from '../lib/format';

interface Props {
  cap: number;
  onSave: (cap: number) => void;
}

export function SettingsView({ cap, onSave }: Props) {
  const [value, setValue] = useState(String(cap));
  const next = Number(value);

  return (
    <div className="tile">
      <span className="cap">Monthly cap</span>
      <span className="big">{rupees(cap)}</span>
      <input
        id="note"
        type="text"
        inputMode="numeric"
        aria-label="New monthly cap"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 7))}
      />
      <button className="save" disabled={!next || next === cap} onClick={() => onSave(next)}>
        Change cap
      </button>
    </div>
  );
}
