import { addDays, addMonths, differenceInCalendarDays, format, startOfMonth } from 'date-fns';

/** Three round grid lines that contain all values, e.g. 72.5 to 80 → 70, 75, 80. */
export function weightTicks(values: number[]): [number, number, number] {
  const low = Math.min(...values);
  const high = Math.max(...values);
  for (let size = 1; ; size *= 10) {
    for (const step of [1, 2, 2.5, 5].map((base) => base * size)) {
      const start = Math.floor(low / step) * step;
      if (start + 2 * step >= high) return [start, start + step, start + 2 * step];
    }
  }
}

export interface DateTick {
  at: number;
  label: string;
}

/** Month names for long ranges, days for short ones. At most 5 labels. */
export function dateTicks(from: number, to: number): DateTick[] {
  const days = differenceInCalendarDays(to, from);
  if (days < 1) return [{ at: from, label: format(from, 'd MMM') }];
  if (days < 62) {
    const count = Math.min(3, days);
    return Array.from({ length: count + 1 }, (_, i) => {
      const at = i === count ? to : addDays(from, Math.round((days * i) / count)).getTime();
      return { at, label: format(at, 'd MMM') };
    });
  }
  const months: number[] = [];
  for (let month = startOfMonth(addMonths(from, 1)); month.getTime() <= to; month = addMonths(month, 1)) {
    months.push(month.getTime());
  }
  const step = Math.ceil(months.length / 5);
  const pattern = days > 366 ? 'MMM yy' : 'MMM';
  return months.filter((_, index) => index % step === 0).map((at) => ({ at, label: format(at, pattern) }));
}
