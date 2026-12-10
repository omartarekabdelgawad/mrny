import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { LineIcon, type LineIconName } from './LineIcon';
import { Pressable } from './Pressable';
import styles from './Sheet.module.css';
import { playSheetExit } from './sheetExit';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Fills the screen, for long content such as the exercise picker. */
  full?: boolean;
}

/** Bottom sheet built on <dialog>, which handles focus and the Escape key. Render it only while open. */
export function Sheet({ title, onClose, children, full = false }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current;
    return () => {
      if (element) playSheetExit(element);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={full ? styles.full : styles.sheet}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <Pressable className={styles.close} onClick={onClose} aria-label="Close">
            <LineIcon name="close" size={18} strokeWidth={2.6} />
          </Pressable>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function ConfirmSheet(props: {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  /** What the second button does, if not just closing. */
  onCancel?: () => void;
}) {
  return (
    <Sheet title={props.title} onClose={props.onClose}>
      <p className={styles.message}>{props.message}</p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={props.onConfirm}>
          {props.confirmLabel}
        </Button>
        <Button onClick={props.onCancel ?? props.onClose}>{props.cancelLabel ?? 'Cancel'}</Button>
      </div>
    </Sheet>
  );
}

export interface MenuItem {
  label: string;
  icon: LineIconName;
  onSelect: () => void;
}

export function MenuSheet({ title, items, onClose }: { title: string; items: MenuItem[]; onClose: () => void }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <div className={styles.menu}>
        {items.map((item) => (
          <Pressable key={item.label} className={styles.menuItem} onClick={item.onSelect}>
            <LineIcon name={item.icon} className={styles.menuIcon} />
            {item.label}
          </Pressable>
        ))}
      </div>
    </Sheet>
  );
}
