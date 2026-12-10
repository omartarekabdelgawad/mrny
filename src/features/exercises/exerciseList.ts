import { describeExercise } from '../../domain/format';
import { highlightMatch, searchExercises, type ExerciseFilter, type TextPart } from '../../domain/search';
import type { MachineIconId } from '../../models/machineIcons';
import type { Exercise } from '../../models/types';

export interface ExerciseListItem {
  id: string;
  iconId: MachineIconId;
  nameParts: TextPart[];
  subtitle: string;
}

/** Shared by the library and the picker: searches and prepares rows for display. */
export function listExercises(exercises: Exercise[], query: string, filter: ExerciseFilter): ExerciseListItem[] {
  return searchExercises(exercises, query, filter).map((exercise) => ({
    id: exercise.id,
    iconId: exercise.iconId,
    nameParts: highlightMatch(exercise.name, query),
    subtitle: describeExercise(exercise),
  }));
}
