import Dexie, { type Table } from 'dexie';
import { defaultSettings } from '../domain/settings';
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

    // Runs once, when the database is created on the first launch.
    this.on('populate', (transaction) => {
      void transaction.table('exercises').bulkAdd(SEED_EXERCISES);
      void transaction.table('settings').add(defaultSettings(Date.now()));
    });
  }
}
