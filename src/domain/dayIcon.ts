import { DAY_ICONS, type CustomDayIcon, type DayIconChoice, type DayIconId, type DayMuscle } from '../models/dayIcons';
import type { MuscleGroup, WorkoutTemplate } from '../models/types';

const ARMS: DayMuscle[] = ['biceps', 'triceps'];
export const LOWER_MUSCLES: DayMuscle[] = ['quads', 'hamstrings', 'calves'];
export const UPPER_MUSCLES: DayMuscle[] = ['chest', 'back', 'shoulders', ...ARMS];

/** Names that mean a whole split. */
const SPLIT_WORDS: [RegExp, DayIconId][] = [
  [/\b(full|whole|total)[ -]?body\b|\bfull\b/, 'full-body'],
  [/\bupper\b/, 'upper-body'],
  [/\blower\b/, 'lower-body'],
  [/\bpush\b/, 'push'],
  [/\bpull\b/, 'pull'],
];

/** Words for muscles, long and short: "Back and bi", "Chest & Triceps". */
const MUSCLE_WORDS: [RegExp, DayMuscle[]][] = [
  [/\b(chest|pecs?)\b/, ['chest']],
  [/\b(back|lats?)\b/, ['back']],
  [/\b(shoulders?|delts?)\b/, ['shoulders']],
  [/\b(biceps?|bis?)\b/, ['biceps']],
  [/\b(triceps?|tris?)\b/, ['triceps']],
  [/\barms?\b/, ARMS],
  [/\b(core|abs?)\b/, ['core']],
  [/\blegs?\b/, LOWER_MUSCLES],
  [/\b(quads?|quadriceps)\b/, ['quads']],
  [/\b(glutes?|hams?|hamstrings?)\b/, ['hamstrings']],
  [/\b(calf|calves)\b/, ['calves']],
];

const GROUP_MUSCLES: Partial<Record<MuscleGroup, DayMuscle[]>> = {
  Chest: ['chest'],
  Back: ['back'],
  Shoulders: ['shoulders'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Core: ['core'],
  Quads: ['quads'],
  Hamstrings: ['hamstrings'],
  Glutes: ['hamstrings'],
  Calves: ['calves'],
};

function iconFor(muscles: Set<DayMuscle>): DayIconId | null {
  if (muscles.size === 0) return null;
  const legParts = LOWER_MUSCLES.filter((muscle) => muscles.has(muscle));
  // Two parts of the leg, or one next to another muscle, are simply "legs".
  if (legParts.length > 1 || (legParts.length === 1 && muscles.size > 1)) LOWER_MUSCLES.forEach((muscle) => muscles.add(muscle));

  const exact = DAY_ICONS.find((icon) => icon.muscles.length === muscles.size && icon.muscles.every((muscle) => muscles.has(muscle)));
  if (exact) return exact.id === 'lower-body' ? 'legs' : exact.id;
  if (muscles.size < 3) return null;
  const upper = UPPER_MUSCLES.some((muscle) => muscles.has(muscle));
  return upper && legParts.length > 0 ? 'full-body' : 'upper-body';
}

/** Picks an icon from the name of a day, or from its exercises when the name says nothing. */
export function guessDayIcon(name: string, groups: MuscleGroup[]): DayIconId {
  const text = name.toLowerCase();
  const split = SPLIT_WORDS.find(([word]) => word.test(text));
  if (split) return split[1];

  const named = iconFor(new Set(MUSCLE_WORDS.flatMap(([word, muscles]) => (word.test(text) ? muscles : []))));
  if (named) return named;
  if (/\b(cardio|run|running|bike|hiit)\b/.test(text)) return 'cardio';

  if (groups.length > 0 && groups.every((group) => group === 'Cardio')) return 'cardio';
  return iconFor(new Set(groups.flatMap((group) => GROUP_MUSCLES[group] ?? []))) ?? 'dumbbell';
}

/** The icon I chose, or the guess. */
export function dayIconOf(
  day: Pick<WorkoutTemplate, 'name' | 'exerciseIds' | 'icon'>,
  groupOf: (exerciseId: string) => MuscleGroup | undefined,
): DayIconChoice {
  return day.icon ?? guessDayIcon(day.name, day.exerciseIds.flatMap((id) => groupOf(id) ?? []));
}

/** The icons I made for my days, each one once, so they can be used for other days too. */
export function ownIcons(days: Pick<WorkoutTemplate, 'icon'>[]): CustomDayIcon[] {
  const own = days.flatMap(({ icon }) => (typeof icon === 'object' ? [icon] : []));
  return [...new Map(own.map((icon) => [iconKey(icon), icon])).values()];
}

/** The same for two icons that look the same. */
export const iconKey = (icon: DayIconChoice) =>
  typeof icon === 'string' ? icon : `${icon.view}:${[...icon.muscles].sort().join()}`;

/** The chest, abs and quads are on the front. Without them, the back is the side to show. */
function bestView(muscles: readonly DayMuscle[]): CustomDayIcon['view'] {
  if (muscles.includes('back')) return muscles.includes('chest') ? 'front' : 'back';
  return LOWER_MUSCLES.some((muscle) => muscles.includes(muscle)) && !muscles.includes('quads') ? 'back' : 'front';
}

/** The muscles and the side of the body behind an icon. Null for the heart and the dumbbell. */
export function lookOf(icon: DayIconChoice): CustomDayIcon | null {
  if (typeof icon !== 'string') return icon;
  const listed = DAY_ICONS.find((item) => item.id === icon);
  return listed?.muscles.length ? { muscles: listed.muscles, view: listed.view ?? bestView(listed.muscles) } : null;
}
