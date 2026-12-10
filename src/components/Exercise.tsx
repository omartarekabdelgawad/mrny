import type { ReactNode } from 'react';
import type { MachineIconId } from '../models/machineIcons';
import styles from './Exercise.module.css';
import { MachineIcon } from './MachineIcon';
import { Pressable } from './Pressable';

const ICON_SIZE = { sm: 34, md: 38, lg: 42, xl: 52, '2xl': 58 } as const;

/** The rounded tile that shows an exercise's machine icon next to its name. */
export function IconTile({ iconId, size = 'lg' }: { iconId: MachineIconId; size?: keyof typeof ICON_SIZE }) {
  return (
    <span className={`${styles.tile} ${styles[`tile-${size}`]}`}>
      <MachineIcon id={iconId} size={ICON_SIZE[size]} />
    </span>
  );
}

interface ExerciseRowProps {
  iconId: MachineIconId;
  name: ReactNode;
  subtitle: string;
  trailing?: ReactNode;
  onClick?: () => void;
  pressed?: boolean;
}

export function ExerciseRow({ iconId, name, subtitle, trailing, onClick, pressed }: ExerciseRowProps) {
  const content = (
    <>
      <IconTile iconId={iconId} />
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </span>
      {trailing}
    </>
  );
  return onClick ? (
    <Pressable className={styles.row} onClick={onClick} aria-pressed={pressed}>
      {content}
    </Pressable>
  ) : (
    <div className={styles.row}>{content}</div>
  );
}

export function HighlightedName({ parts }: { parts: { text: string; match: boolean }[] }) {
  return parts.map((part, index) => (
    <span key={index} className={part.match ? styles.match : undefined}>
      {part.text}
    </span>
  ));
}
