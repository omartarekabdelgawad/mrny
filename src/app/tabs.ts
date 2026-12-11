/** The tabs from left to right. Swiping goes through them in this order. */
export const TABS = [
  { id: 'workout', to: '/' },
  { id: 'history', to: '/history' },
  { id: 'progress', to: '/progress' },
  { id: 'exercises', to: '/exercises' },
] as const;

export type TabId = (typeof TABS)[number]['id'];

/** The tab page next to this one: 1 = to the right, -1 = to the left. Pages deeper in the app have none. */
export function neighbourOf(path: string, side: 1 | -1): string | null {
  const index = TABS.findIndex((tab) => tab.to === path);
  return index < 0 ? null : (TABS[index + side]?.to ?? null);
}

export const isTabPage = (path: string) => TABS.some((tab) => tab.to === path);
