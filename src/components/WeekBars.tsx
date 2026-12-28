import { useMoney } from './Privacy';
import { useRef, useState } from 'react';
import { addDays, dayNumber, todayKey, weekdayLetter } from '../lib/dates';
import { dayLabel } from '../lib/format';
import { total } from '../lib/stats';
import type { Spend } from '../types';

interface Props {
  items: Spend[];
  selected: string;
  onSelect: (day: string) => void;
}

const SWIPE = 40;

export function WeekBars({ items, selected, onSelect }: Props) {
  const rupees = useMoney();
  const today = todayKey();
  const [weeksBack, setWeeksBack] = useState(0);
  const startX = useRef<number | null>(null);
  const end = addDays(today, -weeksBack * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
  const sums = days.map((d) => total(items.filter((x) => x.d === d)));
  const peak = Math.max(...sums, 1);
  const sum = sums.reduce((a, b) => a + b, 0);
  const average = sum / 7;
  const inWeek = days.includes(selected);
  const shown = inWeek ? selected : end;
  const shownRows = items.filter((x) => x.d === shown);

  const go = (step: number) => {
    const next = Math.max(0, weeksBack + step);
    if (next === weeksBack) return;
    setWeeksBack(next);
    onSelect(addDays(today, -next * 7));
  };

  const release = (x: number) => {
    if (startX.current === null) return;
    const dx = x - startX.current;
    startX.current = null;
    if (dx > SWIPE) go(1);
    if (dx < -SWIPE) go(-1);
  };

  return (
    <section className="tile weekbars">
      <div className="weekhead">
        <div>
          <span className="cap">
            {weeksBack === 0 ? 'Last 7 days' : `${dayLabel(days[0])} – ${dayLabel(days[6])}`}
          </span>
          <b className="big">{rupees(sum)}</b>
        </div>
        <span className="sub">avg {rupees(average)} / day</span>
      </div>
      <div
        className="plot"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => release(e.clientX)}
        onPointerCancel={() => (startX.current = null)}
      >
        <i className="avgline" style={{ bottom: `${(average / peak) * 100}%` }} />
        {days.map((d, i) => (
          <button key={d} className={d === shown ? 'on' : ''} onClick={() => onSelect(d)}>
            <em>{sums[i] ? rupees(sums[i]) : ''}</em>
            <span className="bar">
              <i style={{ height: `${Math.max(4, (sums[i] / peak) * 100)}%` }} />
            </span>
            <small>{weekdayLetter(d)}</small>
            <small className={d === today ? 'now' : ''}>{dayNumber(d)}</small>
          </button>
        ))}
      </div>
      <div className="weekfoot">
        <span>
          {dayLabel(shown)} · {shownRows.length} {shownRows.length === 1 ? 'purchase' : 'purchases'}
        </span>
        <span className="sub">← swipe for earlier weeks</span>
      </div>
    </section>
  );
}
