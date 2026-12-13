import { createPortal } from 'react-dom';
import { IconButton } from '../../components/Button';
import { Pressable } from '../../components/Pressable';
import styles from './RestScreen.module.css';

interface RestScreenProps {
  rest: { phase: 'running' | 'over' | 'off'; text: string; progress: number };
  next: { name: string; detail: string } | null;
  onLess: () => void;
  onMore: () => void;
  onStop: () => void;
  onClose: () => void;
}

const RADIUS = 118;
const LENGTH = 2 * Math.PI * RADIUS;

/**
 * The rest timer over the whole screen, readable from the bench.
 * When the rest is over it flashes until I tap. Drawn on <body>, so nothing on the page can cover it.
 */
export function RestScreen({ rest, next, onLess, onMore, onStop, onClose }: RestScreenProps) {
  const over = rest.phase === 'over';
  const upNext = next && (
    <p className={styles.next}>
      <span className={styles.nextLabel}>Next</span>
      <span className={styles.nextName}>{next.name}</span>
      <span>{next.detail}</span>
    </p>
  );

  return createPortal(
    over ? (
      // The whole screen is the button: any tap ends the alarm.
      <Pressable className={styles.alarm} onClick={onStop} role="alert" aria-label="Rest is over. Tap to go on">
        <span className={styles.go}>Go!</span>
        <span className={styles.alarmText}>Rest is over</span>
        {upNext}
        <span className={styles.tap}>Tap anywhere</span>
      </Pressable>
    ) : (
      <section className={styles.screen} aria-label="Rest timer">
        <div className={styles.top}>
          <IconButton icon="down" label="Make the timer small" onClick={onClose} />
        </div>
        <div className={styles.ring}>
          <svg viewBox="0 0 260 260" aria-hidden="true">
            <circle className={styles.track} cx="130" cy="130" r={RADIUS} />
            <circle
              className={styles.fill}
              cx="130"
              cy="130"
              r={RADIUS}
              strokeDasharray={`${rest.progress * LENGTH} ${LENGTH}`}
              transform="rotate(-90 130 130)"
            />
          </svg>
          <span className={styles.ringText}>
            <span className={styles.label}>Rest</span>
            <span className={styles.clock} role="timer">
              {rest.text}
            </span>
          </span>
        </div>
        {upNext}
        <div className={styles.buttons}>
          <Pressable className={styles.button} onClick={onLess} aria-label="Remove 15 seconds">
            −15
          </Pressable>
          <Pressable className={styles.button} onClick={onMore} aria-label="Add 15 seconds">
            +15
          </Pressable>
          <Pressable className={`${styles.button} ${styles.skip}`} onClick={onStop}>
            Skip
          </Pressable>
        </div>
      </section>
    ),
    document.body,
  );
}
