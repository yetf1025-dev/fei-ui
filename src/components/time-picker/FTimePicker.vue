<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, type ComputedRef } from 'vue';
import { useLocale } from '../../locale/index';
import type { ControlSize } from '../../types';
import { useFloating } from '../../utils/floating';
import FButton from '../button/FButton.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FTimePicker' });

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    placeholder?: string;
    size?: ControlSize;
    showSeconds?: boolean;
    hourStep?: number;
    minuteStep?: number;
    clearable?: boolean;
    disabled?: boolean;
    teleport?: boolean;
  }>(),
  {
    modelValue: null,
    placeholder: undefined,
    size: 'md',
    showSeconds: false,
    hourStep: 1,
    minuteStep: 1,
    clearable: false,
    disabled: false,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
  change: [value: string | null];
  clear: [];
}>();

const locale = useLocale();
const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
});

const parsedParts = computed(() => {
  const parts = (props.modelValue ?? '00:00:00').split(':');
  return {
    hh: parts[0]?.padStart(2, '0') ?? '00',
    mm: parts[1]?.padStart(2, '0') ?? '00',
    ss: parts[2]?.padStart(2, '0') ?? '00',
  };
});

const hours = computed(() => {
  const arr: string[] = [];
  for (let i = 0; i < 24; i += Math.max(1, props.hourStep)) {
    arr.push(String(i).padStart(2, '0'));
  }
  return arr;
});

const minutes = computed(() => {
  const arr: string[] = [];
  for (let i = 0; i < 60; i += Math.max(1, props.minuteStep)) {
    arr.push(String(i).padStart(2, '0'));
  }
  return arr;
});

const seconds = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const canClear = computed(() => props.clearable && !isDisabled.value && Boolean(props.modelValue));

function updatePart(unit: 'hh' | 'mm' | 'ss', val: string): void {
  const next = { ...parsedParts.value, [unit]: val };
  const formatted = props.showSeconds ? `${next.hh}:${next.mm}:${next.ss}` : `${next.hh}:${next.mm}`;
  emit('update:modelValue', formatted);
  emit('change', formatted);
}

function clearValue(): void {
  emit('update:modelValue', null);
  emit('change', null);
  emit('clear');
  isOpen.value = false;
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  isOpen.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') isOpen.value = false;
}

onMounted(() => {
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div ref="rootRef" class="f-select" :class="[`f-select--${size}`, { 'is-open': isOpen }]">
    <button
      ref="triggerRef"
      type="button"
      class="f-select__trigger"
      :disabled="isDisabled"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="!isDisabled && (isOpen = !isOpen)"
    >
      <span class="f-row" style="gap: 7px; min-width: 0; flex: 1">
        <FIcon name="clock" :size="14" class="f-muted" />
        <span class="f-select__value" :class="{ 'f-select__placeholder': !modelValue }">
          {{ modelValue || placeholder || (locale.code === 'en-US' ? 'Select time' : '选择时间') }}
        </span>
      </span>
      <span class="f-select__icons">
        <span
          v-if="canClear"
          role="button"
          class="f-select__clear"
          aria-label="清空"
          @click.stop="clearValue"
        >
          <FIcon name="close" :size="12" />
        </span>
      </span>
    </button>

    <Teleport to="body" :disabled="!teleport">
      <div
        v-if="isOpen"
        ref="panelRef"
        :class="teleport ? 'f-floating' : 'f-select__menu'"
        :style="[teleport ? floatingStyle : undefined, { padding: '6px' }]"
        role="dialog"
        aria-label="时间选择器"
      >
        <div class="f-timepicker__cols">
          <ul class="f-timepicker__col">
            <li v-for="h in hours" :key="h">
              <button
                type="button"
                class="f-timepicker__cell"
                :class="{ 'is-selected': parsedParts.hh === h }"
                @click="updatePart('hh', h)"
              >
                {{ h }}
              </button>
            </li>
          </ul>
          <ul class="f-timepicker__col">
            <li v-for="m in minutes" :key="m">
              <button
                type="button"
                class="f-timepicker__cell"
                :class="{ 'is-selected': parsedParts.mm === m }"
                @click="updatePart('mm', m)"
              >
                {{ m }}
              </button>
            </li>
          </ul>
          <ul v-if="showSeconds" class="f-timepicker__col">
            <li v-for="s in seconds" :key="s">
              <button
                type="button"
                class="f-timepicker__cell"
                :class="{ 'is-selected': parsedParts.ss === s }"
                @click="updatePart('ss', s)"
              >
                {{ s }}
              </button>
            </li>
          </ul>
        </div>
        <div class="f-datepicker__foot">
          <span class="f-mono f-muted" style="font-size: 12px">{{ modelValue ?? '00:00' }}</span>
          <FButton size="sm" variant="primary" @click="isOpen = false">{{ locale.confirm }}</FButton>
        </div>
      </div>
    </Teleport>
  </div>
</template>
