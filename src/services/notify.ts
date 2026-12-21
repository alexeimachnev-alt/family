import { FAMILY_CONFIG } from '@/config/family';
import type { MemberRole } from '@/types';

export type NotifyEventType = 'task' | 'shopping' | 'order' | 'chat';

export interface NotifyPayload {
  from: MemberRole;
  type: NotifyEventType;
  title: string;
  details?: string;
}

export interface NotifyResult {
  ok: boolean;
  error?: string;
}

export function isNotifyConfigured(): boolean {
  const { workerUrl, appKey } = FAMILY_CONFIG.notify;
  return Boolean(workerUrl && appKey);
}

export async function sendPartnerNotification(payload: NotifyPayload): Promise<NotifyResult> {
  if (!isNotifyConfigured()) {
    return { ok: false, error: 'Уведомления не настроены' };
  }

  try {
    const res = await fetch(FAMILY_CONFIG.notify.workerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Key': FAMILY_CONFIG.notify.appKey,
      },
      body: JSON.stringify({
        from: payload.from,
        type: payload.type,
        title: payload.title.trim().slice(0, 300),
        details: payload.details ? payload.details.trim().slice(0, 300) : '',
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      telegram?: { description?: string };
    };

    if (!res.ok || !data.ok) {
      const desc = data.telegram?.description || data.error || `HTTP ${res.status}`;
      if (desc.includes("can't initiate conversation") || desc.includes('bot was blocked')) {
        return {
          ok: false,
          error: 'Партнёр должен нажать /start в чате с @L0VE_HOME_BOT',
        };
      }
      return { ok: false, error: desc };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Нет соединения с сервером уведомлений' };
  }
}
