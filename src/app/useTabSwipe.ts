import { animate } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { changesPage, swipeDirection } from './swipe';
import { isTabPage, neighbourOf } from './tabs';
import { NO_TRANSITION } from './usePageTransition';

/** iOS uses the edge of the screen for its own "back" swipe. */
const EDGE_PX = 20;
const SPRING = { type: 'spring', stiffness: 420, damping: 42 } as const;

/** Things that use a sideways finger themselves: sheets, text fields, and rows that scroll sideways. */
function needsFinger(target: Element): boolean {
  if (target.closest('dialog, input, [data-no-swipe]')) return true;
  for (let element: Element | null = target; element; element = element.parentElement) {
    if (element.scrollWidth <= element.clientWidth) continue;
    const { overflowX } = getComputedStyle(element);
    if (overflowX === 'auto' || overflowX === 'scroll') return true;
  }
  return false;
}

/**
 * Swiping between the tabs. The page and its neighbour follow the finger.
 * Positions are written straight to the elements: rendering React for every movement would be too slow.
 * `ready` is false while the app still opens and has no pages yet.
 */
export function useTabSwipe(path: string, ready: boolean) {
  const navigate = useNavigate();
  const frame = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const offset = useRef(0);
  const page = useRef(path);
  const shown = useRef<string | null>(null);
  /** True between letting go and the moment React shows the new page. */
  const arriving = useRef(false);
  /** `navigate` is a new function after every page change. In a ref, it doesn't restart the effect below mid-swipe. */
  const go = useRef(navigate);
  const [neighbour, setNeighbour] = useState<{ path: string; side: 1 | -1; top: number } | null>(null);

  const place = useRef((dx: number) => {
    offset.current = dx;
    const width = window.innerWidth;
    for (const element of frame.current?.children ?? []) {
      if (!(element instanceof HTMLElement)) continue;
      const side = Number(element.dataset.side ?? 0);
      // No transform at rest, because it would change how fixed elements inside are placed.
      element.style.transform = dx === 0 && side === 0 ? '' : `translateX(${dx + side * width}px)`;
    }
    bar.current?.style.setProperty('--swipe', String(-dx / width));
    bar.current?.toggleAttribute('data-swiping', dx !== 0);
  }).current;

  // The new page is in the document now: put it where it belongs before anything is painted.
  useLayoutEffect(() => place(offset.current), [neighbour, place]);
  useLayoutEffect(() => {
    page.current = path;
    shown.current = null;
    arriving.current = false;
    setNeighbour(null);
    place(0);
  }, [path, place]);
  useLayoutEffect(() => {
    go.current = navigate;
  }, [navigate]);

  useEffect(() => {
    const element = frame.current;
    if (!ready || !element) return;
    let finger: { id: number; x: number; y: number; width: number } | null = null;
    let sideways = false;
    let last = { x: 0, time: 0, speed: 0 };
    let settling: { stop: () => void; finish: () => void } | null = null;
    let stopListening = () => {};

    const show = (side: 1 | -1) => {
      const next = neighbourOf(page.current, side);
      if (next === shown.current) return;
      shown.current = next;
      setNeighbour(next ? { path: next, side, top: window.scrollY } : null);
    };

    const settle = (to: number, speed: number, done: () => void) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        place(to);
        done();
        return;
      }
      const finish = () => {
        // First, because stopping can also report "complete".
        settling = null;
        animation.stop();
        place(to);
        done();
      };
      const animation = animate(offset.current, to, {
        ...SPRING,
        velocity: speed * 1000,
        restDelta: 1,
        restSpeed: 40,
        onUpdate: place,
        onComplete: () => settling && finish(),
      });
      settling = { stop: () => animation.stop(), finish };
    };

    const start = (event: TouchEvent) => {
      // A quick second swipe doesn't have to wait for the first one.
      settling?.finish();
      const touch = event.touches[0];
      stopListening();
      finger = null;
      sideways = false;
      if (!touch || event.touches.length > 1 || !(event.target instanceof Element)) return;
      const width = window.innerWidth;
      if (!isTabPage(page.current)) return;
      if (touch.clientX < EDGE_PX || touch.clientX > width - EDGE_PX || needsFinger(event.target)) return;
      finger = { id: touch.identifier, x: touch.clientX, y: touch.clientY, width };
      last = { x: touch.clientX, time: event.timeStamp, speed: 0 };

      // A touch belongs to the element where it began, even when a quick first swipe removes that page.
      // So listen there: from a removed element, nothing reaches the frame any more.
      const { target } = event;
      const listening = new AbortController();
      stopListening = () => listening.abort();
      // Not passive, because a swipe has to stop the page from scrolling.
      target.addEventListener('touchmove', move as EventListener, { passive: false, signal: listening.signal });
      target.addEventListener('touchend', end as EventListener, { signal: listening.signal });
      target.addEventListener('touchcancel', end as EventListener, { signal: listening.signal });
    };

    const move = (event: TouchEvent) => {
      const touch = [...event.touches].find((item) => item.identifier === finger?.id);
      if (!finger || !touch) return;
      if (arriving.current) {
        finger.x = touch.clientX;
        return;
      }
      const dx = touch.clientX - finger.x;
      if (!sideways) {
        const direction = swipeDirection(dx, touch.clientY - finger.y);
        if (direction === null) return;
        // Not cancelable = the browser is already scrolling.
        if (direction === 'scroll' || !event.cancelable) {
          finger = null;
          return;
        }
        sideways = true;
        // The pages slide, so they shouldn't also play their entrance.
        document.documentElement.dataset.pageTransitions = '';
      }
      event.preventDefault();
      const elapsed = Math.max(1, event.timeStamp - last.time);
      last = { x: touch.clientX, time: event.timeStamp, speed: (touch.clientX - last.x) / elapsed };
      if (dx !== 0) show(dx < 0 ? 1 : -1);
      // Nothing there: the page only gives a little.
      place(shown.current ? Math.max(-finger.width, Math.min(finger.width, dx)) : dx * 0.2);
    };

    const end = (event: TouchEvent) => {
      stopListening();
      if (!finger || !sideways) {
        finger = null;
        return;
      }
      const { width } = finger;
      finger = null;
      sideways = false;
      const dx = offset.current;
      // A finger that rests before it lets go is not a flick.
      const speed = event.timeStamp - last.time > 80 ? 0 : last.speed;
      const next = shown.current;
      if (event.type === 'touchend' && next && changesPage(dx, speed, width)) {
        settle(Math.sign(dx) * width, speed, () => {
          arriving.current = true;
          void go.current(next, { state: NO_TRANSITION });
        });
      } else {
        settle(0, speed, () => {
          shown.current = null;
          setNeighbour(null);
        });
      }
    };

    element.addEventListener('touchstart', start, { passive: true });
    return () => {
      settling?.stop();
      stopListening();
      element.removeEventListener('touchstart', start);
    };
  }, [ready, place]);

  // Right after a swipe the neighbour is the page itself, and one page can't be shown twice.
  return { frame, bar, neighbour: neighbour?.path === path ? null : neighbour };
}
