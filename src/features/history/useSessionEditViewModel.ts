import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { refreshAwards } from '../../data/services/refreshAwards';
import { useSessionEditor } from '../workout/useSessionEditor';

const MAX_MINUTES = 24 * 60;

/** Sets are saved at once, like in a live workout. Name, date and duration are saved with Done. */
export function useSessionEditViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const goBack = useGoBack(`/history/${id}`);
  const detail = useLiveQuery(() => repos.sessions.getDetail(id), [repos, id]);
  const editor = useSessionEditor(detail);
  const [changes, setChanges] = useState<{ name?: string; startedAt?: string; minutes?: number | null }>({});

  const session = detail?.session;
  const start = session?.startedAt ?? 0;
  const storedStart = format(start, "yyyy-MM-dd'T'HH:mm");
  const storedMinutes = Math.round(((session?.endedAt ?? start) - start) / 60_000);
  const name = changes.name ?? session?.name ?? '';
  const startedAt = changes.startedAt ?? storedStart;
  const minutes = changes.minutes === undefined ? storedMinutes : changes.minutes;
  const startTime = new Date(startedAt).getTime();
  const valid =
    name.trim().length > 0 && Number.isFinite(startTime) && startTime <= Date.now() && minutes !== null && minutes <= MAX_MINUTES;

  return {
    loading: !session,
    editor,
    name,
    startedAt,
    latestStart: format(Date.now(), "yyyy-MM-dd'T'HH:mm"),
    minutes,
    canSave: valid,
    setName: (value: string) => setChanges((old) => ({ ...old, name: value })),
    setStartedAt: (value: string) => setChanges((old) => ({ ...old, startedAt: value })),
    setMinutes: (value: number | null) => setChanges((old) => ({ ...old, minutes: value })),
    done: async () => {
      if (!valid || minutes === null) return;
      // Keep the exact seconds unless the date or the duration was really changed.
      const newStart = startedAt === storedStart ? start : startTime;
      const duration = minutes === storedMinutes ? (session?.endedAt ?? start) - start : minutes * 60_000;
      await repos.sessions.updateInfo(id, { name: name.trim(), startedAt: newStart, endedAt: newStart + duration });
      await repos.sessions.removeUnticked(id);
      await refreshAwards(repos, { celebrate: false });
      goBack();
    },
  };
}
