import { expect, it } from 'vitest';
import { DAY_ICONS } from '../models/dayIcons';
import { dayIconOf, guessDayIcon, ownIcons } from './dayIcon';

it('reads the split from the name', () => {
  const names: [string, string][] = [
    ['Chest & Triceps', 'chest-triceps'],
    ['Back and bi', 'back-biceps'],
    ['LEGS', 'legs'],
    ['Leg day', 'legs'],
    ['Full Body A', 'full-body'],
    ['Upper 2', 'upper-body'],
    ['Lower', 'lower-body'],
    ['Push', 'push'],
    ['Pull day', 'pull'],
    ['Arms', 'arms'],
    ['Bi & tri', 'arms'],
    ['Chest, shoulders & triceps', 'push'],
    ['Shoulders + abs', 'shoulders-core'],
    ['Legs and shoulders', 'shoulders-legs'],
    ['Glutes', 'hamstrings'],
    ['Quads & calves', 'legs'],
    ['Chest back biceps', 'upper-body'],
    ['Back chest legs', 'full-body'],
    ['Cardio', 'cardio'],
  ];
  for (const [name, icon] of names) expect([name, guessDayIcon(name, [])]).toEqual([name, icon]);
});

it('looks at the exercises when the name says nothing', () => {
  expect(guessDayIcon('Monday', ['Back', 'Back', 'Biceps'])).toBe('back-biceps');
  expect(guessDayIcon('Monday', ['Quads', 'Hamstrings', 'Calves'])).toBe('legs');
  expect(guessDayIcon('Monday', ['Cardio'])).toBe('cardio');
  expect(guessDayIcon('Monday', [])).toBe('dumbbell');
});

it('always keeps the icon I chose', () => {
  expect(dayIconOf({ name: 'Back', exerciseIds: [], icon: 'arms' }, () => undefined)).toBe('arms');
  expect(dayIconOf({ name: 'A', exerciseIds: ['x'] }, () => 'Chest')).toBe('chest');
});

it('offers each icon I made once', () => {
  const icon = { muscles: ['chest', 'calves'], view: 'front' } as const;
  const same = { muscles: ['calves', 'chest'], view: 'front' } as const;
  expect(ownIcons([{ icon }, { icon: 'back' }, {}, { icon: same }, { icon: { ...icon, view: 'back' } }])).toHaveLength(2);
});

it('has no double ids', () => {
  expect(new Set(DAY_ICONS.map((icon) => icon.id)).size).toBe(DAY_ICONS.length);
});
