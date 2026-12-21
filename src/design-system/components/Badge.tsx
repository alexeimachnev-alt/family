import { clsx } from 'clsx';
import type { ReactNode } from 'react';
interface BadgeProps { children: ReactNode; color?: 'rose' | 'champagne' | 'gray' | 'green' | 'blue' | 'purple'; size?: 'sm' | 'md'; dot?: boolean; }
const colors = { rose: 'bg-[#F2DDE2] text-[#B87A84]', champagne: 'bg-[#F2E8DD] text-[#B8926B]', gray: 'bg-[#E8E6E2] text-[#6B6660]', green: 'bg-[#DDEEE2] text-[#6BA87A]', blue: 'bg-[#DDE8F2] text-[#6B8AB8]', purple: 'bg-[#E8E6F2] text-[#7A78B8]' };
export function Badge({ children, color = 'gray', size = 'sm', dot = false }: BadgeProps) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full font-medium', size === 'sm' ? 'h-6 px-2.5 text-[11px]' : 'h-7 px-3 text-[12px]', colors[color])}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}