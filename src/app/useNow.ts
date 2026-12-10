import { useEffect, useState } from 'react';

/**
 * The current time, refreshed every `intervalMs` and when the app comes back to the screen.
 * Clocks are calculated from it and a stored start time, so paused timers can't make them wrong.
 */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, intervalMs);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [intervalMs]);
  return now;
}
