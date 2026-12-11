import type { WorkoutTemplate } from '../../models/types';
import type { MrnyDb } from '../db';

export type TemplateInput = Pick<WorkoutTemplate, 'name' | 'exerciseIds' | 'icon'>;

export class TemplateRepository {
  constructor(private readonly db: MrnyDb) {}

  getAll(): Promise<WorkoutTemplate[]> {
    return this.db.templates.orderBy('createdAt').toArray();
  }

  async get(id: string): Promise<WorkoutTemplate | null> {
    return (await this.db.templates.get(id)) ?? null;
  }

  async create(input: TemplateInput): Promise<string> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.db.templates.add({ ...input, id, createdAt: now, updatedAt: now });
    return id;
  }

  async update(id: string, changes: Partial<TemplateInput>): Promise<void> {
    await this.db.templates.update(id, { ...changes, updatedAt: Date.now() });
  }

  async remove(id: string): Promise<void> {
    await this.db.templates.delete(id);
  }
}
