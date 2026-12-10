import { createContext, useContext } from 'react';
import type { Repositories } from '../data/repositories';

/** Gives every ViewModel its repositories. Tests provide ones with an in-memory database. */
export const RepositoriesContext = createContext<Repositories | null>(null);

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) throw new Error('RepositoriesContext is missing');
  return repositories;
}
