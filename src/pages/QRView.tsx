import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '@/store/useStore';
import { useTelegram, useTelegramBackButton } from '@/hooks/useTelegram';
import { Button } from '@/design-system/components/Button';
import { Badge } from '@/design-system/components/Badge';
import { OrderSheet } from '@/components/OrderSheet';
import { MARKETPLACE_META, ORDER_STATUS_META } from '@/design-system/tokens';
import { formatRuDate } from '@/utils/date';
import {
  IconArrowLeft,
  IconChevronRight,
  IconCopy,
  IconEdit,
  IconMapPin,
  IconRefresh,
  IconX,
  IconZoomIn,
} from '@/components/icons';

export function QRView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const orders = useStore((s) => s.orders);
  const setOrderStatus = useStore((s) => s.setOrderStatus);
  const showToast = useStore((s) => s.showToast);
  const { haptic } = useTelegram();

  const [zoomed, setZoomed] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const goBack = useCallback(() => {
    if (zoomed) {
      setZoomed(false);
      return;
    }
    if (window.history.length > 1) navigate(-1);
    else navigate('/orders');
  }, [navigate, zoomed]);

  useTelegramBackButton(!editOpen, goBack);

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div
        className="px-6 text-center min-h-[60vh] flex flex-col items-center justify-center"
        style={{ paddingTop: 'calc(24px + var(--safe-top))' }}
      >
        <p className="text-[17px] font-semibold text-ink-primary mb-2">Заказ не найден</p>
        <p className="text-[14px] text-ink-muted mb-5">Возможно, он был удалён.</p>
        <Button onClick={() => navigate('/orders')} variant="soft">
          К списку заказов
        </Button>
      </div>
    );
  }

  const mp = MARKETPLACE_META[order.marketplace];
  const st = ORDER_STATUS_META[order.status];
  const dateLabel = formatRuDate(order.arrivalDate);
  const isPicked = order.status === 'picked';

  const handleCopyCode = async () => {
    const value = order.code || order.qrData;
    try {
      await navigator.clipboard.writeText(value);
      haptic('success');
      showToast('Код скопирован');
    } catch {
      haptic('light');
      showToast(`Код: ${value}`);
    }
  };

  const handleTogglePicked = () => {
    if (isPicked) {
      setOrderStatus(order.id, 'ready');
      haptic('light');
      showToast('Заказ возвращён в активные');
    } else {
      setOrderStatus(order.id, 'picked');
      haptic('success');
      showToast('Заказ отмечен как полученный');
      navigate('/orders');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-canvas">
      <div
        className="flex items-center justify-between px-5 pb-3"
        style={{ paddingTop: 'calc(14px + var(--safe-top))' }}
      >
        <button
          type="button"
          onClick={goBack}
          aria-label="Назад"
          className="w-10 h-10 rounded-2xl bg-surface border border-line flex items-center justify-center shadow-card text-ink-primary"
        >
          <IconArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[16px] font-semibold font-display text-ink-primary">QR-код заказа</h1>
        <button
          type="button"
          onClick={() => {
            haptic('light');
            setEditOpen(true);
          }}
          aria-label="Редактировать заказ"
          className="w-10 h-10 rounded-2xl bg-surface border border-line flex items-center justify-center shadow-card text-ink-primary"
        >
          <IconEdit className="w-4 h-4" />
        </button>
      </div>

      <div className="px-5 mt-1">
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.06 }}
          className="bg-surface rounded-3xl p-5 shadow-card border border-line"
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-[15px] flex-shrink-0"
                style={{ backgroundColor: mp.color, color: mp.fgOnColor }}
              >
                {mp.short}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-0.5 truncate">
                  {mp.name}
                </p>
                <h2 className="text-[17px] font-semibold text-ink-primary leading-tight">
                  {order.title}
                </h2>
              </div>
            </div>
            <Badge color={st.badge} dot>
              {st.label}
            </Badge>
          </div>

          <div className="space-y-2 text-[13px] text-ink-secondary">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
              <span>{isPicked ? `Получен · ${dateLabel}` : `Дата: ${dateLabel}`}</span>
            </div>
            <div className="flex items-start gap-2">
              <IconMapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <span className="leading-snug">{order.address}</span>
            </div>
            {order.code && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-ink-muted">Код:</span>
                  <span className="font-mono text-[15px] font-semibold text-ink-primary">
                    {order.code}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="h-8 px-2.5 rounded-xl bg-surface-muted text-ink-secondary text-[12px] font-medium flex items-center gap-1"
                >
                  <IconCopy className="w-3.5 h-3.5" />
                  <span>Копировать</span>
                </button>
              </div>
            )}
            {order.comment && <p className="text-accent-text italic pt-1">💬 {order.comment}</p>}
          </div>
        </motion.div>
      </div>

      <div className="px-5 mt-5">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.14, type: 'spring', stiffness: 220, damping: 24 }}
          className="bg-surface rounded-3xl p-6 shadow-soft border border-line"
        >
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setZoomed(true)}
              className="p-4 rounded-2xl bg-white shadow-card"
              aria-label="Увеличить QR-код"
            >
              <QRCodeSVG
                value={order.qrData}
                size={220}
                level="H"
                marginSize={2}
                bgColor="#FFFFFF"
                fgColor="#202020"
              />
            </button>
          </div>
          <p className="text-center text-[11px] font-mono text-ink-muted mt-3 break-all">
            {order.qrData}
          </p>
          <button
            type="button"
            onClick={() => {
              haptic('light');
              setZoomed(true);
            }}
            className="w-full mt-4 flex items-center justify-center gap-2 h-11 text-ink-secondary text-[13px] font-medium bg-surface-muted rounded-2xl hover:opacity-85 transition-opacity"
          >
            <IconZoomIn className="w-4 h-4" />
            <span>Увеличить QR-код</span>
          </button>
        </motion.div>
      </div>

      <div className="px-5 mt-5 space-y-2.5 pb-6">
        <Button
          onClick={handleTogglePicked}
          variant={isPicked ? 'soft' : 'rose'}
          size="lg"
          fullWidth
          icon={isPicked ? <IconRefresh className="w-4 h-4" /> : undefined}
          iconRight={!isPicked ? <IconChevronRight className="w-4 h-4" /> : undefined}
        >
          {isPicked ? 'Вернуть в активные' : 'Я забрал заказ'}
        </Button>
        <Button onClick={() => navigate('/orders')} variant="secondary" size="lg" fullWidth>
          К списку заказов
        </Button>
      </div>

      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6"
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              aria-label="Закрыть увеличенный QR"
              className="absolute right-5 w-11 h-11 rounded-2xl bg-[#F4F0EA] text-[#353535] flex items-center justify-center"
              style={{ top: 'calc(16px + var(--safe-top))' }}
            >
              <IconX className="w-5 h-5" />
            </button>
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 260, damping: 25 }}
              className="p-4 bg-white rounded-3xl"
            >
              <QRCodeSVG
                value={order.qrData}
                size={Math.min(typeof window !== 'undefined' ? window.innerWidth - 72 : 300, 340)}
                level="H"
                marginSize={2}
                bgColor="#FFFFFF"
                fgColor="#111111"
              />
            </motion.div>
            <p className="mt-4 text-[14px] font-semibold text-[#353535]">{order.title}</p>
            {order.code && (
              <p className="mt-1 text-[16px] font-mono font-bold text-[#353535]">{order.code}</p>
            )}
            <p className="mt-4 text-[13px] text-[#8A8680]">Нажмите в любое место, чтобы закрыть</p>
          </motion.div>
        )}
      </AnimatePresence>

      <OrderSheet
        open={editOpen}
        editingOrder={order}
        onClose={() => setEditOpen(false)}
        onDeleted={() => navigate('/orders')}
      />
    </motion.div>
  );
}
