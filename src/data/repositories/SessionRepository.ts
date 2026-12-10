import { groupBy } from '../../domain/groupBy';
import { canComplete, findPRs, prefillSets, type SetValues } from '../../domain/sets';
import type {
  RestTimer,
  SessionDetail,
  SessionExercise,
  SetEntry,
  WorkoutSession,
} from '../../models/types';
import type { MrnyDb } from '../db';

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export class SessionRepository {
  constructor(private readonly db: MrnyDb) {}

  // ---------- Reading ----------

  async getActive(): Promise<WorkoutSession | null> {
    return (await this.db.sessions.where('status').equals('active').first()) ?? null;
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

  /** The completed sets of the latest finished session before `before` that had this exercise. */
  async getPreviousSets(exerciseId: string, before: number): Promise<SetEntry[]> {
    const past = (await this.getExerciseSessions(exerciseId)).filter(
      ({ session }) => session.status === 'finished' && session.startedAt < before,
    );
    for (const { sets } of past.reverse()) {
      const done = sets.filter((set) => set.completed);
      if (done.length) return done;
    }
    return [];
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

    const setsByEntry = groupBy(sets.sort(byOrder), (set) => set.sessionExerciseId);
    const entriesBySession = groupBy(entries.sort(byOrder), (entry) => entry.sessionId);
    return sessions.map((session) => ({
      session,
      exercises: (entriesBySession.get(session.id) ?? []).flatMap((entry) => {
        const exercise = exercises.get(entry.exerciseId);
        return exercise ? [{ entry, exercise, sets: setsByEntry.get(entry.id) ?? [] }] : [];
      }),
    }));
  }

  /** Every session with this exercise and its sets, oldest first. */
  private async getExerciseSessions(exerciseId: string): Promise<{ session: WorkoutSession; sets: SetEntry[] }[]> {
    const entries = await this.db.sessionExercises.where('exerciseId').equals(exerciseId).toArray();
    const sessions = await this.db.sessions.bulkGet(entries.map((entry) => entry.sessionId));
    const sets = await this.db.sets.where('sessionExerciseId').anyOf(entries.map((entry) => entry.id)).toArray();
    const setsByEntry = groupBy(sets.sort(byOrder), (set) => set.sessionExerciseId);
    return entries
      .flatMap((entry, index) => {
        const session = sessions[index];
        return session ? [{ session, sets: setsByEntry.get(entry.id) ?? [] }] : [];
      })
      .sort((a, b) => a.session.startedAt - b.session.startedAt);
  }

  // ---------- Starting and finishing ----------

  /** All or nothing: a transaction makes sure a workout is never half created. */
  async start(input: { name: string; templateId?: string; exerciseIds: string[] }): Promise<string> {
    return this.write(async () => {
      const active = await this.getActive();
      if (active) return active.id;
      const session: WorkoutSession = {
        id: crypto.randomUUID(),
        templateId: input.templateId,
        name: input.name,
        startedAt: Date.now(),
        status: 'active',
      };
      await this.db.sessions.add(session);
      await this.insertExercises(session, input.exerciseIds);
      return session.id;
    });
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
        if (canComplete(set)) await this.setCompleted(set.id, true);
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
      for (const entry of entries) await this.refreshPRs(entry.exerciseId);
    });
  }

  async updateInfo(sessionId: string, info: { name: string; startedAt: number; endedAt: number }): Promise<void> {
    await this.write(async () => {
      await this.db.sessions.update(sessionId, info);
      // A new date can change which session came first, and so which set was the record.
      const entries = await this.db.sessionExercises.where('sessionId').equals(sessionId).toArray();
      for (const entry of entries) await this.refreshPRs(entry.exerciseId);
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
      await this.db.sets.where('sessionExerciseId').equals(entryId).delete();
      await this.db.sessionExercises.update(entryId, { exerciseId, note: undefined });
      await this.insertSets(entryId, prefillSets(await this.getPreviousSets(exerciseId, session.startedAt)));
      await this.refreshPRs(entry.exerciseId);
    });
  }

  async removeExercise(entryId: string): Promise<void> {
    await this.write(async () => {
      const entry = await this.db.sessionExercises.get(entryId);
      if (!entry) return;
      await this.db.sets.where('sessionExerciseId').equals(entryId).delete();
      await this.db.sessionExercises.delete(entryId);
      await this.refreshPRs(entry.exerciseId);
    });
  }

  async setNote(entryId: string, note: string): Promise<void> {
    await this.db.sessionExercises.update(entryId, { note: note.trim() || undefined });
  }

  private async insertExercises(session: WorkoutSession, exerciseIds: string[]): Promise<void> {
    const existing = await this.db.sessionExercises.where('sessionId').equals(session.id).toArray();
    const present = new Set(existing.map((entry) => entry.exerciseId));
    let order = existing.reduce((max, entry) => Math.max(max, entry.order + 1), 0);
    for (const exerciseId of exerciseIds) {
      if (present.has(exerciseId)) continue;
      present.add(exerciseId);
      const entry: SessionExercise = { id: crypto.randomUUID(), sessionId: session.id, exerciseId, order };
      order += 1;
      await this.db.sessionExercises.add(entry);
      await this.insertSets(entry.id, prefillSets(await this.getPreviousSets(exerciseId, session.startedAt)));
    }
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

  async setCompleted(setId: string, completed: boolean): Promise<void> {
    await this.write(async () => {
      const set = await this.db.sets.get(setId);
      if (!set) return;
      await this.db.sets.update(setId, {
        completed,
        completedAt: completed ? Date.now() : undefined,
        // A ticked set without a weight is a body-weight set.
        weightKg: completed ? (set.weightKg ?? 0) : set.weightKg,
      });
      await this.refreshPRsOfEntry(set.sessionExerciseId);
    });
  }

  private getSets(entryId: string): Promise<SetEntry[]> {
    return this.db.sets.where('sessionExerciseId').equals(entryId).sortBy('order');
  }

  private async insertSets(sessionExerciseId: string, values: SetValues[], firstOrder = 0): Promise<void> {
    await this.db.sets.bulkAdd(
      values.map((value, index) => ({
        ...value,
        id: crypto.randomUUID(),
        sessionExerciseId,
        order: firstOrder + index,
        completed: false,
        isPR: false,
      })),
    );
  }

  // ---------- Personal records ----------

  private async refreshPRsOfEntry(entryId: string): Promise<void> {
    const entry = await this.db.sessionExercises.get(entryId);
    if (entry) await this.refreshPRs(entry.exerciseId);
  }

  /** Recalculates `isPR` for the whole history of one exercise and saves what changed. */
  private async refreshPRs(exerciseId: string): Promise<void> {
    const sessions = await this.getExerciseSessions(exerciseId);
    const prs = findPRs(sessions.map((item) => item.sets));
    for (const set of sessions.flatMap((item) => item.sets)) {
      if (set.isPR !== prs.has(set.id)) await this.db.sets.update(set.id, { isPR: prs.has(set.id) });
    }
  }

  private write<T>(work: () => Promise<T>): Promise<T> {
    const { sessions, sessionExercises, sets, exercises } = this.db;
    return this.db.transaction('rw', [sessions, sessionExercises, sets, exercises], work);
  }
}
