<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

defineOptions({ name: 'FStatistic' });

const props = withDefaults(
  defineProps<{
    title?: string;
    value?: number | string;
    precision?: number;
    prefix?: string;
    suffix?: string;
    tone?: 'default' | 'accent' | 'info' | 'success' | 'warn' | 'error';
    countdown?: number;
  }>(),
  {
    title: undefined,
    value: 0,
    precision: undefined,
    prefix: undefined,
    suffix: undefined,
    tone: 'default',
    countdown: undefined,
  }
);

const emit = defineEmits<{
  finish: [];
}>();

const remainingMs = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;
let finishedEmitted = false;

function tick(): void {
  if (props.countdown === undefined) return;
  const diff = Math.max(0, props.countdown - Date.now());
  remainingMs.value = diff;
  if (diff === 0 && !finishedEmitted) {
    finishedEmitted = true;
    emit('finish');
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }
}

function setupCountdown(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  finishedEmitted = false;
  if (props.countdown !== undefined) {
    tick();
    timer = setInterval(tick, 1000);
  }
}

watch(() => props.countdown, setupCountdown);
onMounted(setupCountdown);
onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const formattedValue = computed(() => {
  if (props.countdown !== undefined) {
    const totalSec = Math.floor(remainingMs.value / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }
  if (typeof props.value === 'number') {
    const num = props.precision !== undefined ? props.value.toFixed(props.precision) : String(props.value);
    const [intPart, decPart] = num.split('.');
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
  }
  return String(props.value);
});
</script>

<template>
  <div class="f-statistic">
    <div v-if="title" class="f-statistic__title">{{ title }}</div>
    <div class="f-statistic__content" :class="tone !== 'default' ? `f-statistic__content--${tone}` : ''">
      <span v-if="prefix || $slots.prefix" class="f-statistic__affix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <span>{{ formattedValue }}</span>
      <span v-if="suffix || $slots.suffix" class="f-statistic__affix">
        <slot name="suffix">{{ suffix }}</slot>
      </span>
    </div>
  </div>
</template>
