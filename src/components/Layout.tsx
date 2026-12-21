import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useStore } from '@/store/useStore';
import { useEffect } from 'react';
export function Layout() {
  const location = useLocation();
  const { theme } = useStore();
  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#171719] text-[#353535] dark:text-[#F5F2EE] transition-colors">
      <div className="max-w-md mx-auto pb-28 relative">
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>
      <BottomNav />
    </div>
  );
}