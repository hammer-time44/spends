import { useState } from 'react';
import { todayKey, toKey } from '../lib/dates';

interface Props {
  value: string;
  label?: string;
  future?: boolean;
  onChange: (key: string) => void;
}

const HEADS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const parse = (key: string) => new Date(`${key}T00:00:00`);

// A calendar that opens right under the field, instead of the browser's centred popup.
export function DateField({ value, onChange, label = 'Date', future = false }: Props) {
  const today = todayKey();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState((value || today).slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const days = new Date(y, m, 0).getDate();
  const shift = (step: number) => setMonth(toKey(new Date(y, m - 1 + step, 1)).slice(0, 7));

  return (
    <div className="datepick">
      <button
        type="button"
        className="datebtn"
        aria-expanded={open}
        onClick={() => {
          setMonth((value || today).slice(0, 7));
          setOpen(!open);
        }}
      >
        <span>{label}</span>
        <b>
          {!value
            ? 'Any date'
            : value === today
              ? 'Today'
              : parse(value).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
        </b>
      </button>
      {open && (
        <div
          className="cal"
          ref={(el) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
        >
          <div className="calhead">
            <button
              type="button"
              aria-label="Previous month"
              disabled={future && month <= today.slice(0, 7)}
              onClick={() => shift(-1)}
            >
              ‹
            </button>
            <b>
              {new Date(y, m - 1, 1).toLocaleDateString('en-GB', {
                month: 'long',
                year: 'numeric',
              })}
            </b>
            <button
              type="button"
              aria-label="Next month"
              disabled={!future && month >= today.slice(0, 7)}
              onClick={() => shift(1)}
            >
              ›
            </button>
          </div>
          <div className="calgrid">
            {HEADS.map((h, i) => (
              <em key={i}>{h}</em>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`gap${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const key = `${month}-${String(i + 1).padStart(2, '0')}`;

              return (
                <button
                  type="button"
                  key={key}
                  className={`${key === value ? 'on' : ''} ${key === today ? 'now' : ''}`}
                  disabled={future ? key < today : key > today}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
