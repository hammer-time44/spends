import type { Tab } from '../types';
import { Icon } from './Icons';

interface Props {
  tab: Tab;
  onChange: (tab: Tab) => void;
}

const LEFT: [Tab, string][] = [
  ['home', 'Home'],
  ['months', 'Insights'],
];

const RIGHT: [Tab, string][] = [
  ['spends', 'Activity'],
  ['settings', 'Settings'],
];

export function Nav({ tab, onChange }: Props) {
  const render = ([t, label]: [Tab, string]) => (
    <button key={t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => onChange(t)}>
      <Icon name={t as 'home'} />
      <span>{label}</span>
    </button>
  );

  return (
    <nav className="nav glass" id="tabs">
      {LEFT.map(render)}
      <button
        className={`fab ${tab === 'add' ? 'on' : ''}`}
        aria-label="Add spend"
        onClick={() => onChange('add')}
      >
        <Icon name="add" />
      </button>
      {RIGHT.map(render)}
    </nav>
  );
}
