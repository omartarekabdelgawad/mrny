import type { BodyWeightEntry } from '../../models/types';
import type { MrnyDb } from '../db';

export class BodyWeightRepository {
  constructor(private readonly db: MrnyDb) {}

  /** Sorted by date, oldest first. */
  getAll(): Promise<BodyWeightEntry[]> {
    return this.db.bodyWeight.orderBy('date').toArray();
  }

  /** One entry per day: logging again on the same day replaces it. */
  async log(date: string, weightKg: number): Promise<void> {
    await this.db.transaction('rw', this.db.bodyWeight, async () => {
      const existing = await this.db.bodyWeight.where('date').equals(date).first();
      await this.db.bodyWeight.put({ id: existing?.id ?? crypto.randomUUID(), date, weightKg });
    });
  }
}
