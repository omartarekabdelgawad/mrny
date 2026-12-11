import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { dayIconOf } from '../../domain/dayIcon';
import { plural } from '../../domain/format';

export function useDaysViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/');
  const templates = useLiveQuery(() => repos.templates.getAll(), [repos]);
  const exercises = useLiveQuery(() => repos.exercises.getAll(), [repos]);
  const groups = new Map(exercises?.map((exercise) => [exercise.id, exercise.muscleGroup]));
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return {
    days:
      exercises &&
      templates?.map((day) => ({
        id: day.id,
        name: day.name,
        meta: plural(day.exerciseIds.length, 'exercise'),
        icon: dayIconOf(day, (id) => groups.get(id)),
      })),
    deleting: templates?.find((day) => day.id === deletingId),
    goBack,
    create: () => void navigate('/days/new'),
    edit: (id: string) => void navigate(`/days/${id}`),
    askDelete: setDeletingId,
    cancelDelete: () => setDeletingId(null),
    confirmDelete: async () => {
      if (deletingId) await repos.templates.remove(deletingId);
      setDeletingId(null);
    },
  };
}
