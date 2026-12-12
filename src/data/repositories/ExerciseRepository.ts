import type { Exercise } from '../../models/types';
import type { MrnyDb } from '../db';

export type ExerciseInput = Pick<Exercise, 'name' | 'muscleGroup' | 'equipment' | 'iconId' | 'setupNote'>;

export class ExerciseRepository {
  constructor(private readonly db: MrnyDb) {}

  getAll(): Promise<Exercise[]> {
    return this.db.exercises.toArray();
  }

  /** Resolves to null (not undefined) when missing, so a ViewModel can tell it from "still loading". */
  async get(id: string): Promise<Exercise | null> {
    return (await this.db.exercises.get(id)) ?? null;
  }

  async create(input: ExerciseInput): Promise<string> {
    const id = crypto.randomUUID();
    await this.db.exercises.add({ ...input, id, aliases: [], isCustom: true, archived: false });
    return id;
  }

  async update(id: string, input: ExerciseInput): Promise<void> {
    await this.db.exercises.update(id, { ...input });
  }

  /** The note that stays with the exercise, like "Seat 4". Empty removes it. */
  async setSetupNote(id: string, note: string): Promise<void> {
    await this.db.exercises.update(id, { setupNote: note.trim() || undefined });
  }

  /** Exercises are only hidden, never deleted, so their history stays. */
  async setArchived(id: string, archived: boolean): Promise<void> {
    await this.db.exercises.update(id, { archived });
  }
}
