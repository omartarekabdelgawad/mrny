import { getHours, isSameMonth } from 'date-fns';
import type { EarnedAward, MuscleGroup, SessionDetail, WeeklyGoalChange } from '../models/types';
import { groupBy } from './groupBy';
import { maxWeight } from './sets';
import { sessionStats, sessionsInWeek } from './stats';
import { computeStreak } from './streak';
import { weekKey } from './weeks';

export type AwardGlyph =
  | 'flame'
  | 'dumbbell'
  | 'weight'
  | 'trophy'
  | 'bench'
  | 'sunrise'
  | 'moon'
  | 'timer'
  | 'body'
  | 'calendar';

export type AwardGroup = 'Streaks' | 'Workouts' | 'Volume' | 'PRs' | 'Strength' | 'Fun';

export interface AwardContext {
  /** Finished sessions, oldest first. */
  history: SessionDetail[];
  goals: WeeklyGoalChange[];
  now: number;
}

interface Measure {
  /** Best value ever reached: decides whether the award is earned. */
  best: number;
  /** Value shown on a locked badge, when it differs from the best one. */
  shown?: number;
}

export interface AwardDefinition {
  id: string;
  group: AwardGroup;
  glyph: AwardGlyph;
  name: string;
  /** Text on the badge. */
  value: string;
  target: number;
  unit?: string;
  howTo: string;
  message: string;
}

const streak = (weeks: number, name: string, message: string): AwardDefinition => ({
  id: `streak-${weeks}`,
  group: 'Streaks',
  glyph: 'flame',
  name,
  value: `${weeks} WK`,
  target: weeks,
  howTo: `Hit your weekly goal ${weeks} weeks in a row.`,
  message,
});

const workouts = (count: number): AwardDefinition => ({
  id: `workouts-${count}`,
  group: 'Workouts',
  glyph: 'dumbbell',
  name: count === 1 ? 'First workout' : `${count} workouts`,
  value: String(count),
  target: count,
  howTo: count === 1 ? 'Finish your first workout.' : `Finish ${count} workouts.`,
  message: count === 1 ? 'Your first workout is in the book.' : `You finished ${count} workouts.`,
});

const volume = (tonnes: number, name = `${tonnes} tonnes`): AwardDefinition => ({
  id: `volume-${tonnes}`,
  group: 'Volume',
  glyph: 'weight',
  name,
  value: `${tonnes} T`,
  target: tonnes,
  unit: 't',
  howTo: `Lift ${tonnes} tonnes in total, all workouts added up.`,
  message: `You lifted ${tonnes} tonnes in total.`,
});

const prs = (count: number): AwardDefinition => ({
  id: `prs-${count}`,
  group: 'PRs',
  glyph: 'trophy',
  name: count === 1 ? 'First PR' : `${count} PRs`,
  value: String(count),
  target: count,
  howTo: count === 1 ? 'Beat your heaviest weight on any exercise.' : `Set ${count} personal records.`,
  message: count === 1 ? 'You beat your heaviest weight for the first time.' : `You set ${count} personal records.`,
});

const strength = (id: string, name: string, kg: number, exercise: string): AwardDefinition => ({
  id,
  group: 'Strength',
  glyph: 'bench',
  name,
  value: `${kg} KG`,
  target: kg,
  unit: 'kg',
  howTo: `Log a ${kg} kg set on ${exercise}.`,
  message: `You moved ${kg} kg on ${exercise}.`,
});

const FULL_HOUSE: MuscleGroup[][] = [
  ['Chest'],
  ['Back'],
  ['Shoulders'],
  ['Biceps', 'Triceps'],
  ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
  ['Core'],
];

export const AWARDS: readonly AwardDefinition[] = [
  streak(2, '2-week streak', 'You hit your weekly goal 2 weeks in a row. A habit is starting.'),
  streak(4, '4-week streak', 'You hit your weekly goal 4 weeks in a row. Keep the flame going.'),
  streak(8, '8-week streak', 'You hit your weekly goal 8 weeks in a row. This is routine now.'),
  streak(12, '12-week streak', 'You hit your weekly goal 12 weeks in a row. A whole season of work.'),
  streak(26, 'Half a year', 'You hit your weekly goal for 26 weeks in a row.'),
  streak(52, 'Full year', 'You hit your weekly goal every week for a full year.'),
  ...[1, 10, 25, 50, 100, 250, 500].map(workouts),
  ...[10, 50, 100, 250, 500].map((tonnes) => volume(tonnes)),
  volume(1000, 'Thousand tonnes'),
  ...[1, 10, 50, 100].map(prs),
  strength('plate-club', 'Plate club', 60, 'Bench Press'),
  strength('two-plate-bench', 'Two-plate bench', 100, 'Bench Press'),
  strength('leg-press-200', 'Leg press 200', 200, 'Leg Press'),
  {
    id: 'early-bird',
    group: 'Fun',
    glyph: 'sunrise',
    name: 'Early bird',
    value: '7 AM',
    target: 1,
    howTo: 'Start a workout before 07:00.',
    message: 'You started a workout before 07:00.',
  },
  {
    id: 'night-owl',
    group: 'Fun',
    glyph: 'moon',
    name: 'Night owl',
    value: '10 PM',
    target: 1,
    howTo: 'Start a workout at 22:00 or later.',
    message: 'You started a workout after 22:00.',
  },
  {
    id: 'marathon',
    group: 'Fun',
    glyph: 'timer',
    name: 'Marathon',
    value: '90 MIN',
    target: 90,
    unit: 'min',
    howTo: 'Train for 90 minutes or more in one workout.',
    message: 'You trained for 90 minutes or more in one go.',
  },
  {
    id: 'full-house',
    group: 'Fun',
    glyph: 'body',
    name: 'Full house',
    value: 'ALL 6',
    target: FULL_HOUSE.length,
    howTo: 'Train Chest, Back, Shoulders, Arms, Legs and Core in one week.',
    message: 'You trained every muscle group in one week.',
  },
  {
    id: 'iron-month',
    group: 'Fun',
    glyph: 'calendar',
    name: 'Iron month',
    value: '12',
    target: 12,
    howTo: 'Finish 12 workouts in one calendar month.',
    message: 'You finished 12 workouts in one calendar month.',
  },
];

function heaviest(history: SessionDetail[], exerciseId: string): number {
  return history
    .flatMap((session) => session.exercises)
    .filter((item) => item.entry.exerciseId === exerciseId)
    .reduce((max, item) => Math.max(max, maxWeight(item.sets.filter((set) => (set.reps ?? 0) > 0))), 0);
}

function muscleGroupsTrained(sessions: SessionDetail[]): number {
  const trained = new Set(
    sessions
      .flatMap((session) => session.exercises)
      .filter((item) => item.sets.some((set) => set.completed))
      .map((item) => item.exercise.muscleGroup),
  );
  return FULL_HOUSE.filter((groups) => groups.some((group) => trained.has(group))).length;
}

const monthKey = (time: number) => {
  const date = new Date(time);
  return `${date.getFullYear()}-${date.getMonth()}`;
};

/** Measures everything once and returns a value for each award. */
function measure({ history, goals, now }: AwardContext): (award: AwardDefinition) => Measure {
  const stats = history.map(sessionStats);
  const sum = (key: 'volumeKg' | 'prs') => stats.reduce((total, item) => total + item[key], 0);
  const { current, best } = computeStreak(history.map((item) => item.session.startedAt), goals, now);
  const weeks = [...groupBy(history, (item) => weekKey(item.session.startedAt)).values()];
  const months = [...groupBy(history, (item) => monthKey(item.session.startedAt)).values()];
  const startHours = history.map((item) => getHours(item.session.startedAt));

  const perGroup: Record<Exclude<AwardGroup, 'Strength' | 'Fun'>, Measure> = {
    Streaks: { best, shown: current },
    Workouts: { best: history.length },
    Volume: { best: sum('volumeKg') / 1000 },
    PRs: { best: sum('prs') },
  };

  const benchPress = { best: heaviest(history, 'seed-bench-press') };
  const special: Record<string, Measure> = {
    'plate-club': benchPress,
    'two-plate-bench': benchPress,
    'leg-press-200': { best: heaviest(history, 'seed-leg-press') },
    'early-bird': { best: startHours.filter((hour) => hour < 7).length },
    'night-owl': { best: startHours.filter((hour) => hour >= 22).length },
    marathon: { best: Math.floor(stats.reduce((max, item) => Math.max(max, item.durationMs), 0) / 60_000) },
    'full-house': {
      best: Math.max(0, ...weeks.map(muscleGroupsTrained)),
      shown: muscleGroupsTrained(sessionsInWeek(history, now)),
    },
    'iron-month': {
      best: Math.max(0, ...months.map((month) => month.length)),
      shown: history.filter((item) => isSameMonth(item.session.startedAt, now)).length,
    },
  };

  return (award) =>
    (award.group === 'Strength' || award.group === 'Fun' ? special[award.id] : perGroup[award.group]) ?? { best: 0 };
}

/** Returns awards reached now that were not earned before. Earned awards are never taken away. */
export function evaluateAwards(context: AwardContext, earned: Pick<EarnedAward, 'awardId'>[]): AwardDefinition[] {
  const have = new Set(earned.map((award) => award.awardId));
  const valueOf = measure(context);
  return AWARDS.filter((award) => !have.has(award.id) && valueOf(award).best >= award.target);
}

export interface AwardProgress {
  current: number;
  target: number;
  /** 0 to 1. */
  fraction: number;
}

/** The "4 of 8" values for locked badges, by award id. */
export function awardProgress(context: AwardContext): Map<string, AwardProgress> {
  const valueOf = measure(context);
  return new Map(
    AWARDS.map((award) => {
      const { best, shown = best } = valueOf(award);
      const current = Math.min(award.target, Math.floor(shown * 10) / 10);
      return [award.id, { current, target: award.target, fraction: current / award.target }];
    }),
  );
}
