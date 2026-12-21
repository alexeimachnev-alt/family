export interface TelegramUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface SafeAreaInset {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

export interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  colorScheme?: 'light' | 'dark';
  viewportStableHeight?: number;
  viewportHeight?: number;
  isExpanded?: boolean;
  safeAreaInset?: SafeAreaInset;
  contentSafeAreaInset?: SafeAreaInset;
  initDataUnsafe?: {
    user?: TelegramUser;
  };
  isVersionAtLeast?: (version: string) => boolean;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
  BackButton?: {
    isVisible?: boolean;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void;
    notificationOccurred: (type: 'success' | 'warning' | 'error') => void;
    selectionChanged: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function getTelegramWebApp(): TelegramWebApp | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.Telegram?.WebApp;
}

export type HapticKind = 'light' | 'medium' | 'success' | 'warning' | 'error' | 'selection';

export function triggerHaptic(kind: HapticKind, enabled = true): void {
  if (!enabled) return;
  const tg = getTelegramWebApp();
  if (!tg?.HapticFeedback) return;
  try {
    if (kind === 'selection') {
      tg.HapticFeedback.selectionChanged();
    } else if (kind === 'success' || kind === 'warning' || kind === 'error') {
      tg.HapticFeedback.notificationOccurred(kind);
    } else {
      tg.HapticFeedback.impactOccurred(kind);
    }
  } catch {
    // Ignore on unsupported clients
  }
}

export function syncTelegramChrome(isDark: boolean): void {
  const bg = isDark ? '#171719' : '#FAF9F6';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', bg);
  }
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    if (typeof tg.setHeaderColor === 'function' && (!tg.isVersionAtLeast || tg.isVersionAtLeast('6.1'))) {
      tg.setHeaderColor(bg);
    }
    if (typeof tg.setBackgroundColor === 'function' && (!tg.isVersionAtLeast || tg.isVersionAtLeast('6.1'))) {
      tg.setBackgroundColor(bg);
    }
    if (typeof tg.setBottomBarColor === 'function' && (!tg.isVersionAtLeast || tg.isVersionAtLeast('7.10'))) {
      tg.setBottomBarColor(bg);
    }
  } catch {
    // Ignore version-specific errors
  }
}

export function applyTelegramLayoutVars(): void {
  const tg = getTelegramWebApp();
  if (!tg) return;
  const root = document.documentElement;
  if (typeof tg.viewportStableHeight === 'number' && tg.viewportStableHeight > 200) {
    root.style.setProperty('--app-height', `${tg.viewportStableHeight}px`);
  }
  const safeTop = (tg.safeAreaInset?.top ?? 0) + (tg.contentSafeAreaInset?.top ?? 0);
  const safeBottom = Math.max(tg.safeAreaInset?.bottom ?? 0, tg.contentSafeAreaInset?.bottom ?? 0);
  if (safeTop > 0) {
    root.style.setProperty('--tg-safe-top', `${safeTop}px`);
  }
  if (safeBottom > 0) {
    root.style.setProperty('--tg-safe-bottom', `${safeBottom}px`);
  }
}
