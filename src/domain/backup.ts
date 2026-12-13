import { DAY_ICON_IDS, DAY_MUSCLES } from '../models/dayIcons';
import { BUILT_IN_GRIPS, GRIP_ICON_IDS, type Grip } from '../models/grips';
import { MACHINE_ICON_IDS } from '../models/machineIcons';
import {
  EQUIPMENT,
  MUSCLE_GROUPS,
  type BodyWeightEntry,
  type EarnedAward,
  type Exercise,
  type SessionExercise,
  type SetEntry,
  type Settings,
  type WorkoutSession,
  type WorkoutTemplate,
} from '../models/types';
import { withFirstGrip, withGrips } from './grips';
import { SCHEMA_VERSION } from './settings';

export interface BackupData {
  exercises: Exercise[];
  templates: WorkoutTemplate[];
  sessions: WorkoutSession[];
  sessionExercises: SessionExercise[];
  sets: SetEntry[];
  bodyWeight: BodyWeightEntry[];
  earnedAwards: EarnedAward[];
  /** My own grips. The built-in ones are part of the app. */
  grips: Grip[];
  settings: Settings;
}

export interface Backup {
  app: 'MRNY';
  schemaVersion: number;
  exportedAt: number;
  data: BackupData;
}

export function createBackup(data: BackupData, now: number): Backup {
  return { app: 'MRNY', schemaVersion: SCHEMA_VERSION, exportedAt: now, data };
}

export type BackupResult = { ok: true; backup: Backup } | { ok: false; error: string };

type Check = (value: unknown) => boolean;
type Shape<T> = { [K in keyof Required<T>]: Check };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text: Check = (value) => typeof value === 'string';
const id: Check = (value) => typeof value === 'string' && value.length > 0;
const flag: Check = (value) => typeof value === 'boolean';
const amount: Check = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const day: Check = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const optional = (check: Check): Check => (value) => value === undefined || check(value);
const nullable = (check: Check): Check => (value) => value === null || check(value);
const oneOf = (values: readonly string[]): Check => (value) => typeof value === 'string' && values.includes(value);
const listOf = (check: Check): Check => (value) => Array.isArray(value) && value.every(check);
const shaped = (shape: Record<string, Check>): Check => (value) =>
  isObject(value) && Object.entries(shape).every(([key, check]) => check(value[key]));

const exercise: Shape<Exercise> = {
  id,
  name: id,
  muscleGroup: oneOf(MUSCLE_GROUPS),
  equipment: oneOf(EQUIPMENT),
  iconId: oneOf(MACHINE_ICON_IDS),
  aliases: listOf(text),
  setupNote: optional(text),
  gripIds: optional(listOf(id)),
  plateKg: optional(amount),
  isCustom: flag,
  archived: flag,
};
const ownIcon = shaped({ muscles: listOf(oneOf(DAY_MUSCLES)), view: oneOf(['front', 'back']) });
const dayIcon: Check = (value) => oneOf(DAY_ICON_IDS)(value) || ownIcon(value);
const template: Shape<WorkoutTemplate> = { id, name: text, exerciseIds: listOf(id), icon: optional(dayIcon), createdAt: amount, updatedAt: amount };
const session: Shape<WorkoutSession> = {
  id,
  templateId: optional(id),
  name: text,
  startedAt: amount,
  endedAt: optional(amount),
  status: oneOf(['active', 'draft', 'finished']),
  rest: optional(shaped({ endsAt: amount, totalSeconds: amount })),
};
const sessionExercise: Shape<SessionExercise> = { id, sessionId: id, exerciseId: id, gripId: optional(id), order: amount, note: optional(text) };
const set: Shape<SetEntry> = {
  id,
  sessionExerciseId: id,
  order: amount,
  weightKg: nullable(amount),
  reps: nullable(amount),
  completed: flag,
  completedAt: optional(amount),
  isPR: flag,
};
const bodyWeight: Shape<BodyWeightEntry> = { id, date: day, weightKg: amount };
const award: Shape<EarnedAward> = { id, awardId: id, earnedAt: amount, sessionId: optional(id), seen: flag };
const grip: Shape<Grip> = { id, name: text, iconId: oneOf(GRIP_ICON_IDS) };
const settings: Shape<Settings> = {
  id: oneOf(['settings']),
  defaultRestSeconds: amount,
  weeklyGoal: amount,
  weeklyGoalHistory: listOf(shaped({ fromWeek: day, goal: amount })),
  lastBackupAt: optional(amount),
  backupLaterUntil: optional(amount),
  compactDays: optional(flag),
  focusWorkout: optional(flag),
  mohanadIncrease: optional(flag),
  nickname: optional(text),
  tourSeen: optional(flag),
  schemaVersion: amount,
  warningSeen: flag,
};

const LISTS: { key: Exclude<keyof BackupData, 'settings'>; label: string; check: Check }[] = [
  { key: 'exercises', label: 'exercises', check: shaped(exercise) },
  { key: 'templates', label: 'workout days', check: shaped(template) },
  { key: 'sessions', label: 'workouts', check: shaped(session) },
  { key: 'sessionExercises', label: 'workout exercises', check: shaped(sessionExercise) },
  { key: 'sets', label: 'sets', check: shaped(set) },
  { key: 'bodyWeight', label: 'body weights', check: shaped(bodyWeight) },
  { key: 'earnedAwards', label: 'awards', check: shaped(award) },
  { key: 'grips', label: 'grips', check: shaped(grip) },
];

/** Every link between rows must point to a row that is in the file. */
function findBrokenLink(data: BackupData): string | null {
  const ids = (rows: { id: string }[]) => new Set(rows.map((row) => row.id));
  const exercises = ids(data.exercises);
  const sessions = ids(data.sessions);
  const entries = ids(data.sessionExercises);
  if (!data.sessionExercises.every((row) => sessions.has(row.sessionId) && exercises.has(row.exerciseId))) {
    return 'A workout refers to an exercise that is missing.';
  }
  const grips = ids([...BUILT_IN_GRIPS, ...data.grips]);
  if (
    !data.sessionExercises.every((row) => !row.gripId || grips.has(row.gripId)) ||
    !data.exercises.every((row) => row.gripIds?.every((gripId) => grips.has(gripId)) ?? true)
  ) {
    return 'An exercise refers to a grip that is missing.';
  }
  if (!data.sets.every((row) => entries.has(row.sessionExerciseId))) return 'Some sets belong to a missing workout.';
  if (!data.templates.every((row) => row.exerciseIds.every((exerciseId) => exercises.has(exerciseId)))) {
    return 'A workout day refers to an exercise that is missing.';
  }
  if (data.sessions.filter((row) => row.status === 'active').length > 1) return 'It has more than one active workout.';
  if (new Set(data.bodyWeight.map((row) => row.date)).size !== data.bodyWeight.length) {
    return 'It has two body weights for one day.';
  }
  return null;
}

/** Backups from before version 2 know nothing about grips yet. */
function upgrade(backup: Backup): Backup {
  if (backup.schemaVersion >= 2) return backup;
  const { data } = backup;
  return {
    ...backup,
    schemaVersion: SCHEMA_VERSION,
    data: {
      ...data,
      exercises: data.exercises.map(withGrips),
      sessionExercises: data.sessionExercises.map(withFirstGrip),
      settings: { ...data.settings, schemaVersion: SCHEMA_VERSION },
    },
  };
}

/** Checks a file completely before anything on the phone is replaced. */
export function parseBackup(fileText: string): BackupResult {
  const fail = (error: string): BackupResult => ({ ok: false, error });
  let file: unknown;
  try {
    file = JSON.parse(fileText);
  } catch {
    return fail('This file is not a MRNY backup.');
  }
  if (!isObject(file) || file.app !== 'MRNY' || !amount(file.exportedAt) || !isObject(file.data)) {
    return fail('This file is not a MRNY backup.');
  }
  if (typeof file.schemaVersion !== 'number' || file.schemaVersion > SCHEMA_VERSION) {
    return fail('This backup comes from a newer version of MRNY. Update the app first.');
  }
  if (file.schemaVersion < 2) file.data.grips = [];
  for (const { key, label, check } of LISTS) {
    const rows = file.data[key];
    if (!Array.isArray(rows) || !rows.every(check)) return fail(`The ${label} in this backup are damaged.`);
    if (new Set(rows.map((row: { id: string }) => row.id)).size !== rows.length) {
      return fail(`The ${label} in this backup contain duplicates.`);
    }
  }
  if (!shaped(settings)(file.data.settings)) return fail('The settings in this backup are damaged.');

  // Every field was checked above, so this cast is safe.
  const backup = file as unknown as Backup;
  const broken = findBrokenLink(backup.data);
  return broken ? fail(broken) : { ok: true, backup: upgrade(backup) };
}
