import { AnimatePresence, motion } from 'framer-motion';
import { clsx } from 'clsx';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { formatMessageTime, safeInitial } from '@/utils/date';
import { IconTrash } from './icons';
import type { ChatMessage } from '@/types';

const QUICK_REACTIONS = ['❤️', '👍', '😘', '🔥'];

interface ChatBubbleProps {
  message: ChatMessage;
  selected: boolean;
  onSelect: () => void;
}

export function ChatBubble({ message, selected, onSelect }: ChatBubbleProps) {
  const currentUser = useStore((s) => s.currentUser);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const toggleReaction = useStore((s) => s.toggleReaction);
  const deleteMessage = useStore((s) => s.deleteMessage);
  const { haptic } = useTelegram();

  const isMe = message.senderId === currentUser;
  const senderName = message.senderId === 'husband' ? husbandName : wifeName;
  const time = formatMessageTime(message.timestamp);
  const reactions = message.reactions ?? [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={clsx('flex gap-2 mb-2.5', isMe ? 'justify-end' : 'justify-start')}
    >
      {!isMe && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full accent-gradient flex items-center justify-center text-[11px] font-semibold text-white mt-auto">
          {safeInitial(senderName)}
        </div>
      )}

      <div className={clsx('max-w-[78%] flex flex-col', isMe ? 'items-end' : 'items-start')}>
        {!isMe && (
          <p className="text-[11px] text-ink-muted mb-1 ml-2 font-medium">{senderName}</p>
        )}

        <button
          type="button"
          onClick={() => {
            haptic('selection');
            onSelect();
          }}
          className={clsx(
            'text-left px-4 py-2.5 rounded-3xl transition-transform active:scale-[0.98]',
            isMe
              ? 'accent-gradient text-white rounded-br-lg shadow-rose'
              : 'bg-surface text-ink-primary border border-line rounded-bl-lg shadow-card'
          )}
        >
          <p className="text-[15px] leading-snug whitespace-pre-wrap break-words">{message.text}</p>
          <p
            className={clsx(
              'text-[10px] mt-1 text-right',
              isMe ? 'text-white/75' : 'text-ink-muted'
            )}
          >
            {time}
          </p>
        </button>

        {reactions.length > 0 && (
          <div className={clsx('flex flex-wrap gap-1 mt-1', isMe ? 'justify-end' : 'justify-start')}>
            {reactions.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  haptic('light');
                  toggleReaction(message.id, emoji);
                }}
                className="px-2 py-0.5 rounded-full bg-surface border border-line text-[12px] shadow-card"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 flex items-center gap-1 px-2 py-1 rounded-2xl bg-surface border border-line shadow-soft"
            >
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    haptic('light');
                    toggleReaction(message.id, emoji);
                    onSelect();
                  }}
                  className={clsx(
                    'w-8 h-8 rounded-xl flex items-center justify-center text-[16px] transition-colors',
                    reactions.includes(emoji) ? 'bg-accent-soft' : 'hover:bg-surface-muted'
                  )}
                >
                  {emoji}
                </button>
              ))}
              {isMe && (
                <button
                  type="button"
                  aria-label="Удалить сообщение"
                  onClick={() => {
                    haptic('warning');
                    deleteMessage(message.id);
                    onSelect();
                  }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[#C25A5A] hover:bg-[#F8E2E2]/60 dark:hover:bg-[#E06C6C]/20 transition-colors"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
