import { addMonths, addWeeks, startOfMonth } from 'date-fns';
import type { BodyWeightEntry, Equipment, MuscleGroup, SessionDetail, SetEntry } from '../models/types';
import { bestSet, maxWeight } from './sets';
import { dayKey, weekStart } from './weeks';

export interface SessionStats {
  durationMs: number;
  sets: number;
  volumeKg: number;
  exercises: number;
  /** Exercises (per grip) that got a new heaviest weight. */
  prs: number;
}

const completed = (sets: SetEntry[]) => sets.filter((set) => set.completed);

export function setVolume(set: SetEntry): number {
  return set.completed ? (set.weightKg ?? 0) * (set.reps ?? 0) : 0;
}

/**
 * Total kg of one exercise: kg × reps of every ticked set, added up.
 * Cardio has none: its second number is minutes, not reps.
 */
export function exerciseVolume(sets: SetEntry[], equipment: Equipment): number {
  return equipment === 'Cardio' ? 0 : sets.reduce((sum, set) => sum + setVolume(set), 0);
}

export function sessionStats({ session, exercises }: SessionDetail): SessionStats {
  const done = exercises.filter((item) => item.sets.some((set) => set.completed));
  const sets = done.flatMap((item) => completed(item.sets));
  return {
    durationMs: Math.max(0, (session.endedAt ?? session.startedAt) - session.startedAt),
    sets: sets.length,
    volumeKg: done.reduce((sum, item) => sum + exerciseVolume(item.sets, item.exercise.equipment), 0),
    // An exercise done with two grips has two entries, but is still one exercise.
    exercises: new Set(done.map((item) => item.entry.exerciseId)).size,
    prs: done.filter((item) => item.sets.some((set) => set.completed && set.isPR)).length,
  };
}

export function sessionsInWeek(history: SessionDetail[], date: number | Date): SessionDetail[] {
  const start = weekStart(date);
  const end = addWeeks(start, 1);
  return history.filter(({ session }) => session.startedAt >= start.getTime() && session.startedAt < end.getTime());
}

export interface WeekStats {
  workouts: number;
  sets: number;
  volumeKg: number;
  durationMs: number;
  muscles: { name: string; sets: number }[];
}

const MUSCLE_ROWS: { name: string; groups: MuscleGroup[]; always: boolean }[] = [
  { name: 'Chest', groups: ['Chest'], always: true },
  { name: 'Back', groups: ['Back'], always: true },
  { name: 'Shoulders', groups: ['Shoulders'], always: true },
  { name: 'Triceps', groups: ['Triceps'], always: true },
  { name: 'Biceps', groups: ['Biceps'], always: true },
  { name: 'Legs', groups: ['Quads', 'Hamstrings', 'Glutes', 'Calves'], always: true },
  { name: 'Core', groups: ['Core'], always: false },
  { name: 'Cardio', groups: ['Cardio'], always: false },
  { name: 'Other', groups: ['Other'], always: false },
];

export function weekStats(history: SessionDetail[], date: number | Date): WeekStats {
  const sessions = sessionsInWeek(history, date);
  const stats = sessions.map(sessionStats);
  const total = (key: 'sets' | 'volumeKg' | 'durationMs') => stats.reduce((sum, item) => sum + item[key], 0);

  const perGroup = new Map<MuscleGroup, number>();
  for (const { exercise, sets } of sessions.flatMap((item) => item.exercises)) {
    perGroup.set(exercise.muscleGroup, (perGroup.get(exercise.muscleGroup) ?? 0) + completed(sets).length);
  }
  const muscles = MUSCLE_ROWS.map((row) => ({
    name: row.name,
    always: row.always,
    sets: row.groups.reduce((sum, group) => sum + (perGroup.get(group) ?? 0), 0),
  }))
    .filter((row) => row.always || row.sets > 0)
    .map(({ name, sets }) => ({ name, sets }));

  return {
    workouts: sessions.length,
    sets: total('sets'),
    volumeKg: total('volumeKg'),
    durationMs: total('durationMs'),
    muscles,
  };
}

export const RANGES = ['1M', '3M', '6M', '1Y', 'All'] as const;
export type Range = (typeof RANGES)[number];
export const RANGE_MONTHS: Record<Range, number | null> = { '1M': 1, '3M': 3, '6M': 6, '1Y': 12, All: null };

export interface ExercisePoint {
  sessionId: string;
  date: number;
  maxKg: number;
  sets: SetEntry[];
  hasPR: boolean;
}

export interface ExerciseProgress {
  /** One point per session, oldest first. */
  points: ExercisePoint[];
  heaviestKg: number;
  /** Heaviest weight minus the first session's weight in this range. */
  changeKg: number;
  best?: SetEntry;
}

/** Only counts the sets with this grip. Exercises without grips pass undefined. */
export function exerciseProgress(
  history: SessionDetail[],
  { exerciseId, gripId }: { exerciseId: string; gripId?: string },
  range: Range,
  now: number,
): ExerciseProgress {
  const months = RANGE_MONTHS[range];
  const from = months === null ? -Infinity : addMonths(now, -months).getTime();
  const points: ExercisePoint[] = [];
  for (const { session, exercises } of history) {
    if (session.startedAt < from) continue;
    const sets = completed(
      exercises
        .filter(({ entry }) => entry.exerciseId === exerciseId && entry.gripId === gripId)
        .flatMap((item) => item.sets),
    );
    if (sets.length === 0) continue;
    points.push({
      sessionId: session.id,
      date: session.startedAt,
      maxKg: maxWeight(sets),
      sets,
      hasPR: sets.some((set) => set.isPR),
    });
  }
  const heaviestKg = points.reduce((max, point) => Math.max(max, point.maxKg), 0);
  return {
    points,
    heaviestKg,
    changeKg: heaviestKg - (points[0]?.maxKg ?? 0),
    best: bestSet(points.flatMap((point) => point.sets)),
  };
}

export interface BodyWeightSummary {
  latest?: BodyWeightEntry;
  /** Change since the last entry before this month, or since the first one in it. */
  monthChangeKg: number | null;
}

/** `entries` are sorted by date, oldest first. */
export function bodyWeightSummary(entries: BodyWeightEntry[], now: number): BodyWeightSummary {
  const latest = entries.at(-1);
  const monthStart = dayKey(startOfMonth(now));
  if (!latest || latest.date < monthStart) return { latest, monthChangeKg: null };
  const base = entries.findLast((entry) => entry.date < monthStart) ?? entries.find((entry) => entry.date >= monthStart);
  if (!base || base.id === latest.id) return { latest, monthChangeKg: null };
  return { latest, monthChangeKg: Math.round((latest.weightKg - base.weightKg) * 100) / 100 };
}
