import styles from './Choice.module.css';

interface ChoiceProps<T extends string> {
  label: string;
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
}

/** One-of-many chips. `scroll` keeps them on one line that moves sideways. */
export function Chips<T extends string>({ label, options, selected, onSelect, scroll = false }: ChoiceProps<T> & { scroll?: boolean }) {
  return (
    <div role="group" aria-label={label} className={scroll ? styles.scrollChips : styles.chips}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === selected}
          className={option === selected ? styles.chipOn : styles.chip}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function SegmentedControl<T extends string>({ label, options, selected, onSelect }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className={styles.segments}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === selected}
          className={option === selected ? styles.segmentOn : styles.segment}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
