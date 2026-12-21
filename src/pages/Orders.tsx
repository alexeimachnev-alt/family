import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { Header } from '@/components/Header';
import { OrderCard } from '@/components/OrderCard';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconPackage } from '@/components/icons';
export function Orders() {
  const { orders } = useStore();
  const active = orders.filter((o) => o.status !== 'picked');
  const picked = orders.filter((o) => o.status === 'picked');
  return (
    <div>
      <Header title="Заказы" subtitle={`${active.length} активных`} />
      <div className="px-5 space-y-4">
        {active.length === 0 && picked.length === 0 ? (
          <EmptyState icon={<IconPackage className="w-8 h-8 text-[#DDA8B2]" />} title="Нет заказов" description="Когда появятся заказы — они будут здесь" />
        ) : (
          <>
            {active.map((o) => <OrderCard key={o.id} order={o} />)}
            {picked.length > 0 && (
              <>
                <h3 className="text-[13px] font-semibold text-[#8A8680] uppercase tracking-wider pt-2 px-1">Получено</h3>
                {picked.map((o) => (<motion.div key={o.id} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} className="opacity-60"><OrderCard order={o} /></motion.div>))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}