import type { MrnyDb } from '../db';
import { AwardRepository } from './AwardRepository';
import { BackupRepository } from './BackupRepository';
import { BodyWeightRepository } from './BodyWeightRepository';
import { ExerciseRepository } from './ExerciseRepository';
import { GripRepository } from './GripRepository';
import { SessionRepository } from './SessionRepository';
import { SettingsRepository } from './SettingsRepository';
import { TemplateRepository } from './TemplateRepository';

export interface Repositories {
  exercises: ExerciseRepository;
  grips: GripRepository;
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
    grips: new GripRepository(db),
    templates: new TemplateRepository(db),
    sessions: new SessionRepository(db),
    bodyWeight: new BodyWeightRepository(db),
    settings: new SettingsRepository(db),
    awards: new AwardRepository(db),
    backup: new BackupRepository(db),
  };
}
