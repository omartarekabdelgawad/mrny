import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { plural } from '../../domain/format';
import { EXERCISE_FILTERS, type ExerciseFilter } from '../../domain/search';
import { listExercises } from './exerciseList';

/** The search lives in the URL, so it is still there after opening an exercise and going back. */
export function useExerciseLibraryViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const exercises = useLiveQuery(() => repos.exercises.getAll(), [repos]);
  const [showArchived, setShowArchived] = useState(false);

  const query = params.get('q') ?? '';
  const filter = EXERCISE_FILTERS.find((option) => option === params.get('f')) ?? 'All';
  const update = (q: string, f: ExerciseFilter) =>
    setParams({ ...(q && { q }), ...(f !== 'All' && { f }) }, { replace: true });

  const archived = exercises?.filter((exercise) => exercise.archived) ?? [];
  const rows = listExercises(exercises?.filter((exercise) => !exercise.archived) ?? [], query, filter);

  return {
    loading: exercises === undefined,
    query,
    setQuery: (text: string) => update(text, filter),
    filters: EXERCISE_FILTERS,
    filter,
    setFilter: (option: ExerciseFilter) => update(query, option),
    count: plural(rows.length, 'result'),
    order: query.trim() ? 'Best match' : 'A–Z',
    rows,
    archivedRows: showArchived ? listExercises(archived, '', 'All') : [],
    archivedLabel: archived.length ? `${showArchived ? 'Hide' : 'Show'} archived (${archived.length})` : null,
    toggleArchived: () => setShowArchived((shown) => !shown),
    open: (id: string) => void navigate(`/exercises/${id}`),
    create: () => void navigate('/exercises/new'),
  };
}
