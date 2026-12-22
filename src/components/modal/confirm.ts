import { createApp, h, ref } from 'vue';
import type { ConfirmOptions } from '../../types';
import FModal from './FModal.vue';

export function confirm(options: ConfirmOptions): Promise<boolean> {
  if (typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    const host = document.createElement('div');
    host.setAttribute('data-fei-confirm-root', 'true');
    document.body.appendChild(host);

    let settled = false;
    const open = ref(true);

    const cleanup = (result: boolean) => {
      if (settled) return;
      settled = true;
      open.value = false;
      app.unmount();
      host.remove();
      resolve(result);
    };

    const app = createApp({
      setup() {
        return () =>
          h(
            FModal,
            {
              open: open.value,
              title: options.title,
              size: options.size ?? 'sm',
              confirmText: options.confirmText ?? '确定',
              cancelText: options.cancelText ?? '取消',
              confirmVariant: options.variant ?? 'primary',
              'onUpdate:open': (val: boolean) => {
                if (!val) cleanup(false);
              },
              onConfirm: () => cleanup(true),
              onCancel: () => cleanup(false),
            },
            {
              default: () => options.content ?? '',
            }
          );
      },
    });

    app.mount(host);
  });
}
