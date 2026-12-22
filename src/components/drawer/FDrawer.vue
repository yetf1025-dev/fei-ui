<script setup lang="ts">
import { onBeforeUnmount, toRef, watch } from 'vue';
import { useLocale } from '../../locale/index';
import { useBodyScrollLock } from '../../utils/floating';
import FButton from '../button/FButton.vue';

defineOptions({ name: 'FDrawer' });

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    subtitle?: string;
    placement?: 'right' | 'left';
    width?: string;
    maskClosable?: boolean;
    closeOnEsc?: boolean;
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    placement: 'right',
    width: '560px',
    maskClosable: true,
    closeOnEsc: true,
  }
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  close: [];
}>();

const locale = useLocale();
useBodyScrollLock(toRef(props, 'open'));

function closeDrawer(): void {
  emit('update:open', false);
  emit('close');
}

function handleBackdrop(): void {
  if (props.maskClosable) {
    closeDrawer();
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.open && props.closeOnEsc && event.key === 'Escape') {
    closeDrawer();
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (typeof document === 'undefined') return;
    if (isOpen) {
      document.addEventListener('keydown', handleKeydown);
    } else {
      document.removeEventListener('keydown', handleKeydown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', handleKeydown);
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="f-scrim is-drawer"
      :class="{ 'is-drawer-left': placement === 'left' }"
      role="dialog"
      aria-modal="true"
      @click.self="handleBackdrop"
    >
      <div
        class="f-drawer"
        :class="{ 'f-drawer--left': placement === 'left' }"
        :style="{ width: `min(${width}, 100vw)` }"
      >
        <header v-if="title || $slots.header" class="f-dialog__head">
          <slot name="header">
            <div>
              <h3 v-if="title" class="f-dialog__title">{{ title }}</h3>
              <p v-if="subtitle" class="f-dialog__sub">{{ subtitle }}</p>
            </div>
          </slot>
          <FButton variant="ghost" size="sm" icon="close" icon-only :aria-label="locale.close" @click="closeDrawer" />
        </header>

        <div class="f-dialog__body">
          <slot />
        </div>

        <footer v-if="$slots.footer" class="f-dialog__foot">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>
