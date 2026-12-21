import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode, SVGProps } from 'react';
import {
  IconHome,
  IconCheck,
  IconShopping,
  IconPackage,
  IconChat,
  IconUser,
} from './icons';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';

type Tab = {
  path: string;
  label: string;
  icon: (p: SVGProps<SVGSVGElement>) => ReactNode;
};

const tabs: Tab[] = [
  { path: '/', label: 'Главная', icon: IconHome },
  { path: '/tasks', label: 'Дела', icon: IconCheck },
  { path: '/shopping', label: 'Покупки', icon: IconShopping },
  { path: '/orders', label: 'Заказы', icon: IconPackage },
  { path: '/chat', label: 'Чат', icon: IconChat },
  { path: '/profile', label: 'Профиль', icon: IconUser },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { haptic } = useTelegram();
  const remindersEnabled = useStore((s) => s.remindersEnabled);
  const readyOrdersCount = useStore((s) => s.orders.filter((o) => o.status === 'ready').length);
  const urgentTasksCount = useStore(
    (s) => s.tasks.filter((t) => t.status !== 'done' && t.priority === 'high').length
  );

  if (location.pathname.startsWith('/qr/')) return null;

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.12, type: 'spring', stiffness: 240, damping: 26 }}
      className="fixed left-0 right-0 z-40 pointer-events-none"
      style={{ bottom: 'calc(12px + var(--safe-bottom))' }}
    >
      <div className="max-w-md mx-auto px-3.5 pointer-events-auto">
        <div className="glass-card rounded-3xl px-1.5 py-1.5 shadow-float">
          <div className="flex items-center justify-between">
            {tabs.map((tab) => {
              const active = location.pathname === tab.path;
              const Icon = tab.icon;
              const showDot =
                remindersEnabled &&
                ((tab.path === '/orders' && readyOrdersCount > 0) ||
                  (tab.path === '/tasks' && urgentTasksCount > 0));
              return (
                <button
                  key={tab.path}
                  type="button"
                  onClick={() => {
                    if (!active) {
                      haptic('selection');
                      navigate(tab.path);
                    }
                  }}
                  className="relative flex flex-col items-center justify-center flex-1 py-1.5 px-0.5 rounded-2xl transition-colors"
                >
                  {active && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0.5 bg-accent-soft rounded-2xl"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <div className="relative z-10 flex flex-col items-center gap-0.5">
                    <div className="relative">
                      <Icon
                        className={`w-[19px] h-[19px] transition-colors ${
                          active ? 'text-accent-text' : 'text-ink-muted'
                        }`}
                      />
                      {showDot && !active && (
                        <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-accent-deep" />
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-medium leading-none transition-colors ${
                        active ? 'text-accent-text' : 'text-ink-muted'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
