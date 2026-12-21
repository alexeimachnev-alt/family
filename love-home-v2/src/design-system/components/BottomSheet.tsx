import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconX } from '@/components/icons';
import { useTelegramBackButton } from '@/hooks/useTelegram';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useTelegramBackButton(open, onClose);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[3px] flex items-end justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-canvas rounded-t-4xl shadow-float border-t border-line flex flex-col"
            style={{ maxHeight: 'calc(var(--app-height) * 0.9)', paddingBottom: 'calc(20px + var(--safe-bottom))' }}
          >
            <div className="pt-2.5 pb-1 flex justify-center flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-line" />
            </div>
            <div className="flex items-center justify-between px-5 pt-2 pb-3 flex-shrink-0">
              <h3 className="text-[18px] font-bold font-display text-ink-primary">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-9 h-9 rounded-2xl bg-surface-muted flex items-center justify-center text-ink-secondary hover:opacity-80 transition-opacity"
              >
                <IconX className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pb-2">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
