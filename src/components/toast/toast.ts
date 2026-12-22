import { createApp, reactive, type App } from 'vue';
import type { ToastOptions } from '../../types';
import FToastContainer from './FToastContainer.vue';

export interface ToastRecord {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warn' | 'error';
}

export const toastList = reactive<ToastRecord[]>([]);

let nextId = 1;
let containerMounted = false;
let autoApp: App<Element> | null = null;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export function markToastContainerMounted(mounted: boolean): void {
  containerMounted = mounted;
}

function ensureToastContainer(): void {
  if (containerMounted || typeof document === 'undefined') return;
  if (!autoApp) {
    const host = document.createElement('div');
    host.setAttribute('data-fei-toast-root', 'true');
    document.body.appendChild(host);
    autoApp = createApp(FToastContainer);
    autoApp.mount(host);
  }
}

function show(input: string | ToastOptions): number {
  const opts: ToastOptions = typeof input === 'string' ? { message: input } : input;
  const tone = opts.tone ?? 'info';
  const duration = opts.duration ?? 2600;
  const id = nextId++;

  ensureToastContainer();
  toastList.push({
    id,
    message: opts.message,
    tone,
  });

  if (duration > 0) {
    const timer = setTimeout(() => {
      remove(id);
    }, duration);
    timers.set(id, timer);
  }

  return id;
}

function remove(id: number): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const idx = toastList.findIndex((t) => t.id === id);
  if (idx !== -1) {
    toastList.splice(idx, 1);
  }
}

function clear(): void {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
  toastList.splice(0, toastList.length);
}

export const toast = {
  show,
  remove,
  clear,
  success: (message: string, duration?: number) => show({ message, tone: 'success', duration }),
  error: (message: string, duration?: number) => show({ message, tone: 'error', duration }),
  info: (message: string, duration?: number) => show({ message, tone: 'info', duration }),
  warn: (message: string, duration?: number) => show({ message, tone: 'warn', duration }),
};
