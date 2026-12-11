import { addWeeks } from 'date-fns';
import type { WeeklyGoalChange } from '../models/types';
import { fromDayKey, weekKey, weekStart } from './weeks';

export interface Streak {
  current: number;
  best: number;
}

export function goalForWeek(week: string, history: WeeklyGoalChange[]): number {
  const sorted = [...history].sort((a, b) => a.fromWeek.localeCompare(b.fromWeek));
  // Older versions saved the Monday of a week, so first find the week that day is in.
  const active = sorted.findLast((change) => weekKey(fromDayKey(change.fromWeek)) <= week) ?? sorted[0];
  return active?.goal ?? 4;
}

/** Counts weeks in a row in which the weekly goal was hit. */
export function computeStreak(workoutTimes: number[], goals: WeeklyGoalChange[], now: number): Streak {
  if (workoutTimes.length === 0) return { current: 0, best: 0 };

  const perWeek = new Map<string, number>();
  for (const time of workoutTimes) {
    const key = weekKey(time);
    perWeek.set(key, (perWeek.get(key) ?? 0) + 1);
  }

  const thisWeek = weekKey(now);
  let run = 0;
  let best = 0;
  let week = weekStart(workoutTimes.reduce((a, b) => Math.min(a, b)));

  for (; weekKey(week) <= thisWeek; week = addWeeks(week, 1)) {
    const key = weekKey(week);
    const hit = (perWeek.get(key) ?? 0) >= goalForWeek(key, goals);
    if (hit) run += 1;
    // The current week can still be hit until Friday ends, so it never breaks the streak.
    else if (key !== thisWeek) run = 0;
    best = Math.max(best, run);
  }
  return { current: run, best };
}
