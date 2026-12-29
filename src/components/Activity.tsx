import { useMoney } from './Privacy';
import { dayLabel } from '../lib/format';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';

interface Props {
  title: string;
  rows: Spend[];
  colors: Colors;
  action?: { label: string; onClick: () => void };
  empty: string;
  scroll?: boolean;
}

export function Activity({ title, rows, colors, action, empty, scroll }: Props) {
  const rupees = useMoney();
  return (
    <section className="activity">
      <div className="head">
        <h2>{title}</h2>
        {action && <button onClick={action.onClick}>{action.label}</button>}
      </div>
      {!rows.length && <div className="empty">{empty}</div>}
      <div className={scroll ? 'scroll' : undefined}>
        {rows.map((x) => (
          <div key={x.id} className="item">
            <span className="chipicon" style={tint(colors[x.c])}>
              {x.n[0].toUpperCase()}
            </span>
            <div className="nm">
              <b>{x.n}</b>
              <small>
                {x.c} · {dayLabel(x.d)}
              </small>
            </div>
            <span className="amt">−{rupees(x.a)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
