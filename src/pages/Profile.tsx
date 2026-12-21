import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { Card } from '@/design-system/components/Card';
import { IconHeart, IconMoon, IconSun, IconBell, IconSparkles, IconChevronRight } from '@/components/icons';
export function Profile() {
  const { husbandName, wifeName, theme, setTheme, tasks, shopping } = useStore();
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const boughtItems = shopping.filter((s) => s.bought).length;
  return (
    <div className="px-5 pt-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center mb-6 pt-4">
        <div className="relative mb-4">
          <div className="flex -space-x-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#F2DDE2] to-[#DDA8B2] flex items-center justify-center text-[28px] font-bold text-white border-4 border-white shadow-soft">{husbandName[0]}</div>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#EEE8DF] to-[#D6C1A1] flex items-center justify-center text-[28px] font-bold text-white border-4 border-white shadow-soft">{wifeName[0]}</div>
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-soft"><IconHeart className="w-4 h-4 text-[#DDA8B2]" /></div>
        </div>
        <h1 className="text-[22px] font-bold font-display text-[#353535] dark:text-[#F5F2EE]">{husbandName} & {wifeName}</h1>
        <p className="text-[13px] text-[#8A8680] mt-1">Ваша семейная пара ❤️</p>
      </motion.div>
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {[{ label: 'Дел', value: tasks.length, accent: '#DDA8B2' }, { label: 'Выполнено', value: doneTasks, accent: '#D6C1A1' }, { label: 'Покупок', value: boughtItems, accent: '#C88A94' }].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <Card padding="md" className="text-center">
              <p className="text-[24px] font-bold font-display" style={{ color: stat.accent }}>{stat.value}</p>
              <p className="text-[11px] text-[#8A8680] font-medium mt-0.5">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>
      <Card padding="none" className="mb-5 overflow-hidden">
        {[
          { icon: theme === 'dark' ? IconSun : IconMoon, label: theme === 'dark' ? 'Светлая тема' : 'Тёмная тема', onClick: () => setTheme(theme === 'dark' ? 'light' : 'dark'), right: <div className={`w-11 h-6 rounded-full p-0.5 transition-colors ${theme === 'dark' ? 'bg-[#DDA8B2]' : 'bg-[#EEE8DF]'}`}><motion.div layout className="w-5 h-5 rounded-full bg-white shadow-soft" /></div> },
          { icon: IconBell, label: 'Уведомления', right: <IconChevronRight className="w-4 h-4 text-[#8A8680]" /> },
          { icon: IconSparkles, label: 'Персонализация', right: <IconChevronRight className="w-4 h-4 text-[#8A8680]" /> },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <button key={item.label} onClick={item.onClick} className={`flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-[#FAF9F6] transition-colors ${i !== 0 ? 'border-t border-[#EEE8DF]/60' : ''}`}>
              <div className="w-9 h-9 rounded-xl bg-[#F4F0EA] flex items-center justify-center"><Icon className="w-4 h-4 text-[#6B6660]" /></div>
              <span className="flex-1 text-[15px] font-medium text-[#353535] dark:text-[#F5F2EE]">{item.label}</span>
              {item.right}
            </button>
          );
        })}
      </Card>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center py-6">
        <p className="text-[14px] font-semibold text-gradient mb-1">LOVE HOME</p>
        <p className="text-[12px] text-[#8A8680]">Сделано с любовью ❤️</p>
        <p className="text-[11px] text-[#B8B4AE] mt-1">Версия 1.0 · Soft Luxury</p>
      </motion.div>
    </div>
  );
}