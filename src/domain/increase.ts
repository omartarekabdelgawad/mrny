import type { Exercise, SetEntry } from '../models/types';
import { formatNumber } from './format';
import { prefillSets, type SetValues } from './sets';

/** Used for a machine until I say how heavy one plate is. Half of it is 2.5 kg. */
export const DEFAULT_PLATE_KG = 5;
/** The answers to choose from, in kg. */
const PLATE_CHOICES = [2.5, 4, 5, 6, 7, 7.5, 8, 9, 10, 12.5, 15, 20];
const STEP_CHOICES = [1, 1.25, 2, 2.5, 4, 5];
/** Free weights have no plates to ask about. In my gym the dumbbells go up by 2 kg. */
const DUMBBELL_STEP_KG = 2;
const FREE_STEP_KG = 2.5;

const WITH_PLATES = ['Machine', 'Cable', 'Plate-loaded'];
const BUTTONS = [
  { plates: '−1', steps: -2 },
  { plates: '−½', steps: -1 },
  { plates: '+½', steps: 1 },
  { plates: '+1', steps: 2 },
];
const WITHOUT_INCREASE = ['Cardio', 'Bodyweight'];

export const hasPlates = (exercise: Exercise) => WITH_PLATES.includes(exercise.equipment);

/** What I can choose and have chosen: one plate on a machine, one step for dumbbells and bars. */
export const plateChoices = (exercise: Exercise) => (hasPlates(exercise) ? PLATE_CHOICES : STEP_CHOICES);
export function plateOf(exercise: Exercise): number {
  if (exercise.plateKg) return exercise.plateKg;
  if (hasPlates(exercise)) return DEFAULT_PLATE_KG;
  return exercise.equipment === 'Dumbbell' ? DUMBBELL_STEP_KG : FREE_STEP_KG;
}

/** The smallest jump: half a plate on a machine, otherwise the next dumbbell or disc. */
export const stepOf = (exercise: Exercise) => plateOf(exercise) / (hasPlates(exercise) ? 2 : 1);

/** The four weight buttons: one or two steps, down or up. Two steps on a machine are one plate. */
export const weightButtons = (exercise: Exercise) =>
  BUTTONS.map(({ plates, steps }) => ({ plates, kg: Math.round(stepOf(exercise) * steps * 100) / 100 }));

/** Only machines have plates, and the answer is remembered. */
export const needsPlate = (exercise: Exercise) =>
  exercise.plateKg === undefined && hasPlates(exercise);

/** More weight on an assisted machine makes it easier, so that is no increase. */
export const canIncrease = ({ equipment, iconId }: Exercise) =>
  !WITHOUT_INCREASE.includes(equipment) && iconId !== 'assisted-pull-up';

/**
 * "Mohanad increase": every workout one more set gets the higher weight, starting with the last one.
 * With 4 sets: 4 the same → 3 + 1 → 2 + 2 → 1 + 3 → 4 the same, and then again.
 * Returns null when last time doesn't fit this pattern (warm-up sets, more than two weights).
 */
export function mohanadIncrease(previous: SetEntry[], stepKg: number): SetValues[] | null {
  const low = previous[0]?.weightKg;
  const top = previous.at(-1)?.weightKg;
  if (!low || !top || previous.length < 2) return null;

  const lowSets = previous.filter((set) => set.weightKg === low).length;
  // All low sets come first and all the others have the top weight.
  const fits = previous.every((set, index) => set.weightKg === (index < lowSets ? low : top));
  if (!fits || top < low || top - low > 2 * stepKg) return null;

  const high = top > low ? top : low + stepKg;
  return previous.map(({ reps }, index) => ({ weightKg: index < lowSets - 1 ? low : high, reps }));
}

/** The numbers a new workout starts with. */
export function nextSets(exercise: Exercise, previous: SetEntry[], increase: boolean): SetValues[] {
  const raised = increase && canIncrease(exercise) ? mohanadIncrease(previous, stepOf(exercise)) : null;
  return raised ?? prefillSets(previous);
}

/** "3 × 40 kg, then 1 × 42.5 kg" */
export function describeIncrease(sets: SetValues[]): string {
  const weights = [...new Set(sets.map((set) => set.weightKg ?? 0))];
  return weights
    .map((weight) => `${sets.filter((set) => set.weightKg === weight).length} × ${formatNumber(weight)} kg`)
    .join(', then ');
}
