<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'FProgress' });

const props = withDefaults(
  defineProps<{
    percent: number;
    type?: 'line' | 'circle';
    tone?: 'accent' | 'info' | 'success' | 'warn' | 'error';
    strokeWidth?: number;
    size?: number;
    showInfo?: boolean;
    striped?: boolean;
  }>(),
  {
    type: 'line',
    tone: 'accent',
    strokeWidth: undefined,
    size: 88,
    showInfo: true,
    striped: false,
  }
);

const clamped = computed(() => Math.min(100, Math.max(0, Math.round(props.percent))));
const lineHeight = computed(() => props.strokeWidth ?? 8);
const circleStroke = computed(() => props.strokeWidth ?? 6);
const radius = computed(() => (props.size - circleStroke.value) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const dashOffset = computed(() => circumference.value * (1 - clamped.value / 100));
</script>

<template>
  <div
    v-if="type === 'circle'"
    class="f-progress-circle"
    :class="`f-progress--${tone}`"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="progressbar"
    :aria-valuenow="clamped"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" style="transform: rotate(-90deg)">
      <circle
        class="f-progress-circle__track"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke-width="circleStroke"
      />
      <circle
        class="f-progress-circle__fill"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        stroke-linecap="round"
        :stroke-width="circleStroke"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <span v-if="showInfo" class="f-progress-circle__label">
      <slot :percent="clamped">{{ clamped }}%</slot>
    </span>
  </div>

  <div
    v-else
    class="f-progress-line"
    :class="`f-progress--${tone}`"
    role="progressbar"
    :aria-valuenow="clamped"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="f-progress-line__track" :style="{ height: `${lineHeight}px` }">
      <div
        class="f-progress-line__fill"
        :class="{ 'is-striped': striped }"
        :style="{ width: `${clamped}%` }"
      />
    </div>
    <span v-if="showInfo" class="f-progress__text">
      <slot :percent="clamped">{{ clamped }}%</slot>
    </span>
  </div>
</template>
