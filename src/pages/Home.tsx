import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useStore } from '@/store/useStore';
import { Card } from '@/design-system/components/Card';
import { Badge } from '@/design-system/components/Badge';
import { TaskCard } from '@/components/TaskCard';
import { ShoppingItemCard } from '@/components/ShoppingItem';
import { OrderCard } from '@/components/OrderCard';
import { IconHeart, IconSparkles, IconCalendar, IconShopping, IconPackage, IconBell } from '@/components/icons';
function getGreeting() {
  const h = new Date().getHours();
  if (h < 6) return 'Доброй ночи'; if (h < 12) return 'Доброе утро'; if (h < 18) return 'Добрый день'; return 'Добрый вечер';
}
export function Home() {
  const { tasks, shopping, orders, husbandName, wifeName } = useStore();
  const navigate = useNavigate();
  const today = new Date();
  const dateStr = format(today, 'EEEE, d MMMM', { locale: ru });
  const todayTasks = tasks.filter((t) => t.status !== 'done');
  const nextTask = todayTasks[0];
  const activeShopping = shopping.filter((s) => !s.bought);
  const activeOrders = orders.filter((o) => o.status !== 'picked');
  const allDone = todayTasks.length === 0;
  return (
    <div className="px-5 pt-4">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[13px] text-[#8A8680] font-medium mb-1">{getGreeting()} <span className="text-[#DDA8B2]">❤️</span></p>
          <h1 className="text-[28px] font-bold font-display leading-tight tracking-tight text-[#353535] dark:text-[#F5F2EE]">Ваш маленький<br />семейный мир</h1>
          <div className="flex items-center gap-1.5 mt-2.5 text-[13px] text-[#6B6660]"><IconCalendar className="w-3.5 h-3.5" /><span className="capitalize">{dateStr}</span></div>
        </div>
        <button className="relative w-11 h-11 rounded-2xl bg-white border border-[#EEE8DF]/60 flex items-center justify-center shadow-card"><IconBell className="w-5 h-5 text-[#6B6660]" /><span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#DDA8B2]" /></button>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card variant="accent" padding="lg" className="mb-5">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-11 h-11 rounded-full bg-white border-2 border-white flex items-center justify-center text-[15px] font-bold text-[#C88A94] shadow-soft">{husbandName[0]}</div>
              <div className="w-11 h-11 rounded-full bg-white border-2 border-white flex items-center justify-center text-[15px] font-bold text-[#B8926B] shadow-soft">{wifeName[0]}</div>
            </div>
            <div className="flex-1">
              <p className="text-[13px] text-[#8A8680] font-medium">Вместе сегодня</p>
              <p className="text-[16px] font-semibold text-[#353535]">{husbandName} & {wifeName}</p>
            </div>
            <IconHeart className="w-6 h-6 text-[#C88A94] animate-[heart_0.6s_ease-in-out_infinite]" />
          </div>
        </Card>
      </motion.div>
      {allDone && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-5 p-4 rounded-3xl bg-gradient-to-br from-[#F2DDE2] to-[#EEE8DF] border border-[#DDA8B2]/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center"><IconSparkles className="w-5 h-5 text-[#DDA8B2]" /></div>
            <div><p className="text-[14px] font-semibold text-[#353535]">Все дела выполнены 🤍</p><p className="text-[12px] text-[#6B6660]">Вы молодцы! Отдыхайте.</p></div>
          </div>
        </motion.div>
      )}
      {nextTask && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-5">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-[15px] font-semibold text-[#353535] dark:text-[#F5F2EE]">Ближайшее дело</h2>
            <button onClick={() => navigate('/tasks')} className="text-[13px] text-[#DDA8B2] font-medium">Все дела</button>
          </div>
          <TaskCard task={nextTask} />
        </motion.div>
      )}
      {activeShopping.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-5">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5"><IconShopping className="w-4 h-4 text-[#DDA8B2]" /><h2 className="text-[15px] font-semibold text-[#353535] dark:text-[#F5F2EE]">Покупки</h2><span className="text-[12px] text-[#8A8680]">· {activeShopping.length}</span></div>
            <button onClick={() => navigate('/shopping')} className="text-[13px] text-[#DDA8B2] font-medium">Открыть</button>
          </div>
          <Card padding="md">
            <div className="space-y-1">{activeShopping.slice(0, 3).map((s) => <ShoppingItemCard key={s.id} item={s} />)}</div>
            <p className="text-center text-[11px] text-[#B87A84] mt-3 pt-3 border-t border-[#EEE8DF]">Собираем покупки вместе ❤️</p>
          </Card>
        </motion.div>
      )}
      {activeOrders.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-5">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5"><IconPackage className="w-4 h-4 text-[#DDA8B2]" /><h2 className="text-[15px] font-semibold text-[#353535] dark:text-[#F5F2EE]">Заказы</h2><Badge color="rose" size="sm">{activeOrders.length}</Badge></div>
            <button onClick={() => navigate('/orders')} className="text-[13px] text-[#DDA8B2] font-medium">Все</button>
          </div>
          <OrderCard order={activeOrders[0]} />
        </motion.div>
      )}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center py-6">
        <p className="text-[12px] text-[#8A8680]">Сделано с любовью <span className="text-[#DDA8B2]">❤️</span></p>
      </motion.div>
    </div>
  );
}