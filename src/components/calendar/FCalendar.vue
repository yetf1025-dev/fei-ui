<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useLocale } from '../../locale/index';
import type { CalendarEvent } from '../../types';
import FButton from '../button/FButton.vue';

defineOptions({ name: 'FCalendar' });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    events?: CalendarEvent[];
  }>(),
  {
    modelValue: undefined,
    events: () => [],
  }
);

const emit = defineEmits<{
  'update:modelValue': [date: string];
  select: [date: string];
}>();

const locale = useLocale();

function formatLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocal(s?: string): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

const todayStr = formatLocal(new Date());
const anchor = parseLocal(props.modelValue) ?? new Date();
const viewYear = ref(anchor.getFullYear());
const viewMonth = ref(anchor.getMonth());

watch(
  () => props.modelValue,
  (val) => {
    const p = parseLocal(val);
    if (p) {
      viewYear.value = p.getFullYear();
      viewMonth.value = p.getMonth();
    }
  }
);

const eventsByDate = computed(() => {
  const map = new Map<string, CalendarEvent[]>();
  for (const ev of props.events) {
    const arr = map.get(ev.date) ?? [];
    arr.push(ev);
    map.set(ev.date, arr);
  }
  return map;
});

const cells = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(viewYear.value, viewMonth.value, 1 - offset);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dateStr = formatLocal(d);
    return {
      dateStr,
      day: d.getDate(),
      outside: d.getMonth() !== viewMonth.value,
      events: eventsByDate.value.get(dateStr) ?? [],
    };
  });
});

function shiftMonth(delta: number): void {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function goToday(): void {
  const now = new Date();
  viewYear.value = now.getFullYear();
  viewMonth.value = now.getMonth();
  selectCell(todayStr);
}

function selectCell(dateStr: string): void {
  emit('update:modelValue', dateStr);
  emit('select', dateStr);
}
</script>

<template>
  <div class="f-calendar">
    <div class="f-calendar__head">
      <strong style="font-size: 14px">{{ viewYear }} 年 {{ viewMonth + 1 }} 月</strong>
      <div class="f-row">
        <FButton size="sm" icon="chevronLeft" icon-only aria-label="上个月" @click="shiftMonth(-1)" />
        <FButton size="sm" @click="goToday">{{ locale.today }}</FButton>
        <FButton size="sm" icon="chevronRight" icon-only aria-label="下个月" @click="shiftMonth(1)" />
      </div>
    </div>

    <div class="f-calendar__weekdays">
      <span v-for="w in locale.weekdays" :key="w">{{ w }}</span>
    </div>

    <div class="f-calendar__grid">
      <div
        v-for="cell in cells"
        :key="cell.dateStr"
        class="f-calendar__cell"
        :class="{
          'is-outside': cell.outside,
          'is-today': cell.dateStr === todayStr,
          'is-selected': cell.dateStr === modelValue,
        }"
        :data-date="cell.dateStr"
        @click="selectCell(cell.dateStr)"
      >
        <span class="f-calendar__daynum">{{ cell.day }}</span>
        <slot name="cell" :date="cell.dateStr" :events="cell.events">
          <div
            v-for="(ev, idx) in cell.events"
            :key="idx"
            class="f-calendar__event"
            :class="ev.tone ? `f-calendar__event--${ev.tone}` : ''"
          >
            {{ ev.title }}
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
