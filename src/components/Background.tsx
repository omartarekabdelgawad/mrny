import styles from './Background.module.css';

/** 1 unit = 1 px. x = 0 is the centre of the screen, y = 0 is just below the status bar. */
const START = { x: 37, y: -80 };
/** Where the curves begin. Above it the strands run straight down. */
const FIRST_KNOT = 38;
const KNOT = 170;

const STRANDS = [
  { width: 2, opacity: 0.9, xs: [52, 26, 46, 22, 50, 30, 44, 28, 48, 34] },
  { width: 1.5, opacity: 0.6, xs: [36, 40, 28, 40, 34, 46, 26, 42, 32, 44] },
  { width: 1, opacity: 0.4, xs: [44, 18, 38, 34, 24, 40, 36, 20, 40, 26] },
];

/** Gentle S-curves through points that lie `KNOT` px apart. At every point the line runs straight down. */
function strandPath(xs: number[]): string {
  const curves = xs.map((x, index) => {
    const before = xs[index - 1] ?? START.x;
    const y = FIRST_KNOT + index * KNOT;
    return `C${before} ${y + KNOT / 2} ${x} ${y + KNOT / 2} ${x} ${y + KNOT}`;
  });
  return `M${START.x} ${START.y}V${FIRST_KNOT}${curves.join('')}`;
}

const PATHS = STRANDS.map((strand) => ({ ...strand, d: strandPath(strand.xs) }));

/** Three strands behind everything, plus a wide, faint copy of the first one as its glow. */
export function Background() {
  return (
    <div className={styles.background} aria-hidden="true">
      <svg className={styles.strands} width="1" height="1">
        <path d={PATHS[0]?.d} strokeWidth="14" opacity="0.07" />
        {PATHS.map((path) => (
          <path key={path.width} d={path.d} strokeWidth={path.width} opacity={path.opacity} />
        ))}
      </svg>
    </div>
  );
}
