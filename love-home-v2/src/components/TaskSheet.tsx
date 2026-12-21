import { useEffect, useState } from 'react';
import { BottomSheet } from '@/design-system/components/BottomSheet';
import { Button } from '@/design-system/components/Button';
import { Input, TextArea } from '@/design-system/components/Input';
import { CATEGORY_META, PRIORITY_META } from '@/design-system/tokens';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { getTodayISO } from '@/utils/date';
import { IconTrash } from './icons';
import type { Task, TaskAssignee, TaskCategory, TaskPriority } from '@/types';

interface TaskSheetProps {
  open: boolean;
  onClose: () => void;
  editingTask?: Task | null;
}

const CATEGORIES: TaskCategory[] = ['home', 'work', 'health', 'family', 'shopping', 'finance'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export function TaskSheet({ open, onClose, editingTask }: TaskSheetProps) {
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const deleteTask = useStore((s) => s.deleteTask);
  const restoreTask = useStore((s) => s.restoreTask);
  const showToast = useStore((s) => s.showToast);
  const { haptic } = useTelegram();

  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState<TaskAssignee>('both');
  const [category, setCategory] = useState<TaskCategory>('home');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setAssignee(editingTask.assignee);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDate(editingTask.date);
      setTime(editingTask.time ?? '');
      setNote(editingTask.note ?? '');
    } else {
      setTitle('');
      setAssignee('both');
      setCategory('home');
      setPriority('medium');
      setDate(getTodayISO());
      setTime('');
      setNote('');
    }
  }, [open, editingTask]);

  const handleSubmit = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const payload = {
      title: cleanTitle,
      assignee,
      category,
      priority,
      date: date || getTodayISO(),
      time: time.trim() || undefined,
      note: note.trim() || undefined,
    };
    if (editingTask) {
      updateTask(editingTask.id, payload);
      showToast('Дело обновлено');
    } else {
      addTask({ ...payload, status: 'pending' });
      showToast('Дело добавлено');
    }
    haptic('success');
    onClose();
  };

  const handleDelete = () => {
    if (!editingTask) return;
    const removed = deleteTask(editingTask.id);
    if (removed) {
      haptic('warning');
      showToast('Дело удалено', 'Отменить', () => restoreTask(removed));
    }
    onClose();
  };

  const assigneeOptions: Array<{ id: TaskAssignee; label: string }> = [
    { id: 'both', label: 'Вместе' },
    { id: 'husband', label: husbandName },
    { id: 'wife', label: wifeName },
  ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingTask ? 'Редактировать дело' : 'Новое дело'}
    >
      <div className="space-y-4 pb-2">
        <Input
          label="Название"
          placeholder="Что нужно сделать?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoFocus={!editingTask}
        />

        <div>
          <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
            Кто выполняет
          </label>
          <div className="grid grid-cols-3 gap-2">
            {assigneeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setAssignee(opt.id);
                }}
                className={`h-10 px-2 rounded-2xl text-[13px] font-medium truncate transition-colors border ${
                  assignee === opt.id
                    ? 'bg-[#353535] text-white border-[#353535] dark:bg-[#F5F2EE] dark:text-[#171719] dark:border-[#F5F2EE]'
                    : 'bg-surface text-ink-secondary border-line'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
            Категория
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setCategory(c);
                }}
                className={`h-8 px-3 rounded-full text-[12px] font-medium transition-colors border ${
                  category === c
                    ? 'bg-accent-soft text-accent-text border-accent/40'
                    : 'bg-surface text-ink-secondary border-line'
                }`}
              >
                {CATEGORY_META[c].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
            Приоритет
          </label>
          <div className="grid grid-cols-3 gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setPriority(p);
                }}
                className={`h-9 px-3 rounded-2xl text-[12px] font-medium flex items-center justify-center gap-1.5 border transition-colors ${
                  priority === p
                    ? 'bg-accent-soft text-accent-text border-accent/40'
                    : 'bg-surface text-ink-secondary border-line'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: PRIORITY_META[p].dot }}
                />
                {PRIORITY_META[p].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Дата" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Время" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>

        <TextArea
          label="Заметка"
          placeholder="Детали, адрес или напоминание..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
        />

        <div className="space-y-2.5 pt-1">
          <Button onClick={handleSubmit} variant="rose" fullWidth size="lg" disabled={!title.trim()}>
            {editingTask ? 'Сохранить изменения' : 'Добавить дело'}
          </Button>
          {editingTask && (
            <Button
              onClick={handleDelete}
              variant="danger"
              fullWidth
              size="md"
              icon={<IconTrash className="w-4 h-4" />}
            >
              Удалить дело
            </Button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
