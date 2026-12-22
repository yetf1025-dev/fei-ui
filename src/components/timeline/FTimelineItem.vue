<script setup lang="ts">
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FTimelineItem' });

withDefaults(
  defineProps<{
    title?: string;
    time?: string;
    tone?: 'accent' | 'info' | 'success' | 'warn' | 'error' | 'neutral';
    icon?: string;
  }>(),
  {
    title: undefined,
    time: undefined,
    tone: 'accent',
    icon: undefined,
  }
);
</script>

<template>
  <li class="f-timeline-item">
    <div class="f-timeline-item__rail">
      <span v-if="icon" class="f-timeline-item__icon">
        <FIcon :name="icon" :size="12" />
      </span>
      <span v-else class="f-timeline-item__dot" :class="`f-timeline-item__dot--${tone}`" />
      <span class="f-timeline-item__line" aria-hidden="true" />
    </div>
    <div class="f-timeline-item__content">
      <div v-if="title || time" class="f-timeline-item__head">
        <span v-if="title" class="f-timeline-item__title">{{ title }}</span>
        <span v-if="time" class="f-timeline-item__time">{{ time }}</span>
      </div>
      <div v-if="$slots.default" class="f-timeline-item__body">
        <slot />
      </div>
    </div>
  </li>
</template>
