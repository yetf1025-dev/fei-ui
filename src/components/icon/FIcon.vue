<script setup lang="ts">
import { computed } from 'vue';
import { FEI_ICONS } from '../../icons/paths';

defineOptions({ name: 'FIcon' });

const props = withDefaults(
  defineProps<{
    name: string;
    size?: number | string;
    spin?: boolean;
  }>(),
  {
    size: 16,
    spin: false,
  }
);

const pxSize = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size));
const pathMarkup = computed(() => FEI_ICONS[props.name] ?? '');
</script>

<template>
  <svg
    class="f-icon"
    :class="{ 'is-spin': spin }"
    :width="pxSize"
    :height="pxSize"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="pathMarkup"
  />
</template>
