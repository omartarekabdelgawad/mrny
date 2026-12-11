import { LOWER_MUSCLES, lookOf, UPPER_MUSCLES } from '../domain/dayIcon';
import type { CustomDayIcon, DayIconChoice, DayMuscle } from '../models/dayIcons';
import styles from './DayIcon.module.css';
import { LineIcon } from './LineIcon';

type View = CustomDayIcon['view'];
interface Part {
  d: string;
  /** Lights up with this muscle. Parts without one are always dim. */
  muscle?: DayMuscle;
}

/**
 * The left half of a body that flexes both arms; the right half is its mirror image.
 * x = 24 is the middle. The upper body reaches to y = 42, the legs to y = 88.
 */
const ARM: Part[] = [
  { d: 'M4.6 4.6a2.5 2.5 0 1 1 4.6 1.6L8.4 8 5 7.2z' },
  { d: 'M4.7 8.2 8.2 9C9 12.4 8.6 15.4 6.9 18.2L2.6 19.6C1.2 15.6 2 11.4 4.7 8.2z' },
  { d: 'M3 20.6 7.4 19C8.8 15.6 12 15.2 14 18 12.4 19 11.4 20.4 11 22.2z', muscle: 'biceps' },
  { d: 'M3 21.8 11 23.2C11.4 24.6 12.4 25.6 13.8 26 10.4 29 5.4 27 3 21.8z', muscle: 'triceps' },
];
const SHOULDER: Part = { d: 'M19.4 16C15.4 15.4 12.2 18.4 12 22.4 12.2 24 13.2 25 14.8 25.2 16 22.2 17.6 19.4 19.6 17.4z', muscle: 'shoulders' };

const UPPER: Record<View, Part[]> = {
  front: [
    ...ARM,
    SHOULDER,
    { d: 'M21.4 12.6H24V16.2H20.6C21.2 15.2 21.4 14 21.4 12.6z', muscle: 'back' },
    { d: 'M23.5 17.4H20.6C18.4 19.4 16.6 22.2 15.6 25.4 17 28.6 21 29 23.5 27.2z', muscle: 'chest' },
    { d: 'M15.4 27.4C16.2 28.8 17.4 29.6 18.8 29.8V37.6C16.8 34.4 15.6 31 15.4 27.4z', muscle: 'back' },
    { d: 'M23.5 29.2V32.4H19.9V29.8C21.2 29.9 22.4 29.7 23.5 29.2zM19.9 33.4H23.5V36.4H19.9zM19.9 37.4H23.5V42H21.4C20.4 41 19.9 39.6 19.9 37.4z', muscle: 'core' },
  ],
  back: [
    ...ARM,
    SHOULDER,
    { d: 'M21.4 12.6H23.5V27.6C22.8 23.4 21.4 20.4 20.4 17.8L20.2 16C21.2 15 21.4 14 21.4 12.6z', muscle: 'back' },
    { d: 'M19.6 18.8C20.8 22 22 25.4 22.6 29.4L23.5 31V37C18.4 35 15.4 31.6 15.4 26.2 16.4 23.4 17.8 20.8 19.6 18.8z', muscle: 'back' },
    { d: 'M18.4 35.4C19.8 36.8 21.6 37.8 23.5 38.4V42H19.4C19.2 39.8 18.8 37.6 18.4 35.4z', muscle: 'core' },
  ],
};

const LOWER: Record<View, Part[]> = {
  front: [
    { d: 'M19 43H23.5V48.4L17.6 45.6C18 44.6 18.4 43.8 19 43z' },
    { d: 'M17 46.6 23.2 49.6C23.8 55.4 23 60.6 21.6 65H17C14.4 59 14.2 52.4 17 46.6z', muscle: 'quads' },
    { d: 'M17 66.2H21.6C23 71 22.4 76 20.8 82H18C15.6 76.4 15.4 71 17 66.2z', muscle: 'calves' },
    { d: 'M18 83H20.9L21.2 87H15.4C15.8 85.2 16.8 84 18 83z' },
  ],
  back: [
    { d: 'M19 43H23.5V51C21.4 54.2 17.4 53.8 16 51 15.8 47.6 17 44.8 19 43z', muscle: 'hamstrings' },
    { d: 'M15.8 53C17.8 55.2 21 55.2 23.2 53.4 23.6 57.6 22.8 61.6 21.6 65H17C15.4 61.2 14.9 57 15.8 53z', muscle: 'hamstrings' },
    { d: 'M17 66.2H21.6C23.4 71 22.6 75.4 20.8 82H18C15.2 75.8 15 70.8 17 66.2z', muscle: 'calves' },
    { d: 'M18 83H20.9L21.2 87H16.4C16.6 85.4 17.2 84 18 83z' },
  ],
};

/** The part of the drawing to show: only the arms and chest, only the legs, or everything. */
const CROPS = { upper: '0 -2 48 46', lower: '0 41 48 48', full: '-13.5 0 75 75' };
/** Next to the whole body, shorter legs keep the figure large enough to read. */
const SHORT_LEGS = 'matrix(1 0 0 0.7 0 12.9)';

interface BodyProps extends CustomDayIcon {
  upper?: boolean;
  lower?: boolean;
  legs?: string;
  /** Makes the muscles tappable, for the icon maker. */
  onToggle?: (muscle: DayMuscle) => void;
}

/** The drawing itself, to put inside an <svg>. */
export function Body({ view, muscles, upper = true, lower = true, legs, onToggle }: BodyProps) {
  const draw = (parts: Part[]) =>
    parts.map(({ d, muscle }) => (
      <path
        key={d}
        d={d}
        data-muscle={muscle}
        className={muscle && muscles.includes(muscle) ? styles.lit : styles.dim}
        onClick={onToggle && muscle ? () => onToggle(muscle) : undefined}
      />
    ));
  return (
    <>
      {upper && <ellipse cx="24" cy="6.4" rx="4.2" ry="5.2" className={styles.dim} />}
      {['', 'matrix(-1 0 0 1 48 0)'].map((mirror) => (
        <g key={mirror} transform={mirror || undefined}>
          {upper && draw(UPPER[view])}
          {lower && <g transform={legs}>{draw(LOWER[view])}</g>}
        </g>
      ))}
    </>
  );
}

/** A body with the muscles of the day lit up. Always decorative: the name of the day stands next to it. */
export function DayIcon({ icon, size = 42 }: { icon: DayIconChoice; size?: number }) {
  if (icon === 'cardio') return <Cardio size={size} />;
  const look = lookOf(icon);
  if (!look) return <LineIcon name="dumbbell" size={Math.round(size * 0.65)} />;

  const { muscles } = look;
  const lower = LOWER_MUSCLES.some((muscle) => muscles.includes(muscle));
  const upper = !lower || muscles.includes('core') || UPPER_MUSCLES.some((muscle) => muscles.includes(muscle));
  const crop = lower && upper ? 'full' : lower ? 'lower' : 'upper';
  return (
    <svg width={size} height={size} viewBox={CROPS[crop]} className={styles.body} aria-hidden="true">
      <Body {...look} upper={upper} lower={lower} legs={crop === 'full' ? SHORT_LEGS : undefined} />
    </svg>
  );
}

function Cardio({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={styles.body} aria-hidden="true">
      <path
        className={styles.dim}
        d="M24 41C13 33 6 27 6 18.5A9.5 9.5 0 0 1 24 14a9.5 9.5 0 0 1 18 4.5C42 27 35 33 24 41z"
      />
      <path className={styles.pulse} d="M3 25h12l4-8 6 15 4-7h16" />
    </svg>
  );
}
