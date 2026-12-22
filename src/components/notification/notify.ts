import { createApp, reactive, type App } from 'vue';
import type { NotificationOptions } from '../../types';
import FNotificationContainer from './FNotificationContainer.vue';

export interface NotificationRecord {
  id: number;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warn' | 'error';
  closable: boolean;
}

export const notificationList = reactive<NotificationRecord[]>([]);

let nextId = 1;
let containerMounted = false;
let autoApp: App<Element> | null = null;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export function markNotificationContainerMounted(mounted: boolean): void {
  containerMounted = mounted;
}

function ensureNotificationContainer(): void {
  if (containerMounted || typeof document === 'undefined') return;
  if (!autoApp) {
    const host = document.createElement('div');
    host.setAttribute('data-fei-notification-root', 'true');
    document.body.appendChild(host);
    autoApp = createApp(FNotificationContainer);
    autoApp.mount(host);
  }
}

function open(opts: NotificationOptions): number {
  const tone = opts.tone ?? 'info';
  const duration = opts.duration ?? 4500;
  const closable = opts.closable ?? true;
  const id = nextId++;

  ensureNotificationContainer();
  notificationList.push({
    id,
    title: opts.title,
    description: opts.description,
    tone,
    closable,
  });

  if (duration > 0) {
    const timer = setTimeout(() => {
      close(id);
    }, duration);
    timers.set(id, timer);
  }

  return id;
}

function close(id: number): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const idx = notificationList.findIndex((item) => item.id === id);
  if (idx !== -1) {
    notificationList.splice(idx, 1);
  }
}

function clear(): void {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
  notificationList.splice(0, notificationList.length);
}

export const notify = {
  open,
  close,
  clear,
  info: (opts: Omit<NotificationOptions, 'tone'>) => open({ ...opts, tone: 'info' }),
  success: (opts: Omit<NotificationOptions, 'tone'>) => open({ ...opts, tone: 'success' }),
  warn: (opts: Omit<NotificationOptions, 'tone'>) => open({ ...opts, tone: 'warn' }),
  error: (opts: Omit<NotificationOptions, 'tone'>) => open({ ...opts, tone: 'error' }),
};
