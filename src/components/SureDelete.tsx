import { useEffect, useRef, useState } from 'react';

interface Props {
  label: string;
  onDelete: () => void;
}

// The ✕ grows into "Sure?" in place. A second tap deletes; a tap anywhere else cancels.
export function SureDelete({ label, onDelete }: Props) {
  const [sure, setSure] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const going = useRef(false);

  useEffect(() => {
    if (!sure) return;
    const cancel = (e: PointerEvent) => {
      if (!button.current?.contains(e.target as Node)) setSure(false);
    };
    document.addEventListener('pointerdown', cancel);
    return () => document.removeEventListener('pointerdown', cancel);
  }, [sure]);

  const press = () => {
    if (!sure) return setSure(true);
    if (going.current) return;
    going.current = true;
    button.current?.closest('.row')?.classList.add('going');
    setTimeout(onDelete, 280);
  };

  return (
    <button
      ref={button}
      type="button"
      className={`x del ${sure ? 'sure' : ''}`}
      aria-label={sure ? `Confirm delete ${label}` : `Delete ${label}`}
      onClick={press}
      onKeyDown={(e) => e.key === 'Escape' && setSure(false)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
      <span aria-hidden="true">Sure?</span>
    </button>
  );
}
