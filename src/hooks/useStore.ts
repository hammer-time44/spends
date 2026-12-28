import { postDue } from '../lib/recurring';
import { todayKey } from '../lib/dates';
import { useEffect, useState } from 'react';
import { loadStore, saveStore } from '../lib/storage';

export function useStore() {
  const [store, setStore] = useState(() => postDue(loadStore(), todayKey()));
  useEffect(() => {
    if (!store.recurring?.length) return;
    const check = () => setStore((s) => postDue(s, todayKey()));
    check();
    const timer = setInterval(check, 60000);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [store.recurring]);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  return [store, setStore] as const;
}
