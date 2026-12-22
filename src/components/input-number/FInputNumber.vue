<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';
import type { ControlSize } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FInputNumber' });

const props = withDefaults(
  defineProps<{
    modelValue?: number | null;
    min?: number;
    max?: number;
    step?: number;
    precision?: number;
    size?: ControlSize;
    disabled?: boolean;
    placeholder?: string;
    controls?: boolean;
  }>(),
  {
    modelValue: 0,
    min: -Infinity,
    max: Infinity,
    step: 1,
    precision: undefined,
    size: 'md',
    disabled: false,
    placeholder: '',
    controls: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number | null];
  change: [value: number | null];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

function normalize(val: number): number {
  const clamped = Math.min(props.max, Math.max(props.min, val));
  if (props.precision !== undefined) {
    return Number(clamped.toFixed(props.precision));
  }
  const stepStr = String(props.step);
  const decimals = stepStr.includes('.') ? stepStr.split('.')[1].length : 0;
  return decimals > 0 ? Number(clamped.toFixed(decimals)) : clamped;
}

const canDec = computed(() => !isDisabled.value && (props.modelValue === null || props.modelValue > props.min));
const canInc = computed(() => !isDisabled.value && (props.modelValue === null || props.modelValue < props.max));

const displayValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined || Number.isNaN(props.modelValue)) return '';
  if (props.precision !== undefined) return props.modelValue.toFixed(props.precision);
  return String(props.modelValue);
});

function commit(next: number | null): void {
  const value = next === null ? null : normalize(next);
  emit('update:modelValue', value);
  emit('change', value);
}

function stepBy(dir: 1 | -1): void {
  if (isDisabled.value) return;
  const base = props.modelValue ?? 0;
  commit(base + dir * props.step);
}

function onInputChange(event: Event): void {
  const raw = (event.target as HTMLInputElement).value.trim();
  if (raw === '') {
    commit(null);
    return;
  }
  const parsed = Number(raw);
  if (!Number.isNaN(parsed)) {
    commit(parsed);
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    stepBy(1);
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    stepBy(-1);
  }
}
</script>

<template>
  <div
    class="f-input-number"
    :class="[`f-input-number--${size}`, { 'is-disabled': isDisabled }]"
  >
    <button
      v-if="controls"
      type="button"
      class="f-input-number__btn"
      aria-label="减少"
      :disabled="!canDec"
      @click="stepBy(-1)"
    >
      <FIcon name="minus" :size="13" />
    </button>

    <input
      type="text"
      inputmode="decimal"
      class="f-input-number__input"
      :value="displayValue"
      :placeholder="placeholder"
      :disabled="isDisabled"
      role="spinbutton"
      :aria-valuenow="modelValue ?? undefined"
      :aria-valuemin="Number.isFinite(min) ? min : undefined"
      :aria-valuemax="Number.isFinite(max) ? max : undefined"
      @change="onInputChange"
      @keydown="onKeydown"
    />

    <button
      v-if="controls"
      type="button"
      class="f-input-number__btn"
      aria-label="增加"
      :disabled="!canInc"
      @click="stepBy(1)"
    >
      <FIcon name="plus" :size="13" />
    </button>
  </div>
</template>
