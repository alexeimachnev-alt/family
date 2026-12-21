/**
 * Основные настройки семьи и привязка Telegram ID.
 * Вы можете вписать числовые Telegram ID прямо сюда (например, '123456789')
 * ИЛИ привязать их прямо в приложении на вкладке «Профиль».
 * Узнать свой ID можно прямо в «Профиле» при открытии Mini App в Telegram.
 */
export const FAMILY_CONFIG = {
  husbandName: 'Алексей',
  wifeName: 'Екатерина',
  coupleSubtitle: 'Алексей и Екатерина ❤️',
  husbandTelegramId: '',
  wifeTelegramId: '',
} as const;

export function normalizeTelegramId(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  return String(value).replace(/[^0-9]/g, '').trim();
}
