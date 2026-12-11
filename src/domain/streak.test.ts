import { describe, expect, it } from 'vitest';
import { computeStreak, goalForWeek } from './streak';

const at = (...dates: string[]) => dates.map((date) => new Date(date).getTime());
const now = new Date('2026-12-10T12:00').getTime(); // Thursday, week of Sat 5 Dec
const goal = (n: number) => [{ fromWeek: '2026-01-05', goal: n }];

describe('computeStreak', () => {
  it('is zero without workouts', () => {
    expect(computeStreak([], goal(1), now)).toEqual({ current: 0, best: 0 });
  });

  it('counts past weeks and adds this week only once it is hit', () => {
    const past = at('2026-11-24T18:00', '2026-12-01T18:00');
    expect(computeStreak(past, goal(1), now).current).toBe(2);
    expect(computeStreak([...past, ...at('2026-12-08T18:00')], goal(1), now).current).toBe(3);
  });

  it('keeps the streak alive while this week is not hit yet', () => {
    const times = at('2026-11-30T18:00', '2026-12-02T18:00', '2026-12-08T18:00');
    expect(computeStreak(times, goal(2), now)).toEqual({ current: 1, best: 1 });
  });

  it('breaks on an empty week but remembers the best run', () => {
    const times = at('2026-11-02T18:00', '2026-11-10T18:00', '2026-11-17T18:00', '2026-12-01T18:00');
    expect(computeStreak(times, goal(1), now)).toEqual({ current: 1, best: 3 });
  });

  it('is over when last week was missed', () => {
    expect(computeStreak(at('2026-11-24T18:00'), goal(1), now)).toEqual({ current: 0, best: 1 });
  });

  it('puts Friday 23:59 and Saturday 00:00 in different weeks', () => {
    const times = at('2026-12-04T23:59', '2026-12-05T00:00');
    expect(computeStreak(times, goal(1), now).current).toBe(2);
    expect(computeStreak(times, goal(2), now).current).toBe(0);
  });

  it('works across New Year and the clock change', () => {
    const times = at('2026-10-20T18:00', '2026-10-27T18:00', '2026-11-03T18:00');
    expect(computeStreak(times, goal(1), new Date('2026-11-04').getTime()).current).toBe(3);
    const newYear = at('2026-12-28T18:00', '2027-01-04T18:00');
    expect(computeStreak(newYear, goal(1), new Date('2027-01-05').getTime()).current).toBe(2);
  });

  it('judges each week by the goal it had', () => {
    const goals = [
      { fromWeek: '2026-11-23', goal: 1 },
      { fromWeek: '2026-12-07', goal: 3 },
    ];
    const times = at('2026-11-24T18:00', '2026-12-01T18:00', '2026-12-08T18:00');
    expect(computeStreak(times, goals, now).current).toBe(2);
  });

  it('still understands a goal that was saved with the Monday of its week', () => {
    const goals = [
      { fromWeek: '2026-11-30', goal: 4 },
      { fromWeek: '2026-12-07', goal: 2 },
    ];
    expect(goalForWeek('2026-12-05', goals)).toBe(2);
    expect(goalForWeek('2026-11-28', goals)).toBe(4);
  });

  it('uses the first known goal for weeks before it', () => {
    expect(goalForWeek('2025-01-06', [{ fromWeek: '2026-12-07', goal: 3 }])).toBe(3);
  });
});
