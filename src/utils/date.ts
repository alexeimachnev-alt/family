import { format, isToday, isTomorrow, isValid, isYesterday, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatRuDate(isoDate: string, pattern = 'd MMMM'): string {
  try {
    const parsed = parseISO(isoDate);
    if (!isValid(parsed)) return isoDate;
    return format(parsed, pattern, { locale: ru });
  } catch {
    return isoDate;
  }
}

export function formatTaskDateLabel(isoDate: string): string {
  try {
    const parsed = parseISO(isoDate);
    if (!isValid(parsed)) return isoDate;
    if (isToday(parsed)) return 'Сегодня';
    if (isTomorrow(parsed)) return 'Завтра';
    if (isYesterday(parsed)) return 'Вчера';
    return format(parsed, 'd MMM', { locale: ru });
  } catch {
    return isoDate;
  }
}

export function formatMessageDay(isoTimestamp: string): string {
  try {
    const parsed = parseISO(isoTimestamp);
    if (!isValid(parsed)) return '';
    if (isToday(parsed)) return 'Сегодня';
    if (isYesterday(parsed)) return 'Вчера';
    return format(parsed, 'd MMMM', { locale: ru });
  } catch {
    return '';
  }
}

export function formatMessageTime(isoTimestamp: string): string {
  try {
    const parsed = parseISO(isoTimestamp);
    if (!isValid(parsed)) return '';
    return format(parsed, 'HH:mm');
  } catch {
    return '';
  }
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export function safeInitial(name: string, fallback = '•'): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0].toUpperCase() : fallback;
}

export function safeId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
