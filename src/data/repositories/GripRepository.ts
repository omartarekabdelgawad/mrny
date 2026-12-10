import { BUILT_IN_GRIPS, STANDARD_GRIP_ID, type Grip } from '../../models/grips';
import type { MrnyDb } from '../db';

export class GripRepository {
  constructor(private readonly db: MrnyDb) {}

  /** The built-in list lives in the code. Only my own grips are stored. */
  async getAll(): Promise<Grip[]> {
    return [...BUILT_IN_GRIPS, ...(await this.db.grips.toArray())];
  }

  async create(input: Omit<Grip, 'id'>): Promise<string> {
    const id = crypto.randomUUID();
    await this.db.grips.add({ ...input, id });
    return id;
  }

  async addToExercise(exerciseId: string, gripId: string): Promise<void> {
    const { exercises, sessionExercises } = this.db;
    await this.db.transaction('rw', [exercises, sessionExercises], async () => {
      const exercise = await exercises.get(exerciseId);
      if (!exercise || exercise.gripIds?.includes(gripId)) return;
      if (!exercise.gripIds?.length) {
        // Everything logged before was done the "standard" way, so that becomes a grip too.
        await sessionExercises.where('exerciseId').equals(exerciseId).modify({ gripId: STANDARD_GRIP_ID });
      }
      await exercises.update(exerciseId, { gripIds: [...(exercise.gripIds ?? [STANDARD_GRIP_ID]), gripId] });
    });
  }
}
