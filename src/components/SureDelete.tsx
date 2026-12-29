import { useEffect, useRef, useState } from 'react';

interface Props {
  label: string;
  onDelete: () => void;
}

// Splits a copy of the row into two paper halves that fall apart.
function tear(row: HTMLElement) {
  const edge = [46, 54, 47, 55, 45, 53, 48];
  const points = edge.map((x, i) => `${x}% ${(i / (edge.length - 1)) * 100}%`);
  const halves = [
    { clip: ['0% 0%', ...points, '0% 100%'], side: -1 },
    { clip: ['100% 0%', ...points, '100% 100%'], side: 1 },
  ];
  for (const { clip, side } of halves) {
    const half = row.cloneNode(true) as HTMLElement;
    half.classList.add('torn');
    half.setAttribute('aria-hidden', 'true');
    half.style.top = `${row.offsetTop}px`;
    half.style.left = `${row.offsetLeft}px`;
    half.style.width = `${row.offsetWidth}px`;
    half.style.height = `${row.offsetHeight}px`;
    half.style.clipPath = `polygon(${clip.join(',')})`;
    row.parentElement!.append(half);
    half.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${side * 8}px, 0) rotate(${side}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${side * 40}px, 46px) rotate(${side * 9}deg)`, opacity: 0 },
      ],
      { duration: 520, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => half.remove();
  }
  row.style.visibility = 'hidden';
}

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
    const row = button.current?.closest<HTMLElement>('.row');
    if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches) return onDelete();
    tear(row);
    setTimeout(onDelete, 520);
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
