import type { SetEntry } from '../models/types';

export const EMPTY_SET_COUNT = 4;
/** Saved when a set is ticked without typing its reps. */
export const DEFAULT_REPS = 12;
const MAX_WEIGHT = 2000;
const MAX_REPS = 9999;

export interface SetValues {
  weightKg: number | null;
  reps: number | null;
}

/** Same sets as last time, or 4 empty ones for an exercise without history. */
export function prefillSets(previous: SetEntry[]): SetValues[] {
  if (previous.length === 0) {
    return Array.from({ length: EMPTY_SET_COUNT }, () => ({ weightKg: null, reps: null }));
  }
  return previous.map(({ weightKg, reps }) => ({ weightKg, reps }));
}

/** Reads what was typed. Accepts "22,5" because some iPhone keypads have a comma. */
export function parseWeight(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  if (!text.trim() || !Number.isFinite(value) || value < 0 || value > MAX_WEIGHT) return null;
  return Math.round(value * 100) / 100;
}

export function parseReps(text: string): number | null {
  return /^\d{1,4}$/.test(text.trim()) ? Number(text) : null;
}

/** A set can be ticked when it has at least one rep. An empty weight counts as body weight. */
export function canComplete(set: SetValues): boolean {
  return set.reps !== null && set.reps > 0;
}

/** The numbers to save when a set is ticked, or null when something is still missing. */
export function completeValues({ weightKg, reps }: SetValues, isCardio: boolean): SetValues | null {
  // In cardio the field means minutes, and 12 minutes would be a made-up number.
  const values = { weightKg: weightKg ?? 0, reps: reps ?? (isCardio ? null : DEFAULT_REPS) };
  return canComplete(values) ? values : null;
}

/** What the plate buttons do. An empty field counts from 0 kg. */
export function stepWeight(value: number | null, changeKg: number): number {
  const next = (value ?? 0) + changeKg;
  return Math.min(MAX_WEIGHT, Math.max(0, Math.round(next * 100) / 100));
}

/** An empty field counts from the 12 that would be saved, or from 0 minutes. */
export function stepReps(value: number | null, direction: 1 | -1, isCardio: boolean): number {
  return Math.min(MAX_REPS, Math.max(1, (value ?? (isCardio ? 0 : DEFAULT_REPS)) + direction));
}

interface OpenSets {
  entryId: string;
  sets: { id: string; completed: boolean }[];
}

/** The set to do next: the first open one of the exercise I'm on, otherwise of the whole workout. */
export function nextOpenSet(exercises: OpenSets[], entryId: string | null): string | null {
  const current = exercises.filter((exercise) => exercise.entryId === entryId);
  return [...current, ...exercises].flatMap((exercise) => exercise.sets).find((set) => !set.completed)?.id ?? null;
}

/**
 * Finds the PRs of one exercise + grip. `sessions` holds its sets per session, oldest first.
 * A PR must beat the heaviest completed set so far. The first session only sets the baseline.
 */
export function findPRs(sessions: SetEntry[][]): Set<string> {
  const prs = new Set<string>();
  let heaviest = 0;
  sessions.forEach((sets) => {
    const baseline = heaviest;
    for (const set of [...sets].sort((a, b) => a.order - b.order)) {
      if (!set.completed || set.weightKg === null || set.weightKg <= heaviest) continue;
      heaviest = set.weightKg;
      if (baseline > 0) prs.add(set.id);
    }
  });
  return prs;
}

export function maxWeight(sets: SetEntry[]): number {
  return sets.reduce((max, set) => (set.completed ? Math.max(max, set.weightKg ?? 0) : max), 0);
}

/** Heaviest set; with equal weight, the one with more reps. */
export function bestSet(sets: SetEntry[]): SetEntry | undefined {
  return sets
    .filter((set) => set.completed)
    .sort((a, b) => (b.weightKg ?? 0) - (a.weightKg ?? 0) || (b.reps ?? 0) - (a.reps ?? 0))[0];
}

/** One line for a finished exercise: "4 sets · best 80 kg", "3 sets · best 12 reps" or "1 set · 20 min". */
export function doneSummary(sets: SetEntry[], isCardio: boolean): string {
  const done = sets.filter((set) => set.completed);
  const count = `${done.length} ${done.length === 1 ? 'set' : 'sets'}`;
  if (isCardio) return `${count} · ${done.reduce((total, set) => total + (set.reps ?? 0), 0)} min`;
  const heaviest = maxWeight(done);
  if (heaviest > 0) return `${count} · best ${String(Math.round(heaviest * 100) / 100)} kg`;
  return `${count} · best ${Math.max(0, ...done.map((set) => set.reps ?? 0))} reps`;
}
