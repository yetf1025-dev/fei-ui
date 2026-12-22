<script setup lang="ts">
import { computed, provide, type ComputedRef } from 'vue';
import type { FormRule } from '../../types';

defineOptions({ name: 'FForm' });

export interface FormFieldHandle {
  prop: string;
  validate: (trigger?: 'blur' | 'change') => Promise<boolean>;
  clearValidate: () => void;
  resetField: () => void;
}

export interface FormContext {
  model: ComputedRef<Record<string, any> | undefined>;
  rules: ComputedRef<Record<string, FormRule[]> | undefined>;
  registerField: (handle: FormFieldHandle) => void;
  unregisterField: (prop: string) => void;
}

const props = withDefaults(
  defineProps<{
    layout?: 'vertical' | 'inline';
    columns?: 1 | 2 | 3;
    disabled?: boolean;
    model?: Record<string, any>;
    rules?: Record<string, FormRule[]>;
  }>(),
  {
    layout: 'vertical',
    columns: 1,
    disabled: false,
    model: undefined,
    rules: undefined,
  }
);

const emit = defineEmits<{
  submit: [event: Event];
}>();

const fieldRegistry = new Map<string, FormFieldHandle>();

function registerField(handle: FormFieldHandle): void {
  fieldRegistry.set(handle.prop, handle);
}

function unregisterField(prop: string): void {
  fieldRegistry.delete(prop);
}

async function validate(): Promise<boolean> {
  const handles = Array.from(fieldRegistry.values());
  const results = await Promise.all(handles.map((h) => h.validate()));
  return results.every(Boolean);
}

async function validateField(prop: string): Promise<boolean> {
  const handle = fieldRegistry.get(prop);
  if (!handle) return true;
  return handle.validate();
}

function clearValidate(prop?: string): void {
  if (prop) {
    fieldRegistry.get(prop)?.clearValidate();
    return;
  }
  for (const h of fieldRegistry.values()) {
    h.clearValidate();
  }
}

function resetFields(): void {
  for (const h of fieldRegistry.values()) {
    h.resetField();
  }
}

provide(
  'feiFormDisabled',
  computed(() => props.disabled)
);

provide<FormContext>('feiFormContext', {
  model: computed(() => props.model),
  rules: computed(() => props.rules),
  registerField,
  unregisterField,
});

defineExpose({
  validate,
  validateField,
  clearValidate,
  resetFields,
});
</script>

<template>
  <form
    class="f-form"
    :class="[
      layout === 'inline' ? 'f-form--inline' : columns > 1 ? `f-form--cols-${columns}` : '',
    ]"
    @submit.prevent="emit('submit', $event)"
  >
    <slot />
  </form>
</template>
