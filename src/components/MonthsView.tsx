import { monthLabel, rupees } from '../lib/format';
import { biggest, byCategory, monthKey, monthKeys, total } from '../lib/stats';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';
import { Bars } from './Bars';

interface Props {
  items: Spend[];
  colors: Colors;
  cap: number;
  onPick: (month: string) => void;
}

function Delta({ value, text }: { value: number; text: string }) {
  return (
    <span className="delta" style={{ color: value > 0 ? '#f0457f' : '#4ade80' }}>
      {value > 0 ? '▲' : '▼'} {text}
    </span>
  );
}

export function MonthsView({ items, colors, cap, onPick }: Props) {
  const months = monthKeys(items).map((key) => {
    const rows = items.filter((x) => monthKey(x) === key);
    return { key, rows, sum: total(rows) };
  });

  return (
    <div>
      <div className="tile mtot" style={{ marginBottom: 12, minHeight: 0 }}>
        <span className="cap">Total per month</span>
        <Bars
          height={90}
          bars={months.map((m) => ({
            label: monthLabel(m.key),
            title: monthLabel(m.key),
            value: m.sum,
            color: 'var(--accent)',
          }))}
        />
      </div>

      <div className="mgrid">
        {months
          .map(({ key, rows, sum }, i) => {
            const prev = months[i - 1];
            const diff = prev ? Math.round(sum - prev.sum) : 0;
            const overCap = Math.round(sum - cap);
            const sums = byCategory(rows, Object.keys(colors));
            const used = Object.keys(sums)
              .filter((c) => sums[c])
              .sort((a, b) => sums[b] - sums[a]);
            const max = biggest(rows);

            return (
              <button key={key} className="mc" onClick={() => onPick(key)}>
                <div className="mh">
                  <div>
                    <h3>{monthLabel(key)}</h3>
                    <div className="dl">
                      {prev && diff === 0 && (
                        <span className="delta">Same as {monthLabel(prev.key)}</span>
                      )}
                      {prev && diff !== 0 && (
                        <Delta
                          value={diff}
                          text={`${rupees(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than ${monthLabel(prev.key)}`}
                        />
                      )}
                      {overCap === 0 ? (
                        <span className="delta">Exactly on the {rupees(cap)} cap</span>
                      ) : (
                        <Delta
                          value={overCap}
                          text={`${rupees(Math.abs(overCap))} ${overCap > 0 ? 'over' : 'under'} ${rupees(cap)} cap`}
                        />
                      )}
                    </div>
                  </div>
                  <span className="big" style={{ fontSize: 26 }}>
                    {rupees(sum)}
                  </span>
                </div>
                <div className="stack">
                  {used.map((c) => (
                    <i key={c} style={{ ...tint(colors[c]), width: `${(sums[c] / sum) * 100}%` }} />
                  ))}
                </div>
                <div>
                  {used.map((c) => (
                    <div key={c} className="cl">
                      <span
                        className="dot"
                        style={{ ...tint(colors[c]), width: 8, height: 8, boxShadow: 'none' }}
                      />
                      <span>{c}</span>
                      <b>{rupees(sums[c])}</b>
                      <em>{Math.round((sums[c] / sum) * 100)}%</em>
                    </div>
                  ))}
                </div>
                <span className="sub">
                  {rows.length} spends · avg {rupees(sum / rows.length)} · biggest {max.n}{' '}
                  {rupees(max.a)}
                </span>
              </button>
            );
          })
          .reverse()}
      </div>
    </div>
  );
}
