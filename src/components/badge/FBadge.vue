<script setup lang="ts">
import type { Tone } from '../../types';
import FIcon from '../icon/FIcon.vue';

defineOptions({ name: 'FBadge' });

withDefaults(
  defineProps<{
    tone?: Tone;
    size?: 'sm' | 'md';
    dot?: boolean;
    pulse?: boolean;
    icon?: string;
  }>(),
  {
    tone: 'neutral',
    size: 'md',
    dot: false,
    pulse: false,
    icon: undefined,
  }
);
</script>

<template>
  <span class="f-badge" :class="[`f-badge--${tone}`, `f-badge--${size}`]">
    <span v-if="dot" class="f-badge__dot" :class="{ 'is-pulse': pulse }" />
    <FIcon v-else-if="icon" :name="icon" :size="13" />
    <slot />
  </span>
</template>
