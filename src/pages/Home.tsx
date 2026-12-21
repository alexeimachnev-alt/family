import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Card } from '@/design-system/components/Card';
import { Badge } from '@/design-system/components/Badge';
import { BottomSheet } from '@/design-system/components/BottomSheet';
import { TaskCard } from '@/components/TaskCard';
import { TaskSheet } from '@/components/TaskSheet';
import { ShoppingItemCard } from '@/components/ShoppingItem';
import { OrderCard } from '@/components/OrderCard';
import { ORDER_STATUS_META } from '@/design-system/tokens';
import { formatMessageTime, getGreeting, safeInitial } from '@/utils/date';
import {
  IconBell,
  IconCalendar,
  IconChat,
  IconCheck,
  IconChevronRight,
  IconHeart,
  IconPackage,
  IconPlus,
  IconShopping,
  IconSparkles,
} from '@/components/icons';
import type { Task } from '@/types';

export function Home() {
  const tasks = useStore((s) => s.tasks);
  const shopping = useStore((s) => s.shopping);
  const orders = useStore((s) => s.orders);
  const messages = useStore((s) => s.messages);
  const currentUser = useStore((s) => s.currentUser);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const remindersEnabled = useStore((s) => s.remindersEnabled);
  const navigate = useNavigate();
  const { haptic } = useTelegram();

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [taskSheetOpen, setTaskSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const dateStr = format(new Date(), 'EEEE, d MMMM', { locale: ru });
  const activeName = currentUser === 'husband' ? husbandName : wifeName;

  const pendingTasks = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => {
      const rank = { high: 0, medium: 1, low: 2 };
      if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
      return (a.time ?? '99:99').localeCompare(b.time ?? '99:99');
    });

  const nextTask = pendingTasks[0];
  const highTasks = pendingTasks.filter((t) => t.priority === 'high');
  const activeShopping = shopping.filter((s) => !s.bought);
  const activeOrders = [...orders]
    .filter((o) => o.status !== 'picked')
    .sort((a, b) => ORDER_STATUS_META[a.status].rank - ORDER_STATUS_META[b.status].rank);
  const readyOrders = activeOrders.filter((o) => o.status === 'ready');
  const lastMessage = messages[messages.length - 1];

  const allDone = tasks.length > 0 && pendingTasks.length === 0;
  const isFreshEmpty =
    tasks.length === 0 &&
    activeShopping.length === 0 &&
    activeOrders.length === 0 &&
    !lastMessage;
  const alertsCount = readyOrders.length + highTasks.length;

  return (
    <div
      className="px-5"
      style={{ paddingTop: 'calc(16px + var(--safe-top))' }}
    >
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-3 mb-5"
      >
        <div>
          <p className="text-[13px] text-ink-muted font-medium mb-1">
            {getGreeting()}, {activeName} <span className="text-accent">❤️</span>
          </p>
          <h1 className="text-[28px] font-bold font-display leading-tight tracking-tight text-ink-primary">
            Ваш маленький
            <br />
            семейный мир
          </h1>
          <div className="flex items-center gap-1.5 mt-2.5 text-[13px] text-ink-secondary">
            <IconCalendar className="w-3.5 h-3.5 text-accent" />
            <span className="capitalize">{dateStr}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Сводка напоминаний"
          onClick={() => {
            haptic('light');
            setAlertsOpen(true);
          }}
          className="relative w-11 h-11 rounded-2xl bg-surface border border-line flex items-center justify-center shadow-card active:scale-95 transition-transform flex-shrink-0"
        >
          <IconBell className="w-5 h-5 text-ink-secondary" />
          {remindersEnabled && alertsCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-accent-deep" />
          )}
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
      >
        <Card
          variant="accent"
          padding="lg"
          hover
          onClick={() => {
            haptic('light');
            navigate('/profile');
          }}
          className="mb-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-11 h-11 rounded-full bg-surface border-2 border-surface flex items-center justify-center text-[15px] font-bold text-accent-deep shadow-soft">
                {safeInitial(husbandName)}
              </div>
              <div className="w-11 h-11 rounded-full bg-surface border-2 border-surface flex items-center justify-center text-[15px] font-bold text-[#B8926B] shadow-soft">
                {safeInitial(wifeName)}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] text-ink-muted font-medium">Вместе сегодня</p>
              <p className="text-[16px] font-semibold text-ink-primary truncate">
                {husbandName} & {wifeName}
              </p>
            </div>
            <IconHeart className="w-6 h-6 text-accent-deep animate-heartbeat flex-shrink-0" />
          </div>
        </Card>
      </motion.div>

      {isFreshEmpty && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-5"
        >
          <Card padding="lg">
            <p className="text-[15px] font-semibold text-ink-primary mb-1">
              Всё готово к работе 🤍
            </p>
            <p className="text-[13px] text-ink-muted mb-4">
              Добавьте первое дело, покупку, заказ с QR-кодом или привяжите Telegram ID в профиле.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  haptic('light');
                  setEditingTask(null);
                  setTaskSheetOpen(true);
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface-muted text-left active:scale-[0.98] transition-transform"
              >
                <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center flex-shrink-0">
                  <IconCheck className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-semibold text-ink-primary">Новое дело</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic('light');
                  navigate('/shopping');
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface-muted text-left active:scale-[0.98] transition-transform"
              >
                <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center flex-shrink-0">
                  <IconShopping className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-semibold text-ink-primary">Покупки</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic('light');
                  navigate('/orders');
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface-muted text-left active:scale-[0.98] transition-transform"
              >
                <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center flex-shrink-0">
                  <IconPackage className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-semibold text-ink-primary">Заказ с QR</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic('light');
                  navigate('/profile');
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface-muted text-left active:scale-[0.98] transition-transform"
              >
                <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent-text flex items-center justify-center flex-shrink-0">
                  <IconPlus className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-semibold text-ink-primary">Telegram ID</span>
              </button>
            </div>
          </Card>
        </motion.div>
      )}

      {allDone && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-5 p-4 rounded-3xl accent-surface"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-surface flex items-center justify-center shadow-card">
              <IconSparkles className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-ink-primary">Все дела выполнены 🤍</p>
              <p className="text-[12px] text-ink-secondary">Вы молодцы! Отдыхайте.</p>
            </div>
          </div>
        </motion.div>
      )}

      {nextTask && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-[15px] font-semibold text-ink-primary">Ближайшее дело</h2>
            <button
              type="button"
              onClick={() => navigate('/tasks')}
              className="text-[13px] text-accent-text font-medium"
            >
              Все дела ({pendingTasks.length})
            </button>
          </div>
          <TaskCard
            task={nextTask}
            onEdit={(t) => {
              setEditingTask(t);
              setTaskSheetOpen(true);
            }}
            showDate
          />
        </motion.div>
      )}

      {activeShopping.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <IconShopping className="w-4 h-4 text-accent" />
              <h2 className="text-[15px] font-semibold text-ink-primary">Покупки</h2>
              <span className="text-[12px] text-ink-muted">· {activeShopping.length}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shopping')}
              className="text-[13px] text-accent-text font-medium"
            >
              Открыть
            </button>
          </div>
          <Card padding="md">
            <div className="space-y-1">
              <AnimatePresence initial={false}>
                {activeShopping.slice(0, 3).map((s) => (
                  <ShoppingItemCard key={s.id} item={s} />
                ))}
              </AnimatePresence>
            </div>
            <p className="text-center text-[11px] text-accent-text mt-3 pt-3 border-t border-line">
              Собираем покупки вместе ❤️
            </p>
          </Card>
        </motion.div>
      )}

      {activeOrders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <IconPackage className="w-4 h-4 text-accent" />
              <h2 className="text-[15px] font-semibold text-ink-primary">Заказы</h2>
              <Badge color="rose" size="sm">
                {activeOrders.length}
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="text-[13px] text-accent-text font-medium"
            >
              Все
            </button>
          </div>
          <OrderCard order={activeOrders[0]} />
        </motion.div>
      )}

      {lastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <IconChat className="w-4 h-4 text-accent" />
              <h2 className="text-[15px] font-semibold text-ink-primary">Чат</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="text-[13px] text-accent-text font-medium"
            >
              Написать
            </button>
          </div>
          <Card
            padding="md"
            hover
            onClick={() => {
              haptic('light');
              navigate('/chat');
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full accent-gradient flex items-center justify-center text-[13px] font-bold text-white flex-shrink-0">
                {safeInitial(lastMessage.senderId === 'husband' ? husbandName : wifeName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-ink-primary truncate">
                    {lastMessage.senderId === 'husband' ? husbandName : wifeName}
                  </p>
                  <span className="text-[11px] text-ink-muted flex-shrink-0">
                    {formatMessageTime(lastMessage.timestamp)}
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary truncate mt-0.5">{lastMessage.text}</p>
              </div>
              <IconChevronRight className="w-4 h-4 text-ink-muted flex-shrink-0" />
            </div>
          </Card>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-center py-4"
      >
        <p className="text-[12px] text-ink-muted">
          Сделано с любовью <span className="text-accent">❤️</span>
        </p>
      </motion.div>

      <TaskSheet
        open={taskSheetOpen}
        editingTask={editingTask}
        onClose={() => {
          setTaskSheetOpen(false);
          setEditingTask(null);
        }}
      />

      <BottomSheet
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        title="Сводка дня"
      >
        <div className="space-y-4 pb-2">
          {readyOrders.length === 0 && highTasks.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-[15px] font-semibold text-ink-primary mb-1">Всё спокойно 🤍</p>
              <p className="text-[13px] text-ink-muted">
                Нет срочных дел и заказов, ожидающих получения.
              </p>
            </div>
          ) : (
            <>
              {readyOrders.length > 0 && (
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                    Можно забрать · {readyOrders.length}
                  </p>
                  <div className="space-y-2">
                    {readyOrders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => {
                          setAlertsOpen(false);
                          navigate(`/qr/${order.id}`);
                        }}
                        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface border border-line text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-ink-primary truncate">
                            {order.title}
                          </p>
                          <p className="text-[12px] text-ink-muted truncate">{order.address}</p>
                        </div>
                        <Badge color="rose">QR</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {highTasks.length > 0 && (
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                    Важные дела · {highTasks.length}
                  </p>
                  <div className="space-y-2">
                    {highTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          setAlertsOpen(false);
                          navigate('/tasks');
                        }}
                        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface border border-line text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-ink-primary truncate">
                            {task.title}
                          </p>
                          {task.time && (
                            <p className="text-[12px] text-ink-muted">В {task.time}</p>
                          )}
                        </div>
                        <span className="w-2.5 h-2.5 rounded-full bg-accent-deep flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
