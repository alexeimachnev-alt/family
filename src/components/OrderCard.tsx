import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IconBarcode, IconChevronRight, IconMapPin, IconPackage, IconQR } from './icons';
import { Badge } from '@/design-system/components/Badge';
import { MARKETPLACE_META, ORDER_STATUS_META } from '@/design-system/tokens';
import { formatRuDate } from '@/utils/date';
import { useTelegram } from '@/hooks/useTelegram';
import type { Order } from '@/types';

export function OrderCard({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { haptic } = useTelegram();

  const mp = MARKETPLACE_META[order.marketplace];
  const status = ORDER_STATUS_META[order.status];
  const dateLabel = formatRuDate(order.arrivalDate);
  const isOzon = order.marketplace === 'ozon';

  const dateLine =
    order.status === 'picked'
      ? `Получен · ${dateLabel}`
      : order.status === 'ready'
        ? `Можно забрать · ${dateLabel}`
        : order.status === 'arrived'
          ? `Прибыл ${dateLabel}`
          : `Ожидается ${dateLabel}`;

  const openDetails = () => {
    haptic('light');
    navigate(`/qr/${order.id}`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface rounded-3xl p-5 shadow-card border border-line"
    >
      <button type="button" onClick={openDetails} className="w-full text-left">
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${mp.tileClass}`}
            >
              <IconPackage className={`w-5 h-5 ${mp.iconClass}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-0.5 truncate">
                {mp.name}
              </p>
              <h3 className="text-[16px] font-semibold text-ink-primary leading-tight truncate">
                {order.title}
              </h3>
            </div>
          </div>
          <Badge color={status.badge} dot className="flex-shrink-0">
            {status.label}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
            <IconPackage className="w-4 h-4 text-accent flex-shrink-0" />
            <span>{dateLine}</span>
          </div>
          <div className="flex items-start gap-2 text-[13px] text-ink-secondary">
            <IconMapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <span className="leading-snug">{order.address}</span>
          </div>
        </div>
      </button>

      {order.status !== 'picked' && (
        <button
          type="button"
          onClick={openDetails}
          className="mt-4 w-full flex items-center justify-center gap-2 h-12 cta-gradient text-white rounded-2xl font-medium text-[14px] shadow-rose hover:opacity-95 active:scale-[0.98] transition-all"
        >
          {isOzon ? <IconBarcode className="w-4 h-4" /> : <IconQR className="w-4 h-4" />}
          <span>{isOzon ? 'Открыть штрихкод' : 'Открыть QR-код'}</span>
          <IconChevronRight className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
