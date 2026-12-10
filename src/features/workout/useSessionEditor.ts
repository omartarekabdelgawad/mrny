import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import { describeExercise, formatSet, plural } from '../../domain/format';
import { canComplete } from '../../domain/sets';
import type { MachineIconId } from '../../models/machineIcons';
import type { SessionDetail, SetEntry } from '../../models/types';

export interface SetRow {
  id: string;
  number: number;
  previous: string;
  weightKg: number | null;
  reps: number | null;
  completed: boolean;
  isPR: boolean;
  needsReps: boolean;
}

export interface ExerciseCardData {
  entryId: string;
  exerciseId: string;
  name: string;
  subtitle: string;
  iconId: MachineIconId;
  setupNote?: string;
  note: string;
  repsLabel: string;
  sets: SetRow[];
}

export type EditorDialog =
  | { type: 'menu' | 'note' | 'swap' | 'remove'; entryId: string }
  | { type: 'confirmSwap'; entryId: string; exerciseId: string }
  | { type: 'set'; entryId: string; setId: string }
  | { type: 'add' };

/** Everything the live workout and "edit a past workout" have in common. */
export function useSessionEditor(detail: SessionDetail | null | undefined, onSetDone?: () => void) {
  const { sessions } = useRepositories();
  const [dialog, setDialog] = useState<EditorDialog | null>(null);
  const [needsReps, setNeedsReps] = useState<string | null>(null);

  const exerciseIds = detail?.exercises.map((item) => item.entry.exerciseId) ?? [];
  const startedAt = detail?.session.startedAt ?? 0;
  const previous = useLiveQuery(
    async () =>
      new Map<string, SetEntry[]>(
        await Promise.all(
          exerciseIds.map(async (id) => [id, await sessions.getPreviousSets(id, startedAt)] as const),
        ),
      ),
    [sessions, exerciseIds.join(), startedAt],
  );

  const cards: ExerciseCardData[] = (detail?.exercises ?? []).map(({ entry, exercise, sets }) => ({
    entryId: entry.id,
    exerciseId: exercise.id,
    name: exercise.name,
    subtitle: describeExercise(exercise),
    iconId: exercise.iconId,
    setupNote: exercise.setupNote,
    note: entry.note ?? '',
    repsLabel: exercise.equipment === 'Cardio' ? 'Min' : 'Reps',
    sets: sets.map((set, index) => {
      const last = previous?.get(exercise.id)?.[index];
      return {
        id: set.id,
        number: index + 1,
        previous: last ? formatSet(last, exercise.equipment) : '–',
        weightKg: set.weightKg,
        reps: set.reps,
        completed: set.completed,
        isPR: set.completed && set.isPR,
        needsReps: set.id === needsReps && !canComplete(set),
      };
    }),
  }));

  const dialogCard = dialog && 'entryId' in dialog ? cards.find((card) => card.entryId === dialog.entryId) : undefined;
  const loggedSets = dialogCard?.sets.filter((set) => set.completed).length ?? 0;
  const close = () => setDialog(null);

  return {
    cards,
    exerciseIds,
    dialog,
    dialogCard,
    loggedSetsText: plural(loggedSets, 'logged set'),
    open: setDialog,
    close,

    setWeight: (setId: string, weightKg: number | null) => void sessions.updateSet(setId, { weightKg }),
    setReps: (setId: string, reps: number | null) => void sessions.updateSet(setId, { reps }),
    toggleSet: async (set: SetRow) => {
      if (!set.completed && !canComplete(set)) {
        setNeedsReps(set.id);
        return;
      }
      await sessions.setCompleted(set.id, !set.completed);
      if (!set.completed) onSetDone?.();
    },
    addSet: (entryId: string) => void sessions.addSet(entryId),
    /** Removes the last set. A ticked one asks first, because it holds logged numbers. */
    removeLastSet: ({ entryId, sets }: ExerciseCardData) => {
      const last = sets.at(-1);
      if (!last) return;
      if (last.completed) setDialog({ type: 'set', entryId, setId: last.id });
      else void sessions.removeSet(last.id);
    },
    removeSet: (setId: string) => {
      void sessions.removeSet(setId);
      close();
    },
    saveNote: (entryId: string, note: string) => {
      void sessions.setNote(entryId, note);
      close();
    },
    addExercises: (ids: string[]) => {
      if (detail) void sessions.addExercises(detail.session.id, ids);
      close();
    },
    swapExercise: (entryId: string, exerciseId: string, confirmed = false) => {
      if (loggedSets > 0 && !confirmed) {
        setDialog({ type: 'confirmSwap', entryId, exerciseId });
        return;
      }
      void sessions.replaceExercise(entryId, exerciseId);
      close();
    },
    removeExercise: (entryId: string, confirmed = false) => {
      if (loggedSets > 0 && !confirmed) {
        setDialog({ type: 'remove', entryId });
        return;
      }
      void sessions.removeExercise(entryId);
      close();
    },
  };
}

export type SessionEditorModel = ReturnType<typeof useSessionEditor>;
