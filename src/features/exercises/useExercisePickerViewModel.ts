import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import { plural } from '../../domain/format';
import { EXERCISE_FILTERS, type ExerciseFilter } from '../../domain/search';
import { listExercises } from './exerciseList';

export interface ExercisePickerProps {
  /** "one" picks at once (swap). "many" collects exercises first (add). */
  mode: 'one' | 'many';
  exclude: string[];
  onPick: (ids: string[]) => void;
  onClose: () => void;
}

export function useExercisePickerViewModel({ mode, exclude, onPick }: ExercisePickerProps) {
  const repos = useRepositories();
  const exercises = useLiveQuery(() => repos.exercises.getAll(), [repos]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ExerciseFilter>('All');
  const [selected, setSelected] = useState<string[]>([]);

  const available = exercises?.filter((exercise) => !exercise.archived && !exclude.includes(exercise.id)) ?? [];
  return {
    title: mode === 'one' ? 'Swap exercise' : 'Add exercises',
    loading: exercises === undefined,
    query,
    setQuery,
    filters: EXERCISE_FILTERS,
    filter,
    setFilter,
    rows: listExercises(available, query, filter).map((row) => ({ ...row, selected: selected.includes(row.id) })),
    showChecks: mode === 'many',
    addLabel: selected.length ? `Add ${plural(selected.length, 'exercise')}` : null,
    add: () => onPick(selected),
    choose: (id: string) => {
      if (mode === 'one') onPick([id]);
      else setSelected((old) => (old.includes(id) ? old.filter((other) => other !== id) : [...old, id]));
    },
  };
}
