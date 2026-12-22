<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useLocale } from '../../locale/index';
import { useFloating } from '../../utils/floating';
import FButton from '../button/FButton.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FPopconfirm' });

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: 'primary' | 'danger';
    placement?: 'top' | 'bottom' | 'left' | 'right';
    teleport?: boolean;
  }>(),
  {
    description: undefined,
    confirmText: undefined,
    cancelText: undefined,
    confirmVariant: 'danger',
    placement: 'top',
    teleport: true,
  }
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const locale = useLocale();
const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: computed(() => props.placement),
});

function handleConfirm(): void {
  isOpen.value = false;
  emit('confirm');
}

function handleCancel(): void {
  isOpen.value = false;
  emit('cancel');
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  isOpen.value = false;
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
});
</script>

<template>
  <div ref="rootRef" class="f-popover-wrap">
    <div ref="triggerRef" style="display: inline-flex" @click="isOpen = !isOpen">
      <slot />
    </div>

    <Teleport to="body" :disabled="!teleport">
      <div
        v-if="isOpen"
        ref="panelRef"
        class="f-popover"
        :class="teleport ? 'f-floating' : `f-popover--${placement}`"
        :style="[teleport ? floatingStyle : undefined, { width: '248px' }]"
        role="alertdialog"
      >
        <div class="f-popconfirm__head">
          <FIcon name="alert" :size="15" class="f-popconfirm__icon" />
          <div>
            <div style="font-weight: 600; color: var(--fei-text)">{{ title }}</div>
            <div v-if="description" class="f-muted" style="font-size: 12px; margin-top: 3px">
              {{ description }}
            </div>
          </div>
        </div>

        <div class="f-popconfirm__foot">
          <FButton size="sm" @click="handleCancel">{{ cancelText ?? locale.cancel }}</FButton>
          <FButton size="sm" :variant="confirmVariant" @click="handleConfirm">{{ confirmText ?? locale.confirm }}</FButton>
        </div>
      </div>
    </Teleport>
  </div>
</template>
