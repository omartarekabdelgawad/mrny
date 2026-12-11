import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { createBackup, parseBackup } from '../../domain/backup';
import { MrnyDb } from '../db';
import { createRepositories, type Repositories } from './index';

const PEC = 'seed-pec-deck';
let repos: Repositories;

beforeEach(() => {
  repos = createRepositories(new MrnyDb(`test-${crypto.randomUUID()}`));
});

const card = async (id: string) => {
  const item = (await repos.sessions.getDetail(id))?.exercises[0];
  if (!item) throw new Error('exercise missing');
  return { entryId: item.entry.id, sets: item.sets, weights: item.sets.map((set) => set.weightKg) };
};

/** Does the workout as it was prepared; `weight` fills the empty first one. */
async function train(weight?: number): Promise<(number | null)[]> {
  const id = await repos.sessions.start({ name: 'A', exerciseIds: [PEC] });
  const { sets, weights } = await card(id);
  for (const set of sets) {
    await repos.sessions.setCompleted(set.id, true, { weightKg: weight ?? set.weightKg, reps: 12 });
  }
  await repos.sessions.finish(id, Date.now());
  await new Promise((done) => setTimeout(done, 2));
  return weights;
}

it('raises one more set in every new workout', async () => {
  await repos.settings.setMohanadIncrease(true);
  await train(40);
  expect(await train()).toEqual([40, 40, 40, 42.5]);
  expect(await train()).toEqual([40, 40, 42.5, 42.5]);
  expect(await train()).toEqual([40, 42.5, 42.5, 42.5]);
  expect(await train()).toEqual([42.5, 42.5, 42.5, 42.5]);
  expect(await train()).toEqual([42.5, 42.5, 42.5, 45]);
});

it('only copies while the option is off, and in a past workout', async () => {
  await train(40);
  expect(await train()).toEqual([40, 40, 40, 40]);
  await repos.settings.setMohanadIncrease(true);
  const now = Date.now();
  const past = await repos.sessions.logPast({ name: 'A', exerciseIds: [PEC], startedAt: now, endedAt: now });
  expect((await card(past)).weights).toEqual([40, 40, 40, 40]);
});

it('remembers the plate and corrects the open sets, but not the ones I changed', async () => {
  await repos.settings.setMohanadIncrease(true);
  await train(40);
  const id = await repos.sessions.start({ name: 'A', exerciseIds: [PEC] });
  const { entryId, sets } = await card(id);
  await repos.sessions.updateSet(sets[0]?.id ?? '', { weightKg: 35 });
  await repos.sessions.setPlate(entryId, 10);
  expect((await repos.exercises.get(PEC))?.plateKg).toBe(10);
  expect((await card(id)).weights).toEqual([35, 40, 40, 45]);

  // Now the last set was changed by hand, so a new answer leaves it alone.
  await repos.sessions.updateSet(sets[3]?.id ?? '', { weightKg: 50 });
  await repos.sessions.setPlate(entryId, 7);
  expect((await card(id)).weights).toEqual([35, 40, 40, 50]);
});

it('keeps the plate, the option, the nickname and my own icon in a backup', async () => {
  await repos.settings.setMohanadIncrease(true);
  const id = await repos.sessions.start({ name: 'A', exerciseIds: [PEC] });
  await repos.sessions.setPlate((await card(id)).entryId, 7.5);
  await repos.settings.setNickname(' Sam ');
  const icon = { muscles: ['chest', 'calves'], view: 'front' } as const;
  const dayId = await repos.templates.create({ name: 'Mix', exerciseIds: [PEC], icon });
  const result = parseBackup(JSON.stringify(createBackup(await repos.backup.readAll(), Date.now())));
  if (!result.ok) throw new Error(result.error);
  await repos.backup.replaceAll(result.backup.data);
  expect((await repos.exercises.get(PEC))?.plateKg).toBe(7.5);
  expect((await repos.settings.get()).mohanadIncrease).toBe(true);
  expect((await repos.settings.get()).nickname).toBe('Sam');
  expect((await repos.templates.get(dayId))?.icon).toEqual(icon);
});
