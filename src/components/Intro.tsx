import { useEffect, useRef } from 'react';
import styles from './Intro.module.css';

/**
 * Opening animation: zooms into the N of the logo, then its two dumbbells open like doors.
 * The logo is cut through the middle of the N (x = 166), so each door carries its own half.
 * All movement is CSS. This component only reports when it is over.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const animations = () => root.current?.getAnimations({ subtree: true }) ?? [];

  useEffect(() => {
    let cancelled = false;
    // With "Reduce Motion" there are no animations, so this is done at once.
    void Promise.allSettled(animations().map((animation) => animation.finished)).then(() => {
      if (!cancelled) onDone();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles.intro}
      aria-hidden="true"
      // In a hurry? A tap plays the rest much faster.
      onClick={() => animations().forEach((animation) => animation.updatePlaybackRate(4))}
    >
      <div className={`${styles.door} ${styles.left}`} />
      <div className={`${styles.door} ${styles.right}`} />

      <div className={`${styles.half} ${styles.left}`}>
        <svg viewBox="0 0 166 106" className={styles.leftLogo}>
          <g className={styles.letters}>
            <path d="M7 100V8l23 52 23-52v92" />
            <path d="M77 100V8h27a22 22 0 0 1 0 44H77M101 52l21 48" />
          </g>
          <path className={styles.link} pathLength="1" d="M143 20 166.4 54.6" />
          <path className={styles.bar} d="M143 22v64" />
          <rect className={styles.plate} x="132" y="4" width="22" height="18" rx="4" />
          <rect className={styles.plate} x="132" y="84" width="22" height="18" rx="4" />
        </svg>
      </div>

      <div className={`${styles.half} ${styles.right}`}>
        <svg viewBox="166 0 106 106" className={styles.rightLogo}>
          <path className={styles.link} pathLength="1" d="M189 88 165.6 53.4" />
          <path className={styles.bar} d="M189 22v64" />
          <rect className={styles.plate} x="178" y="4" width="22" height="18" rx="4" />
          <rect className={styles.plate} x="178" y="84" width="22" height="18" rx="4" />
          <g className={styles.cable}>
            <path strokeWidth="11" d="M213 16 236 56M259 16 236 56" />
            <rect className={styles.plate} x="206" y="4" width="14" height="16" rx="5" transform="rotate(-30 213 12)" />
            <rect className={styles.plate} x="252" y="4" width="14" height="16" rx="5" transform="rotate(30 259 12)" />
            <rect className={styles.plate} x="228" y="50" width="16" height="12" rx="3" />
            <path strokeWidth="5" d="M236 62v26" />
            <circle strokeWidth="3.5" cx="236" cy="94" r="5" />
          </g>
        </svg>
      </div>
    </div>
  );
}
