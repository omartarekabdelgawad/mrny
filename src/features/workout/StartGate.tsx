import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Button } from '../../components/Button';
import { HoldButton } from '../../components/HoldButton';
import styles from './ActiveWorkout.module.css';

interface StartGateProps {
  open: boolean;
  name: string;
  onStart: () => void;
  onCancel: () => void;
}

/** Dims the prepared workout until Start is held. Nothing is saved and no time counts before that. */
export function StartGate({ open, name, onStart, onCancel }: StartGateProps) {
  return (
    <AnimatePresence>
      {open && (
        <m.div
          className={styles.gate}
          role="dialog"
          aria-modal="true"
          aria-label={`Start ${name}`}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <HoldButton label="Start" onDone={onStart} />
          <p className={styles.gateHint}>Hold to start the timer</p>
          <Button variant="text" onClick={onCancel}>
            Not now
          </Button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
