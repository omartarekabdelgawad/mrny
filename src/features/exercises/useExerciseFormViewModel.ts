import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { searchIcons, suggestIcon } from '../../domain/search';
import { MACHINE_ICONS, type MachineIconId } from '../../models/machineIcons';
import { EQUIPMENT, MUSCLE_GROUPS, type Equipment, type MuscleGroup } from '../../models/types';

interface Draft {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  /** Undefined until an icon is chosen by hand: until then it follows the name. */
  iconId?: MachineIconId;
  setupNote: string;
}

const EMPTY: Draft = { name: '', muscleGroup: 'Chest', equipment: 'Machine', setupNote: '' };

export function useExerciseFormViewModel() {
  const { id } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/exercises');
  const stored = useLiveQuery(() => (id ? repos.exercises.get(id) : null), [repos, id]);
  const [changes, setChanges] = useState<Partial<Draft>>({});
  const [iconQuery, setIconQuery] = useState('');
  const [confirmingArchive, setConfirmingArchive] = useState(false);

  const change = (part: Partial<Draft>) => setChanges((old) => ({ ...old, ...part }));
  const base: Draft = stored ? { ...stored, setupNote: stored.setupNote ?? '' } : EMPTY;
  const draft = { ...base, ...changes };
  const iconId = draft.iconId ?? suggestIcon(draft.name, draft.equipment);
  const icons = searchIcons(iconQuery);

  return {
    loading: stored === undefined,
    title: id ? 'Edit exercise' : 'New exercise',
    name: draft.name,
    muscleGroup: draft.muscleGroup,
    equipment: draft.equipment,
    setupNote: draft.setupNote,
    iconId,
    muscleGroups: MUSCLE_GROUPS,
    equipmentOptions: EQUIPMENT,
    icons: icons.map((icon) => ({ id: icon.id, label: icon.label, selected: icon.id === iconId })),
    iconCount: `${icons.length} of ${MACHINE_ICONS.length}`,
    iconQuery,
    setIconQuery,
    setName: (name: string) => change({ name }),
    setMuscleGroup: (muscleGroup: MuscleGroup) => change({ muscleGroup }),
    setEquipment: (equipment: Equipment) => change({ equipment }),
    setSetupNote: (setupNote: string) => change({ setupNote }),
    chooseIcon: (icon: MachineIconId) => change({ iconId: icon }),
    canSave: draft.name.trim().length > 0,
    cancel: goBack,
    save: async () => {
      const input = {
        name: draft.name.trim(),
        muscleGroup: draft.muscleGroup,
        equipment: draft.equipment,
        iconId,
        setupNote: draft.setupNote.trim() || undefined,
      };
      if (id) {
        await repos.exercises.update(id, input);
        goBack();
      } else {
        const created = await repos.exercises.create(input);
        void navigate(`/exercises/${created}`, { replace: true });
      }
    },
    archiveLabel: stored ? (stored.archived ? 'Restore exercise' : 'Archive exercise') : null,
    confirmingArchive,
    closeArchive: () => setConfirmingArchive(false),
    toggleArchive: async () => {
      if (!id || !stored) return;
      if (!stored.archived && !confirmingArchive) {
        setConfirmingArchive(true);
        return;
      }
      await repos.exercises.setArchived(id, !stored.archived);
      void navigate('/exercises', { replace: true });
    },
  };
}
