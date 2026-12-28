import { Eye, useMoney } from './Privacy';
import { useState } from 'react';
import { backupReminder } from '../lib/backup';
import { todayKey } from '../lib/dates';
import { dayLabel, monthLabel } from '../lib/format';
import { byCategory, total } from '../lib/stats';
import { tint } from '../lib/tint';
import type { Colors, Spend } from '../types';
import { Activity } from './Activity';
import { WeekBars } from './WeekBars';

interface Props {
  hidden: boolean;
  toggle: () => void;
  daily?: number;
  warnings: boolean;
  items: Spend[];
  colors: Colors;
  cap: number;
  calendar: boolean;
  limits: Record<string, number>;
  onSeeAll: () => void;
  onBackup: () => Promise<boolean>;
}

const RADIUS = 76;
const CIRCLE = 2 * Math.PI * RADIUS;
const HEADS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const ringColor = (used: number) =>
  used >= 1 ? '#ff5d73' : used >= 0.75 ? '#ffb340' : 'var(--accent)';

export function Home({
  hidden,
  toggle,
  daily,
  warnings,
  items,
  colors,
  cap,
  calendar,
  limits,
  onSeeAll,
  onBackup,
}: Props) {
  const rupees = useMoney();
  const [, setBackedUp] = useState(false);
  const reminder = backupReminder(items);
  const today = todayKey();
  const [selected, setSelected] = useState(today);
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [y, m] = month.split('-').map(Number);
  const isCurrent = month === thisMonth;
  const isPast = month < thisMonth;
  const shift = (step: number) => {
    const d = new Date(y, m - 1 + step, 1);
    const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (next > thisMonth) return;
    setMonth(next);
    setSelected(next === thisMonth ? today : `${next}-01`);
  };
  const dayCount = new Date(y, m, 0).getDate();
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const daysLeft = isCurrent ? dayCount - Number(today.slice(8)) + 1 : isPast ? 0 : dayCount;

  const monthItems = items.filter((x) => x.d.startsWith(month));
  const spent = total(monthItems);
  const left = cap - spent;
  const used = spent / cap;

  const keys = Array.from(
    { length: dayCount },
    (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`,
  );
  const sums = keys.map((k) => total(items.filter((x) => x.d === k)));
  const peak = Math.max(...sums, 1);

  const cats = byCategory(monthItems, Object.keys(colors));
  const ranked = Object.keys(cats)
    .filter((k) => cats[k] > 0)
    .sort((a, b) => cats[b] - cats[a]);

  const alerted = Object.keys(colors).filter(
    (k) => warnings && limits[k] && cats[k] >= limits[k] * 0.8,
  );
  const todaySpent = total(items.filter((x) => x.d === today));
  const allowance = daily ?? Math.max(0, Math.floor((left + todaySpent) / (daysLeft || 1)));
  const remaining = allowance - todaySpent;
  const dayRows = items.filter((x) => x.d === selected);
  const recent = [...items].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <div className="home">
      <header className="brand">
        <img className="logo" src="icons/spend-logo.svg" alt="" width="36" height="36" />
        <b>Spends</b>
        <Eye {...{ hidden, toggle }} />
        <span className="monthnav">
          <button aria-label="Previous month" onClick={() => shift(-1)}>
            ‹
          </button>
          <span className="monthpill">{monthLabel(month)}</span>
          <button aria-label="Next month" disabled={isCurrent} onClick={() => shift(1)}>
            ›
          </button>
        </span>
      </header>

      {reminder && (
        <div className="reminder" role="status">
          <span>{reminder}</span>
          <button className="chip on" onClick={() => void onBackup().then(setBackedUp)}>
            Export now
          </button>
        </div>
      )}

      <section className="tile gauge">
        <div className="ringbox">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle className="ringtrack" cx="100" cy="100" r={RADIUS} />
            <circle
              className="ringval"
              cx="100"
              cy="100"
              r={RADIUS}
              style={{
                stroke: ringColor(used),
                strokeDasharray: CIRCLE,
                strokeDashoffset: CIRCLE * (1 - Math.min(1, used)),
              }}
            />
          </svg>
          <div className="ringtext">
            <span className="cap">{left >= 0 ? 'Left to spend' : 'Over the cap'}</span>
            <b>{rupees(Math.abs(left))}</b>
            <span className="sub">of {rupees(cap)}</span>
          </div>
        </div>
        <div className="facts">
          <div>
            <span className="cap">Daily average</span>
            <b>{rupees(spent / (isCurrent ? Number(today.slice(8)) : dayCount))}</b>
          </div>
          <div>
            <span className="cap">Days left</span>
            <b>{isPast ? '–' : daysLeft}</b>
          </div>
          <div>
            <span className="cap">Spent</span>
            <b>{rupees(spent)}</b>
          </div>
        </div>
      </section>

      {isCurrent && (
        <section className="tile daily-card">
          <div className="pair">
            <strong>{remaining < 0 ? 'Over today’s limit' : 'Left today'}</strong>
            <b className={remaining < 0 ? 'over' : ''}>{rupees(Math.abs(remaining))}</b>
          </div>
          <progress aria-label="Daily limit used" max={Math.max(1, allowance)} value={todaySpent} />
          <span className="sub">
            {rupees(todaySpent)} spent of {rupees(allowance)} ·{' '}
            {daily ? 'Daily limit' : 'Based on your remaining budget'}
          </span>
        </section>
      )}
      {alerted.map((k) => (
        <div role="status" className={'notice ' + (cats[k] >= limits[k] ? 'over' : 'near')} key={k}>
          {k} · {Math.floor((cats[k] / limits[k]) * 100)}% of monthly limit used
        </div>
      ))}
      <WeekBars items={items} selected={selected} onSelect={setSelected} />

      <Activity
        title={selected === today ? 'Today' : dayLabel(selected)}
        rows={dayRows}
        colors={colors}
        empty="Nothing logged this day."
      />

      {Object.keys(limits).some((k) => k in colors) && (
        <details className="glass fold">
          <summary>Category limits</summary>
          {Object.keys(colors)
            .filter((k) => limits[k])
            .map((k) => {
              const share = cats[k] / limits[k];

              return (
                <div
                  key={k}
                  className={`limitbar ${share >= 1 ? 'over' : share >= 0.8 ? 'near' : ''}`}
                >
                  <div>
                    <span>{k}</span>
                    <b>
                      {rupees(cats[k])} of {rupees(limits[k])}
                    </b>
                  </div>
                  <progress max={1} value={Math.min(1, share)} aria-label={`${k} limit used`} />
                </div>
              );
            })}
        </details>
      )}

      <section className="tile split">
        <span className="cap">Where it went</span>
        <div className="stack">
          {ranked.map((k) => (
            <i key={k} style={{ ...tint(colors[k]), width: `${(cats[k] / spent) * 100}%` }} />
          ))}
        </div>
        {!ranked.length && <span className="sub">Nothing yet this month.</span>}
        {ranked.slice(0, 4).map((k) => (
          <div key={k} className="cl">
            <span
              className="dot"
              style={{ ...tint(colors[k]), width: 8, height: 8, boxShadow: 'none' }}
            />
            <span>{k}</span>
            <b>{rupees(cats[k])}</b>
            <em>{Math.round((cats[k] / spent) * 100)}%</em>
          </div>
        ))}
      </section>

      <Activity
        title="Recent"
        rows={recent}
        colors={colors}
        empty="Tap + to log your first spend."
        action={{ label: 'See all', onClick: onSeeAll }}
      />

      {calendar && (
        <details className="glass fold" open>
          <summary>Spending calendar</summary>
          <span className="sub">Darker days cost less. Tap a day for its total.</span>
          <div className="grid">
            {HEADS.map((h, i) => (
              <em key={i}>{h}</em>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`gap${i}`} />
            ))}
            {keys.map((k, i) => (
              <button
                key={k}
                className={`cell ${k === selected ? 'on' : ''} ${k === today ? 'now' : ''} ${k > today ? 'later' : ''}`}
                style={
                  { '--heat': sums[i] ? 0.18 + 0.82 * (sums[i] / peak) : 0 } as React.CSSProperties
                }
                onClick={() => setSelected(k)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="daysum">
            <span>{selected === today ? 'Today' : dayLabel(selected)}</span>
            <b>{rupees(total(dayRows))}</b>
          </div>
        </details>
      )}
    </div>
  );
}
