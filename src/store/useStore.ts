import { create } from 'zustand';
import type { Task, ShoppingItem, Order, ChatMessage, TaskStatus } from '@/types';
interface Store {
  currentUser: 'husband' | 'wife'; husbandName: string; wifeName: string;
  tasks: Task[]; toggleTask: (id: string) => void; addTask: (task: Omit<Task, 'id'>) => void;
  shopping: ShoppingItem[]; toggleShopping: (id: string) => void; addShopping: (name: string, quantity?: string) => void;
  orders: Order[]; markOrderPicked: (id: string) => void;
  messages: ChatMessage[]; addMessage: (text: string) => void;
  setTheme: (theme: 'light' | 'dark') => void; theme: 'light' | 'dark';
}
const today = new Date().toISOString().split('T')[0];
export const useStore = create<Store>((set) => ({
  currentUser: 'husband', husbandName: 'Александр', wifeName: 'Анастасия', theme: 'light',
  tasks: [
    { id: '1', title: 'Записаться к стоматологу', time: '10:00', assignee: 'wife', category: 'health', priority: 'high', status: 'pending', date: today },
    { id: '2', title: 'Полить цветы в гостиной', time: '18:30', assignee: 'husband', category: 'home', priority: 'low', status: 'pending', date: today },
    { id: '3', title: 'Оплатить интернет', time: '14:00', assignee: 'husband', category: 'finance', priority: 'medium', status: 'pending', date: today },
    { id: '4', title: 'Позвонить маме', time: '20:00', assignee: 'both', category: 'family', priority: 'medium', status: 'pending', date: today },
    { id: '5', title: 'Подготовить презентацию', time: '11:00', assignee: 'wife', category: 'work', priority: 'high', status: 'done', date: today },
  ],
  toggleTask: (id) => set((state) => ({ tasks: state.tasks.map((t) => t.id === id ? { ...t, status: (t.status === 'done' ? 'pending' : 'done') as TaskStatus } : t) })),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, { ...task, id: String(Date.now()) }] })),
  shopping: [
    { id: '1', name: 'Молоко 3.2%', quantity: '2 шт', addedBy: 'wife', bought: false, createdAt: new Date().toISOString() },
    { id: '2', name: 'Хлеб бородинский', quantity: '1 шт', addedBy: 'husband', bought: false, createdAt: new Date().toISOString() },
    { id: '3', name: 'Авокадо', quantity: '3 шт', addedBy: 'wife', bought: true, createdAt: new Date().toISOString() },
  ],
  toggleShopping: (id) => set((state) => ({ shopping: state.shopping.map((s) => s.id === id ? { ...s, bought: !s.bought } : s) })),
  addShopping: (name, quantity) => set((state) => ({ shopping: [{ id: String(Date.now()), name, quantity, addedBy: state.currentUser, bought: false, createdAt: new Date().toISOString() }, ...state.shopping] })),
  orders: [
    { id: '1', marketplace: 'wildberries', title: 'Платье летнее', status: 'ready', arrivalDate: '2026-12-22', address: 'ул. Тверская, 15, ПВЗ #245', code: '284756193', qrData: 'WB-284756193', comment: 'Позвонить перед получением' },
    { id: '2', marketplace: 'ozon', title: 'Кофемашина DeLonghi', status: 'shipping', arrivalDate: '2026-12-25', address: 'ул. Арбат, 42, Постамат #12', qrData: 'OZ-92837465' },
  ],
  markOrderPicked: (id) => set((state) => ({ orders: state.orders.map((o) => o.id === id ? { ...o, status: 'picked' as const } : o) })),
  messages: [
    { id: '1', senderId: 'wife', text: 'Любимый, не забудь забрать посылку с Wildberries ❤️', timestamp: '2026-12-21T10:24:00' },
    { id: '2', senderId: 'husband', text: 'Конечно, заеду после работы!', timestamp: '2026-12-21T10:26:00' },
  ],
  addMessage: (text) => set((state) => ({ messages: [...state.messages, { id: String(Date.now()), senderId: state.currentUser, text, timestamp: new Date().toISOString() }] })),
  setTheme: (theme) => set({ theme }),
}));