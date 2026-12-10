import type { ReactNode } from 'react';
import { LineIcon } from './LineIcon';
import styles from './Screen.module.css';

/** Page frame: safe areas, side padding and room for the floating tab bar. */
export function Screen({ children, tabs = true }: { children: ReactNode; tabs?: boolean }) {
  return <main className={tabs ? styles.withTabs : styles.screen}>{children}</main>;
}

export function ScreenTitle({ children, small = false, action }: { children: ReactNode; small?: boolean; action?: ReactNode }) {
  return (
    <header className={styles.header}>
      <h1 className={small ? styles.titleSmall : styles.title}>{children}</h1>
      {action}
    </header>
  );
}

export function TopBar({ onBack, children }: { onBack: () => void; children?: ReactNode }) {
  return (
    <div className={styles.topBar}>
      <button type="button" className={styles.back} onClick={onBack} aria-label="Back">
        <LineIcon name="left" size={22} strokeWidth={2.2} />
      </button>
      {children}
    </div>
  );
}

/** Cancel · TITLE · Save, for the form screens. */
export function FormBar(props: { title: string; onCancel?: () => void; onSave: () => void; canSave: boolean; saveLabel?: string }) {
  return (
    <header className={styles.formBar}>
      {props.onCancel ? (
        <button type="button" className={styles.cancel} onClick={props.onCancel}>
          Cancel
        </button>
      ) : (
        <span />
      )}
      <h1 className={styles.formTitle}>{props.title}</h1>
      <button type="button" className={styles.save} onClick={props.onSave} disabled={!props.canSave}>
        {props.saveLabel ?? 'Save'}
      </button>
    </header>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>{children}</h2>
      {action}
    </div>
  );
}

export function SectionLabel({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <div className={styles.labelRow}>
      <h2 className={styles.label}>{children}</h2>
      {trailing && <span className={styles.label}>{trailing}</span>}
    </div>
  );
}
