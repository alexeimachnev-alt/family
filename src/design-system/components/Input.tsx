import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import type { InputHTMLAttributes, ReactNode } from 'react';
interface InputProps extends InputHTMLAttributes<HTMLInputElement> { icon?: ReactNode; iconRight?: ReactNode; label?: string; error?: string; }
export function Input({ icon, iconRight, label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-[13px] font-medium text-[#6B6660] mb-1.5 ml-1">{label}</label>}
      <motion.div whileFocus={{ scale: 1.01 }} className={clsx('flex items-center gap-2.5 h-12 px-4 bg-white border border-[#EEE8DF] rounded-2xl transition-all duration-200 focus-within:border-[#DDA8B2]/60 focus-within:shadow-[0_0_0_4px_rgba(221,168,178,0.12)]', error && 'border-red-300', className)}>
        {icon && <span className="text-[#8A8680] flex-shrink-0">{icon}</span>}
        <input className="flex-1 bg-transparent outline-none text-[15px] text-[#353535] placeholder:text-[#8A8680] font-normal" {...props} />
        {iconRight && <span className="text-[#8A8680] flex-shrink-0">{iconRight}</span>}
      </motion.div>
      {error && <p className="mt-1.5 ml-1 text-[12px] text-red-400">{error}</p>}
    </div>
  );
}