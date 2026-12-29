import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Tab } from '../types';

// Same order as the bottom bar.
const ORDER: Tab[] = ['home', 'months', 'add', 'spends', 'settings'];

// Areas that use a sideways drag for something else.
const OWN_SWIPE = '.swipe, .plot, .cats, .confirm, .nav, .undo, input, select, textarea';

const pageFor = (tab: Tab) =>
  document.querySelector<HTMLElement>(tab === 'add' ? '#sheetwrap .sheet' : '#app');

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function scrollsSideways(node: Element | null) {
  for (; node && node !== document.body; node = node.parentElement) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const { overflowX } = getComputedStyle(node);
      if (overflowX === 'auto' || overflowX === 'scroll') return true;
    }
  }
  return false;
}

export function useSwipeTabs(tab: Tab, setTab: (tab: Tab) => void) {
  const previous = useRef(tab);

  // Slide the new page in from the side it sits on, for swipes and bar taps alike.
  useLayoutEffect(() => {
    const step = ORDER.indexOf(tab) - ORDER.indexOf(previous.current);
    previous.current = tab;
    if (!step || still()) return;
    pageFor(tab)?.animate(
      [
        { translate: `${step > 0 ? 18 : -18}% 0`, opacity: 0 },
        { translate: '0 0', opacity: 1 },
      ],
      { duration: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    );
  }, [tab]);

  useEffect(() => {
    let start: { x: number; y: number; time: number } | null = null;
    let page: HTMLElement | null = null;
    let sideways = false;
    let dx = 0;

    const settle = () => {
      if (page && sideways) {
        const from = page.style.translate;
        page.style.translate = '';
        if (!still())
          page.animate([{ translate: from }, { translate: '0 0' }], {
            duration: 350,
            easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
          });
      }
      start = null;
      page = null;
      sideways = false;
    };

    const onStart = (e: TouchEvent) => {
      settle();
      const target = e.target as Element;
      if (e.touches.length !== 1 || target.closest(OWN_SWIPE) || scrollsSideways(target)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: e.timeStamp };
      page = pageFor(tab);
      dx = 0;
    };

    const onMove = (e: TouchEvent) => {
      if (!start || !page) return;
      if (e.touches.length !== 1) return settle();
      dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      if (!sideways) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        // Decide once: a mostly vertical drag is a scroll.
        if (Math.abs(dx) < 1.5 * Math.abs(dy)) return settle();
        sideways = true;
      }
      const next = ORDER[ORDER.indexOf(tab) + (dx < 0 ? 1 : -1)];
      // Resist at the first and last page.
      page.style.translate = `${next ? dx : dx / 4}px 0`;
    };

    const onEnd = (e: TouchEvent) => {
      if (!start || !sideways) return settle();
      const next = ORDER[ORDER.indexOf(tab) + (dx < 0 ? 1 : -1)];
      const quick = e.timeStamp - start.time < 250 && Math.abs(dx) > 30;
      if (!next || (!quick && Math.abs(dx) < innerWidth / 4)) return settle();
      if (page) page.style.translate = '';
      start = null;
      page = null;
      sideways = false;
      setTab(next);
    };

    addEventListener('touchstart', onStart, { passive: true });
    addEventListener('touchmove', onMove, { passive: true });
    addEventListener('touchend', onEnd);
    addEventListener('touchcancel', settle);
    return () => {
      settle();
      removeEventListener('touchstart', onStart);
      removeEventListener('touchmove', onMove);
      removeEventListener('touchend', onEnd);
      removeEventListener('touchcancel', settle);
    };
  }, [tab, setTab]);
}
