import { nextTick, onBeforeUnmount, ref, watch, type CSSProperties, type Ref } from 'vue';

export type FloatingPlacement =
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'left'
  | 'right';

export interface UseFloatingOptions {
  placement?: Ref<FloatingPlacement> | FloatingPlacement;
  offset?: number;
  matchWidth?: boolean;
  zIndex?: number;
}

export interface UseFloatingReturn {
  floatingStyle: Ref<CSSProperties>;
  actualPlacement: Ref<FloatingPlacement>;
  updatePosition: () => void;
}

export function useFloating(
  triggerRef: Ref<HTMLElement | null>,
  panelRef: Ref<HTMLElement | null>,
  isOpen: Ref<boolean>,
  options: UseFloatingOptions = {}
): UseFloatingReturn {
  const floatingStyle = ref<CSSProperties>({
    position: 'fixed',
    top: '0px',
    left: '0px',
    right: 'auto',
    bottom: 'auto',
    zIndex: options.zIndex ?? 300,
  });

  const resolvedBasePlacement = (): FloatingPlacement => {
    const p = options.placement;
    if (!p) return 'bottom-start';
    return typeof p === 'string' ? p : p.value;
  };

  const actualPlacement = ref<FloatingPlacement>(resolvedBasePlacement());

  function updatePosition(): void {
    if (typeof window === 'undefined' || !isOpen.value || !triggerRef.value) return;
    const rect = triggerRef.value.getBoundingClientRect();
    const panelEl = panelRef.value;
    const panelRect = panelEl?.getBoundingClientRect();
    const gap = options.offset ?? 6;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;

    // Fallback gracefully in zero-rect environments like happy-dom
    if (rect.width === 0 && rect.height === 0 && rect.top === 0 && rect.left === 0) {
      floatingStyle.value = {
        position: 'fixed',
        top: '0px',
        left: '0px',
        right: 'auto',
        bottom: 'auto',
        zIndex: options.zIndex ?? 300,
      };
      return;
    }

    const maxAllowedWidth = Math.max(120, vw - 16);
    const matchedWidth =
      options.matchWidth && rect.width > 0
        ? Math.min(Math.round(rect.width), maxAllowedWidth)
        : null;
    const pw =
      matchedWidth ??
      Math.min(panelRect && panelRect.width > 0 ? panelRect.width : rect.width, maxAllowedWidth);
    const ph = panelRect && panelRect.height > 0 ? panelRect.height : 220;
    let placement = resolvedBasePlacement();

    // Auto-flip vertically if needed
    if (placement.startsWith('bottom') && rect.bottom + gap + ph > vh - 8 && rect.top - gap - ph > 8) {
      placement = placement.replace('bottom', 'top') as FloatingPlacement;
    } else if (placement.startsWith('top') && rect.top - gap - ph < 8 && rect.bottom + gap + ph < vh - 8) {
      placement = placement.replace('top', 'bottom') as FloatingPlacement;
    }
    actualPlacement.value = placement;

    let top = rect.bottom + gap;
    let left = rect.left;

    if (placement === 'bottom') {
      top = rect.bottom + gap;
      left = rect.left + (rect.width - pw) / 2;
    } else if (placement === 'bottom-start') {
      top = rect.bottom + gap;
      left = rect.left;
    } else if (placement === 'bottom-end') {
      top = rect.bottom + gap;
      left = rect.right - pw;
    } else if (placement === 'top') {
      top = rect.top - gap - ph;
      left = rect.left + (rect.width - pw) / 2;
    } else if (placement === 'top-start') {
      top = rect.top - gap - ph;
      left = rect.left;
    } else if (placement === 'top-end') {
      top = rect.top - gap - ph;
      left = rect.right - pw;
    } else if (placement === 'left') {
      top = rect.top + (rect.height - ph) / 2;
      left = rect.left - gap - pw;
    } else if (placement === 'right') {
      top = rect.top + (rect.height - ph) / 2;
      left = rect.right + gap;
    }

    const clampedLeft = Math.min(Math.max(8, left), Math.max(8, vw - pw - 8));
    const clampedTop = Math.min(Math.max(8, top), Math.max(8, vh - Math.min(ph, vh - 16) - 8));

    floatingStyle.value = {
      position: 'fixed',
      top: `${Math.round(clampedTop)}px`,
      left: `${Math.round(clampedLeft)}px`,
      right: 'auto',
      bottom: 'auto',
      width: matchedWidth !== null ? `${matchedWidth}px` : undefined,
      minWidth: matchedWidth !== null ? `${matchedWidth}px` : undefined,
      maxWidth: `${maxAllowedWidth}px`,
      zIndex: options.zIndex ?? 300,
    };
  }

  function onWinChange(): void {
    updatePosition();
  }

  function bindListeners(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('scroll', onWinChange, true);
    window.addEventListener('resize', onWinChange);
  }

  function unbindListeners(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('scroll', onWinChange, true);
    window.removeEventListener('resize', onWinChange);
  }

  watch(
    isOpen,
    async (open) => {
      if (open) {
        bindListeners();
        await nextTick();
        updatePosition();
      } else {
        unbindListeners();
      }
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    unbindListeners();
  });

  return {
    floatingStyle,
    actualPlacement,
    updatePosition,
  };
}

let lockCount = 0;
let prevBodyOverflow = '';

export function useBodyScrollLock(isOpen: Ref<boolean>): void {
  let lockedByMe = false;

  function lock(): void {
    if (lockedByMe || typeof document === 'undefined') return;
    if (lockCount === 0) {
      prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    lockCount++;
    lockedByMe = true;
  }

  function unlock(): void {
    if (!lockedByMe || typeof document === 'undefined') return;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = prevBodyOverflow;
    }
    lockedByMe = false;
  }

  watch(
    isOpen,
    (open) => {
      if (open) lock();
      else unlock();
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    unlock();
  });
}
