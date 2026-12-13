import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import type { LastTime } from '../../data/repositories/SessionRepository';
import { describeExercise, formatChange, formatLastSet, formatNumber, plural } from '../../domain/format';
import { hasGripChoice } from '../../domain/grips';
import {
  canIncrease,
  DEFAULT_PLATE_KG,
  describeIncrease,
  hasPlates,
  mohanadIncrease,
  needsPlate,
  plateChoices,
  plateOf,
  stepOf,
  weightButtons,
} from '../../domain/increase';
import {
  canComplete,
  completeValues,
  DEFAULT_REPS,
  doneSummary,
  maxWeight,
  nextOpenSet,
  stepReps,
  stepWeight,
} from '../../domain/sets';
import type { MachineIconId } from '../../models/machineIcons';
import type { Exercise, SessionDetail, SetEntry } from '../../models/types';
import type { GripOption } from '../grips/GripPicker';

export interface SetRow {
  id: string;
  number: number;
  /** "Last: 40 kg × 12", shown next to the − and + buttons. */
  hint: string;
  weightKg: number | null;
  reps: number | null;
  completed: boolean;
  isPR: boolean;
  needsReps: boolean;
  /** The set I'm on. It shows the − and + buttons. */
  isCurrent: boolean;
}

export interface PlateData {
  /** True until I answered for this machine. Then the buttons appear. */
  ask: boolean;
  title: string;
  question: string;
  /** "Plate: 5 kg" */
  text: string;
  choices: { kg: number; text: string; selected: boolean }[];
  steps: { kg: number; text: string; detail: string; label: string }[];
}

export interface ExerciseCardData {
  entryId: string;
  exerciseId: string;
  name: string;
  subtitle: string;
  iconId: MachineIconId;
  setupNote?: string;
  note: string;
  isCardio: boolean;
  /** Null when there is nothing to choose: then the card shows no dropdown. */
  grip: { name: string; iconId: GripOption['iconId']; open: boolean; options: GripOption[] } | null;
  canAddGrip: boolean;
  /** Null for cardio, which has no weights. */
  plate: PlateData | null;
  /** What the Mohanad increase plans for today: "3 × 40 kg, then 1 × 42.5 kg". */
  increase: string | null;
  /** Every set ticked. */
  finished: boolean;
  /** Finished, so shown as one line until I open it again. */
  folded: boolean;
  /** "4 sets · best 80 kg" */
  summary: string;
  sets: SetRow[];
}

export type EditorDialog =
  | { type: 'menu' | 'note' | 'setup' | 'swap' | 'remove' | 'addGrip' | 'plate'; entryId: string }
  | { type: 'confirmSwap'; entryId: string; exerciseId: string }
  | { type: 'set'; entryId: string; setId: string }
  | { type: 'add' }
  | { type: 'notSaved' };

function plateData(exercise: Exercise): PlateData {
  const plateKg = plateOf(exercise);
  const plates = hasPlates(exercise);
  return {
    ask: needsPlate(exercise),
    title: plates ? 'One plate' : 'Weight step',
    question: plates ? 'How many kg is one plate on this machine?' : 'How many kg is one step?',
    text: `${plates ? 'Plate' : 'Step'}: ${formatNumber(plateKg)} kg`,
    choices: plateChoices(exercise).map((kg) => ({
      kg,
      text: formatNumber(kg),
      selected: !needsPlate(exercise) && kg === plateKg,
    })),
    steps: weightButtons(exercise).map(({ plates: plateText, kg }) => ({
      kg,
      text: plates ? plateText : formatChange(kg),
      detail: plates ? `${formatNumber(Math.abs(kg))} kg` : 'kg',
      label: `${formatNumber(Math.abs(kg))} kg ${kg > 0 ? 'more' : 'less'}`,
    })),
  };
}

/** Everything the live workout and "edit a past workout" have in common. */
export function useSessionEditor(detail: SessionDetail | null | undefined, onSetDone?: () => void) {
  const { sessions, grips, exercises: exerciseRepository, settings: settingsRepository } = useRepositories();
  const [dialog, setDialog] = useState<EditorDialog | null>(null);
  const [needsReps, setNeedsReps] = useState<string | null>(null);
  const [openGrips, setOpenGrips] = useState<string | null>(null);
  /** Finished exercises I opened again. */
  const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(new Set());
  const [current, setCurrent] = useState<{ entryId: string | null; setId: string | null }>({ entryId: null, setId: null });

  // Changes are on screen at once, before the database has saved them ("optimistic UI").
  const [changed, setChanged] = useState<Record<string, Partial<SetEntry>>>({});
  const save = async (setId: string, changes: Partial<SetEntry>, write: () => Promise<void>) => {
    setChanged((old) => ({ ...old, [setId]: { ...old[setId], ...changes } }));
    try {
      await write();
    } catch {
      // Show what is really stored again, and say so.
      setChanged(({ [setId]: _undone, ...rest }) => rest);
      setDialog({ type: 'notSaved' });
    }
  };

  const exercises = (detail?.exercises ?? []).map((item) => ({
    ...item,
    sets: item.sets.map((set) => ({ ...set, ...changed[set.id] })),
  }));
  const exerciseIds = exercises.map((item) => item.entry.exerciseId);
  const startedAt = detail?.session.startedAt ?? 0;
  const lastTimes = useLiveQuery(
    async () =>
      new Map<string, LastTime[]>(
        await Promise.all(exerciseIds.map(async (id) => [id, await sessions.getLastTimes(id, startedAt)] as const)),
      ),
    [sessions, exerciseIds.join(), startedAt],
  );
  const allGrips = useLiveQuery(() => grips.getAll(), [grips]);

  const settings = useLiveQuery(() => settingsRepository.get(), [settingsRepository]);

  const isLive = detail?.session.status === 'active';
  /** One exercise at a time. Only while training: a past workout always shows the list. */
  const focus = isLive && (settings?.focusWorkout ?? false);
  const chosen = exercises.flatMap((item) => item.sets).find((set) => set.id === current.setId)?.id;
  const open = exercises.map((item) => ({ entryId: item.entry.id, sets: item.sets }));
  const currentSetId = chosen ?? (isLive ? nextOpenSet(open, current.entryId) : null);

  const cards: ExerciseCardData[] = exercises.map(({ entry, exercise, grip, sets }) => {
    const history = lastTimes?.get(exercise.id) ?? [];
    const previous = history.find((last) => last.gripId === entry.gripId)?.sets ?? [];
    const inWorkout = exercises.filter((other) => other.exercise.id === exercise.id).map((other) => other.entry.gripId);

    const options = (exercise.gripIds ?? []).flatMap((gripId): GripOption[] => {
      const option = allGrips?.find((item) => item.id === gripId);
      if (!option) return [];
      const selected = gripId === entry.gripId;
      const last = maxWeight(history.find((item) => item.gripId === gripId)?.sets ?? []);
      const disabled = !selected && inWorkout.includes(gripId);
      return [
        {
          ...option,
          selected,
          disabled,
          last: disabled ? 'In this workout' : last > 0 ? `${formatNumber(last)} kg` : '–',
        },
      ];
    });

    const isCardio = exercise.equipment === 'Cardio';
    const finished = sets.length > 0 && sets.every((set) => set.completed);
    const planned =
      isLive && settings?.mohanadIncrease && canIncrease(exercise) ? mohanadIncrease(previous, stepOf(exercise)) : null;

    return {
      entryId: entry.id,
      exerciseId: exercise.id,
      name: exercise.name,
      subtitle: describeExercise(exercise),
      iconId: exercise.iconId,
      setupNote: exercise.setupNote,
      note: entry.note ?? '',
      isCardio,
      grip:
        hasGripChoice(exercise) && grip
          ? { name: grip.name, iconId: grip.iconId, open: openGrips === entry.id, options }
          : null,
      canAddGrip: exercise.equipment === 'Cable',
      plate: isCardio ? null : plateData(exercise),
      increase: planned && describeIncrease(planned),
      finished,
      folded: finished && isLive && !focus && !unfolded.has(entry.id),
      summary: doneSummary(sets, isCardio),
      sets: sets.map((set, index) => {
        const last = previous[index];
        return {
          id: set.id,
          number: index + 1,
          hint: last ? `Last: ${formatLastSet(last, exercise.equipment)}` : 'No set to compare with yet',
          weightKg: set.weightKg,
          reps: set.reps,
          completed: set.completed,
          isPR: set.completed && set.isPR,
          needsReps: set.id === needsReps && !canComplete(set),
          isCurrent: set.id === currentSetId,
        };
      }),
    };
  });

  const dialogCard = dialog && 'entryId' in dialog ? cards.find((card) => card.entryId === dialog.entryId) : undefined;
  const loggedSets = dialogCard?.sets.filter((set) => set.completed).length ?? 0;
  const close = () => setDialog(null);
  const setWeight = (setId: string, weightKg: number | null) =>
    void save(setId, { weightKg }, () => sessions.updateSet(setId, { weightKg }));
  const setReps = (setId: string, reps: number | null) =>
    void save(setId, { reps }, () => sessions.updateSet(setId, { reps }));

  return {
    cards,
    exerciseIds,
    dialog,
    dialogCard,
    loggedSetsText: plural(loggedSets, 'logged set'),
    /** Changes whenever cards or rows move, so the views know when to glide. */
    layoutKey: [
      currentSetId,
      openGrips,
      ...cards.map((card) => `${card.entryId}${card.sets.length}${card.plate?.ask}${card.folded}`),
    ].join(),
    isLive,
    focus,
    toggleFocus: () => void settingsRepository.setFocusWorkout(!focus),
    /** The exercise with the set I'm on. */
    currentEntryId: cards.find((card) => card.sets.some((set) => set.isCurrent))?.entryId ?? null,
    unfold: (entryId: string) => setUnfolded((old) => new Set(old).add(entryId)),
    fold: (entryId: string) =>
      setUnfolded((old) => new Set([...old].filter((id) => id !== entryId))),
    open: setDialog,
    close,

    selectSet: (entryId: string, setId: string) => setCurrent({ entryId, setId }),
    setWeight,
    setReps,
    stepWeight: (set: SetRow, changeKg: number) => setWeight(set.id, stepWeight(set.weightKg, changeKg)),
    notSurePlate: DEFAULT_PLATE_KG,
    setPlate: async ({ entryId, sets }: ExerciseCardData, plateKg: number) => {
      close();
      try {
        await sessions.setPlate(entryId, plateKg);
        // The open sets can have a new weight now, so show what is stored.
        const ids = new Set(sets.map((set) => set.id));
        setChanged((old) => Object.fromEntries(Object.entries(old).filter(([id]) => !ids.has(id))));
      } catch {
        setDialog({ type: 'notSaved' });
      }
    },
    stepReps: (set: SetRow, direction: 1 | -1, isCardio: boolean) =>
      setReps(set.id, stepReps(set.reps, direction, isCardio)),
    /** A ticked set can't stay without reps when I leave the field. */
    leaveReps: (set: SetRow, isCardio: boolean) => {
      if (set.completed && set.reps === null && !isCardio) setReps(set.id, DEFAULT_REPS);
    },
    toggleSet: async (set: SetRow, { entryId, isCardio }: Pick<ExerciseCardData, 'entryId' | 'isCardio'>) => {
      if (set.completed) {
        await save(set.id, { completed: false }, () => sessions.setCompleted(set.id, false));
        return;
      }
      const values = completeValues(set, isCardio);
      if (!values) {
        setNeedsReps(set.id);
        return;
      }
      setCurrent({ entryId, setId: null });
      onSetDone?.();
      await save(set.id, { ...values, completed: true }, () => sessions.setCompleted(set.id, true, values));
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

    toggleGrips: (entryId: string) => setOpenGrips((old) => (old === entryId ? null : entryId)),
    chooseGrip: (entryId: string, gripId: string) => {
      setOpenGrips(null);
      void sessions.changeGrip(entryId, gripId);
    },
    gripAdded: (entryId: string, gripId: string) => {
      setOpenGrips(null);
      void sessions.changeGrip(entryId, gripId);
      close();
    },

    saveNote: (entryId: string, note: string) => {
      void sessions.setNote(entryId, note);
      close();
    },
    /** Saved with the exercise, so it shows in every workout from now on. */
    saveSetupNote: (exerciseId: string, note: string) => {
      void exerciseRepository.setSetupNote(exerciseId, note);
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
