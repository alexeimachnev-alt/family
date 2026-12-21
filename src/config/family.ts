/**
 * Настройки семьи, привязка Telegram ID, облачная синхронизация и push-уведомления.
 */
export const FAMILY_CONFIG = {
  husbandName: 'Алексей',
  wifeName: 'Екатерина',
  coupleSubtitle: 'Алексей и Екатерина ❤️',
  husbandTelegramId: '705751820',
  wifeTelegramId: '551209811',
  restrictByTelegramId: true,
  firebase: {
    projectId: 'love-home-5022e',
    apiKey: 'AIzaSyAkxmpgz-GmVPx3mJDV-LVerjC-mXcoDi4',
    familyDocId: 'lh-705751820-551209811-family',
  },
  notify: {
    workerUrl: 'https://love-home-notify.alexeimachnev.workers.dev',
    appKey: 'lh-705751820-551209811',
  },
} as const;

export function normalizeTelegramId(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  return String(value).replace(/[^0-9]/g, '').trim();
}
