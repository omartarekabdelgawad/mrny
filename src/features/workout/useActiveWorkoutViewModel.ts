import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { refreshAwards } from '../../data/services/refreshAwards';
import { unlockSound } from '../../data/services/sound';
import { formatClock, plural } from '../../domain/format';
import { adjustRest, restState, startRest } from '../../domain/restTimer';
import { REST_STEP_SECONDS } from '../../domain/settings';
import type { SessionDetail } from '../../models/types';
import { useSessionEditor, type ExerciseCardData, type SetRow } from './useSessionEditor';

/** /workout?start=empty starts without a workout day. */
export const EMPTY_WORKOUT = 'empty';

export function useActiveWorkoutViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const now = useNow(500);
  const [params, setParams] = useSearchParams();
  const startId = params.get('start');
  const [prepared, setPrepared] = useState<SessionDetail | null>(null);
  const [started, setStarted] = useState(false);
  const stored = useLiveQuery(async () => {
    const active = await repos.sessions.getActive();
    return active ? repos.sessions.getDetail(active.id) : null;
  }, [repos]);
  const settings = useLiveQuery(() => repos.settings.get(), [repos]);
  const [dialog, setDialog] = useState<'unticked' | 'finish' | 'nothing' | 'discard' | null>(null);
  const leaving = useRef(false);

  // Build the workout, but don't save it: that happens when Start is held.
  useEffect(() => {
    if (!startId) return;
    let cancelled = false;
    const prepare = async () => {
      const template = startId === EMPTY_WORKOUT ? null : await repos.templates.get(startId);
      const { name, exerciseIds } = template ?? { name: 'Workout', exerciseIds: [] };
      const next = await repos.sessions.prepare({ name, templateId: template?.id, exerciseIds });
      if (!cancelled) setPrepared(next);
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [repos, startId]);

  // From now on the saved workout counts.
  if (stored && prepared) setPrepared(null);
  const detail = stored ?? prepared;
  const ready = !stored && prepared !== null && !started;
  const start = async () => {
    if (!prepared) return;
    setStarted(true);
    setPrepared({ ...prepared, session: { ...prepared.session, startedAt: Date.now() } });
    await repos.sessions.begin(prepared);
    setParams({}, { replace: true });
  };

  const session = detail?.session;
  const sessionId = session?.id ?? '';
  const editor = useSessionEditor(detail, () => {
    void repos.sessions.setRest(sessionId, startRest(settings?.defaultRestSeconds ?? 90, Date.now()));
  });

  // No running workout (for example after a reload on this address): go home.
  useEffect(() => {
    if (stored === null && !prepared && !startId && !leaving.current) void navigate('/', { replace: true });
  }, [stored, prepared, startId, navigate]);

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
    ready,
    start: () => void start(),
    clock: ready ? formatClock(0) : formatClock(now - (session?.startedAt ?? now)),
    rest:
      rest.phase === 'running'
        ? { phase: rest.phase, text: formatClock(rest.secondsLeft * 1000), progress: rest.progress }
        : { phase: rest.phase, text: '', progress: 0 },
    restLess: () => changeRest(-REST_STEP_SECONDS),
    restMore: () => changeRest(REST_STEP_SECONDS),
    stopRest: () => void repos.sessions.setRest(sessionId, undefined),
    editor: {
      ...editor,
      layoutKey: `${editor.layoutKey},${rest.phase}`,
      toggleSet: (set: SetRow, card: Pick<ExerciseCardData, 'entryId' | 'isCardio'>) => {
        unlockSound();
        return editor.toggleSet(set, card);
      },
    },
    dialog,
    untickedText: `${plural(unticked, 'set')} ${unticked === 1 ? "isn't" : "aren't"} ticked and won't be saved.`,
    tickedText: `${plural(sets.length, 'set')} logged. The timer stops and the workout is saved.`,
    closeDialog: () => setDialog(null),
    minimise: () => void navigate('/'),
    askFinish: () => {
      if (unticked === sets.length) setDialog('nothing');
      else if (unticked > 0) setDialog('unticked');
      else setDialog('finish');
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
