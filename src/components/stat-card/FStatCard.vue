<script setup lang="ts">
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FStatCard' });

withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    unit?: string;
    tone?: 'default' | 'info' | 'success' | 'warn' | 'error' | 'accent';
    hint?: string;
    icon?: string;
  }>(),
  {
    unit: undefined,
    tone: 'default',
    hint: undefined,
    icon: undefined,
  }
);
</script>

<template>
  <div class="f-stat">
    <div class="f-stat__head">
      <span class="f-stat__label">{{ label }}</span>
      <FIcon v-if="icon" :name="icon" :size="15" class="f-stat__icon" />
    </div>
    <div class="f-stat__value" :class="tone !== 'default' ? `f-stat__value--${tone}` : ''">
      <span>{{ value }}</span>
      <span v-if="unit" class="f-stat__unit">{{ unit }}</span>
    </div>
    <div v-if="hint" class="f-stat__hint">{{ hint }}</div>
  </div>
</template>
