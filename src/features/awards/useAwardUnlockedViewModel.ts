import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { AWARDS } from '../../domain/awards';
import { formatDay } from '../../domain/format';
import { praiseAward } from '../../domain/praise';
import type { EarnedAward } from '../../models/types';

/** Shows every award that wasn't celebrated yet, one at a time, then the summary. */
export function useAwardUnlockedViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const [queue, setQueue] = useState<{ awards: EarnedAward[]; totalEarned: number; nickname?: string } | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([repos.awards.getAll(), repos.settings.get()]).then(([all, { nickname }]) => {
      if (cancelled) return;
      const order = (award: EarnedAward) => AWARDS.findIndex((item) => item.id === award.awardId);
      const awards = all.filter((award) => !award.seen && order(award) >= 0).sort((a, b) => order(a) - order(b));
      if (awards.length) setQueue({ awards, totalEarned: all.length, nickname });
      else void navigate(`/summary/${id}`, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [repos, navigate, id]);

  const current = queue?.awards[index];
  const award = AWARDS.find((item) => item.id === current?.awardId);

  useEffect(() => {
    if (current) void repos.awards.markSeen(current.id);
  }, [repos, current]);

  if (!queue || !current || !award) return null;
  const isLast = index === queue.awards.length - 1;

  return {
    key: award.id,
    glyph: award.glyph,
    value: award.value,
    name: award.name,
    praise: praiseAward(award.id, queue.nickname),
    message: award.message,
    earned: `Earned ${formatDay(current.earnedAt, Date.now())} · ${queue.totalEarned} of ${AWARDS.length} awards`,
    position: queue.awards.length > 1 ? `${index + 1} of ${queue.awards.length}` : null,
    buttonLabel: isLast ? 'Nice!' : 'Next',
    next: () => {
      if (isLast) void navigate(`/summary/${id}`, { replace: true });
      else setIndex(index + 1);
    },
    seeAll: async () => {
      await Promise.all(queue.awards.map((item) => repos.awards.markSeen(item.id)));
      // "Back" on the Awards screen then leads to the summary.
      await navigate(`/summary/${id}`, { replace: true });
      void navigate('/awards');
    },
  };
}
