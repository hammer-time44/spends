import { useContext } from 'react';
import { Privacy } from './Privacy';
import { rupees } from '../lib/format';
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
import type { CSSProperties } from 'react';

export interface Bar {
  label: string;
  title: string;
  value: number;
  color: string;
}

export function Bars({ bars, height }: { bars: Bar[]; height?: number }) {
  const hidden = useContext(Privacy);
  const money = (n: number) => (hidden ? '••••' : rupees(n));
  const top = Math.max(...bars.map((b) => b.value), 1);

  return (
    <div className="bars" style={{ height }}>
      {bars.map((b) => (
        <div key={b.label + b.title} title={b.title + ' ' + money(b.value)}>
          <small>{hidden || b.value < 1000 ? money(b.value) : compact.format(b.value)}</small>
          <i style={{ '--c': b.color, height: `${(b.value / top) * 65}%` } as CSSProperties} />
          <span>{b.label}</span>
        </div>
      ))}
    </div>
  );
}
