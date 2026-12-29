import { Preferences } from './Preferences';
import { useRef, useState } from 'react';
import { downloadBackup, parseBackup } from '../lib/backup';
import { rupees } from '../lib/format';
import type { Colors, Store } from '../types';
import { DeleteMonth } from './DeleteMonth';
import { ExportNotes } from './ExportNotes';
import { Limits } from './Limits';
import '../styles/settings.css';

interface Props {
  hidden: boolean;
  toggle: () => void;
  update: (fields: Partial<Store>) => void;
  store: Store & { cap: number };
  colors: Colors;
  onSave: (cap: number) => void;
  onLimitChange: (category: string, limit: number) => void;
  onInstall?: () => void;
  onCalendar: (on: boolean) => void;
  onImport: (backup: Store) => boolean;
  onDeleteMonth: (months: string[]) => void;
}

export function SettingsView({
  hidden,
  toggle,
  update,
  store,
  colors,
  onSave,
  onLimitChange,
  onCalendar,
  onInstall,
  onImport,
  onDeleteMonth,
}: Props) {
  return (
    <main className="settings">
      <header>
        <h1>Settings</h1>
        {onInstall && (
          <button className="chip" onClick={onInstall}>
            Install Spends
          </button>
        )}
      </header>
      <div className="tile">
        {hidden ? (
          <section>
            <strong>Monthly cap · ••••</strong>
          </section>
        ) : (
          <MonthlyCap key={store.cap} cap={store.cap} onSave={onSave} />
        )}
        {!hidden && <Limits colors={colors} limits={store.limits ?? {}} onChange={onLimitChange} />}
        <button
          role="switch"
          aria-checked={!!store.calendar}
          onClick={() => onCalendar(!store.calendar)}
        >
          Calendar on Home
          <i />
        </button>
      </div>
      <Preferences {...{ hidden, toggle, update, store, colors }} />
      <h2>Your data</h2>
      <div className="tile">
        {!hidden && <ExportNotes items={store.items} />}
        <Backup store={store} onImport={onImport} />
        {!hidden && <DeleteMonth items={store.items} onDelete={onDeleteMonth} />}
      </div>
      <details className="glass fold guide">
        <summary>Guide</summary>
        <p>
          <strong>Activity</strong> · Tap or swipe right to edit. Swipe left, then confirm to delete.
        </p>
        <p>
          <strong>Home</strong> · Swipe the weekly chart to change weeks. Tap a day for its total.
        </p>
        <p>
          <strong>Insights</strong> · Tap a month for details. Choose Total to clear a category
          filter.
        </p>
        <p>
          <strong>Daily limit</strong> · Leave blank to split your remaining budget across the days
          left.
        </p>
        <p>
          <strong>Recurring expenses</strong> · Short months use the last day. Missed entries are
          added when you return.
        </p>
      </details>
    </main>
  );
}

function Backup({ store, onImport }: Pick<Props, 'store' | 'onImport'>) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Store>();
  const [message, setMessage] = useState('');
  const [reading, setReading] = useState(false);

  async function readBackup(file: File) {
    setMessage('');
    setReading(true);
    try {
      setPending(parseBackup(await file.text()));
    } catch {
      setMessage('Could not read this backup. Choose a valid Spends JSON file.');
    } finally {
      setReading(false);
    }
  }

  function restore(backup: Store) {
    setPending(undefined);
    setMessage(
      onImport(backup)
        ? 'Backup restored.'
        : 'Could not save the backup. Check available browser storage and try again.',
    );
  }

  return (
    <section>
      <strong>Backup and restore</strong>
      {pending ? (
        <>
          <span role="alert">
            Replace all current spends and settings with this backup? It contains{' '}
            {pending.items.length} {pending.items.length === 1 ? 'spend' : 'spends'}.
          </span>
          <div className="setting-actions">
            <button className="chip" onClick={() => setPending(undefined)}>
              Cancel
            </button>
            <button className="chip on" onClick={() => restore(pending)}>
              Replace data
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="setting-actions">
            <button className="chip" onClick={() => void downloadBackup(store)}>
              Export JSON
            </button>
            <button className="chip" disabled={reading} onClick={() => input.current?.click()}>
              {reading ? 'Reading…' : 'Import JSON'}
            </button>
          </div>
          <input
            hidden
            ref={input}
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void readBackup(file);
            }}
          />
        </>
      )}
      {message && <span role="status">{message}</span>}
    </section>
  );
}

function MonthlyCap({ cap, onSave }: { cap: number; onSave: Props['onSave'] }) {
  const [value, setValue] = useState(String(cap));
  const [editing, setEditing] = useState(false);
  const next = Number(value);

  return (
    <section>
      <div className="cap-summary">
        <div>
          <strong>Monthly cap</strong>
          <span className="big">{rupees(cap)}</span>
        </div>
        <button
          className="chip"
          aria-expanded={editing}
          onClick={() => {
            setValue(String(cap));
            setEditing(!editing);
          }}
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>
      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (next && next !== cap) onSave(next);
          }}
        >
          <input
            type="text"
            inputMode="numeric"
            aria-label="New monthly cap"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 7))}
          />
          <button className="chip on" disabled={!next || next === cap}>
            Change cap
          </button>
        </form>
      )}
    </section>
  );
}
