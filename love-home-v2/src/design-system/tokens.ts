import type { AccentTheme, Marketplace, OrderStatus, TaskCategory, TaskPriority } from '@/types';

export const CATEGORY_META: Record<
  TaskCategory,
  { label: string; chipClass: string }
> = {
  home: {
    label: 'Дом',
    chipClass: 'bg-[#F2DDE2] text-[#B87A84] dark:bg-[#DDA8B2]/20 dark:text-[#E9BEC6]',
  },
  work: {
    label: 'Работа',
    chipClass: 'bg-[#E8E6F2] text-[#726FB2] dark:bg-[#8A88CC]/22 dark:text-[#C5C3EE]',
  },
  health: {
    label: 'Здоровье',
    chipClass: 'bg-[#DDEEE2] text-[#579667] dark:bg-[#6BA87A]/22 dark:text-[#A8D7B4]',
  },
  family: {
    label: 'Семья',
    chipClass: 'bg-[#F2E8DD] text-[#A78058] dark:bg-[#D6C1A1]/20 dark:text-[#E5D1B3]',
  },
  shopping: {
    label: 'Покупки',
    chipClass: 'bg-[#DDE8F2] text-[#587BA8] dark:bg-[#6B8AB8]/22 dark:text-[#AFC8E8]',
  },
  finance: {
    label: 'Финансы',
    chipClass: 'bg-[#F2F0DD] text-[#948B50] dark:bg-[#B8AD6B]/22 dark:text-[#DDD59B]',
  },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; dot: string }> = {
  low: { label: 'Низкий', dot: '#B8B4AE' },
  medium: { label: 'Средний', dot: '#D6C1A1' },
  high: { label: 'Высокий', dot: '#C88A94' },
};

export const MARKETPLACE_META: Record<
  Marketplace,
  {
    name: string;
    short: string;
    color: string;
    fgOnColor: string;
    tileClass: string;
    iconClass: string;
  }
> = {
  wildberries: {
    name: 'Wildberries',
    short: 'WB',
    color: '#A020F0',
    fgOnColor: '#FFFFFF',
    tileClass: 'bg-[#F3E8FF] dark:bg-[#A020F0]/22',
    iconClass: 'text-[#A020F0] dark:text-[#CF93FF]',
  },
  ozon: {
    name: 'Ozon',
    short: 'O',
    color: '#005BFF',
    fgOnColor: '#FFFFFF',
    tileClass: 'bg-[#E8F0FF] dark:bg-[#005BFF]/24',
    iconClass: 'text-[#005BFF] dark:text-[#78A8FF]',
  },
  yandex: {
    name: 'Яндекс Маркет',
    short: 'Я',
    color: '#FFCC00',
    fgOnColor: '#1F1F1F',
    tileClass: 'bg-[#FFF6CC] dark:bg-[#FFCC00]/22',
    iconClass: 'text-[#B88D00] dark:text-[#FFD84D]',
  },
  cdek: {
    name: 'СДЭК',
    short: 'C',
    color: '#00B33C',
    fgOnColor: '#FFFFFF',
    tileClass: 'bg-[#E6F7EC] dark:bg-[#00B33C]/22',
    iconClass: 'text-[#00B33C] dark:text-[#6EE095]',
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badge: 'blue' | 'champagne' | 'rose' | 'green'; rank: number }
> = {
  ready: { label: 'Готов к выдаче', badge: 'rose', rank: 0 },
  arrived: { label: 'Прибыл', badge: 'champagne', rank: 1 },
  shipping: { label: 'В пути', badge: 'blue', rank: 2 },
  picked: { label: 'Получен', badge: 'green', rank: 3 },
};

export const ACCENT_PRESETS: Array<{
  id: AccentTheme;
  label: string;
  swatch: string;
  secondary: string;
}> = [
  { id: 'rose', label: 'Пыльная роза', swatch: '#DDA8B2', secondary: '#D6C1A1' },
  { id: 'champagne', label: 'Шампань', swatch: '#CFB48B', secondary: '#DDA8B2' },
  { id: 'sage', label: 'Шалфей', swatch: '#8EB29B', secondary: '#D6C1A1' },
];
