import { describe, expect, it } from 'vitest';
import { bestSet, canComplete, findPRs, parseReps, parseWeight, prefillSets } from './sets';
import { makeSet, makeSets } from './testData';

describe('prefillSets', () => {
  it('copies the last numbers', () => {
    expect(prefillSets(makeSets([60, 10], [75, 8]))).toEqual([
      { weightKg: 60, reps: 10 },
      { weightKg: 75, reps: 8 },
    ]);
  });

  it('gives 3 empty sets without history', () => {
    expect(prefillSets([])).toHaveLength(3);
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
