import { expect, it } from 'vitest';
import { changesPage, swipeDirection } from './swipe';
import { neighbourOf } from './tabs';

it('tells a swipe from a tap and from scrolling', () => {
  expect(swipeDirection(4, 3)).toBeNull();
  expect(swipeDirection(-20, 5)).toBe('sideways');
  expect(swipeDirection(10, 10)).toBe('scroll');
  expect(swipeDirection(2, -30)).toBe('scroll');
});

it('changes the page after a flick or a long drag', () => {
  expect(changesPage(-40, -0.8, 390)).toBe(true);
  expect(changesPage(-200, 0, 390)).toBe(true);
  expect(changesPage(-60, 0, 390)).toBe(false);
  // Dragged far, but flicked back at the end.
  expect(changesPage(-200, 0.8, 390)).toBe(false);
});

it('knows the page next to each tab', () => {
  expect(neighbourOf('/', 1)).toBe('/history');
  expect(neighbourOf('/', -1)).toBeNull();
  expect(neighbourOf('/exercises', 1)).toBeNull();
  expect(neighbourOf('/settings', 1)).toBeNull();
});
