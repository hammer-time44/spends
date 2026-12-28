import { useState } from 'react';
import { tint } from '../lib/tint';
import type { Colors } from '../types';

interface Props {
  value: string;
  colors: Colors;
  onChange: (category: string) => void;
}

// A category list in the app's own style, instead of the browser's select popup.
export function CategoryField({ value, colors, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="datepick">
      <button type="button" className="datebtn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>Category</span>
        <b className="catvalue">{value}</b>
      </button>
      {open && (
        <div className="cal catlist">
          {Object.keys(colors).map((k) => (
            <button
              type="button"
              key={k}
              className={k === value ? 'on' : ''}
              aria-pressed={k === value}
              onClick={() => {
                onChange(k);
                setOpen(false);
              }}
            >
              <i style={tint(colors[k])} />
              {k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
