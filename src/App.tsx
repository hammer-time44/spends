import { Privacy } from './components/Privacy';
import { useEffect, useState } from 'react';
import { AddSheet } from './components/AddSheet';
import { Home } from './components/Home';
import { MonthsView } from './components/MonthsView';
import { Nav } from './components/Nav';
import { SettingsView } from './components/SettingsView';
import { SpendsView } from './components/SpendsView';
import { useStore } from './hooks/useStore';
import { useSwipeTabs } from './hooks/useSwipeTabs';
import { downloadBackup } from './lib/backup';
import { colorsFor } from './lib/categories';
import { monthKey } from './lib/stats';
import { saveStore } from './lib/storage';
import { rupees } from './lib/format';
import type { Spend, Tab } from './types';

const TABS: Tab[] = ['home', 'add', 'spends', 'months', 'settings'];

const DEFAULT_CAP = 3000;

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

const initialTab = (): Tab => TABS.find((t) => `#${t}` === location.hash) ?? 'add';

export default function App() {
  const [store, setStore] = useStore();
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem('spends-private') === 'yes';
    } catch {
      return false;
    }
  });
  const toggle = () => {
    setHidden(!hidden);
    try {
      localStorage.setItem('spends-private', hidden ? 'no' : 'yes');
    } catch {
      // The toggle still works for this session when storage is unavailable.
    }
  };
  useEffect(() => {
    document.documentElement.dataset.theme = store.theme ?? 'Blue';
  }, [store.theme]);
  const [tab, setTab] = useState(initialTab);
  const [month, setMonth] = useState('all');
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
  const [deleted, setDeleted] = useState<Spend>();
  useSwipeTabs(tab, setTab);
  const colors = colorsFor(store.cats, store.catOrder);
  const cap = store.cap ?? DEFAULT_CAP;

  useEffect(() => {
    function offerInstall(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    }
    const clearPrompt = () => setInstallPrompt(undefined);
    window.addEventListener('beforeinstallprompt', offerInstall);
    window.addEventListener('appinstalled', clearPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', offerInstall);
      window.removeEventListener('appinstalled', clearPrompt);
    };
  }, []);

  useEffect(() => {
    document.body.className = tab === 'add' ? 'pg-add' : 'pg-view';
    history.replaceState(null, '', `#${tab}`);
    scrollTo(0, 0);
  }, [tab]);

  const remove = (id: number) => {
    setDeleted(store.items.find((x) => x.id === id));
    setStore((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }));
  };

  const undo = () => {
    if (!deleted) return;
    setStore((s) => {
      // A newer spend may have taken the old id.
      const taken = s.items.some((x) => x.id === deleted.id);
      const id = taken ? Math.max(...s.items.map((x) => x.id)) + 1 : deleted.id;
      return { ...s, items: [{ ...deleted, id }, ...s.items].sort((a, b) => b.id - a.id) };
    });
    setDeleted(undefined);
  };

  useEffect(() => {
    if (!deleted) return;
    const timer = setTimeout(() => setDeleted(undefined), 6000);
    return () => clearTimeout(timer);
  }, [deleted]);

  // Importing or wiping data makes an old undo meaningless.
  const forget = () => setDeleted(undefined);

  const removeMonths = (keys: string[]) => {
    forget();
    setStore((s) => ({ ...s, items: s.items.filter((x) => !keys.includes(monthKey(x))) }));
    setMonth('all');
  };

  const openMonth = (key: string) => {
    setMonth(key);
    setTab('spends');
  };

  return (
    <Privacy.Provider value={hidden}>
      <div
        className="wrap"
        id="app"
        style={{ paddingTop: 'max(20px, env(safe-area-inset-top, 0px))' }}
      >
        {tab === 'home' && (
          <Home
            daily={store.daily}
            warnings={store.warnings !== false}
            limits={store.limits ?? {}}
            items={store.items}
            colors={colors}
            cap={cap}
            calendar={!!store.calendar}
            onSeeAll={() => setTab('spends')}
            onBackup={() => downloadBackup(store)}
          />
        )}
        {tab === 'spends' && (
          <div id="v-spends">
            <SpendsView
              items={store.items}
              colors={colors}
              month={month}
              onClearMonth={() => setMonth('all')}
              onDelete={remove}
              onEdit={(next) =>
                setStore((s) => ({
                  ...s,
                  items: s.items.map((x) => (x.id === next.id ? next : x)),
                }))
              }
            />
          </div>
        )}
        {tab === 'months' && (
          <div id="v-months">
            <MonthsView items={store.items} colors={colors} cap={cap} onPick={openMonth} />
          </div>
        )}
        {tab === 'settings' && (
          <SettingsView
            hidden={hidden}
            toggle={toggle}
            update={(fields) => setStore((s) => ({ ...s, ...fields }))}
            store={{ ...store, cap }}
            colors={colors}
            onSave={(next) => setStore((s) => ({ ...s, cap: next }))}
            onLimitChange={(category, value) =>
              setStore((s) => {
                const limits = { ...s.limits, [category]: value };
                if (!value) delete limits[category];
                return { ...s, limits };
              })
            }
            onInstall={
              installPrompt &&
              (() => {
                setInstallPrompt(undefined);
                void installPrompt.prompt();
              })
            }
            onCalendar={(on) => setStore((s) => ({ ...s, calendar: on }))}
            onDeleteMonth={removeMonths}
            onImport={(backup) => {
              if (!saveStore(backup)) return false;
              forget();
              setStore(backup);
              setMonth('all');
              return true;
            }}
          />
        )}
      </div>

      {deleted && (
        <div className="undo" role="status">
          <span>
            Deleted {deleted.n} · {hidden ? '••••' : rupees(deleted.a)}
          </span>
          <button className="chip on" onClick={undo}>
            Undo
          </button>
        </div>
      )}

      <Nav tab={tab} onChange={setTab} />

      {tab === 'add' && <AddSheet store={store} colors={colors} setStore={setStore} />}
    </Privacy.Provider>
  );
}
