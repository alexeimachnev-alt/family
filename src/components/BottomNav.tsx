import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconHome, IconCheck, IconShopping, IconPackage, IconChat, IconUser } from './icons';
import type { ReactNode } from 'react';
type Tab = { path: string; label: string; icon: (p: any) => ReactNode };
const tabs: Tab[] = [
  { path: '/', label: 'Главная', icon: IconHome }, { path: '/tasks', label: 'Дела', icon: IconCheck },
  { path: '/shopping', label: 'Покупки', icon: IconShopping }, { path: '/orders', label: 'Заказы', icon: IconPackage },
  { path: '/chat', label: 'Чат', icon: IconChat }, { path: '/profile', label: 'Профиль', icon: IconUser },
];
export function BottomNav() {
  const location = useLocation(); const navigate = useNavigate();
  if (location.pathname.startsWith('/qr/')) return null;
  return (
    <motion.nav initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 25 }} className="fixed bottom-4 left-4 right-4 z-50" style={{ paddingBottom: 'var(--safe-bottom)' }}>
      <div className="glass-card rounded-3xl px-2 py-2 shadow-float">
        <div className="flex items-center justify-between">
          {tabs.map((tab) => {
            const active = location.pathname === tab.path; const Icon = tab.icon;
            return (
              <button key={tab.path} onClick={() => navigate(tab.path)} className="relative flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-2xl transition-colors">
                {active && <motion.div layoutId="activeTab" className="absolute inset-1 bg-[#F2DDE2] rounded-2xl" transition={{ type: 'spring', stiffness: 350, damping: 30 }} />}
                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <Icon className={`w-5 h-5 transition-colors ${active ? 'text-[#C88A94]' : 'text-[#8A8680]'}`} />
                  <span className={`text-[10px] font-medium transition-colors ${active ? 'text-[#C88A94]' : 'text-[#8A8680]'}`}>{tab.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}