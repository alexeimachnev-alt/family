import { motion, type HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';
type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'rose';
type Size = 'sm' | 'md' | 'lg';
interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant; size?: Size; icon?: ReactNode; iconRight?: ReactNode; fullWidth?: boolean; children: ReactNode;
}
const variants: Record<Variant, string> = {
  primary: 'bg-[#353535] text-white hover:bg-[#252525] active:bg-[#1a1a1a] shadow-soft',
  secondary: 'bg-white text-[#353535] border border-[#EEE8DF] hover:bg-[#FAF9F6] active:bg-[#F4F0EA]',
  ghost: 'bg-transparent text-[#353535] hover:bg-[#F4F0EA] active:bg-[#EEE8DF]',
  soft: 'bg-[#F4F0EA] text-[#353535] hover:bg-[#EEE8DF] active:bg-[#E8E6E2]',
  rose: 'bg-[#DDA8B2] text-white hover:bg-[#C88A94] active:bg-[#B87A84] shadow-rose',
};
const sizes: Record<Size, string> = { sm: 'h-9 px-4 text-[13px] rounded-2xl gap-1.5', md: 'h-11 px-5 text-[14px] rounded-2xl gap-2', lg: 'h-13 px-6 text-[15px] rounded-3xl gap-2.5' };
export function Button({ variant = 'primary', size = 'md', icon, iconRight, fullWidth, className, children, ...props }: ButtonProps) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} whileHover={{ scale: 1.01 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={clsx('inline-flex items-center justify-center font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDA8B2]/40 disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], fullWidth && 'w-full', className)} {...(props as any)}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {iconRight && <span className="flex-shrink-0">{iconRight}</span>}
    </motion.button>
  );
}