import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  tone?: 'surface' | 'tint' | 'glow';
}

export function Card({ tone = 'surface', className, ...rest }: CardProps) {
  return <section className={[styles.card, styles[tone], className].filter(Boolean).join(' ')} {...rest} />;
}

/** A card whose children are rows with dividers between them. */
export function ListCard({ children }: { children: React.ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}

export function StatTile({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </span>
    </div>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}

export function PRBadge({ children }: { children: string }) {
  return <span className={styles.pr}>{children}</span>;
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {children}
    </div>
  );
}
