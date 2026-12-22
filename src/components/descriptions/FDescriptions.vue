<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'FDescriptions' });

const props = withDefaults(
  defineProps<{
    columns?: 1 | 2 | 3;
    labelWidth?: string;
    bordered?: boolean;
  }>(),
  {
    columns: 1,
    labelWidth: '96px',
    bordered: false,
  }
);

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))`,
  '--fei-desc-label-w': props.labelWidth,
}));
</script>

<template>
  <dl class="f-desc" :class="{ 'is-bordered': bordered }" :style="gridStyle">
    <slot />
  </dl>
</template>
