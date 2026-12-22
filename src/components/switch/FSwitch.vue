<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FSwitch' });

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    size?: 'sm' | 'md';
    disabled?: boolean;
    loading?: boolean;
    checkedText?: string;
    uncheckedText?: string;
  }>(),
  {
    modelValue: false,
    size: 'md',
    disabled: false,
    loading: false,
    checkedText: undefined,
    uncheckedText: undefined,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  change: [value: boolean];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || props.loading || Boolean(formDisabled?.value));
const statusLabel = computed(() => (props.modelValue ? props.checkedText : props.uncheckedText));

function toggle(): void {
  if (isDisabled.value) return;
  const next = !props.modelValue;
  emit('update:modelValue', next);
  emit('change', next);
}
</script>

<template>
  <button
    type="button"
    role="switch"
    class="f-switch"
    :class="[
      `f-switch--${size}`,
      {
        'is-checked': modelValue,
      },
    ]"
    :aria-checked="modelValue"
    :disabled="isDisabled"
    @click="toggle"
  >
    <span class="f-switch__track">
      <span class="f-switch__thumb">
        <FIcon v-if="loading" name="spinner" :size="size === 'sm' ? 9 : 11" spin />
      </span>
    </span>
    <span v-if="statusLabel || $slots.default" class="f-switch__label">
      <slot>{{ statusLabel }}</slot>
    </span>
  </button>
</template>
