import { addDays, addWeeks, format, isSameMonth } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { formatChange, formatDuration, formatNumber } from '../../domain/format';
import { bodyWeightSummary, weekStats } from '../../domain/stats';
import { dayKey, fromDayKey, weekStart } from '../../domain/weeks';

/** Entries shown in the small body weight line. */
const CHART_ENTRIES = 30;

function weekLabel(firstDay: Date): string {
  const lastDay = addDays(firstDay, 6);
  return isSameMonth(firstDay, lastDay)
    ? `${format(firstDay, 'd')} – ${format(lastDay, 'd MMM')}`
    : `${format(firstDay, 'd MMM')} – ${format(lastDay, 'd MMM')}`;
}

export function useProgressViewModel() {
  const repos = useRepositories();
  const now = useNow();
  const data = useLiveQuery(async () => {
    const [history, weights] = await Promise.all([repos.sessions.getHistory(), repos.bodyWeight.getAll()]);
    return { history, weights };
  }, [repos]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [logging, setLogging] = useState(false);
  const [draft, setDraft] = useState<number | null>(null);

  if (!data) return null;
  const { history, weights } = data;
  const firstDay = addWeeks(weekStart(now), weekOffset);
  const stats = weekStats(history, firstDay);
  const mostSets = Math.max(1, ...stats.muscles.map((muscle) => muscle.sets));

  const { latest, monthChangeKg } = bodyWeightSummary(weights, now);
  const recent = weights.slice(-CHART_ENTRIES).map((entry) => ({ at: fromDayKey(entry.date).getTime(), value: entry.weightKg }));
  const values = recent.map((point) => point.value);

  return {
    week: {
      title: weekOffset === 0 ? 'This week' : weekOffset === -1 ? 'Last week' : `${-weekOffset} weeks ago`,
      dates: weekLabel(firstDay),
      previous: () => setWeekOffset((offset) => offset - 1),
      next: weekOffset < 0 ? () => setWeekOffset((offset) => offset + 1) : undefined,
    },
    stats: [
      { label: 'Workouts', value: String(stats.workouts) },
      { label: 'Sets', value: String(stats.sets) },
      { label: 'Volume', value: formatNumber(Math.round(stats.volumeKg)), unit: 'kg' },
      { label: 'Time', value: formatDuration(stats.durationMs) },
    ],
    totalSets: `${stats.sets} total`,
    muscles: stats.muscles.map((muscle) => ({ ...muscle, percent: (muscle.sets / mostSets) * 100 })),
    bodyWeight: {
      latest: latest ? formatNumber(latest.weightKg) : null,
      change: monthChangeKg === null ? null : `${formatChange(monthChangeKg)} kg this month`,
      chart:
        recent.length > 1
          ? {
              points: recent,
              min: Math.min(...values) - 0.2,
              max: Math.max(...values) + 0.2,
              label: `Body weight from ${values[0]} to ${values.at(-1)} kilograms`,
            }
          : null,
    },
    log: {
      open: logging,
      value: draft,
      canSave: draft !== null && draft > 0,
      setValue: setDraft,
      start: () => {
        setDraft(latest?.weightKg ?? null);
        setLogging(true);
      },
      cancel: () => setLogging(false),
      save: async () => {
        if (draft) await repos.bodyWeight.log(dayKey(Date.now()), draft);
        setLogging(false);
      },
    },
  };
}
