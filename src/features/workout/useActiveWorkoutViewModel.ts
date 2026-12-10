import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { refreshAwards } from '../../data/services/refreshAwards';
import { unlockSound } from '../../data/services/sound';
import { formatClock, plural } from '../../domain/format';
import { adjustRest, restState, startRest } from '../../domain/restTimer';
import { REST_STEP_SECONDS } from '../../domain/settings';
import { useSessionEditor, type SetRow } from './useSessionEditor';

export function useActiveWorkoutViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const now = useNow(500);
  const detail = useLiveQuery(async () => {
    const active = await repos.sessions.getActive();
    return active ? repos.sessions.getDetail(active.id) : null;
  }, [repos]);
  const settings = useLiveQuery(() => repos.settings.get(), [repos]);
  const [dialog, setDialog] = useState<'unticked' | 'nothing' | 'discard' | null>(null);
  const leaving = useRef(false);

  const session = detail?.session;
  const sessionId = session?.id ?? '';
  const editor = useSessionEditor(detail, () => {
    void repos.sessions.setRest(sessionId, startRest(settings?.defaultRestSeconds ?? 90, Date.now()));
  });

  // No running workout (for example after a reload on this address): go home.
  useEffect(() => {
    if (detail === null && !leaving.current) void navigate('/', { replace: true });
  }, [detail, navigate]);

  const sets = editor.cards.flatMap((card) => card.sets);
  const unticked = sets.filter((set) => !set.completed).length;

  const finish = async () => {
    if (leaving.current) return;
    leaving.current = true;
    await repos.sessions.finish(sessionId, Date.now());
    const newAwards = await refreshAwards(repos, { celebrate: true, sessionId });
    void navigate(`/${newAwards ? 'unlocked' : 'summary'}/${sessionId}`, { replace: true });
  };

  const rest = restState(session?.rest, now);
  const changeRest = (seconds: number) => {
    if (session?.rest) void repos.sessions.setRest(sessionId, adjustRest(session.rest, seconds, Date.now()));
  };

  return {
    loading: !detail,
    name: session?.name ?? '',
    clock: formatClock(now - (session?.startedAt ?? now)),
    rest:
      rest.phase === 'running'
        ? { phase: rest.phase, text: formatClock(rest.secondsLeft * 1000), progress: rest.progress }
        : { phase: rest.phase, text: '', progress: 0 },
    restLess: () => changeRest(-REST_STEP_SECONDS),
    restMore: () => changeRest(REST_STEP_SECONDS),
    stopRest: () => void repos.sessions.setRest(sessionId, undefined),
    editor: {
      ...editor,
      toggleSet: (set: SetRow) => {
        unlockSound();
        return editor.toggleSet(set);
      },
    },
    dialog,
    untickedText: `${plural(unticked, 'set')} ${unticked === 1 ? "isn't" : "aren't"} ticked and won't be saved.`,
    closeDialog: () => setDialog(null),
    minimise: () => void navigate('/'),
    askFinish: () => {
      if (unticked === sets.length) setDialog('nothing');
      else if (unticked > 0) setDialog('unticked');
      else void finish();
    },
    finish: () => void finish(),
    askDiscard: () => {
      editor.close();
      setDialog('discard');
    },
    discard: async () => {
      leaving.current = true;
      await repos.sessions.remove(sessionId);
      void navigate('/', { replace: true });
    },
  };
}
