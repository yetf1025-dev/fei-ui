<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';
import type { RadioOption } from '../../types';

defineOptions({ name: 'FRadioGroup' });

const props = withDefaults(
  defineProps<{
    modelValue?: string | number;
    options: RadioOption[];
    variant?: 'default' | 'segmented' | 'card';
    disabled?: boolean;
    name?: string;
  }>(),
  {
    modelValue: undefined,
    variant: 'default',
    disabled: false,
    name: undefined,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string | number];
  change: [value: string | number];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isGroupDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));
const radioName = props.name ?? `fei-radio-${Math.random().toString(36).slice(2, 8)}`;

function selectOption(opt: RadioOption): void {
  if (isGroupDisabled.value || opt.disabled) return;
  emit('update:modelValue', opt.value);
  emit('change', opt.value);
}
</script>

<template>
  <div v-if="variant === 'segmented'" class="f-radio-seg" role="radiogroup">
    <button
      v-for="opt in options"
      :key="String(opt.value)"
      type="button"
      role="radio"
      class="f-radio-seg__btn"
      :class="{ 'is-active': modelValue === opt.value }"
      :aria-checked="modelValue === opt.value"
      :disabled="isGroupDisabled || opt.disabled"
      @click="selectOption(opt)"
    >
      {{ opt.label }}
    </button>
  </div>

  <div v-else-if="variant === 'card'" class="f-radio-cards" role="radiogroup">
    <button
      v-for="opt in options"
      :key="String(opt.value)"
      type="button"
      role="radio"
      class="f-radio-card"
      :class="{ 'is-active': modelValue === opt.value }"
      :aria-checked="modelValue === opt.value"
      :disabled="isGroupDisabled || opt.disabled"
      @click="selectOption(opt)"
    >
      <b>{{ opt.label }}</b>
      <span v-if="opt.description">{{ opt.description }}</span>
    </button>
  </div>

  <div v-else class="f-radio-group" role="radiogroup">
    <label
      v-for="opt in options"
      :key="String(opt.value)"
      class="f-radio"
      :class="{ 'is-disabled': isGroupDisabled || opt.disabled }"
    >
      <input
        type="radio"
        class="f-radio__input"
        :name="radioName"
        :checked="modelValue === opt.value"
        :disabled="isGroupDisabled || opt.disabled"
        @change="selectOption(opt)"
      />
      <span>
        <span>{{ opt.label }}</span>
        <small v-if="opt.description" class="f-radio__desc">{{ opt.description }}</small>
      </span>
    </label>
  </div>
</template>
