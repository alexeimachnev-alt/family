import { AnimatePresence, motion } from 'framer-motion';
import { IconClock, IconHeart } from './icons';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { CATEGORY_META, PRIORITY_META } from '@/design-system/tokens';
import { formatTaskDateLabel, getTodayISO } from '@/utils/date';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  showDate?: boolean;
}

export function TaskCard({ task, onEdit, showDate = false }: TaskCardProps) {
  const toggleTask = useStore((s) => s.toggleTask);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const { haptic } = useTelegram();

  const done = task.status === 'done';
  const cat = CATEGORY_META[task.category];
  const assigneeName =
    task.assignee === 'husband' ? husbandName : task.assignee === 'wife' ? wifeName : 'Вместе';
  const isTodayTask = task.date === getTodayISO();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className={`relative rounded-3xl p-4 transition-all duration-300 border ${
        done
          ? 'bg-surface-muted/60 border-line/60'
          : 'bg-surface border-line shadow-card'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-label={done ? 'Отметить невыполненным' : 'Отметить выполненным'}
          onClick={() => {
            haptic(done ? 'light' : 'success');
            toggleTask(task.id);
          }}
          className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
            done
              ? 'bg-accent shadow-rose'
              : 'border-2 border-line hover:border-accent'
          }`}
        >
          <AnimatePresence>
            {done && (
              <motion.svg
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>

        <button
          type="button"
          onClick={() => onEdit?.(task)}
          disabled={!onEdit}
          className={`flex-1 min-w-0 text-left ${onEdit ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3
              className={`text-[15px] font-semibold leading-snug transition-colors ${
                done ? 'text-ink-muted line-through decoration-accent/50' : 'text-ink-primary'
              }`}
            >
              {task.title}
            </h3>
            {!done && task.priority !== 'low' && (
              <span
                className="flex-shrink-0 w-2 h-2 rounded-full mt-2"
                style={{ backgroundColor: PRIORITY_META[task.priority].dot }}
                title={`Приоритет: ${PRIORITY_META[task.priority].label}`}
              />
            )}
          </div>

          {task.note && !done && (
            <p className="text-[12px] text-ink-muted line-clamp-1 mb-2">{task.note}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {showDate && !isTodayTask && (
              <span className="text-[12px] text-ink-muted">{formatTaskDateLabel(task.date)}</span>
            )}
            {task.time && (
              <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
                <IconClock className="w-3 h-3" />
                {task.time}
              </span>
            )}
            <span
              className={`inline-flex items-center h-5 px-2 rounded-full text-[11px] font-medium ${cat.chipClass}`}
            >
              {cat.label}
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] text-ink-muted">
              <IconHeart className="w-3 h-3 text-accent" />
              {assigneeName}
            </span>
          </div>
        </button>
      </div>
    </motion.div>
  );
}
