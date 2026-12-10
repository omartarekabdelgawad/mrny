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
    grips: [{ id: 'g', name: 'Fat rope', iconId: 'rope' }],
    settings: defaultSettings(now),
  };
}

const parse = (data: unknown, extra = {}) =>
  parseBackup(JSON.stringify({ app: 'MRNY', schemaVersion: 2, exportedAt: now, data, ...extra }));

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

  it('still reads a backup from before grips existed', () => {
    const { grips: _grips, ...old } = makeData();
    const result = parse(
      {
        ...old,
        exercises: old.exercises.map(({ gripIds: _gripIds, ...exercise }) => exercise),
        sessionExercises: [{ id: 'e', sessionId: 's', exerciseId: 'seed-lat-pulldown', order: 0 }],
      },
      { schemaVersion: 1 },
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.backup.data.grips).toEqual([]);
    expect(result.backup.data.sessionExercises[0]?.gripId).toBe('wide-overhand');
    expect(result.backup.data.exercises).toEqual(SEED_EXERCISES);
  });

  it('rejects a grip that is not in the file', () => {
    const data = makeData();
    const sessionExercises = data.sessionExercises.map((entry) => ({ ...entry, gripId: 'unknown' }));
    expect(parse({ ...data, sessionExercises })).toMatchObject({ ok: false, error: expect.stringContaining('grip') });
  });

  it('rejects broken links and duplicates', () => {
    const data = makeData();
    expect(parse({ ...data, sessions: [] }).ok).toBe(false);
    expect(parse({ ...data, exercises: [] }).ok).toBe(false);
    expect(parse({ ...data, sets: [data.sets[0], data.sets[0]] }).ok).toBe(false);
  });
});
