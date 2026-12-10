import { expect, it } from 'vitest';
import { dateTicks, weightTicks } from './chart';

it('finds round grid lines around the values', () => {
  expect(weightTicks([72.5, 75, 80])).toEqual([70, 75, 80]);
  expect(weightTicks([60])).toEqual([60, 61, 62]);
  expect(weightTicks([0, 0])).toEqual([0, 1, 2]);
  const [low, , high] = weightTicks([100, 340]);
  expect(low).toBeLessThanOrEqual(100);
  expect(high).toBeGreaterThanOrEqual(340);
});

it('labels months on long ranges and days on short ones', () => {
  const at = (day: string) => new Date(day).getTime();
  expect(dateTicks(at('2026-09-14'), at('2026-12-10')).map((tick) => tick.label)).toEqual(['Oct', 'Nov', 'Dec']);
  expect(dateTicks(at('2026-12-01'), at('2026-12-10')).length).toBe(4);
  expect(dateTicks(at('2026-12-01'), at('2026-12-01')).length).toBe(1);
  expect(dateTicks(at('2024-01-01'), at('2026-12-10')).length).toBeLessThanOrEqual(5);
});
