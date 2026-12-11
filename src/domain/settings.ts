import type { Settings } from '../models/types';
import { weekKey } from './weeks';

export const SCHEMA_VERSION = 2;
export const REST_STEP_SECONDS = 15;

export function defaultSettings(now: number): Settings {
  return {
    id: 'settings',
    defaultRestSeconds: 90,
    weeklyGoal: 4,
    weeklyGoalHistory: [{ fromWeek: weekKey(now), goal: 4 }],
    schemaVersion: SCHEMA_VERSION,
    warningSeen: false,
  };
}

/** Nothing was asked, made or logged yet. People who already use MRNY don't need the tour after an update. */
export const isFirstTime = (settings: Settings, days: number, workouts: number): boolean =>
  !settings.tourSeen && settings.nickname === undefined && days === 0 && workouts === 0;

export function clampRest(seconds: number): number {
  return Math.min(600, Math.max(REST_STEP_SECONDS, seconds));
}

/** The new goal counts from the current week on. Past weeks keep the goal they had. */
export function changeWeeklyGoal(settings: Settings, goal: number, now: number): Settings {
  const weeklyGoal = Math.min(7, Math.max(1, goal));
  const fromWeek = weekKey(now);
  return {
    ...settings,
    weeklyGoal,
    weeklyGoalHistory: [
      ...settings.weeklyGoalHistory.filter((change) => change.fromWeek < fromWeek),
      { fromWeek, goal: weeklyGoal },
    ],
  };
}
