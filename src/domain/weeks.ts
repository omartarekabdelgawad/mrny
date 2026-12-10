import { format, parseISO, startOfWeek } from 'date-fns';

/** Weeks run Monday to Sunday, in local time. */
export function weekStart(date: number | Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

/** The Monday of a week as "yyyy-MM-dd". Sorts correctly as plain text. */
export function weekKey(date: number | Date): string {
  return dayKey(weekStart(date));
}

export function dayKey(date: number | Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function fromDayKey(key: string): Date {
  return parseISO(key);
}
