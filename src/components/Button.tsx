import type { ReactNode } from 'react';
import styles from './Button.module.css';
import { LineIcon, type LineIconName } from './LineIcon';
import { Pressable, type PressableProps } from './Pressable';

interface ButtonProps extends PressableProps {
  variant?: 'primary' | 'secondary' | 'tint' | 'white' | 'text' | 'pill';
  icon?: LineIconName;
  children: ReactNode;
}

export function Button({ variant = 'secondary', icon, children, className, ...rest }: ButtonProps) {
  return (
    <Pressable className={[styles.button, styles[variant], className].filter(Boolean).join(' ')} {...rest}>
      {icon && <LineIcon name={icon} size={18} strokeWidth={2.4} />}
      {children}
    </Pressable>
  );
}

interface IconButtonProps extends PressableProps {
  icon: LineIconName;
  label: string;
  variant?: 'surface' | 'accent' | 'plain';
}

export function IconButton({ icon, label, variant = 'surface', ...rest }: IconButtonProps) {
  return (
    <Pressable className={`${styles.round} ${styles[variant]}`} aria-label={label} {...rest}>
      <LineIcon name={icon} size={variant === 'accent' ? 22 : 20} strokeWidth={variant === 'surface' ? 2 : 2.5} />
    </Pressable>
  );
}
