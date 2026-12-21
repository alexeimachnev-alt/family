import { motion, type HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  variant?: 'default' | 'soft' | 'glass' | 'accent';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  className?: string;
}

const paddings: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
  xl: 'p-6',
};

const variants: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-surface border border-line',
  soft: 'bg-surface-muted border border-transparent',
  glass: 'glass-card',
  accent: 'accent-surface',
};

export function Card({
  children,
  variant = 'default',
  padding = 'lg',
  hover = false,
  className,
  ...props
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      whileTap={hover ? { scale: 0.985 } : undefined}
      className={clsx(
        'rounded-3xl shadow-card transition-shadow duration-300',
        hover && 'hover:shadow-soft cursor-pointer',
        paddings[padding],
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
