import { motion, AnimatePresence } from 'framer-motion';
import { IconHeart } from './icons';
import { useStore } from '@/store/useStore';
import type { ShoppingItem as ShoppingItemType } from '@/types';
export function ShoppingItemCard({ item }: { item: ShoppingItemType }) {
  const { toggleShopping, husbandName, wifeName } = useStore();
  const addedByName = item.addedBy === 'husband' ? husbandName : wifeName;
  return (
    <motion.div layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20, height: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 25 }}
      className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 ${item.bought ? 'bg-[#F4F0EA]/40' : 'bg-white'}`}>
      <button onClick={() => toggleShopping(item.id)} className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${item.bought ? 'bg-[#DDA8B2] shadow-rose' : 'border-2 border-[#EEE8DF] hover:border-[#DDA8B2]'}`}>
        <AnimatePresence>
          {item.bought && (
            <motion.svg initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </motion.svg>
          )}
        </AnimatePresence>
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-[15px] font-medium transition-all ${item.bought ? 'text-[#8A8680] line-through' : 'text-[#353535]'}`}>{item.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity && <span className="text-[12px] text-[#8A8680]">{item.quantity}</span>}
          <span className="inline-flex items-center gap-1 text-[11px] text-[#B87A84]"><IconHeart className="w-3 h-3" />{addedByName}</span>
        </div>
      </div>
    </motion.div>
  );
}