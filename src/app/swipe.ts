/** Below this distance it is still a tap. */
const START_PX = 8;
const FLICK_SPEED = 0.35; // px per ms
const FAR_ENOUGH = 0.4; // of the screen width

/** What a moving finger wants. Null = too early to tell. */
export function swipeDirection(dx: number, dy: number): 'sideways' | 'scroll' | null {
  if (Math.hypot(dx, dy) < START_PX) return null;
  // Clearly sideways only, because scrolling must never change the page by accident.
  return Math.abs(dx) > Math.abs(dy) * 1.3 ? 'sideways' : 'scroll';
}

/** When the finger lets go: change the page after a flick or a long drag, otherwise spring back. */
export function changesPage(dx: number, speed: number, width: number): boolean {
  if (Math.abs(speed) > FLICK_SPEED) return Math.sign(speed) === Math.sign(dx);
  return Math.abs(dx) > width * FAR_ENOUGH;
}
