import { useState, type InputHTMLAttributes } from 'react';
import { parseReps, parseWeight } from '../domain/sets';
import styles from './Field.module.css';
import { LineIcon } from './LineIcon';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({ label, onChange, ...rest }: TextFieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input className={styles.input} autoComplete="off" onChange={(event) => onChange(event.target.value)} {...rest} />
    </label>
  );
}

export function SearchField(props: { label: string; placeholder: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className={styles.search}>
      <LineIcon name="search" size={18} strokeWidth={2.2} className={styles.searchIcon} />
      <input
        className={styles.searchInput}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        aria-label={props.label}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
      {props.value && (
        <button type="button" className={styles.clear} onClick={() => props.onChange('')} aria-label="Clear search">
          <span className={styles.clearDot}>
            <LineIcon name="close" size={14} strokeWidth={3} />
          </span>
        </button>
      )}
    </div>
  );
}

interface NumberInputProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  /** Which iPhone keypad to show: with or without a decimal point. */
  mode: 'decimal' | 'numeric';
  className?: string;
  invalid?: boolean;
  autoFocus?: boolean;
}

/**
 * Keeps the typed text while focused, so "22." isn't turned into "22" mid-typing.
 * Every change is reported at once, so nothing is lost if the app closes.
 */
export function NumberInput({ label, value, onChange, mode, className, invalid, autoFocus }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      className={className}
      type="text"
      inputMode={mode}
      autoComplete="off"
      aria-label={label}
      aria-invalid={invalid || undefined}
      autoFocus={autoFocus}
      value={draft ?? value ?? ''}
      onFocus={(event) => {
        setDraft(value === null ? '' : String(value));
        const input = event.currentTarget;
        requestAnimationFrame(() => input.setSelectionRange(0, input.value.length));
      }}
      onBlur={() => setDraft(null)}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        const next = mode === 'decimal' ? parseWeight(text) : parseReps(text);
        // Text that isn't a number is ignored; an empty field clears the value.
        if (next !== null || text.trim() === '') onChange(next);
      }}
    />
  );
}

export function NumberField({ large = false, ...input }: NumberInputProps & { large?: boolean }) {
  return (
    <div className={styles.field}>
      <span className={styles.label} aria-hidden="true">
        {input.label}
      </span>
      <NumberInput {...input} className={large ? styles.inputLarge : styles.input} />
    </div>
  );
}
