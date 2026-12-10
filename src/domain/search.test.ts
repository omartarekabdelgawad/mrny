import { describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '../data/seed/exercises';
import { MACHINE_ICON_IDS } from '../models/machineIcons';
import { highlightMatch, searchExercises, searchIcons, suggestIcon } from './search';

const names = (query: string, filter?: Parameters<typeof searchExercises>[2]) =>
  searchExercises(SEED_EXERCISES, query, filter).map((exercise) => exercise.name);

describe('seed exercises', () => {
  it('have unique ids and use every icon', () => {
    expect(new Set(SEED_EXERCISES.map((exercise) => exercise.id)).size).toBe(SEED_EXERCISES.length);
    const used = new Set(SEED_EXERCISES.map((exercise) => exercise.iconId));
    expect(MACHINE_ICON_IDS.filter((id) => !used.has(id))).toEqual([]);
  });
});

describe('searchExercises', () => {
  it('finds exercises by alias', () => {
    expect(names('pec fly')).toContain('Pec Deck');
  });

  it('finds every rowing exercise', () => {
    const found = names('row');
    for (const name of ['Barbell Row', 'Seated Cable Row', 'T-Bar Row', 'Chest-Supported Row', 'Rowing Machine']) {
      expect(found).toContain(name);
    }
  });

  it('ignores case, punctuation and spaces', () => {
    expect(names('  T BAR ')).toContain('T-Bar Row');
    expect(names('pullup')).toContain('Pull-up');
    expect(names('pull   up')[0]).toBe('Pull-up');
  });

  it('ranks name starts, then other name matches, then aliases', () => {
    const found = names('leg');
    expect(found[0]).toBe('Leg Extension');
    expect(found.indexOf('Leg Press')).toBeLessThan(found.indexOf('Lying Leg Curl'));
    expect(found.indexOf('Lying Leg Curl')).toBeLessThan(found.indexOf('Hack Squat') === -1 ? Infinity : found.indexOf('Hack Squat'));
    const fly = names('fly');
    expect(fly.indexOf('DB Fly')).toBeLessThan(fly.indexOf('Cable Crossover'));
  });

  it('sorts A to Z without a query and applies the filter', () => {
    const arms = names('', 'Arms');
    expect(arms).toEqual([...arms].sort((a, b) => a.localeCompare(b)));
    expect(arms).toContain('Dips');
    expect(names('', 'Legs')).toContain('Hip Thrust');
    expect(names('press', 'Legs')).toEqual(['Leg Press']);
  });

  it('returns nothing for nonsense', () => {
    expect(names('zzz')).toEqual([]);
  });
});

describe('highlightMatch', () => {
  it('marks the matched part', () => {
    expect(highlightMatch('Bench Press', 'PRESS')).toEqual([
      { text: 'Bench ', match: false },
      { text: 'Press', match: true },
    ]);
    expect(highlightMatch('Pull-up', 'pullup')).toEqual([{ text: 'Pull-up', match: true }]);
    expect(highlightMatch('T-Bar Row', 't bar')).toEqual([
      { text: 'T-Bar', match: true },
      { text: ' Row', match: false },
    ]);
  });

  it('leaves names alone when an alias matched', () => {
    expect(highlightMatch('Pec Deck', 'butterfly')).toEqual([{ text: 'Pec Deck', match: false }]);
  });
});

describe('icons', () => {
  it('searches labels and keywords', () => {
    expect(searchIcons('row').map((icon) => icon.id)).toContain('rowing-machine');
    expect(searchIcons('')).toHaveLength(50);
  });

  it('suggests an icon from the name, or from the equipment', () => {
    expect(suggestIcon('Leg Press', 'Machine')).toBe('leg-press');
    expect(suggestIcon('my lat pulldown', 'Cable')).toBe('lat-pulldown');
    expect(suggestIcon('Something new', 'Kettlebell')).toBe('kettlebell');
  });
});
