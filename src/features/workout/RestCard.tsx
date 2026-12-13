import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import styles from './ActiveWorkout.module.css';

interface RestCardProps {
  rest: { phase: 'running' | 'over' | 'off'; text: string; progress: number };
  onLess: () => void;
  onMore: () => void;
  onStop: () => void;
  /** Opens the big timer. */
  onOpen: () => void;
}

/** Springs in and fades out. The exercises below glide along, see `layoutKey`. */
export function RestCard(props: RestCardProps) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {props.rest.phase !== 'off' && (
        <m.div
          key="rest"
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        >
          <RestContent {...props} />
        </m.div>
      )}
    </AnimatePresence>
  );
}

function RestContent({ rest, onLess, onMore, onStop, onOpen }: RestCardProps) {
  if (rest.phase === 'off') return null;

  if (rest.phase === 'over') {
    return (
      <section className={styles.over} role="alert">
        <LineIcon name="timer" size={26} />
        <span className={styles.overText}>Rest over. Go!</span>
        <Pressable className={styles.overButton} onClick={onStop}>
          OK
        </Pressable>
      </section>
    );
  }

  return (
    <section className={styles.rest} aria-label="Rest timer">
      <div className={styles.restRow}>
        <Pressable className={styles.restOpen} onClick={onOpen} aria-label={`Rest ${rest.text}. Open the big timer`}>
          <LineIcon name="timer" size={22} className={styles.restIcon} />
          <span className={styles.restText}>
            <span className={styles.label}>Rest</span>
            <span className={styles.restClock}>{rest.text}</span>
          </span>
          <LineIcon name="expand" size={16} className={styles.restIcon} />
        </Pressable>
        <Pressable className={styles.restButton} onClick={onLess} aria-label="Remove 15 seconds">
          −15
        </Pressable>
        <Pressable className={styles.restButton} onClick={onMore} aria-label="Add 15 seconds">
          +15
        </Pressable>
        <Pressable className={`${styles.restButton} ${styles.skip}`} onClick={onStop}>
          Skip
        </Pressable>
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ transform: `translateX(${(rest.progress - 1) * 100}%)` }} />
      </div>
    </section>
  );
}
