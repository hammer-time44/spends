import { useState } from 'react';
import { tint } from '../lib/tint';
import type { Colors } from '../types';
import { SettingToggle } from './SettingToggle';

interface Props {
  colors: Colors;
  limits: Record<string, number>;
  onChange: (category: string, limit: number) => void;
}

export function Limits({ colors, limits, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const categories = Object.keys(colors);
  const count = categories.filter((key) => limits[key] > 0).length;

  return (
    <section>
      <SettingToggle
        label="Monthly category limits"
        detail={count ? `${count} set` : 'None'}
        open={open}
        onToggle={() => setOpen(!open)}
      />
      {open && (
        <div className="category-limits">
          <span className="sub">
            Limits in ₹ save automatically. Clear a field to remove its limit.
          </span>
          {categories.map((key) => (
            <label key={key}>
              <i className="dot" style={tint(colors[key])} />
              <span>{key}</span>
              <input
                inputMode="numeric"
                placeholder="No limit"
                value={limits[key] || ''}
                onChange={(e) =>
                  onChange(key, Number(e.target.value.replace(/\D/g, '').slice(0, 7)))
                }
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
