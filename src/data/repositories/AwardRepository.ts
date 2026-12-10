import type { EarnedAward } from '../../models/types';
import type { MrnyDb } from '../db';

export class AwardRepository {
  constructor(private readonly db: MrnyDb) {}

  getAll(): Promise<EarnedAward[]> {
    return this.db.earnedAwards.toArray();
  }

  async add(awards: Omit<EarnedAward, 'id'>[]): Promise<void> {
    await this.db.transaction('rw', this.db.earnedAwards, async () => {
      const have = new Set((await this.getAll()).map((award) => award.awardId));
      const fresh = awards.filter((award) => !have.has(award.awardId));
      await this.db.earnedAwards.bulkAdd(fresh.map((award) => ({ ...award, id: crypto.randomUUID() })));
    });
  }

  async markSeen(id: string): Promise<void> {
    await this.db.earnedAwards.update(id, { seen: true });
  }
}
