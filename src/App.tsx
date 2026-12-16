import { useEffect, useState } from 'react';
import { AddSheet } from './components/AddSheet';
import { MonthsView } from './components/MonthsView';
import { SettingsView } from './components/SettingsView';
import { SpendsView } from './components/SpendsView';
import { useStore } from './hooks/useStore';
import { colorsFor } from './lib/categories';
import { saveStore } from './lib/storage';
import type { Tab } from './types';

const TABS: [Tab, string][] = [
  ['add', '+ Add'],
  ['spends', 'Spends'],
  ['months', 'Months'],
  ['settings', 'Settings'],
];

const DEFAULT_CAP = 3000;

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

const initialTab = (): Tab => TABS.find(([t]) => `#${t}` === location.hash)?.[0] ?? 'add';

export default function App() {
  const [store, setStore] = useStore();
  const [tab, setTab] = useState(initialTab);
  const [month, setMonth] = useState('all');
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
  const colors = colorsFor(store.cats);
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
        {tab === 'spends' && (
          <div id="v-spends">
            <SpendsView
              items={store.items}
              colors={colors}
              month={month}
              onClearMonth={() => setMonth('all')}
              onDelete={remove}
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

      <nav className="nav glass" id="tabs">
        {TABS.map(([t, label]) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'add' && <AddSheet store={store} colors={colors} setStore={setStore} />}
    </>
  );
}
