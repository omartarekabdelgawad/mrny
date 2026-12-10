import type { BackupData } from '../../domain/backup';
import { defaultSettings } from '../../domain/settings';
import type { MrnyDb } from '../db';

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
      settings: (await db.settings.get('settings')) ?? defaultSettings(Date.now()),
    }));
  }

  /** One transaction: if anything fails, the old data stays untouched. */
  async replaceAll(data: BackupData): Promise<void> {
    const { db } = this;
    await db.transaction('rw', db.tables, async () => {
      await Promise.all(db.tables.map((table) => table.clear()));
      await db.exercises.bulkAdd(data.exercises);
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
