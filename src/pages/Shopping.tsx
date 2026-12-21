import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { Header } from '@/components/Header';
import { ShoppingItemCard } from '@/components/ShoppingItem';
import { Input } from '@/design-system/components/Input';
import { Button } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconShopping, IconPlus, IconHeart } from '@/components/icons';
export function Shopping() {
  const { shopping, addShopping } = useStore();
  const [newItem, setNewItem] = useState('');
  const [newQty, setNewQty] = useState('');
  const active = shopping.filter((s) => !s.bought);
  const bought = shopping.filter((s) => s.bought);
  const handleAdd = () => { if (!newItem.trim()) return; addShopping(newItem, newQty || undefined); setNewItem(''); setNewQty(''); };
  return (
    <div>
      <Header title="Покупки" subtitle={`${active.length} товаров осталось`} />
      <div className="px-5 space-y-5">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-4 shadow-card border border-[#EEE8DF]/60">
          <div className="flex items-center gap-2 mb-3"><div className="w-8 h-8 rounded-xl bg-[#F2DDE2] flex items-center justify-center"><IconPlus className="w-4 h-4 text-[#C88A94]" /></div><p className="text-[14px] font-semibold text-[#353535]">Добавить товар</p></div>
          <div className="space-y-2.5">
            <Input placeholder="Например, молоко" value={newItem} onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
            <div className="flex gap-2">
              <div className="flex-1"><Input placeholder="Количество" value={newQty} onChange={(e) => setNewQty(e.target.value)} /></div>
              <Button onClick={handleAdd} variant="rose" className="flex-shrink-0"><IconPlus className="w-4 h-4" /> Добавить</Button>
            </div>
          </div>
        </motion.div>
        <div>
          <h3 className="text-[13px] font-semibold text-[#8A8680] uppercase tracking-wider mb-2 px-1">Нужно купить · {active.length}</h3>
          <div className="bg-white rounded-3xl p-3 shadow-card border border-[#EEE8DF]/60 space-y-1">
            <AnimatePresence>
              {active.length === 0 ? (<EmptyState icon={<IconShopping className="w-8 h-8 text-[#DDA8B2]" />} title="Список пуст" description="Добавьте первый товар ❤️" />) : (active.map((s) => <ShoppingItemCard key={s.id} item={s} />))}
            </AnimatePresence>
          </div>
        </div>
        {bought.length > 0 && (
          <div>
            <h3 className="text-[13px] font-semibold text-[#8A8680] uppercase tracking-wider mb-2 px-1">Куплено · {bought.length}</h3>
            <div className="bg-[#F4F0EA]/50 rounded-3xl p-3 space-y-1">{bought.map((s) => <ShoppingItemCard key={s.id} item={s} />)}</div>
          </div>
        )}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center text-[12px] text-[#B87A84] py-4 flex items-center justify-center gap-1.5"><IconHeart className="w-3.5 h-3.5" /> Собираем покупки вместе</motion.p>
      </div>
    </div>
  );
}