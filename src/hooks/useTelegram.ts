import { useEffect, useRef, useState } from 'react';
import {
  applyTelegramLayoutVars,
  getTelegramWebApp,
  triggerHaptic,
  type HapticKind,
} from '@/utils/telegram';
import { useStore } from '@/store/useStore';

export function useTelegramInit(): {
  isTelegram: boolean;
  systemScheme: 'light' | 'dark';
} {
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() => {
    const tg = getTelegramWebApp();
    if (tg?.colorScheme === 'dark' || tg?.colorScheme === 'light') {
      return tg.colorScheme;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (tg) {
      try {
        tg.ready();
        tg.expand();
        if (typeof tg.disableVerticalSwipes === 'function' && (!tg.isVersionAtLeast || tg.isVersionAtLeast('7.7'))) {
          tg.disableVerticalSwipes();
        }
      } catch {
        // Ignore gracefully on older clients
      }
      applyTelegramLayoutVars();

      const onThemeChanged = () => {
        if (tg.colorScheme === 'dark' || tg.colorScheme === 'light') {
          setSystemScheme(tg.colorScheme);
        }
      };
      const onViewportChanged = () => {
        applyTelegramLayoutVars();
      };

      tg.onEvent?.('themeChanged', onThemeChanged);
      tg.onEvent?.('viewportChanged', onViewportChanged);
      tg.onEvent?.('safeAreaChanged', onViewportChanged);
      tg.onEvent?.('contentSafeAreaChanged', onViewportChanged);

      return () => {
        tg.offEvent?.('themeChanged', onThemeChanged);
        tg.offEvent?.('viewportChanged', onViewportChanged);
        tg.offEvent?.('safeAreaChanged', onViewportChanged);
        tg.offEvent?.('contentSafeAreaChanged', onViewportChanged);
      };
    }

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e: MediaQueryListEvent) => {
        setSystemScheme(e.matches ? 'dark' : 'light');
      };
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
    return undefined;
  }, []);

  const tg = getTelegramWebApp();
  return {
    isTelegram: Boolean(tg && (tg.initDataUnsafe?.user || tg.colorScheme)),
    systemScheme,
  };
}

export function useTelegram() {
  const hapticsEnabled = useStore((s) => s.hapticsEnabled);
  const tg = getTelegramWebApp();

  const haptic = (kind: HapticKind = 'light') => {
    triggerHaptic(kind, hapticsEnabled);
  };

  return {
    tg,
    user: tg?.initDataUnsafe?.user,
    haptic,
    isTelegram: Boolean(tg && (tg.initDataUnsafe?.user || tg.colorScheme)),
  };
}

export function useTelegramBackButton(active: boolean, onBack: () => void): void {
  const callbackRef = useRef(onBack);
  callbackRef.current = onBack;

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (!tg?.BackButton || !active) return undefined;
    const handler = () => callbackRef.current();
    try {
      tg.BackButton.show();
      tg.BackButton.onClick(handler);
    } catch {
      return undefined;
    }
    return () => {
      try {
        tg.BackButton?.offClick(handler);
        tg.BackButton?.hide();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [active]);
}
