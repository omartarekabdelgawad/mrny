import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigationType, type Location } from 'react-router';

/** Pass this as `state` to change pages at once, for example while the app is still opening. */
export const NO_TRANSITION = { noTransition: true };

/**
 * Animates page changes with the browser's View Transitions API.
 * The browser takes a picture of the old page, so that one must stay on screen a moment longer.
 * That's why this returns the page to *show*, which can be one frame behind the address.
 * Browsers without the API, and phones with Reduce Motion, change pages directly.
 */
export function usePageTransition(): Location {
  const location = useLocation();
  const isBack = useNavigationType() === 'POP';
  const [shown, setShown] = useState(location);
  const swiped = useRef(false);

  // After a swipe back, iOS has already animated the page itself.
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      swiped.current = event.hasUAVisualTransition;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const samePage = shown.pathname === location.pathname;
  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The state stays in the history, but it was only meant for the way there.
    const skip = !isBack && (location.state as Partial<typeof NO_TRANSITION> | null)?.noTransition;
    if (samePage || reduced || skip || swiped.current || !('startViewTransition' in document)) {
      swiped.current = false;
      setShown(location);
      return;
    }
    // Switches off the older entrance animation of Screen.module.css, or both would play.
    document.documentElement.dataset.pageTransitions = '';
    const transition = document.startViewTransition(() => flushSync(() => setShown(location)));
    // Rejected when a second page change interrupts this one. That's fine.
    transition.ready.catch(() => undefined);
  }, [location]);

  return samePage ? location : shown;
}
