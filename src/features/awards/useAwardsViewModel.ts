import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { awardProgress, AWARDS, type AwardGroup } from '../../domain/awards';
import { formatDay, formatNumber, formatShortDay, plural } from '../../domain/format';
import { computeStreak } from '../../domain/streak';

const GROUPS: { group: AwardGroup; label: string }[] = [
  { group: 'Streaks', label: 'Streaks · weekly goal hit in a row' },
  { group: 'Workouts', label: 'Workouts' },
  { group: 'Volume', label: 'Volume · total weight lifted' },
  { group: 'PRs', label: 'Personal records' },
  { group: 'Strength', label: 'Strength' },
  { group: 'Fun', label: 'Fun' },
];

export function useAwardsViewModel() {
  const repos = useRepositories();
  const goBack = useGoBack('/');
  const [openId, setOpenId] = useState<string | null>(null);
  const data = useLiveQuery(async () => {
    const [history, settings, earned] = await Promise.all([
      repos.sessions.getHistory(),
      repos.settings.get(),
      repos.awards.getAll(),
    ]);
    return { history, settings, earned };
  }, [repos]);

  if (!data) return null;
  const now = Date.now();
  const goals = data.settings.weeklyGoalHistory;
  const streak = computeStreak(data.history.map((item) => item.session.startedAt), goals, now);
  const progress = awardProgress({ history: data.history, goals, now });
  const earnedAt = new Map(data.earned.map((award) => [award.awardId, award.earnedAt]));

  const badges = AWARDS.map((award) => {
    const date = earnedAt.get(award.id);
    const { current, target, fraction } = progress.get(award.id) ?? { current: 0, target: award.target, fraction: 0 };
    const unit = award.unit ? ` ${award.unit}` : '';
    return {
      id: award.id,
      group: award.group,
      glyph: award.glyph,
      name: award.name,
      value: award.value,
      howTo: award.howTo,
      earned: date !== undefined,
      earnedOn: date === undefined ? '' : formatShortDay(date, now),
      earnedLong: date === undefined ? '' : `Earned ${formatDay(date, now)}`,
      progress: `${formatNumber(current)} of ${formatNumber(target)}${unit}`,
      percent: fraction * 100,
      open: () => setOpenId(award.id),
    };
  });

  return {
    goBack,
    count: `${badges.filter((badge) => badge.earned).length} of ${AWARDS.length} earned`,
    currentStreak: plural(streak.current, 'week'),
    bestStreak: plural(streak.best, 'week'),
    groups: GROUPS.map(({ group, label }) => ({ label, badges: badges.filter((badge) => badge.group === group) })),
    opened: badges.find((badge) => badge.id === openId),
    close: () => setOpenId(null),
  };
}
