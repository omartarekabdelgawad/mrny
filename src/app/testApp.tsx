import 'fake-indexeddb/auto';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { MrnyDb } from '../data/db';
import { createRepositories } from '../data/repositories';
import { RepositoriesContext } from './RepositoriesContext';

// jsdom has no matchMedia. "true" means: opened from the home screen.
window.matchMedia = () => ({ matches: true }) as MediaQueryList;

export const createTestRepositories = () => createRepositories(new MrnyDb(`test-${crypto.randomUUID()}`));

/** Runs a ViewModel without any View, with the given repositories. `path` is the current address. */
export function renderViewModel<T>(useViewModel: () => T, repos: ReturnType<typeof createTestRepositories>, path = '/') {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoriesContext value={repos}>
      <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    </RepositoriesContext>
  );
  return renderHook(() => ({ vm: useViewModel(), path: useLocation().pathname }), { wrapper });
}
