import Dexie, { type Table } from 'dexie';
import { withFirstGrip, withGrips } from '../domain/grips';
import { defaultSettings, SCHEMA_VERSION } from '../domain/settings';
import type { Grip } from '../models/grips';
import type {
  BodyWeightEntry,
  EarnedAward,
  Exercise,
  SessionExercise,
  SetEntry,
  Settings,
  WorkoutSession,
  WorkoutTemplate,
} from '../models/types';
import { SEED_EXERCISES } from './seed/exercises';

/**
 * The IndexedDB database. A schema lists the primary key and the indexed fields only.
 * To change it later, add `this.version(2).stores(...).upgrade(...)` and keep version 1:
 * Dexie then migrates existing data instead of losing it.
 */
export class MrnyDb extends Dexie {
  exercises!: Table<Exercise, string>;
  templates!: Table<WorkoutTemplate, string>;
  sessions!: Table<WorkoutSession, string>;
  sessionExercises!: Table<SessionExercise, string>;
  sets!: Table<SetEntry, string>;
  bodyWeight!: Table<BodyWeightEntry, string>;
  earnedAwards!: Table<EarnedAward, string>;
  settings!: Table<Settings, 'settings'>;
  grips!: Table<Grip, string>;

  constructor(name = 'mrny') {
    super(name);
    this.version(1).stores({
      exercises: 'id',
      templates: 'id, createdAt',
      sessions: 'id, status, startedAt',
      sessionExercises: 'id, sessionId, exerciseId',
      sets: 'id, sessionExerciseId',
      bodyWeight: 'id, &date',
      earnedAwards: 'id, &awardId',
      settings: 'id',
    });

    // Version 2 adds cable grips. Dexie runs this once on a phone that still has version 1.
    this.version(2)
      .stores({ grips: 'id' })
      .upgrade(async (transaction) => {
        const exercises = transaction.table<Exercise, string>('exercises');
        const entries = transaction.table<SessionExercise, string>('sessionExercises');
        const stored = await exercises.toArray();
        const known = new Set(stored.map((exercise) => exercise.id));
        await exercises.bulkPut([...stored.map(withGrips), ...SEED_EXERCISES.filter((seed) => !known.has(seed.id))]);
        await entries.bulkPut((await entries.toArray()).map(withFirstGrip));
        await transaction.table('settings').toCollection().modify({ schemaVersion: SCHEMA_VERSION });
      });

    // Runs once, when the database is created on the first launch.
    this.on('populate', (transaction) => {
      void transaction.table('exercises').bulkAdd(SEED_EXERCISES);
      void transaction.table('settings').add(defaultSettings(Date.now()));
    });
  }
}
