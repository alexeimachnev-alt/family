import { useEffect, useState } from 'react';
declare global { interface Window { Telegram?: { WebApp: { ready: () => void; expand: () => void; close: () => void; MainButton: any; BackButton: any; HapticFeedback: { impactOccurred: (style: 'light' | 'medium' | 'heavy') => void; notificationOccurred: (type: 'success' | 'warning' | 'error') => void; selectionChanged: () => void; }; colorScheme: 'light' | 'dark'; themeParams: any; initDataUnsafe: { user?: { first_name?: string; id?: number } }; } }; } }
export function useTelegram() {
  const [tg] = useState(() => window.Telegram?.WebApp);
  const [theme, setTheme] = useState<'light' | 'dark'>(tg?.colorScheme ?? 'light');
  useEffect(() => { if (!tg) return; tg.ready(); tg.expand(); setTheme(tg.colorScheme); }, [tg]);
  const haptic = (type: 'light' | 'medium' | 'success' = 'light') => {
    if (!tg) return;
    if (type === 'success') tg.HapticFeedback.notificationOccurred('success');
    else tg.HapticFeedback.impactOccurred(type);
  };
  return { tg, theme, haptic, user: tg?.initDataUnsafe?.user };
}