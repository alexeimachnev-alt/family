import { motion, type HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'rose' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: 'bg-[#353535] text-white dark:bg-[#F5F2EE] dark:text-[#171719] hover:opacity-90 shadow-soft',
  secondary: 'bg-surface text-ink-primary border border-line hover:bg-canvas-soft',
  ghost: 'bg-transparent text-ink-primary hover:bg-canvas-soft',
  soft: 'bg-surface-muted text-ink-primary hover:opacity-85',
  rose: 'accent-gradient text-white hover:opacity-95 shadow-rose',
  danger: 'bg-[#F8E2E2] text-[#B84C4C] dark:bg-[#E06C6C]/20 dark:text-[#F0AAAA] hover:opacity-90',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px] rounded-2xl gap-1.5',
  md: 'h-11 px-5 text-[14px] rounded-2xl gap-2',
  lg: 'h-[52px] px-6 text-[15px] rounded-3xl gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={clsx(
        'inline-flex items-center justify-center font-medium transition-opacity duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {iconRight && <span className="flex-shrink-0">{iconRight}</span>}
    </motion.button>
  );
}
