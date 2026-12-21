import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  left?: ReactNode;
}

export function Header({ title, subtitle, right, left }: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-center justify-between gap-3 px-5 pb-3"
      style={{ paddingTop: 'calc(14px + var(--safe-top))' }}
    >
      <div className="flex items-center gap-3 min-w-0">
        {left}
        <div className="min-w-0">
          {title && (
            <h1 className="text-[22px] font-bold font-display tracking-tight text-ink-primary truncate">
              {title}
            </h1>
          )}
          {subtitle && <p className="text-[13px] text-ink-muted mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </motion.header>
  );
}
