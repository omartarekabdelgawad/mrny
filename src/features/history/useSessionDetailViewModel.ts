import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { refreshAwards } from '../../data/services/refreshAwards';
import { describeExercise, formatDay, formatDuration, formatNumber, formatSet } from '../../domain/format';
import { exerciseVolume, sessionStats } from '../../domain/stats';

export function useSessionDetailViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack('/history');
  const detail = useLiveQuery(() => repos.sessions.getDetail(id), [repos, id]);
  const [confirming, setConfirming] = useState(false);
  const deleting = useRef(false);

  const missing = detail === null;
  useEffect(() => {
    if (missing && !deleting.current) void navigate('/history', { replace: true });
  }, [missing, navigate]);

  if (!detail) return null;
  const { session } = detail;
  const stats = sessionStats(detail);

  return {
    name: session.name,
    subtitle: `${formatDay(session.startedAt, Date.now())} · ${format(session.startedAt, 'HH:mm')}`,
    stats: [
      { label: 'Duration', value: formatDuration(stats.durationMs) },
      { label: 'Sets', value: String(stats.sets) },
      { label: 'Volume', value: formatNumber(Math.round(stats.volumeKg)), unit: 'kg' },
      { label: 'PRs', value: String(stats.prs) },
    ],
    exercises: detail.exercises.map(({ entry, exercise, grip, sets }) => ({
      id: entry.id,
      name: exercise.name,
      iconId: exercise.iconId,
      subtitle: describeExercise(exercise, grip),
      note: entry.note,
      /** "2,695 kg": kg × reps of its sets added up. Nothing for cardio, or without any kg. */
      volume: exerciseVolume(sets, exercise.equipment) > 0 ? `${formatNumber(Math.round(exerciseVolume(sets, exercise.equipment)))} kg` : null,
      sets: sets
        .filter((set) => set.completed)
        .map((set, index) => ({ id: set.id, number: index + 1, text: formatSet(set, exercise.equipment), isPR: set.isPR })),
    })),
    goBack,
    edit: () => void navigate(`/history/${id}/edit`),
    confirming,
    askDelete: () => setConfirming(true),
    cancelDelete: () => setConfirming(false),
    confirmDelete: async () => {
      deleting.current = true;
      await repos.sessions.remove(id);
      await refreshAwards(repos, { celebrate: false });
      goBack();
    },
  };
}
