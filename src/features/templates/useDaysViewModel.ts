import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { plural } from '../../domain/format';

export function useDaysViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/');
  const templates = useLiveQuery(() => repos.templates.getAll(), [repos]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return {
    days: templates?.map((day) => ({ id: day.id, name: day.name, meta: plural(day.exerciseIds.length, 'exercise') })),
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
