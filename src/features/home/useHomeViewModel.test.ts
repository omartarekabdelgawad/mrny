import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { AppEnvironment } from '../../data/appEnvironment';
import { useHomeViewModel } from './useHomeViewModel';

function fakeEnvironment(installed: boolean) {
  let online = true;
  let notify = () => {};
  let finishSaving = () => {};
  const saved = new Promise<void>((resolve) => {
    finishSaving = resolve;
  });
  const environment: AppEnvironment = {
    isInstalled: () => installed,
    isOnline: () => online,
    whenOfflineReady: () => saved,
    onConnectionChange: (callback) => {
      notify = callback;
      return () => {};
    },
  };
  return {
    environment,
    finishSaving: () => finishSaving(),
    goOffline: () => {
      online = false;
      notify();
    },
  };
}

it('goes from saving to ready once the files are stored', async () => {
  const fake = fakeEnvironment(true);
  const { result } = renderHook(() => useHomeViewModel(fake.environment));
  expect(result.current.headline).toBe('Getting ready');

  await act(async () => fake.finishSaving());
  expect(result.current.headline).toBe('Ready to train');
});

it('asks to install when opened in the browser', async () => {
  const fake = fakeEnvironment(false);
  const { result } = renderHook(() => useHomeViewModel(fake.environment));
  await act(async () => fake.finishSaving());
  expect(result.current.headline).toBe('Add to home screen');
});

it('shows when the connection drops', () => {
  const fake = fakeEnvironment(true);
  const { result } = renderHook(() => useHomeViewModel(fake.environment));
  act(() => fake.goOffline());
  expect(result.current.rows.at(-1)?.value).toBe('Offline');
});
