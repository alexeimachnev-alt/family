import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Header } from '@/components/Header';
import { ChatBubble } from '@/components/ChatBubble';
import { IconHeart, IconSend } from '@/components/icons';
import { formatMessageDay, safeInitial } from '@/utils/date';

const QUICK_REPLIES = [
  'Заберу по пути ❤️',
  'Куплю!',
  'Скоро буду дома',
  'Хорошо',
];

export function Chat() {
  const messages = useStore((s) => s.messages);
  const addMessage = useStore((s) => s.addMessage);
  const currentUser = useStore((s) => s.currentUser);
  const setCurrentUser = useStore((s) => s.setCurrentUser);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const { haptic } = useTelegram();

  const [text, setText] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (overrideText?: string) => {
    const value = (overrideText ?? text).trim();
    if (!value) return;
    addMessage(value);
    haptic('light');
    if (!overrideText) setText('');
  };

  const activeName = currentUser === 'husband' ? husbandName : wifeName;

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Семейный чат"
        subtitle={`${husbandName} & ${wifeName}`}
        right={
          <button
            type="button"
            onClick={() => {
              const next = currentUser === 'husband' ? 'wife' : 'husband';
              setCurrentUser(next);
              haptic('selection');
            }}
            title="Переключить отправителя"
            className="flex items-center gap-1.5 pl-1 pr-2.5 h-9 rounded-full bg-surface border border-line shadow-card active:scale-95 transition-transform"
          >
            <span className="w-7 h-7 rounded-full accent-gradient flex items-center justify-center text-[11px] font-bold text-white">
              {safeInitial(activeName)}
            </span>
            <span className="text-[12px] font-medium text-ink-secondary max-w-[78px] truncate">
              {activeName}
            </span>
          </button>
        }
      />

      <div
        ref={scrollRef}
        onClick={() => selectedId && setSelectedId(null)}
        className="flex-1 min-h-0 overflow-y-auto px-5 py-2"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-10">
            <p className="text-[15px] font-semibold text-ink-primary mb-1">Начните переписку ❤️</p>
            <p className="text-[13px] text-ink-muted max-w-[240px]">
              Здесь можно оставлять тёплые записки и напоминания о покупках
            </p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const day = formatMessageDay(m.timestamp);
            const prevDay = idx > 0 ? formatMessageDay(messages[idx - 1].timestamp) : '';
            const showDay = day && day !== prevDay;
            return (
              <div key={m.id}>
                {showDay && (
                  <div className="flex justify-center my-3">
                    <span className="px-3 py-1 rounded-full bg-surface-muted text-[11px] font-medium text-ink-muted">
                      {day}
                    </span>
                  </div>
                )}
                <ChatBubble
                  message={m}
                  selected={selectedId === m.id}
                  onSelect={() => setSelectedId((prev) => (prev === m.id ? null : m.id))}
                />
              </div>
            );
          })
        )}
      </div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-4 pt-2 flex-shrink-0"
        style={{ paddingBottom: 'calc(88px + var(--safe-bottom))' }}
      >
        {!text.trim() && (
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="flex-shrink-0 h-8 px-3 rounded-full bg-surface border border-line text-[12px] font-medium text-ink-secondary shadow-card active:scale-95 transition-transform"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <div className="input-shell flex items-center gap-2 rounded-3xl p-1.5 shadow-card">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Сообщение от имени ${activeName}...`}
            className="flex-1 min-w-0 bg-transparent outline-none px-3 py-2 text-[15px] text-ink-primary placeholder:text-ink-muted"
          />
          <button
            type="button"
            aria-label="Отправить"
            onClick={() => handleSend()}
            disabled={!text.trim()}
            className="flex-shrink-0 w-10 h-10 rounded-2xl accent-gradient text-white flex items-center justify-center shadow-rose disabled:opacity-40 disabled:shadow-none transition-all active:scale-95"
          >
            <IconSend className="w-4 h-4" />
          </button>
        </div>
        <p className="text-center text-[11px] text-accent-text mt-1.5 flex items-center justify-center gap-1">
          <IconHeart className="w-3 h-3" />
          <span>Только для вас двоих · локально на устройстве</span>
        </p>
      </motion.div>
    </div>
  );
}
