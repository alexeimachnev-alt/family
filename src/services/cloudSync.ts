import { FAMILY_CONFIG } from '@/config/family';
import type { ChatMessage, MemberRole, Order, ShoppingItem, Task } from '@/types';

export interface SharedFamilyData {
  husbandName: string;
  wifeName: string;
  coupleSubtitle: string;
  tasks: Task[];
  shopping: ShoppingItem[];
  orders: Order[];
  messages: ChatMessage[];
}

export interface RemoteFamilyDoc {
  data: SharedFamilyData;
  updatedAt: number;
  updatedBy?: MemberRole;
}

export type CloudFetchResult =
  | { status: 'ok'; doc: RemoteFamilyDoc }
  | { status: 'empty' }
  | { status: 'error'; code: number; message: string };

export type CloudPushResult =
  | { status: 'ok' }
  | { status: 'error'; code: number; message: string };

function getDocUrl(): string {
  const { projectId, apiKey, familyDocId } = FAMILY_CONFIG.firebase;
  const encodedId = encodeURIComponent(familyDocId);
  const encodedKey = encodeURIComponent(apiKey);
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/families/${encodedId}?key=${encodedKey}`;
}

export function isCloudSyncConfigured(): boolean {
  const { projectId, apiKey, familyDocId } = FAMILY_CONFIG.firebase;
  return Boolean(projectId && apiKey && familyDocId.length >= 16);
}

function mapHttpError(status: number): string {
  if (status === 403) {
    return 'Нет доступа: проверьте и опубликуйте Rules в Firestore';
  }
  if (status === 404) {
    return 'База Firestore не создана в проекте Firebase';
  }
  return `Ошибка синхронизации (HTTP ${status})`;
}

export async function fetchRemoteFamilyDoc(): Promise<CloudFetchResult> {
  if (!isCloudSyncConfigured()) {
    return { status: 'error', code: 0, message: 'Firebase не настроен' };
  }
  try {
    const res = await fetch(getDocUrl(), {
      method: 'GET',
      cache: 'no-store',
    });

    if (res.status === 404) {
      const text = await res.text().catch(() => '');
      if (text.includes('does not exist') && text.includes('database')) {
        return { status: 'error', code: 404, message: mapHttpError(404) };
      }
      return { status: 'empty' };
    }

    if (!res.ok) {
      return { status: 'error', code: res.status, message: mapHttpError(res.status) };
    }

    const json = (await res.json()) as {
      fields?: {
        payload?: { stringValue?: string };
        updatedAt?: { integerValue?: string; doubleValue?: number };
        updatedBy?: { stringValue?: string };
      };
    };

    const rawPayload = json.fields?.payload?.stringValue;
    if (!rawPayload) {
      return { status: 'empty' };
    }

    const parsed = JSON.parse(rawPayload) as Partial<SharedFamilyData>;
    const updatedAtRaw =
      json.fields?.updatedAt?.integerValue ?? json.fields?.updatedAt?.doubleValue ?? 0;
    const updatedAt = Number(updatedAtRaw) || 0;
    const updatedBy =
      json.fields?.updatedBy?.stringValue === 'wife'
        ? 'wife'
        : json.fields?.updatedBy?.stringValue === 'husband'
          ? 'husband'
          : undefined;

    const data: SharedFamilyData = {
      husbandName:
        typeof parsed.husbandName === 'string' && parsed.husbandName.trim()
          ? parsed.husbandName.trim()
          : FAMILY_CONFIG.husbandName,
      wifeName:
        typeof parsed.wifeName === 'string' && parsed.wifeName.trim()
          ? parsed.wifeName.trim()
          : FAMILY_CONFIG.wifeName,
      coupleSubtitle:
        typeof parsed.coupleSubtitle === 'string' && parsed.coupleSubtitle.trim()
          ? parsed.coupleSubtitle.trim()
          : FAMILY_CONFIG.coupleSubtitle,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      shopping: Array.isArray(parsed.shopping) ? parsed.shopping : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };

    return {
      status: 'ok',
      doc: { data, updatedAt, updatedBy },
    };
  } catch {
    return { status: 'error', code: 0, message: 'Нет соединения с сервером' };
  }
}

export async function pushRemoteFamilyDoc(
  data: SharedFamilyData,
  updatedAt: number,
  updatedBy: MemberRole
): Promise<CloudPushResult> {
  if (!isCloudSyncConfigured()) {
    return { status: 'error', code: 0, message: 'Firebase не настроен' };
  }
  try {
    const res = await fetch(getDocUrl(), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          payload: { stringValue: JSON.stringify(data) },
          updatedAt: { integerValue: String(Math.floor(updatedAt)) },
          updatedBy: { stringValue: updatedBy },
        },
      }),
    });

    if (!res.ok) {
      return { status: 'error', code: res.status, message: mapHttpError(res.status) };
    }

    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 0, message: 'Нет соединения с сервером' };
  }
}
