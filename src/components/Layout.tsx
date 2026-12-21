import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { ToastHost } from '@/design-system/components/Toast';
import { useStore } from '@/store/useStore';
import { useTelegramInit } from '@/hooks/useTelegram';
import { syncTelegramChrome } from '@/utils/telegram';

export function Layout() {
  const location = useLocation();
  const themePreference = useStore((s) => s.themePreference);
  const accent = useStore((s) => s.accent);
  const { systemScheme } = useTelegramInit();

  const isDark = themePreference === 'dark' || (themePreference === 'system' && systemScheme === 'dark');
  const isChat = location.pathname === '/chat';
  const isQR = location.pathname.startsWith('/qr/');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-accent', accent);
    syncTelegramChrome(isDark);
  }, [isDark, accent]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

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
