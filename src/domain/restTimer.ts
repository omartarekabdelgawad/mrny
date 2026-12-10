import type { RestTimer } from '../models/types';

/** How long "rest is over" stays visible if it is not dismissed. */
export const REST_ALERT_MS = 2 * 60_000;

export type RestState =
  | { phase: 'running'; secondsLeft: number; progress: number }
  | { phase: 'over' }
  | { phase: 'off' };

export function startRest(seconds: number, now: number): RestTimer {
  return { endsAt: now + seconds * 1000, totalSeconds: seconds };
}

/** Everything comes from the stored end time, so a paused app shows the right value again. */
export function restState(rest: RestTimer | undefined, now: number): RestState {
  if (!rest) return { phase: 'off' };
  const left = rest.endsAt - now;
  if (left > 0) {
    const secondsLeft = Math.ceil(left / 1000);
    return { phase: 'running', secondsLeft, progress: Math.min(1, left / (rest.totalSeconds * 1000)) };
  }
  return left > -REST_ALERT_MS ? { phase: 'over' } : { phase: 'off' };
}

/** −15 / +15. Going below zero ends the rest. */
export function adjustRest(rest: RestTimer, deltaSeconds: number, now: number): RestTimer | undefined {
  const endsAt = rest.endsAt + deltaSeconds * 1000;
  if (endsAt <= now) return undefined;
  return { endsAt, totalSeconds: Math.max(rest.totalSeconds + deltaSeconds, (endsAt - now) / 1000) };
}
