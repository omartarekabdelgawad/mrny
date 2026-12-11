import { useState } from 'react';
import { isInstalled } from '../../data/services/environment';

const PAGES = [
  {
    id: 'welcome',
    title: 'Your gym log',
    text: 'MRNY remembers every weight you lift, so you always know what to beat. No account, and it works without internet.',
  },
  {
    id: 'days',
    title: '1. Make your days',
    text: 'A day is a list of exercises, like Chest & Triceps. Tap “New workout day” on the first page and pick your exercises.',
  },
  {
    id: 'sets',
    title: '2. Log your sets',
    text: 'Press play on a day and hold Start. Your weights from last time are already there: change what is different and tap the check. The rest timer starts by itself.',
  },
  {
    id: 'progress',
    title: '3. Watch it grow',
    text: 'Progress shows a chart for every exercise. MRNY tells you when you set a new personal record, a PR.',
  },
  {
    id: 'awards',
    title: '4. Keep your streak',
    text: 'Choose a weekly goal in Settings. Reach it every week to grow your streak and unlock awards.',
  },
  {
    id: 'tabs',
    title: 'Find your way',
    text: 'Tap a tab, or just swipe left and right. Forgot to log a workout? Tap “Log a past workout”.',
  },
] as const;

const INSTALL = {
  id: 'install',
  title: 'Put it on your phone',
  text: 'Then always open MRNY from that icon. Workouts you log here in the browser do not move along.',
} as const;

const DATA = {
  id: 'data',
  title: 'Your data is yours',
  text: 'Everything is saved only on this phone. Deleting the MRNY icon deletes your workouts too, so export a backup in Settings now and then.',
} as const;

/** `onClose` hears whether the page about the data was reached. */
export function useTourViewModel(onClose: (readDataWarning: boolean) => void) {
  const [index, setIndex] = useState(0);
  const last = isInstalled() ? DATA : INSTALL;
  const pages = [...PAGES, last];
  const isLast = index === pages.length - 1;

  return {
    pages,
    index,
    setIndex,
    isLast,
    buttonLabel: isLast ? "Let's go" : 'Next',
    close: () => onClose(isLast && last === DATA),
  };
}

export type TourPageId = ReturnType<typeof useTourViewModel>['pages'][number]['id'];
