import type { CSSProperties } from 'react';

export interface Bar {
  label: string;
  title: string;
  value: number;
  color: string;
}

export function Bars({ bars, height }: { bars: Bar[]; height?: number }) {
  const top = Math.max(...bars.map((b) => b.value), 1);

  return (
    <div className="bars" style={{ height }}>
      {bars.map((b) => (
        <div key={b.label + b.title} title={b.title}>
          <i
            style={
              { '--c': b.color, height: `${Math.max(5, (b.value / top) * 100)}%` } as CSSProperties
            }
          />
          <span>{b.label.slice(0, 3)}</span>
        </div>
      ))}
    </div>
  );
}
