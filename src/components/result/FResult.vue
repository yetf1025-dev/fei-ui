<script setup lang="ts">
import { computed } from 'vue';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FResult' });

const props = withDefaults(
  defineProps<{
    status?: 'success' | 'error' | 'warn' | 'info' | '403' | '404';
    title: string;
    subtitle?: string;
  }>(),
  {
    status: 'info',
    subtitle: undefined,
  }
);

const isHttpCode = computed(() => props.status === '403' || props.status === '404');

const iconName = computed(() => {
  if (props.status === 'success') return 'checkCircle';
  if (props.status === 'error') return 'xCircle';
  if (props.status === 'warn') return 'alert';
  return 'info';
});
</script>

<template>
  <div class="f-result">
    <div class="f-result__ico" :class="`f-result__ico--${status}`">
      <slot name="icon">
        <span v-if="isHttpCode" class="f-result__code">{{ status }}</span>
        <FIcon v-else :name="iconName" :size="28" />
      </slot>
    </div>
    <h2 class="f-result__title">{{ title }}</h2>
    <p v-if="subtitle" class="f-result__sub">{{ subtitle }}</p>
    <div v-if="$slots.extra" class="f-result__extra">
      <slot name="extra" />
    </div>
    <div v-if="$slots.default" class="f-result__body">
      <slot />
    </div>
  </div>
</template>
