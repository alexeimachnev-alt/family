import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
interface HeaderProps { title?: string; subtitle?: string; right?: ReactNode; left?: ReactNode; }
export function Header({ title, subtitle, right, left }: HeaderProps) {
  return (
    <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between px-5 pt-3 pb-2">
      <div className="flex items-center gap-3">
        {left}
        <div>
          {title && <h1 className="text-[22px] font-bold font-display tracking-tight text-[#353535] dark:text-[#F5F2EE]">{title}</h1>}
          {subtitle && <p className="text-[13px] text-[#8A8680] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {right && <div>{right}</div>}
    </motion.header>
  );
}