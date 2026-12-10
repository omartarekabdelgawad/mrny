/** What MRNY needs to know about the phone/browser it runs in. Tests pass a fake one. */
export interface AppEnvironment {
  isInstalled(): boolean;
  isOnline(): boolean;
  /** Resolves once the service worker is active, so all files are saved. */
  whenOfflineReady(): Promise<void>;
  /** Calls back when the connection drops or returns. Returns an unsubscribe function. */
  onConnectionChange(callback: () => void): () => void;
}

export const browserEnvironment: AppEnvironment = {
  isInstalled: () => window.matchMedia('(display-mode: standalone)').matches,

  isOnline: () => navigator.onLine,

  whenOfflineReady: async () => {
    // Without service worker support the app can never be offline-ready.
    if (!('serviceWorker' in navigator)) return new Promise<void>(() => {});
    await navigator.serviceWorker.ready;
  },

  onConnectionChange: (callback) => {
    window.addEventListener('online', callback);
    window.addEventListener('offline', callback);
    return () => {
      window.removeEventListener('online', callback);
      window.removeEventListener('offline', callback);
    };
  },
};
