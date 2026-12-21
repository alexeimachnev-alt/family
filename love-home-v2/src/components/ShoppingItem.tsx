import { AnimatePresence, motion } from 'framer-motion';
import { IconHeart, IconX } from './icons';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import type { ShoppingItem as ShoppingItemType } from '@/types';

interface ShoppingItemCardProps {
  item: ShoppingItemType;
  onDelete?: (item: ShoppingItemType) => void;
}

export function ShoppingItemCard({ item, onDelete }: ShoppingItemCardProps) {
  const toggleShopping = useStore((s) => s.toggleShopping);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const { haptic } = useTelegram();
  const addedByName = item.addedBy === 'husband' ? husbandName : wifeName;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16, height: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className={`flex items-center gap-3 p-3 rounded-2xl transition-colors duration-200 ${
        item.bought ? 'bg-surface-muted/50' : 'bg-surface'
      }`}
    >
      <button
        type="button"
        aria-label={item.bought ? 'Вернуть в список' : 'Отметить купленным'}
        onClick={() => {
          haptic(item.bought ? 'light' : 'success');
          toggleShopping(item.id);
        }}
        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
          item.bought
            ? 'bg-accent shadow-rose'
            : 'border-2 border-line hover:border-accent'
        }`}
      >
        <AnimatePresence>
          {item.bought && (
            <motion.svg
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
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

      <div
        className="flex-1 min-w-0 cursor-pointer"
        onClick={() => {
          haptic(item.bought ? 'light' : 'success');
          toggleShopping(item.id);
        }}
      >
        <p
          className={`text-[15px] font-medium truncate transition-colors ${
            item.bought ? 'text-ink-muted line-through' : 'text-ink-primary'
          }`}
        >
          {item.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity && <span className="text-[12px] text-ink-muted">{item.quantity}</span>}
          <span className="inline-flex items-center gap-1 text-[11px] text-accent-text">
            <IconHeart className="w-3 h-3" />
            {addedByName}
          </span>
        </div>
      </div>

      {onDelete && (
        <button
          type="button"
          aria-label="Удалить товар"
          onClick={() => {
            haptic('light');
            onDelete(item);
          }}
          className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink-primary hover:bg-surface-muted transition-colors"
        >
          <IconX className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
