import { format, isSameYear } from 'date-fns';
import type { Grip } from '../models/grips';
import type { Equipment, Exercise } from '../models/types';
import { hasGripChoice } from './grips';

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const formatNumber = (value: number) => numberFormat.format(value);

/** 42:18, or 1:05:09 from one hour on. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}

/** 46 min, or 2h 27m. */
export function formatDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** Thu 10 Dec, with the year when it isn't this year. */
export function formatDay(date: number | Date, now: number): string {
  return format(date, isSameYear(date, now) ? 'EEE d MMM' : 'EEE d MMM yyyy');
}

export function formatShortDay(date: number | Date, now: number): string {
  return format(date, isSameYear(date, now) ? 'd MMM' : 'd MMM yyyy');
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

/** "+7.5" or "−0.8", with a real minus sign. */
export function formatChange(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '±';
  return `${sign}${formatNumber(Math.abs(value))}`;
}

/** "80 × 8", "BW × 12" without added weight, "20 min" for cardio. */
export function formatSet(set: { weightKg: number | null; reps: number | null }, equipment: Equipment): string {
  const reps = set.reps ?? 0;
  if (equipment === 'Cardio') return set.weightKg ? `${formatNumber(set.weightKg)} × ${reps} min` : `${reps} min`;
  return `${set.weightKg ? formatNumber(set.weightKg) : 'BW'} × ${reps}`;
}

/** The longer version for the hint: "40 kg × 12" or "Body weight × 12". */
export function formatLastSet(set: { weightKg: number | null; reps: number | null }, equipment: Equipment): string {
  if (equipment === 'Cardio') return formatSet(set, equipment);
  return `${set.weightKg ? `${formatNumber(set.weightKg)} kg` : 'Body weight'} × ${set.reps ?? 0}`;
}

/** "Cable · Back", plus the grip if there was something to choose. */
export function describeExercise(exercise: Exercise, grip?: Grip): string {
  if (exercise.equipment === 'Cardio' && exercise.muscleGroup === 'Cardio') return 'Cardio';
  const text = `${exercise.equipment} · ${exercise.muscleGroup}`;
  return grip && hasGripChoice(exercise) ? `${text} · ${grip.name}` : text;
}
