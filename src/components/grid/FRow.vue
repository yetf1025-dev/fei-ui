<script setup lang="ts">
import { computed, provide } from 'vue';

defineOptions({ name: 'FRow' });

const props = withDefaults(
  defineProps<{
    gutter?: number | [number, number];
    align?: 'start' | 'center' | 'end' | 'stretch';
    justify?: 'start' | 'center' | 'end' | 'between' | 'around';
    wrap?: boolean;
  }>(),
  {
    gutter: 0,
    align: 'start',
    justify: 'start',
    wrap: true,
  }
);

const gutters = computed<[number, number]>(() =>
  Array.isArray(props.gutter) ? props.gutter : [props.gutter, 0]
);

provide('feiGridGutter', gutters);

const justifyMap: Record<string, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
};

const rowStyle = computed(() => {
  const [hx, vy] = gutters.value;
  return {
    marginLeft: hx ? `-${hx / 2}px` : undefined,
    marginRight: hx ? `-${hx / 2}px` : undefined,
    rowGap: vy ? `${vy}px` : undefined,
    alignItems: props.align === 'start' ? 'flex-start' : props.align === 'end' ? 'flex-end' : props.align,
    justifyContent: justifyMap[props.justify],
  };
});
</script>

<template>
  <div class="f-row-grid" :class="{ 'is-nowrap': !wrap }" :style="rowStyle">
    <slot />
  </div>
</template>
