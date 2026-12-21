import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Header } from '@/components/Header';
import { TaskCard } from '@/components/TaskCard';
import { TaskSheet } from '@/components/TaskSheet';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconPlus, IconSparkles, IconTrash } from '@/components/icons';
import { getTodayISO } from '@/utils/date';
import type { Task } from '@/types';

type Filter = 'all' | 'today' | 'pending' | 'done';

export function Tasks() {
  const tasks = useStore((s) => s.tasks);
  const clearDoneTasks = useStore((s) => s.clearDoneTasks);
  const showToast = useStore((s) => s.showToast);
  const { haptic } = useTelegram();

  const [filter, setFilter] = useState<Filter>('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const todayISO = getTodayISO();
  const filters: Array<{ id: Filter; label: string }> = [
    { id: 'all', label: 'Все' },
    { id: 'today', label: 'Сегодня' },
    { id: 'pending', label: 'Активные' },
    { id: 'done', label: 'Готово' },
  ];

  const filtered = tasks.filter((t) => {
    if (filter === 'today') return t.date === todayISO;
    if (filter === 'pending') return t.status !== 'done';
    if (filter === 'done') return t.status === 'done';
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const doneDiff = Number(a.status === 'done') - Number(b.status === 'done');
    if (doneDiff !== 0) return doneDiff;
    const pRank = { high: 0, medium: 1, low: 2 };
    if (pRank[a.priority] !== pRank[b.priority]) return pRank[a.priority] - pRank[b.priority];
    return (a.time ?? '99:99').localeCompare(b.time ?? '99:99');
  });

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const openCreate = () => {
    haptic('light');
    setEditingTask(null);
    setSheetOpen(true);
  };

  const openEdit = (task: Task) => {
    haptic('selection');
    setEditingTask(task);
    setSheetOpen(true);
  };

  return (
    <div>
      <Header
        title="Дела"
        subtitle={`${doneCount} из ${tasks.length} выполнено`}
        right={
          doneCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                const count = clearDoneTasks();
                haptic('warning');
                showToast(`Очищено выполненных: ${count}`);
              }}
              className="h-9 px-3 rounded-2xl bg-surface border border-line text-[12px] font-medium text-ink-secondary flex items-center gap-1.5 shadow-card"
            >
              <IconTrash className="w-3.5 h-3.5" />
              <span>Очистить</span>
            </button>
          ) : undefined
        }
      />

      <div className="px-5 mb-4">
        <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="h-full cta-gradient rounded-full"
          />
        </div>
      </div>

      <div className="px-5 mb-4 flex gap-2 overflow-x-auto pb-0.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              haptic('selection');
              setFilter(f.id);
            }}
            className={`flex-shrink-0 h-9 px-4 rounded-full text-[13px] font-medium transition-colors border ${
              filter === f.id
                ? 'bg-[#353535] text-white border-[#353535] dark:bg-[#F5F2EE] dark:text-[#171719] dark:border-[#F5F2EE]'
                : 'bg-surface text-ink-secondary border-line'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-5 space-y-2.5 pb-16">
        <AnimatePresence initial={false}>
          {sorted.length === 0 ? (
            <EmptyState
              icon={<IconSparkles className="w-8 h-8 text-accent" />}
              title={
                filter === 'done'
                  ? 'Пока нет выполненных'
                  : filter === 'today'
                    ? 'На сегодня всё чисто'
                    : 'Все дела выполнены!'
              }
              description="Нажмите «+», чтобы запланировать новое дело ❤️"
            />
          ) : (
            sorted.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={openEdit} showDate />
            ))
          )}
        </AnimatePresence>
      </div>

      <div
        className="fixed left-0 right-0 z-30 pointer-events-none"
        style={{ bottom: 'calc(88px + var(--safe-bottom))' }}
      >
        <div className="max-w-md mx-auto px-5 flex justify-end">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.04 }}
            onClick={openCreate}
            aria-label="Добавить дело"
            className="pointer-events-auto w-14 h-14 rounded-full accent-gradient text-white shadow-rose flex items-center justify-center"
          >
            <IconPlus className="w-6 h-6" />
          </motion.button>
        </div>
      </div>

      <TaskSheet
        open={sheetOpen}
        editingTask={editingTask}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
