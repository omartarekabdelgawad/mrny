/** Opened from the home-screen icon, not inside a Safari tab. */
export function isInstalled(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches;
}

/** Asks the browser not to clear the database when storage gets low. */
export async function keepStorage(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // Not supported: the data is still saved, just without this extra protection.
  }
}
