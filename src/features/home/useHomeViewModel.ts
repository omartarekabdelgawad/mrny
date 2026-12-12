import { addDays } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { isInstalled } from '../../data/services/environment';
import { dayIconOf } from '../../domain/dayIcon';
import { formatClock, formatDay, plural } from '../../domain/format';
import { backupDue, daysSinceBackup } from '../../domain/settings';
import { sessionsInWeek } from '../../domain/stats';
import { computeStreak } from '../../domain/streak';
import { dayKey, WEEKDAYS, weekStart } from '../../domain/weeks';
import type { DayIconChoice } from '../../models/dayIcons';
import { useBackupExport } from '../settings/useBackupExport';
import { EMPTY_WORKOUT } from '../workout/useActiveWorkoutViewModel';

const CHIPS = 3;

export interface DayCard {
  id: string;
  name: string;
  meta: string;
  icon: DayIconChoice;
  chips: string[];
}

export function useHomeViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const data = useLiveQuery(async () => {
    const [templates, exercises, history, settings, active] = await Promise.all([
      repos.templates.getAll(),
      repos.exercises.getAll(),
      repos.sessions.getHistory(),
      repos.settings.get(),
      repos.sessions.getActive(),
    ]);
    return { templates, exercises, history, settings, active };
  }, [repos]);
  const [asking, setAsking] = useState<{ name: string; startId: string } | null>(null);
  const now = useNow(data?.active ? 1000 : 60_000);
  const due = data ? backupDue(data.settings, data.history.length, now) : false;
  // Only loaded when the reminder shows. The tap on "Back up now" can't wait for it.
  const backupData = useLiveQuery(() => (due ? repos.backup.readAll() : undefined), [repos, due]);
  const exportBackup = useBackupExport(backupData);

  if (!data) return null;
  const { templates, exercises, history, settings, active } = data;

  const thisWeek = sessionsInWeek(history, now);
  const trainedDays = new Set(thisWeek.map((item) => dayKey(item.session.startedAt)));
  const firstDay = weekStart(now);
  const days = WEEKDAYS.map((name, index) => {
    const key = dayKey(addDays(firstDay, index));
    return { name, letter: name.charAt(0), trained: trainedDays.has(key), today: key === dayKey(now) };
  });

  const goal = settings.weeklyGoal;
  const left = goal - thisWeek.length;
  const streak = computeStreak(history.map((item) => item.session.startedAt), settings.weeklyGoalHistory, now).current;

  const names = new Map(exercises.map((exercise) => [exercise.id, exercise.name]));
  const groups = new Map(exercises.map((exercise) => [exercise.id, exercise.muscleGroup]));
  const cards: DayCard[] = templates.map((template) => {
    const last = history.findLast((item) => item.session.templateId === template.id);
    const exerciseNames = template.exerciseIds.map((id) => names.get(id) ?? '');
    const extra = exerciseNames.length - CHIPS;
    return {
      id: template.id,
      name: template.name,
      meta: `${plural(exerciseNames.length, 'exercise')} · ${last ? `Last done ${formatDay(last.session.startedAt, now)}` : 'Not done yet'}`,
      icon: dayIconOf(template, (id) => groups.get(id)),
      chips: [...exerciseNames.slice(0, CHIPS), ...(extra > 0 ? [`+${extra}`] : [])],
    };
  });

  const installed = isInstalled();
  return {
    ring: {
      text: `${thisWeek.length}/${goal}`,
      fraction: Math.min(1, thisWeek.length / goal),
      headline: left > 0 ? `${left} more to go` : 'Goal hit',
    },
    days,
    streak: streak > 0 ? `${streak}-week streak` : 'Start a streak',
    cards,
    resume: active ? { name: active.name, clock: formatClock(now - active.startedAt) } : null,
    compact: settings.compactDays ?? false,
    toggleCompact: () => void repos.settings.setCompactDays(!settings.compactDays),
    backup: due && {
      text: backupText(daysSinceBackup(settings, now), history.length),
      ready: Boolean(backupData),
      now: () => void exportBackup(),
      later: () => void repos.settings.remindBackupLater(Date.now()),
    },
    showInstallHint: !installed,
    /** After the question for a nickname, so there is only one sheet at a time. */
    showDataWarning: installed && !settings.warningSeen && settings.nickname !== undefined,
    dismissDataWarning: () => void repos.settings.markWarningSeen(),
    startDay: (id: string) => {
      const template = templates.find((item) => item.id === id);
      if (template) setAsking({ name: template.name, startId: template.id });
    },
    logPast: () => void navigate(`/history?log=${dayKey(now)}`),
    startEmpty: () => setAsking({ name: 'an empty workout', startId: EMPTY_WORKOUT }),
    /** "Are you sure?" before any workout. The workout itself starts on the next screen. */
    asking: asking && { title: `Start ${asking.name}?` },
    cancelStart: () => setAsking(null),
    confirmStart: () => {
      if (asking) void navigate(`/workout?start=${asking.startId}`);
    },
  };
}

function backupText(days: number | null, workouts: number): string {
  if (days === null) return `You have ${plural(workouts, 'workout')} and no backup yet. If this phone is lost or MRNY is deleted, they are gone.`;
  return `Your last backup was ${plural(days, 'day')} ago. Save a new one, so your latest workouts are safe too.`;
}
