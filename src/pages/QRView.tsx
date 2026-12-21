import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '@/store/useStore';
import { Button } from '@/design-system/components/Button';
import { IconX, IconZoomIn, IconChevronRight, IconMapPin } from '@/components/icons';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
const marketplaceConfig = { wildberries: { name: 'Wildberries', color: '#A020F0' }, ozon: { name: 'Ozon', color: '#005BFF' }, yandex: { name: 'Яндекс Маркет', color: '#FC0' }, cdek: { name: 'СДЭК', color: '#00B33C' } };
export function QRView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, markOrderPicked } = useStore();
  const [zoomed, setZoomed] = useState(false);
  const order = orders.find((o) => o.id === id);
  if (!order) return <div className="p-6 text-center"><p>Заказ не найден</p><Button onClick={() => navigate('/orders')} variant="soft" className="mt-4">Назад</Button></div>;
  const mp = marketplaceConfig[order.marketplace];
  const date = format(parseISO(order.arrivalDate), 'd MMMM', { locale: ru });
  const handlePicked = () => { markOrderPicked(order.id); navigate('/orders'); };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-[#FAF9F6]">
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-2xl bg-white border border-[#EEE8DF]/60 flex items-center justify-center shadow-card"><IconX className="w-5 h-5" /></button>
        <h1 className="text-[16px] font-semibold">QR-код заказа</h1>
        <div className="w-10" />
      </div>
      <div className="px-5 mt-2">
        <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white rounded-3xl p-5 shadow-card border border-[#EEE8DF]/60">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-white" style={{ background: mp.color }}>{mp.name[0]}</div>
            <div className="flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8680] mb-0.5">{mp.name}</p>
              <h2 className="text-[17px] font-semibold text-[#353535]">{order.title}</h2>
            </div>
          </div>
          <div className="space-y-2 mb-4 text-[13px] text-[#6B6660]">
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#DDA8B2]" /><span>Прибудет {date}</span></div>
            <div className="flex items-start gap-2"><IconMapPin className="w-4 h-4 text-[#DDA8B2] flex-shrink-0 mt-0.5" /><span className="leading-snug">{order.address}</span></div>
            {order.code && <div className="flex items-center gap-2"><span className="text-[#8A8680]">Код:</span><span className="font-mono font-semibold text-[#353535]">{order.code}</span></div>}
            {order.comment && <p className="text-[#B87A84] italic">💬 {order.comment}</p>}
          </div>
        </motion.div>
      </div>
      <div className="px-5 mt-5">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }} className="bg-white rounded-3xl p-6 shadow-soft border border-[#EEE8DF]/60">
          <div className="flex items-center justify-center"><QRCodeSVG value={order.qrData} size={240} level="H" includeMargin={false} bgColor="#FFFFFF" fgColor="#353535" /></div>
          <button onClick={() => setZoomed(true)} className="w-full mt-4 flex items-center justify-center gap-2 h-11 text-[#6B6660] text-[13px] font-medium bg-[#F4F0EA] rounded-2xl hover:bg-[#EEE8DF] transition-colors"><IconZoomIn className="w-4 h-4" /> Увеличить QR-код</button>
        </motion.div>
      </div>
      <div className="px-5 mt-5 space-y-2.5 pb-8">
        <Button onClick={handlePicked} variant="rose" size="lg" fullWidth iconRight={<IconChevronRight className="w-4 h-4" />}>Я забрал заказ</Button>
        <Button onClick={() => navigate('/orders')} variant="secondary" size="lg" fullWidth>К списку заказов</Button>
      </div>
      <AnimatePresence>
        {zoomed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoomed(false)} className="fixed inset-0 z-50 bg-white flex items-center justify-center p-8">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} transition={{ type: 'spring', stiffness: 260, damping: 25 }}>
              <QRCodeSVG value={order.qrData} size={Math.min(window.innerWidth - 64, 380)} level="H" bgColor="#FFFFFF" fgColor="#353535" />
            </motion.div>
            <button onClick={() => setZoomed(false)} className="absolute top-5 right-5 w-11 h-11 rounded-2xl bg-[#F4F0EA] flex items-center justify-center"><IconX className="w-5 h-5" /></button>
            <p className="absolute bottom-10 text-[13px] text-[#8A8680]">Нажмите, чтобы закрыть</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}