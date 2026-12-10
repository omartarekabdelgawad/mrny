import type { BackupData } from '../../domain/backup';
import { defaultSettings } from '../../domain/settings';
import type { MrnyDb } from '../db';
import { SEED_EXERCISES } from '../seed/exercises';

export class BackupRepository {
  constructor(private readonly db: MrnyDb) {}

  readAll(): Promise<BackupData> {
    const { db } = this;
    return db.transaction('r', db.tables, async () => ({
      exercises: await db.exercises.toArray(),
      templates: await db.templates.toArray(),
      sessions: await db.sessions.toArray(),
      sessionExercises: await db.sessionExercises.toArray(),
      sets: await db.sets.toArray(),
      bodyWeight: await db.bodyWeight.toArray(),
      earnedAwards: await db.earnedAwards.toArray(),
      grips: await db.grips.toArray(),
      settings: (await db.settings.get('settings')) ?? defaultSettings(Date.now()),
    }));
  }

  /** One transaction: if anything fails, the old data stays untouched. */
  async replaceAll(data: BackupData): Promise<void> {
    const { db } = this;
    await db.transaction('rw', db.tables, async () => {
      await Promise.all(db.tables.map((table) => table.clear()));
      // A backup from an older version doesn't have the newest built-in exercises yet.
      const known = new Set(data.exercises.map((exercise) => exercise.id));
      await db.exercises.bulkAdd([...data.exercises, ...SEED_EXERCISES.filter((seed) => !known.has(seed.id))]);
      await db.grips.bulkAdd(data.grips);
      await db.templates.bulkAdd(data.templates);
      await db.sessions.bulkAdd(data.sessions);
      await db.sessionExercises.bulkAdd(data.sessionExercises);
      await db.sets.bulkAdd(data.sets);
      await db.bodyWeight.bulkAdd(data.bodyWeight);
      await db.earnedAwards.bulkAdd(data.earnedAwards);
      await db.settings.add(data.settings);
    });
  }
}
