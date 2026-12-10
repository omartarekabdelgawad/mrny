import { LineIcon } from '../../components/LineIcon';
import styles from './ActiveWorkout.module.css';

interface RestCardProps {
  rest: { phase: 'running' | 'over' | 'off'; text: string; progress: number };
  onLess: () => void;
  onMore: () => void;
  onStop: () => void;
}

export function RestCard({ rest, onLess, onMore, onStop }: RestCardProps) {
  if (rest.phase === 'off') return null;

  if (rest.phase === 'over') {
    return (
      <section className={styles.over} role="alert">
        <LineIcon name="timer" size={26} />
        <span className={styles.overText}>Rest over. Go!</span>
        <button type="button" className={styles.overButton} onClick={onStop}>
          OK
        </button>
      </section>
    );
  }

  return (
    <section className={styles.rest} aria-label="Rest timer">
      <div className={styles.restRow}>
        <LineIcon name="timer" size={22} className={styles.restIcon} />
        <div className={styles.restText}>
          <span className={styles.label}>Rest</span>
          <span className={styles.restClock}>{rest.text}</span>
        </div>
        <button type="button" className={styles.restButton} onClick={onLess} aria-label="Remove 15 seconds">
          −15
        </button>
        <button type="button" className={styles.restButton} onClick={onMore} aria-label="Add 15 seconds">
          +15
        </button>
        <button type="button" className={`${styles.restButton} ${styles.skip}`} onClick={onStop}>
          Skip
        </button>
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${rest.progress * 100}%` }} />
      </div>
    </section>
  );
}
