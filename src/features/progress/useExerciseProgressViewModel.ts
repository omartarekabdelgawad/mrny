import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { dateTicks, weightTicks } from '../../domain/chart';
import { describeExercise, formatChange, formatDay, formatNumber, formatSet } from '../../domain/format';
import { exerciseProgress, RANGES, type Range } from '../../domain/stats';

const RANGE_TEXT: Record<Range, string> = {
  '1M': 'in 1 month',
  '3M': 'in 3 months',
  '6M': 'in 6 months',
  '1Y': 'in 1 year',
  All: 'since you started',
};

export function useExerciseProgressViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/exercises');
  const [range, setRange] = useState<Range>('3M');
  const data = useLiveQuery(async () => {
    const [exercise, history] = await Promise.all([repos.exercises.get(id), repos.sessions.getHistory()]);
    return { exercise, history };
  }, [repos, id]);

  const [chosenGrip, setChosenGrip] = useState<string | null>(null);

  const missing = data?.exercise === null;
  useEffect(() => {
    if (missing) void navigate('/exercises', { replace: true });
  }, [missing, navigate]);

  if (!data?.exercise) return null;
  const { exercise, history } = data;
  const now = Date.now();

  // Only grips with logged sets. The last used one is shown first.
  const logged = history.flatMap((item) => item.exercises).filter((item) => item.entry.exerciseId === id);
  const grips = [...new Map(logged.map((item) => [item.entry.gripId, item.grip])).values()].filter((item) => item !== undefined);
  const grip = grips.find((item) => item.id === chosenGrip) ?? logged.at(-1)?.grip;
  const progress = exerciseProgress(history, { exerciseId: id, gripId: grip?.id }, range, now);
  const points = progress.points.map((point) => ({ at: point.date, value: point.maxKg }));
  const first = points[0];
  const last = points.at(-1);
  const weights = weightTicks(points.length ? points.map((point) => point.value) : [0]);

  return {
    name: exercise.name,
    iconId: exercise.iconId,
    subtitle: describeExercise(exercise),
    grips: grips.length > 1 && grip ? { names: grips.map((item) => item.name), selected: grip.name } : null,
    chooseGrip: (name: string) => setChosenGrip(grips.find((item) => item.name === name)?.id ?? null),
    setupNote: exercise.setupNote,
    goBack,
    edit: () => void navigate(`/exercises/${id}/edit`),
    ranges: RANGES,
    range,
    setRange,
    isEmpty: points.length === 0,
    emptyText: range === 'All' ? 'Log this exercise in a workout to see your progress.' : 'No sessions in this period. Try a longer one.',
    /** Body-weight and cardio exercises have no weight to draw. */
    heaviest: progress.heaviestKg > 0 ? formatNumber(progress.heaviestKg) : null,
    change: points.length > 1 ? `${formatChange(progress.changeKg)} kg ${RANGE_TEXT[range]}` : 'First session in this period',
    chart:
      first && last && progress.heaviestKg > 0
        ? {
            points,
            min: weights[0],
            max: weights[2],
            axes: { weights, dates: dateTicks(first.at, last.at) },
            label: `Heaviest weight per session, from ${first.value} to ${last.value} kilograms`,
          }
        : null,
    stats: [
      { label: 'Sessions', value: String(points.length) },
      { label: 'Best set', value: progress.best ? formatSet(progress.best, exercise.equipment) : '–' },
    ],
    sessions: progress.points
      .map((point) => ({
        id: point.sessionId,
        date: formatDay(point.date, now),
        sets: point.sets.map((set) => formatSet(set, exercise.equipment)).join(' · '),
        hasPR: point.hasPR,
      }))
      .reverse(),
    openSession: (sessionId: string) => void navigate(`/history/${sessionId}`),
  };
}
