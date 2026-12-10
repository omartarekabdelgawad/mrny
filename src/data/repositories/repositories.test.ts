import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup } from '../../domain/backup';
import { MrnyDb } from '../db';
import { refreshAwards } from '../services/refreshAwards';
import { createRepositories, type Repositories } from './index';

const BENCH = 'seed-bench-press';
const PEC = 'seed-pec-deck';
let repos: Repositories;

beforeEach(() => {
  repos = createRepositories(new MrnyDb(`test-${crypto.randomUUID()}`));
});

/** Logs a finished session with the given bench sets, `daysAgo` days ago. */
async function logBench(daysAgo: number, ...sets: [number, number][]): Promise<string> {
  const id = await repos.sessions.start({ name: 'Chest', exerciseIds: [BENCH] });
  const entryId = (await repos.sessions.getDetail(id))?.exercises[0]?.entry.id ?? '';
  for (const set of (await repos.sessions.getDetail(id))?.exercises[0]?.sets ?? []) await repos.sessions.removeSet(set.id);
  for (const [weightKg, reps] of sets) {
    await repos.sessions.addSet(entryId);
    const set = (await repos.sessions.getDetail(id))?.exercises[0]?.sets.at(-1);
    if (!set) throw new Error('set missing');
    await repos.sessions.updateSet(set.id, { weightKg, reps });
    await repos.sessions.setCompleted(set.id, true);
  }
  const startedAt = Date.now() - daysAgo * 86_400_000;
  await repos.sessions.finish(id, Date.now());
  await repos.sessions.updateInfo(id, { name: 'Chest', startedAt, endedAt: startedAt + 3_600_000 });
  return id;
}

const prFlags = async (id: string) =>
  (await repos.sessions.getDetail(id))?.exercises[0]?.sets.map((set) => set.isPR);

describe('first launch', () => {
  it('seeds exercises and settings', async () => {
    expect((await repos.exercises.getAll()).length).toBeGreaterThan(79);
    expect((await repos.settings.get()).weeklyGoal).toBe(4);
    expect(await repos.templates.getAll()).toEqual([]);
  });
});

describe('logging a workout', () => {
  it('starts with 4 empty sets, then pre-fills from last time', async () => {
    const first = await repos.sessions.start({ name: 'A', exerciseIds: [PEC] });
    expect((await repos.sessions.getDetail(first))?.exercises[0]?.sets).toHaveLength(4);
    await repos.sessions.remove(first);

    await logBench(3, [60, 10], [75, 8]);
    const next = await repos.sessions.start({ name: 'B', exerciseIds: [BENCH] });
    const sets = (await repos.sessions.getDetail(next))?.exercises[0]?.sets;
    expect(sets?.map((set) => [set.weightKg, set.reps, set.completed])).toEqual([
      [60, 10, false],
      [75, 8, false],
    ]);
  });

  it('logs a past workout as a draft that counts only after saving', async () => {
    await logBench(10, [60, 10], [75, 8]);
    await logBench(1, [90, 5]);
    const startedAt = Date.now() - 5 * 86_400_000;
    const id = await repos.sessions.logPast({ name: 'Forgot', exerciseIds: [BENCH, PEC], startedAt, endedAt: startedAt + 3_600_000 });

    // Filled in from the workout before that date, and ticked. No history: empty and not ticked.
    const detail = await repos.sessions.getDetail(id);
    expect(detail?.exercises[0]?.sets.map((set) => [set.weightKg, set.completed])).toEqual([[60, true], [75, true]]);
    expect(detail?.exercises[1]?.sets.some((set) => set.completed)).toBe(false);
    expect(await repos.sessions.getHistory()).toHaveLength(2);
    expect(await repos.sessions.getDrafts()).toHaveLength(1);
    expect(await repos.sessions.getActive()).toBeNull();

    await repos.sessions.finish(id, startedAt + 3_600_000);
    const history = await repos.sessions.getHistory();
    expect(history.map((item) => item.session.name)).toEqual(['Chest', 'Forgot', 'Chest']);
    expect(history[1]?.exercises).toHaveLength(1);
    expect(await repos.sessions.getDrafts()).toEqual([]);
  });

  it('never starts a second workout', async () => {
    const first = await repos.sessions.start({ name: 'A', exerciseIds: [] });
    expect(await repos.sessions.start({ name: 'B', exerciseIds: [] })).toBe(first);
  });

  it('drops unticked sets and untouched exercises on finish', async () => {
    const id = await repos.sessions.start({ name: 'A', exerciseIds: [BENCH, PEC] });
    const set = (await repos.sessions.getDetail(id))?.exercises[0]?.sets[0];
    await repos.sessions.updateSet(set?.id ?? '', { weightKg: 60, reps: 10 });
    await repos.sessions.setCompleted(set?.id ?? '', true);
    await repos.sessions.finish(id, Date.now());
    const detail = await repos.sessions.getDetail(id);
    expect(detail?.exercises).toHaveLength(1);
    expect(detail?.exercises[0]?.sets).toHaveLength(1);
    expect(await repos.sessions.getActive()).toBeNull();
  });
});

describe('PRs', () => {
  it('follow later edits and deletions', async () => {
    const first = await logBench(10, [60, 10]);
    const second = await logBench(5, [70, 8]);
    const third = await logBench(1, [72.5, 8]);
    expect(await prFlags(first)).toEqual([false]);
    expect(await prFlags(second)).toEqual([true]);
    expect(await prFlags(third)).toEqual([true]);

    const set = (await repos.sessions.getDetail(second))?.exercises[0]?.sets[0];
    await repos.sessions.updateSet(set?.id ?? '', { weightKg: 80 });
    expect(await prFlags(third)).toEqual([false]);

    await repos.sessions.remove(second);
    expect(await prFlags(third)).toEqual([true]);
  });
});

it('keeps one body weight per day', async () => {
  await repos.bodyWeight.log('2026-12-10', 78);
  await repos.bodyWeight.log('2026-12-10', 78.4);
  expect((await repos.bodyWeight.getAll()).map((entry) => entry.weightKg)).toEqual([78.4]);
});

it('gives awards once and restores everything from a backup', async () => {
  const id = await logBench(1, [100, 5]);
  expect(await refreshAwards(repos, { celebrate: true, sessionId: id })).toBeGreaterThan(0);
  expect(await refreshAwards(repos, { celebrate: true, sessionId: id })).toBe(0);

  const data = await repos.backup.readAll();
  const parsed = parseBackup(JSON.stringify(createBackup(data, Date.now())));
  if (!parsed.ok) throw new Error(parsed.error);

  const otherPhone = createRepositories(new MrnyDb(`test-${crypto.randomUUID()}`));
  await otherPhone.backup.replaceAll(parsed.backup.data);
  expect(await otherPhone.backup.readAll()).toEqual(JSON.parse(JSON.stringify(data)));
});
