import type { Settings } from '../models/types';
import { weekKey } from './weeks';

export const SCHEMA_VERSION = 1;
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
