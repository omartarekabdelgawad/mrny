import { expect, it } from 'vitest';
import { cleanNickname, praiseAward, praiseWorkout } from './praise';

it('speaks to me by name', () => {
  expect(praiseWorkout('a', 0, 'Sam')).toMatch(/^[A-Z][a-z ]+, Sam!$/);
  expect(praiseAward('streak-2', 'Sam')).toMatch(/, Sam!$/);
});

it('works without a nickname', () => {
  expect(praiseWorkout('a', 0)).toMatch(/^[A-Za-z ]+!$/);
  expect(praiseWorkout('a', 0, '')).not.toContain(',');
});

it('keeps the same line for the same workout, and has others for records', () => {
  expect(praiseWorkout('abc', 0, 'Sam')).toBe(praiseWorkout('abc', 0, 'Sam'));
  expect(praiseWorkout('abc', 1, 'Sam')).not.toBe(praiseWorkout('abc', 0, 'Sam'));
});

it('tidies up what was typed', () => {
  expect(cleanNickname('  Big   Sam ')).toBe('Big Sam');
  expect(cleanNickname('x'.repeat(50))).toHaveLength(20);
});
