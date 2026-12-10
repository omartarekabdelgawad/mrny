import { MACHINE_ICONS, type MachineIconId, type MachineIconInfo } from '../models/machineIcons';
import type { Equipment, Exercise, MuscleGroup } from '../models/types';

export const EXERCISE_FILTERS = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'] as const;
export type ExerciseFilter = (typeof EXERCISE_FILTERS)[number];

const FILTER_GROUPS: Partial<Record<ExerciseFilter, MuscleGroup[]>> = {
  Legs: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
  Arms: ['Biceps', 'Triceps'],
};

export function matchesFilter(exercise: Exercise, filter: ExerciseFilter): boolean {
  if (filter === 'All') return true;
  const groups = FILTER_GROUPS[filter];
  return groups ? groups.includes(exercise.muscleGroup) : exercise.muscleGroup === filter;
}

/** Lower case, punctuation and extra spaces removed: "T-Bar  Row" → "t bar row". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const squash = (text: string) => normalize(text).replaceAll(' ', '');

/** Also compares without spaces, so "pullup" finds "Pull-up". */
function contains(text: string, query: string): boolean {
  return normalize(text).includes(normalize(query)) || squash(text).includes(squash(query));
}

const KEYWORDS = new Map<MachineIconId, string[]>(MACHINE_ICONS.map((icon) => [icon.id, icon.keywords]));

function rank(exercise: Exercise, query: string): number | null {
  if (normalize(exercise.name).startsWith(normalize(query)) || squash(exercise.name).startsWith(squash(query))) return 0;
  if (contains(exercise.name, query)) return 1;
  const otherNames = [...exercise.aliases, ...(KEYWORDS.get(exercise.iconId) ?? [])];
  return otherNames.some((text) => contains(text, query)) ? 2 : null;
}

/** Names that start with the query come first, then other name matches, then alias/keyword matches. */
export function searchExercises(exercises: Exercise[], query: string, filter: ExerciseFilter = 'All'): Exercise[] {
  const candidates = exercises.filter((exercise) => matchesFilter(exercise, filter));
  const byName = (a: Exercise, b: Exercise) => a.name.localeCompare(b.name);
  if (!normalize(query)) return candidates.sort(byName);

  return candidates
    .map((exercise) => ({ exercise, rank: rank(exercise, query) }))
    .filter((hit): hit is { exercise: Exercise; rank: number } => hit.rank !== null)
    .sort((a, b) => a.rank - b.rank || byName(a.exercise, b.exercise))
    .map((hit) => hit.exercise);
}

export interface TextPart {
  text: string;
  match: boolean;
}

/** Splits a name into matched and unmatched parts, so the View can colour the match. */
export function highlightMatch(name: string, query: string): TextPart[] {
  const letters = squash(query);
  const start = letters ? squash(name).indexOf(letters) : -1;
  if (start < 0) return [{ text: name, match: false }];

  // Walk over the original name and count only letters and digits.
  let from = -1;
  let to = name.length;
  let seen = 0;
  for (let i = 0; i < name.length; i += 1) {
    if (!squash(name.charAt(i))) continue;
    if (seen === start) from = i;
    seen += 1;
    if (seen === start + letters.length) {
      to = i + 1;
      break;
    }
  }
  return [
    { text: name.slice(0, from), match: false },
    { text: name.slice(from, to), match: true },
    { text: name.slice(to), match: false },
  ].filter((part) => part.text);
}

export function searchIcons(query: string): readonly MachineIconInfo[] {
  if (!normalize(query)) return MACHINE_ICONS;
  return MACHINE_ICONS.filter((icon) => [icon.label, ...icon.keywords].some((text) => contains(text, query)));
}

const EQUIPMENT_ICON: Record<Equipment, MachineIconId> = {
  Machine: 'chest-press',
  'Plate-loaded': 'plate-loaded-press',
  Cable: 'cable-station',
  Barbell: 'barbell',
  Dumbbell: 'dumbbell',
  Kettlebell: 'kettlebell',
  Bodyweight: 'pull-up-station',
  Cardio: 'treadmill',
  Other: 'medicine-ball',
};

/** Picks the icon whose longest keyword appears in the name, or a default for the equipment. */
export function suggestIcon(name: string, equipment: Equipment): MachineIconId {
  const words = ` ${normalize(name)} `;
  let best: { id: MachineIconId; length: number } | null = null;
  for (const icon of MACHINE_ICONS) {
    for (const text of [icon.label, ...icon.keywords]) {
      const keyword = normalize(text);
      if (words.includes(` ${keyword} `) && keyword.length > (best?.length ?? 0)) {
        best = { id: icon.id, length: keyword.length };
      }
    }
  }
  return best?.id ?? EQUIPMENT_ICON[equipment];
}
