<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue';
import type { FormRule } from '../../types';
import type { FormContext } from './FForm.vue';

defineOptions({ name: 'FFormItem' });

const props = withDefaults(
  defineProps<{
    label?: string;
    prop?: string;
    required?: boolean;
    help?: string;
    error?: string;
    span?: number;
  }>(),
  {
    label: undefined,
    prop: undefined,
    required: false,
    help: undefined,
    error: undefined,
    span: undefined,
  }
);

const formCtx = inject<FormContext | null>('feiFormContext', null);
const ruleError = ref('');
let initialValue: unknown = undefined;

function cloneInitial(val: unknown): unknown {
  if (Array.isArray(val)) return [...val];
  if (val && typeof val === 'object') return { ...(val as Record<string, unknown>) };
  return val;
}

const fieldRules = computed<FormRule[]>(() => {
  if (!props.prop || !formCtx?.rules.value) return [];
  return formCtx.rules.value[props.prop] ?? [];
});

const isRequired = computed(
  () => props.required || fieldRules.value.some((r) => Boolean(r.required))
);

const displayError = computed(() => props.error || ruleError.value);

function isEmptyValue(val: unknown): boolean {
  if (val === null || val === undefined) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  return false;
}

async function runValidate(trigger?: 'blur' | 'change'): Promise<boolean> {
  if (!props.prop || !formCtx?.model.value) {
    ruleError.value = '';
    return true;
  }
  const rules = trigger
    ? fieldRules.value.filter((r) => !r.trigger || r.trigger === trigger)
    : fieldRules.value;

  if (rules.length === 0) {
    if (!trigger) ruleError.value = '';
    return true;
  }

  const val = formCtx.model.value[props.prop];
  for (const rule of rules) {
    if (rule.required && isEmptyValue(val)) {
      ruleError.value = rule.message ?? `${props.label ?? props.prop}不能为空`;
      return false;
    }
    if (!isEmptyValue(val)) {
      if (rule.min !== undefined) {
        const len = typeof val === 'number' ? val : String(val).length;
        if (len < rule.min) {
          ruleError.value = rule.message ?? `不能小于 ${rule.min}`;
          return false;
        }
      }
      if (rule.max !== undefined) {
        const len = typeof val === 'number' ? val : String(val).length;
        if (len > rule.max) {
          ruleError.value = rule.message ?? `不能大于 ${rule.max}`;
          return false;
        }
      }
      if (rule.pattern && !rule.pattern.test(String(val))) {
        ruleError.value = rule.message ?? '格式不正确';
        return false;
      }
    }
    if (rule.validator) {
      const res = await rule.validator(val, formCtx.model.value);
      if (res === false) {
        ruleError.value = rule.message ?? '校验未通过';
        return false;
      }
      if (typeof res === 'string' && res.length > 0) {
        ruleError.value = res;
        return false;
      }
    }
  }

  ruleError.value = '';
  return true;
}

function clearValidate(): void {
  ruleError.value = '';
}

function resetField(): void {
  ruleError.value = '';
  if (props.prop && formCtx?.model.value) {
    formCtx.model.value[props.prop] = cloneInitial(initialValue);
  }
}

onMounted(() => {
  if (props.prop && formCtx) {
    if (formCtx.model.value) {
      initialValue = cloneInitial(formCtx.model.value[props.prop]);
    }
    formCtx.registerField({
      prop: props.prop,
      validate: runValidate,
      clearValidate,
      resetField,
    });
  }
});

onBeforeUnmount(() => {
  if (props.prop && formCtx) {
    formCtx.unregisterField(props.prop);
  }
});
</script>

<template>
  <div
    class="f-form-item"
    :style="span && span > 1 ? { gridColumn: `span ${span}` } : undefined"
    @focusout="runValidate('blur')"
    @change="runValidate('change')"
  >
    <label v-if="label" class="f-form-item__label">
      {{ label }}<span v-if="isRequired" class="f-form-item__req">*</span>
    </label>
    <slot />
    <div v-if="displayError" class="f-form-item__err">{{ displayError }}</div>
    <div v-else-if="help" class="f-form-item__help">{{ help }}</div>
  </div>
</template>
