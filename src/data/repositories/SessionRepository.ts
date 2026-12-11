import { pickGrip } from '../../domain/grips';
import { groupBy } from '../../domain/groupBy';
import { nextSets } from '../../domain/increase';
import { canComplete, completeValues, findPRs, type SetValues } from '../../domain/sets';
import { BUILT_IN_GRIPS } from '../../models/grips';
import type {
  Exercise,
  RestTimer,
  SessionDetail,
  SessionExercise,
  SessionExerciseDetail,
  SetEntry,
  WorkoutSession,
} from '../../models/types';
import type { MrnyDb } from '../db';

export interface StartInput {
  name: string;
  templateId?: string;
  exerciseIds: string[];
}

/** The completed sets of an exercise from one workout. */
export interface LastTime {
  gripId?: string;
  sets: SetEntry[];
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/** New, unticked sets. They are not saved yet. */
function newSets(sessionExerciseId: string, values: SetValues[], firstOrder = 0): SetEntry[] {
  return values.map(({ weightKg, reps }, index) => ({
    id: crypto.randomUUID(),
    sessionExerciseId,
    order: firstOrder + index,
    weightKg,
    reps,
    completed: false,
    isPR: false,
  }));
}

export class SessionRepository {
  constructor(private readonly db: MrnyDb) {}

  // ---------- Reading ----------

  async getActive(): Promise<WorkoutSession | null> {
    return (await this.db.sessions.where('status').equals('active').first()) ?? null;
  }

  count(): Promise<number> {
    return this.db.sessions.count();
  }

  /** Past workouts that were started but not saved yet. */
  async getDrafts(): Promise<WorkoutSession[]> {
    return this.db.sessions.where('status').equals('draft').sortBy('startedAt');
  }

  async getDetail(id: string): Promise<SessionDetail | null> {
    const session = await this.db.sessions.get(id);
    if (!session) return null;
    return (await this.join([session]))[0] ?? null;
  }

  /** All finished sessions with their exercises and sets, oldest first. */
  async getHistory(): Promise<SessionDetail[]> {
    const sessions = await this.db.sessions.where('status').equals('finished').sortBy('startedAt');
    return this.join(sessions);
  }

  /** What was logged for this exercise before `before`, per grip. The newest is first. */
  async getLastTimes(exerciseId: string, before: number): Promise<LastTime[]> {
    const past = (await this.getExerciseSessions(exerciseId)).filter(
      ({ session }) => session.status === 'finished' && session.startedAt < before,
    );
    const latest = new Map<string | undefined, LastTime>();
    for (const { gripId, sets } of past.reverse()) {
      const done = sets.filter((set) => set.completed);
      if (done.length && !latest.has(gripId)) latest.set(gripId, { gripId, sets: done });
    }
    return [...latest.values()];
  }

  private async join(sessions: WorkoutSession[]): Promise<SessionDetail[]> {
    const single = sessions.length === 1 ? sessions[0] : undefined;
    const entries = single
      ? await this.db.sessionExercises.where('sessionId').equals(single.id).toArray()
      : await this.db.sessionExercises.toArray();
    const sets = single
      ? await this.db.sets.where('sessionExerciseId').anyOf(entries.map((entry) => entry.id)).toArray()
      : await this.db.sets.toArray();
    const exercises = new Map((await this.db.exercises.toArray()).map((exercise) => [exercise.id, exercise]));

    const grips = new Map([...BUILT_IN_GRIPS, ...(await this.db.grips.toArray())].map((grip) => [grip.id, grip]));

    const setsByEntry = groupBy(sets.sort(byOrder), (set) => set.sessionExerciseId);
    const entriesBySession = groupBy(entries.sort(byOrder), (entry) => entry.sessionId);
    return sessions.map((session) => ({
      session,
      exercises: (entriesBySession.get(session.id) ?? []).flatMap((entry) => {
        const exercise = exercises.get(entry.exerciseId);
        return exercise ? [{ entry, exercise, grip: grips.get(entry.gripId ?? ''), sets: setsByEntry.get(entry.id) ?? [] }] : [];
      }),
    }));
  }

  /** Every session with this exercise and its sets, oldest first. */
  private async getExerciseSessions(exerciseId: string): Promise<(LastTime & { session: WorkoutSession })[]> {
    const entries = await this.db.sessionExercises.where('exerciseId').equals(exerciseId).sortBy('order');
    const sessions = await this.db.sessions.bulkGet(entries.map((entry) => entry.sessionId));
    const sets = await this.db.sets.where('sessionExerciseId').anyOf(entries.map((entry) => entry.id)).toArray();
    const setsByEntry = groupBy(sets.sort(byOrder), (set) => set.sessionExerciseId);
    return entries
      .flatMap((entry, index) => {
        const session = sessions[index];
        return session ? [{ session, gripId: entry.gripId, sets: setsByEntry.get(entry.id) ?? [] }] : [];
      })
      .sort((a, b) => a.session.startedAt - b.session.startedAt);
  }

  // ---------- Starting and finishing ----------

  /** Builds a workout without saving it, so it can be shown before it starts. */
  async prepare({ name, templateId, exerciseIds }: StartInput): Promise<SessionDetail> {
    const session: WorkoutSession = {
      id: crypto.randomUUID(),
      templateId,
      name,
      startedAt: Date.now(),
      status: 'active',
    };
    return { session, exercises: await this.buildExercises(session, exerciseIds) };
  }

  /** Saves a prepared workout; its clock starts now. A transaction makes sure it is never half saved. */
  async begin({ session, exercises }: SessionDetail): Promise<string> {
    return this.write(async () => {
      const active = await this.getActive();
      if (active) return active.id;
      await this.db.sessions.add({ ...session, startedAt: Date.now() });
      await this.saveExercises(exercises);
      return session.id;
    });
  }

  async start(input: StartInput): Promise<string> {
    return this.begin(await this.prepare(input));
  }

  /**
   * Adds a workout that was done without the app. Pre-filled sets are already ticked,
   * so only the numbers that changed need typing. It stays a draft until `finish`.
   */
  async logPast(input: {
    name: string;
    templateId?: string;
    exerciseIds: string[];
    startedAt: number;
    endedAt: number;
  }): Promise<string> {
    const { exerciseIds, ...info } = input;
    return this.write(async () => {
      const session: WorkoutSession = { id: crypto.randomUUID(), ...info, status: 'draft' };
      await this.db.sessions.add(session);
      await this.insertExercises(session, exerciseIds);
      const detail = await this.getDetail(session.id);
      for (const set of detail?.exercises.flatMap((item) => item.sets) ?? []) {
        if (canComplete(set)) await this.setCompleted(set.id, true, completeValues(set, false) ?? {});
      }
      return session.id;
    });
  }

  async finish(sessionId: string, endedAt: number): Promise<void> {
    await this.write(async () => {
      await this.removeUnticked(sessionId);
      await this.db.sessions.update(sessionId, { status: 'finished', endedAt, rest: undefined });
    });
  }

  /** Drops sets without a tick, then exercises without sets. */
  async removeUnticked(sessionId: string): Promise<void> {
    await this.write(async () => {
      const detail = await this.getDetail(sessionId);
      for (const { entry, sets } of detail?.exercises ?? []) {
        const unticked = sets.filter((set) => !set.completed);
        await this.db.sets.bulkDelete(unticked.map((set) => set.id));
        if (unticked.length === sets.length) await this.db.sessionExercises.delete(entry.id);
      }
    });
  }

  async remove(sessionId: string): Promise<void> {
    await this.write(async () => {
      const entries = await this.db.sessionExercises.where('sessionId').equals(sessionId).toArray();
      await this.db.sets.where('sessionExerciseId').anyOf(entries.map((entry) => entry.id)).delete();
      await this.db.sessionExercises.bulkDelete(entries.map((entry) => entry.id));
      await this.db.sessions.delete(sessionId);
      for (const entry of entries) await this.refreshPRs(entry);
    });
  }

  async updateInfo(sessionId: string, info: { name: string; startedAt: number; endedAt: number }): Promise<void> {
    await this.write(async () => {
      await this.db.sessions.update(sessionId, info);
      // A new date can change which session came first, and so which set was the record.
      const entries = await this.db.sessionExercises.where('sessionId').equals(sessionId).toArray();
      for (const entry of entries) await this.refreshPRs(entry);
    });
  }

  async setRest(sessionId: string, rest: RestTimer | undefined): Promise<void> {
    await this.db.sessions.update(sessionId, { rest });
  }

  // ---------- Exercises in a session ----------

  async addExercises(sessionId: string, exerciseIds: string[]): Promise<void> {
    await this.write(async () => {
      const session = await this.db.sessions.get(sessionId);
      if (session) await this.insertExercises(session, exerciseIds);
    });
  }

  async replaceExercise(entryId: string, exerciseId: string): Promise<void> {
    await this.write(async () => {
      const entry = await this.db.sessionExercises.get(entryId);
      const session = entry && (await this.db.sessions.get(entry.sessionId));
      if (!entry || !session) return;
      const [built] = await this.buildExercises(session, [exerciseId]);
      if (!built) return;
      await this.db.sets.where('sessionExerciseId').equals(entryId).delete();
      await this.db.sessionExercises.update(entryId, { exerciseId, gripId: built.entry.gripId, note: undefined });
      await this.insertSets(entryId, built.sets);
      await this.refreshPRs(entry);
    });
  }

  async removeExercise(entryId: string): Promise<void> {
    await this.write(async () => {
      const entry = await this.db.sessionExercises.get(entryId);
      if (!entry) return;
      await this.db.sets.where('sessionExerciseId').equals(entryId).delete();
      await this.db.sessionExercises.delete(entryId);
      await this.refreshPRs(entry);
    });
  }

  /**
   * Changes the grip of an exercise in a workout.
   * - Nothing ticked yet: the sets are filled in again, with the numbers of the new grip.
   * - A running workout with ticked sets: those keep their grip, and the new grip gets its own card.
   * - A past workout: the grip is corrected, and the logged sets stay.
   */
  async changeGrip(entryId: string, gripId: string): Promise<void> {
    await this.write(async () => {
      const entry = await this.db.sessionExercises.get(entryId);
      const session = entry && (await this.db.sessions.get(entry.sessionId));
      const exercise = entry && (await this.db.exercises.get(entry.exerciseId));
      if (!entry || !session || !exercise || entry.gripId === gripId) return;

      const siblings = await this.db.sessionExercises.where('sessionId').equals(session.id).toArray();
      if (siblings.some((other) => other.exerciseId === exercise.id && other.gripId === gripId)) return;

      const sets = await this.getSets(entryId);
      const ticked = sets.some((set) => set.completed);
      const fresh = await this.buildExercise(session, exercise, entry.order + 1, gripId);

      if (ticked && session.status === 'active') {
        await this.db.sets.bulkDelete(sets.filter((set) => !set.completed).map((set) => set.id));
        for (const other of siblings) {
          if (other.order > entry.order) await this.db.sessionExercises.update(other.id, { order: other.order + 1 });
        }
        await this.saveExercises([fresh]);
        return;
      }

      await this.db.sessionExercises.update(entryId, { gripId });
      if (!ticked) {
        await this.db.sets.bulkDelete(sets.map((set) => set.id));
        await this.insertSets(entryId, fresh.sets);
      }
      await this.refreshPRs(entry);
      await this.refreshPRs({ ...entry, gripId });
    });
  }

  /** Remembers the plate of a machine. Open sets that still have the suggested weight follow the new one. */
  async setPlate(entryId: string, plateKg: number): Promise<void> {
    await this.write(async () => {
      const entry = await this.db.sessionExercises.get(entryId);
      const session = entry && (await this.db.sessions.get(entry.sessionId));
      const exercise = entry && (await this.db.exercises.get(entry.exerciseId));
      if (!entry || !session || !exercise) return;
      await this.db.exercises.update(exercise.id, { plateKg });

      const lastTimes = await this.getLastTimes(exercise.id, session.startedAt);
      const previous = lastTimes.find((last) => last.gripId === entry.gripId)?.sets ?? [];
      const increase = await this.increases(session);
      const before = nextSets(exercise, previous, increase);
      const after = nextSets({ ...exercise, plateKg }, previous, increase);
      for (const [index, set] of (await this.getSets(entryId)).entries()) {
        const weightKg = after[index]?.weightKg;
        if (set.completed || weightKg === undefined || set.weightKg !== before[index]?.weightKg) continue;
        await this.db.sets.update(set.id, { weightKg });
      }
    });
  }

  async setNote(entryId: string, note: string): Promise<void> {
    await this.db.sessionExercises.update(entryId, { note: note.trim() || undefined });
  }

  private async insertExercises(session: WorkoutSession, exerciseIds: string[]): Promise<void> {
    const existing = await this.db.sessionExercises.where('sessionId').equals(session.id).toArray();
    const present = new Set(existing.map((entry) => entry.exerciseId));
    const order = existing.reduce((max, entry) => Math.max(max, entry.order + 1), 0);
    const missing = exerciseIds.filter((id) => !present.has(id));
    await this.saveExercises(await this.buildExercises(session, missing, order));
  }

  private async buildExercises(
    session: WorkoutSession,
    exerciseIds: string[],
    firstOrder = 0,
  ): Promise<SessionExerciseDetail[]> {
    const found = await this.db.exercises.bulkGet([...new Set(exerciseIds)]);
    const exercises = found.filter((exercise) => exercise !== undefined);
    return Promise.all(exercises.map((exercise, index) => this.buildExercise(session, exercise, firstOrder + index)));
  }

  /** One exercise with the numbers of last time. Without a given grip it takes the last used one. */
  private async buildExercise(
    session: WorkoutSession,
    exercise: Exercise,
    order: number,
    gripId?: string,
  ): Promise<SessionExerciseDetail> {
    const lastTimes = await this.getLastTimes(exercise.id, session.startedAt);
    const chosen = gripId ?? pickGrip(exercise, lastTimes[0]?.gripId);
    const previous = lastTimes.find((last) => last.gripId === chosen)?.sets ?? [];
    const grip = [...BUILT_IN_GRIPS, ...(await this.db.grips.toArray())].find((item) => item.id === chosen);
    const entry: SessionExercise = {
      id: crypto.randomUUID(),
      sessionId: session.id,
      exerciseId: exercise.id,
      ...(chosen && { gripId: chosen }),
      order,
    };
    const values = nextSets(exercise, previous, await this.increases(session));
    return { entry, exercise, grip, sets: newSets(entry.id, values) };
  }

  /** A past workout is filled in as it was, so only a new one gets higher weights. */
  private async increases(session: WorkoutSession): Promise<boolean> {
    return session.status === 'active' && ((await this.db.settings.get('settings'))?.mohanadIncrease ?? false);
  }

  private async saveExercises(exercises: SessionExerciseDetail[]): Promise<void> {
    await this.db.sessionExercises.bulkAdd(exercises.map((item) => item.entry));
    await this.db.sets.bulkAdd(exercises.flatMap((item) => item.sets));
  }

  // ---------- Sets ----------

  async addSet(entryId: string): Promise<void> {
    await this.write(async () => {
      const last = (await this.getSets(entryId)).at(-1);
      await this.insertSets(entryId, [{ weightKg: last?.weightKg ?? null, reps: last?.reps ?? null }], (last?.order ?? -1) + 1);
    });
  }

  async removeSet(setId: string): Promise<void> {
    await this.write(async () => {
      const set = await this.db.sets.get(setId);
      await this.db.sets.delete(setId);
      if (set) await this.refreshPRsOfEntry(set.sessionExerciseId);
    });
  }

  async updateSet(setId: string, changes: Partial<SetValues>): Promise<void> {
    await this.write(async () => {
      await this.db.sets.update(setId, changes);
      const set = await this.db.sets.get(setId);
      if (set?.completed && 'weightKg' in changes) await this.refreshPRsOfEntry(set.sessionExerciseId);
    });
  }

  /** `values` are the final numbers of a ticked set, see `completeValues`. */
  async setCompleted(setId: string, completed: boolean, values: Partial<SetValues> = {}): Promise<void> {
    await this.write(async () => {
      const set = await this.db.sets.get(setId);
      if (!set) return;
      await this.db.sets.update(setId, {
        ...values,
        completed,
        completedAt: completed ? Date.now() : undefined,
      });
      await this.refreshPRsOfEntry(set.sessionExerciseId);
    });
  }

  private getSets(entryId: string): Promise<SetEntry[]> {
    return this.db.sets.where('sessionExerciseId').equals(entryId).sortBy('order');
  }

  private async insertSets(entryId: string, values: SetValues[], firstOrder = 0): Promise<void> {
    await this.db.sets.bulkAdd(newSets(entryId, values, firstOrder));
  }

  // ---------- Personal records ----------

  private async refreshPRsOfEntry(entryId: string): Promise<void> {
    const entry = await this.db.sessionExercises.get(entryId);
    if (entry) await this.refreshPRs(entry);
  }

  /** Recalculates `isPR` for the whole history of one exercise + grip and saves what changed. */
  private async refreshPRs({ exerciseId, gripId }: Pick<SessionExercise, 'exerciseId' | 'gripId'>): Promise<void> {
    const sessions = (await this.getExerciseSessions(exerciseId)).filter((item) => item.gripId === gripId);
    const prs = findPRs(sessions.map((item) => item.sets));
    for (const set of sessions.flatMap((item) => item.sets)) {
      if (set.isPR !== prs.has(set.id)) await this.db.sets.update(set.id, { isPR: prs.has(set.id) });
    }
  }

  private write<T>(work: () => Promise<T>): Promise<T> {
    const { sessions, sessionExercises, sets, exercises, grips, settings } = this.db;
    return this.db.transaction('rw', [sessions, sessionExercises, sets, exercises, grips, settings], work);
  }
}
