<script setup lang="ts">
import { onBeforeUnmount, toRef, watch } from 'vue';
import { useLocale } from '../../locale/index';
import { useBodyScrollLock } from '../../utils/floating';
import FButton from '../button/FButton.vue';

defineOptions({ name: 'FModal' });

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    subtitle?: string;
    size?: 'sm' | 'md' | 'lg';
    maskClosable?: boolean;
    closeOnEsc?: boolean;
    hideFooter?: boolean;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: 'primary' | 'danger';
    confirmLoading?: boolean;
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    size: 'md',
    maskClosable: true,
    closeOnEsc: true,
    hideFooter: false,
    confirmText: undefined,
    cancelText: undefined,
    confirmVariant: 'primary',
    confirmLoading: false,
  }
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  confirm: [];
  cancel: [];
  close: [];
}>();

const locale = useLocale();
useBodyScrollLock(toRef(props, 'open'));

function closeModal(): void {
  emit('update:open', false);
  emit('close');
}

function handleCancel(): void {
  emit('cancel');
  closeModal();
}

function handleBackdrop(): void {
  if (props.maskClosable) {
    handleCancel();
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.open && props.closeOnEsc && event.key === 'Escape') {
    handleCancel();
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
    <div v-if="open" class="f-scrim" role="dialog" aria-modal="true" @click.self="handleBackdrop">
      <div class="f-modal" :class="`f-modal--${size}`">
        <header v-if="title || $slots.header" class="f-dialog__head">
          <slot name="header">
            <div>
              <h3 v-if="title" class="f-dialog__title">{{ title }}</h3>
              <p v-if="subtitle" class="f-dialog__sub">{{ subtitle }}</p>
            </div>
          </slot>
          <FButton variant="ghost" size="sm" icon="close" icon-only :aria-label="locale.close" @click="handleCancel" />
        </header>

        <div class="f-dialog__body">
          <slot />
        </div>

        <footer v-if="!hideFooter" class="f-dialog__foot">
          <slot name="footer">
            <FButton @click="handleCancel">{{ cancelText ?? locale.cancel }}</FButton>
            <FButton :variant="confirmVariant" :loading="confirmLoading" @click="emit('confirm')">
              {{ confirmText ?? locale.confirm }}
            </FButton>
          </slot>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
