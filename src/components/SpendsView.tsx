import { useMoney } from './Privacy';
import { useState } from 'react';
import { EditSpend } from './EditSpend';
import { SureDelete } from './SureDelete';
import { SwipeRow } from './SwipeRow';
import { dayLabel, monthLabel } from '../lib/format';
import { biggest, byCategory, monthKey, total } from '../lib/stats';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';

import { shareDay } from '../lib/shareDay';

interface Props {
  daily?: number;
  cap: number;
  canShare: boolean;
  stamp: boolean;
  items: Spend[];
  colors: Colors;
  month: string;
  onClearMonth: () => void;
  onDelete: (id: number) => void;
  onEdit: (spend: Spend) => void;
}

export function SpendsView({ canShare, stamp, daily, cap, items, colors, month, onClearMonth, onDelete, onEdit }: Props) {
  const rupees = useMoney();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<Spend>();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const searching = !!query.trim() || filter !== 'all';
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

      <div className="tray">
        {!list.length && <div className="empty">Nothing here yet.</div>}
        {days.map((day) => {
          const rows = list.filter((x) => x.d === day);
          const open = searching || (toggled[day] ?? true);
          const [y, m] = day.split('-').map(Number);
          const limit = daily ?? Math.floor(cap / new Date(y, m, 0).getDate());
          const over = total(items.filter((x) => x.d === day)) > limit;

          return (
            <div key={day} className={`ticket ${open ? '' : 'shut'} ${canShare ? '' : 'noshare'}`}>
              <button
                className="gh"
                aria-expanded={open}
                onClick={() => setToggled((t) => ({ ...t, [day]: !open }))}
              >
                <span>
                  <b>{dayLabel(day)}</b>
                  <small>
                    {rows.length} {rows.length === 1 ? 'spend' : 'spends'}
                  </small>
                </span>
                {stamp && over && <em className="stamp">Over limit</em>}
                <strong>−{rupees(total(rows))}</strong>
              </button>
              {open && (
                <>
                  {rows.map((x) => (
                    <SwipeRow key={x.id} onEdit={() => setEditing(x)}>
                      <span className="dot" style={tint(colors[x.c])} />
                      <div className="nm">
                        <b>{x.n}</b>
                        <small>{x.c}</small>
                      </div>
                      <span className="amt">−{rupees(x.a)}</span>
                      <SureDelete label={x.n} onDelete={() => onDelete(x.id)} />
                    </SwipeRow>
                  ))}
                  {canShare && (
                  <button
                    className="share"
                    aria-label={`Share ${dayLabel(day)}`}
                    onClick={() =>
                      void shareDay(
                        day,
                        rows.map((x) => ({
                          name: x.n,
                          category: x.c,
                          color: colors[x.c] ?? '#60a5fa',
                          amount: rupees(x.a),
                          value: x.a,
                        })),
                        rupees(total(rows)),
                      )
                    }
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7" />
                    </svg>
                  </button>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {editing && (
        <EditSpend
          spend={editing}
          colors={colors}
          onSave={onEdit}
          onDelete={() => onDelete(editing.id)}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
}
