import { useRef, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onEdit: () => void;
}

const TRIGGER = 60;
const LIMIT = 110;

// The row follows the finger and uncovers what letting go will do.
export function SwipeRow({ children, onEdit }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const dx = useRef(0);
  const row = useRef<HTMLDivElement>(null);
  const confirming = useRef(false);

  const reset = () => {
    start.current = null;
    dx.current = 0;
    const el = row.current;
    if (!el) return;
    el.style.translate = '';
    el.parentElement!.classList.remove('dragging', 'armed');
  };

  return (
    <div className="swipe">
      <span className="hint edit" aria-hidden="true">
        Edit
      </span>
      <span className="hint remove" aria-hidden="true">
        Delete
      </span>
      <div
        ref={row}
        className="row"
        role="button"
        tabIndex={0}
        onPointerDown={(e) => {
          // A tap that only dismisses "Sure?" must not open the editor.
          confirming.current = !!e.currentTarget.querySelector('.del.sure');
        }}
        onClick={(e) => {
          if (!confirming.current && !(e.target as Element).closest('button')) onEdit();
          confirming.current = false;
        }}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && e.key === 'Enter') onEdit();
        }}
        onTouchStart={(e) => {
          reset();
          const t = e.touches[0];
          if (e.touches.length === 1 && !(e.target as Element).closest('button'))
            start.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          if (!start.current) return;
          if (e.touches.length !== 1) return reset();
          const x = e.touches[0].clientX - start.current.x;
          const y = e.touches[0].clientY - start.current.y;
          const wrap = e.currentTarget.parentElement!;
          if (!wrap.classList.contains('dragging')) {
            if (Math.abs(x) < 10 && Math.abs(y) < 10) return;
            if (Math.abs(x) < 1.5 * Math.abs(y)) return reset();
            wrap.classList.add('dragging');
          }
          dx.current = x;
          wrap.dataset.side = x > 0 ? 'edit' : 'remove';
          wrap.classList.toggle('armed', Math.abs(x) >= TRIGGER);
          e.currentTarget.style.translate = `${Math.max(-LIMIT, Math.min(LIMIT, x))}px 0`;
        }}
        onTouchCancel={reset}
        onTouchEnd={(e) => {
          const moved = dx.current;
          const el = e.currentTarget;
          const from = el.style.translate;
          const wrap = el.parentElement!;
          reset();
          if (!from) return;
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            wrap.classList.add('dragging');
            el.animate([{ translate: from }, { translate: '0 0' }], {
              duration: 350,
              easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
            }).onfinish = () => wrap.classList.remove('dragging');
          }
          if (moved >= TRIGGER) onEdit();
          else if (moved <= -TRIGGER)
            el.querySelector<HTMLButtonElement>('.del:not(.sure)')?.click();
        }}
      >
        {children}
      </div>
    </div>
  );
}
