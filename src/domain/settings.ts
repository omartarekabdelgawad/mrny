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

const DAY_MS = 86_400_000;
export const BACKUP_EVERY_DAYS = 14;
export const BACKUP_LATER_DAYS = 3;
/** Only worth a reminder once there is something to lose. */
const BACKUP_FROM_WORKOUTS = 3;

/** Days since the last backup, or null if there never was one. */
export const daysSinceBackup = (settings: Settings, now: number): number | null =>
  settings.lastBackupAt === undefined ? null : Math.floor((now - settings.lastBackupAt) / DAY_MS);

/** Time to remind me: a few workouts logged, no backup for two weeks, and not put off with "Later". */
export function backupDue(settings: Settings, workouts: number, now: number): boolean {
  if (workouts < BACKUP_FROM_WORKOUTS || (settings.backupLaterUntil ?? 0) > now) return false;
  const days = daysSinceBackup(settings, now);
  return days === null || days >= BACKUP_EVERY_DAYS;
}

export const backupLater = (now: number) => now + BACKUP_LATER_DAYS * DAY_MS;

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
