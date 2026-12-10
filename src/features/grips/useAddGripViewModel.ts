import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import { GRIP_ICONS, STANDARD_GRIP_ID, type GripIconId } from '../../models/grips';

export interface AddGripProps {
  exerciseId: string;
  /** Gets the id of the grip that was added to the exercise. */
  onAdded: (gripId: string) => void;
  onClose: () => void;
}

/** Adds a grip from the master list to an exercise, or creates a new one that is saved to that list. */
export function useAddGripViewModel({ exerciseId, onAdded }: AddGripProps) {
  const repos = useRepositories();
  const [name, setName] = useState('');
  const [iconId, setIconId] = useState<GripIconId>('straight-bar');
  const data = useLiveQuery(async () => {
    const [grips, exercise] = await Promise.all([repos.grips.getAll(), repos.exercises.get(exerciseId)]);
    return { grips, used: exercise?.gripIds ?? [] };
  }, [repos, exerciseId]);

  const add = async (gripId: string) => {
    await repos.grips.addToExercise(exerciseId, gripId);
    onAdded(gripId);
  };

  const taken = data?.grips.some((grip) => grip.name.toLowerCase() === name.trim().toLowerCase()) ?? false;

  return {
    name,
    hint: taken ? 'That name is already in the list below.' : null,
    setName,
    icons: GRIP_ICONS.map((icon) => ({ ...icon, selected: icon.id === iconId })),
    chooseIcon: setIconId,
    canSave: name.trim().length > 0 && !taken,
    create: async () => add(await repos.grips.create({ name: name.trim(), iconId })),
    list: data?.grips.filter((grip) => grip.id !== STANDARD_GRIP_ID && !data.used.includes(grip.id)) ?? [],
    add,
  };
}
