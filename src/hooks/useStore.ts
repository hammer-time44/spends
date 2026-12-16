import { useEffect, useState } from 'react';
import { loadStore, saveStore } from '../lib/storage';

export function useStore() {
  const [store, setStore] = useState(loadStore);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  return [store, setStore] as const;
}
