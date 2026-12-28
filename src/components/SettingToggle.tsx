import { Icon } from './Icons';

interface Props {
  label: string;
  detail?: string;
  open: boolean;
  onToggle: () => void;
}

export function SettingToggle({ label, detail, open, onToggle }: Props) {
  return (
    <button className="setting-toggle" aria-expanded={open} onClick={onToggle}>
      <span>{label}</span>
      {detail && <small>{detail}</small>}
      <Icon name="next" />
    </button>
  );
}
