<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';

defineOptions({ name: 'FSlider' });

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    showValue?: boolean;
    marks?: Record<number, string>;
  }>(),
  {
    modelValue: 0,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    showValue: false,
    marks: undefined,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
  change: [value: number];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const percent = computed(() => {
  const span = props.max - props.min;
  if (span <= 0) return 0;
  const clamped = Math.min(props.max, Math.max(props.min, props.modelValue));
  return ((clamped - props.min) / span) * 100;
});

const markEntries = computed(() => {
  if (!props.marks) return [];
  const span = props.max - props.min;
  return Object.entries(props.marks).map(([k, label]) => {
    const num = Number(k);
    const left = span > 0 ? ((num - props.min) / span) * 100 : 0;
    return { num, label, left: Math.min(100, Math.max(0, left)) };
  });
});

function onInput(event: Event): void {
  const val = Number((event.target as HTMLInputElement).value);
  emit('update:modelValue', val);
  emit('change', val);
}
</script>

<template>
  <div class="f-slider" :class="{ 'is-disabled': isDisabled }">
    <div class="f-slider__row">
      <div class="f-slider__track-wrap">
        <div class="f-slider__rail">
          <div class="f-slider__fill" :style="{ width: `${percent}%` }" />
        </div>
        <div class="f-slider__thumb-vis" :style="{ left: `${percent}%` }" />
        <input
          type="range"
          class="f-slider__range"
          :min="min"
          :max="max"
          :step="step"
          :value="modelValue"
          :disabled="isDisabled"
          @input="onInput"
        />
      </div>
      <span v-if="showValue" class="f-slider__val">{{ modelValue }}</span>
    </div>

    <div v-if="markEntries.length > 0" class="f-slider__marks">
      <span
        v-for="m in markEntries"
        :key="m.num"
        class="f-slider__mark"
        :style="{ left: `${m.left}%` }"
      >
        {{ m.label }}
      </span>
    </div>
  </div>
</template>
