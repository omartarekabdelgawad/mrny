import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import styles from './HoldButton.module.css';

interface HoldButtonProps {
  label: string;
  onDone: () => void;
  seconds?: number;
}

/** A round button that must be held. It fills up while holding and drains again when let go too early. */
export function HoldButton({ label, onDone, seconds = 1 }: HoldButtonProps) {
  const fill = useMotionValue(0);
  const reduced = useReducedMotion();
  const running = useRef<AnimationPlaybackControls>(undefined);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };
  const hold = () => {
    if (done.current) return;
    running.current?.stop();
    // Pressing again while it drains continues from there, so only the rest of the time is left.
    running.current = animate(fill, 1, { duration: seconds * (1 - fill.get()), ease: 'linear', onComplete: finish });
  };
  const release = () => {
    if (done.current) return;
    running.current?.stop();
    running.current = animate(fill, 0, { duration: 0.35, ease: 'easeOut' });
  };

  return (
    <m.button
      type="button"
      className={styles.hold}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 600, damping: 18 }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        hold();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      // A click without a pointer (detail 0) comes from a keyboard, which can't hold.
      onClick={(event) => event.detail === 0 && finish()}
    >
      {/* Reduce Motion: the fill fades in instead of rising. */}
      <m.span className={styles.fill} style={reduced ? { opacity: fill } : { scaleY: fill }} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </m.button>
  );
}
