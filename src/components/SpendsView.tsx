import { useState } from 'react';
import { EditSpend } from './EditSpend';
import { dayLabel, monthLabel, rupees } from '../lib/format';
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
  const [filter, setFilter] = useState('all');
  const [pending, setPending] = useState<Spend>();
  const [editing, setEditing] = useState<Spend>();
  const categories = Object.keys(colors);
  const base = items.filter((x) => month === 'all' || monthKey(x) === month);
  const sum = total(base);
  const sums = byCategory(base, categories);
  const max = biggest(base);
  const share = sum ? Math.round((sums.needs / sum) * 100) : 0;
  const list = base.filter((x) => filter === 'all' || x.c === filter);
  const days = [...new Set(list.map((x) => x.d))].sort().reverse();

  return (
    <div>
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

          return (
            <div key={day} style={{ display: 'contents' }}>
              <div className="gh">
                <span>{dayLabel(day)}</span>
                <span>{rupees(total(rows))}</span>
              </div>
              {rows.map((x) => (
                <div key={x.id} className="row">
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
                  <button className="x" aria-label="Delete" onClick={() => setPending(x)}>
                    <svg viewBox="0 0 24 24">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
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

      {pending && (
        <div className="confirm" onClick={() => setPending(undefined)}>
          <div
            className="tile"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && setPending(undefined)}
          >
            <b id="confirm-title">Delete this spend?</b>
            <span>
              {pending.n} · {rupees(pending.a)}
            </span>
            <div>
              <button className="chip" autoFocus onClick={() => setPending(undefined)}>
                Cancel
              </button>
              <button
                className="chip danger"
                onClick={() => {
                  onDelete(pending.id);
                  setPending(undefined);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
