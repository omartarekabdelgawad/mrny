import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { keepStorage } from '../data/services/environment';
import { playRestOver } from '../data/services/sound';
import { keepScreenOn } from '../data/services/wakeLock';
import { useRepositories } from './RepositoriesContext';
import { NO_TRANSITION, usePageTransition } from './usePageTransition';

export type TabId = 'workout' | 'history' | 'progress' | 'exercises';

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
  const [showIntro, setShowIntro] = useState(true);

  // Start-up: open the database and return to a workout that was still running.
  useEffect(() => {
    let cancelled = false;
    void keepStorage();
    repos.sessions.getActive().then(
      (active) => {
        if (cancelled) return;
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
    showIntro,
    finishIntro: () => setShowIntro(false),
    phase,
    /** The page to show. It can be one frame behind the address, see usePageTransition. */
    location,
    tab: activeTab(pathname),
    showTabs: !FULL_SCREEN.test(pathname),
  };
}
