<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';

defineOptions({ name: 'FCheckbox' });

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    value?: string | number;
    label?: string;
    description?: string;
    indeterminate?: boolean;
    disabled?: boolean;
  }>(),
  {
    modelValue: false,
    value: undefined,
    label: undefined,
    description: undefined,
    indeterminate: false,
    disabled: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  change: [value: boolean];
}>();

const groupCtx = inject<{
  modelValue: ComputedRef<(string | number)[]>;
  disabled: ComputedRef<boolean>;
  toggleValue: (val: string | number, checked: boolean) => void;
} | null>('feiCheckboxGroup', null);

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);

const isDisabled = computed(
  () => props.disabled || Boolean(groupCtx?.disabled.value) || Boolean(formDisabled?.value)
);

const isChecked = computed(() => {
  if (groupCtx && props.value !== undefined) {
    return groupCtx.modelValue.value.includes(props.value);
  }
  return props.modelValue;
});

function onChange(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  if (groupCtx && props.value !== undefined) {
    groupCtx.toggleValue(props.value, checked);
    return;
  }
  emit('update:modelValue', checked);
  emit('change', checked);
}
</script>

<template>
  <label class="f-checkbox" :class="{ 'is-disabled': isDisabled }">
    <input
      type="checkbox"
      class="f-checkbox__input"
      :checked="isChecked"
      :indeterminate="indeterminate"
      :disabled="isDisabled"
      @change="onChange"
    />
    <span>
      <slot>{{ label }}</slot>
      <small v-if="description" class="f-checkbox__desc">{{ description }}</small>
    </span>
  </label>
</template>
