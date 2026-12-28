import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { isBuiltIn, PALETTE } from '../lib/categories';
import { tint } from '../lib/tint';
import type { Colors, Store } from '../types';
import { AddNew } from './AddNew';

interface Props {
  store: Store;
  colors: Colors;
  selected: string;
  onSelect: (category: string) => void;
  setStore: Dispatch<SetStateAction<Store>>;
}

const HOLD_MS = 350;
const SLOP = 8;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Categories({ store, colors, selected, onSelect, setStore }: Props) {
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState('');
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [dragging, setDragging] = useState('');
  const row = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const justDragged = useRef(false);
  const stop = useRef<() => void>(undefined);
  const keys = Object.keys(colors);
  const [holding, setHolding] = useState('');
  const [message, setMessage] = useState('');
  const grab = useRef<{
    key: string;
    x: number;
    y: number;
    px: number;
    py: number;
    left: number;
    top: number;
    scroll: number;
  }>(undefined);
  const spots = useRef<Record<string, [number, number]>>({});
  const chip = (key: string) =>
    row.current?.querySelector<HTMLElement>(`[data-cat="${CSS.escape(key)}"]`);

  // Keeps the lifted category under the finger, even after it changes place.
  function follow() {
    const g = grab.current;
    const el = g && chip(g.key);
    if (!g || !el || !held.current) return;
    const dx = g.px - g.x - (el.offsetLeft - g.left) + (row.current!.scrollLeft - g.scroll);
    const rawY = g.py - g.y - (el.offsetTop - g.top);
    const dy = editing ? rawY : Math.max(-6, Math.min(6, rawY));
    el.style.transform = `translate(${dx}px, ${dy}px) scale(1.18) rotate(-3deg)`;
  }

  // Slides the other categories to their new places.
  useLayoutEffect(() => {
    row.current?.querySelectorAll<HTMLElement>('[data-cat]').forEach((el) => {
      const key = el.dataset.cat!;
      const old = spots.current[key];
      if (old && key !== dragging) {
        const x = old[0] - el.offsetLeft;
        const y = old[1] - el.offsetTop;
        if (x || y) {
          el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], {
            duration: 220,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          });
        }
      }
      spots.current[key] = [el.offsetLeft, el.offsetTop];
    });
    follow();
  });

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    // Keeps the page and the row from scrolling while a category is being dragged.
    const block = (e: TouchEvent) => {
      if (held.current) e.preventDefault();
    };
    window.addEventListener('touchmove', block, { passive: false });
    return () => {
      window.removeEventListener('touchmove', block);
      stop.current?.();
    };
  }, []);

  const move = (key: string, over: string) =>
    setStore((s) => {
      const order = Object.keys(colors).length === s.catOrder?.length ? [...s.catOrder] : [...keys];
      const from = order.indexOf(key);
      const to = order.indexOf(over);
      if (from < 0 || to < 0 || from === to) return s;
      order.splice(from, 1);
      order.splice(to, 0, key);
      return { ...s, catOrder: order };
    });

  function press(key: string, e: React.PointerEvent) {
    stop.current?.();
    justDragged.current = false;
    const { clientX, clientY } = e;
    let last = key;
    const el = e.currentTarget as HTMLElement;
    grab.current = {
      key,
      x: clientX,
      y: clientY,
      px: clientX,
      py: clientY,
      left: el.offsetLeft,
      top: el.offsetTop,
      scroll: row.current!.scrollLeft,
    };
    setHolding(key);
    setMessage('');
    const timer = setTimeout(() => {
      held.current = true;
      justDragged.current = true;
      setHolding('');
      setDragging(key);
      navigator.vibrate?.(15);
    }, HOLD_MS);

    const onMove = (ev: PointerEvent) => {
      if (!held.current) {
        if (Math.hypot(ev.clientX - clientX, ev.clientY - clientY) > SLOP) end();
        return;
      }
      grab.current!.px = ev.clientX;
      grab.current!.py = ev.clientY;
      const box = row.current?.getBoundingClientRect();
      if (box && ev.clientX > box.right - 30) row.current!.scrollLeft += 8;
      if (box && ev.clientX < box.left + 30) row.current!.scrollLeft -= 8;
      const over = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>('[data-cat]')?.dataset.cat;
      if (over && over !== key && over !== last) move(key, over);
      last = over ?? key;
      follow();
    };
    const end = () => {
      clearTimeout(timer);
      if (held.current) {
        const moved = chip(key);
        if (moved) {
          const from = moved.style.transform;
          moved.style.transform = '';
          moved.animate([{ transform: from }, { transform: 'none' }], { duration: 200 });
        }
        setMessage(`${cap(key)} dropped`);
      }
      setHolding('');
      held.current = false;
      setDragging('');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    stop.current = end;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  function close() {
    setTarget('');
    setConfirming(false);
  }

  function tap(key: string) {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    if (!editing) return onSelect(key);
    setTarget(key);
    setName(key);
    setConfirming(false);
  }

  const add = (value: string) => {
    const k = value.toLowerCase();
    if (k === 'all') return;
    if (!colors[k]) {
      setStore((s) => {
        const cats = s.cats ?? [];
        return { ...s, cats: [...cats, { k, c: PALETTE[cats.length % PALETTE.length] }] };
      });
    }
    onSelect(k);
  };

  // Renames or removes a category and carries its spends and quick items to `next`.
  function replace(old: string, next: string, keep: boolean) {
    const swap = <T extends { c: string }>(x: T) => (x.c === old ? { ...x, c: next } : x);
    setStore((s) => ({
      ...s,
      items: s.items.map(swap),
      quick: s.quick?.map(swap),
      recurring: s.recurring?.map(swap),
      cats: (s.cats ?? []).flatMap((x) => (x.k !== old ? [x] : keep ? [{ ...x, k: next }] : [])),
      limits: Object.fromEntries(
        Object.entries(s.limits ?? {}).flatMap(([k, v]) =>
          k !== old ? [[k, v]] : keep ? [[next, v]] : [],
        ),
      ),
      catOrder: s.catOrder?.flatMap((k) => (k !== old ? [k] : keep ? [next] : [])),
    }));
    if (selected === old) onSelect(next);
    setMessage(keep ? `Renamed to ${cap(next)}` : `${cap(old)} deleted`);
    close();
  }

  const renamed = name.trim().toLowerCase();
  const taken = renamed !== target && (renamed === 'all' || !!colors[renamed]);
  const used = store.items.filter((x) => x.c === target).length;

  return (
    <>
      <div ref={row} className={`cats ${editing ? 'wrapped' : ''}`} id="cats">
        {keys.map((k) => (
          <button
            key={k}
            data-cat={k}
            className={`${(editing ? target : selected) === k ? 'on' : ''} ${dragging === k ? 'dragging' : ''} ${holding === k ? 'holding' : ''}`}
            onPointerDown={(e) => press(k, e)}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => tap(k)}
          >
            <i style={tint(colors[k])} />
            {k}
            {editing && !isBuiltIn(k) && ' ✎'}
          </button>
        ))}
        {!editing && (
          <AddNew placeholder="New category" label="Add category" maxLength={14} onAdd={add} />
        )}
        <button
          className="editq"
          onClick={() => {
            setEditing((v) => !v);
            close();
          }}
        >
          {editing ? 'Done' : 'Manage'}
        </button>
      </div>

      <div className="catstatus" role="status">
        {dragging ? `Moving ${cap(dragging)}. Lift your finger to drop it.` : message}
      </div>

      {editing && (
        <div className="catedit">
          {!target && <span className="sub">Hold and drag to move. Tap an added one to edit.</span>}
          {target && isBuiltIn(target) && (
            <span className="sub">Built-in categories can be moved, not renamed or deleted.</span>
          )}
          {target && !isBuiltIn(target) && !confirming && (
            <>
              <input
                aria-label="Category name"
                maxLength={14}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <button
                className="chip on"
                disabled={!renamed || taken}
                onClick={() => (renamed === target ? close() : replace(target, renamed, true))}
              >
                Save
              </button>
              <button className="chip" onClick={() => setConfirming(true)}>
                Delete
              </button>
              {taken && <span className="sub">That name is already used.</span>}
            </>
          )}
          {target && confirming && (
            <>
              <span role="alert">
                Delete {target}?{' '}
                {used > 0 && `Its ${used} ${used === 1 ? 'spend moves' : 'spends move'} to other.`}
              </span>
              <button className="chip" onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button className="chip danger" onClick={() => replace(target, 'other', false)}>
                Delete category
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
