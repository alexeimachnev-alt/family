import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Header } from '@/components/Header';
import { OrderCard } from '@/components/OrderCard';
import { OrderSheet } from '@/components/OrderSheet';
import { Button } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ORDER_STATUS_META } from '@/design-system/tokens';
import { IconPackage, IconPlus } from '@/components/icons';

export function Orders() {
  const orders = useStore((s) => s.orders);
  const { haptic } = useTelegram();
  const [sheetOpen, setSheetOpen] = useState(false);

  const active = [...orders]
    .filter((o) => o.status !== 'picked')
    .sort((a, b) => ORDER_STATUS_META[a.status].rank - ORDER_STATUS_META[b.status].rank);
  const picked = orders.filter((o) => o.status === 'picked');

  return (
    <div>
      <Header
        title="Заказы"
        subtitle={`${active.length} активных`}
        right={
          <Button
            size="sm"
            variant="rose"
            icon={<IconPlus className="w-4 h-4" />}
            onClick={() => {
              haptic('light');
              setSheetOpen(true);
            }}
          >
            Добавить
          </Button>
        }
      />

      <div className="px-5 space-y-4">
        {active.length === 0 && picked.length === 0 ? (
          <EmptyState
            icon={<IconPackage className="w-8 h-8 text-accent" />}
            title="Нет заказов"
            description="Добавьте заказ с Wildberries, Ozon, Яндекса или СДЭК"
            action={
              <Button
                variant="rose"
                icon={<IconPlus className="w-4 h-4" />}
                onClick={() => setSheetOpen(true)}
              >
                Добавить заказ
              </Button>
            }
          />
        ) : (
          <>
            {active.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
            {picked.length > 0 && (
              <>
                <h3 className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider pt-2 px-1">
                  Получено · {picked.length}
                </h3>
                {picked.map((o) => (
                  <motion.div key={o.id} initial={{ opacity: 0.5 }} animate={{ opacity: 0.72 }}>
                    <OrderCard order={o} />
                  </motion.div>
                ))}
              </>
            )}
          </>
        )}
      </div>

      <OrderSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  );
}
