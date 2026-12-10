/** Keeps the screen on until the returned function is called. Does nothing if unsupported. */
export function keepScreenOn(): () => void {
  let lock: WakeLockSentinel | undefined;
  let stopped = false;

  const request = async () => {
    if (stopped || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
    try {
      lock = await navigator.wakeLock.request('screen');
      if (stopped) await lock.release();
    } catch {
      // Low power mode can refuse it. Logging still works.
    }
  };

  // The system drops the lock when the app goes to the background.
  document.addEventListener('visibilitychange', request);
  void request();

  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', request);
    void lock?.release().catch(() => {});
  };
}
