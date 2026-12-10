import { useState, type InputHTMLAttributes } from 'react';
import { parseReps, parseWeight } from '../domain/sets';
import styles from './Field.module.css';
import { LineIcon } from './LineIcon';
import { RollingNumber } from './RollingNumber';
import { Pressable } from './Pressable';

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
        <Pressable className={styles.clear} onClick={() => props.onChange('')} aria-label="Clear search">
          <span className={styles.clearDot}>
            <LineIcon name="close" size={14} strokeWidth={3} />
          </span>
        </Pressable>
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
  placeholder?: string;
  onEnter?: () => void;
  onLeave?: () => void;
  /** The digits roll when the value changes from outside, for example with the + button. */
  rolling?: boolean;
}

/**
 * Keeps the typed text while focused, so "22." isn't turned into "22" mid-typing.
 * Every change is reported at once, so nothing is lost if the app closes.
 * When the value changes from outside, the typed text is out of date and no longer shown.
 */
export function NumberInput({ label, value, onChange, mode, className, invalid, autoFocus, ...rest }: NumberInputProps) {
  const [draft, setDraft] = useState<{ text: string; value: number | null } | null>(null);
  const typed = draft && draft.value === value ? draft.text : null;
  const input = (
    <input
      className={className}
      type="text"
      inputMode={mode}
      autoComplete="off"
      aria-label={label}
      aria-invalid={invalid || undefined}
      autoFocus={autoFocus}
      placeholder={rest.placeholder}
      value={typed ?? value ?? ''}
      onFocus={(event) => {
        setDraft({ text: value === null ? '' : String(value), value });
        rest.onEnter?.();
        const field = event.currentTarget;
        requestAnimationFrame(() => field.setSelectionRange(0, field.value.length));
      }}
      onBlur={() => {
        setDraft(null);
        rest.onLeave?.();
      }}
      onChange={(event) => {
        const text = event.target.value;
        const next = mode === 'decimal' ? parseWeight(text) : parseReps(text);
        // Text that isn't a number is ignored; an empty field clears the value.
        const accepted = next !== null || text.trim() === '';
        setDraft({ text, value: accepted ? next : value });
        if (accepted) onChange(next);
      }}
    />
  );
  if (!rest.rolling) return input;

  // Text in an input can't roll. So while nobody types, the number is drawn on top of it.
  const showRolling = typed === null && value !== null;
  return (
    <span className={styles.rolling} data-rolling={showRolling}>
      {input}
      {showRolling && <RollingNumber value={value} className={styles.digits} />}
    </span>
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
