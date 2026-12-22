<script setup lang="ts">
import { useLocale } from '../../locale/index';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FEmpty' });

withDefaults(
  defineProps<{
    icon?: string;
    title?: string;
    description?: string;
    compact?: boolean;
  }>(),
  {
    icon: 'box',
    title: undefined,
    description: undefined,
    compact: false,
  }
);

const locale = useLocale();
</script>

<template>
  <div class="f-empty" :class="{ 'is-compact': compact }">
    <div class="f-empty__ico">
      <slot name="icon">
        <FIcon :name="icon" :size="compact ? 15 : 20" />
      </slot>
    </div>
    <div>
      <div class="f-empty__title">{{ title ?? locale.noData }}</div>
      <div v-if="description" class="f-empty__desc">{{ description }}</div>
      <div v-if="$slots.default" class="f-empty__actions">
        <slot />
      </div>
    </div>
  </div>
</template>
