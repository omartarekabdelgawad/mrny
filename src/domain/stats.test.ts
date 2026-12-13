import { describe, expect, it } from 'vitest';
import { bodyWeightSummary, exerciseProgress, exerciseVolume, sessionStats, weekStats } from './stats';
import { makeExercise, makeSession, makeSet, makeSets } from './testData';

const bench = makeExercise();
const squat = makeExercise({ name: 'Back Squat', muscleGroup: 'Quads' });
const now = new Date('2026-12-10T12:00').getTime();

describe('sessionStats', () => {
  it('counts only completed sets', () => {
    const open = makeSet(200, 10, { completed: false });
    const session = makeSession(
      '2026-12-07T18:00',
      [
        { exercise: bench, sets: [...makeSets([60, 10], [80, 5]), open] },
        { exercise: squat, sets: [open] },
      ],
      46,
    );
    expect(sessionStats(session)).toEqual({ durationMs: 46 * 60_000, sets: 2, volumeKg: 1000, exercises: 1, prs: 0 });
  });

  it('counts one PR per exercise', () => {
    const sets = makeSets([80, 5], [82.5, 5]).map((set) => ({ ...set, isPR: true }));
    expect(sessionStats(makeSession('2026-12-07T18:00', [{ exercise: bench, sets }])).prs).toBe(1);
  });
});

it('adds up one Saturday-to-Friday week', () => {
  const day = (date: string) => makeSession(date, [{ exercise: squat, sets: makeSets([100, 5]) }], 30);
  const stats = weekStats([day('2026-12-04T23:00'), day('2026-12-05T06:00'), day('2026-12-11T22:00')], now);
  expect(stats).toMatchObject({ workouts: 2, sets: 2, volumeKg: 1000, durationMs: 60 * 60_000 });
  expect(stats.muscles.find((muscle) => muscle.name === 'Legs')?.sets).toBe(2);
  expect(stats.muscles.some((muscle) => muscle.name === 'Core')).toBe(false);
});

describe('exerciseProgress', () => {
  const history = [
    makeSession('2026-06-01T18:00', [{ exercise: bench, sets: makeSets([60, 10]) }]),
    makeSession('2026-10-01T18:00', [{ exercise: bench, sets: makeSets([72.5, 8]) }]),
    makeSession('2026-11-01T18:00', [{ exercise: squat, sets: makeSets([140, 5]) }]),
    makeSession('2026-12-07T18:00', [{ exercise: bench, sets: makeSets([80, 7], [80, 8]) }]),
  ];

  it('keeps only this exercise inside the range', () => {
    const progress = exerciseProgress(history, { exerciseId: bench.id }, '3M', now);
    expect(progress.points.map((point) => point.maxKg)).toEqual([72.5, 80]);
    expect(progress).toMatchObject({ heaviestKg: 80, changeKg: 7.5 });
    expect(progress.best?.reps).toBe(8);
  });

  it('shows everything with All, and copes with no data', () => {
    expect(exerciseProgress(history, { exerciseId: bench.id }, 'All', now).points).toHaveLength(3);
    expect(exerciseProgress([], { exerciseId: bench.id }, '1M', now)).toMatchObject({ points: [], heaviestKg: 0, changeKg: 0 });
  });
});

describe('bodyWeightSummary', () => {
  const entry = (date: string, weightKg: number) => ({ id: date, date, weightKg });

  it('compares with the last weight before this month', () => {
    const entries = [entry('2026-11-01', 80), entry('2026-11-29', 79.2), entry('2026-12-09', 78.4)];
    expect(bodyWeightSummary(entries, now).monthChangeKg).toBe(-0.8);
  });

  it('has no change with one entry', () => {
    expect(bodyWeightSummary([entry('2026-12-09', 78.4)], now).monthChangeKg).toBeNull();
    expect(bodyWeightSummary([], now)).toEqual({ latest: undefined, monthChangeKg: null });
  });
});

it('adds up kg × reps of the ticked sets of one exercise, and none for cardio', () => {
  const sets = [makeSet(80, 8), makeSet(80, 6), makeSet(90, 5, { completed: false })];
  expect(exerciseVolume(sets, 'Barbell')).toBe(1120);
  expect(exerciseVolume([makeSet(0, 12)], 'Bodyweight')).toBe(0);
  expect(exerciseVolume([makeSet(10, 20)], 'Cardio')).toBe(0);
});
