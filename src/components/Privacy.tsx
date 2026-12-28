import { createContext, useContext } from 'react';
import { rupees } from '../lib/format';
export const Privacy = createContext(false);
export function useMoney() {
  return useContext(Privacy) ? () => '••••' : rupees;
}
export function Eye({ hidden, toggle }: { hidden: boolean; toggle: () => void }) {
  return (
    <button className="eye" aria-label={hidden ? 'Show amounts' : 'Hide amounts'} onClick={toggle}>
      <svg viewBox="0 0 24 24">
        <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {hidden && <path d="M3 3L21 21" />}
      </svg>
    </button>
  );
}
