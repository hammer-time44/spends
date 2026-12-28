import { useState } from 'react';
import { themes, type Store, type Colors } from '../types';
import { todayKey } from '../lib/dates';
import { rupees } from '../lib/format';
import { SettingToggle } from './SettingToggle';
import { Eye } from './Privacy';
interface Props {
  store: Store;
  colors: Colors;
  hidden: boolean;
  toggle: () => void;
  update: (fields: Partial<Store>) => void;
}
export function Preferences({ store, colors, hidden, toggle, update }: Props) {
  const [open, setOpen] = useState(false);
  const rules = store.recurring ?? [];
  return (
    <>
      <h2>Appearance</h2>
      <div className="tile">
        <section>
          <strong>Theme</strong>
          <div className="setting-actions">
            {themes.map((theme) => (
              <button
                key={theme}
                aria-pressed={(store.theme ?? 'Blue') === theme}
                className={'chip ' + ((store.theme ?? 'Blue') === theme ? 'on' : '')}
                onClick={() => update({ theme })}
              >
                {theme}
              </button>
            ))}
          </div>
        </section>
        <section>
          <div className="cap-summary">
            <strong>{hidden ? 'Amounts hidden' : 'Privacy mode'}</strong>
            <Eye hidden={hidden} toggle={toggle} />
          </div>
          {hidden && (
            <span className="sub">
              Show amounts to manage budgets, schedules and Notes exports. Amounts remain visible
              during entry and editing and in JSON backups.
            </span>
          )}
        </section>
      </div>
      <h2>Preferences</h2>
      <div className="tile">
        <button
          role="switch"
          aria-checked={store.warnings !== false}
          onClick={() => update({ warnings: store.warnings === false })}
        >
          Limit alerts at 80% and 100%
          <i />
        </button>
        {!hidden && (
          <>
            <section>
              <label className="cap-summary">
                <strong>Daily limit (₹)</strong>
                <input
                  className="daily"
                  placeholder="Automatic"
                  inputMode="numeric"
                  value={store.daily ?? ''}
                  onChange={(e) =>
                    update({
                      daily: Number(e.target.value.replace(/\D/g, '').slice(0, 7)) || undefined,
                    })
                  }
                />
              </label>
              <span className="sub">
                Leave blank to divide your remaining budget across the days left.
              </span>
            </section>
            <section>
              <SettingToggle
                label="Recurring expenses"
                detail={String(rules.length)}
                open={open}
                onToggle={() => setOpen(!open)}
              />
              {open && (
                <>
                  <span className="sub">
                    Logged monthly from the first date, on the last day for shorter months. Missed
                    entries are added when you return.
                  </span>
                  {rules.map((rule, i) => (
                    <div className="cap-summary" key={i}>
                      <div>
                        <strong>
                          {rule.n} · {rupees(rule.a)}
                        </strong>
                        <div className="sub">
                          {rule.c} · Next {rule.next}
                        </div>
                      </div>
                      <button
                        className="chip"
                        onClick={() => update({ recurring: rules.filter((_, j) => i !== j) })}
                      >
                        Stop
                      </button>
                    </div>
                  ))}
                  <form
                    className="schedule"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const data = new FormData(form);
                      const n = String(data.get('item')).trim();
                      const next = String(data.get('start'));
                      if (!n) return;
                      update({
                        recurring: [
                          ...rules,
                          {
                            n,
                            c: String(data.get('category')),
                            a: Number(data.get('amount')),
                            next,
                            day: Number(next.slice(8)),
                          },
                        ],
                      });
                      form.reset();
                    }}
                  >
                    <input
                      name="item"
                      required
                      maxLength={50}
                      placeholder="Expense name"
                      aria-label="Expense name"
                    />
                    <input
                      name="amount"
                      required
                      type="number"
                      min="1"
                      max="9999999"
                      placeholder="Amount (₹)"
                      aria-label="Monthly amount"
                    />
                    <select name="category" aria-label="Recurring category">
                      {Object.keys(colors).map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                    <label>
                      First date
                      <input
                        name="start"
                        type="date"
                        required
                        min={todayKey()}
                        defaultValue={todayKey()}
                      />
                    </label>
                    <button className="chip on">Add monthly expense</button>
                  </form>
                </>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}
