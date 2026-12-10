import { act, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { createTestRepositories, renderViewModel } from '../../app/testApp';
import { useHomeViewModel } from './useHomeViewModel';

it('asks before it opens a workout day, and offers to resume a running one', async () => {
  const repos = createTestRepositories();
  const exerciseIds = ['seed-bench-press', 'seed-pec-deck', 'seed-dips', 'seed-skull-crusher'];
  await repos.templates.create({ name: 'Chest & Triceps', exerciseIds });
  const { result } = renderViewModel(useHomeViewModel, repos);

  await waitFor(() => expect(result.current.vm).not.toBeNull());
  expect(result.current.vm?.ring).toEqual({ text: '0/4', fraction: 0, headline: '4 more to go' });
  const card = result.current.vm?.cards[0];
  expect(card?.meta).toBe('4 exercises · Not done yet');
  expect(card?.chips).toEqual(['Bench Press', 'Pec Deck', 'Dips', '+1']);

  act(() => result.current.vm?.startDay(card?.id ?? ''));
  expect(result.current.vm?.asking?.title).toBe('Start Chest & Triceps?');
  expect(result.current.path).toBe('/');
  act(() => result.current.vm?.confirmStart());
  await waitFor(() => expect(result.current.path).toBe('/workout'));

  await repos.sessions.start({ name: 'Chest & Triceps', exerciseIds });
  await waitFor(() => expect(result.current.vm?.resume?.name).toBe('Chest & Triceps'));
});
