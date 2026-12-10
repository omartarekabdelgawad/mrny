import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { describeExercise } from '../../domain/format';

interface Draft {
  name: string;
  exerciseIds: string[];
}

/** Edits a copy (the draft). Nothing is stored until Save. */
export function useDayEditorViewModel() {
  const { id } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/days');
  const exercises = useLiveQuery(() => repos.exercises.getAll(), [repos]);
  const stored = useLiveQuery(() => (id ? repos.templates.get(id) : null), [repos, id]);
  const [changes, setChanges] = useState<Partial<Draft>>({});
  const [dialog, setDialog] = useState<'picker' | 'leave' | null>(null);

  const draft: Draft = { name: stored?.name ?? '', exerciseIds: stored?.exerciseIds ?? [], ...changes };
  const { exerciseIds } = draft;
  const byId = new Map(exercises?.map((exercise) => [exercise.id, exercise]));
  const setIds = (ids: string[]) => setChanges((old) => ({ ...old, exerciseIds: ids }));

  const move = (index: number, by: -1 | 1) => {
    const ids = [...exerciseIds];
    const [moved] = ids.splice(index, 1);
    if (moved) ids.splice(index + by, 0, moved);
    setIds(ids);
  };

  return {
    title: id ? 'Edit day' : 'New day',
    loading: exercises === undefined || stored === undefined,
    name: draft.name,
    setName: (name: string) => setChanges((old) => ({ ...old, name })),
    exercises: exerciseIds.flatMap((exerciseId, index) => {
      const exercise = byId.get(exerciseId);
      if (!exercise) return [];
      return [
        {
          id: exerciseId,
          name: exercise.name,
          iconId: exercise.iconId,
          subtitle: describeExercise(exercise),
          moveUp: index > 0 ? () => move(index, -1) : undefined,
          moveDown: index < exerciseIds.length - 1 ? () => move(index, 1) : undefined,
          remove: () => setIds(exerciseIds.filter((other) => other !== exerciseId)),
        },
      ];
    }),
    exerciseIds,
    canSave: draft.name.trim().length > 0 && exerciseIds.length > 0,
    dialog,
    openPicker: () => setDialog('picker'),
    closeDialog: () => setDialog(null),
    addExercises: (ids: string[]) => {
      setIds([...exerciseIds, ...ids]);
      setDialog(null);
    },
    save: async () => {
      const input = { name: draft.name.trim(), exerciseIds };
      if (id) await repos.templates.update(id, input);
      else await repos.templates.create(input);
      void navigate('/', { replace: true });
    },
    cancel: () => (Object.keys(changes).length ? setDialog('leave') : goBack()),
    leave: goBack,
  };
}
