import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { Header } from '@/components/Header';
import { TaskCard } from '@/components/TaskCard';
import { Button } from '@/design-system/components/Button';
import { Input } from '@/design-system/components/Input';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconSparkles, IconPlus, IconX } from '@/components/icons';
import type { TaskCategory, TaskPriority } from '@/types';
type Filter = 'all' | 'today' | 'pending' | 'done';
export function Tasks() {
  const { tasks, addTask } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('home');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'Все' }, { id: 'today', label: 'Сегодня' }, { id: 'pending', label: 'Активные' }, { id: 'done', label: 'Готово' }];
  const filtered = tasks.filter((t) => { if (filter === 'pending') return t.status !== 'done'; if (filter === 'done') return t.status === 'done'; return true; });
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0;
  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask({ title: newTitle, assignee: 'both', category: newCategory, priority: newPriority, status: 'pending', date: new Date().toISOString().split('T')[0] });
    setNewTitle(''); setShowAdd(false);
  };
  return (
    <div>
      <Header title="Дела" subtitle={`${doneCount} из ${tasks.length} выполнено`} />
      <div className="px-5 mb-5"><div className="h-1.5 bg-[#EEE8DF] rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="h-full bg-gradient-to-r from-[#DDA8B2] to-[#D6C1A1] rounded-full" /></div></div>
      <div className="px-5 mb-4 flex gap-2 overflow-x-auto">{filters.map((f) => (<button key={f.id} onClick={() => setFilter(f.id)} className={`flex-shrink-0 h-9 px-4 rounded-full text-[13px] font-medium transition-all ${filter === f.id ? 'bg-[#353535] text-white' : 'bg-white text-[#6B6660] border border-[#EEE8DF]'}`}>{f.label}</button>))}</div>
      <div className="px-5 space-y-2.5">
        <AnimatePresence>
          {filtered.length === 0 ? (<EmptyState icon={<IconSparkles className="w-8 h-8 text-[#DDA8B2]" />} title={filter === 'done' ? 'Пока нет выполненных' : 'Все дела выполнены!'} description="Сегодня у вас всё под контролем ❤️" />) : (filtered.map((task) => <TaskCard key={task.id} task={task} />))}
        </AnimatePresence>
      </div>
      <motion.button whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.05 }} onClick={() => setShowAdd(true)} className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-[#DDA8B2] to-[#C88A94] text-white shadow-rose flex items-center justify-center z-40"><IconPlus className="w-6 h-6" /></motion.button>
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-end" onClick={() => setShowAdd(false)}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md mx-auto bg-[#FAF9F6] rounded-t-4xl p-6 pb-8">
              <div className="flex items-center justify-between mb-5"><h3 className="text-[18px] font-bold text-[#353535]">Новое дело</h3><button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-full bg-[#EEE8DF] flex items-center justify-center"><IconX className="w-4 h-4" /></button></div>
              <div className="space-y-4">
                <Input label="Название" placeholder="Что нужно сделать?" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} autoFocus />
                <div><label className="block text-[13px] font-medium text-[#6B6660] mb-1.5 ml-1">Категория</label>
                  <div className="flex flex-wrap gap-2">{(['home', 'work', 'health', 'family', 'shopping', 'finance'] as TaskCategory[]).map((c) => (<button key={c} onClick={() => setNewCategory(c)} className={`h-8 px-3 rounded-full text-[12px] font-medium transition-all ${newCategory === c ? 'bg-[#353535] text-white' : 'bg-white text-[#6B6660] border border-[#EEE8DF]'}`}>{ { home: 'Дом', work: 'Работа', health: 'Здоровье', family: 'Семья', shopping: 'Покупки', finance: 'Финансы' }[c] }</button>))}</div>
                </div>
                <Button onClick={handleAdd} variant="rose" fullWidth size="lg">Добавить дело</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}