import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { ToastHost } from '@/design-system/components/Toast';
import { IconCopy, IconHeart } from './icons';
import { useStore } from '@/store/useStore';
import { useTelegram, useTelegramInit } from '@/hooks/useTelegram';
import { FAMILY_CONFIG, normalizeTelegramId } from '@/config/family';
import { syncTelegramChrome } from '@/utils/telegram';

export function Layout() {
  const location = useLocation();
  const themePreference = useStore((s) => s.themePreference);
  const accent = useStore((s) => s.accent);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const husbandTelegramId = useStore((s) => s.husbandTelegramId);
  const wifeTelegramId = useStore((s) => s.wifeTelegramId);
  const restrictByTelegramId = useStore((s) => s.restrictByTelegramId);
  const syncUserFromTelegramId = useStore((s) => s.syncUserFromTelegramId);
  const showToast = useStore((s) => s.showToast);
  const syncWithCloud = useStore((s) => s.syncWithCloud);

  const { systemScheme } = useTelegramInit();
  const { user: tgUser, haptic } = useTelegram();

  const isDark = themePreference === 'dark' || (themePreference === 'system' && systemScheme === 'dark');
  const isChat = location.pathname === '/chat';
  const isQR = location.pathname.startsWith('/qr/');

  const currentTgId = normalizeTelegramId(tgUser?.id);
  const boundHusbandId = husbandTelegramId || normalizeTelegramId(FAMILY_CONFIG.husbandTelegramId);
  const boundWifeId = wifeTelegramId || normalizeTelegramId(FAMILY_CONFIG.wifeTelegramId);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-accent', accent);
    syncTelegramChrome(isDark);
  }, [isDark, accent]);

  useEffect(() => {
    if (currentTgId) {
      syncUserFromTelegramId(currentTgId);
    }
  }, [currentTgId, boundHusbandId, boundWifeId, syncUserFromTelegramId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    void syncWithCloud(false);

    const onWake = () => {
      if (document.visibilityState === 'visible') {
        void syncWithCloud(false);
      }
    };
    const onOnline = () => {
      void syncWithCloud(false);
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncWithCloud(false);
      }
    }, 5000);

    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    window.addEventListener('online', onOnline);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
      window.removeEventListener('online', onOnline);
    };
  }, [syncWithCloud]);


  const hasAnyBoundId = Boolean(boundHusbandId || boundWifeId);
  const isAllowedById =
    !currentTgId || currentTgId === boundHusbandId || currentTgId === boundWifeId;
  const blocked = restrictByTelegramId && hasAnyBoundId && !isAllowedById;

  if (blocked) {
    const copyId = async () => {
      try {
        await navigator.clipboard.writeText(currentTgId);
        haptic('success');
        showToast('Telegram ID скопирован');
      } catch {
        showToast(`ID: ${currentTgId}`);
      }
    };

    return (
      <div className="min-h-screen bg-canvas text-ink-primary flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-surface border border-line rounded-3xl p-6 text-center shadow-soft">
          <div className="w-16 h-16 rounded-3xl accent-surface flex items-center justify-center mx-auto mb-4">
            <IconHeart className="w-7 h-7 text-accent-deep" />
          </div>
          <h1 className="text-[20px] font-bold font-display mb-1.5">Только для семьи</h1>
          <p className="text-[14px] text-ink-muted leading-relaxed mb-4">
            Это личное приложение {husbandName} и {wifeName}. Ваш Telegram ID не найден в списке привязанных.
          </p>
          <div className="p-3 rounded-2xl bg-surface-muted mb-4">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-1">Ваш Telegram ID</p>
            <p className="text-[18px] font-mono font-bold text-ink-primary">{currentTgId}</p>
          </div>
          <button
            type="button"
            onClick={copyId}
            className="w-full h-11 rounded-2xl accent-gradient text-white font-medium text-[14px] flex items-center justify-center gap-2 shadow-rose"
          >
            <IconCopy className="w-4 h-4" />
            <span>Скопировать мой ID</span>
          </button>
        </div>
        <ToastHost />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink-primary transition-colors duration-200">
      <div
        className={`max-w-md mx-auto relative ${isChat ? 'overflow-hidden' : ''}`}
        style={
          isChat
            ? { height: 'var(--app-height)' }
            : isQR
              ? { minHeight: 'var(--app-height)', paddingBottom: 'calc(24px + var(--safe-bottom))' }
              : { minHeight: 'var(--app-height)', paddingBottom: 'calc(96px + var(--safe-bottom))' }
        }
      >
        <div className={isChat ? 'h-full' : undefined}>
          <Outlet />
        </div>
      </div>
      <ToastHost />
      <BottomNav />
    </div>
  );
}
