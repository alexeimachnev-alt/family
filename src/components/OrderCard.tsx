import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IconPackage, IconMapPin, IconQR, IconChevronRight } from './icons';
import { Badge } from '@/design-system/components/Badge';
import type { Order } from '@/types';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
const marketplaceConfig = { wildberries: { name: 'Wildberries', color: '#A020F0', bg: '#F3E8FF' }, ozon: { name: 'Ozon', color: '#005BFF', bg: '#E8F0FF' }, yandex: { name: 'Яндекс Маркет', color: '#FC0', bg: '#FFF8E0' }, cdek: { name: 'СДЭК', color: '#00B33C', bg: '#E8F8EE' } };
const statusConfig = { shipping: { label: 'В пути', color: 'blue' as const }, arrived: { label: 'Прибыл', color: 'champagne' as const }, ready: { label: 'Готов к выдаче', color: 'rose' as const }, picked: { label: 'Получен', color: 'green' as const } };
export function OrderCard({ order }: { order: Order }) {
  const navigate = useNavigate();
  const mp = marketplaceConfig[order.marketplace];
  const status = statusConfig[order.status];
  const date = format(parseISO(order.arrivalDate), 'd MMMM', { locale: ru });
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-5 shadow-card border border-[#EEE8DF]/60">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: mp.bg }}>
            <IconPackage className="w-5 h-5" style={{ color: mp.color }} />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8680] mb-0.5">{mp.name}</p>
            <h3 className="text-[16px] font-semibold text-[#353535] leading-tight">{order.title}</h3>
          </div>
        </div>
        <Badge color={status.color} dot>{status.label}</Badge>
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-[13px] text-[#6B6660]"><IconPackage className="w-4 h-4 text-[#DDA8B2]" /><span>Прибудет {date}</span></div>
        <div className="flex items-start gap-2 text-[13px] text-[#6B6660]"><IconMapPin className="w-4 h-4 text-[#DDA8B2] flex-shrink-0 mt-0.5" /><span className="leading-snug">{order.address}</span></div>
      </div>
      {order.status !== 'picked' && (
        <button onClick={() => navigate(`/qr/${order.id}`)} className="w-full flex items-center justify-center gap-2 h-12 bg-gradient-to-r from-[#DDA8B2] to-[#D6C1A1] text-white rounded-2xl font-medium text-[14px] shadow-rose hover:opacity-95 active:scale-[0.98] transition-all">
          <IconQR className="w-4 h-4" /> Открыть QR-код <IconChevronRight className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}