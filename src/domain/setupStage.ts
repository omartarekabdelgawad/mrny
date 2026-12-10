export interface AppStatus {
  /** Opened from the home-screen icon, not inside a Safari tab. */
  installed: boolean;
  /** The service worker has saved every file on the phone. */
  offlineReady: boolean;
}

export type SetupStage = 'saving' | 'install' | 'ready';

/** Decides what the user still has to wait for or do before MRNY is fully set up. */
export function getSetupStage({ installed, offlineReady }: AppStatus): SetupStage {
  if (!offlineReady) return 'saving';
  return installed ? 'ready' : 'install';
}
