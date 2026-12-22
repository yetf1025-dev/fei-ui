<script setup lang="ts">
import { computed, inject, provide, type ComputedRef } from 'vue';

defineOptions({ name: 'FCheckboxGroup' });

const props = withDefaults(
  defineProps<{
    modelValue?: (string | number)[];
    disabled?: boolean;
    vertical?: boolean;
  }>(),
  {
    modelValue: () => [],
    disabled: false,
    vertical: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[]];
  change: [value: (string | number)[]];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const mergedDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

function toggleValue(val: string | number, checked: boolean): void {
  const next = new Set(props.modelValue);
  if (checked) {
    next.add(val);
  } else {
    next.delete(val);
  }
  const arr = Array.from(next);
  emit('update:modelValue', arr);
  emit('change', arr);
}

provide('feiCheckboxGroup', {
  modelValue: computed(() => props.modelValue),
  disabled: mergedDisabled,
  toggleValue,
});
</script>

<template>
  <div class="f-checkbox-group" :class="{ 'is-vertical': vertical }" role="group">
    <slot />
  </div>
</template>
