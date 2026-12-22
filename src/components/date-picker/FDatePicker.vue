<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch, type ComputedRef } from 'vue';
import { useLocale } from '../../locale/index';
import type { ControlSize, DateShortcut } from '../../types';
import { useFloating } from '../../utils/floating';
import FButton from '../button/FButton.vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FDatePicker' });

type DateValue = string | [string, string] | null;

const props = withDefaults(
  defineProps<{
    modelValue?: DateValue;
    mode?: 'date' | 'range';
    placeholder?: string;
    size?: ControlSize;
    clearable?: boolean;
    disabled?: boolean;
    minDate?: string;
    maxDate?: string;
    showTime?: boolean;
    shortcuts?: DateShortcut[];
    teleport?: boolean;
  }>(),
  {
    modelValue: null,
    mode: 'date',
    placeholder: undefined,
    size: 'md',
    clearable: false,
    disabled: false,
    minDate: undefined,
    maxDate: undefined,
    showTime: false,
    shortcuts: undefined,
    teleport: true,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: DateValue];
  change: [value: DateValue];
  clear: [];
}>();

const locale = useLocale();
const formDisabled = inject<ComputedRef<boolean> | null>('feiFormDisabled', null);
const isDisabled = computed(() => props.disabled || Boolean(formDisabled?.value));

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const rangeStart = ref<string | null>(null);
const timeHour = ref('00');
const timeMin = ref('00');

const { floatingStyle } = useFloating(triggerRef, panelRef, isOpen, {
  placement: 'bottom-start',
});

function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function stripTime(val: string): string {
  return val.slice(0, 10);
}

function parseLocalDate(str: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

const todayStr = formatLocalDate(new Date());
const initialAnchor = (() => {
  const raw = Array.isArray(props.modelValue) ? props.modelValue[0] : props.modelValue;
  return (raw && parseLocalDate(raw)) || new Date();
})();

const viewYear = ref(initialAnchor.getFullYear());
const viewMonth = ref(initialAnchor.getMonth());

watch(
  () => props.modelValue,
  (val) => {
    const raw = Array.isArray(val) ? val[0] : val;
    if (raw) {
      const parsed = parseLocalDate(raw);
      if (parsed) {
        viewYear.value = parsed.getFullYear();
        viewMonth.value = parsed.getMonth();
      }
      const tm = /\s(\d{2}):(\d{2})/.exec(raw);
      if (tm) {
        timeHour.value = tm[1];
        timeMin.value = tm[2];
      }
    }
  },
  { immediate: true }
);

const calendarCells = computed(() => {
  const firstOfMonth = new Date(viewYear.value, viewMonth.value, 1);
  const offset = (firstOfMonth.getDay() + 6) % 7;
  const start = new Date(viewYear.value, viewMonth.value, 1 - offset);
  const cells: { dateStr: string; day: number; outside: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    cells.push({
      dateStr: formatLocalDate(d),
      day: d.getDate(),
      outside: d.getMonth() !== viewMonth.value,
    });
  }
  return cells;
});

const displayText = computed(() => {
  if (props.mode === 'range') {
    if (Array.isArray(props.modelValue) && props.modelValue[0] && props.modelValue[1]) {
      return `${props.modelValue[0]} ~ ${props.modelValue[1]}`;
    }
    return '';
  }
  return typeof props.modelValue === 'string' ? props.modelValue : '';
});

const effectivePlaceholder = computed(
  () =>
    props.placeholder ??
    (props.mode === 'range'
      ? locale.value.code === 'en-US'
        ? 'Select date range'
        : '选择开始与结束日期'
      : locale.value.code === 'en-US'
        ? 'Select date'
        : '选择日期')
);

const canClear = computed(() => props.clearable && !isDisabled.value && Boolean(displayText.value));

function withOptionalTime(dateStr: string): string {
  if (!props.showTime) return dateStr;
  const hh = String(Math.min(23, Math.max(0, Number(timeHour.value) || 0))).padStart(2, '0');
  const mm = String(Math.min(59, Math.max(0, Number(timeMin.value) || 0))).padStart(2, '0');
  return `${dateStr} ${hh}:${mm}`;
}

function isDateDisabled(dateStr: string): boolean {
  if (props.minDate && dateStr < stripTime(props.minDate)) return true;
  if (props.maxDate && dateStr > stripTime(props.maxDate)) return true;
  return false;
}

function isSelected(dateStr: string): boolean {
  if (props.mode === 'range') {
    if (rangeStart.value === dateStr) return true;
    if (Array.isArray(props.modelValue)) {
      return stripTime(props.modelValue[0]) === dateStr || stripTime(props.modelValue[1]) === dateStr;
    }
    return false;
  }
  return typeof props.modelValue === 'string' && stripTime(props.modelValue) === dateStr;
}

function isInRange(dateStr: string): boolean {
  if (props.mode !== 'range' || rangeStart.value !== null || !Array.isArray(props.modelValue)) {
    return false;
  }
  const a = stripTime(props.modelValue[0] ?? '');
  const b = stripTime(props.modelValue[1] ?? '');
  return Boolean(a && b && dateStr > a && dateStr < b);
}

function shiftMonth(delta: number): void {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function shiftYear(delta: number): void {
  viewYear.value += delta;
}

function selectDay(dateStr: string): void {
  if (isDateDisabled(dateStr)) return;
  if (props.mode === 'date') {
    const val = withOptionalTime(dateStr);
    emit('update:modelValue', val);
    emit('change', val);
    if (!props.showTime) {
      isOpen.value = false;
    }
    return;
  }

  if (rangeStart.value === null) {
    rangeStart.value = dateStr;
    return;
  }
  const pair: [string, string] =
    dateStr >= rangeStart.value ? [rangeStart.value, dateStr] : [dateStr, rangeStart.value];
  rangeStart.value = null;
  emit('update:modelValue', pair);
  emit('change', pair);
  isOpen.value = false;
}

function applyTimeChange(): void {
  if (props.mode !== 'date' || typeof props.modelValue !== 'string' || !props.modelValue) return;
  const val = withOptionalTime(stripTime(props.modelValue));
  emit('update:modelValue', val);
  emit('change', val);
}

function applyShortcut(shortcut: DateShortcut): void {
  const val = shortcut.value();
  rangeStart.value = null;
  emit('update:modelValue', val);
  emit('change', val);
  isOpen.value = false;
}

function pickToday(): void {
  if (isDateDisabled(todayStr)) return;
  if (props.mode === 'range') {
    const pair: [string, string] = [todayStr, todayStr];
    rangeStart.value = null;
    emit('update:modelValue', pair);
    emit('change', pair);
  } else {
    const val = withOptionalTime(todayStr);
    emit('update:modelValue', val);
    emit('change', val);
  }
  isOpen.value = false;
}

function clearValue(): void {
  rangeStart.value = null;
  emit('update:modelValue', null);
  emit('change', null);
  emit('clear');
  isOpen.value = false;
}

function togglePanel(): void {
  if (isDisabled.value) return;
  isOpen.value = !isOpen.value;
  if (!isOpen.value) {
    rangeStart.value = null;
  }
}

function onDocClick(event: MouseEvent): void {
  if (!isOpen.value) return;
  const target = event.target as Node;
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return;
  }
  isOpen.value = false;
  rangeStart.value = null;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    isOpen.value = false;
    rangeStart.value = null;
  }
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
  <div ref="rootRef" class="f-datepicker" :class="`f-select--${size}`">
    <button
      ref="triggerRef"
      type="button"
      class="f-select__trigger"
      :disabled="isDisabled"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="togglePanel"
    >
      <span class="f-row" style="gap: 7px; min-width: 0; flex: 1">
        <FIcon name="calendar" :size="14" class="f-muted" />
        <span class="f-select__value" :class="{ 'f-select__placeholder': !displayText }">
          {{ displayText || effectivePlaceholder }}
        </span>
      </span>
      <span class="f-select__icons">
        <span
          v-if="canClear"
          role="button"
          class="f-select__clear"
          aria-label="清空日期"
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
        class="f-datepicker__panel"
        :class="{ 'f-floating': teleport }"
        :style="[
          teleport ? floatingStyle : undefined,
          shortcuts?.length ? { width: 'auto' } : undefined,
        ]"
        role="dialog"
        aria-label="日期选择器"
      >
        <div class="f-datepicker__wrap">
          <div v-if="shortcuts?.length" class="f-datepicker__shortcuts">
            <button
              v-for="(sc, idx) in shortcuts"
              :key="idx"
              type="button"
              class="f-datepicker__shortcut-btn"
              @click="applyShortcut(sc)"
            >
              {{ sc.label }}
            </button>
          </div>

          <div style="width: 256px">
            <div class="f-datepicker__head">
              <div class="f-datepicker__nav">
                <button type="button" class="f-datepicker__nav-btn" aria-label="上一年" @click="shiftYear(-1)">
                  <FIcon name="chevronsLeft" :size="14" />
                </button>
                <button type="button" class="f-datepicker__nav-btn" aria-label="上个月" @click="shiftMonth(-1)">
                  <FIcon name="chevronLeft" :size="14" />
                </button>
              </div>

              <span class="f-datepicker__ym">{{ viewYear }} 年 {{ viewMonth + 1 }} 月</span>

              <div class="f-datepicker__nav">
                <button type="button" class="f-datepicker__nav-btn" aria-label="下个月" @click="shiftMonth(1)">
                  <FIcon name="chevronRight" :size="14" />
                </button>
                <button type="button" class="f-datepicker__nav-btn" aria-label="下一年" @click="shiftYear(1)">
                  <FIcon name="chevronsRight" :size="14" />
                </button>
              </div>
            </div>

            <div class="f-datepicker__weekdays">
              <span v-for="w in locale.weekdays" :key="w">{{ w }}</span>
            </div>

            <div class="f-datepicker__grid">
              <button
                v-for="cell in calendarCells"
                :key="cell.dateStr"
                type="button"
                class="f-datepicker__day"
                :class="{
                  'is-outside': cell.outside,
                  'is-today': cell.dateStr === todayStr,
                  'is-selected': isSelected(cell.dateStr),
                  'is-in-range': isInRange(cell.dateStr),
                }"
                :data-date="cell.dateStr"
                :disabled="isDateDisabled(cell.dateStr)"
                @click="selectDay(cell.dateStr)"
              >
                {{ cell.day }}
              </button>
            </div>

            <div v-if="showTime && mode === 'date'" class="f-datepicker__time">
              <span>时间</span>
              <input
                v-model="timeHour"
                type="text"
                maxlength="2"
                aria-label="小时"
                class="f-datepicker__time-input"
                @change="applyTimeChange"
              />
              <span>:</span>
              <input
                v-model="timeMin"
                type="text"
                maxlength="2"
                aria-label="分钟"
                class="f-datepicker__time-input"
                @change="applyTimeChange"
              />
              <span class="f-spacer" />
              <FButton size="sm" variant="primary" @click="isOpen = false">{{ locale.confirm }}</FButton>
            </div>

            <div class="f-datepicker__foot">
              <span class="f-tertiary" style="font-size: 11.5px">
                {{ mode === 'range' && rangeStart ? `已选起点 ${rangeStart}` : '本地日期' }}
              </span>
              <FButton size="sm" variant="ghost" @click="pickToday">{{ locale.today }}</FButton>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
