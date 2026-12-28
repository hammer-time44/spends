import { DateField } from './DateField';
import { monthKeys } from '../lib/stats';
import { monthLabel } from '../lib/format';
import { useRef, useState } from 'react';
import { todayKey } from '../lib/dates';
import { formatNotes } from '../lib/formatNotes';
import { saveFile } from '../lib/save';
import type { Spend } from '../types';
import { SettingToggle } from './SettingToggle';

export function ExportNotes({ items }: { items: Spend[] }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <SettingToggle label="Export to Notes" open={open} onToggle={() => setOpen(!open)} />
      {open &&
        (items.length ? (
          <NotesPreview items={items} />
        ) : (
          <span className="sub">No spends to export yet.</span>
        ))}
    </section>
  );
}

function NotesPreview({ items }: { items: Spend[] }) {
  const preview = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState('');
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rows = items.filter(
    (x) =>
      range === 'all' ||
      (range === 'custom' ? (!from || x.d >= from) && (!to || x.d <= to) : x.d.startsWith(range)),
  );
  const text = formatNotes(rows);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied. Paste into Notes.');
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setMessage('Copy the selected text and paste it into Notes.');
    }
  }

  async function share() {
    setMessage('');
    try {
      await navigator.share({ text });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setMessage('Could not share. Try copying the text instead.');
    }
  }

  return (
    <>
      <select
        value={range}
        aria-label="Export period"
        onChange={(e) => {
          setRange(e.target.value);
          setMessage('');
        }}
      >
        <option value="all">All dates</option>
        {monthKeys(items)
          .reverse()
          .map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        <option value="custom">Custom dates</option>
      </select>
      {range === 'custom' && (
        <div>
          <DateField
            label="From"
            value={from}
            onChange={(v) => {
              setFrom(v);
              setMessage('');
            }}
          />
          <DateField
            label="To"
            value={to}
            onChange={(v) => {
              setTo(v);
              setMessage('');
            }}
          />
          {(from || to) && (
            <button
              className="chip"
              onClick={() => {
                setFrom('');
                setTo('');
                setMessage('');
              }}
            >
              Clear dates
            </button>
          )}
        </div>
      )}
      <span className="sub">
        {rows.length} {rows.length === 1 ? 'spend' : 'spends'} · One spend per line
      </span>
      {text && (
        <>
          <textarea
            ref={preview}
            aria-label="Notes preview"
            readOnly
            rows={Math.min(5, rows.length)}
            value={text}
          />
          <div className="setting-actions">
            <button className="chip on" onClick={copy}>
              Copy
            </button>
            {typeof navigator.share === 'function' && (
              <button className="chip" onClick={share}>
                Share
              </button>
            )}
            <button
              className="chip"
              onClick={() =>
                void saveFile(`spends-${todayKey()}.txt`, text, 'text/plain;charset=utf-8')
              }
            >
              Save .txt
            </button>
          </div>
        </>
      )}
      {message && <span role="status">{message}</span>}
    </>
  );
}
