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
  Task,
  ThemePreference,
  ToastMessage,
} from '@/types';
import { addDaysISO, getTodayISO, safeId } from '@/utils/date';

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

function createDemoData() {
  const today = getTodayISO();
  const now = new Date();
  const t1 = new Date(now.getTime() - 1000 * 60 * 48).toISOString();
  const t2 = new Date(now.getTime() - 1000 * 60 * 45).toISOString();

  const tasks: Task[] = [
    {
      id: 'task-1',
      title: 'Записаться к стоматологу',
      time: '10:00',
      assignee: 'wife',
      category: 'health',
      priority: 'high',
      status: 'pending',
      date: today,
    },
    {
      id: 'task-2',
      title: 'Полить цветы в гостиной',
      time: '18:30',
      assignee: 'husband',
      category: 'home',
      priority: 'low',
      status: 'pending',
      date: today,
    },
    {
      id: 'task-3',
      title: 'Оплатить интернет',
      time: '14:00',
      assignee: 'husband',
      category: 'finance',
      priority: 'medium',
      status: 'pending',
      date: today,
    },
    {
      id: 'task-4',
      title: 'Позвонить маме',
      time: '20:00',
      assignee: 'both',
      category: 'family',
      priority: 'medium',
      status: 'pending',
      date: today,
    },
    {
      id: 'task-5',
      title: 'Подготовить презентацию',
      time: '11:00',
      assignee: 'wife',
      category: 'work',
      priority: 'high',
      status: 'done',
      date: today,
    },
  ];

  const shopping: ShoppingItem[] = [
    {
      id: 'shop-1',
      name: 'Молоко 3.2%',
      quantity: '2 шт',
      addedBy: 'wife',
      bought: false,
      createdAt: t1,
    },
    {
      id: 'shop-2',
      name: 'Хлеб бородинский',
      quantity: '1 шт',
      addedBy: 'husband',
      bought: false,
      createdAt: t2,
    },
    {
      id: 'shop-3',
      name: 'Авокадо',
      quantity: '3 шт',
      addedBy: 'wife',
      bought: true,
      createdAt: t1,
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord-1',
      marketplace: 'wildberries',
      title: 'Платье летнее',
      status: 'ready',
      arrivalDate: addDaysISO(0),
      address: 'ул. Тверская, 15, ПВЗ #245',
      code: '284756193',
      qrData: 'WB-284756193',
      comment: 'Позвонить перед получением',
    },
    {
      id: 'ord-2',
      marketplace: 'ozon',
      title: 'Кофемашина DeLonghi',
      status: 'shipping',
      arrivalDate: addDaysISO(4),
      address: 'ул. Арбат, 42, Постамат #12',
      qrData: 'OZ-92837465',
    },
  ];

  const messages: ChatMessage[] = [
    {
      id: 'msg-1',
      senderId: 'wife',
      text: 'Любимый, не забудь забрать посылку с Wildberries ❤️',
      timestamp: t1,
    },
    {
      id: 'msg-2',
      senderId: 'husband',
      text: 'Конечно, заеду после работы!',
      timestamp: t2,
    },
  ];

  return { tasks, shopping, orders, messages };
}

const initialDemo = createDemoData();

interface StoreState {
  currentUser: MemberRole;
  husbandName: string;
  wifeName: string;
  coupleSubtitle: string;
  themePreference: ThemePreference;
  accent: AccentTheme;
  hapticsEnabled: boolean;
  remindersEnabled: boolean;

  tasks: Task[];
  shopping: ShoppingItem[];
  orders: Order[];
  messages: ChatMessage[];

  toast: ToastMessage | null;
  showToast: (text: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;

  setCurrentUser: (role: MemberRole) => void;
  updateProfile: (patch: { husbandName?: string; wifeName?: string; coupleSubtitle?: string }) => void;
  setThemePreference: (pref: ThemePreference) => void;
  setAccent: (accent: AccentTheme) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setRemindersEnabled: (enabled: boolean) => void;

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
  resetDemoData: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currentUser: 'husband',
      husbandName: 'Александр',
      wifeName: 'Анастасия',
      coupleSubtitle: 'Ваша семейная пара ❤️',
      themePreference: 'system',
      accent: 'rose',
      hapticsEnabled: true,
      remindersEnabled: true,

      tasks: initialDemo.tasks,
      shopping: initialDemo.shopping,
      orders: initialDemo.orders,
      messages: initialDemo.messages,

      toast: null,
      showToast: (text, actionLabel, onAction) => {
        set({
          toast: { id: safeId('toast'), text, actionLabel, onAction },
        });
      },
      dismissToast: () => set({ toast: null }),

      setCurrentUser: (role) => set({ currentUser: role }),
      updateProfile: (patch) =>
        set((state) => ({
          husbandName:
            patch.husbandName !== undefined ? patch.husbandName.trim() || state.husbandName : state.husbandName,
          wifeName: patch.wifeName !== undefined ? patch.wifeName.trim() || state.wifeName : state.wifeName,
          coupleSubtitle:
            patch.coupleSubtitle !== undefined
              ? patch.coupleSubtitle.trim() || 'Ваша семейная пара ❤️'
              : state.coupleSubtitle,
        })),
      setThemePreference: (themePreference) => set({ themePreference }),
      setAccent: (accent) => set({ accent }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status: t.status === 'done' ? 'pending' : 'done' } : t
          ),
        })),
      addTask: (task) =>
        set((state) => ({
          tasks: [{ ...task, id: safeId('task') }, ...state.tasks],
        })),
      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTask: (id) => {
        const found = get().tasks.find((t) => t.id === id);
        if (!found) return undefined;
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
        return found;
      },
      restoreTask: (task) =>
        set((state) => ({
          tasks: state.tasks.some((t) => t.id === task.id) ? state.tasks : [task, ...state.tasks],
        })),
      clearDoneTasks: () => {
        const count = get().tasks.filter((t) => t.status === 'done').length;
        set((state) => ({ tasks: state.tasks.filter((t) => t.status !== 'done') }));
        return count;
      },

      toggleShopping: (id) =>
        set((state) => ({
          shopping: state.shopping.map((s) => (s.id === id ? { ...s, bought: !s.bought } : s)),
        })),
      addShopping: (name, quantity) =>
        set((state) => ({
          shopping: [
            {
              id: safeId('shop'),
              name: name.trim(),
              quantity: quantity?.trim() || undefined,
              addedBy: state.currentUser,
              bought: false,
              createdAt: new Date().toISOString(),
            },
            ...state.shopping,
          ],
        })),
      deleteShopping: (id) => {
        const found = get().shopping.find((s) => s.id === id);
        if (!found) return undefined;
        set((state) => ({ shopping: state.shopping.filter((s) => s.id !== id) }));
        return found;
      },
      restoreShopping: (item) =>
        set((state) => ({
          shopping: state.shopping.some((s) => s.id === item.id) ? state.shopping : [item, ...state.shopping],
        })),
      clearBoughtShopping: () => {
        const count = get().shopping.filter((s) => s.bought).length;
        set((state) => ({ shopping: state.shopping.filter((s) => !s.bought) }));
        return count;
      },

      addOrder: (order) => {
        const id = safeId('ord');
        const qr = order.qrData.trim() || order.code?.trim() || `${order.marketplace.toUpperCase()}-${Date.now().toString().slice(-6)}`;
        set((state) => ({
          orders: [{ ...order, id, qrData: qr }, ...state.orders],
        }));
        return id;
      },
      updateOrder: (id, patch) =>
        set((state) => ({
          orders: state.orders.map((o) => {
            if (o.id !== id) return o;
            const merged = { ...o, ...patch };
            if (!merged.qrData.trim()) {
              merged.qrData = merged.code?.trim() || merged.id;
            }
            return merged;
          }),
        })),
      setOrderStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
      markOrderPicked: (id) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status: 'picked' } : o)),
        })),
      deleteOrder: (id) => {
        const found = get().orders.find((o) => o.id === id);
        if (!found) return undefined;
        set((state) => ({ orders: state.orders.filter((o) => o.id !== id) }));
        return found;
      },
      restoreOrder: (order) =>
        set((state) => ({
          orders: state.orders.some((o) => o.id === order.id) ? state.orders : [order, ...state.orders],
        })),

      addMessage: (text) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              id: safeId('msg'),
              senderId: state.currentUser,
              text: text.trim(),
              timestamp: new Date().toISOString(),
            },
          ],
        })),
      deleteMessage: (id) =>
        set((state) => ({ messages: state.messages.filter((m) => m.id !== id) })),
      toggleReaction: (messageId, emoji) =>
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
        })),

      exportBackup: () => {
        const s = get();
        return {
          version: 2,
          exportedAt: new Date().toISOString(),
          currentUser: s.currentUser,
          husbandName: s.husbandName,
          wifeName: s.wifeName,
          coupleSubtitle: s.coupleSubtitle,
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
          currentUser: data.currentUser === 'wife' || data.currentUser === 'husband' ? data.currentUser : state.currentUser,
          husbandName: typeof data.husbandName === 'string' && data.husbandName.trim() ? data.husbandName.trim() : state.husbandName,
          wifeName: typeof data.wifeName === 'string' && data.wifeName.trim() ? data.wifeName.trim() : state.wifeName,
          coupleSubtitle:
            typeof data.coupleSubtitle === 'string' && data.coupleSubtitle.trim()
              ? data.coupleSubtitle.trim()
              : state.coupleSubtitle,
          themePreference:
            data.themePreference === 'light' || data.themePreference === 'dark' || data.themePreference === 'system'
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
        return { ok: true };
      },

      resetDemoData: () => {
        const fresh = createDemoData();
        set({
          tasks: fresh.tasks,
          shopping: fresh.shopping,
          orders: fresh.orders,
          messages: fresh.messages,
        });
      },
    }),
    {
      name: 'love-home-storage-v2',
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        husbandName: state.husbandName,
        wifeName: state.wifeName,
        coupleSubtitle: state.coupleSubtitle,
        themePreference: state.themePreference,
        accent: state.accent,
        hapticsEnabled: state.hapticsEnabled,
        remindersEnabled: state.remindersEnabled,
        tasks: state.tasks,
        shopping: state.shopping,
        orders: state.orders,
        messages: state.messages,
      }),
    }
  )
);
