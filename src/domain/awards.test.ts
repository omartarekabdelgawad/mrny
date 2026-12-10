import { describe, expect, it } from 'vitest';
import type { MuscleGroup, SessionDetail } from '../models/types';
import { AWARDS, awardProgress, evaluateAwards } from './awards';
import { makeExercise, makeSession, makeSets } from './testData';

const now = new Date('2026-12-10T12:00').getTime();
const goals = [{ fromWeek: '2026-01-05', goal: 1 }];
const bench = makeExercise({ id: 'seed-bench-press' });

const earnedIds = (history: SessionDetail[], have: string[] = []) =>
  evaluateAwards({ history, goals, now }, have.map((awardId) => ({ awardId }))).map((award) => award.id);

describe('evaluateAwards', () => {
  it('has 31 awards with unique ids', () => {
    expect(AWARDS).toHaveLength(31);
    expect(new Set(AWARDS.map((award) => award.id)).size).toBe(31);
  });

  it('gives nothing without workouts', () => {
    expect(earnedIds([])).toEqual([]);
  });

  it('gives the first workout once', () => {
    const history = [makeSession('2026-12-07T18:00')];
    expect(earnedIds(history)).toEqual(['workouts-1']);
    expect(earnedIds(history, ['workouts-1'])).toEqual([]);
  });

  it('checks the start time', () => {
    expect(earnedIds([makeSession('2026-12-07T06:59')])).toContain('early-bird');
    expect(earnedIds([makeSession('2026-12-07T07:00')])).not.toContain('early-bird');
    expect(earnedIds([makeSession('2026-12-07T22:00')])).toContain('night-owl');
    expect(earnedIds([makeSession('2026-12-07T21:59')])).not.toContain('night-owl');
  });

  it('checks the duration', () => {
    expect(earnedIds([makeSession('2026-12-07T18:00', [], 90)])).toContain('marathon');
    expect(earnedIds([makeSession('2026-12-07T18:00', [], 89)])).not.toContain('marathon');
  });

  it('matches strength awards to the seeded exercise only', () => {
    const lift = (exercise = bench) => [makeSession('2026-12-07T18:00', [{ exercise, sets: makeSets([100, 1]) }])];
    expect(earnedIds(lift())).toEqual(expect.arrayContaining(['plate-club', 'two-plate-bench']));
    expect(earnedIds(lift(makeExercise({ id: 'other' })))).not.toContain('plate-club');
  });

  it('adds up volume and PRs', () => {
    const sets = makeSets([100, 100]).map((set) => ({ ...set, isPR: true }));
    const ids = earnedIds([makeSession('2026-12-07T18:00', [{ exercise: bench, sets }])]);
    expect(ids).toEqual(expect.arrayContaining(['volume-10', 'prs-1']));
    expect(ids).not.toContain('volume-50');
  });

  it('needs all six muscle groups in the same week', () => {
    const train = (date: string, ...groups: MuscleGroup[]) =>
      makeSession(date, groups.map((muscleGroup) => ({ exercise: makeExercise({ muscleGroup }), sets: makeSets([10, 10]) })));
    const first = train('2026-12-01T18:00', 'Chest', 'Back', 'Shoulders');
    expect(earnedIds([first, train('2026-12-04T18:00', 'Biceps', 'Calves', 'Core')])).toContain('full-house');
    expect(earnedIds([first, train('2026-12-08T18:00', 'Biceps', 'Calves', 'Core')])).not.toContain('full-house');
  });

  it('needs 12 workouts in one calendar month', () => {
    const month = (count: number) =>
      Array.from({ length: count }, (_, i) => makeSession(`2026-11-${String(i + 1).padStart(2, '0')}T18:00`));
    expect(earnedIds(month(12))).toContain('iron-month');
    expect(earnedIds(month(11))).not.toContain('iron-month');
  });

  it('rewards the best streak, even when it is over', () => {
    expect(earnedIds([makeSession('2026-11-03T18:00'), makeSession('2026-11-10T18:00')])).toContain('streak-2');
  });
});

it('shows the current streak as progress', () => {
  const history = ['2026-11-18', '2026-11-25', '2026-12-02', '2026-12-08'].map((day) => makeSession(`${day}T18:00`));
  const progress = awardProgress({ history, goals, now });
  expect(progress.get('streak-8')).toEqual({ current: 4, target: 8, fraction: 0.5 });
  expect(progress.get('workouts-10')?.current).toBe(4);
});
