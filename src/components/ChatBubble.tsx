import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { useStore } from '@/store/useStore';
import { format, parseISO } from 'date-fns';
import type { ChatMessage } from '@/types';
export function ChatBubble({ message }: { message: ChatMessage }) {
  const { currentUser, husbandName, wifeName } = useStore();
  const isMe = message.senderId === currentUser;
  const senderName = message.senderId === 'husband' ? husbandName : wifeName;
  const time = format(parseISO(message.timestamp), 'HH:mm');
  return (
    <motion.div initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }} className={clsx('flex gap-2 mb-2.5', isMe ? 'justify-end' : 'justify-start')}>
      {!isMe && <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-[#F2DDE2] to-[#DDA8B2] flex items-center justify-center text-[11px] font-semibold text-white mt-auto">{senderName[0]}</div>}
      <div className={clsx('max-w-[78%]', isMe && 'items-end')}>
        {!isMe && <p className="text-[11px] text-[#8A8680] mb-1 ml-2 font-medium">{senderName}</p>}
        <div className={clsx('px-4 py-2.5 rounded-3xl', isMe ? 'bg-gradient-to-br from-[#DDA8B2] to-[#C88A94] text-white rounded-br-lg' : 'bg-white text-[#353535] border border-[#EEE8DF]/60 rounded-bl-lg shadow-card')}>
          <p className="text-[15px] leading-snug">{message.text}</p>
          <p className={clsx('text-[10px] mt-1 text-right', isMe ? 'text-white/70' : 'text-[#8A8680]')}>{time}</p>
        </div>
      </div>
    </motion.div>
  );
}