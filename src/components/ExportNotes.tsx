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
  const text = formatNotes(items);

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
      <span className="sub">
        {items.length} {items.length === 1 ? 'spend' : 'spends'} · All dates · One spend per line
      </span>
      <textarea
        ref={preview}
        aria-label="Notes preview"
        readOnly
        rows={Math.min(5, items.length)}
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
      {message && <span role="status">{message}</span>}
    </>
  );
}
