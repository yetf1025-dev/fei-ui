<script setup lang="ts">
import { computed, inject, ref, type ComputedRef } from 'vue';
import type { ControlSize } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FInput' });

const props = withDefaults(
  defineProps<{
    modelValue?: string | number;
    type?: 'text' | 'password' | 'textarea' | 'search' | 'number';
    placeholder?: string;
    size?: ControlSize;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    error?: boolean;
    prefixIcon?: string;
    rows?: number;
    maxlength?: number;
    showCount?: boolean;
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    size: 'md',
    disabled: false,
    readonly: false,
    clearable: false,
    error: false,
    prefixIcon: undefined,
    rows: 3,
    maxlength: undefined,
    showCount: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  input: [value: string];
  change: [value: string];
  clear: [];
  enter: [event: KeyboardEvent];
}>();

const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const showPassword = ref(false);
const inputRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);

const stringValue = computed(() => (props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue)));

const resolvedType = computed(() => {
  if (props.type === 'password') {
    return showPassword.value ? 'text' : 'password';
  }
  if (props.type === 'search') {
    return 'text';
  }
  return props.type;
});

const effectivePrefix = computed(() => props.prefixIcon ?? (props.type === 'search' ? 'search' : undefined));
const canClear = computed(() => props.clearable && !isDisabled.value && !props.readonly && stringValue.value.length > 0);

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  emit('update:modelValue', target.value);
  emit('input', target.value);
}

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  emit('change', target.value);
}

function onClear(): void {
  emit('update:modelValue', '');
  emit('input', '');
  emit('change', '');
  emit('clear');
  inputRef.value?.focus();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && props.type !== 'textarea') {
    emit('enter', event);
  }
}

defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
});
</script>

<template>
  <div
    class="f-input-wrap"
    :class="[
      `f-input-wrap--${size}`,
      {
        'is-disabled': isDisabled,
        'is-error': error,
      },
    ]"
  >
    <span v-if="effectivePrefix && type !== 'textarea'" class="f-input__prefix">
      <FIcon :name="effectivePrefix" :size="15" />
    </span>

    <textarea
      v-if="type === 'textarea'"
      ref="inputRef"
      class="f-input__textarea"
      :value="stringValue"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly"
      :rows="rows"
      :maxlength="maxlength"
      @input="onInput"
      @change="onChange"
    />

    <input
      v-else
      ref="inputRef"
      class="f-input__control"
      :type="resolvedType"
      :value="stringValue"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly"
      :maxlength="maxlength"
      @input="onInput"
      @change="onChange"
      @keydown="onKeydown"
    />

    <span
      v-if="canClear || type === 'password' || (showCount && maxlength)"
      class="f-input__suffix"
    >
      <button
        v-if="canClear"
        type="button"
        class="f-input__action"
        aria-label="清空"
        @click="onClear"
      >
        <FIcon name="close" :size="13" />
      </button>
      <button
        v-if="type === 'password'"
        type="button"
        class="f-input__action"
        :aria-label="showPassword ? '隐藏密码' : '显示密码'"
        @click="showPassword = !showPassword"
      >
        <FIcon :name="showPassword ? 'eyeOff' : 'eye'" :size="14" />
      </button>
      <span v-if="showCount && maxlength" class="f-input__count">
        {{ stringValue.length }}/{{ maxlength }}
      </span>
    </span>
  </div>
</template>
