import type { Exercise, SessionDetail, SetEntry } from '../models/types';

/** Small builders that keep the tests short. Not used by the app. */

let counter = 0;
const nextId = () => `t${(counter += 1)}`;

export function makeExercise(changes: Partial<Exercise> = {}): Exercise {
  return {
    id: nextId(),
    name: 'Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    iconId: 'bench-press',
    aliases: [],
    isCustom: false,
    archived: false,
    ...changes,
  };
}

export function makeSet(weightKg: number | null, reps: number | null, changes: Partial<SetEntry> = {}): SetEntry {
  return { id: nextId(), sessionExerciseId: 'e', order: 0, weightKg, reps, completed: true, isPR: false, ...changes };
}

export function makeSets(...values: [number, number][]): SetEntry[] {
  return values.map(([weightKg, reps], order) => makeSet(weightKg, reps, { order }));
}

/** `date` is local time, e.g. "2026-12-07T18:00". */
export function makeSession(
  date: string,
  items: { exercise: Exercise; sets: SetEntry[] }[] = [],
  minutes = 60,
): SessionDetail {
  const id = nextId();
  const startedAt = new Date(date).getTime();
  return {
    session: { id, name: 'Test', startedAt, endedAt: startedAt + minutes * 60_000, status: 'finished' },
    exercises: items.map(({ exercise, sets }, order) => ({
      entry: { id: nextId(), sessionId: id, exerciseId: exercise.id, order },
      exercise,
      sets,
    })),
  };
}
