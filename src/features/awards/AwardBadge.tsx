import { LineIcon } from '../../components/LineIcon';
import type { AwardGlyph } from '../../domain/awards';
import styles from './Awards.module.css';

interface AwardBadgeProps {
  glyph: AwardGlyph;
  value: string;
  earned: boolean;
  large?: boolean;
}

/** The hexagon badge, with the shapes from the design file. */
export function AwardBadge({ glyph, value, earned, large = false }: AwardBadgeProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={[styles.badge, earned ? styles.earned : styles.locked, large && styles.large].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      <polygon className={styles.outline} points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" />
      <polygon className={styles.inner} points="32,9 52,20.5 52,43.5 32,55 12,43.5 12,20.5" />
      <g transform="translate(21.5 13) scale(0.875)" className={styles.glyph}>
        <LineIcon name={glyph} size={24} strokeWidth={2.2} />
      </g>
      <text x="32" y="47" textAnchor="middle" className={styles.value}>
        {value}
      </text>
    </svg>
  );
}
