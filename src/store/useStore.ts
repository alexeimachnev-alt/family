import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type {
  AccentTheme,
  BackupPayload,
  ChatMessage,
  MemberRole,
  Order,
  OrderStatus,
  ShoppingItem,
  SyncStatus,
  Task,
  ThemePreference,
  ToastMessage,
} from '@/types';
import { FAMILY_CONFIG, normalizeTelegramId } from '@/config/family';
import {
  fetchRemoteFamilyDoc,
  isCloudSyncConfigured,
  pushRemoteFamilyDoc,
  type SharedFamilyData,
} from '@/services/cloudSync';
import { sendPartnerNotification } from '@/services/notify';
import { MARKETPLACE_META } from '@/design-system/tokens';
import { safeId } from '@/utils/date';

const safeStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Quota exceeded or restricted WebView
    }
  },
  removeItem: (name: string) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

let pushTimer: number | null = null;
let syncInFlight = false;

interface StoreState {
  currentUser: MemberRole;
  husbandName: string;
  wifeName: string;
  coupleSubtitle: string;
  husbandTelegramId: string;
  wifeTelegramId: string;
  restrictByTelegramId: boolean;
  themePreference: ThemePreference;
  accent: AccentTheme;
  hapticsEnabled: boolean;
  remindersEnabled: boolean;
  pushNotificationsEnabled: boolean;

  tasks: Task[];
  shopping: ShoppingItem[];
  orders: Order[];
  messages: ChatMessage[];
  dataUpdatedAt: number;

  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: number | null;

  toast: ToastMessage | null;
  showToast: (text: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;

  syncWithCloud: (forcePush?: boolean) => Promise<void>;

  setCurrentUser: (role: MemberRole) => void;
  updateProfile: (patch: { husbandName?: string; wifeName?: string; coupleSubtitle?: string }) => void;
  setTelegramIds: (patch: { husbandTelegramId?: string; wifeTelegramId?: string }) => void;
  setRestrictByTelegramId: (enabled: boolean) => void;
  syncUserFromTelegramId: (tgId: number | string | undefined) => MemberRole | null;
  setThemePreference: (pref: ThemePreference) => void;
  setAccent: (accent: AccentTheme) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setRemindersEnabled: (enabled: boolean) => void;
  setPushNotificationsEnabled: (enabled: boolean) => void;

  toggleTask: (id: string) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id'>>) => void;
  deleteTask: (id: string) => Task | undefined;
  restoreTask: (task: Task) => void;
  clearDoneTasks: () => number;

  toggleShopping: (id: string) => void;
  addShopping: (name: string, quantity?: string) => void;
  deleteShopping: (id: string) => ShoppingItem | undefined;
  restoreShopping: (item: ShoppingItem) => void;
  clearBoughtShopping: () => number;

  addOrder: (order: Omit<Order, 'id'>) => string;
  updateOrder: (id: string, patch: Partial<Omit<Order, 'id'>>) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  markOrderPicked: (id: string) => void;
  deleteOrder: (id: string) => Order | undefined;
  restoreOrder: (order: Order) => void;

  addMessage: (text: string) => void;
  deleteMessage: (id: string) => void;
  toggleReaction: (messageId: string, emoji: string) => void;

  exportBackup: () => BackupPayload;
  importBackup: (raw: unknown) => { ok: boolean; error?: string };
  clearAllData: () => void;
}

function pickSharedData(s: StoreState): SharedFamilyData {
  return {
    husbandName: s.husbandName,
    wifeName: s.wifeName,
    coupleSubtitle: s.coupleSubtitle,
    tasks: s.tasks,
    shopping: s.shopping,
    orders: s.orders,
    messages: s.messages,
  };
}

function hasAnyContent(s: StoreState): boolean {
  return (
    s.tasks.length > 0 ||
    s.shopping.length > 0 ||
    s.orders.length > 0 ||
    s.messages.length > 0
  );
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => {
      const schedulePush = () => {
        if (!isCloudSyncConfigured()) return;
        if (pushTimer !== null) {
          window.clearTimeout(pushTimer);
        }
        pushTimer = window.setTimeout(() => {
          pushTimer = null;
          void get().syncWithCloud(true);
        }, 350);
      };

      const touch = () => {
        set({ dataUpdatedAt: Date.now() });
        schedulePush();
      };

      return {
        currentUser: 'husband',
        husbandName: FAMILY_CONFIG.husbandName,
        wifeName: FAMILY_CONFIG.wifeName,
        coupleSubtitle: FAMILY_CONFIG.coupleSubtitle,
        husbandTelegramId: normalizeTelegramId(FAMILY_CONFIG.husbandTelegramId),
        wifeTelegramId: normalizeTelegramId(FAMILY_CONFIG.wifeTelegramId),
        restrictByTelegramId: FAMILY_CONFIG.restrictByTelegramId,
        themePreference: 'system',
        accent: 'rose',
        hapticsEnabled: true,
        remindersEnabled: true,
        pushNotificationsEnabled: true,

        tasks: [],
        shopping: [],
        orders: [],
        messages: [],
        dataUpdatedAt: 0,

        syncStatus: 'idle',
        syncError: null,
        lastSyncedAt: null,

        toast: null,
        showToast: (text, actionLabel, onAction) => {
          set({
            toast: { id: safeId('toast'), text, actionLabel, onAction },
          });
        },
        dismissToast: () => set({ toast: null }),

        syncWithCloud: async (forcePush = false) => {
          if (!isCloudSyncConfigured() || syncInFlight) return;
          syncInFlight = true;
          try {
            if (forcePush) {
              const s = get();
              const stamp = s.dataUpdatedAt || Date.now();
              if (!s.dataUpdatedAt) set({ dataUpdatedAt: stamp });
              set({ syncStatus: 'syncing', syncError: null });
              const pushed = await pushRemoteFamilyDoc(pickSharedData(get()), stamp, s.currentUser);
              if (pushed.status === 'ok') {
                set({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() });
              } else {
                set({ syncStatus: 'error', syncError: pushed.message });
              }
              return;
            }

            const fetched = await fetchRemoteFamilyDoc();
            if (fetched.status === 'error') {
              set({ syncStatus: 'error', syncError: fetched.message });
              return;
            }

            const local = get();
            if (fetched.status === 'empty') {
              if (hasAnyContent(local) || local.dataUpdatedAt > 0) {
                const stamp = local.dataUpdatedAt || Date.now();
                const pushed = await pushRemoteFamilyDoc(
                  pickSharedData(local),
                  stamp,
                  local.currentUser
                );
                if (pushed.status === 'ok') {
                  set({
                    dataUpdatedAt: stamp,
                    syncStatus: 'synced',
                    syncError: null,
                    lastSyncedAt: Date.now(),
                  });
                } else {
                  set({ syncStatus: 'error', syncError: pushed.message });
                }
              } else {
                set({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() });
              }
              return;
            }

            const { doc } = fetched;
            if (doc.updatedAt > local.dataUpdatedAt) {
              set({
                husbandName: doc.data.husbandName,
                wifeName: doc.data.wifeName,
                coupleSubtitle: doc.data.coupleSubtitle,
                tasks: doc.data.tasks,
                shopping: doc.data.shopping,
                orders: doc.data.orders,
                messages: doc.data.messages,
                dataUpdatedAt: doc.updatedAt,
                syncStatus: 'synced',
                syncError: null,
                lastSyncedAt: Date.now(),
              });
            } else if (local.dataUpdatedAt > doc.updatedAt) {
              const pushed = await pushRemoteFamilyDoc(
                pickSharedData(local),
                local.dataUpdatedAt,
                local.currentUser
              );
              if (pushed.status === 'ok') {
                set({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() });
              } else {
                set({ syncStatus: 'error', syncError: pushed.message });
              }
            } else {
              set({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() });
            }
          } finally {
            syncInFlight = false;
          }
        },

        setCurrentUser: (role) => set({ currentUser: role }),
        updateProfile: (patch) => {
          set((state) => ({
            husbandName:
              patch.husbandName !== undefined
                ? patch.husbandName.trim() || state.husbandName
                : state.husbandName,
            wifeName:
              patch.wifeName !== undefined ? patch.wifeName.trim() || state.wifeName : state.wifeName,
            coupleSubtitle:
              patch.coupleSubtitle !== undefined
                ? patch.coupleSubtitle.trim() || FAMILY_CONFIG.coupleSubtitle
                : state.coupleSubtitle,
          }));
          touch();
        },
        setTelegramIds: (patch) =>
          set((state) => ({
            husbandTelegramId:
              patch.husbandTelegramId !== undefined
                ? normalizeTelegramId(patch.husbandTelegramId)
                : state.husbandTelegramId,
            wifeTelegramId:
              patch.wifeTelegramId !== undefined
                ? normalizeTelegramId(patch.wifeTelegramId)
                : state.wifeTelegramId,
          })),
        setRestrictByTelegramId: (restrictByTelegramId) => set({ restrictByTelegramId }),
        syncUserFromTelegramId: (tgId) => {
          const clean = normalizeTelegramId(tgId);
          if (!clean) return null;
          const state = get();
          const hId = state.husbandTelegramId || normalizeTelegramId(FAMILY_CONFIG.husbandTelegramId);
          const wId = state.wifeTelegramId || normalizeTelegramId(FAMILY_CONFIG.wifeTelegramId);
          if (hId && clean === hId) {
            if (state.currentUser !== 'husband') set({ currentUser: 'husband' });
            return 'husband';
          }
          if (wId && clean === wId) {
            if (state.currentUser !== 'wife') set({ currentUser: 'wife' });
            return 'wife';
          }
          return null;
        },
        setThemePreference: (themePreference) => set({ themePreference }),
        setAccent: (accent) => set({ accent }),
        setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
        setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
        setPushNotificationsEnabled: (pushNotificationsEnabled) => set({ pushNotificationsEnabled }),

        toggleTask: (id) => {
          set((state) => ({
            tasks: state.tasks.map((t) =>
              t.id === id ? { ...t, status: t.status === 'done' ? 'pending' : 'done' } : t
            ),
          }));
          touch();
        },
        addTask: (task) => {
          set((state) => ({
            tasks: [{ ...task, id: safeId('task') }, ...state.tasks],
          }));
          touch();
          const s = get();
          if (s.pushNotificationsEnabled) {
            const parts: string[] = [];
            if (task.date) parts.push(task.date);
            if (task.time) parts.push(task.time);
            if (task.note) parts.push(task.note);
            void sendPartnerNotification({
              from: s.currentUser,
              type: 'task',
              title: task.title,
              details: parts.join(' · '),
            });
          }
        },
        updateTask: (id, patch) => {
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
          }));
          touch();
        },
        deleteTask: (id) => {
          const found = get().tasks.find((t) => t.id === id);
          if (!found) return undefined;
          set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
          touch();
          return found;
        },
        restoreTask: (task) => {
          set((state) => ({
            tasks: state.tasks.some((t) => t.id === task.id) ? state.tasks : [task, ...state.tasks],
          }));
          touch();
        },
        clearDoneTasks: () => {
          const count = get().tasks.filter((t) => t.status === 'done').length;
          set((state) => ({ tasks: state.tasks.filter((t) => t.status !== 'done') }));
          if (count > 0) touch();
          return count;
        },

        toggleShopping: (id) => {
          set((state) => ({
            shopping: state.shopping.map((s) => (s.id === id ? { ...s, bought: !s.bought } : s)),
          }));
          touch();
        },
        addShopping: (name, quantity) => {
          const cleanName = name.trim();
          const cleanQty = quantity?.trim() || undefined;
          set((state) => ({
            shopping: [
              {
                id: safeId('shop'),
                name: cleanName,
                quantity: cleanQty,
                addedBy: state.currentUser,
                bought: false,
                createdAt: new Date().toISOString(),
              },
              ...state.shopping,
            ],
          }));
          touch();
          const s = get();
          if (s.pushNotificationsEnabled) {
            void sendPartnerNotification({
              from: s.currentUser,
              type: 'shopping',
              title: cleanName,
              details: cleanQty ? `Количество: ${cleanQty}` : undefined,
            });
          }
        },
        deleteShopping: (id) => {
          const found = get().shopping.find((s) => s.id === id);
          if (!found) return undefined;
          set((state) => ({ shopping: state.shopping.filter((s) => s.id !== id) }));
          touch();
          return found;
        },
        restoreShopping: (item) => {
          set((state) => ({
            shopping: state.shopping.some((s) => s.id === item.id)
              ? state.shopping
              : [item, ...state.shopping],
          }));
          touch();
        },
        clearBoughtShopping: () => {
          const count = get().shopping.filter((s) => s.bought).length;
          set((state) => ({ shopping: state.shopping.filter((s) => !s.bought) }));
          if (count > 0) touch();
          return count;
        },

        addOrder: (order) => {
          const id = safeId('ord');
          const qr =
            order.qrData.trim() ||
            order.code?.trim() ||
            `${order.marketplace.toUpperCase()}-${Date.now().toString().slice(-6)}`;
          set((state) => ({
            orders: [{ ...order, id, qrData: qr }, ...state.orders],
          }));
          touch();
          const s = get();
          if (s.pushNotificationsEnabled) {
            const mpName = MARKETPLACE_META[order.marketplace]?.name ?? order.marketplace;
            const parts = [mpName];
            if (order.code) parts.push(`Код: ${order.code}`);
            if (order.address) parts.push(order.address);
            void sendPartnerNotification({
              from: s.currentUser,
              type: 'order',
              title: order.title,
              details: parts.join(' · '),
            });
          }
          return id;
        },
        updateOrder: (id, patch) => {
          set((state) => ({
            orders: state.orders.map((o) => {
              if (o.id !== id) return o;
              const merged = { ...o, ...patch };
              if (!merged.qrData.trim()) {
                merged.qrData = merged.code?.trim() || merged.id;
              }
              return merged;
            }),
          }));
          touch();
        },
        setOrderStatus: (id, status) => {
          set((state) => ({
            orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
          }));
          touch();
        },
        markOrderPicked: (id) => {
          set((state) => ({
            orders: state.orders.map((o) => (o.id === id ? { ...o, status: 'picked' } : o)),
          }));
          touch();
        },
        deleteOrder: (id) => {
          const found = get().orders.find((o) => o.id === id);
          if (!found) return undefined;
          set((state) => ({ orders: state.orders.filter((o) => o.id !== id) }));
          touch();
          return found;
        },
        restoreOrder: (order) => {
          set((state) => ({
            orders: state.orders.some((o) => o.id === order.id)
              ? state.orders
              : [order, ...state.orders],
          }));
          touch();
        },

        addMessage: (text) => {
          const cleanText = text.trim();
          set((state) => ({
            messages: [
              ...state.messages,
              {
                id: safeId('msg'),
                senderId: state.currentUser,
                text: cleanText,
                timestamp: new Date().toISOString(),
              },
            ],
          }));
          touch();
          const s = get();
          if (s.pushNotificationsEnabled) {
            void sendPartnerNotification({
              from: s.currentUser,
              type: 'chat',
              title: cleanText,
            });
          }
        },
        deleteMessage: (id) => {
          set((state) => ({ messages: state.messages.filter((m) => m.id !== id) }));
          touch();
        },
        toggleReaction: (messageId, emoji) => {
          set((state) => ({
            messages: state.messages.map((m) => {
              if (m.id !== messageId) return m;
              const current = m.reactions ?? [];
              const exists = current.includes(emoji);
              return {
                ...m,
                reactions: exists ? current.filter((r) => r !== emoji) : [...current, emoji],
              };
            }),
          }));
          touch();
        },

        exportBackup: () => {
          const s = get();
          return {
            version: 3,
            exportedAt: new Date().toISOString(),
            currentUser: s.currentUser,
            husbandName: s.husbandName,
            wifeName: s.wifeName,
            coupleSubtitle: s.coupleSubtitle,
            husbandTelegramId: s.husbandTelegramId,
            wifeTelegramId: s.wifeTelegramId,
            restrictByTelegramId: s.restrictByTelegramId,
            themePreference: s.themePreference,
            accent: s.accent,
            tasks: s.tasks,
            shopping: s.shopping,
            orders: s.orders,
            messages: s.messages,
          };
        },

        importBackup: (raw) => {
          if (!raw || typeof raw !== 'object') {
            return { ok: false, error: 'Неверный формат файла' };
          }
          const data = raw as Partial<BackupPayload>;
          if (
            !Array.isArray(data.tasks) &&
            !Array.isArray(data.shopping) &&
            !Array.isArray(data.orders) &&
            !Array.isArray(data.messages)
          ) {
            return { ok: false, error: 'В файле нет данных LOVE HOME' };
          }
          set((state) => ({
            currentUser:
              data.currentUser === 'wife' || data.currentUser === 'husband'
                ? data.currentUser
                : state.currentUser,
            husbandName:
              typeof data.husbandName === 'string' && data.husbandName.trim()
                ? data.husbandName.trim()
                : state.husbandName,
            wifeName:
              typeof data.wifeName === 'string' && data.wifeName.trim()
                ? data.wifeName.trim()
                : state.wifeName,
            coupleSubtitle:
              typeof data.coupleSubtitle === 'string' && data.coupleSubtitle.trim()
                ? data.coupleSubtitle.trim()
                : state.coupleSubtitle,
            husbandTelegramId:
              typeof data.husbandTelegramId === 'string'
                ? normalizeTelegramId(data.husbandTelegramId)
                : state.husbandTelegramId,
            wifeTelegramId:
              typeof data.wifeTelegramId === 'string'
                ? normalizeTelegramId(data.wifeTelegramId)
                : state.wifeTelegramId,
            restrictByTelegramId:
              typeof data.restrictByTelegramId === 'boolean'
                ? data.restrictByTelegramId
                : state.restrictByTelegramId,
            themePreference:
              data.themePreference === 'light' ||
              data.themePreference === 'dark' ||
              data.themePreference === 'system'
                ? data.themePreference
                : state.themePreference,
            accent:
              data.accent === 'rose' || data.accent === 'champagne' || data.accent === 'sage'
                ? data.accent
                : state.accent,
            tasks: Array.isArray(data.tasks) ? data.tasks : state.tasks,
            shopping: Array.isArray(data.shopping) ? data.shopping : state.shopping,
            orders: Array.isArray(data.orders) ? data.orders : state.orders,
            messages: Array.isArray(data.messages) ? data.messages : state.messages,
          }));
          touch();
          return { ok: true };
        },

        clearAllData: () => {
          set({
            tasks: [],
            shopping: [],
            orders: [],
            messages: [],
          });
          touch();
        },
      };
    },
    {
      name: 'love-home-storage-v3',
      version: 3,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        husbandName: state.husbandName,
        wifeName: state.wifeName,
        coupleSubtitle: state.coupleSubtitle,
        husbandTelegramId: state.husbandTelegramId,
        wifeTelegramId: state.wifeTelegramId,
        restrictByTelegramId: state.restrictByTelegramId,
        themePreference: state.themePreference,
        accent: state.accent,
        hapticsEnabled: state.hapticsEnabled,
        remindersEnabled: state.remindersEnabled,
        pushNotificationsEnabled: state.pushNotificationsEnabled,
        tasks: state.tasks,
        shopping: state.shopping,
        orders: state.orders,
        messages: state.messages,
        dataUpdatedAt: state.dataUpdatedAt,
      }),
    }
  )
);
