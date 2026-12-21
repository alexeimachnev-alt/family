import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export function ToastHost() {
  const toast = useStore((s) => s.toast);
  const dismissToast = useStore((s) => s.dismissToast);
  const location = useLocation();
  const isQR = location.pathname.startsWith('/qr/');

  useEffect(() => {
    if (!toast) return undefined;
    const ms = toast.onAction ? 4800 : 2600;
    const timer = window.setTimeout(() => dismissToast(), ms);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div
      className="fixed left-0 right-0 z-50 pointer-events-none px-4"
      style={{ bottom: isQR ? 'calc(20px + var(--safe-bottom))' : 'calc(90px + var(--safe-bottom))' }}
    >
      <div className="max-w-md mx-auto flex justify-center">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#353535] dark:bg-[#F5F2EE] text-white dark:text-[#171719] shadow-float text-[13px] font-medium max-w-full"
            >
              <span className="truncate">{toast.text}</span>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast();
                  }}
                  className="text-accent font-semibold whitespace-nowrap hover:opacity-80"
                >
                  {toast.actionLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
