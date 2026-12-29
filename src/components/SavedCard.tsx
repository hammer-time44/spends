import { createPortal } from 'react-dom';
import logo from '../../public/icons/spend-logo.svg?inline';
import { todayKey } from '../lib/dates';
import type { Spend } from '../types';
import { useMoney } from './Privacy';

interface Props {
  spend: Spend;
  color?: string;
  onClose: () => void;
}

export function SavedCard({ spend, color, onClose }: Props) {
  const money = useMoney();
  const day = new Date(spend.d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return createPortal(
    <button className="savedcard" role="status" onClick={onClose}>
      <span className="sc-top">
        <span className="sc-name">
          <b>
            <i style={{ background: color }} />
            {spend.n}
          </b>
          <small>{spend.c[0].toUpperCase() + spend.c.slice(1)}</small>
        </span>
        <img src={logo} alt="" />
        <strong>−{money(spend.a)}</strong>
      </span>
      <span className="sc-foot">
        <span>{spend.d === todayKey() ? 'Today' : day}</span>
        <em>✓ Saved</em>
      </span>
    </button>,
    document.body,
  );
}
