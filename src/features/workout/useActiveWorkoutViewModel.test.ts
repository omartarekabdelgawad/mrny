import { act, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { createTestRepositories, renderViewModel } from '../../app/testApp';
import { useActiveWorkoutViewModel } from './useActiveWorkoutViewModel';

let repos: ReturnType<typeof createTestRepositories>;

beforeEach(async () => {
  repos = createTestRepositories();
  await repos.sessions.start({ name: 'Chest', exerciseIds: ['seed-bench-press'] });
});

async function open() {
  const { result } = renderViewModel(useActiveWorkoutViewModel, repos, '/workout');
  const set = () => {
    const first = result.current.vm.editor.cards[0]?.sets[0];
    if (!first) throw new Error('No set yet');
    return first;
  };
  await waitFor(() => set());
  const toggle = () => {
    const card = result.current.vm.editor.cards[0];
    if (!card) throw new Error('No card yet');
    return result.current.vm.editor.toggleSet(set(), card);
  };
  return { result, set, toggle };
}

it('saves a set without reps as 12', async () => {
  const { set, toggle } = await open();
  await act(() => toggle());
  await waitFor(() => expect(set()).toMatchObject({ completed: true, weightKg: 0, reps: 12 }));
});

it('asks for the minutes of a cardio set', async () => {
  const active = await repos.sessions.getActive();
  await repos.sessions.remove(active?.id ?? '');
  await repos.sessions.start({ name: 'Run', exerciseIds: ['seed-treadmill'] });
  const { result, set, toggle } = await open();
  await act(() => toggle());
  expect(set()).toMatchObject({ completed: false, needsReps: true });
  expect(result.current.vm.rest.phase).toBe('off');
});

it('shows a change at once, and undoes it when saving fails', async () => {
  const { result, set } = await open();
  vi.spyOn(repos.sessions, 'updateSet').mockRejectedValueOnce(new Error('Storage is full'));
  act(() => result.current.vm.editor.setWeight(set().id, 60));
  expect(set().weightKg).toBe(60);
  await waitFor(() => expect(set().weightKg).toBeNull());
  expect(result.current.vm.editor.dialog).toEqual({ type: 'notSaved' });
});

it('saves nothing until Start is held', async () => {
  const active = await repos.sessions.getActive();
  await repos.sessions.remove(active?.id ?? '');
  const day = await repos.templates.create({ name: 'Chest', exerciseIds: ['seed-bench-press'] });
  const { result } = renderViewModel(useActiveWorkoutViewModel, repos, `/workout?start=${day}`);
  await waitFor(() => expect(result.current.vm.ready).toBe(true));
  expect(result.current.vm).toMatchObject({ name: 'Chest', clock: '0:00' });
  expect(result.current.vm.editor.cards).toHaveLength(1);
  expect(await repos.sessions.getActive()).toBeNull();

  act(() => result.current.vm.start());
  expect(result.current.vm.ready).toBe(false);
  await waitFor(async () => expect((await repos.sessions.getActive())?.name).toBe('Chest'));
  await waitFor(() => expect(result.current.vm.editor.cards).toHaveLength(1));
  expect(result.current.path).toBe('/workout');
});

it('always asks before finishing', async () => {
  const { result, set, toggle } = await open();
  for (const extra of result.current.vm.editor.cards[0]?.sets.slice(1) ?? []) await repos.sessions.removeSet(extra.id);
  await act(() => toggle());
  await waitFor(() => expect(set().completed).toBe(true));
  await waitFor(() => expect(result.current.vm.editor.cards[0]?.sets).toHaveLength(1));
  act(() => result.current.vm.askFinish());
  expect(result.current.vm.dialog).toBe('finish');
});

it('finishes by itself after the last set, unless I keep training', async () => {
  const { result, set, toggle } = await open();
  for (const extra of result.current.vm.editor.cards[0]?.sets.slice(1) ?? []) await repos.sessions.removeSet(extra.id);
  await waitFor(() => expect(result.current.vm.editor.cards[0]?.sets).toHaveLength(1));
  expect(result.current.vm.autoFinish).toBeNull();

  await act(() => toggle());
  await waitFor(() => expect(result.current.vm.autoFinish?.seconds).toBe(5));
  // The countdown comes first, the rest timer waits.
  expect(result.current.vm.restScreen).toBe(false);
  act(() => result.current.vm.keepTraining());
  expect(result.current.vm.autoFinish).toBeNull();

  // Unticking and ticking again starts a new countdown, which ends the workout.
  await act(() => toggle());
  await waitFor(() => expect(set().completed).toBe(false));
  await act(() => toggle());
  await waitFor(() => expect(result.current.path).toMatch(/^\/(unlocked|summary)\//), { timeout: 8000 });
  expect(await repos.sessions.getActive()).toBeFalsy();
}, 12_000);

it('logs a set, starts the rest timer and finishes with an award', async () => {
  const { result, set, toggle } = await open();
  act(() => result.current.vm.editor.setWeight(set().id, 60));
  act(() => result.current.vm.editor.setReps(set().id, 10));
  await waitFor(() => expect(set()).toMatchObject({ weightKg: 60, reps: 10 }));

  await act(() => toggle());
  await waitFor(() => expect(set().completed).toBe(true));
  await waitFor(() => expect(result.current.vm.rest).toMatchObject({ phase: 'running', text: '1:30' }));

  act(() => result.current.vm.askFinish());
  expect(result.current.vm.dialog).toBe('unticked');
  act(() => result.current.vm.finish());
  await waitFor(() => expect(result.current.path).toMatch(/^\/unlocked\//));
  expect(await repos.sessions.getActive()).toBeFalsy();
});

it('goes home after discarding', async () => {
  const { result } = await open();
  await act(() => result.current.vm.discard());
  await waitFor(() => expect(result.current.path).toBe('/'));
  expect(await repos.sessions.getHistory()).toEqual([]);
});
