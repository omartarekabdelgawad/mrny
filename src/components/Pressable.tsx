import * as m from 'motion/react-m';
import type { ComponentProps } from 'react';
import { Link, type LinkProps } from 'react-router';

/** Everything that can be tapped sinks in to 97% and springs back. Uses `transform` only. */
const PRESS = {
  whileTap: { scale: 0.97 },
  transition: { type: 'spring', stiffness: 600, damping: 18 },
} as const;

export type PressableProps = ComponentProps<typeof m.button>;

export function Pressable({ disabled, ...rest }: PressableProps) {
  return <m.button type="button" disabled={disabled} {...(!disabled && PRESS)} {...rest} />;
}

const MotionLink = m.create(Link);

export function PressableLink(props: Pick<LinkProps, 'to' | 'className' | 'children' | 'aria-label' | 'aria-current'>) {
  return <MotionLink {...PRESS} {...props} />;
}
