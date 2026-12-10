import type { MrnyDb } from '../db';
import { AwardRepository } from './AwardRepository';
import { BackupRepository } from './BackupRepository';
import { BodyWeightRepository } from './BodyWeightRepository';
import { ExerciseRepository } from './ExerciseRepository';
import { SessionRepository } from './SessionRepository';
import { SettingsRepository } from './SettingsRepository';
import { TemplateRepository } from './TemplateRepository';

export interface Repositories {
  exercises: ExerciseRepository;
  templates: TemplateRepository;
  sessions: SessionRepository;
  bodyWeight: BodyWeightRepository;
  settings: SettingsRepository;
  awards: AwardRepository;
  backup: BackupRepository;
}

export function createRepositories(db: MrnyDb): Repositories {
  return {
    exercises: new ExerciseRepository(db),
    templates: new TemplateRepository(db),
    sessions: new SessionRepository(db),
    bodyWeight: new BodyWeightRepository(db),
    settings: new SettingsRepository(db),
    awards: new AwardRepository(db),
    backup: new BackupRepository(db),
  };
}
