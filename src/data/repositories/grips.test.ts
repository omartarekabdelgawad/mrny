import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultSettings } from '../../domain/settings';
import { MrnyDb } from '../db';
import { createRepositories, type Repositories } from './index';

const LAT = 'seed-lat-pulldown';
const DAY = 86_400_000;
let repos: Repositories;

beforeEach(() => {
  repos = createRepositories(new MrnyDb(`test-${crypto.randomUUID()}`));
});

const cards = async (id: string) => (await repos.sessions.getDetail(id))?.exercises ?? [];

/** Logs one finished pulldown workout with a single set. */
async function logLat(daysAgo: number, gripId: string, weightKg: number): Promise<string> {
  const id = await repos.sessions.start({ name: 'Back', exerciseIds: [LAT] });
  const entryId = (await cards(id))[0]?.entry.id ?? '';
  await repos.sessions.changeGrip(entryId, gripId);
  const set = (await cards(id))[0]?.sets[0];
  await repos.sessions.setCompleted(set?.id ?? '', true, { weightKg, reps: 10 });
  await repos.sessions.finish(id, Date.now());
  const startedAt = Date.now() - daysAgo * DAY;
  await repos.sessions.updateInfo(id, { name: 'Back', startedAt, endedAt: startedAt + 1000 });
  return id;
}

const isPR = async (id: string) => (await cards(id))[0]?.sets[0]?.isPR;

describe('history per grip', () => {
  it('keeps the PRs of two grips apart', async () => {
    await logLat(9, 'wide-overhand', 60);
    const firstClose = await logLat(8, 'close-neutral', 80);
    const wide = await logLat(7, 'wide-overhand', 65);
    const close = await logLat(6, 'close-neutral', 75);
    expect(await isPR(firstClose)).toBe(false); // the first time is only the baseline
    expect(await isPR(wide)).toBe(true); // beats 60, although close was already at 80
    expect(await isPR(close)).toBe(false);
  });

  it('selects the last used grip and fills in its numbers', async () => {
    await logLat(9, 'wide-overhand', 60);
    await logLat(8, 'rope', 35);
    const id = await repos.sessions.start({ name: 'Back', exerciseIds: [LAT] });
    const [card] = await cards(id);
    expect(card?.grip?.name).toBe('Rope');
    expect(card?.sets.map((set) => set.weightKg)).toEqual([35]);

    await repos.sessions.changeGrip(card?.entry.id ?? '', 'wide-overhand');
    expect((await cards(id))[0]?.sets.map((set) => set.weightKg)).toEqual([60]);
  });
});

describe('changing the grip', () => {
  it('keeps ticked sets and gives the new grip its own card', async () => {
    const id = await repos.sessions.start({ name: 'Back', exerciseIds: [LAT, 'seed-deadlift'] });
    const [card] = await cards(id);
    await repos.sessions.setCompleted(card?.sets[0]?.id ?? '', true, { weightKg: 60, reps: 10 });
    await repos.sessions.changeGrip(card?.entry.id ?? '', 'underhand');

    const after = await cards(id);
    expect(after.map((item) => [item.exercise.name, item.grip?.id, item.sets.length])).toEqual([
      ['Lat Pulldown', 'wide-overhand', 1],
      ['Lat Pulldown', 'underhand', 4],
      ['Deadlift', undefined, 4],
    ]);

    // A grip that already has a card can't be chosen again.
    await repos.sessions.changeGrip(after[1]?.entry.id ?? '', 'wide-overhand');
    expect(await cards(id)).toHaveLength(3);
  });

  it('corrects the grip of a past workout without losing sets', async () => {
    await logLat(9, 'close-neutral', 60);
    const id = await logLat(5, 'wide-overhand', 70);
    await repos.sessions.changeGrip((await cards(id))[0]?.entry.id ?? '', 'close-neutral');
    const [card] = await cards(id);
    expect(card?.grip?.id).toBe('close-neutral');
    expect(card?.sets).toHaveLength(1);
    expect(card?.sets[0]?.isPR).toBe(true);
  });
});

it('adds my own grip to an exercise that had none, and keeps its history', async () => {
  const exerciseId = await repos.exercises.create({
    name: 'Cable Y Raise',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    iconId: 'cable-station',
  });
  const workout = await repos.sessions.start({ name: 'A', exerciseIds: [exerciseId] });
  const gripId = await repos.grips.create({ name: 'Fat rope', iconId: 'rope' });
  await repos.grips.addToExercise(exerciseId, gripId);
  expect((await repos.exercises.get(exerciseId))?.gripIds).toEqual(['standard', gripId]);
  expect((await cards(workout))[0]?.grip?.name).toBe('Standard');
  expect((await repos.grips.getAll()).at(-1)).toEqual({ id: gripId, name: 'Fat rope', iconId: 'rope' });
});

it('shows a prepared workout without saving it, then saves exactly that one', async () => {
  const prepared = await repos.sessions.prepare({ name: 'Back', exerciseIds: [LAT] });
  expect(await repos.sessions.getActive()).toBeNull();
  const id = await repos.sessions.begin(prepared);
  expect((await cards(id)).map((item) => item.entry.id)).toEqual(prepared.exercises.map((item) => item.entry.id));
});

it('upgrades a phone that still has version 1, without losing workouts', async () => {
  const name = `test-${crypto.randomUUID()}`;
  const old = new Dexie(name);
  old.version(1).stores({
    exercises: 'id',
    templates: 'id, createdAt',
    sessions: 'id, status, startedAt',
    sessionExercises: 'id, sessionId, exerciseId',
    sets: 'id, sessionExerciseId',
    bodyWeight: 'id, &date',
    earnedAwards: 'id, &awardId',
    settings: 'id',
  });
  const base = { muscleGroup: 'Back', aliases: [], isCustom: false, archived: false };
  await old.table('exercises').bulkAdd([
    { ...base, id: LAT, name: 'Lat Pulldown', equipment: 'Cable', iconId: 'lat-pulldown', setupNote: 'Seat 4' },
    { ...base, id: 'seed-deadlift', name: 'Deadlift', equipment: 'Barbell', iconId: 'barbell' },
  ]);
  await old.table('sessions').add({ id: 's', name: 'Back', startedAt: 1000, endedAt: 2000, status: 'finished' });
  await old.table('sessionExercises').bulkAdd([
    { id: 'e1', sessionId: 's', exerciseId: LAT, order: 0, note: 'Slow' },
    { id: 'e2', sessionId: 's', exerciseId: 'seed-deadlift', order: 1 },
  ]);
  await old
    .table('sets')
    .add({ id: 'x', sessionExerciseId: 'e1', order: 0, weightKg: 60, reps: 8, completed: true, isPR: true });
  await old.table('settings').add({ ...defaultSettings(1000), schemaVersion: 1, weeklyGoal: 5 });
  old.close();

  const upgraded = createRepositories(new MrnyDb(name));
  const [session] = await upgraded.sessions.getHistory();
  expect(session?.exercises.map((item) => [item.entry.gripId, item.entry.note])).toEqual([
    ['wide-overhand', 'Slow'],
    [undefined, undefined],
  ]);
  expect(session?.exercises[0]?.exercise).toMatchObject({
    setupNote: 'Seat 4',
    gripIds: expect.arrayContaining(['rope']),
  });
  expect(session?.exercises[0]?.sets[0]).toMatchObject({ weightKg: 60, isPR: true });
  expect(await upgraded.settings.get()).toMatchObject({ weeklyGoal: 5, schemaVersion: 2 });
  expect(await upgraded.exercises.get('seed-woodchopper')).not.toBeNull();
});
