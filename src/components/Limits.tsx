import type { Colors } from '../types';

interface Props {
  colors: Colors;
  limits: Record<string, number>;
  onChange: (category: string, limit: number) => void;
}

export function Limits({ colors, limits, onChange }: Props) {
  return (
    <section className="tile limits">
      <span className="cap">Monthly category limits</span>
      {Object.keys(colors).map((k) => (
        <label key={k}>
          <span>{k}</span>
          <input
            inputMode="numeric"
            placeholder="No limit"
            value={limits[k] || ''}
            onChange={(e) => onChange(k, Number(e.target.value.replace(/\D/g, '').slice(0, 7)))}
          />
        </label>
      ))}
    </section>
  );
}
