<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';

defineOptions({ name: 'FCol' });

const props = withDefaults(
  defineProps<{
    span?: number;
    offset?: number;
  }>(),
  {
    span: 24,
    offset: 0,
  }
);

const gutters = inject<ComputedRef<[number, number]> | null>('feiGridGutter', null);

const colStyle = computed(() => {
  const clampedSpan = Math.min(24, Math.max(0, props.span));
  const clampedOffset = Math.min(24, Math.max(0, props.offset));
  const widthPct = `${(clampedSpan / 24) * 100}%`;
  const hx = gutters?.value[0] ?? 0;

  return {
    flex: clampedSpan === 0 ? '0 0 auto' : `0 0 ${widthPct}`,
    maxWidth: clampedSpan === 0 ? 'none' : widthPct,
    marginLeft: clampedOffset > 0 ? `${(clampedOffset / 24) * 100}%` : undefined,
    paddingLeft: hx ? `${hx / 2}px` : undefined,
    paddingRight: hx ? `${hx / 2}px` : undefined,
  };
});
</script>

<template>
  <div class="f-col" :style="colStyle">
    <slot />
  </div>
</template>
