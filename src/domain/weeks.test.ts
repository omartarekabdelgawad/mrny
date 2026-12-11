import { expect, it } from 'vitest';
import { dayOfWeek, WEEKDAYS, weekKey } from './weeks';

it('starts the week on Saturday', () => {
  expect(WEEKDAYS[0]).toBe('Saturday');
  expect(WEEKDAYS[6]).toBe('Friday');
  expect(weekKey(new Date('2026-12-05T00:00'))).toBe('2026-12-05');
  expect(weekKey(new Date('2026-12-11T23:59'))).toBe('2026-12-05');
  expect(weekKey(new Date('2026-12-12T00:00'))).toBe('2026-12-12');
});

it('counts the days before a date in its week', () => {
  expect(dayOfWeek(new Date(2026, 11, 5))).toBe(0);
  expect(dayOfWeek(new Date(2026, 11, 11))).toBe(6);
});
