import { describe, expect, it } from 'vitest';
import {
  bestSet,
  canComplete,
  completeValues,
  findPRs,
  nextOpenSet,
  parseReps,
  parseWeight,
  prefillSets,
  stepReps,
  stepWeight,
} from './sets';
import { doneSummary } from './sets';
import { makeSet, makeSets } from './testData';

describe('prefillSets', () => {
  it('copies the last numbers', () => {
    expect(prefillSets(makeSets([60, 10], [75, 8]))).toEqual([
      { weightKg: 60, reps: 10 },
      { weightKg: 75, reps: 8 },
    ]);
  });

  it('gives 4 empty sets without history', () => {
    expect(prefillSets([])).toHaveLength(4);
    expect(prefillSets([])[0]).toEqual({ weightKg: null, reps: null });
  });
});

describe('typed numbers', () => {
  it('reads decimals with a point or a comma', () => {
    expect(parseWeight('22.5')).toBe(22.5);
    expect(parseWeight('1,25')).toBe(1.25);
    expect(parseWeight('22.')).toBe(22);
  });

  it('rejects everything else', () => {
    expect(parseWeight('')).toBeNull();
    expect(parseWeight('abc')).toBeNull();
    expect(parseWeight('-5')).toBeNull();
    expect(parseReps('8.5')).toBeNull();
    expect(parseReps('8')).toBe(8);
  });

  it('needs reps to tick a set', () => {
    expect(canComplete({ weightKg: 60, reps: null })).toBe(false);
    expect(canComplete({ weightKg: null, reps: 12 })).toBe(true);
  });
});

describe('ticking a set', () => {
  it('saves empty reps as 12, and an empty weight as body weight', () => {
    expect(completeValues({ weightKg: 40, reps: null }, false)).toEqual({ weightKg: 40, reps: 12 });
    expect(completeValues({ weightKg: null, reps: 8 }, false)).toEqual({ weightKg: 0, reps: 8 });
  });

  it('still asks for the minutes of cardio, and refuses 0 reps', () => {
    expect(completeValues({ weightKg: null, reps: null }, true)).toBeNull();
    expect(completeValues({ weightKg: 40, reps: 0 }, false)).toBeNull();
  });
});

it('steps weight by a plate and reps by 1, within limits', () => {
  expect(stepWeight(40, 2.5)).toBe(42.5);
  expect(stepWeight(1.25, -5)).toBe(0);
  expect(stepWeight(null, 3.5)).toBe(3.5);
  expect(stepReps(null, -1, false)).toBe(11);
  expect(stepReps(null, 1, true)).toBe(1);
  expect(stepReps(1, -1, false)).toBe(1);
});

it('moves on to the next open set of the same exercise first', () => {
  const card = (entryId: string, ...done: boolean[]) => ({
    entryId,
    sets: done.map((completed, index) => ({ id: `${entryId}${index}`, completed })),
  });
  expect(nextOpenSet([card('a', false), card('b', true, false)], 'b')).toBe('b1');
  expect(nextOpenSet([card('a', false), card('b', true, true)], 'b')).toBe('a0');
  expect(nextOpenSet([card('a', false)], null)).toBe('a0');
  expect(nextOpenSet([card('a', true)], 'a')).toBeNull();
});

describe('findPRs', () => {
  it('does not call the first session a PR', () => {
    expect(findPRs([makeSets([60, 10], [80, 5])]).size).toBe(0);
  });

  it('marks sets that beat everything before them', () => {
    const last = makeSets([60, 10], [77.5, 6]);
    const today = makeSets([75, 10], [80, 7], [80, 6], [82.5, 3]);
    expect([...findPRs([last, today])]).toEqual([today[1]?.id, today[3]?.id]);
  });

  it('ignores sets that are not ticked', () => {
    const open = makeSet(100, 5, { completed: false });
    expect(findPRs([makeSets([60, 10]), [open]]).size).toBe(0);
  });

  it('never marks body-weight sets', () => {
    expect(findPRs([makeSets([0, 10]), makeSets([0, 15])]).size).toBe(0);
  });
});

it('picks the best set by weight, then reps', () => {
  expect(bestSet(makeSets([80, 7], [80, 8], [77.5, 12]))).toMatchObject({ weightKg: 80, reps: 8 });
});

it('sums up a finished exercise in one line', () => {
  const set = (weightKg: number, reps: number, completed = true) =>
    ({ id: String(weightKg + reps), sessionExerciseId: 'e', order: 0, weightKg, reps, completed, isPR: false }) as const;
  expect(doneSummary([set(77.5, 10), set(80, 8), set(90, 5, false)], false)).toBe('2 sets · best 80 kg');
  expect(doneSummary([set(0, 12), set(0, 15)], false)).toBe('2 sets · best 15 reps');
  expect(doneSummary([set(0, 20)], true)).toBe('1 set · 20 min');
});
