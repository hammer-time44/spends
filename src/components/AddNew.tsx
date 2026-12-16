import { useState } from 'react';

interface Props {
  placeholder: string;
  label: string;
  maxLength: number;
  onAdd: (value: string) => void;
}

export function AddNew({ placeholder, label, maxLength, onAdd }: Props) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button className="plus" aria-label={label} onClick={() => setOpen(true)}>
        +
      </button>
    );
  }

  return (
    <input
      className="mini"
      autoFocus
      autoComplete="off"
      placeholder={placeholder}
      maxLength={maxLength}
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.currentTarget.value = '';
        if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const value = e.currentTarget.value.trim();
        if (value) onAdd(value);
        setOpen(false);
      }}
    />
  );
}
