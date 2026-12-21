export type MemberRole = 'husband' | 'wife';
export type TaskAssignee = MemberRole | 'both';
export type TaskStatus = 'pending' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'home' | 'work' | 'health' | 'family' | 'shopping' | 'finance';

export interface Task {
  id: string;
  title: string;
  time?: string;
  assignee: TaskAssignee;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  date: string;
  note?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: string;
  addedBy: MemberRole;
  bought: boolean;
  createdAt: string;
}

export type Marketplace = 'wildberries' | 'ozon' | 'yandex' | 'cdek';
export type OrderStatus = 'shipping' | 'arrived' | 'ready' | 'picked';

export interface Order {
  id: string;
  marketplace: Marketplace;
  title: string;
  status: OrderStatus;
  arrivalDate: string;
  address: string;
  code?: string;
  qrData: string;
  comment?: string;
}

export interface ChatMessage {
  id: string;
  senderId: MemberRole;
  text: string;
  timestamp: string;
  reactions?: string[];
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type AccentTheme = 'rose' | 'champagne' | 'sage';

export interface ToastMessage {
  id: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  currentUser: MemberRole;
  husbandName: string;
  wifeName: string;
  coupleSubtitle: string;
  husbandTelegramId?: string;
  wifeTelegramId?: string;
  restrictByTelegramId?: boolean;
  themePreference: ThemePreference;
  accent: AccentTheme;
  tasks: Task[];
  shopping: ShoppingItem[];
  orders: Order[];
  messages: ChatMessage[];
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';
