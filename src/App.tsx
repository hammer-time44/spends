import { useEffect, useState } from 'react';
import { AddSheet } from './components/AddSheet';
import { Home } from './components/Home';
import { MonthsView } from './components/MonthsView';
import { Nav } from './components/Nav';
import { SettingsView } from './components/SettingsView';
import { SpendsView } from './components/SpendsView';
import { useStore } from './hooks/useStore';
import { downloadBackup } from './lib/backup';
import { colorsFor } from './lib/categories';
import { monthKey } from './lib/stats';
import { saveStore } from './lib/storage';
import type { Tab } from './types';

const TABS: Tab[] = ['home', 'add', 'spends', 'months', 'settings'];

const DEFAULT_CAP = 3000;

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

const initialTab = (): Tab => TABS.find((t) => `#${t}` === location.hash) ?? 'add';

export default function App() {
  const [store, setStore] = useStore();
  const [tab, setTab] = useState(initialTab);
  const [month, setMonth] = useState('all');
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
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

  const remove = (id: number) =>
    setStore((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }));

  const removeMonths = (keys: string[]) => {
    setStore((s) => ({ ...s, items: s.items.filter((x) => !keys.includes(monthKey(x))) }));
    setMonth('all');
  };

  const openMonth = (key: string) => {
    setMonth(key);
    setTab('spends');
  };

  return (
    <>
      <div
        className="wrap"
        id="app"
        style={{ paddingTop: 'max(20px, env(safe-area-inset-top, 0px))' }}
      >
        {tab === 'home' && (
          <Home items={store.items} colors={colors} cap={cap} calendar={!!store.calendar} onSeeAll={() => setTab('spends')} onBackup={() => downloadBackup(store)} />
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
                setStore((s) => ({ ...s, items: s.items.map((x) => (x.id === next.id ? next : x)) }))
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
            store={{ ...store, cap }}
            onSave={(next) => setStore((s) => ({ ...s, cap: next }))}
            onCalendar={(on) => setStore((s) => ({ ...s, calendar: on }))}
            onDeleteMonth={removeMonths}
            onImport={(backup) => {
              if (!saveStore(backup)) return false;
              setStore(backup);
              setMonth('all');
              return true;
            }}
          />
        )}
        {tab === 'settings' && installPrompt && (
          <div className="tile">
            <button
              className="chip"
              onClick={() => {
                setInstallPrompt(undefined);
                void installPrompt.prompt();
              }}
            >
              Install Spends
            </button>
          </div>
        )}
      </div>

      <Nav tab={tab} onChange={setTab} />

      {tab === 'add' && <AddSheet store={store} colors={colors} setStore={setStore} />}
    </>
  );
}
