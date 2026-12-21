import { motion, AnimatePresence } from 'framer-motion';
import { IconClock, IconHeart } from './icons';
import { useStore } from '@/store/useStore';
import { tokens } from '@/design-system/tokens';
import type { Task } from '@/types';
const categoryLabels: Record<string, string> = { home: 'Дом', work: 'Работа', health: 'Здоровье', family: 'Семья', shopping: 'Покупки', finance: 'Финансы' };
export function TaskCard({ task }: { task: Task }) {
  const { toggleTask, husbandName, wifeName } = useStore();
  const done = task.status === 'done';
  const cat = tokens.colors.category[task.category];
  const assigneeName = task.assignee === 'husband' ? husbandName : task.assignee === 'wife' ? wifeName : 'Вместе';
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', stiffness: 260, damping: 25 }}
      className={`relative rounded-3xl p-4 transition-all duration-500 ${done ? 'bg-[#F4F0EA]/60 border border-[#EEE8DF]/40' : 'bg-white border border-[#EEE8DF]/60 shadow-card'}`}>
      <div className="flex items-start gap-3">
        <button onClick={() => toggleTask(task.id)} className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${done ? 'bg-[#DDA8B2] shadow-rose' : 'border-2 border-[#EEE8DF] hover:border-[#DDA8B2]'}`}>
          <AnimatePresence>
            {done && (
              <motion.svg initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className={`text-[15px] font-semibold leading-snug transition-all duration-300 ${done ? 'text-[#8A8680] line-through decoration-[#DDA8B2]/40' : 'text-[#353535]'}`}>{task.title}</h3>
            {task.priority === 'high' && !done && <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#DDA8B2] mt-2" />}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {task.time && <span className="inline-flex items-center gap-1 text-[12px] text-[#8A8680]"><IconClock className="w-3 h-3" />{task.time}</span>}
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full text-[11px] font-medium" style={{ background: cat.bg, color: cat.text }}>{categoryLabels[task.category]}</span>
            <span className="inline-flex items-center gap-1 text-[12px] text-[#8A8680]"><IconHeart className="w-3 h-3 text-[#DDA8B2]" />{assigneeName}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}