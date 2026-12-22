<script setup lang="ts">
import { computed } from 'vue';
import type { ButtonVariant, ControlSize } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FButton' });

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ControlSize;
    icon?: string;
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    nativeType?: 'button' | 'submit' | 'reset';
  }>(),
  {
    variant: 'default',
    size: 'md',
    icon: undefined,
    iconOnly: false,
    loading: false,
    disabled: false,
    block: false,
    nativeType: 'button',
  }
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const isInactive = computed(() => props.disabled || props.loading);

function handleClick(event: MouseEvent): void {
  if (isInactive.value) {
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    :type="nativeType"
    class="f-btn"
    :class="[
      `f-btn--${variant}`,
      `f-btn--${size}`,
      {
        'f-btn--icon-only': iconOnly,
        'f-btn--block': block,
        'is-loading': loading,
        'is-disabled': disabled,
      },
    ]"
    :disabled="isInactive"
    :aria-busy="loading || undefined"
    @click="handleClick"
  >
    <FIcon v-if="loading" name="spinner" :size="size === 'lg' ? 16 : 15" spin />
    <FIcon v-else-if="icon" :name="icon" :size="size === 'lg' ? 16 : 15" />
    <slot v-if="!iconOnly" />
  </button>
</template>
