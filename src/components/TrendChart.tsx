import { Area, AreaChart, CartesianGrid, ReferenceDot, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import styles from './TrendChart.module.css';

interface TrendChartProps {
  /** Spoken description for screen readers. */
  label: string;
  points: { at: number; value: number }[];
  height: number;
  min: number;
  max: number;
  /** Grid lines and labels. Leave out for a small line without axes. */
  axes?: { weights: number[]; dates: { at: number; label: string }[] };
}

const LABEL_STYLE = { fill: 'var(--text-2)', fontSize: 11, fontFamily: 'var(--font-body)' };

/** A single cyan line with a dot on the latest value. */
export function TrendChart({ label, points, height, min, max, axes }: TrendChartProps) {
  const last = points.at(-1);
  const labels = new Map(axes?.dates.map((tick) => [tick.at, tick.label.toUpperCase()]));

  // A new key for new data restarts the fade.
  return (
    <div key={label} className={styles.chart} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: axes ? 20 : 12 }} accessibilityLayer={false}>
          {axes && <CartesianGrid vertical={false} stroke="var(--surface-2)" />}
          <XAxis
            dataKey="at"
            type="number"
            scale="time"
            domain={points.length > 1 ? ['dataMin', 'dataMax'] : [(value: number) => value - 1, (value: number) => value + 1]}
            hide={!axes}
            ticks={axes?.dates.map((tick) => tick.at)}
            tickFormatter={(at: number) => labels.get(at) ?? ''}
            interval={0}
            axisLine={false}
            tickLine={false}
            tick={LABEL_STYLE}
            height={22}
          />
          <YAxis
            type="number"
            orientation="right"
            domain={[min, max]}
            hide={!axes}
            ticks={axes?.weights}
            axisLine={false}
            tickLine={false}
            tick={LABEL_STYLE}
            width={34}
          />
          <Area
            dataKey="value"
            type="linear"
            stroke="var(--accent)"
            strokeWidth={axes ? 3 : 2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={axes ? 'var(--accent-area)' : 'none'}
            fillOpacity={1}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
          {last && axes && <ReferenceDot x={last.at} y={last.value} r={9} fill="var(--accent-halo)" stroke="none" />}
          {last && (
            <ReferenceDot x={last.at} y={last.value} r={axes ? 5 : 4} fill="var(--accent)" stroke="var(--surface)" strokeWidth={axes ? 2 : 0} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
