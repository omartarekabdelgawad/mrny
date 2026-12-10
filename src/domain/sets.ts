import type { SetEntry } from '../models/types';

export const EMPTY_SET_COUNT = 3;

export interface SetValues {
  weightKg: number | null;
  reps: number | null;
}

/** Same sets as last time, or 3 empty ones for an exercise without history. */
export function prefillSets(previous: SetEntry[]): SetValues[] {
  if (previous.length === 0) {
    return Array.from({ length: EMPTY_SET_COUNT }, () => ({ weightKg: null, reps: null }));
  }
  return previous.map(({ weightKg, reps }) => ({ weightKg, reps }));
}

/** Reads what was typed. Accepts "22,5" because some iPhone keypads have a comma. */
export function parseWeight(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  if (!text.trim() || !Number.isFinite(value) || value < 0 || value > 2000) return null;
  return Math.round(value * 100) / 100;
}

export function parseReps(text: string): number | null {
  return /^\d{1,4}$/.test(text.trim()) ? Number(text) : null;
}

/** A set can be ticked when it has at least one rep. An empty weight counts as body weight. */
export function canComplete(set: SetValues): boolean {
  return set.reps !== null && set.reps > 0;
}

/**
 * Finds the PRs of one exercise. `sessions` holds its sets per session, oldest first.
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
