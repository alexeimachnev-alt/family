import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
interface EmptyStateProps { icon: ReactNode; title: string; description?: string; action?: ReactNode; }
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200 }} className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#F2DDE2] to-[#EEE8DF] flex items-center justify-center mb-5">
        {icon}
      </motion.div>
      <h3 className="text-[17px] font-semibold text-[#353535] mb-1.5">{title}</h3>
      {description && <p className="text-[14px] text-[#8A8680] max-w-[240px] leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}