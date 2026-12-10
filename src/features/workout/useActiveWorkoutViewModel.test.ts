import { act, waitFor } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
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
  return { result, set };
}

it('does not complete a set without reps', async () => {
  const { result, set } = await open();
  await act(() => result.current.vm.editor.toggleSet(set()));
  expect(set().completed).toBe(false);
  expect(set().needsReps).toBe(true);
  expect(result.current.vm.rest.phase).toBe('off');
});

it('logs a set, starts the rest timer and finishes with an award', async () => {
  const { result, set } = await open();
  act(() => result.current.vm.editor.setWeight(set().id, 60));
  act(() => result.current.vm.editor.setReps(set().id, 10));
  await waitFor(() => expect(set()).toMatchObject({ weightKg: 60, reps: 10 }));

  await act(() => result.current.vm.editor.toggleSet(set()));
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
