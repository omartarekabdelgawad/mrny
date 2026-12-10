import styles from './HomeView.module.css';

const RADIUS = 46;
/** Also used by the ring-in animation in HomeView.module.css. */
const LENGTH = 2 * Math.PI * RADIUS;

export function GoalRing({ text, fraction }: { text: string; fraction: number }) {
  return (
    <div className={styles.ring}>
      <svg viewBox="0 0 112 112" aria-hidden="true">
        <circle className={styles.track} cx="56" cy="56" r={RADIUS} />
        {fraction > 0 && (
          <circle
            className={styles.fill}
            cx="56"
            cy="56"
            r={RADIUS}
            strokeDasharray={`${fraction * LENGTH} ${LENGTH}`}
            transform="rotate(-90 56 56)"
          />
        )}
      </svg>
      <div className={styles.ringText}>
        <span className={styles.ringCount}>{text}</span>
        <span className={styles.ringLabel}>Workouts</span>
      </div>
    </div>
  );
}
