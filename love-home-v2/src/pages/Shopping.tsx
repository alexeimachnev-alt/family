import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Header } from '@/components/Header';
import { ShoppingItemCard } from '@/components/ShoppingItem';
import { Input } from '@/design-system/components/Input';
import { Button } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconHeart, IconPlus, IconShopping, IconTrash } from '@/components/icons';
import type { ShoppingItem } from '@/types';

export function Shopping() {
  const shopping = useStore((s) => s.shopping);
  const addShopping = useStore((s) => s.addShopping);
  const deleteShopping = useStore((s) => s.deleteShopping);
  const restoreShopping = useStore((s) => s.restoreShopping);
  const clearBoughtShopping = useStore((s) => s.clearBoughtShopping);
  const showToast = useStore((s) => s.showToast);
  const { haptic } = useTelegram();

  const [newItem, setNewItem] = useState('');
  const [newQty, setNewQty] = useState('');

  const active = shopping.filter((s) => !s.bought);
  const bought = shopping.filter((s) => s.bought);

  const handleAdd = () => {
    const name = newItem.trim();
    if (!name) return;
    addShopping(name, newQty.trim() || undefined);
    haptic('success');
    setNewItem('');
    setNewQty('');
  };

  const handleDelete = (item: ShoppingItem) => {
    const removed = deleteShopping(item.id);
    if (removed) {
      showToast(`Удалено: ${removed.name}`, 'Отменить', () => restoreShopping(removed));
    }
  };

  return (
    <div>
      <Header
        title="Покупки"
        subtitle={`${active.length} осталось · ${bought.length} куплено`}
        right={
          bought.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                const count = clearBoughtShopping();
                haptic('warning');
                showToast(`Очищено купленных: ${count}`);
              }}
              className="h-9 px-3 rounded-2xl bg-surface border border-line text-[12px] font-medium text-ink-secondary flex items-center gap-1.5 shadow-card"
            >
              <IconTrash className="w-3.5 h-3.5" />
              <span>Очистить</span>
            </button>
          ) : undefined
        }
      />

      <div className="px-5 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface rounded-3xl p-4 shadow-card border border-line"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-accent-soft flex items-center justify-center">
              <IconPlus className="w-4 h-4 text-accent-text" />
            </div>
            <p className="text-[14px] font-semibold text-ink-primary">Добавить товар</p>
          </div>
          <div className="space-y-2.5">
            <Input
              placeholder="Например, молоко"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Количество"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
              </div>
              <Button
                onClick={handleAdd}
                variant="rose"
                disabled={!newItem.trim()}
                className="flex-shrink-0 !h-12"
                icon={<IconPlus className="w-4 h-4" />}
              >
                Добавить
              </Button>
            </div>
          </div>
        </motion.div>

        <div>
          <h3 className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider mb-2 px-1">
            Нужно купить · {active.length}
          </h3>
          <div className="bg-surface rounded-3xl p-3 shadow-card border border-line space-y-1">
            <AnimatePresence initial={false}>
              {active.length === 0 ? (
                <EmptyState
                  icon={<IconShopping className="w-8 h-8 text-accent" />}
                  title="Список пуст"
                  description="Добавьте первый товар ❤️"
                />
              ) : (
                active.map((s) => (
                  <ShoppingItemCard key={s.id} item={s} onDelete={handleDelete} />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {bought.length > 0 && (
          <div>
            <h3 className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider mb-2 px-1">
              Куплено · {bought.length}
            </h3>
            <div className="bg-surface-muted/60 border border-line/60 rounded-3xl p-3 space-y-1">
              <AnimatePresence initial={false}>
                {bought.map((s) => (
                  <ShoppingItemCard key={s.id} item={s} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-center text-[12px] text-accent-text py-3 flex items-center justify-center gap-1.5"
        >
          <IconHeart className="w-3.5 h-3.5" /> Собираем покупки вместе
        </motion.p>
      </div>
    </div>
  );
}
