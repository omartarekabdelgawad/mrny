import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { formatClock, formatDay, formatNumber } from '../../domain/format';
import { hasGripChoice } from '../../domain/grips';
import { praiseWorkout } from '../../domain/praise';
import { maxWeight } from '../../domain/sets';
import { exerciseVolume, sessionStats } from '../../domain/stats';
import { applyDiff, diffTemplate } from '../../domain/templateDiff';

export function useSummaryViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const [kept, setKept] = useState(false);
  const data = useLiveQuery(async () => {
    const [history, exercises, { nickname }] = await Promise.all([
      repos.sessions.getHistory(),
      repos.exercises.getAll(),
      repos.settings.get(),
    ]);
    const detail = history.find((item) => item.session.id === id) ?? null;
    const templateId = detail?.session.templateId;
    const template = templateId ? await repos.templates.get(templateId) : null;
    return { history, exercises, detail, template, nickname };
  }, [repos, id]);

  const missing = data?.detail === null;
  useEffect(() => {
    if (missing) void navigate('/', { replace: true });
  }, [missing, navigate]);

  if (!data?.detail) return null;
  const { detail, history, exercises, template, nickname } = data;
  const { session } = detail;
  const stats = sessionStats(detail);

  const prs = detail.exercises
    .filter((item) => item.sets.some((set) => set.isPR))
    .map(({ entry, exercise, grip, sets }) => {
      const before = history
        .filter((item) => item.session.startedAt < session.startedAt)
        .flatMap((item) => item.exercises)
        .filter((item) => item.entry.exerciseId === entry.exerciseId && item.entry.gripId === entry.gripId)
        .flatMap((item) => item.sets);
      return {
        id: entry.id,
        name: grip && hasGripChoice(exercise) ? `${exercise.name} · ${grip.name}` : exercise.name,
        iconId: exercise.iconId,
        was: `was ${formatNumber(maxWeight(before))} kg`,
        now: `${formatNumber(maxWeight(sets))} kg`,
      };
    });

  const nameOf = (exerciseId: string) => exercises.find((exercise) => exercise.id === exerciseId)?.name ?? '';
  const diff = template && diffTemplate(template.exerciseIds, detail.exercises.map((item) => item.entry.exerciseId));

  return {
    title: praiseWorkout(session.id, prs.length, nickname),
    subtitle: `${session.name} · ${formatDay(session.startedAt, Date.now())}`,
    stats: [
      { label: 'Duration', value: formatClock(stats.durationMs) },
      { label: 'Sets', value: String(stats.sets) },
      { label: 'Volume', value: formatNumber(Math.round(stats.volumeKg)), unit: 'kg' },
      { label: 'Exercises', value: String(stats.exercises) },
    ],
    /** Each exercise with its total kg, heaviest first. Cardio and exercises without any kg (like dips at body weight) are left out. */
    volumes: detail.exercises
      .map(({ entry, exercise, grip, sets }) => ({
        id: entry.id,
        name: grip && hasGripChoice(exercise) ? `${exercise.name} · ${grip.name}` : exercise.name,
        iconId: exercise.iconId,
        sets: sets.filter((set) => set.completed).length,
        kg: exerciseVolume(sets, exercise.equipment),
        cardio: exercise.equipment === 'Cardio',
      }))
      .filter((item) => item.kg > 0 && !item.cardio)
      .sort((a, b) => b.kg - a.kg)
      .map(({ id, name, iconId, sets, kg }) => ({
        id,
        name,
        iconId,
        sets: `${sets} ${sets === 1 ? 'set' : 'sets'}`,
        kg: `${formatNumber(Math.round(kg))} kg`,
      })),
    prTitle: `${prs.length} NEW ${prs.length === 1 ? 'PR' : 'PRS'}`,
    prs,
    templateChange:
      template && diff && !kept
        ? { day: template.name, added: diff.added.map(nameOf).join(', '), skipped: diff.skipped.map(nameOf).join(', ') }
        : null,
    keepTemplate: () => setKept(true),
    updateTemplate: () => {
      if (template && diff) void repos.templates.update(template.id, { exerciseIds: applyDiff(template.exerciseIds, diff) });
    },
    done: () => void navigate('/', { replace: true }),
  };
}
