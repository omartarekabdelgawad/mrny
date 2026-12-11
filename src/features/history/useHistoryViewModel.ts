import { addMonths, format, getDaysInMonth, isSameMonth, setDate, startOfMonth } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { formatDay, formatDuration, formatNumber, plural } from '../../domain/format';
import { groupBy } from '../../domain/groupBy';
import { sessionStats } from '../../domain/stats';
import { dayKey, dayOfWeek, fromDayKey, WEEKDAYS } from '../../domain/weeks';

export function useHistoryViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const now = useNow();
  const history = useLiveQuery(() => repos.sessions.getHistory(), [repos]);
  const drafts = useLiveQuery(() => repos.sessions.getDrafts(), [repos]);
  // In the address (?log=2026-12-10), so Home can open the sheet too.
  const [params, setParams] = useSearchParams();
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const month = addMonths(startOfMonth(now), monthOffset);
  const inMonth = (history ?? []).filter((item) => isSameMonth(item.session.startedAt, month));
  const byDay = groupBy(inMonth, (item) => dayKey(item.session.startedAt));
  const shown = selectedDay ? (byDay.get(selectedDay) ?? []) : inMonth;
  const changeMonth = (by: number) => {
    setMonthOffset((offset) => offset + by);
    setSelectedDay(null);
  };

  return {
    loading: history === undefined,
    month: format(month, 'MMMM yyyy'),
    monthSummary: `${plural(inMonth.length, 'workout')} ${monthOffset === 0 ? 'this month' : `in ${format(month, 'MMMM')}`}`,
    previousMonth: () => changeMonth(-1),
    nextMonth: monthOffset < 0 ? () => changeMonth(1) : undefined,
    weekdays: WEEKDAYS,
    /** Empty cells before the 1st, so it lands under the right weekday. */
    blanks: dayOfWeek(month),
    days: Array.from({ length: getDaysInMonth(month) }, (_, index) => {
      const date = setDate(month, index + 1);
      const key = dayKey(date);
      const trained = byDay.has(key);
      const future = key > dayKey(now);
      return {
        key,
        number: index + 1,
        label: `${format(date, 'EEEE d MMMM')}${trained ? ', trained' : future ? '' : ', log a workout'}`,
        trained,
        today: key === dayKey(now),
        selected: key === selectedDay,
        select: trained
          ? () => setSelectedDay((selected) => (selected === key ? null : key))
          : future
            ? undefined
            : () => setParams({ log: key }, { replace: true }),
      };
    }),
    listTitle: selectedDay ? format(fromDayKey(selectedDay), 'EEEE d MMMM') : 'Sessions',
    showAll: selectedDay ? () => setSelectedDay(null) : undefined,
    emptyText: history?.length ? 'No workouts in this month.' : 'Finish your first workout and it shows up here.',
    sessions: shown
      .map((item) => {
        const stats = sessionStats(item);
        return {
          id: item.session.id,
          name: item.session.name,
          weekday: format(item.session.startedAt, 'EEE'),
          day: format(item.session.startedAt, 'd'),
          meta: `${formatDuration(stats.durationMs)} · ${plural(stats.sets, 'set')} · ${formatNumber(Math.round(stats.volumeKg))} kg`,
          pr: stats.prs ? plural(stats.prs, 'PR') : null,
        };
      })
      .reverse(),
    drafts: (drafts ?? []).map((draft) => ({
      id: draft.id,
      text: `${draft.name} · ${formatDay(draft.startedAt, now)}`,
      open: () => void navigate(`/history/${draft.id}/edit`),
    })),
    logDay: params.get('log'),
    startLog: () => setParams({ log: selectedDay ?? dayKey(now) }, { replace: true }),
    closeLog: () => setParams({}, { replace: true }),
    open: (id: string) => void navigate(`/history/${id}`),
  };
}
