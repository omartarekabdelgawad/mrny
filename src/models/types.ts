import type { DayIconChoice } from './dayIcons';
import type { Grip } from './grips';
import type { MachineIconId } from './machineIcons';

export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Cardio',
  'Other',
] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENT = [
  'Machine',
  'Plate-loaded',
  'Cable',
  'Barbell',
  'Dumbbell',
  'Kettlebell',
  'Bodyweight',
  'Cardio',
  'Other',
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  iconId: MachineIconId;
  /** Other names for search, e.g. Pec Deck → "pec fly". */
  aliases: string[];
  setupNote?: string;
  /** Cable grips to choose from. The first one is the default. */
  gripIds?: string[];
  /** The weight of one plate on this machine, or one step of a free weight. Missing = not asked or changed yet. */
  plateKg?: number;
  isCustom: boolean;
  archived: boolean;
}

/** A "workout day", e.g. "Chest & Triceps". */
export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseIds: string[];
  /** The icon I chose. Missing = automatic, see `guessDayIcon`. */
  icon?: DayIconChoice;
  createdAt: number;
  updatedAt: number;
}

export interface RestTimer {
  endsAt: number;
  totalSeconds: number;
}

/** All times are timestamps in milliseconds. */
export interface WorkoutSession {
  id: string;
  templateId?: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  /** A draft is a past workout that is still being filled in. It doesn't count anywhere yet. */
  status: 'active' | 'draft' | 'finished';
  /** Stored, not counted, so it survives iOS pausing or closing the app. */
  rest?: RestTimer;
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  exerciseId: string;
  /** History and PRs are kept per exercise + grip. */
  gripId?: string;
  order: number;
  note?: string;
}

export interface SetEntry {
  id: string;
  sessionExerciseId: string;
  order: number;
  /** null = not typed in yet (a new exercise starts with 4 empty sets). */
  weightKg: number | null;
  reps: number | null;
  completed: boolean;
  completedAt?: number;
  isPR: boolean;
}

export interface BodyWeightEntry {
  id: string;
  /** Local calendar day, "yyyy-MM-dd". One entry per day. */
  date: string;
  weightKg: number;
}

export interface WeeklyGoalChange {
  /** The first day of the week the goal starts to apply, "yyyy-MM-dd". Before 1.4.0 that was a Monday. */
  fromWeek: string;
  goal: number;
}

export interface Settings {
  id: 'settings';
  defaultRestSeconds: number;
  weeklyGoal: number;
  weeklyGoalHistory: WeeklyGoalChange[];
  lastBackupAt?: number;
  /** "Later" on the backup reminder: it stays away until then. */
  backupLaterUntil?: number;
  /** The workout shows one exercise at a time. */
  focusWorkout?: boolean;
  /** The start page shows the days as short rows instead of big cards. */
  compactDays?: boolean;
  /** The tour was shown, or skipped. */
  tourSeen?: boolean;
  /** Empty = skipped. Missing = not asked yet. */
  nickname?: string;
  /** Raise one more set every workout, see `mohanadIncrease`. Missing = off. */
  mohanadIncrease?: boolean;
  schemaVersion: number;
  warningSeen: boolean;
}

export interface EarnedAward {
  id: string;
  awardId: string;
  earnedAt: number;
  sessionId?: string;
  seen: boolean;
}

/** A session joined with its exercises and sets: what the domain functions work on. */
export interface SessionExerciseDetail {
  entry: SessionExercise;
  exercise: Exercise;
  grip?: Grip;
  sets: SetEntry[];
}

export interface SessionDetail {
  session: WorkoutSession;
  exercises: SessionExerciseDetail[];
}
