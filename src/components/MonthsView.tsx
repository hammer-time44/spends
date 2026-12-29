import { useState } from 'react';
import { useMoney } from './Privacy';

import { biggest, byCategory, monthKey, monthKeys, total } from '../lib/stats';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';
import { Bars } from './Bars';

import { shortMonth, shortMonthYear } from '../lib/format';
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
  const rupees = useMoney();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('');
  const months = monthKeys(items).map((key) => {
    const rows = items.filter((x) => monthKey(x) === key);
    return { key, rows, sum: total(rows) };
  });

  return (
    <div>
      <h1>Insights</h1>
      {!months.length && <div className="empty">Add your first spend to see trends here.</div>}
      {!!months.length && (
        <div className="tile mtot" style={{ marginBottom: 12, minHeight: 0 }}>
          <div className="pair">
            <strong>Trend</strong>
            <button className="chip catvalue" aria-expanded={open} onClick={() => setOpen(!open)}>
              {category || 'Categories'}
              <span aria-hidden="true">{open ? '⌃' : '⌄'}</span>
            </button>
          </div>
          {open && (
            <div className="trend-options" role="group" aria-label="Trend category">
              {['', ...Object.keys(colors)].map((k) => (
                <button
                  key={k}
                  className={'chip catvalue ' + (category === k ? 'on' : '')}
                  aria-pressed={category === k}
                  onClick={() => {
                    setCategory(k);
                    setOpen(false);
                  }}
                >
                  {k && <i style={tint(colors[k])} />}
                  {k || 'Total'}
                </button>
              ))}
            </div>
          )}
          <Bars
            height={145}
            bars={months.slice(-6).map((m) => ({
              label: shortMonth(m.key).toUpperCase(),
              title: shortMonthYear(m.key),
              value: category ? total(m.rows.filter((x) => x.c === category)) : m.sum,
              color: colors[category] ?? 'var(--accent)',
            }))}
          />
        </div>
      )}
      <h2>Monthly recaps</h2>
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
              <details key={key} className="mc" open>
                <summary>
                  <div className="mh">
                    <div>
                      <h3>{shortMonthYear(key)}</h3>
                      <div className="dl">
                        {prev && diff === 0 && (
                          <span className="delta">Same as {shortMonthYear(prev.key)}</span>
                        )}
                        {prev && diff !== 0 && (
                          <Delta
                            value={diff}
                            text={`${rupees(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than ${shortMonthYear(prev.key)}`}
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
                </summary>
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
                <button className="chip" onClick={() => onPick(key)}>
                  View activity →
                </button>
              </details>
            );
          })
          .reverse()}
      </div>
    </div>
  );
}
