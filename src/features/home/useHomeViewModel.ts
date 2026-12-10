import { useEffect, useState } from 'react';
import { browserEnvironment, type AppEnvironment } from '../../data/appEnvironment';
import { getSetupStage, type SetupStage } from '../../domain/setupStage';

const MESSAGES: Record<SetupStage, { headline: string; detail: string }> = {
  saving: {
    headline: 'Getting ready',
    detail: 'Saving MRNY on your phone. Keep this page open for a few seconds.',
  },
  install: {
    headline: 'Add to home screen',
    detail: 'In Safari, tap Share, then Add to Home Screen. Then open MRNY from its icon.',
  },
  ready: {
    headline: 'Ready to train',
    detail: 'MRNY is installed and works without internet.',
  },
};

export interface StatusRow {
  label: string;
  value: string;
  done: boolean;
}

export function useHomeViewModel(environment: AppEnvironment = browserEnvironment) {
  const [offlineReady, setOfflineReady] = useState(false);
  const [online, setOnline] = useState(() => environment.isOnline());

  useEffect(() => {
    let active = true;
    void environment.whenOfflineReady().then(() => {
      if (active) setOfflineReady(true);
    });
    return () => {
      active = false;
    };
  }, [environment]);

  useEffect(
    () => environment.onConnectionChange(() => setOnline(environment.isOnline())),
    [environment],
  );

  const installed = environment.isInstalled();
  const rows: StatusRow[] = [
    { label: 'Saved for offline use', value: offlineReady ? 'Yes' : 'Saving…', done: offlineReady },
    { label: 'Opened from home screen', value: installed ? 'Yes' : 'Not yet', done: installed },
    { label: 'Connection', value: online ? 'Online' : 'Offline', done: online },
  ];

  return { ...MESSAGES[getSetupStage({ installed, offlineReady })], rows };
}
