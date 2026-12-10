import { describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '../data/seed/exercises';
import { createBackup, parseBackup, type BackupData } from './backup';
import { defaultSettings } from './settings';

const now = new Date('2026-12-10T12:00').getTime();

function makeData(): BackupData {
  return {
    exercises: [...SEED_EXERCISES],
    templates: [{ id: 't', name: 'Chest', exerciseIds: ['seed-bench-press'], createdAt: now, updatedAt: now }],
    sessions: [{ id: 's', name: 'Chest', startedAt: now, endedAt: now, status: 'finished' }],
    sessionExercises: [{ id: 'e', sessionId: 's', exerciseId: 'seed-bench-press', order: 0 }],
    sets: [{ id: 'x', sessionExerciseId: 'e', order: 0, weightKg: 22.5, reps: 8, completed: true, isPR: false }],
    bodyWeight: [{ id: 'b', date: '2026-12-10', weightKg: 78.4 }],
    earnedAwards: [{ id: 'a', awardId: 'workouts-1', earnedAt: now, seen: true }],
    settings: defaultSettings(now),
  };
}

const parse = (data: unknown, extra = {}) =>
  parseBackup(JSON.stringify({ app: 'MRNY', schemaVersion: 1, exportedAt: now, data, ...extra }));

describe('parseBackup', () => {
  it('reads back exactly what was exported', () => {
    const backup = createBackup(makeData(), now);
    expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
  });

  it('rejects other files', () => {
    expect(parseBackup('hello').ok).toBe(false);
    expect(parseBackup('[]').ok).toBe(false);
    expect(parseBackup('{"app":"Other"}').ok).toBe(false);
  });

  it('rejects a backup from a newer app version', () => {
    expect(parse(makeData(), { schemaVersion: 99 })).toMatchObject({ ok: false, error: expect.stringContaining('newer') });
  });

  it('rejects missing lists and wrong values', () => {
    const { sets: _sets, ...withoutSets } = makeData();
    expect(parse(withoutSets).ok).toBe(false);
    const data = makeData();
    expect(parse({ ...data, sets: [{ ...data.sets[0], reps: 'eight' }] }).ok).toBe(false);
    expect(parse({ ...data, settings: {} }).ok).toBe(false);
  });

  it('rejects broken links and duplicates', () => {
    const data = makeData();
    expect(parse({ ...data, sessions: [] }).ok).toBe(false);
    expect(parse({ ...data, exercises: [] }).ok).toBe(false);
    expect(parse({ ...data, sets: [data.sets[0], data.sets[0]] }).ok).toBe(false);
  });
});
