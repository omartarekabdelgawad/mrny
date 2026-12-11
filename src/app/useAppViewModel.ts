import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { keepStorage } from '../data/services/environment';
import { isFirstTime } from '../domain/settings';
import { playRestOver } from '../data/services/sound';
import { keepScreenOn } from '../data/services/wakeLock';
import { useRepositories } from './RepositoriesContext';
import type { TabId } from './tabs';
import { NO_TRANSITION, usePageTransition } from './usePageTransition';
import { useTabSwipe } from './useTabSwipe';

const FULL_SCREEN = /^\/(workout|summary|unlocked)|^\/exercises\/(new|.+\/edit)$|^\/days\/.+|^\/history\/.+\/edit$/;

function activeTab(path: string): TabId {
  if (path.startsWith('/history')) return 'history';
  if (path.startsWith('/progress')) return 'progress';
  if (path.startsWith('/exercises')) return 'exercises';
  return 'workout';
}

export function useAppViewModel() {
  const repos = useRepositories();
  const navigate = useNavigate();
  const location = usePageTransition();
  const { pathname } = location;
  const [phase, setPhase] = useState<'loading' | 'ready' | 'failed'>('loading');
  const swipe = useTabSwipe(pathname, phase === 'ready');
  const [showIntro, setShowIntro] = useState(true);
  const [firstTime, setFirstTime] = useState(false);

  // Start-up: open the database and return to a workout that was still running.
  useEffect(() => {
    let cancelled = false;
    void keepStorage();
    const opening = Promise.all([
      repos.sessions.getActive(),
      repos.settings.get(),
      repos.templates.getAll(),
      repos.sessions.count(),
    ]);
    opening.then(
      ([active, stored, days, workouts]) => {
        if (cancelled) return;
        setFirstTime(isFirstTime(stored, days.length, workouts));
        if (active) {
          // In the middle of a workout every second counts, so skip the opening animation.
          setShowIntro(false);
          void navigate('/workout', { replace: true, state: NO_TRANSITION });
        }
        setPhase('ready');
      },
      () => {
        if (!cancelled) setPhase('failed');
      },
    );
    return () => {
      cancelled = true;
    };
    // Only once, when the app opens.
  }, [repos]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const settings = useLiveQuery(() => repos.settings.get(), [repos]);
  const active = useLiveQuery(() => repos.sessions.getActive(), [repos]);
  const isActive = Boolean(active);
  const restEndsAt = active?.rest?.endsAt;

  useEffect(() => (isActive ? keepScreenOn() : undefined), [isActive]);

  // The beep lives here so it also sounds on other screens while a workout runs.
  useEffect(() => {
    if (!restEndsAt || restEndsAt <= Date.now()) return;
    const timer = setTimeout(() => {
      // After a pause in the background iOS fires this late. Then a beep makes no sense.
      if (Date.now() - restEndsAt < 3000) playRestOver();
    }, restEndsAt - Date.now());
    return () => clearTimeout(timer);
  }, [restEndsAt]);

  return {
    showsTour: firstTime && !showIntro,
    closeTour: (readDataWarning: boolean) => {
      setFirstTime(false);
      void repos.settings.markTourSeen(readDataWarning);
    },
    /** Once, on the start page, after the opening animation and the tour. */
    asksNickname: phase === 'ready' && !showIntro && !firstTime && pathname === '/' && settings !== undefined && settings.nickname === undefined,
    saveNickname: (nickname: string) => void repos.settings.setNickname(nickname),
    showIntro,
    finishIntro: () => setShowIntro(false),
    phase,
    /** The page to show. It can be one frame behind the address, see usePageTransition. */
    location,
    swipe,
    tab: activeTab(pathname),
    showTabs: !FULL_SCREEN.test(pathname),
  };
}
