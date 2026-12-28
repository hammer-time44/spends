import { useMoney } from './Privacy';
import { useRef, useState } from 'react';
import { EditSpend } from './EditSpend';
import { SureDelete } from './SureDelete';
import { dayLabel, monthLabel } from '../lib/format';
import { biggest, byCategory, monthKey, total } from '../lib/stats';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';

interface Props {
  items: Spend[];
  colors: Colors;
  month: string;
  onClearMonth: () => void;
  onDelete: (id: number) => void;
  onEdit: (spend: Spend) => void;
}

export function SpendsView({ items, colors, month, onClearMonth, onDelete, onEdit }: Props) {
  const rupees = useMoney();
  const [query, setQuery] = useState('');
  const start = useRef<{ x: number; y: number } | null>(null);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<Spend>();
  const categories = Object.keys(colors);
  const base = items.filter((x) => month === 'all' || monthKey(x) === month);
  const sum = total(base);
  const sums = byCategory(base, categories);
  const max = biggest(base);
  const share = sum ? Math.round((sums.needs / sum) * 100) : 0;
  const list = base.filter(
    (x) =>
      (filter === 'all' || x.c === filter) &&
      [x.n, x.c, x.d, dayLabel(x.d)].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  const days = [...new Set(list.map((x) => x.d))].sort().reverse();

  return (
    <div>
      <h1>Activity</h1>
      <label className="glass search sticky">
        <input
          type="search"
          aria-label="Search activity"
          placeholder="Search spends, categories or dates"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <details className="glass fold">
        <summary>Spending summary · {rupees(sum)}</summary>
        <section className="stats">
          <div className="tile">
            <span className="cap">{month === 'all' ? 'Total spent' : monthLabel(month)}</span>
            <span className="big">{rupees(sum)}</span>
            <span className="sub">{base.length} spends</span>
          </div>
          <div className="tile">
            <span className="cap">Average per spend</span>
            <span className="big">{rupees(base.length ? sum / base.length : 0)}</span>
            <span className="sub">{max.a ? `Biggest: ${max.n} ${rupees(max.a)}` : ''}</span>
          </div>
          <div className="tile">
            <span className="cap">Needs share</span>
            <div className="ringrow">
              <div className="ring">
                <svg viewBox="0 0 64 64">
                  <circle className="trk" cx="32" cy="32" r="28" />
                  <circle
                    className="val"
                    cx="32"
                    cy="32"
                    r="28"
                    style={{ strokeDashoffset: 175.9 * (1 - share / 100) }}
                  />
                </svg>
                <b>{share}%</b>
              </div>
              <span className="sub">{rupees(sums.needs)} on needs</span>
            </div>
          </div>
          <div className="tile bycat">
            <span className="cap">By category</span>
            {categories.map((k) => (
              <div key={k} className="catrow">
                <span>{k}</span>
                <i>
                  <i
                    style={{
                      ...tint(colors[k]),
                      width: `${(sums[k] / Math.max(...Object.values(sums), 1)) * 100}%`,
                    }}
                  />
                </i>
                <b>{rupees(sums[k])}</b>
              </div>
            ))}
          </div>
        </section>
      </details>

      <div className="chips">
        {month !== 'all' && (
          <button className="chip on" onClick={onClearMonth}>
            {monthLabel(month)} ✕
          </button>
        )}
        {['all', ...categories].map((k) => (
          <button
            key={k}
            className={`chip ${filter === k ? 'on' : ''}`}
            onClick={() => setFilter(k)}
          >
            {k !== 'all' && <i style={tint(colors[k])} />}
            {k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>

      <p className="sub">
        {list.length} results · {rupees(total(list))} · Swipe right to edit or left to delete
      </p>
      <div className="tray">
        {!list.length && <div className="empty">Nothing here yet.</div>}
        {days.map((day) => {
          const rows = list.filter((x) => x.d === day);

          return (
            <div key={day} style={{ display: 'contents' }}>
              <div className="gh">
                <span>{dayLabel(day)}</span>
                <span>{rupees(total(rows))}</span>
              </div>
              {rows.map((x) => (
                <div
                  key={x.id}
                  className="row"
                  onTouchStart={(e) => {
                    const t = e.touches[0];
                    start.current =
                      e.touches.length === 1 && !(e.target as Element).closest('button')
                        ? { x: t.clientX, y: t.clientY }
                        : null;
                  }}
                  onTouchCancel={() => (start.current = null)}
                  onTouchEnd={(e) => {
                    const point = start.current;
                    start.current = null;
                    if (!point) return;
                    const t = e.changedTouches[0];
                    const dx = t.clientX - point.x;
                    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(t.clientY - point.y))
                      return;
                    if (dx > 0) setEditing(x);
                    else
                      e.currentTarget.querySelector<HTMLButtonElement>('.del:not(.sure)')?.click();
                  }}
                >
                  <span className="dot" style={tint(colors[x.c])} />
                  <div className="nm">
                    <b>{x.n}</b>
                    <small>{x.c}</small>
                  </div>
                  <span className="amt">−{rupees(x.a)}</span>
                  <button className="x" aria-label={`Edit ${x.n}`} onClick={() => setEditing(x)}>
                    <svg viewBox="0 0 24 24">
                      <path d="M4 20h4L19 9l-4-4L4 16z" />
                    </svg>
                  </button>
                  <SureDelete label={x.n} onDelete={() => onDelete(x.id)} />
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {editing && (
        <EditSpend
          spend={editing}
          colors={colors}
          onSave={onEdit}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
}
