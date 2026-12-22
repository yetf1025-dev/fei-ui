import { computed, ref } from 'vue';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type ThemePreset = 'purple' | 'blue' | 'emerald' | 'amber' | 'rose';

const DEFAULT_STORAGE_KEY = 'fei-ui-theme';
const PRESET_STORAGE_KEY = 'fei-ui-preset';

const themeMode = ref<ThemeMode>('light');
const themePreset = ref<ThemePreset>('purple');
const brandColor = ref<string | null>(null);
const systemPrefersDark = ref<boolean>(false);

let mediaQueryAttached = false;
let currentStorageKey = DEFAULT_STORAGE_KEY;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function attachMediaListener(): void {
  if (!isBrowser() || mediaQueryAttached || typeof window.matchMedia !== 'function') {
    return;
  }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  systemPrefersDark.value = mq.matches;
  const handler = (e: MediaQueryListEvent) => {
    systemPrefersDark.value = e.matches;
    applyThemeToDom(resolvedTheme.value);
  };
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', handler);
  }
  mediaQueryAttached = true;
}

export const resolvedTheme = computed<ResolvedTheme>(() => {
  if (themeMode.value === 'system') {
    return systemPrefersDark.value ? 'dark' : 'light';
  }
  return themeMode.value;
});

function applyThemeToDom(resolved: ResolvedTheme): void {
  if (!isBrowser()) return;
  document.documentElement.setAttribute('data-theme', resolved);
}

function applyPresetToDom(preset: ThemePreset): void {
  if (!isBrowser()) return;
  if (preset === 'purple') {
    document.documentElement.removeAttribute('data-preset');
  } else {
    document.documentElement.setAttribute('data-preset', preset);
  }
}

export function setTheme(mode: ThemeMode, storageKey = currentStorageKey): void {
  currentStorageKey = storageKey;
  themeMode.value = mode;
  attachMediaListener();
  applyThemeToDom(resolvedTheme.value);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(storageKey, mode);
    } catch {
      // ignore storage errors
    }
  }
}

export function toggleTheme(storageKey = currentStorageKey): ResolvedTheme {
  const next: ResolvedTheme = resolvedTheme.value === 'dark' ? 'light' : 'dark';
  setTheme(next, storageKey);
  return next;
}

export function setPreset(preset: ThemePreset): void {
  themePreset.value = preset;
  applyPresetToDom(preset);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, preset);
    } catch {
      // ignore storage errors
    }
  }
}

export function setBrandColor(hex: string | null): void {
  brandColor.value = hex;
  if (!isBrowser()) return;
  const root = document.documentElement;
  if (!hex) {
    root.style.removeProperty('--fei-accent');
    root.style.removeProperty('--fei-accent-hover');
    root.style.removeProperty('--fei-accent-soft');
    return;
  }
  root.style.setProperty('--fei-accent', hex);
  root.style.setProperty('--fei-accent-hover', `color-mix(in srgb, ${hex} 85%, #000)`);
  root.style.setProperty('--fei-accent-soft', `color-mix(in srgb, ${hex} 12%, transparent)`);
}

export function initTheme(storageKey = DEFAULT_STORAGE_KEY, fallback: ThemeMode = 'light'): ResolvedTheme {
  currentStorageKey = storageKey;
  attachMediaListener();
  let saved: string | null = null;
  let savedPreset: string | null = null;
  if (isBrowser()) {
    try {
      saved = window.localStorage.getItem(storageKey);
      savedPreset = window.localStorage.getItem(PRESET_STORAGE_KEY);
    } catch {
      saved = null;
      savedPreset = null;
    }
  }
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    themeMode.value = saved;
  } else {
    themeMode.value = fallback;
  }
  if (
    savedPreset === 'purple' ||
    savedPreset === 'blue' ||
    savedPreset === 'emerald' ||
    savedPreset === 'amber' ||
    savedPreset === 'rose'
  ) {
    themePreset.value = savedPreset;
  }
  applyThemeToDom(resolvedTheme.value);
  applyPresetToDom(themePreset.value);
  return resolvedTheme.value;
}

export function useTheme() {
  return {
    themeMode,
    resolvedTheme,
    themePreset,
    brandColor,
    setTheme,
    toggleTheme,
    setPreset,
    setBrandColor,
    initTheme,
  };
}
