import { evaluateAwards } from '../../domain/awards';
import type { Repositories } from '../repositories';

/**
 * Checks the whole history for new awards and saves them.
 * After Finish they are stored as unseen, so the celebration screen shows them.
 */
export async function refreshAwards(
  repos: Repositories,
  options: { celebrate: boolean; sessionId?: string },
): Promise<number> {
  const [history, settings, earned] = await Promise.all([
    repos.sessions.getHistory(),
    repos.settings.get(),
    repos.awards.getAll(),
  ]);
  const now = Date.now();
  const fresh = evaluateAwards({ history, goals: settings.weeklyGoalHistory, now }, earned);
  await repos.awards.add(
    fresh.map((award) => ({
      awardId: award.id,
      earnedAt: now,
      sessionId: options.sessionId,
      seen: !options.celebrate,
    })),
  );
  return fresh.length;
}
