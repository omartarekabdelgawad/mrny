import { AnimatePresence, stagger, type Variants } from 'motion/react';
import * as m from 'motion/react-m';
import { GripIcon } from '../../components/GripIcon';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import type { GripIconId } from '../../models/grips';
import styles from './Grips.module.css';

export interface GripOption {
  id: string;
  name: string;
  iconId: GripIconId;
  /** Last weight with this grip, e.g. "60 kg". */
  last: string;
  selected: boolean;
  disabled: boolean;
}

interface GripPickerProps {
  open: boolean;
  options: GripOption[];
  onChoose: (gripId: string) => void;
  onAdd: () => void;
}

const list: Variants = {
  closed: { opacity: 0, y: -10, scale: 0.97 },
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 420, damping: 30, delayChildren: stagger(0.03) },
  },
};
const row: Variants = { closed: { opacity: 0, y: -8 }, open: { opacity: 1, y: 0 } };

/** The dropdown under the exercise name. Every row drops in just after the one above it. */
export function GripPicker({ open, options, onChoose, onAdd }: GripPickerProps) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {open && (
        <m.ul className={styles.picker} variants={list} initial="closed" animate="open" exit="closed">
          {options.map((option) => (
            <m.li key={option.id} variants={row}>
              <Pressable
                className={styles.option}
                data-selected={option.selected}
                aria-pressed={option.selected}
                disabled={option.disabled}
                onClick={() => onChoose(option.id)}
              >
                <span className={styles.optionIcon}>
                  <GripIcon id={option.iconId} />
                </span>
                <span className={styles.optionName}>{option.name}</span>
                <span className={styles.optionLast}>{option.last}</span>
                {option.selected && <LineIcon name="check" size={18} strokeWidth={3} className={styles.optionCheck} />}
              </Pressable>
            </m.li>
          ))}
          <m.li variants={row}>
            <Pressable className={styles.option} onClick={onAdd}>
              <span className={styles.optionIcon}>
                <LineIcon name="plus" size={22} strokeWidth={2.4} />
              </span>
              <span className={styles.optionName}>Add custom grip</span>
            </Pressable>
          </m.li>
        </m.ul>
      )}
    </AnimatePresence>
  );
}
