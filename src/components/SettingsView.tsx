import { useRef, useState } from 'react';
import { downloadBackup, parseBackup } from '../lib/backup';
import { rupees } from '../lib/format';
import type { Store } from '../types';
import { DeleteMonth } from './DeleteMonth';

interface Props {
  store: Store & { cap: number };
  onSave: (cap: number) => void;
  onCalendar: (on: boolean) => void;
  onImport: (backup: Store) => boolean;
  onDeleteMonth: (months: string[]) => void;
}

export function SettingsView({ store, onSave, onCalendar, onImport, onDeleteMonth }: Props) {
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
    <>
      <MonthlyCap key={store.cap} cap={store.cap} onSave={onSave} />
      <div className="tile toggle">
        <span>Calendar on Home</span>
        <button
          role="switch"
          aria-checked={!!store.calendar}
          aria-label="Calendar on Home"
          className={store.calendar ? 'sw on' : 'sw'}
          onClick={() => onCalendar(!store.calendar)}
        >
          <i />
        </button>
      </div>
      <section className="tile backup">
        {pending ? (
          <>
            <span role="alert">
              Replace all current spends and settings with this backup? It contains{' '}
              {pending.items.length} {pending.items.length === 1 ? 'spend' : 'spends'}.
            </span>
            <div>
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
            <div>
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
      <DeleteMonth items={store.items} onDelete={onDeleteMonth} />
    </>
  );
}

function MonthlyCap({ cap, onSave }: { cap: number; onSave: Props['onSave'] }) {
  const [value, setValue] = useState(String(cap));
  const next = Number(value);

  return (
    <div className="tile">
      <span className="cap">Monthly cap</span>
      <span className="big">{rupees(cap)}</span>
      <input
        id="note"
        type="text"
        inputMode="numeric"
        aria-label="New monthly cap"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 7))}
      />
      <button className="save" disabled={!next || next === cap} onClick={() => onSave(next)}>
        Change cap
      </button>
    </div>
  );
}
