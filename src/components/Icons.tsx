const PATHS: Record<string, string> = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  months: 'M5 20V10M12 20V4M19 20v-7',
  spends: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  add: 'M12 5v14M5 12h14',
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg viewBox="0 0 24 24" className="ico" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
