import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  color?: 'rose' | 'champagne' | 'gray' | 'green' | 'blue' | 'purple' | 'red';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

const colors: Record<NonNullable<BadgeProps['color']>, string> = {
  rose: 'bg-[#F2DDE2] text-[#A96A75] dark:bg-[#DDA8B2]/20 dark:text-[#E9BEC6]',
  champagne: 'bg-[#F2E8DD] text-[#9E7B54] dark:bg-[#D6C1A1]/20 dark:text-[#E5D1B3]',
  gray: 'bg-[#ECE9E3] text-[#6B6660] dark:bg-[#32323A] dark:text-[#C8C4BE]',
  green: 'bg-[#DDEEE2] text-[#4F8E5F] dark:bg-[#6BA87A]/22 dark:text-[#A8D7B4]',
  blue: 'bg-[#DDE8F2] text-[#4F72A2] dark:bg-[#6B8AB8]/22 dark:text-[#AFC8E8]',
  purple: 'bg-[#E8E6F2] text-[#6A67AA] dark:bg-[#7A78B8]/22 dark:text-[#C5C3EE]',
  red: 'bg-[#F7E0E0] text-[#B84C4C] dark:bg-[#E06C6C]/20 dark:text-[#F0AAAA]',
};

export function Badge({ children, color = 'gray', size = 'sm', dot = false, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        size === 'sm' ? 'h-6 px-2.5 text-[11px]' : 'h-7 px-3 text-[12px]',
        colors[color],
        className
      )}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}
