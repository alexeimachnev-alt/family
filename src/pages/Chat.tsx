import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { Header } from '@/components/Header';
import { ChatBubble } from '@/components/ChatBubble';
import { IconSend, IconHeart } from '@/components/icons';
export function Chat() {
  const { messages, addMessage, husbandName, wifeName } = useStore();
  const [text, setText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages.length]);
  const handleSend = () => { if (!text.trim()) return; addMessage(text); setText(''); };
  return (
    <div className="flex flex-col h-screen">
      <Header title="Семейный чат" subtitle={`${husbandName} & ${wifeName}`} right={
        <div className="flex -space-x-1.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F2DDE2] to-[#DDA8B2] flex items-center justify-center text-[10px] font-bold text-white border-2 border-[#FAF9F6]">{husbandName[0]}</div>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#EEE8DF] to-[#D6C1A1] flex items-center justify-center text-[10px] font-bold text-white border-2 border-[#FAF9F6]">{wifeName[0]}</div>
        </div>
      } />
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-3 space-y-1">
        {messages.map((m) => <ChatBubble key={m.id} message={m} />)}
      </div>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="px-4 pb-4 pt-2">
        <div className="flex items-end gap-2 bg-white rounded-3xl p-2 shadow-card border border-[#EEE8DF]/60">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Напишите сообщение..." className="flex-1 bg-transparent outline-none px-3 py-2 text-[15px] placeholder:text-[#8A8680]" />
          <button onClick={handleSend} disabled={!text.trim()} className="flex-shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-br from-[#DDA8B2] to-[#C88A94] text-white flex items-center justify-center shadow-rose disabled:opacity-40 disabled:shadow-none transition-all active:scale-95"><IconSend className="w-4 h-4" /></button>
        </div>
        <p className="text-center text-[11px] text-[#B87A84] mt-2 flex items-center justify-center gap-1"><IconHeart className="w-3 h-3" /> Только для вас двоих</p>
      </motion.div>
    </div>
  );
}