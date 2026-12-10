import { EXERCISE_GRIPS } from '../models/grips';
import type { Exercise, SessionExercise } from '../models/types';

/** An exercise with one grip (or none) has nothing to choose. */
export function hasGripChoice(exercise: Pick<Exercise, 'gripIds'>): boolean {
  return (exercise.gripIds?.length ?? 0) > 1;
}

/** The last used grip, if the exercise still has it. Otherwise its first one. */
export function pickGrip(exercise: Pick<Exercise, 'gripIds'>, lastUsed: string | undefined): string | undefined {
  const grips = exercise.gripIds ?? [];
  return lastUsed !== undefined && grips.includes(lastUsed) ? lastUsed : grips[0];
}

// ---------- Moving data from version 1 (without grips) to version 2 ----------

export function withGrips(exercise: Exercise): Exercise {
  const grips = EXERCISE_GRIPS[exercise.id];
  return exercise.gripIds || !grips ? exercise : { ...exercise, gripIds: [...grips] };
}

/** Nobody knows which grip an old log used, so it gets the first grip of its exercise. */
export function withFirstGrip(entry: SessionExercise): SessionExercise {
  const first = EXERCISE_GRIPS[entry.exerciseId]?.[0];
  return entry.gripId || !first ? entry : { ...entry, gripId: first };
}
