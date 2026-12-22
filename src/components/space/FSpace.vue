<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'FSpace' });

const props = withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical';
    size?: 'sm' | 'md' | 'lg' | number;
    align?: 'start' | 'center' | 'end' | 'stretch';
    wrap?: boolean;
    fill?: boolean;
  }>(),
  {
    direction: 'horizontal',
    size: 'md',
    align: undefined,
    wrap: true,
    fill: false,
  }
);

const sizeMap: Record<'sm' | 'md' | 'lg', number> = {
  sm: 6,
  md: 10,
  lg: 16,
};

const spaceStyle = computed(() => {
  const px = typeof props.size === 'number' ? props.size : sizeMap[props.size];
  const alignItems =
    props.align === 'start'
      ? 'flex-start'
      : props.align === 'end'
        ? 'flex-end'
        : props.align;

  return {
    gap: `${px}px`,
    alignItems,
  };
});
</script>

<template>
  <div
    class="f-space"
    :class="{
      'is-vertical': direction === 'vertical',
      'is-wrap': wrap && direction === 'horizontal',
      'is-fill': fill,
    }"
    :style="spaceStyle"
  >
    <slot />
  </div>
</template>
