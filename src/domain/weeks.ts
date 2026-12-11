import { addDays, format, parseISO, startOfWeek } from 'date-fns';

/** Change this one number to start the week on another day: 0 = Sunday … 6 = Saturday. */
const FIRST_WEEKDAY = 6;

/** The weekdays in the order of the week, starting with Saturday. 4 Jan 1970 was a Sunday. */
export const WEEKDAYS = Array.from({ length: 7 }, (_, index) =>
  format(addDays(new Date(1970, 0, 4), FIRST_WEEKDAY + index), 'EEEE'),
);

/** Weeks run Saturday to Friday, in local time. */
export function weekStart(date: number | Date): Date {
  return startOfWeek(date, { weekStartsOn: FIRST_WEEKDAY });
}

/** The first day of a week as "yyyy-MM-dd". Sorts correctly as plain text. */
export function weekKey(date: number | Date): string {
  return dayKey(weekStart(date));
}

/** How many days of the week are over before this one: 0 on Saturday, 6 on Friday. */
export function dayOfWeek(date: Date): number {
  return (date.getDay() - FIRST_WEEKDAY + 7) % 7;
}

export function dayKey(date: number | Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function fromDayKey(key: string): Date {
  return parseISO(key);
}
