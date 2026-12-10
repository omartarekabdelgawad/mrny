import NumberFlow from '@number-flow/react';

/** Digits roll to their new value. NumberFlow stands still by itself with Reduce Motion. */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  return (
    <NumberFlow
      className={className}
      value={value}
      locales="en-US"
      format={{ maximumFractionDigits: 2, useGrouping: false }}
      aria-hidden="true"
    />
  );
}
