import { describe, expect, it } from 'vitest';
import { canIncrease, describeIncrease, mohanadIncrease, needsPlate, nextSets, weightButtons } from './increase';
import { makeExercise, makeSets } from './testData';

const sets = (...weights: number[]) => makeSets(...weights.map((weight): [number, number] => [weight, 12]));
const next = (weights: number[], stepKg = 2.5) =>
  mohanadIncrease(sets(...weights), stepKg)?.map((set) => set.weightKg) ?? null;

describe('mohanadIncrease', () => {
  it('raises one more set every workout, then starts again', () => {
    expect(next([40, 40, 40, 40])).toEqual([40, 40, 40, 42.5]);
    expect(next([40, 40, 40, 42.5])).toEqual([40, 40, 42.5, 42.5]);
    expect(next([40, 40, 42.5, 42.5])).toEqual([40, 42.5, 42.5, 42.5]);
    expect(next([40, 42.5, 42.5, 42.5])).toEqual([42.5, 42.5, 42.5, 42.5]);
    expect(next([42.5, 42.5, 42.5, 42.5])).toEqual([42.5, 42.5, 42.5, 45]);
  });

  it('goes on with a whole plate when I chose one', () => {
    expect(next([40, 40, 40, 45])).toEqual([40, 40, 45, 45]);
  });

  it('uses the step of this exercise', () => {
    expect(next([40, 40, 40, 40], 3.5)).toEqual([40, 40, 40, 43.5]);
    expect(next([20, 20, 20, 22], 2)).toEqual([20, 20, 22, 22]);
  });

  it('works with another number of sets and keeps the reps', () => {
    expect(next([40, 40, 40])).toEqual([40, 40, 42.5]);
    expect(mohanadIncrease(makeSets([40, 12], [40, 10]), 2.5)?.map((set) => set.reps)).toEqual([12, 10]);
  });

  it('leaves everything else alone', () => {
    expect(next([20, 60, 60, 60])).toBeNull(); // a warm-up set
    expect(next([40, 42.5, 45])).toBeNull();
    expect(next([45, 40, 40, 40])).toBeNull();
    expect(next([40, 45, 40, 45])).toBeNull();
    expect(next([0, 0, 0])).toBeNull();
    expect(next([40])).toBeNull();
    expect(next([])).toBeNull();
  });
});

describe('nextSets', () => {
  const weights = (...args: Parameters<typeof nextSets>) => nextSets(...args).map((set) => set.weightKg);

  it('copies last time when the option is off or the exercise has no weight to raise', () => {
    const last = sets(40, 40);
    expect(weights(makeExercise(), last, true)).toEqual([40, 42.5]);
    expect(weights(makeExercise(), last, false)).toEqual([40, 40]);
    expect(weights(makeExercise({ equipment: 'Cardio' }), last, true)).toEqual([40, 40]);
    expect(canIncrease(makeExercise({ equipment: 'Machine', iconId: 'assisted-pull-up' }))).toBe(false);
  });
});

it('steps by half a plate on a machine, by 2 kg with dumbbells and by 2.5 kg with a bar', () => {
  const buttons = (changes: Parameters<typeof makeExercise>[0]) => weightButtons(makeExercise(changes)).map(({ kg }) => kg);
  expect(buttons({ equipment: 'Machine', plateKg: 7 })).toEqual([-7, -3.5, 3.5, 7]);
  expect(buttons({ equipment: 'Dumbbell' })).toEqual([-4, -2, 2, 4]);
  expect(buttons({ equipment: 'Barbell' })).toEqual([-5, -2.5, 2.5, 5]);
  expect(buttons({ equipment: 'Dumbbell', plateKg: 1 })).toEqual([-2, -1, 1, 2]);
  expect(nextSets(makeExercise({ equipment: 'Dumbbell' }), sets(20, 20), true)[1]?.weightKg).toBe(22);
});

it('asks for the plate of a machine once', () => {
  expect(needsPlate(makeExercise({ equipment: 'Machine' }))).toBe(true);
  expect(needsPlate(makeExercise({ equipment: 'Machine', plateKg: 5 }))).toBe(false);
  expect(needsPlate(makeExercise({ equipment: 'Dumbbell' }))).toBe(false);
});

it('describes the plan', () => {
  expect(describeIncrease(mohanadIncrease(sets(40, 40, 40, 40), 2.5) ?? [])).toBe('3 × 40 kg, then 1 × 42.5 kg');
  expect(describeIncrease(sets(45, 45))).toBe('2 × 45 kg');
});
