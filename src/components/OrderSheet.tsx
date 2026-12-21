import { useEffect, useState } from 'react';
import { BottomSheet } from '@/design-system/components/BottomSheet';
import { Button } from '@/design-system/components/Button';
import { Input, TextArea } from '@/design-system/components/Input';
import { MARKETPLACE_META, ORDER_STATUS_META } from '@/design-system/tokens';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { getTodayISO } from '@/utils/date';
import { IconTrash } from './icons';
import type { Marketplace, Order, OrderStatus } from '@/types';

interface OrderSheetProps {
  open: boolean;
  onClose: () => void;
  editingOrder?: Order | null;
  onDeleted?: () => void;
}

const MARKETPLACES: Marketplace[] = ['wildberries', 'ozon', 'yandex', 'cdek'];
const STATUSES: OrderStatus[] = ['shipping', 'arrived', 'ready', 'picked'];

export function OrderSheet({ open, onClose, editingOrder, onDeleted }: OrderSheetProps) {
  const addOrder = useStore((s) => s.addOrder);
  const updateOrder = useStore((s) => s.updateOrder);
  const deleteOrder = useStore((s) => s.deleteOrder);
  const restoreOrder = useStore((s) => s.restoreOrder);
  const showToast = useStore((s) => s.showToast);
  const { haptic } = useTelegram();

  const [marketplace, setMarketplace] = useState<Marketplace>('wildberries');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<OrderStatus>('shipping');
  const [arrivalDate, setArrivalDate] = useState(getTodayISO());
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [qrData, setQrData] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingOrder) {
      setMarketplace(editingOrder.marketplace);
      setTitle(editingOrder.title);
      setStatus(editingOrder.status);
      setArrivalDate(editingOrder.arrivalDate);
      setAddress(editingOrder.address);
      setCode(editingOrder.code ?? '');
      setQrData(editingOrder.qrData);
      setComment(editingOrder.comment ?? '');
    } else {
      setMarketplace('wildberries');
      setTitle('');
      setStatus('ready');
      setArrivalDate(getTodayISO());
      setAddress('');
      setCode('');
      setQrData('');
      setComment('');
    }
  }, [open, editingOrder]);

  const handleSubmit = () => {
    const cleanTitle = title.trim();
    const cleanAddress = address.trim() || 'Пункт выдачи не указан';
    if (!cleanTitle) return;
    const payload = {
      marketplace,
      title: cleanTitle,
      status,
      arrivalDate: arrivalDate || getTodayISO(),
      address: cleanAddress,
      code: code.trim() || undefined,
      qrData: qrData.trim() || code.trim() || `${marketplace.toUpperCase()}-${Date.now().toString().slice(-6)}`,
      comment: comment.trim() || undefined,
    };
    if (editingOrder) {
      updateOrder(editingOrder.id, payload);
      showToast('Заказ обновлён');
    } else {
      addOrder(payload);
      showToast('Заказ добавлен');
    }
    haptic('success');
    onClose();
  };

  const handleDelete = () => {
    if (!editingOrder) return;
    const removed = deleteOrder(editingOrder.id);
    if (removed) {
      haptic('warning');
      showToast('Заказ удалён', 'Отменить', () => restoreOrder(removed));
    }
    onClose();
    onDeleted?.();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingOrder ? 'Редактировать заказ' : 'Новый заказ'}
    >
      <div className="space-y-4 pb-2">
        <div>
          <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
            Сервис
          </label>
          <div className="grid grid-cols-2 gap-2">
            {MARKETPLACES.map((mpId) => {
              const mp = MARKETPLACE_META[mpId];
              const active = marketplace === mpId;
              return (
                <button
                  key={mpId}
                  type="button"
                  onClick={() => {
                    haptic('selection');
                    setMarketplace(mpId);
                  }}
                  className={`h-10 px-3 rounded-2xl text-[13px] font-medium flex items-center gap-2 border transition-colors ${
                    active
                      ? 'bg-accent-soft text-accent-text border-accent/40'
                      : 'bg-surface text-ink-secondary border-line'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-lg text-[10px] font-bold flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: mp.color, color: mp.fgOnColor }}
                  >
                    {mp.short}
                  </span>
                  <span className="truncate">{mp.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Название заказа"
          placeholder="Например, кофемашина или плед"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div>
          <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
            Статус
          </label>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setStatus(st);
                }}
                className={`h-8 px-3 rounded-full text-[12px] font-medium border transition-colors ${
                  status === st
                    ? 'bg-accent-soft text-accent-text border-accent/40'
                    : 'bg-surface text-ink-secondary border-line'
                }`}
              >
                {ORDER_STATUS_META[st].label}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Дата прибытия"
          type="date"
          value={arrivalDate}
          onChange={(e) => setArrivalDate(e.target.value)}
        />

        <Input
          label="Адрес ПВЗ или постамата"
          placeholder="ул. Тверская, 15, ПВЗ #245"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Код получения"
            placeholder={marketplace === 'ozon' ? '4283 0017 * 6640' : '284756193'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Input
            label="Данные кода"
            placeholder="Как код, если пусто"
            value={qrData}
            onChange={(e) => setQrData(e.target.value)}
          />
        </div>

        <TextArea
          label="Комментарий"
          placeholder="Например, кто забирает или график ПВЗ"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
        />

        <div className="space-y-2.5 pt-1">
          <Button onClick={handleSubmit} variant="rose" fullWidth size="lg" disabled={!title.trim()}>
            {editingOrder ? 'Сохранить заказ' : 'Добавить заказ'}
          </Button>
          {editingOrder && (
            <Button
              onClick={handleDelete}
              variant="danger"
              fullWidth
              size="md"
              icon={<IconTrash className="w-4 h-4" />}
            >
              Удалить заказ
            </Button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
