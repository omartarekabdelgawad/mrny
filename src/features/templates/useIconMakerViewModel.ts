import { useState } from 'react';
import type { CustomDayIcon, DayMuscle } from '../../models/dayIcons';

export interface IconMakerProps {
  start: CustomDayIcon;
  onSave: (icon: CustomDayIcon) => void;
  onClose: () => void;
}

type View = CustomDayIcon['view'];
interface Label {
  muscle: DayMuscle;
  name: string;
  side: 'left' | 'right';
  /** Height of the label, and the spot on the muscle its line points to. Same units as the drawing. */
  labelY: number;
  x: number;
  y: number;
}

/** The body is 48 wide and 88 high. The space beside it is for the labels. */
const STAGE = { x: -18, width: 84, height: 90 };
const SIDES = { Front: 'front', Back: 'back' } as const;

const ARMS: Label[] = [
  { muscle: 'biceps', name: 'Biceps', side: 'left', labelY: 19, x: 8, y: 18.6 },
  { muscle: 'triceps', name: 'Triceps', side: 'right', labelY: 24, x: 41, y: 24.6 },
];
const LABELS: Record<View, Label[]> = {
  front: [
    ...ARMS,
    { muscle: 'shoulders', name: 'Shoulders', side: 'left', labelY: 31, x: 14, y: 21.6 },
    { muscle: 'core', name: 'Core', side: 'left', labelY: 43, x: 21.4, y: 35 },
    { muscle: 'chest', name: 'Chest', side: 'right', labelY: 35.5, x: 29, y: 24.4 },
    { muscle: 'back', name: 'Back', side: 'right', labelY: 47, x: 31, y: 32.6 },
    { muscle: 'quads', name: 'Quads', side: 'right', labelY: 59, x: 29.6, y: 56 },
    { muscle: 'calves', name: 'Calves', side: 'left', labelY: 73, x: 18, y: 72 },
  ],
  back: [
    ...ARMS,
    { muscle: 'shoulders', name: 'Shoulders', side: 'left', labelY: 31, x: 14, y: 21.6 },
    { muscle: 'core', name: 'Lower back', side: 'left', labelY: 43, x: 21, y: 39.4 },
    { muscle: 'back', name: 'Back', side: 'right', labelY: 35.5, x: 29, y: 28 },
    { muscle: 'hamstrings', name: 'Glutes & hams', side: 'right', labelY: 56, x: 30.4, y: 52 },
    { muscle: 'calves', name: 'Calves', side: 'left', labelY: 73, x: 18, y: 72 },
  ],
};

export function useIconMakerViewModel({ start, onSave }: IconMakerProps) {
  const [muscles, setMuscles] = useState<readonly DayMuscle[]>(start.muscles);
  const [view, setView] = useState<View>(start.view);
  // A muscle on the other side of the body would not light up, so it can't be the only one.
  const canSave = LABELS[view].some((label) => muscles.includes(label.muscle));

  return {
    view,
    muscles,
    icon: { muscles, view },
    sides: ['Front', 'Back'] as const,
    side: view === 'front' ? ('Front' as const) : ('Back' as const),
    turn: (side: keyof typeof SIDES) => setView(SIDES[side]),
    toggle: (muscle: DayMuscle) =>
      setMuscles((old) => (old.includes(muscle) ? old.filter((other) => other !== muscle) : [...old, muscle])),
    viewBox: `${STAGE.x} 0 ${STAGE.width} ${STAGE.height}`,
    labels: LABELS[view].map(({ labelY, ...label }) => {
      const edge = label.side === 'left' ? STAGE.x + 8 : STAGE.x + STAGE.width - 8;
      return {
        ...label,
        on: muscles.includes(label.muscle),
        top: `${(labelY / STAGE.height) * 100}%`,
        line: `M${edge} ${labelY}L${label.x} ${label.y}`,
      };
    }),
    canSave,
    save: () => onSave({ muscles: [...muscles], view }),
  };
}
