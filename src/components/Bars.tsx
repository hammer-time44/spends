import { useMoney } from './Privacy';
import type { CSSProperties } from 'react';

export interface Bar {
  label: string;
  title: string;
  value: number;
  color: string;
}

export function Bars({ bars, height }: { bars: Bar[]; height?: number }) {
  const money = useMoney();
  const top = Math.max(...bars.map((b) => b.value), 1);

  return (
    <div className="bars" style={{ height }}>
      {bars.map((b) => (
        <div key={b.label + b.title} title={b.title + ' ' + money(b.value)}>
          <small>{money(b.value)}</small>
          <i style={{ '--c': b.color, height: `${(b.value / top) * 65}%` } as CSSProperties} />
          <span>{b.label.slice(0, 3) + ' ' + b.label.slice(-2)}</span>
        </div>
      ))}
    </div>
  );
}
