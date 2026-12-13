import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useRepositories } from '../../app/RepositoriesContext';
import { useNow } from '../../app/useNow';
import { refreshAwards } from '../../data/services/refreshAwards';
import { unlockSound } from '../../data/services/sound';
import { formatClock, formatNumber, plural } from '../../domain/format';
import { adjustRest, restState, startRest } from '../../domain/restTimer';
import { REST_STEP_SECONDS } from '../../domain/settings';
import type { SessionDetail } from '../../models/types';
import { useSessionEditor, type ExerciseCardData, type SetRow } from './useSessionEditor';

/** /workout?start=empty starts without a workout day. */
export const EMPTY_WORKOUT = 'empty';

/** After the last set, the workout finishes by itself after this long, unless I keep training. */
export const AUTO_FINISH_MS = 5000;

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
  // Stays big for the next rests too, until I make it small again.
  const [bigRest, setBigRest] = useState(false);
  const [dialog, setDialog] = useState<'unticked' | 'finish' | 'nothing' | 'discard' | null>(null);
  /** The countdown after the last set, or "Keep training" was tapped. */
  const [autoFinish, setAutoFinish] = useState<{ endsAt: number } | 'kept' | null>(null);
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

  // Every set ticked: start the countdown. A set that opens again (added, unticked) stops it, and lets it start again later.
  const allDone = !ready && sets.length > 0 && unticked === 0;
  if (allDone && autoFinish === null) setAutoFinish({ endsAt: now + AUTO_FINISH_MS });
  if (!allDone && autoFinish !== null) setAutoFinish(null);
  const counting = typeof autoFinish === 'object' && autoFinish !== null ? autoFinish : null;

  const finish = async () => {
    if (leaving.current) return;
    leaving.current = true;
    await repos.sessions.finish(sessionId, Date.now());
    const newAwards = await refreshAwards(repos, { celebrate: true, sessionId });
    void navigate(`/${newAwards ? 'unlocked' : 'summary'}/${sessionId}`, { replace: true });
  };

  useEffect(() => {
    if (counting && now >= counting.endsAt) void finish();
    // `finish` is safe to call twice: it stops itself with `leaving`.
  }, [now, counting]);

  const rest = restState(session?.rest, now);
  const changeRest = (seconds: number) => {
    if (session?.rest) void repos.sessions.setRest(sessionId, adjustRest(session.rest, seconds, Date.now()));
  };

  const nextCard = editor.cards.find((card) => card.sets.some((set) => set.isCurrent));
  const nextSet = nextCard?.sets.find((set) => set.isCurrent);

  return {
    loading: !detail,
    /** Full screen while I want it, and always when the rest is over. */
    // The countdown to the end comes first: no rest is needed after the last set.
    restScreen: !counting && (rest.phase === 'over' || (bigRest && rest.phase === 'running')),
    autoFinish: counting && {
      seconds: Math.max(0, Math.ceil((counting.endsAt - now) / 1000)),
      progress: Math.max(0, Math.min(1, (counting.endsAt - now) / AUTO_FINISH_MS)),
    },
    keepTraining: () => setAutoFinish('kept'),
    openRest: () => setBigRest(true),
    closeRest: () => setBigRest(false),
    next:
      nextCard && nextSet
        ? {
            name: nextCard.name,
            detail: [
              `Set ${nextSet.number} of ${nextCard.sets.length}`,
              nextSet.weightKg !== null && !nextCard.isCardio ? `${formatNumber(nextSet.weightKg)} kg` : null,
              nextSet.reps !== null ? `${nextSet.reps} ${nextCard.isCardio ? 'min' : 'reps'}` : null,
            ]
              .filter(Boolean)
              .join(' · '),
          }
        : null,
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
