/** The muscles that can light up on the body of a day icon. */
export const DAY_MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'core', 'quads', 'hamstrings', 'calves'] as const;
export type DayMuscle = (typeof DAY_MUSCLES)[number];

/** An icon I made myself: the muscles I switched on, and the side of the body it shows. */
export interface CustomDayIcon {
  muscles: readonly DayMuscle[];
  view: 'front' | 'back';
}

const ARMS = ['biceps', 'triceps'] as const;
const LEGS = ['quads', 'hamstrings', 'calves'] as const;

interface DayIconData {
  id: string;
  name: string;
  /** Empty for icons that are not a body. */
  muscles: readonly DayMuscle[];
  /** Only when the side of the body can't be worked out from the muscles. */
  view?: 'front' | 'back';
}

/** Every icon for a workout day. The drawing follows from `muscles`, see `DayIcon`. */
export const DAY_ICON_SECTIONS = [
  {
    title: 'Splits',
    icons: [
      { id: 'full-body', name: 'Full body', muscles: ['chest', 'back', 'shoulders', ...ARMS, 'core', ...LEGS] },
      { id: 'upper-body', name: 'Upper body', muscles: ['chest', 'back', 'shoulders', ...ARMS] },
      { id: 'lower-body', name: 'Lower body', muscles: LEGS, view: 'back' },
      { id: 'push', name: 'Push', muscles: ['chest', 'shoulders', 'triceps'] },
      { id: 'pull', name: 'Pull', muscles: ['back', 'shoulders', 'biceps'] },
      { id: 'legs', name: 'Legs', muscles: LEGS },
    ],
  },
  {
    title: 'One muscle',
    icons: [
      { id: 'chest', name: 'Chest', muscles: ['chest'] },
      { id: 'back', name: 'Back', muscles: ['back'] },
      { id: 'shoulders', name: 'Shoulders', muscles: ['shoulders'] },
      { id: 'biceps', name: 'Biceps', muscles: ['biceps'] },
      { id: 'triceps', name: 'Triceps', muscles: ['triceps'] },
      { id: 'arms', name: 'Arms', muscles: ARMS },
      { id: 'core', name: 'Core', muscles: ['core'] },
      { id: 'quads', name: 'Quads', muscles: ['quads'] },
      { id: 'hamstrings', name: 'Glutes & hams', muscles: ['hamstrings'] },
      { id: 'calves', name: 'Calves', muscles: ['calves'] },
    ],
  },
  {
    title: 'Combinations',
    icons: [
      { id: 'chest-triceps', name: 'Chest & tri', muscles: ['chest', 'triceps'] },
      { id: 'chest-biceps', name: 'Chest & bi', muscles: ['chest', 'biceps'] },
      { id: 'chest-back', name: 'Chest & back', muscles: ['chest', 'back'] },
      { id: 'chest-shoulders', name: 'Chest & shoulders', muscles: ['chest', 'shoulders'] },
      { id: 'chest-arms', name: 'Chest & arms', muscles: ['chest', ...ARMS] },
      { id: 'chest-core', name: 'Chest & core', muscles: ['chest', 'core'] },
      { id: 'chest-legs', name: 'Chest & legs', muscles: ['chest', ...LEGS] },
      { id: 'back-biceps', name: 'Back & bi', muscles: ['back', 'biceps'] },
      { id: 'back-triceps', name: 'Back & tri', muscles: ['back', 'triceps'] },
      { id: 'back-shoulders', name: 'Back & shoulders', muscles: ['back', 'shoulders'] },
      { id: 'back-arms', name: 'Back & arms', muscles: ['back', ...ARMS] },
      { id: 'back-core', name: 'Back & core', muscles: ['back', 'core'] },
      { id: 'back-legs', name: 'Back & legs', muscles: ['back', ...LEGS] },
      { id: 'shoulders-biceps', name: 'Shoulders & bi', muscles: ['shoulders', 'biceps'] },
      { id: 'shoulders-triceps', name: 'Shoulders & tri', muscles: ['shoulders', 'triceps'] },
      { id: 'shoulders-arms', name: 'Shoulders & arms', muscles: ['shoulders', ...ARMS] },
      { id: 'shoulders-core', name: 'Shoulders & core', muscles: ['shoulders', 'core'] },
      { id: 'shoulders-legs', name: 'Shoulders & legs', muscles: ['shoulders', ...LEGS] },
      { id: 'arms-core', name: 'Arms & core', muscles: [...ARMS, 'core'] },
      { id: 'arms-legs', name: 'Arms & legs', muscles: [...ARMS, ...LEGS] },
      { id: 'legs-core', name: 'Legs & core', muscles: [...LEGS, 'core'] },
    ],
  },
  {
    title: 'Other',
    icons: [
      { id: 'cardio', name: 'Cardio', muscles: [] },
      { id: 'dumbbell', name: 'Dumbbell', muscles: [] },
    ],
  },
] as const satisfies readonly { title: string; icons: readonly DayIconData[] }[];

export type DayIconId = (typeof DAY_ICON_SECTIONS)[number]['icons'][number]['id'];
export type DayIconInfo = DayIconData & { id: DayIconId };

export const DAY_ICONS: readonly DayIconInfo[] = DAY_ICON_SECTIONS.flatMap((section): readonly DayIconInfo[] => section.icons);
export const DAY_ICON_IDS: readonly DayIconId[] = DAY_ICONS.map((icon) => icon.id);

/** What a workout day can have as its icon: one from the list, or my own. */
export type DayIconChoice = DayIconId | CustomDayIcon;
