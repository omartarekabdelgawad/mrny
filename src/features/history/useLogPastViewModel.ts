import { format, subHours } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { plural } from '../../domain/format';
import { dayKey, fromDayKey } from '../../domain/weeks';

const DEFAULT_MINUTES = 60;
/** The suggested start when you pick an earlier day in the calendar. */
const DEFAULT_HOUR = 18;

/** `day` is the chosen calendar day. Today starts an hour ago, so the workout isn't in the future. */
function suggestStart(day: string, now: number): string {
  const start = day === dayKey(now) ? subHours(now, 1) : fromDayKey(day).setHours(DEFAULT_HOUR);
  return format(start, "yyyy-MM-dd'T'HH:mm");
}

export function useLogPastViewModel(day: string) {
  const repos = useRepositories();
  const navigate = useNavigate();
  const [startedAt, setStartedAt] = useState(() => suggestStart(day, Date.now()));
  const data = useLiveQuery(async () => {
    const [templates, history] = await Promise.all([repos.templates.getAll(), repos.sessions.getHistory()]);
    return { templates, history };
  }, [repos]);

  const start = new Date(startedAt).getTime();
  const valid = Number.isFinite(start) && start <= Date.now();

  const create = async (name: string, templateId?: string, exerciseIds: string[] = []) => {
    if (!valid) return;
    // Suggest how long this day took last time.
    const last = data?.history.findLast((item) => templateId && item.session.templateId === templateId)?.session;
    const duration = last?.endedAt ? last.endedAt - last.startedAt : DEFAULT_MINUTES * 60_000;
    const id = await repos.sessions.logPast({ name, templateId, exerciseIds, startedAt: start, endedAt: start + duration });
    void navigate(`/history/${id}/edit`, { replace: true });
  };

  return {
    startedAt,
    setStartedAt,
    latestStart: format(Date.now(), "yyyy-MM-dd'T'HH:mm"),
    valid,
    days: (data?.templates ?? []).map((template) => ({
      id: template.id,
      name: template.name,
      detail: plural(template.exerciseIds.length, 'exercise'),
      choose: () => void create(template.name, template.id, template.exerciseIds),
    })),
    chooseEmpty: () => void create('Workout'),
  };
}
