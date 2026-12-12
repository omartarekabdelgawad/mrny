import { describe, expect, it } from 'vitest';
import { formatChange, formatClock, formatDuration, formatSet } from './format';
import { adjustRest, restState, startRest } from './restTimer';
import { backupDue, backupLater, changeWeeklyGoal, defaultSettings, isFirstTime } from './settings';
import { applyDiff, diffTemplate } from './templateDiff';

describe('rest timer', () => {
  const rest = startRest(90, 0);

  it('works from the stored end time', () => {
    expect(restState(rest, 30_000)).toMatchObject({ phase: 'running', secondsLeft: 60 });
    expect(restState(rest, 90_000)).toEqual({ phase: 'over' });
    expect(restState(rest, 90_000 + 10 * 60_000)).toEqual({ phase: 'off' });
    expect(restState(undefined, 0)).toEqual({ phase: 'off' });
  });

  it('adds and removes 15 seconds', () => {
    expect(adjustRest(rest, 15, 0)?.endsAt).toBe(105_000);
    expect(adjustRest(rest, -15, 80_000)).toBeUndefined();
  });
});

describe('template changes', () => {
  it('reports added and skipped exercises', () => {
    expect(diffTemplate(['a', 'b'], ['b', 'a'])).toBeNull();
    const diff = diffTemplate(['a', 'b', 'c'], ['a', 'c', 'd']);
    expect(diff).toEqual({ added: ['d'], skipped: ['b'] });
    expect(diff && applyDiff(['a', 'b', 'c'], diff)).toEqual(['a', 'c', 'd']);
  });
});

it('starts a new weekly goal in the current week', () => {
  const start = defaultSettings(new Date('2026-11-30').getTime());
  const now = new Date('2026-12-10').getTime();
  const changed = changeWeeklyGoal(changeWeeklyGoal(start, 5, now), 3, now);
  expect(changed.weeklyGoalHistory).toEqual([
    { fromWeek: '2026-11-28', goal: 4 },
    { fromWeek: '2026-12-05', goal: 3 },
  ]);
});

it('reminds me to back up, but not too often', () => {
  const day = 86_400_000;
  const now = 100 * day;
  const settings = defaultSettings(0);
  expect(backupDue(settings, 2, now)).toBe(false);
  expect(backupDue(settings, 3, now)).toBe(true);
  expect(backupDue({ ...settings, lastBackupAt: now - 13 * day }, 3, now)).toBe(false);
  expect(backupDue({ ...settings, lastBackupAt: now - 14 * day }, 3, now)).toBe(true);
  // "Later" keeps it away for three days.
  const later = { ...settings, backupLaterUntil: backupLater(now) };
  expect(backupDue(later, 3, now + 2 * day)).toBe(false);
  expect(backupDue(later, 3, now + 3 * day)).toBe(true);
});

it('shows the tour only to someone new', () => {
  const settings = defaultSettings(0);
  expect(isFirstTime(settings, 0, 0)).toBe(true);
  expect(isFirstTime({ ...settings, tourSeen: true }, 0, 0)).toBe(false);
  // Someone who used MRNY before the tour existed.
  expect(isFirstTime({ ...settings, nickname: '' }, 0, 0)).toBe(false);
  expect(isFirstTime(settings, 2, 0)).toBe(false);
  expect(isFirstTime(settings, 0, 1)).toBe(false);
});

it('formats numbers for display', () => {
  expect(formatClock(42 * 60_000 + 18_000)).toBe('42:18');
  expect(formatClock(3_909_000)).toBe('1:05:09');
  expect(formatDuration(147 * 60_000)).toBe('2h 27m');
  expect(formatChange(-0.8)).toBe('−0.8');
  expect(formatSet({ weightKg: 77.5, reps: 8 }, 'Barbell')).toBe('77.5 × 8');
  expect(formatSet({ weightKg: 0, reps: 12 }, 'Bodyweight')).toBe('BW × 12');
  expect(formatSet({ weightKg: 0, reps: 20 }, 'Cardio')).toBe('20 min');
});
