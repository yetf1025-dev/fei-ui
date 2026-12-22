<script setup lang="ts">
import { computed } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FSpin' });

const props = withDefaults(
  defineProps<{
    spinning?: boolean;
    size?: 'sm' | 'md' | 'lg';
    tip?: string;
  }>(),
  {
    spinning: true,
    size: 'md',
    tip: undefined,
  }
);

const iconSize = computed(() => (props.size === 'sm' ? 16 : props.size === 'lg' ? 28 : 22));
</script>

<template>
  <div v-if="$slots.default" class="f-spin-wrap">
    <slot />
    <div v-if="spinning" class="f-spin-overlay" aria-busy="true">
      <FIcon name="spinner" :size="iconSize" spin />
      <span v-if="tip" class="f-spin__tip">{{ tip }}</span>
    </div>
  </div>
  <div v-else-if="spinning" class="f-spin-inline" aria-busy="true">
    <FIcon name="spinner" :size="iconSize" spin />
    <span v-if="tip" class="f-spin__tip">{{ tip }}</span>
  </div>
</template>
