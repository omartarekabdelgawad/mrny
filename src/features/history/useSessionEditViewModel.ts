import { format } from 'date-fns';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { refreshAwards } from '../../data/services/refreshAwards';
import { useSessionEditor } from '../workout/useSessionEditor';

const MAX_MINUTES = 24 * 60;

/**
 * Edits a saved workout, or fills in a draft from "Log past workout".
 * Sets are saved at once, like in a live workout. Name, date and duration are saved with Done.
 */
export function useSessionEditViewModel() {
  const { id = '' } = useParams();
  const repos = useRepositories();
  const navigate = useNavigate();
  const goBack = useGoBack(`/history/${id}`);
  const detail = useLiveQuery(() => repos.sessions.getDetail(id), [repos, id]);
  const editor = useSessionEditor(detail);
  const [changes, setChanges] = useState<{ name?: string; startedAt?: string; minutes?: number | null }>({});

  const [discarding, setDiscarding] = useState(false);

  const session = detail?.session;
  const isDraft = session?.status === 'draft';
  const hasSets = editor.cards.some((card) => card.sets.some((set) => set.completed));
  const start = session?.startedAt ?? 0;
  const storedStart = format(start, "yyyy-MM-dd'T'HH:mm");
  const storedMinutes = Math.round(((session?.endedAt ?? start) - start) / 60_000);
  const name = changes.name ?? session?.name ?? '';
  const startedAt = changes.startedAt ?? storedStart;
  const minutes = changes.minutes === undefined ? storedMinutes : changes.minutes;
  const startTime = new Date(startedAt).getTime();
  const valid =
    hasSets && name.trim().length > 0 && Number.isFinite(startTime) && startTime <= Date.now() && minutes !== null && minutes <= MAX_MINUTES;

  return {
    loading: !session,
    title: isDraft ? 'Log workout' : 'Edit workout',
    hint: !hasSets
      ? 'Tick at least one set to save this workout.'
      : isDraft
        ? "Filled in with last time's numbers. Change what was different, then tap Done."
        : null,
    askDiscard: isDraft ? () => setDiscarding(true) : undefined,
    discarding,
    keep: () => setDiscarding(false),
    discard: async () => {
      await navigate('/history', { replace: true });
      await repos.sessions.remove(id);
    },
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
      if (isDraft) {
        await repos.sessions.finish(id, newStart + duration);
        const newAwards = await refreshAwards(repos, { celebrate: true, sessionId: id });
        void navigate(`/${newAwards ? 'unlocked' : 'summary'}/${id}`, { replace: true });
        return;
      }
      await repos.sessions.removeUnticked(id);
      await refreshAwards(repos, { celebrate: false });
      goBack();
    },
  };
}
