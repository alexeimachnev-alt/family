import { useRef, useState, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { useTelegram } from '@/hooks/useTelegram';
import { Card } from '@/design-system/components/Card';
import { Badge } from '@/design-system/components/Badge';
import { BottomSheet } from '@/design-system/components/BottomSheet';
import { Button } from '@/design-system/components/Button';
import { Input, TextArea } from '@/design-system/components/Input';
import { ACCENT_PRESETS } from '@/design-system/tokens';
import { FAMILY_CONFIG, normalizeTelegramId } from '@/config/family';
import { sendPartnerNotification } from '@/services/notify';
import { safeInitial } from '@/utils/date';
import {
  IconBell,
  IconChevronRight,
  IconCopy,
  IconDownload,
  IconHeart,
  IconMoon,
  IconSend,
  IconRefresh,
  IconSliders,
  IconSparkles,
  IconSun,
  IconTrash,
  IconUpload,
  IconUsers,
} from '@/components/icons';
import type { ThemePreference } from '@/types';

export function Profile() {
  const navigate = useNavigate();
  const { haptic, user: tgUser } = useTelegram();

  const currentUser = useStore((s) => s.currentUser);
  const setCurrentUser = useStore((s) => s.setCurrentUser);
  const husbandName = useStore((s) => s.husbandName);
  const wifeName = useStore((s) => s.wifeName);
  const coupleSubtitle = useStore((s) => s.coupleSubtitle);
  const updateProfile = useStore((s) => s.updateProfile);
  const husbandTelegramId = useStore((s) => s.husbandTelegramId);
  const wifeTelegramId = useStore((s) => s.wifeTelegramId);
  const setTelegramIds = useStore((s) => s.setTelegramIds);
  const restrictByTelegramId = useStore((s) => s.restrictByTelegramId);
  const setRestrictByTelegramId = useStore((s) => s.setRestrictByTelegramId);
  const themePreference = useStore((s) => s.themePreference);
  const setThemePreference = useStore((s) => s.setThemePreference);
  const accent = useStore((s) => s.accent);
  const setAccent = useStore((s) => s.setAccent);
  const hapticsEnabled = useStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useStore((s) => s.setHapticsEnabled);
  const remindersEnabled = useStore((s) => s.remindersEnabled);
  const setRemindersEnabled = useStore((s) => s.setRemindersEnabled);
  const pushNotificationsEnabled = useStore((s) => s.pushNotificationsEnabled);
  const setPushNotificationsEnabled = useStore((s) => s.setPushNotificationsEnabled);
  const tasks = useStore((s) => s.tasks);
  const shopping = useStore((s) => s.shopping);
  const exportBackup = useStore((s) => s.exportBackup);
  const importBackup = useStore((s) => s.importBackup);
  const clearAllData = useStore((s) => s.clearAllData);
  const syncStatus = useStore((s) => s.syncStatus);
  const syncError = useStore((s) => s.syncError);
  const lastSyncedAt = useStore((s) => s.lastSyncedAt);
  const syncWithCloud = useStore((s) => s.syncWithCloud);
  const showToast = useStore((s) => s.showToast);

  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [tgSheetOpen, setTgSheetOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const [draftHusband, setDraftHusband] = useState(husbandName);
  const [draftWife, setDraftWife] = useState(wifeName);
  const [draftSubtitle, setDraftSubtitle] = useState(coupleSubtitle);
  const [draftHusbandTgId, setDraftHusbandTgId] = useState(husbandTelegramId);
  const [draftWifeTgId, setDraftWifeTgId] = useState(wifeTelegramId);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [testingPush, setTestingPush] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const boughtItems = shopping.filter((s) => s.bought).length;

  const detectedTgId = normalizeTelegramId(tgUser?.id);
  const effectiveHusbandId = husbandTelegramId || normalizeTelegramId(FAMILY_CONFIG.husbandTelegramId);
  const effectiveWifeId = wifeTelegramId || normalizeTelegramId(FAMILY_CONFIG.wifeTelegramId);
  const matchedRole =
    detectedTgId && detectedTgId === effectiveHusbandId
      ? 'husband'
      : detectedTgId && detectedTgId === effectiveWifeId
        ? 'wife'
        : null;

  const openPersonalize = () => {
    setDraftHusband(husbandName);
    setDraftWife(wifeName);
    setDraftSubtitle(coupleSubtitle);
    setPersonalizeOpen(true);
  };

  const openTgSheet = () => {
    setDraftHusbandTgId(effectiveHusbandId);
    setDraftWifeTgId(effectiveWifeId);
    setTgSheetOpen(true);
  };

  const savePersonalize = () => {
    updateProfile({
      husbandName: draftHusband,
      wifeName: draftWife,
      coupleSubtitle: draftSubtitle,
    });
    haptic('success');
    showToast('Профиль сохранён');
    setPersonalizeOpen(false);
  };

  const saveTelegramIds = () => {
    const cleanH = normalizeTelegramId(draftHusbandTgId);
    const cleanW = normalizeTelegramId(draftWifeTgId);
    setTelegramIds({ husbandTelegramId: cleanH, wifeTelegramId: cleanW });
    if (!cleanH && !cleanW && restrictByTelegramId) {
      setRestrictByTelegramId(false);
    }
    haptic('success');
    showToast('Telegram ID сохранены');
    setTgSheetOpen(false);
  };

  const bindCurrentIdTo = (role: 'husband' | 'wife') => {
    if (!detectedTgId) return;
    if (role === 'husband') {
      setTelegramIds({ husbandTelegramId: detectedTgId });
      setCurrentUser('husband');
      showToast(`ID ${detectedTgId} привязан к ${husbandName}`);
    } else {
      setTelegramIds({ wifeTelegramId: detectedTgId });
      setCurrentUser('wife');
      showToast(`ID ${detectedTgId} привязан к ${wifeName}`);
    }
    haptic('success');
  };

  const copyMyTgId = async () => {
    if (!detectedTgId) return;
    try {
      await navigator.clipboard.writeText(detectedTgId);
      haptic('success');
      showToast(`Скопировано: ${detectedTgId}`);
    } catch {
      showToast(`Ваш ID: ${detectedTgId}`);
    }
  };

  const handleExport = async () => {
    const json = JSON.stringify(exportBackup(), null, 2);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'love-home-backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      haptic('success');
      showToast('Копия скачана');
    } catch {
      try {
        await navigator.clipboard.writeText(json);
        haptic('success');
        showToast('Копия скопирована в буфер');
      } catch {
        showToast('Не удалось экспортировать');
      }
    }
  };

  const handleCopyBackup = async () => {
    const json = JSON.stringify(exportBackup());
    try {
      await navigator.clipboard.writeText(json);
      haptic('success');
      showToast('JSON-копия скопирована');
    } catch {
      showToast('Скопировать не удалось');
    }
  };

  const applyImportJson = (rawText: string) => {
    setImportError('');
    try {
      const parsed = JSON.parse(rawText);
      const res = importBackup(parsed);
      if (res.ok) {
        haptic('success');
        showToast('Данные восстановлены');
        setImportText('');
        setImportOpen(false);
      } else {
        setImportError(res.error ?? 'Ошибка импорта');
      }
    } catch {
      setImportError('Некорректный JSON');
    }
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const themeOptions: Array<{ id: ThemePreference; label: string; icon: typeof IconSun }> = [
    { id: 'light', label: 'Светлая', icon: IconSun },
    { id: 'dark', label: 'Тёмная', icon: IconMoon },
    { id: 'system', label: 'Авто', icon: IconSliders },
  ];

  return (
    <div
      className="px-5"
      style={{ paddingTop: 'calc(16px + var(--safe-top))' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center mb-6 pt-2"
      >
        <div className="relative mb-4">
          <div className="flex -space-x-4">
            <div className="w-20 h-20 rounded-full accent-gradient flex items-center justify-center text-[28px] font-bold text-white border-4 border-canvas shadow-soft">
              {safeInitial(husbandName)}
            </div>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#EEE8DF] to-[#D6C1A1] flex items-center justify-center text-[28px] font-bold text-white border-4 border-canvas shadow-soft">
              {safeInitial(wifeName)}
            </div>
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-surface border border-line flex items-center justify-center shadow-soft">
            <IconHeart className="w-4 h-4 text-accent" />
          </div>
        </div>
        <h1 className="text-[22px] font-bold font-display text-ink-primary">
          {husbandName} & {wifeName}
        </h1>
        <p className="text-[13px] text-ink-muted mt-1">{coupleSubtitle}</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {[
          { label: 'Дел', value: tasks.length, color: 'text-accent', path: '/tasks' },
          { label: 'Выполнено', value: doneTasks, color: 'text-[#C2A47C]', path: '/tasks' },
          { label: 'Покупок', value: boughtItems, color: 'text-accent-text', path: '/shopping' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i }}
          >
            <Card
              padding="md"
              hover
              onClick={() => navigate(stat.path)}
              className="text-center"
            >
              <p className={`text-[24px] font-bold font-display ${stat.color}`}>{stat.value}</p>
              <p className="text-[11px] text-ink-muted font-medium mt-0.5">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card padding="md" className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
            Кто сейчас в приложении
          </p>
          {matchedRole && (
            <Badge color="green" dot>
              По Telegram ID
            </Badge>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { role: 'husband' as const, name: husbandName },
            { role: 'wife' as const, name: wifeName },
          ].map((m) => (
            <button
              key={m.role}
              type="button"
              onClick={() => {
                setCurrentUser(m.role);
                haptic('selection');
              }}
              className={`h-11 px-3 rounded-2xl text-[14px] font-medium flex items-center justify-center gap-2 border transition-colors ${
                currentUser === m.role
                  ? 'bg-accent-soft text-accent-text border-accent/40'
                  : 'bg-surface-muted/60 text-ink-secondary border-transparent'
              }`}
            >
              <span className="w-6 h-6 rounded-full accent-gradient text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {safeInitial(m.name)}
              </span>
              <span className="truncate">{m.name}</span>
            </button>
          ))}
        </div>
      </Card>


      <Card padding="md" className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
            Облачная синхронизация
          </p>
          <Badge
            color={
              syncStatus === 'synced'
                ? 'green'
                : syncStatus === 'error'
                  ? 'red'
                  : 'champagne'
            }
            dot
          >
            {syncStatus === 'synced'
              ? 'Подключено'
              : syncStatus === 'error'
                ? 'Ошибка'
                : 'Обновление...'}
          </Badge>
        </div>
        <p className="text-[12px] text-ink-muted px-1 mb-3 leading-snug">
          {syncError
            ? syncError
            : lastSyncedAt
              ? `Обновлено в ${new Date(lastSyncedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} · данные общие для обоих телефонов`
              : 'Дела, покупки, заказы и чат автоматически синхронизируются между вами.'}
        </p>
        <Button
          variant="soft"
          size="sm"
          fullWidth
          icon={<IconRefresh className="w-4 h-4" />}
          onClick={() => {
            haptic('light');
            void syncWithCloud(false);
            showToast('Синхронизируем...');
          }}
        >
          Обновить сейчас
        </Button>
      </Card>

      <Card padding="md" className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-3 px-1">
          <div className="flex items-center gap-1.5">
            <IconUsers className="w-4 h-4 text-accent" />
            <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted">
              Привязка Telegram ID
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              haptic('light');
              openTgSheet();
            }}
            className="text-[12px] font-medium text-accent-text"
          >
            Настроить
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-surface-muted/70 mb-3">
          {detectedTgId ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-ink-muted">Ваш Telegram ID</p>
                <p className="text-[15px] font-mono font-semibold text-ink-primary truncate">
                  {detectedTgId}
                  {tgUser?.username ? ` · @${tgUser.username}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={copyMyTgId}
                aria-label="Скопировать Telegram ID"
                className="h-8 px-2.5 rounded-xl bg-surface border border-line text-[12px] font-medium text-ink-secondary flex items-center gap-1 flex-shrink-0"
              >
                <IconCopy className="w-3.5 h-3.5" />
                <span>Копировать</span>
              </button>
            </div>
          ) : (
            <p className="text-[12px] text-ink-muted leading-snug">
              Откройте приложение внутри Telegram, чтобы увидеть ваш ID и привязать его в одно нажатие.
            </p>
          )}
        </div>

        <div className="space-y-2 text-[13px]">
          <div className="flex items-center justify-between px-1">
            <span className="text-ink-secondary">{husbandName}</span>
            <span className="font-mono text-[12px] text-ink-muted">
              {effectiveHusbandId || 'не привязан'}
            </span>
          </div>
          <div className="flex items-center justify-between px-1">
            <span className="text-ink-secondary">{wifeName}</span>
            <span className="font-mono text-[12px] text-ink-muted">
              {effectiveWifeId || 'не привязан'}
            </span>
          </div>
        </div>

        {detectedTgId && !matchedRole && (
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-line">
            <button
              type="button"
              onClick={() => bindCurrentIdTo('husband')}
              className="h-9 px-2.5 rounded-xl bg-accent-soft text-accent-text text-[12px] font-semibold truncate"
            >
              Я {husbandName}
            </button>
            <button
              type="button"
              onClick={() => bindCurrentIdTo('wife')}
              className="h-9 px-2.5 rounded-xl bg-accent-soft text-accent-text text-[12px] font-semibold truncate"
            >
              Я {wifeName}
            </button>
          </div>
        )}
      </Card>

      <Card padding="md" className="mb-4">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-ink-muted mb-2.5 px-1">
          Оформление
        </p>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setThemePreference(opt.id);
                  haptic('selection');
                }}
                className={`h-10 px-2 rounded-2xl text-[12px] font-medium flex items-center justify-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-accent-soft text-accent-text border-accent/40'
                    : 'bg-surface-muted/60 text-ink-secondary border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card padding="none" className="mb-4 overflow-hidden">
        <button
          type="button"
          onClick={() => {
            haptic('light');
            setNotifyOpen(true);
          }}
          className="flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-canvas-soft transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-surface-muted flex items-center justify-center">
            <IconBell className="w-4 h-4 text-ink-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-medium text-ink-primary">Уведомления и отклик</p>
            <p className="text-[12px] text-ink-muted">Push в Telegram, точки и вибрация</p>
          </div>
          <IconChevronRight className="w-4 h-4 text-ink-muted" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptic('light');
            openPersonalize();
          }}
          className="flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-canvas-soft transition-colors border-t border-line"
        >
          <div className="w-9 h-9 rounded-xl bg-surface-muted flex items-center justify-center">
            <IconSparkles className="w-4 h-4 text-ink-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-medium text-ink-primary">Персонализация</p>
            <p className="text-[12px] text-ink-muted">Имена пары, подпись и цвет акцента</p>
          </div>
          <IconChevronRight className="w-4 h-4 text-ink-muted" />
        </button>
      </Card>

      <Card padding="none" className="mb-5 overflow-hidden">
        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-canvas-soft transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-surface-muted flex items-center justify-center">
            <IconDownload className="w-4 h-4 text-ink-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-medium text-ink-primary">Экспорт резервной копии</p>
            <p className="text-[12px] text-ink-muted">Сохранить все списки и заказы в JSON</p>
          </div>
          <IconChevronRight className="w-4 h-4 text-ink-muted" />
        </button>

        <button
          type="button"
          onClick={() => {
            setImportError('');
            setImportOpen(true);
          }}
          className="flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-canvas-soft transition-colors border-t border-line"
        >
          <div className="w-9 h-9 rounded-xl bg-surface-muted flex items-center justify-center">
            <IconUpload className="w-4 h-4 text-ink-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-medium text-ink-primary">Импорт копии</p>
            <p className="text-[12px] text-ink-muted">Перенести данные на другой телефон</p>
          </div>
          <IconChevronRight className="w-4 h-4 text-ink-muted" />
        </button>

        <button
          type="button"
          onClick={() => setClearOpen(true)}
          className="flex items-center gap-3 w-full px-4 py-3.5 text-left hover:bg-canvas-soft transition-colors border-t border-line"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F8E2E2] dark:bg-[#E06C6C]/20 flex items-center justify-center">
            <IconTrash className="w-4 h-4 text-[#B84C4C] dark:text-[#F0AAAA]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-medium text-[#B84C4C] dark:text-[#F0AAAA]">
              Очистить все данные
            </p>
          </div>
        </button>
      </Card>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="text-center py-4"
      >
        <p className="text-[14px] font-semibold text-gradient mb-1">LOVE HOME</p>
        <p className="text-[12px] text-ink-muted">Общая синхронизация · Firebase Firestore</p>
        <p className="text-[11px] text-ink-muted/80 mt-1">
          Версия 2.3 · {husbandName} & {wifeName}
        </p>
      </motion.div>

      <BottomSheet
        open={tgSheetOpen}
        onClose={() => setTgSheetOpen(false)}
        title="Привязка Telegram ID"
      >
        <div className="space-y-4 pb-2">
          <Input
            label={`Telegram ID — ${husbandName}`}
            inputMode="numeric"
            placeholder="Например, 123456789"
            value={draftHusbandTgId}
            onChange={(e) => setDraftHusbandTgId(e.target.value.replace(/[^0-9]/g, ''))}
          />
          <Input
            label={`Telegram ID — ${wifeName}`}
            inputMode="numeric"
            placeholder="Например, 987654321"
            value={draftWifeTgId}
            onChange={(e) => setDraftWifeTgId(e.target.value.replace(/[^0-9]/g, ''))}
          />
          <button
            type="button"
            disabled={!draftHusbandTgId && !draftWifeTgId}
            onClick={() => {
              setRestrictByTelegramId(!restrictByTelegramId);
              haptic('selection');
            }}
            className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-surface border border-line text-left disabled:opacity-50"
          >
            <div>
              <p className="text-[14px] font-semibold text-ink-primary">Вход только по привязанным ID</p>
              <p className="text-[12px] text-ink-muted">
                Блокировать доступ в Telegram для чужих аккаунтов
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center flex-shrink-0 transition-colors ${
                restrictByTelegramId ? 'bg-accent justify-end' : 'bg-surface-muted justify-start'
              }`}
            >
              <motion.span layout className="w-5 h-5 rounded-full bg-white shadow-card block" />
            </span>
          </button>
          <p className="text-[12px] text-ink-muted leading-snug px-1">
            Чтобы ID автоматически подтягивались на всех устройствах, их также можно вписать в файл{' '}
            <code className="font-mono text-ink-secondary">src/config/family.ts</code>.
          </p>
          <Button onClick={saveTelegramIds} variant="rose" fullWidth size="lg">
            Сохранить ID
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={personalizeOpen}
        onClose={() => setPersonalizeOpen(false)}
        title="Персонализация"
      >
        <div className="space-y-4 pb-2">
          <Input
            label="Имя партнёра 1"
            value={draftHusband}
            onChange={(e) => setDraftHusband(e.target.value)}
            placeholder="Алексей"
          />
          <Input
            label="Имя партнёра 2"
            value={draftWife}
            onChange={(e) => setDraftWife(e.target.value)}
            placeholder="Екатерина"
          />
          <Input
            label="Подпись пары"
            value={draftSubtitle}
            onChange={(e) => setDraftSubtitle(e.target.value)}
            placeholder="Алексей и Екатерина ❤️"
          />
          <div>
            <label className="block text-[13px] font-medium text-ink-secondary mb-2 ml-1">
              Оттенок акцента
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setAccent(p.id);
                    haptic('selection');
                  }}
                  className={`p-2.5 rounded-2xl border text-center transition-colors ${
                    accent === p.id
                      ? 'bg-accent-soft border-accent/50 text-accent-text'
                      : 'bg-surface border-line text-ink-secondary'
                  }`}
                >
                  <span
                    className="block w-8 h-8 rounded-full mx-auto mb-1.5 shadow-card"
                    style={{
                      background: `linear-gradient(135deg, ${p.swatch} 0%, ${p.secondary} 100%)`,
                    }}
                  />
                  <span className="text-[11px] font-medium leading-tight block">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
          <Button onClick={savePersonalize} variant="rose" fullWidth size="lg">
            Сохранить
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={notifyOpen}
        onClose={() => setNotifyOpen(false)}
        title="Уведомления и отклик"
      >
        <div className="space-y-3 pb-2">
          <button
            type="button"
            onClick={() => {
              const next = !pushNotificationsEnabled;
              setPushNotificationsEnabled(next);
              haptic('selection');
            }}
            className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-surface border border-line text-left"
          >
            <div>
              <p className="text-[14px] font-semibold text-ink-primary">Push-уведомления в Telegram</p>
              <p className="text-[12px] text-ink-muted">
                Отправлять партнёру сообщение от бота о новых делах, покупках, заказах и чате
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center flex-shrink-0 transition-colors ${
                pushNotificationsEnabled ? 'bg-accent justify-end' : 'bg-surface-muted justify-start'
              }`}
            >
              <motion.span layout className="w-5 h-5 rounded-full bg-white shadow-card block" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRemindersEnabled(!remindersEnabled);
              haptic('selection');
            }}
            className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-surface border border-line text-left"
          >
            <div>
              <p className="text-[14px] font-semibold text-ink-primary">Точки-напоминания</p>
              <p className="text-[12px] text-ink-muted">
                Подсвечивать важные дела и заказы, готовые к выдаче
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center flex-shrink-0 transition-colors ${
                remindersEnabled ? 'bg-accent justify-end' : 'bg-surface-muted justify-start'
              }`}
            >
              <motion.span layout className="w-5 h-5 rounded-full bg-white shadow-card block" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !hapticsEnabled;
              setHapticsEnabled(next);
              if (next) haptic('success');
            }}
            className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-surface border border-line text-left"
          >
            <div>
              <p className="text-[14px] font-semibold text-ink-primary">Виброотклик Telegram</p>
              <p className="text-[12px] text-ink-muted">
                Лёгкий тактильный отклик при нажатиях и отметках
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center flex-shrink-0 transition-colors ${
                hapticsEnabled ? 'bg-accent justify-end' : 'bg-surface-muted justify-start'
              }`}
            >
              <motion.span layout className="w-5 h-5 rounded-full bg-white shadow-card block" />
            </span>
          </button>

          <div className="pt-1">
            <Button
              variant="rose"
              fullWidth
              size="md"
              disabled={testingPush}
              icon={<IconSend className="w-4 h-4" />}
              onClick={async () => {
                setTestingPush(true);
                const partnerName = currentUser === 'husband' ? wifeName : husbandName;
                const res = await sendPartnerNotification({
                  from: currentUser,
                  type: 'chat',
                  title: 'Тестовое уведомление LOVE HOME ❤️',
                  details: 'Уведомления работают!',
                });
                setTestingPush(false);
                if (res.ok) {
                  haptic('success');
                  showToast(`Отправлено: ${partnerName}`);
                } else {
                  haptic('error');
                  showToast(res.error || 'Не удалось отправить');
                }
              }}
            >
              {testingPush ? 'Отправляем...' : `Тест уведомления (${currentUser === 'husband' ? wifeName : husbandName})`}
            </Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Импорт резервной копии"
      >
        <div className="space-y-4 pb-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFilePick}
          />
          <Button
            variant="soft"
            fullWidth
            icon={<IconUpload className="w-4 h-4" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Выбрать JSON-файл
          </Button>
          <Button variant="secondary" fullWidth onClick={handleCopyBackup}>
            Скопировать текущую копию в буфер
          </Button>
          <TextArea
            label="Или вставьте JSON-текст"
            placeholder='{"version": 3, ...}'
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value);
              setImportError('');
            }}
            error={importError || undefined}
            rows={4}
          />
          <Button
            variant="rose"
            fullWidth
            size="lg"
            disabled={!importText.trim()}
            onClick={() => applyImportJson(importText)}
          >
            Восстановить данные
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Очистить все данные?"
      >
        <div className="space-y-4 pb-2">
          <p className="text-[14px] text-ink-secondary leading-relaxed">
            Все дела, покупки, заказы и сообщения на этом устройстве будут удалены. Имена, Telegram ID и выбранная тема сохранятся.
          </p>
          <div className="space-y-2">
            <Button
              variant="danger"
              fullWidth
              size="lg"
              onClick={() => {
                clearAllData();
                haptic('warning');
                showToast('Все данные очищены');
                setClearOpen(false);
              }}
            >
              Да, очистить
            </Button>
            <Button variant="secondary" fullWidth size="md" onClick={() => setClearOpen(false)}>
              Отмена
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
